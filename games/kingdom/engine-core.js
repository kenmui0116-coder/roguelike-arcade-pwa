(function (root) {
 "use strict";

 var MAX_STAT = 999999999;
 var MAX_CLUSTER_ACTORS = 30;
 var ARENA_W = 960;
 var ARENA_H = 420;
 var FIXED_DT = 0.05;
 var BOARD_SIZE = 5;
 var DIPLOMACY_YEARS = [4, 10, 16, 22, 28];
 var LEVEL_MULT = [0, 1.0, 1.85, 3.2];
 var DEMOLISH_REFUND = [0, 10, 22, 38];

 var ENGINE_MANIFEST = {
   gameId: "kingdom",
   schemaVersion: 1,
   triggers: [
     "onPlace",
     "onLevelUp",
     "onYearStart",
     "onBattleStart",
     "onTick",
     "onAttack",
     "onAllyDeath",
     "onEnemyDeath",
     "onYearEnd",
     "onCitadelCast"
   ],
   effects: {
     spawnSquad: { count: "number[1,500]", unitKey: "string" },
     buffAdjacent: { stat: "enum", pct: "number[-0.9,10]", flat: "number[-100000,1000000]", permanent: "boolean" },
     buffSelfPermanent: { stat: "enum", pct: "number[-0.9,10]", flat: "number[-100000,1000000]" },
     dealAoeDamage: { amount: "number[0,10000000]", radius: "number[10,600]", scaleAtk: "number[0,50]" },
     chainDamage: { amount: "number[0,10000000]", jumps: "number[1,12]", falloff: "number[0.1,1]" },
     healAllies: { amount: "number[0,10000000]", pctMaxHp: "number[0,1]", radius: "number[10,800]" },
     grantShield: { amount: "number[0,10000000]", pctMaxHp: "number[0,2]", duration: "number[0.5,60]" },
     applyPoison: { dps: "number[0,1000000]", duration: "number[0.5,30]", stacks: "number[1,50]" },
     applySlow: { pct: "number[0.05,0.85]", duration: "number[0.5,20]" },
     applyThorns: { pct: "number[0.05,5]", flat: "number[0,100000]" },
     lifesteal: { pct: "number[0.05,2]" },
     gainGold: { amount: "number[1,1000000]", pctInterest: "number[0,1]" },
     goldToAtkSpeed: { goldCost: "number[1,100000]", pct: "number[0.01,5]" },
     summonOnDeath: { count: "number[1,50]", unitKey: "string", hpPct: "number[0.1,2]" },
     grantRandomLoot: { goldMin: "number[0,100000]", goldMax: "number[0,1000000]", cardChance: "number[0,1]" },
     expandGrid: { targetSize: "number[3,6]" },
     cloneSquad: { copies: "number[1,5]", statPct: "number[0.2,1.5]" }
   },
   stats: ["hp", "atk", "atkSpeed", "range", "moveSpeed", "count", "armor", "critRate", "cdr"],
   quotas: {
     kings: 12,
     cardsPerKing: 7,
     citadelSkills: 12,
     decrees: 24,
     relics: 20,
     ascensions: 10,
     metaTalents: 10,
     wonders: 4,
     rainbowCards: 12,
     bounties: 12
   },
   customEffects: [
     "backlineAssassinate",
     "timeFreezeField",
     "doubleYearGrowth",
     "resurrectFallen",
     "recastSpellEcho"
   ]
 };

 function safeNum(n, fallback, min, max) {
   if (root && root.RL_BRIDGE && typeof root.RL_BRIDGE.safeNum === "function") {
     return root.RL_BRIDGE.safeNum(n, fallback, min, max);
   }
   var fb = typeof fallback === "number" && isFinite(fallback) ? fallback : 0;
   var val = typeof n === "number" && isFinite(n) ? n : fb;
   if (typeof min === "number" && val < min) val = min;
   if (typeof max === "number" && val > max) val = max;
   return val;
 }

 function createRng(seed) {
   var s = (Number(seed) || 1337) >>> 0;
   if (s === 0) s = 2463534242;
   return {
     seed: s,
     next: function () {
       s = (s + 0x6D2B79F5) >>> 0;
       var t = Math.imul(s ^ (s >>> 15), 1 | s);
       t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
       return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
     },
     int: function (min, max) {
       var lo = Math.floor(min);
       var hi = Math.floor(max);
       if (hi <= lo) return lo;
       return lo + Math.floor(this.next() * (hi - lo + 1));
     },
     pick: function (arr) {
       if (!arr || arr.length === 0) return null;
       return arr[Math.floor(this.next() * arr.length)];
     },
     shuffle: function (arr) {
       var out = arr.slice();
       for (var i = out.length - 1; i > 0; i--) {
         var j = Math.floor(this.next() * (i + 1));
         var tmp = out[i];
         out[i] = out[j];
         out[j] = tmp;
       }
       return out;
     }
   };
 }

 var FALLBACK_DATA = {
   kings: [
     {
       id: "k01",
       name: "均衡之王",
       title: "王冠守護者",
       color: "#d4af37",
       accent: "#3b82f6",
       spriteKey: "king_k01",
       desc: "攻守兼備的騎士王國，以鐵匠鍛造與城牆光環構築無懈可擊的方陣。",
       citadelSkill: {
         id: "cs_k01",
         name: "巨石轟擊",
         cooldown: 8,
         vfxKey: "vfx_boulder",
         desc: "向目標區域發射王城巨型投石，造成大範圍物理重擊並擊暈緩速敵軍。",
         effects: [
           { trigger: "onCitadelCast", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 115, radius: 135, scaleAtk: 1.2 }, stacking: "none", cap: 1 },
           { trigger: "onCitadelCast", condition: "always", target: "enemyArea", effect: "applySlow", params: { pct: 0.35, duration: 3.5 }, stacking: "refresh", cap: 1 }
         ]
       },
       cards: [
         {
           id: "k01_c1", kingId: "k01", name: "皇家騎士", type: "unit", role: "melee", spriteKey: "unit_knight",
           desc: "堅實的重甲步騎，高血量與護甲能穩守前線。",
           stats: { hp: 150, atk: 19, atkSpeed: 1.0, range: 34, moveSpeed: 70, count: 6, armor: 0.22, critRate: 0.08, cdr: 0 },
           effects: [{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 6, unitKey: "unit_knight" }, stacking: "add", cap: 300 }]
         },
         {
           id: "k01_c2", kingId: "k01", name: "長弓手", type: "unit", role: "ranged", spriteKey: "unit_archer",
           desc: "超遠射程的王國射手，於後方持續傾瀉箭雨。",
           stats: { hp: 65, atk: 21, atkSpeed: 1.25, range: 225, moveSpeed: 58, count: 7, armor: 0.05, critRate: 0.16, cdr: 0 },
           effects: [{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 7, unitKey: "unit_archer" }, stacking: "add", cap: 300 }]
         },
         {
           id: "k01_c3", kingId: "k01", name: "投石車", type: "tower", role: "siege", spriteKey: "bld_catapult",
           desc: "陣地後方的攻城巨械，對敵群造成範圍轟炸。",
           stats: { hp: 230, atk: 46, atkSpeed: 0.55, range: 470, moveSpeed: 0, count: 1, armor: 0.18, critRate: 0.1, cdr: 0 },
           effects: [{ trigger: "onAttack", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 30, radius: 90, scaleAtk: 0.85 }, stacking: "none", cap: 1 }]
         },
         {
           id: "k01_c4", kingId: "k01", name: "鐵匠鋪", type: "building", role: "aura", spriteKey: "bld_smithy",
           desc: "使相鄰 4 格友軍與防禦塔獲得 +28% 攻擊力，每次升級額外強化。",
           stats: { hp: 190, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.2, critRate: 0, cdr: 0 },
           effects: [{ trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "atk", pct: 0.28, flat: 0, permanent: false }, stacking: "add", cap: 10 }]
         },
         {
           id: "k01_c5", kingId: "k01", name: "皇家營房", type: "building", role: "aura", spriteKey: "bld_barracks",
           desc: "使相鄰 4 格兵營每年永久增加 +2 名出戰士兵。",
           stats: { hp: 185, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.15, critRate: 0, cdr: 0 },
           effects: [{ trigger: "onYearEnd", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "count", pct: 0, flat: 2, permanent: true }, stacking: "add", cap: 200 }]
         },
         {
           id: "k01_c6", kingId: "k01", name: "堡壘城牆", type: "building", role: "defense", spriteKey: "bld_wall",
           desc: "開戰時為相鄰格單位賦予厚重護盾並提升 +25% 生命。",
           stats: { hp: 340, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.35, critRate: 0, cdr: 0 },
           effects: [
             { trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "hp", pct: 0.25, flat: 0, permanent: false }, stacking: "add", cap: 10 },
             { trigger: "onBattleStart", condition: "always", target: "adjacent4", effect: "grantShield", params: { amount: 50, pctMaxHp: 0.25, duration: 15 }, stacking: "add", cap: 5 }
           ]
         },
         {
           id: "k01_c7", kingId: "k01", name: "戰鼓號令", type: "spell", role: "buff", spriteKey: "spell_drum",
           desc: "即時法術：選定領地格及其相鄰格永久獲得 +18% 攻速與 +16% 攻擊。",
           stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
           effects: [
             { trigger: "onPlace", condition: "always", target: "targetAndAdj4", effect: "buffSelfPermanent", params: { stat: "atkSpeed", pct: 0.18, flat: 0 }, stacking: "add", cap: 10 },
             { trigger: "onPlace", condition: "always", target: "targetAndAdj4", effect: "buffSelfPermanent", params: { stat: "atk", pct: 0.16, flat: 0 }, stacking: "add", cap: 10 }
           ]
         }
       ]
     },
     {
       id: "k02",
       name: "鮮血之王",
       title: "猩紅暴君",
       color: "#dc2626",
       accent: "#991b1b",
       spriteKey: "king_k02",
       desc: "以友軍犧牲換取無盡力量的血族霸主，越戰越勇且自帶強大吸血。",
       citadelSkill: {
         id: "cs_k02",
         name: "血爆收割",
         cooldown: 7.5,
         vfxKey: "vfx_blood_slash",
         desc: "引爆目標區域的鮮血魔力，重創敵人並為全場友軍回復生命。",
         effects: [
           { trigger: "onCitadelCast", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 125, radius: 135, scaleAtk: 1.3 }, stacking: "none", cap: 1 },
           { trigger: "onCitadelCast", condition: "always", target: "allAllies", effect: "healAllies", params: { amount: 45, pctMaxHp: 0.14, radius: 999 }, stacking: "none", cap: 1 }
         ]
       },
       cards: [
         {
           id: "k02_c1", kingId: "k02", name: "血祭狂徒", type: "unit", role: "melee", spriteKey: "unit_zealot",
           desc: "成群結隊的狂熱衝鋒兵，陣亡後為血祭體系提供大量養分。",
           stats: { hp: 80, atk: 24, atkSpeed: 1.32, range: 30, moveSpeed: 94, count: 10, armor: 0.0, critRate: 0.12, cdr: 0 },
           effects: [{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 10, unitKey: "unit_zealot" }, stacking: "add", cap: 400 }]
         },
         {
           id: "k02_c2", kingId: "k02", name: "吸血鬼領主", type: "unit", role: "melee", spriteKey: "unit_vampire",
           desc: "高貴的猩紅精銳，攻擊附帶 32% 吸血以戰養戰。",
           stats: { hp: 220, atk: 36, atkSpeed: 1.15, range: 38, moveSpeed: 76, count: 3, armor: 0.16, critRate: 0.2, cdr: 0 },
           effects: [
             { trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 3, unitKey: "unit_vampire" }, stacking: "add", cap: 200 },
             { trigger: "onAttack", condition: "always", target: "self", effect: "lifesteal", params: { pct: 0.32 }, stacking: "add", cap: 1.5 }
           ]
         },
         {
           id: "k02_c3", kingId: "k02", name: "惡魔祭壇", type: "building", role: "aura", spriteKey: "bld_demon_altar",
           desc: "每當任意友軍單位陣亡，鄰格單位永久獲得 +1% 攻擊力。",
           stats: { hp: 210, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.12, critRate: 0, cdr: 0 },
           effects: [{ trigger: "onAllyDeath", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "atk", pct: 0.01, flat: 0, permanent: true }, stacking: "add", cap: 50 }]
         },
         {
           id: "k02_c4", kingId: "k02", name: "鮮血魔池", type: "building", role: "aura", spriteKey: "bld_blood_pool",
           desc: "使相鄰 4 格友軍獲得 22% 攻擊吸血與 +18% 生命。",
           stats: { hp: 185, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.1, critRate: 0, cdr: 0 },
           effects: [
             { trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "hp", pct: 0.18, flat: 0, permanent: false }, stacking: "add", cap: 10 },
             { trigger: "onAttack", condition: "always", target: "adjacent4", effect: "lifesteal", params: { pct: 0.22 }, stacking: "add", cap: 1.5 }
           ]
         },
         {
           id: "k02_c5", kingId: "k02", name: "猩紅尖塔", type: "tower", role: "ranged", spriteKey: "tower_crimson",
           desc: "發射連鎖血箭彈跳 3 名敵人，造成持續壓制。",
           stats: { hp: 195, atk: 34, atkSpeed: 0.95, range: 435, moveSpeed: 0, count: 1, armor: 0.1, critRate: 0.14, cdr: 0 },
           effects: [{ trigger: "onAttack", condition: "always", target: "enemy", effect: "chainDamage", params: { amount: 28, jumps: 3, falloff: 0.82 }, stacking: "none", cap: 1 }]
         },
         {
           id: "k02_c6", kingId: "k02", name: "獻祭儀式", type: "spell", role: "buff", spriteKey: "spell_sacrifice",
           desc: "即時法術：強化選定格永久 +38% 攻擊與 +2 名兵力。",
           stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
           effects: [
             { trigger: "onPlace", condition: "always", target: "target", effect: "buffSelfPermanent", params: { stat: "atk", pct: 0.38, flat: 0 }, stacking: "add", cap: 10 },
             { trigger: "onPlace", condition: "always", target: "target", effect: "buffSelfPermanent", params: { stat: "count", pct: 0, flat: 2 }, stacking: "add", cap: 200 }
           ]
         },
         {
           id: "k02_c7", kingId: "k02", name: "嗜血狂潮", type: "spell", role: "buff", spriteKey: "spell_frenzy",
           desc: "即時法術：全領地單位永久獲得 +12% 攻速與 +10% 暴擊率。",
           stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
           effects: [
             { trigger: "onPlace", condition: "always", target: "allTiles", effect: "buffSelfPermanent", params: { stat: "atkSpeed", pct: 0.12, flat: 0 }, stacking: "add", cap: 10 },
             { trigger: "onPlace", condition: "always", target: "allTiles", effect: "buffSelfPermanent", params: { stat: "critRate", pct: 0, flat: 0.1 }, stacking: "add", cap: 1 }
           ]
         }
       ]
     }
   ],
   decrees: [
     { id: "dec_01", name: "開疆拓土令", desc: "立即免費開拓 3 塊外圍鎖鏈地塊。", effect: { trigger: "onPlace", target: "global", effect: "expandGrid", params: { targetSize: 5 } } },
     { id: "dec_02", name: "全國皆兵令", desc: "所有兵營產兵數量 +25%。", statBuff: { stat: "count", pct: 0.25 } },
     { id: "dec_03", name: "王室精鍛令", desc: "全軍攻擊力 +24%。", statBuff: { stat: "atk", pct: 0.24 } },
     { id: "dec_04", name: "重甲衛隊令", desc: "全軍生命值 +28%。", statBuff: { stat: "hp", pct: 0.28 } }
   ],
   relics: [
     { id: "rel_01", name: "黃金號角", cost: 45, desc: "全軍攻速 +18%。", statBuff: { stat: "atkSpeed", pct: 0.18 } },
     { id: "rel_02", name: "遠古王印", cost: 50, desc: "每年戰勝額外獲得 +16 金幣。", goldPerYear: 16 },
     { id: "rel_03", name: "雙生沙漏", cost: 60, desc: "主堡主動技冷卻縮短 20%。", statBuff: { stat: "cdr", flat: 0.2 } }
   ],
   diplomacyEvents: [
     { year: 4, title: "初次諸王議會", desc: "邊境烽煙漸起，決定你的外交國策。" },
     { year: 10, title: "十年盟約大會", desc: "強權林立，宣戰掠奪抑或合縱連橫？" },
     { year: 16, title: "中葉霸權會議", desc: "各大王國開始集結精銳軍團。" },
     { year: 22, title: "鐵血外交峰會", desc: "帝國版圖趨於白熱化，抉擇將影響終局。" },
     { year: 28, title: "終戰前夕宣言", desc: "為第 36 年王座決戰做好最後準備。" }
   ],
   ascensions: [
     { level: 1, name: "飛升 I", desc: "敵軍生命與攻擊 +12%。", enemyHpMult: 1.12, enemyAtkMult: 1.12 },
     { level: 2, name: "飛升 II", desc: "敵軍數量 +8%，生命 +22%。", enemyHpMult: 1.22, enemyAtkMult: 1.2, enemyCountMult: 1.08 }
   ],
   metaTalents: [
     { id: "mt_01", name: "王室金庫", maxRank: 5, cost: 20, desc: "開局額外獲得 +12 金幣／級。", key: "startGold", perRank: 12 },
     { id: "mt_02", name: "精銳徵召", maxRank: 5, cost: 25, desc: "全軍基礎攻擊 +6%／級。", key: "atkPct", perRank: 0.06 },
     { id: "mt_03", name: "鋼鐵城防", maxRank: 5, cost: 25, desc: "全軍基礎生命 +7%／級。", key: "hpPct", perRank: 0.07 }
   ],
   wonders: [
     { id: "wonder_gold", name: "黃金礦脈", tileKey: "wonder_gold", iconKey: "bld_treasure", color: "#f59e0b", defaultCoords: { r: 0, c: 2 }, desc: "建於此格每年戰勝額外 +15 金幣。", bonusType: "goldPerWin", goldBonus: 15, stat: "gold", pct: 0, flat: 15, targetScope: "self" },
     { id: "wonder_mana", name: "奧術魔力泉", tileKey: "wonder_mana", iconKey: "bld_obelisk", color: "#38bdf8", defaultCoords: { r: 2, c: 0 }, desc: "相鄰 4 格攻速提升 +30%。", bonusType: "adjacentAura", goldBonus: 0, stat: "atkSpeed", pct: 0.3, flat: 0, targetScope: "adjacent4" },
     { id: "wonder_ruin", name: "古戰場遺跡", tileKey: "wonder_ruin", iconKey: "bld_barracks", color: "#a855f7", defaultCoords: { r: 4, c: 2 }, desc: "駐紮於此格的兵營士兵數量 +4 名。", bonusType: "selfStat", goldBonus: 0, stat: "count", pct: 0, flat: 4, targetScope: "selfUnit" },
     { id: "wonder_hill", name: "箭塔高地", tileKey: "wonder_hill", iconKey: "bld_catapult", color: "#22c55e", defaultCoords: { r: 2, c: 4 }, desc: "駐紮於此格的遠程與防禦塔攻擊 +45%。", bonusType: "rangedOrTowerAtk", goldBonus: 0, stat: "atk", pct: 0.45, flat: 0, targetScope: "selfRangedOrTower" }
   ],
   rainbowCards: [
     {
       id: "rb_01", kingId: "rainbow", name: "鏡像萬華鏡", rarity: "rainbow", frameKey: "card_rainbow", type: "spell", role: "miracle",
       spriteKey: "spell_mirror", vfxKey: "vfx_buff_spark", miracleAction: "mirrorAdjacent",
       desc: "彩虹奇蹟：選定已解鎖空地，複製其相鄰最強建築或兵營（完整保留星級）。",
       stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
       effects: [{ trigger: "onPlace", condition: "always", target: "target", effect: "cloneSquad", params: { copies: 1, statPct: 1.0 }, stacking: "none", cap: 1 }]
     },
     {
       id: "rb_02", kingId: "rainbow", name: "星輝整行升階", rarity: "rainbow", frameKey: "card_rainbow", type: "spell", role: "miracle",
       spriteKey: "bld_observatory", vfxKey: "vfx_holy_beam", miracleAction: "promoteRow",
       desc: "彩虹奇蹟：選定格所在整橫行的所有已建單位強制升 1 星（最高三星）。",
       stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
       effects: [{ trigger: "onPlace", condition: "always", target: "target", effect: "buffSelfPermanent", params: { stat: "atk", pct: 0.25, flat: 0 }, stacking: "add", cap: 20 }]
     },
     {
       id: "rb_07", kingId: "rainbow", name: "點金成山聖典", rarity: "rainbow", frameKey: "card_rainbow", type: "spell", role: "miracle",
       spriteKey: "bld_treasure", vfxKey: "vfx_coin_rain", miracleAction: "goldenTransmute",
       desc: "彩虹奇蹟：國庫立即進帳 +65 金幣，全領地單位永久 +15% 暴擊率。",
       stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
       effects: [
         { trigger: "onPlace", condition: "always", target: "global", effect: "gainGold", params: { amount: 65, pctInterest: 0 }, stacking: "none", cap: 1 },
         { trigger: "onPlace", condition: "always", target: "allTiles", effect: "buffSelfPermanent", params: { stat: "critRate", pct: 0, flat: 0.15 }, stacking: "add", cap: 2 }
       ]
     }
   ],
   bounties: [
     { id: "bty_01", stage: 1, name: "開疆先鋒", desc: "第 8 年前開拓至少 2 塊外圍鎖鏈地塊。", metric: "plotsBought", target: 2, deadlineYear: 8, rewardType: "rainbowDraft", rewardGold: 25, rewardLabel: "彩虹奇蹟卡＋25金" },
     { id: "bty_05", stage: 2, name: "版圖擴張者", desc: "第 18 年前開拓至少 6 塊外圍地塊。", metric: "plotsBought", target: 6, deadlineYear: 18, rewardType: "rainbowDraft", rewardGold: 45, rewardLabel: "彩虹奇蹟卡＋45金" },
     { id: "bty_09", stage: 3, name: "帝國大一統", desc: "第 30 年前開拓至少 12 塊外圍地塊。", metric: "plotsBought", target: 12, deadlineYear: 30, rewardType: "rainbowDraft", rewardGold: 75, rewardLabel: "彩虹奇蹟卡＋75金" }
   ],
   enemyBlueprints: [],
   endlessScaling: { baseYear: 36, hpGrowthPerYear: 1.24, atkGrowthPerYear: 1.19, countGrowthPerYear: 1.07 }
 };

 function assembleCatalog(acceptedParts) {
   var src = acceptedParts || {};
   var kings = [];
   var partKeys = ["kings_a", "kings_b", "kings_c", "kings_d"];
   for (var i = 0; i < partKeys.length; i++) {
     var p = src[partKeys[i]];
     if (p && Array.isArray(p.kings)) {
       for (var j = 0; j < p.kings.length; j++) kings.push(p.kings[j]);
     }
   }
   var meta = src.meta || {};
   var v2 = src.v2_ext || {};
   var isFallback = kings.length < 2;
   if (isFallback) {
     kings = FALLBACK_DATA.kings.slice();
     meta = FALLBACK_DATA;
   }

   var wonders = Array.isArray(v2.wonders) && v2.wonders.length ? v2.wonders : FALLBACK_DATA.wonders;
   var rainbowCards = Array.isArray(v2.rainbowCards) && v2.rainbowCards.length ? v2.rainbowCards : FALLBACK_DATA.rainbowCards;
   var bounties = Array.isArray(v2.bounties) && v2.bounties.length ? v2.bounties : FALLBACK_DATA.bounties;
   var enemyBlueprints = Array.isArray(v2.enemyBlueprints) ? v2.enemyBlueprints : [];
   var overrides = v2.spriteOverrides || {};

   var kingById = Object.create(null);
   var cardById = Object.create(null);
   for (var k = 0; k < kings.length; k++) {
     var king = kings[k];
     kingById[king.id] = king;
     if (Array.isArray(king.cards)) {
       for (var c = 0; c < king.cards.length; c++) {
         var cardObj = king.cards[c];
         if (overrides[cardObj.id]) cardObj.spriteKey = overrides[cardObj.id];
         cardById[cardObj.id] = cardObj;
       }
     }
   }

   var rainbowById = Object.create(null);
   for (var rb = 0; rb < rainbowCards.length; rb++) {
     var rCard = rainbowCards[rb];
     if (overrides[rCard.id]) rCard.spriteKey = overrides[rCard.id];
     rainbowById[rCard.id] = rCard;
     cardById[rCard.id] = rCard;
   }

   var wonderById = Object.create(null);
   for (var w = 0; w < wonders.length; w++) wonderById[wonders[w].id] = wonders[w];

   var blueprintByKing = Object.create(null);
   for (var bp = 0; bp < enemyBlueprints.length; bp++) blueprintByKing[enemyBlueprints[bp].kingId] = enemyBlueprints[bp];

   var decrees = Array.isArray(meta.decrees) && meta.decrees.length ? meta.decrees : FALLBACK_DATA.decrees;
   var relics = Array.isArray(meta.relics) && meta.relics.length ? meta.relics : FALLBACK_DATA.relics;
   var diplomacyEvents = Array.isArray(meta.diplomacyEvents) && meta.diplomacyEvents.length ? meta.diplomacyEvents : FALLBACK_DATA.diplomacyEvents;
   var ascensions = Array.isArray(meta.ascensions) && meta.ascensions.length ? meta.ascensions : FALLBACK_DATA.ascensions;
   var metaTalents = Array.isArray(meta.metaTalents) && meta.metaTalents.length ? meta.metaTalents : FALLBACK_DATA.metaTalents;
   var endlessScaling = meta.endlessScaling || FALLBACK_DATA.endlessScaling;

   var decreeById = Object.create(null);
   for (var d = 0; d < decrees.length; d++) decreeById[decrees[d].id] = decrees[d];
   var relicById = Object.create(null);
   for (var r = 0; r < relics.length; r++) relicById[relics[r].id] = relics[r];

   return {
     isFallback: isFallback,
     kings: kings,
     kingById: kingById,
     cardById: cardById,
     rainbowCards: rainbowCards,
     rainbowById: rainbowById,
     wonders: wonders,
     wonderById: wonderById,
     bounties: bounties,
     enemyBlueprints: enemyBlueprints,
     blueprintByKing: blueprintByKing,
     decrees: decrees,
     decreeById: decreeById,
     relics: relics,
     relicById: relicById,
     diplomacyEvents: diplomacyEvents,
     ascensions: ascensions,
     metaTalents: metaTalents,
     endlessScaling: endlessScaling
   };
 }

 function makeEmptyPerm() {
   return { hp: 0, atk: 0, atkSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0, hpPct: 0, atkPct: 0, atkSpeedPct: 0 };
 }

 function createGrid(size) {
   var grid = [];
   for (var r = 0; r < size; r++) {
     var row = [];
     for (var c = 0; c < size; c++) row.push(null);
     grid.push(row);
   }
   return grid;
 }

 function createDefaultUnlocked(size) {
   var grid = [];
   for (var r = 0; r < size; r++) {
     var row = [];
     for (var c = 0; c < size; c++) {
       var isInner = r >= 1 && r <= size - 2 && c >= 1 && c <= size - 2;
       row.push(isInner);
     }
     grid.push(row);
   }
   return grid;
 }

 function createWonderMap(size, wonders) {
   var map = createGrid(size);
   var list = wonders || [];
   for (var i = 0; i < list.length; i++) {
     var w = list[i];
     var coords = w.defaultCoords || { r: 0, c: 2 };
     if (coords.r >= 0 && coords.r < size && coords.c >= 0 && coords.c < size) {
       map[coords.r][coords.c] = w.id;
     }
   }
   return map;
 }

 function getPlotBuyCost(state) {
   return 18 + safeNum(state.plotsBought, 0, 0, 100) * 10;
 }

 function countUnlockedWonders(state) {
   var cnt = 0;
   for (var r = 0; r < state.gridSize; r++) {
     for (var c = 0; c < state.gridSize; c++) {
       if (state.unlockedPlots[r][c] && state.plotWonders[r][c]) cnt++;
     }
   }
   return cnt;
 }

 function buyPlot(state, r, c) {
   if (r < 0 || r >= state.gridSize || c < 0 || c >= state.gridSize) {
     return { ok: false, reason: "無效領地座標" };
   }
   if (state.unlockedPlots[r][c]) {
     return { ok: false, reason: "該地塊已開拓" };
   }
   var cost = getPlotBuyCost(state);
   if (state.gold < cost) {
     return { ok: false, reason: "金幣不足（需要 " + cost + " 金幣）" };
   }
   state.gold -= cost;
   state.unlockedPlots[r][c] = true;
   state.plotsBought = (state.plotsBought || 0) + 1;
   var wId = state.plotWonders[r][c] || null;
   if (!state.boardEvents) state.boardEvents = [];
   state.boardEvents.push({ type: "unlock_plot", r: r, c: c, wonderId: wId, cost: cost });
   updateBounties(state);
   return { ok: true, cost: cost, wonderId: wId };
 }

 function getDemolishRefund(tile) {
   if (!tile) return 0;
   return DEMOLISH_REFUND[Math.max(1, Math.min(3, tile.level || 1))] || 10;
 }

 function demolishTile(state, r, c) {
   if (state.phase !== "BUILD") return { ok: false, reason: "僅可在備戰建設期拆遷" };
   var tile = state.grid[r] && state.grid[r][c];
   if (!tile) return { ok: false, reason: "該格沒有建築或兵營" };
   var card = state.catalog.cardById[tile.cardId];
   var refund = getDemolishRefund(tile);
   state.grid[r][c] = null;
   state.gold += refund;
   if (!state.boardEvents) state.boardEvents = [];
   state.boardEvents.push({ type: "demolish", r: r, c: c, refund: refund });
   return { ok: true, refund: refund, cardName: card ? card.name : tile.cardId };
 }

 function unlockFreeOuterPlots(state, maxCount, preferWonders) {
   var unlockedAny = 0;
   var candidates = [];
   for (var r = 0; r < state.gridSize; r++) {
     for (var c = 0; c < state.gridSize; c++) {
       if (!state.unlockedPlots[r][c]) {
         candidates.push({ r: r, c: c, hasWonder: Boolean(state.plotWonders[r][c]) });
       }
     }
   }
   if (preferWonders) {
     candidates.sort(function (a, b) { return (b.hasWonder ? 1 : 0) - (a.hasWonder ? 1 : 0); });
   }
   for (var i = 0; i < candidates.length && unlockedAny < maxCount; i++) {
     var cell = candidates[i];
     state.unlockedPlots[cell.r][cell.c] = true;
     unlockedAny++;
     if (!state.boardEvents) state.boardEvents = [];
     state.boardEvents.push({ type: "unlock_plot", r: cell.r, c: cell.c, wonderId: state.plotWonders[cell.r][cell.c] || null, cost: 0 });
   }
   if (unlockedAny > 0) updateBounties(state);
   return unlockedAny > 0;
 }

 function expandStateGrid(state, targetSize) {
   return unlockFreeOuterPlots(state, 3, true);
 }

 function getAdjacentCoords(size, r, c, diag) {
   var dirs = [
     { dr: -1, dc: 0, dir: "N" },
     { dr: 1, dc: 0, dir: "S" },
     { dr: 0, dc: -1, dir: "W" },
     { dr: 0, dc: 1, dir: "E" }
   ];
   if (diag) {
     dirs.push({ dr: -1, dc: -1, dir: "NW" }, { dr: -1, dc: 1, dir: "NE" }, { dr: 1, dc: -1, dir: "SW" }, { dr: 1, dc: 1, dir: "SE" });
   }
   var out = [];
   for (var i = 0; i < dirs.length; i++) {
     var nr = r + dirs[i].dr;
     var nc = c + dirs[i].dc;
     if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
       out.push({ r: nr, c: nc, dir: dirs[i].dir });
     }
   }
   return out;
 }

 function applyStatBuffObj(b, sb) {
   if (!sb) return;
   var pct = safeNum(sb.pct, 0, -0.9, 10);
   var flat = safeNum(sb.flat, 0, -1000, 10000);
   if (sb.stat === "hp") b.hpPct += pct;
   else if (sb.stat === "atk") b.atkPct += pct;
   else if (sb.stat === "atkSpeed") b.atkSpeedPct += pct;
   else if (sb.stat === "count") b.countPct += pct;
   else if (sb.stat === "armor") b.armor += flat || pct;
   else if (sb.stat === "critRate") b.critRate += flat || pct;
   else if (sb.stat === "cdr") b.cdr += flat || pct;
 }

 function getGlobalBonuses(state) {
   var b = { hpPct: 0, atkPct: 0, atkSpeedPct: 0, countPct: 0, armor: 0, critRate: 0, cdr: 0, goldPerYear: 0 };
   var talents = state.metaTalentRanks || {};
   var mtList = state.catalog.metaTalents || [];
   for (var i = 0; i < mtList.length; i++) {
     var t = mtList[i];
     var rank = safeNum(talents[t.id], 0, 0, t.maxRank || 5);
     if (rank <= 0) continue;
     if (t.key === "atkPct") b.atkPct += rank * (t.perRank || 0.05);
     if (t.key === "hpPct") b.hpPct += rank * (t.perRank || 0.06);
     if (t.key === "atkSpeedPct") b.atkSpeedPct += rank * (t.perRank || 0.04);
     if (t.key === "countPct") b.countPct += rank * (t.perRank || 0.05);
     if (t.key === "cdr") b.cdr += rank * (t.perRank || 0.04);
     if (t.key === "goldPerYear") b.goldPerYear += rank * (t.perRank || 4);
   }
   for (var d = 0; d < state.decreeIds.length; d++) {
     var dec = state.catalog.decreeById[state.decreeIds[d]];
     if (dec && dec.statBuff) applyStatBuffObj(b, dec.statBuff);
   }
   for (var r = 0; r < state.relicIds.length; r++) {
     var rel = state.catalog.relicById[state.relicIds[r]];
     if (rel) {
       if (rel.statBuff) applyStatBuffObj(b, rel.statBuff);
       if (rel.goldPerYear) b.goldPerYear += rel.goldPerYear;
     }
   }
   return b;
 }

 function computeTileStats(state, r, c) {
   var tile = state.grid[r] && state.grid[r][c];
   if (!tile) return null;
   var card = state.catalog.cardById[tile.cardId];
   if (!card) return null;
   var base = card.stats || {};
   var lvMult = LEVEL_MULT[tile.level] || 1;
   var gb = getGlobalBonuses(state);
   var perm = tile.perm || makeEmptyPerm();

   var auraHpPct = 0;
   var auraAtkPct = 0;
   var auraSpdPct = 0;
   var auraCountPct = 0;
   var auraCountFlat = 0;
   var auraArmor = 0;
   var auraCrit = 0;
   var auraCdr = 0;
   var auraLifesteal = 0;
   var auraThorns = 0;
   var auraShieldPct = 0;
   var auraShieldFlat = 0;
   var auraCount = 0;
   var auraLayers = 0;

   var adj = getAdjacentCoords(state.gridSize, r, c, false);
   for (var i = 0; i < adj.length; i++) {
     var ar = adj[i].r;
     var ac = adj[i].c;
     var adjWonderId = state.unlockedPlots[ar][ac] ? state.plotWonders[ar][ac] : null;
     if (adjWonderId === "wonder_mana") {
       auraSpdPct += 0.3;
       auraCount++;
       auraLayers += 1;
     }
     var nTile = state.grid[ar][ac];
     if (!nTile) continue;
     var nCard = state.catalog.cardById[nTile.cardId];
     if (!nCard || !Array.isArray(nCard.effects)) continue;
     var nMult = 1 + (nTile.level - 1) * 0.6;
     var gaveToThis = false;
     for (var e = 0; e < nCard.effects.length; e++) {
       var eff = nCard.effects[e];
       var isAdjTarget = eff.target === "adjacent4" || eff.target === "adjacent8";
       if (!isAdjTarget) continue;
       gaveToThis = true;
       auraLayers += 1;
       if (eff.effect === "buffAdjacent" && eff.params && !eff.params.permanent) {
         var p = eff.params;
         var pct = safeNum(p.pct, 0, -0.9, 10) * nMult;
         var flt = safeNum(p.flat, 0, -1000, 10000) * nMult;
         if (p.stat === "hp") auraHpPct += pct;
         else if (p.stat === "atk") auraAtkPct += pct;
         else if (p.stat === "atkSpeed") auraSpdPct += pct;
         else if (p.stat === "count") { auraCountPct += pct; auraCountFlat += flt; }
         else if (p.stat === "armor") auraArmor += flt || pct;
         else if (p.stat === "critRate") auraCrit += flt || pct;
         else if (p.stat === "cdr") auraCdr += flt || pct;
       } else if (eff.effect === "lifesteal" && eff.params) {
         auraLifesteal += safeNum(eff.params.pct, 0, 0, 1.5) * nMult;
       } else if (eff.effect === "applyThorns" && eff.params) {
         auraThorns += safeNum(eff.params.pct, 0, 0, 5) * nMult;
       } else if (eff.effect === "grantShield" && eff.params) {
         auraShieldFlat += safeNum(eff.params.amount, 0, 0, 1e6) * nMult;
         auraShieldPct += safeNum(eff.params.pctMaxHp, 0, 0, 2) * nMult;
       }
     }
     if (gaveToThis) auraCount++;
   }

   var selfWonderId = state.plotWonders[r] && state.plotWonders[r][c];
   if (selfWonderId === "wonder_ruin" && card.type === "unit") {
     auraCountFlat += 4;
     auraCount++;
     auraLayers += 1;
   }
   if (selfWonderId === "wonder_hill" && (card.type === "tower" || card.role === "ranged" || card.role === "siege")) {
     auraAtkPct += 0.45;
     auraCount++;
     auraLayers += 1;
   }
   if (selfWonderId === "wonder_gold") {
     auraCount++;
   }

   var selfLifesteal = 0;
   var selfThorns = 0;
   if (Array.isArray(card.effects)) {
     for (var se = 0; se < card.effects.length; se++) {
       var ef = card.effects[se];
       if (ef.target === "self" && ef.effect === "lifesteal" && ef.params) {
         selfLifesteal += safeNum(ef.params.pct, 0, 0, 1.5);
       }
       if (ef.target === "self" && ef.effect === "applyThorns" && ef.params) {
         selfThorns += safeNum(ef.params.pct, 0, 0, 5);
       }
     }
   }

   var baseHp = Math.round(safeNum(base.hp, 60, 1, MAX_STAT) * lvMult);
   var baseAtk = Math.round(safeNum(base.atk, 10, 0, MAX_STAT) * lvMult);
   var baseAtkSpeed = Number(safeNum(base.atkSpeed, 1, 0, 12).toFixed(2));
   var baseCount = card.type === "unit" ? Math.round(safeNum(base.count, 4, 1, 500) * (1 + (tile.level - 1) * 0.65)) : (card.type === "tower" ? 1 : 0);

   var hp = safeNum((safeNum(base.hp, 60, 1, MAX_STAT) * lvMult + perm.hp) * (1 + gb.hpPct + auraHpPct + perm.hpPct), 60, 1, MAX_STAT);
   var atk = safeNum((safeNum(base.atk, 10, 0, MAX_STAT) * lvMult + perm.atk) * (1 + gb.atkPct + auraAtkPct + perm.atkPct), 10, 0, MAX_STAT);
   var atkSpeed = safeNum((safeNum(base.atkSpeed, 1, 0, 12) + perm.atkSpeed) * (1 + gb.atkSpeedPct + auraSpdPct + perm.atkSpeedPct), 1, 0, 12);
   var rawCount = card.type === "unit"
     ? Math.round((safeNum(base.count, 4, 1, 500) * (1 + (tile.level - 1) * 0.65) + perm.count + auraCountFlat) * (1 + gb.countPct + auraCountPct))
     : (card.type === "tower" ? 1 : 0);
   var count = card.type === "unit" ? safeNum(rawCount, 1, 1, 5000) : rawCount;
   var armor = safeNum(safeNum(base.armor, 0, 0, 0.85) + gb.armor + auraArmor + perm.armor, 0, 0, 0.85);
   var rawCrit = safeNum(base.critRate, 0.05, 0, 5) + gb.critRate + auraCrit + perm.critRate;
   var critRate = Math.min(1, Math.max(0, rawCrit));
   var critMult = 1.65 + Math.max(0, rawCrit - 1) * 0.75;
   var cdr = safeNum(safeNum(base.cdr, 0, 0, 0.75) + gb.cdr + auraCdr + perm.cdr, 0, 0, 0.75);

   return {
     hp: Math.round(hp),
     atk: Math.round(atk),
     atkSpeed: Number(atkSpeed.toFixed(2)),
     baseHp: baseHp,
     baseAtk: baseAtk,
     baseAtkSpeed: baseAtkSpeed,
     baseCount: baseCount,
     range: safeNum(base.range, 36, 0, 700),
     moveSpeed: safeNum(base.moveSpeed, 65, 0, 260),
     count: count,
     armor: armor,
     critRate: critRate,
     critMult: critMult,
     cdr: cdr,
     lifesteal: Math.min(1.5, selfLifesteal + auraLifesteal),
     thorns: Math.min(3.0, selfThorns + auraThorns),
     shieldFlat: Math.round(auraShieldFlat),
     shieldPct: auraShieldPct,
     auraCount: auraCount,
     auraLayers: auraLayers,
     wonderId: selfWonderId || null
   };
 }

 function buildStatPreviews(state, card, r, c, affected) {
   var list = [];
   var existing = state.grid[r][c];
   if (existing && existing.cardId === card.id && existing.level < 3) {
     var curSt = computeTileStats(state, r, c);
     var ratio = LEVEL_MULT[existing.level + 1] / (LEVEL_MULT[existing.level] || 1);
     if (curSt) {
       if (curSt.atk > 0) {
         list.push(card.name + " 攻擊 " + curSt.atk + " → " + Math.round(curSt.atk * ratio));
       }
       list.push("生命 " + curSt.hp + " → " + Math.round(curSt.hp * ratio));
     }
     return list;
   }

   var adj = getAdjacentCoords(state.gridSize, r, c, false);
   for (var e = 0; e < (card.effects || []).length; e++) {
     var ef = card.effects[e];
     if ((ef.target === "adjacent4" || ef.target === "targetAndAdj4") && ef.params) {
       var p = ef.params;
       for (var a = 0; a < adj.length; a++) {
         var nt = state.grid[adj[a].r][adj[a].c];
         if (!nt) continue;
         var nc = state.catalog.cardById[nt.cardId];
         var nSt = computeTileStats(state, adj[a].r, adj[a].c);
         if (!nc || !nSt) continue;
         if (p.stat === "atk" && p.pct > 0 && nSt.atk > 0) {
           var nextAtk = Math.round(nSt.atk * (1 + p.pct));
           list.push(nc.name + " 攻擊 " + nSt.atk + " → " + nextAtk + " (+" + Math.round(p.pct * 100) + "%)");
         } else if (p.stat === "atkSpeed" && p.pct > 0 && nSt.atkSpeed > 0) {
           var nextSpd = (nSt.atkSpeed * (1 + p.pct)).toFixed(2);
           list.push(nc.name + " 攻速 " + nSt.atkSpeed + " → " + nextSpd);
         } else if (p.stat === "hp" && p.pct > 0) {
           var nextHp = Math.round(nSt.hp * (1 + p.pct));
           list.push(nc.name + " 生命 " + nSt.hp + " → " + nextHp);
         } else if (p.stat === "count" && (p.flat > 0 || p.pct > 0) && nSt.count > 0) {
           var nextCnt = nSt.count + Math.round(p.flat || 0);
           list.push(nc.name + " 兵力 " + nSt.count + " → " + nextCnt);
         }
         if (list.length >= 2) break;
       }
     }
     if (list.length >= 2) break;
   }
   return list;
 }

 function previewPlacement(state, cardId, r, c) {
   var card = state.catalog.cardById[cardId];
   if (!card || r < 0 || r >= state.gridSize || c < 0 || c >= state.gridSize) {
     return { valid: false, mode: "invalid", affectedCells: [], statPreviews: [], reason: "無效領地座標" };
   }
   if (!state.unlockedPlots[r][c]) {
     return { valid: false, mode: "locked", affectedCells: [], statPreviews: [], reason: "此為鎖鏈邊境地塊，需先花費 " + getPlotBuyCost(state) + " 金幣買地開拓" };
   }

   var existing = state.grid[r][c];
   var affected = [];
   var adj = getAdjacentCoords(state.gridSize, r, c, false);

   if (card.type === "spell") {
     var action = card.miracleAction || "";
     if (action === "mirrorAdjacent") {
       if (existing) return { valid: false, mode: "blocked", affectedCells: [], statPreviews: [], reason: "鏡像萬華鏡需選取已開拓之空地" };
       var bestAdj = findStrongestAdjacentTile(state, r, c);
       if (!bestAdj) return { valid: false, mode: "blocked", affectedCells: [], statPreviews: [], reason: "相鄰 4 格沒有可複製的建築或兵營" };
       affected.push({ r: r, c: c, dir: "SELF", label: "鏡像複製" });
       affected.push({ r: bestAdj.r, c: bestAdj.c, dir: "SRC", label: "複製來源" });
       return { valid: true, mode: "spell", affectedCells: affected, statPreviews: [], reason: "複製相鄰最強單位並保留星級" };
     }
     if (action === "promoteRow") {
       for (var pc = 0; pc < state.gridSize; pc++) {
         if (state.grid[r][pc] && state.grid[r][pc].level < 3) {
           affected.push({ r: r, c: pc, dir: "ROW", label: "整行升星" });
         }
       }
       return { valid: true, mode: "spell", affectedCells: affected, statPreviews: [], reason: "整橫行單位強制升 1 星" };
     }
     if (action === "promoteCol") {
       for (var pr = 0; pr < state.gridSize; pr++) {
         if (state.grid[pr][c] && state.grid[pr][c].level < 3) {
           affected.push({ r: pr, c: c, dir: "COL", label: "整列升星" });
         }
       }
       return { valid: true, mode: "spell", affectedCells: affected, statPreviews: [], reason: "整直列單位強制升 1 星" };
     }
     if (action === "demolishDoubleGold") {
       if (!existing) return { valid: false, mode: "blocked", affectedCells: [], statPreviews: [], reason: "需指定已有單位的領地格拆除" };
       affected.push({ r: r, c: c, dir: "SELF", label: "拆解 +" + (existing.level * 45) + "金" });
       for (var da = 0; da < adj.length; da++) {
         if (state.grid[adj[da].r][adj[da].c]) affected.push({ r: adj[da].r, c: adj[da].c, dir: adj[da].dir, label: "+25% 攻擊" });
       }
       return { valid: true, mode: "spell", affectedCells: affected, statPreviews: [], reason: "拆除獲雙倍金幣並強化鄰格" };
     }

     var needsTarget = false;
     for (var i = 0; i < (card.effects || []).length; i++) {
       var tg = card.effects[i].target;
       if (tg === "target" || tg === "targetAndAdj4") needsTarget = true;
     }
     if (needsTarget && !existing) {
       return { valid: false, mode: "spell", affectedCells: [], statPreviews: [], reason: "需指定已有建築或兵營之領地格" };
     }
     affected.push({ r: r, c: c, dir: "SELF", label: "法術生效" });
     for (var j = 0; j < adj.length; j++) {
       if (state.grid[adj[j].r][adj[j].c]) {
         affected.push({ r: adj[j].r, c: adj[j].c, dir: adj[j].dir, label: "鄰格連動" });
       }
     }
     return { valid: true, mode: "spell", affectedCells: affected, statPreviews: buildStatPreviews(state, card, r, c, affected), reason: "施放即時法術" };
   }

   if (existing) {
     if (existing.cardId === cardId && existing.level < 3) {
       affected.push({ r: r, c: c, dir: "SELF", label: "升星 ★" + (existing.level + 1) });
       return { valid: true, mode: "upgrade", affectedCells: affected, statPreviews: buildStatPreviews(state, card, r, c, affected), reason: "同卡疊星進階至 ★" + (existing.level + 1) };
     }
     return { valid: false, mode: "blocked", affectedCells: [], statPreviews: [], reason: existing.level >= 3 ? "該格已達最高三星" : "該格已有其他單位" };
   }

   var givesAura = false;
   for (var e = 0; e < (card.effects || []).length; e++) {
     if (card.effects[e].target === "adjacent4" || card.effects[e].target === "adjacent8") givesAura = true;
   }
   var statDeltas = [];
   for (var a = 0; a < adj.length; a++) {
     var ar = adj[a].r;
     var ac = adj[a].c;
     if (state.unlockedPlots[ar][ac] && state.plotWonders[ar][ac] === "wonder_mana") {
       affected.push({ r: ar, c: ac, dir: adj[a].dir, label: "魔力泉 +30%攻速" });
     }
     var nt = state.grid[ar][ac];
     if (!nt) continue;
     if (givesAura) {
       affected.push({ r: ar, c: ac, dir: adj[a].dir, label: "賦予光環" });
       var preSt = computeTileStats(state, ar, ac);
       state.grid[r][c] = { r: r, c: c, cardId: cardId, level: 1, perm: makeEmptyPerm() };
       var postSt = computeTileStats(state, ar, ac);
       state.grid[r][c] = null;
       if (preSt && postSt) {
         var targetCard = state.catalog.cardById[nt.cardId];
         var tName = targetCard ? targetCard.name : "友軍";
         if (postSt.atk !== preSt.atk) {
           var diffAtk = postSt.atk - preSt.atk;
           var pctAtk = preSt.atk > 0 ? Math.round((diffAtk / preSt.atk) * 100) : 0;
           statDeltas.push(tName + " 攻 " + preSt.atk + "→" + postSt.atk + " (+" + pctAtk + "%)");
         }
         if (postSt.atkSpeed !== preSt.atkSpeed) {
           var diffSpd = (postSt.atkSpeed - preSt.atkSpeed).toFixed(2);
           statDeltas.push(tName + " 攻速 " + preSt.atkSpeed + "→" + postSt.atkSpeed + " (+" + diffSpd + ")");
         }
         if (postSt.hp !== preSt.hp) {
           var diffHp = postSt.hp - preSt.hp;
           var pctHp = preSt.hp > 0 ? Math.round((diffHp / preSt.hp) * 100) : 0;
           statDeltas.push(tName + " 生命 " + preSt.hp + "→" + postSt.hp + " (+" + pctHp + "%)");
         }
         if (postSt.count !== preSt.count) {
           statDeltas.push(tName + " 兵力 " + preSt.count + "→" + postSt.count);
         }
       }
     }
     var nc = state.catalog.cardById[nt.cardId];
     if (nc && Array.isArray(nc.effects)) {
       for (var ne = 0; ne < nc.effects.length; ne++) {
         if (nc.effects[ne].target === "adjacent4" || nc.effects[ne].target === "adjacent8") {
           affected.push({ r: ar, c: ac, dir: adj[a].dir, label: "受光環加成" });
           break;
         }
       }
     }
   }
   var wonderHere = state.plotWonders[r][c];
   var reasonText = wonderHere ? "駐紮於天然奇觀地塊" : "放置於此領地格";
   return { valid: true, mode: "place", affectedCells: affected, statPreviews: buildStatPreviews(state, card, r, c, affected), statDeltas: statDeltas, reason: reasonText };
 }

 function findStrongestAdjacentTile(state, r, c) {
   var adj = getAdjacentCoords(state.gridSize, r, c, false);
   var best = null;
   var bestScore = -1;
   for (var i = 0; i < adj.length; i++) {
     var t = state.grid[adj[i].r][adj[i].c];
     if (!t) continue;
     var st = computeTileStats(state, adj[i].r, adj[i].c);
     var sc = t.level * 10000 + (st ? st.atk * Math.max(1, st.count) + st.hp : 0);
     if (sc > bestScore) {
       bestScore = sc;
       best = t;
     }
   }
   return best;
 }

 function applyPermBuffToTile(tile, params, scale) {
   if (!tile || !params) return;
   var s = scale || 1;
   var p = tile.perm || (tile.perm = makeEmptyPerm());
   var pct = safeNum(params.pct, 0, -0.9, 10) * s;
   var flat = safeNum(params.flat, 0, -1000, 10000) * s;
   if (params.stat === "hp") { p.hpPct += pct; p.hp += flat; }
   else if (params.stat === "atk") { p.atkPct += pct; p.atk += flat; }
   else if (params.stat === "atkSpeed") { p.atkSpeedPct += pct; p.atkSpeed += flat; }
   else if (params.stat === "count") { p.count += Math.round(flat + pct * 4); }
   else if (params.stat === "armor") { p.armor = Math.min(0.6, p.armor + flat + pct); }
   else if (params.stat === "critRate") { p.critRate = Math.min(1.5, p.critRate + flat + pct); }
   else if (params.stat === "cdr") { p.cdr = Math.min(0.6, p.cdr + flat + pct); }
 }

 function emitAuraBoardEvents(state, r, c, prev) {
   if (!state.boardEvents) state.boardEvents = [];
   var cells = (prev && prev.affectedCells) || [];
   for (var i = 0; i < cells.length; i++) {
     var ac = cells[i];
     if (ac.r === r && ac.c === c) continue;
     state.boardEvents.push({
       type: "aura_pulse",
       fromR: r,
       fromC: c,
       toR: ac.r,
       toC: ac.c,
       label: ac.label || "+光環",
       color: "#fbbf24"
     });
   }
 }

 function placeCard(state, choiceIndex, r, c, options) {
   if (state.phase !== "BUILD") return { ok: false, reason: "非建設階段" };
   var cardId = state.draftChoices[choiceIndex];
   var card = state.catalog.cardById[cardId];
   if (!card) return { ok: false, reason: "無效選項" };
   var prev = previewPlacement(state, cardId, r, c);
   if (!prev.valid) return { ok: false, reason: prev.reason };

   var echoCount = hasCustomOnGrid(state, "recastSpellEcho") && card.type === "spell" ? 2 : 1;

   if (card.type === "spell") {
     for (var rep = 0; rep < echoCount; rep++) {
       resolveSpellOnPlace(state, card, r, c);
     }
     emitAuraBoardEvents(state, r, c, prev);
   } else if (prev.mode === "upgrade") {
     state.grid[r][c].level = Math.min(3, state.grid[r][c].level + 1);
     triggerTileEffects(state, r, c, "onLevelUp");
     if (!state.boardEvents) state.boardEvents = [];
     state.boardEvents.push({ type: "level_up", r: r, c: c, level: state.grid[r][c].level, label: "★" + state.grid[r][c].level + " 進階!" });
     emitAuraBoardEvents(state, r, c, prev);
   } else {
     state.grid[r][c] = {
       r: r,
       c: c,
       cardId: cardId,
       level: 1,
       perm: makeEmptyPerm(),
       placedYear: state.year,
       lastDamage: 0,
       totalDamage: 0
     };
     triggerTileEffects(state, r, c, "onPlace");
     emitAuraBoardEvents(state, r, c, prev);
   }

   state.cardsPlayed += 1;
   state.draftChoices = [];
   state.isRainbowDraft = false;
   updateBounties(state);

   var opts = options || {};
   if (!opts.deferBattle) {
     startBattle(state);
   }
   return { ok: true, mode: prev.mode, echoCount: echoCount, boardEvents: (state.boardEvents || []).slice() };
 }

 function hasCustomOnGrid(state, customKey) {
   for (var r = 0; r < state.gridSize; r++) {
     for (var c = 0; c < state.gridSize; c++) {
       var t = state.grid[r][c];
       if (!t) continue;
       var card = state.catalog.cardById[t.cardId];
       if (!card || !Array.isArray(card.effects)) continue;
       for (var i = 0; i < card.effects.length; i++) {
         if (card.effects[i].effect === "custom" && card.effects[i].key === customKey) return true;
       }
     }
   }
   return false;
 }

 function resolveSpellOnPlace(state, card, r, c) {
   var action = card.miracleAction || "";
   if (action === "mirrorAdjacent") {
     var srcTile = findStrongestAdjacentTile(state, r, c);
     if (srcTile && !state.grid[r][c]) {
       state.grid[r][c] = {
         r: r,
         c: c,
         cardId: srcTile.cardId,
         level: srcTile.level,
         perm: Object.assign(makeEmptyPerm(), srcTile.perm || {}),
         placedYear: state.year,
         lastDamage: 0,
         totalDamage: 0
       };
     }
     return;
   }
   if (action === "promoteRow") {
     for (var pc = 0; pc < state.gridSize; pc++) {
       if (state.grid[r][pc] && state.grid[r][pc].level < 3) {
         state.grid[r][pc].level += 1;
         triggerTileEffects(state, r, pc, "onLevelUp");
       }
     }
     return;
   }
   if (action === "promoteCol") {
     for (var pr = 0; pr < state.gridSize; pr++) {
       if (state.grid[pr][c] && state.grid[pr][c].level < 3) {
         state.grid[pr][c].level += 1;
         triggerTileEffects(state, pr, c, "onLevelUp");
       }
     }
     return;
   }
   if (action === "demolishDoubleGold") {
     var targetTile = state.grid[r][c];
     if (targetTile) {
       state.gold += targetTile.level * 45;
       state.grid[r][c] = null;
       var adjD = getAdjacentCoords(state.gridSize, r, c, false);
       for (var d = 0; d < adjD.length; d++) {
         if (state.grid[adjD[d].r][adjD[d].c]) {
           applyPermBuffToTile(state.grid[adjD[d].r][adjD[d].c], { stat: "atk", pct: 0.25, flat: 0 }, 1);
         }
       }
     }
     return;
   }
   if (action === "wonderAwaken") {
     unlockFreeOuterPlots(state, 2, true);
     state.gold += 20;
     return;
   }

   var effs = card.effects || [];
   for (var i = 0; i < effs.length; i++) {
     var ef = effs[i];
     if (ef.effect === "expandGrid") {
       expandStateGrid(state, state.gridSize);
     } else if (ef.effect === "gainGold") {
       state.gold += safeNum(ef.params && ef.params.amount, 20, 0, 100000);
     } else if (ef.effect === "cloneSquad") {
       var src = state.grid[r][c];
       if (src) {
         var empty = findNearestEmptyCell(state, r, c);
         if (empty) {
           state.grid[empty.r][empty.c] = {
             r: empty.r,
             c: empty.c,
             cardId: src.cardId,
             level: 1,
             perm: Object.assign(makeEmptyPerm(), src.perm || {}),
             placedYear: state.year,
             lastDamage: 0,
             totalDamage: 0
           };
         }
       }
     } else if (ef.effect === "buffSelfPermanent" || ef.effect === "buffAdjacent") {
       if (ef.target === "allTiles") {
         for (var rr = 0; rr < state.gridSize; rr++) {
           for (var cc = 0; cc < state.gridSize; cc++) {
             if (state.grid[rr][cc]) applyPermBuffToTile(state.grid[rr][cc], ef.params, 1);
           }
         }
       } else if (ef.target === "targetAndAdj4") {
         if (state.grid[r][c]) applyPermBuffToTile(state.grid[r][c], ef.params, 1);
         var adj = getAdjacentCoords(state.gridSize, r, c, false);
         for (var a = 0; a < adj.length; a++) {
           if (state.grid[adj[a].r][adj[a].c]) applyPermBuffToTile(state.grid[adj[a].r][adj[a].c], ef.params, 1);
         }
       } else if (state.grid[r][c]) {
         applyPermBuffToTile(state.grid[r][c], ef.params, 1);
       }
     } else if (ef.effect === "grantRandomLoot") {
       var lo = safeNum(ef.params && ef.params.goldMin, 15, 0, 10000);
       var hi = safeNum(ef.params && ef.params.goldMax, 40, lo, 100000);
       state.gold += state.rng.int(lo, hi);
     }
   }
 }

 function findNearestEmptyCell(state, r, c) {
   var best = null;
   var bestD = 999;
   for (var rr = 0; rr < state.gridSize; rr++) {
     for (var cc = 0; cc < state.gridSize; cc++) {
       if (!state.unlockedPlots[rr][cc] || state.grid[rr][cc]) continue;
       var d = Math.abs(rr - r) + Math.abs(cc - c);
       if (d < bestD) { bestD = d; best = { r: rr, c: cc }; }
     }
   }
   return best;
 }

 function triggerTileEffects(state, r, c, triggerName) {
   var tile = state.grid[r][c];
   if (!tile) return;
   var card = state.catalog.cardById[tile.cardId];
   if (!card || !Array.isArray(card.effects)) return;
   var lvScale = 1 + (tile.level - 1) * 0.5;
   for (var i = 0; i < card.effects.length; i++) {
     var ef = card.effects[i];
     if (ef.trigger !== triggerName) continue;
     if (ef.effect === "gainGold") {
       var amt = safeNum(ef.params && ef.params.amount, 0, 0, 100000) * lvScale;
       var interest = Math.floor(state.gold * safeNum(ef.params && ef.params.pctInterest, 0, 0, 0.5));
       state.gold = safeNum(state.gold + Math.round(amt + interest), state.gold, 0, MAX_STAT);
     } else if (ef.effect === "goldToAtkSpeed") {
       var cost = safeNum(ef.params && ef.params.goldCost, 10, 1, 10000);
       if (state.gold >= cost) {
         state.gold -= cost;
         var adjG = getAdjacentCoords(state.gridSize, r, c, false);
         for (var g = 0; g < adjG.length; g++) {
           if (state.grid[adjG[g].r][adjG[g].c]) {
             applyPermBuffToTile(state.grid[adjG[g].r][adjG[g].c], { stat: "atkSpeed", pct: safeNum(ef.params.pct, 0.1, 0.01, 2) }, lvScale);
           }
         }
       }
     } else if (ef.effect === "buffAdjacent" && ef.params && ef.params.permanent) {
       var growthMult = hasCustomOnGrid(state, "doubleYearGrowth") && triggerName === "onYearEnd" ? 2 : 1;
       var adj = getAdjacentCoords(state.gridSize, r, c, false);
       for (var a = 0; a < adj.length; a++) {
         if (state.grid[adj[a].r][adj[a].c]) {
           applyPermBuffToTile(state.grid[adj[a].r][adj[a].c], ef.params, lvScale * growthMult);
         }
       }
     } else if (ef.effect === "buffSelfPermanent") {
       var gMult = hasCustomOnGrid(state, "doubleYearGrowth") && triggerName === "onYearEnd" ? 2 : 1;
       if (ef.target === "allTiles") {
         for (var ar = 0; ar < state.gridSize; ar++) {
           for (var ac = 0; ac < state.gridSize; ac++) {
             if (state.grid[ar][ac]) applyPermBuffToTile(state.grid[ar][ac], ef.params, lvScale * gMult);
           }
         }
       } else {
         applyPermBuffToTile(tile, ef.params, lvScale * gMult);
       }
     } else if (ef.effect === "grantRandomLoot") {
       var minG = safeNum(ef.params && ef.params.goldMin, 10, 0, 10000);
       var maxG = safeNum(ef.params && ef.params.goldMax, 30, minG, 100000);
       state.gold += state.rng.int(minG, maxG);
     }
   }
 }

 function getEndlessMultiplier(state) {
   if (state.year <= 36) return 1;
   var sc = state.catalog.endlessScaling || FALLBACK_DATA.endlessScaling;
   var extra = state.year - 36;
   return safeNum(Math.pow(sc.hpGrowthPerYear || 1.24, extra), 1, 1, 1e6);
 }

 function getAscensionMods(state) {
   var hpM = 1;
   var atkM = 1;
   var cntM = 1;
   var list = state.catalog.ascensions || [];
   for (var i = 0; i < list.length; i++) {
     if (list[i].level <= state.ascension) {
       if (list[i].enemyHpMult) hpM = Math.max(hpM, list[i].enemyHpMult);
       if (list[i].enemyAtkMult) atkM = Math.max(atkM, list[i].enemyAtkMult);
       if (list[i].enemyCountMult) cntM = Math.max(cntM, list[i].enemyCountMult);
     }
   }
   return { hpM: hpM, atkM: atkM, cntM: cntM };
 }

 function getEnemyKingdomPreview(state, kingIdOverride) {
   var targetKingId = kingIdOverride || state.enemyKingIds[(state.year - 1) % state.enemyKingIds.length] || state.catalog.kings[0].id;
   var enemyKing = state.catalog.kingById[targetKingId] || state.catalog.kings[0];
   var bp = state.catalog.blueprintByKing[enemyKing.id];
   var rawSlots = bp && Array.isArray(bp.slots) ? bp.slots : [];
   if (rawSlots.length === 0) {
     for (var i = 0; i < 9; i++) {
       var cCard = enemyKing.cards[i % enemyKing.cards.length];
       rawSlots.push({ r: Math.floor(i / 3), c: i % 3, cardId: cCard.id, baseLevel: i < 3 ? 2 : 1 });
     }
   }

   var yearBonusLv = state.year >= 22 ? 1 : 0;
   var sabotagedMap = state.enemySabotaged || {};
   var slots = [];
   var waveMap = Object.create(null);

   for (var s = 0; s < rawSlots.length; s++) {
     var sl = rawSlots[s];
     var card = state.catalog.cardById[sl.cardId] || enemyKing.cards[0];
     var sabKey = enemyKing.id + ":" + sl.r + "," + sl.c;
     var sabStatus = sabotagedMap[sabKey] || null;
     var lv = Math.min(3, (sl.baseLevel || 1) + yearBonusLv);
     slots.push({
       r: sl.r,
       c: sl.c,
       cardId: card.id,
       name: card.name,
       type: card.type,
       role: card.role,
       spriteKey: card.spriteKey,
       level: lv,
       sabotaged: sabStatus
     });
     if (!sabStatus && card.type === "unit") {
       if (!waveMap[card.id]) {
         waveMap[card.id] = { cardId: card.id, name: card.name, spriteKey: card.spriteKey, count: 0 };
       }
       waveMap[card.id].count += (card.stats && card.stats.count ? card.stats.count : 5) * lv;
     }
   }

   var waveUnits = [];
   var keys = Object.keys(waveMap);
   for (var k = 0; k < keys.length; k++) waveUnits.push(waveMap[keys[k]]);

   return {
     kingId: enemyKing.id,
     kingName: enemyKing.name,
     title: enemyKing.title || "敵國君主",
     color: enemyKing.color || "#ef4444",
     bannerSprite: (bp && bp.bannerSprite) || enemyKing.spriteKey,
     campTile: (bp && bp.campTile) || "enemy_camp",
     flagTile: (bp && bp.flagTile) || "banner_enemy",
     formationName: (bp && bp.formationName) || (enemyKing.name + "主力陣列"),
     vfxKey: (bp && bp.vfxKey) || "vfx_fireball",
     gridSize: 3,
     slots: slots,
     waveUnits: waveUnits,
     isBossYear: state.year % 6 === 0,
     sabotageCharges: state.sabotageCharges || 0
   };
 }

 function sabotageEnemyPlot(state, r, c, mode, kingIdOverride) {
   if ((state.sabotageCharges || 0) <= 0) {
     return { ok: false, reason: "目前無外交破壞行動點（每逢外交議會年份獲得 +1 次）" };
   }
   var preview = getEnemyKingdomPreview(state, kingIdOverride);
   var slot = null;
   for (var i = 0; i < preview.slots.length; i++) {
     if (preview.slots[i].r === r && preview.slots[i].c === c) {
       slot = preview.slots[i];
       break;
     }
   }
   if (!slot) return { ok: false, reason: "無效的敵王領地格" };
   if (slot.sabotaged) return { ok: false, reason: "該敵方建築已被破壞或掠奪" };

   var actionMode = mode === "steal" ? "steal" : "burn";
   if (!state.enemySabotaged) state.enemySabotaged = {};
   state.enemySabotaged[preview.kingId + ":" + r + "," + c] = actionMode;
   state.sabotageCharges -= 1;

   var msg = "";
   if (actionMode === "steal") {
     if (state.phase === "BUILD" && state.draftChoices.length > 0) {
       state.draftChoices[0] = slot.cardId;
     } else {
       state.stolenCardId = slot.cardId;
     }
     state.gold += 15;
     msg = "成功掠奪敵王【" + slot.name + "】王牌卡並奪得 +15 金幣！";
   } else {
     state.gold += 20;
     msg = "成功燒毀敵王【" + slot.name + "】，削弱其出戰軍團並獲得 +20 戰利金！";
   }
   return { ok: true, mode: actionMode, cardId: slot.cardId, cardName: slot.name, message: msg };
 }

 function resolveAttackVfx(actor) {
   if (actor.isCitadel || actor.isCamp) return "vfx_boulder";
   var sk = actor.spriteKey || "";
   if (sk.indexOf("archer") !== -1) return "vfx_arrow";
   if (sk.indexOf("catapult") !== -1 || sk.indexOf("mortar") !== -1 || sk.indexOf("troll") !== -1) return "vfx_boulder";
   if (sk.indexOf("mage") !== -1 || sk.indexOf("tesla") !== -1 || sk.indexOf("sundial") !== -1) return "vfx_lightning";
   if (sk.indexOf("flamer") !== -1 || sk.indexOf("cannoneer") !== -1 || sk.indexOf("galleon") !== -1 || sk.indexOf("bonedragon") !== -1) return "vfx_fireball";
   if (sk.indexOf("vampire") !== -1 || sk.indexOf("crimson") !== -1 || sk.indexOf("assassin") !== -1 || sk.indexOf("zealot") !== -1) return "vfx_blood_slash";
   if (sk.indexOf("spore") !== -1 || sk.indexOf("venom") !== -1 || sk.indexOf("mycelium") !== -1 || sk.indexOf("mist") !== -1) return "vfx_poison_orb";
   if (sk.indexOf("paladin") !== -1 || sk.indexOf("cleric") !== -1 || sk.indexOf("judgment") !== -1) return "vfx_holy_beam";
   if (sk.indexOf("midas") !== -1 || sk.indexOf("bounty") !== -1 || sk.indexOf("mercenary") !== -1) return "vfx_coin_rain";
   return actor.role === "ranged" || actor.role === "siege" ? "vfx_arrow" : "vfx_blood_slash";
 }

 function makeActor(opts) {
   return {
     id: opts.id,
     side: opts.side,
     cardId: opts.cardId,
     spriteKey: opts.spriteKey || "unit_knight",
     role: opts.role || "melee",
     isTower: Boolean(opts.isTower),
     isBoss: Boolean(opts.isBoss),
     isCitadel: Boolean(opts.isCitadel),
     isCamp: Boolean(opts.isCamp),
     tileR: opts.tileR,
     tileC: opts.tileC,
     x: opts.x,
     y: opts.y,
     hp: opts.hp,
     maxHp: opts.hp,
     shield: opts.shield || 0,
     atk: opts.atk,
     atkSpeed: opts.atkSpeed,
     range: opts.range,
     moveSpeed: opts.moveSpeed,
     armor: opts.armor || 0,
     critRate: opts.critRate || 0.05,
     critMult: opts.critMult || 1.65,
     lifesteal: opts.lifesteal || 0,
     thorns: opts.thorns || 0,
     clusterSize: opts.clusterSize || 1,
     scale: opts.scale || 1,
     cd: opts.cd || 0,
     poisonDps: 0,
     poisonTimer: 0,
     slowPct: 0,
     slowTimer: 0,
     freezeTimer: 0,
     hitFlash: 0,
     resurrected: false,
     effects: opts.effects || []
   };
 }

 function spawnClusteredSquad(battle, side, card, stats, r, c, startXMin, startXMax, rng) {
   var rawCount = Math.max(1, Math.round(stats.count));
   var actorCount = Math.min(MAX_CLUSTER_ACTORS, rawCount);
   var clusterSize = rawCount / actorCount;
   var scale = clusterSize > 1 ? 1 + Math.min(0.65, Math.log10(clusterSize) * 0.45) : 1;
   var hp = safeNum(Math.round(stats.hp * clusterSize), 10, 1, MAX_STAT);
   var atk = safeNum(Math.round(stats.atk * clusterSize), 1, 1, MAX_STAT);
   var shield = safeNum(Math.round((stats.shieldFlat || 0) * clusterSize + hp * (stats.shieldPct || 0)), 0, 0, MAX_STAT);

   for (var i = 0; i < actorCount; i++) {
     var x = startXMin + rng.next() * (startXMax - startXMin);
     var y = 60 + rng.next() * (ARENA_H - 120);
     battle.actors.push(makeActor({
       id: ++battle.nextActorId,
       side: side,
       cardId: card.id,
       spriteKey: card.spriteKey || "unit_knight",
       role: card.role || "melee",
       isTower: false,
       tileR: r,
       tileC: c,
       x: x,
       y: y,
       hp: hp,
       shield: shield,
       atk: atk,
       atkSpeed: Math.max(0.25, stats.atkSpeed),
       range: Math.max(28, stats.range),
       moveSpeed: Math.max(24, stats.moveSpeed),
       armor: stats.armor,
       critRate: stats.critRate,
       critMult: stats.critMult,
       lifesteal: stats.lifesteal,
       thorns: stats.thorns,
       clusterSize: Math.round(clusterSize * 10) / 10,
       scale: scale,
       cd: rng.next() * 0.35,
       effects: card.effects || []
     }));
   }
 }

 function startBattle(state) {
   var year = state.year;
   var isBossYear = year % 6 === 0;
   var enemyPreview = getEnemyKingdomPreview(state);
   var enemyKing = state.catalog.kingById[enemyPreview.kingId] || state.catalog.kings[0];
   var playerKing = state.catalog.kingById[state.playerKingId] || state.catalog.kings[0];
   var gb = getGlobalBonuses(state);
   var citadelBaseCd = (playerKing.citadelSkill && playerKing.citadelSkill.cooldown) || 8;
   var citadelTier = year >= 24 ? 3 : (year >= 12 ? 2 : 1);
   var citadelSprite = citadelTier === 3 ? "citadel_lv3" : (citadelTier === 2 ? "citadel_lv2" : "citadel");

   var citadelMaxHp = safeNum(Math.round((680 + year * 95) * (1 + gb.hpPct * 0.5)), 500, 300, MAX_STAT);
   var campMaxHp = safeNum(Math.round((260 + year * 60) * (isBossYear ? 1.35 : 1.0)), 220, 160, MAX_STAT);

   var battle = {
     year: year,
     enemyKingId: enemyKing.id,
     enemyKingName: enemyKing.name,
     enemyPreview: enemyPreview,
     isBossYear: isBossYear,
     time: 0,
     maxTime: 55,
     nextActorId: 0,
     actors: [],
     events: [],
     tileDamage: {},
     citadelCd: 1.8,
     citadelMaxCd: Math.max(2.5, citadelBaseCd * (1 - Math.min(0.65, gb.cdr))),
     playerCitadel: null,
     enemyCamp: null,
     playerTotalInitial: 0,
     enemyTotalInitial: 0,
     playerKills: 0,
     enemyKills: 0,
     maxSingleHit: 0,
     finished: false,
     victory: false
   };

   var pCitadel = makeActor({
     id: ++battle.nextActorId,
     side: "player",
     cardId: "player_citadel",
     spriteKey: citadelSprite,
     role: "citadel",
     isTower: true,
     isCitadel: true,
     tileR: -1,
     tileC: -1,
     x: 74,
     y: ARENA_H * 0.5,
     hp: citadelMaxHp,
     atk: Math.round(28 + year * 6),
     atkSpeed: 0.75,
     range: 340,
     moveSpeed: 0,
     armor: 0.25,
     critRate: 0.1,
     critMult: 1.6,
     scale: 1.6
   });
   battle.playerCitadel = pCitadel;
   battle.actors.push(pCitadel);

   var eCamp = makeActor({
     id: ++battle.nextActorId,
     side: "enemy",
     cardId: "enemy_camp",
     spriteKey: enemyPreview.campTile || "enemy_camp",
     role: "camp",
     isTower: true,
     isCamp: true,
     tileR: -1,
     tileC: -1,
     x: ARENA_W - 74,
     y: ARENA_H * 0.5,
     hp: campMaxHp,
     atk: Math.round(12 + year * 2.5),
     atkSpeed: 0.7,
     range: 320,
     moveSpeed: 0,
     armor: 0.2,
     critRate: 0.08,
     critMult: 1.5,
     scale: 1.6
   });
   battle.enemyCamp = eCamp;
   battle.actors.push(eCamp);

   var hasAnyPlayerUnit = false;
   for (var r = 0; r < state.gridSize; r++) {
     for (var c = 0; c < state.gridSize; c++) {
       var tile = state.grid[r][c];
       if (!tile) continue;
       tile.lastBattleDmg = 0;
       triggerTileEffects(state, r, c, "onYearStart");
       var card = state.catalog.cardById[tile.cardId];
       if (!card) continue;
       var st = computeTileStats(state, r, c);
       if (card.type === "unit") {
         hasAnyPlayerUnit = true;
         if (card.miracleAction === "dualSoulBarracks") {
           var halfCnt = Math.max(1, Math.round(st.count * 0.5));
           var meleeSt = Object.assign({}, st, { count: halfCnt, range: 36, moveSpeed: 76 });
           var rangedSt = Object.assign({}, st, { count: halfCnt, hp: Math.round(st.hp * 0.75), atk: Math.round(st.atk * 1.15), range: 220, moveSpeed: 64 });
           spawnClusteredSquad(battle, "player", card, meleeSt, r, c, 215, 325, state.rng);
           var rangedCard = Object.assign({}, card, { spriteKey: card.dualUnitKey || "unit_astral_archer", role: "ranged" });
           spawnClusteredSquad(battle, "player", rangedCard, rangedSt, r, c, 135, 210, state.rng);
         } else {
           var xMin = card.role === "ranged" ? 135 : 215;
           var xMax = card.role === "ranged" ? 210 : 330;
           spawnClusteredSquad(battle, "player", card, st, r, c, xMin, xMax, state.rng);
         }
       } else if (card.type === "tower") {
         hasAnyPlayerUnit = true;
         battle.actors.push(makeActor({
           id: ++battle.nextActorId,
           side: "player",
           cardId: card.id,
           spriteKey: card.spriteKey || "bld_catapult",
           role: "tower",
           isTower: true,
           tileR: r,
           tileC: c,
           x: 118 + c * 18,
           y: 65 + r * ((ARENA_H - 130) / Math.max(1, state.gridSize - 1)),
           hp: st.hp * 2,
           atk: st.atk,
           atkSpeed: Math.max(0.3, st.atkSpeed),
           range: Math.max(340, st.range),
           moveSpeed: 0,
           armor: st.armor,
           critRate: st.critRate,
           critMult: st.critMult,
           effects: card.effects || []
         }));
       }
     }
   }

   if (!hasAnyPlayerUnit) {
     var fallbackCard = playerKing.cards[0];
     spawnClusteredSquad(battle, "player", fallbackCard, {
       hp: 105, atk: 16, atkSpeed: 1, range: 35, moveSpeed: 70, count: 4, armor: 0.1, critRate: 0.05, critMult: 1.65
     }, 2, 2, 195, 270, state.rng);
   }

   var asc = getAscensionMods(state);
   var endlessM = getEndlessMultiplier(state);
   var yearPower = (1 + (year - 1) * 0.24 + Math.pow(year, 1.32) * 0.045) * endlessM;

   var intactUnitSlots = [];
   var intactTowerSlots = [];
   for (var sp = 0; sp < enemyPreview.slots.length; sp++) {
     var slot = enemyPreview.slots[sp];
     if (slot.sabotaged) continue;
     if (slot.type === "unit") intactUnitSlots.push(slot);
     else if (slot.type === "tower") intactTowerSlots.push(slot);
   }

   if (intactUnitSlots.length > 0) {
     var maxSquadSlots = isBossYear ? Math.min(4, intactUnitSlots.length) : Math.min(3, intactUnitSlots.length);
     for (var sq = 0; sq < maxSquadSlots; sq++) {
       var uSlot = intactUnitSlots[sq % intactUnitSlots.length];
       var uCard = state.catalog.cardById[uSlot.cardId] || enemyKing.cards[0];
       var ub = uCard.stats || {};
       var lvBonus = 1 + (uSlot.level - 1) * 0.18;
       var eStats = {
         hp: safeNum(Math.round((ub.hp || 85) * yearPower * 0.85 * asc.hpM * lvBonus), 30, 10, MAX_STAT),
         atk: safeNum(Math.round((ub.atk || 14) * yearPower * 0.72 * asc.atkM * lvBonus), 5, 1, MAX_STAT),
         atkSpeed: safeNum(ub.atkSpeed || 1.0, 1, 0.3, 6),
         range: safeNum(ub.range || 34, 34, 24, 320),
         moveSpeed: safeNum(ub.moveSpeed || 65, 65, 30, 200),
         count: Math.max(3, Math.round(((ub.count || 5) + Math.floor(year * 0.85)) * asc.cntM)),
         armor: Math.min(0.55, (ub.armor || 0.05) + year * 0.005),
         critRate: 0.06,
         critMult: 1.5
       };
       var exMin = uCard.role === "ranged" ? 740 : 630;
       var exMax = uCard.role === "ranged" ? 845 : 750;
       spawnClusteredSquad(battle, "enemy", uCard, eStats, -1, -1, exMin, exMax, state.rng);
     }
   } else {
     var fallbackEnemyUnit = enemyKing.cards[0];
     spawnClusteredSquad(battle, "enemy", fallbackEnemyUnit, {
       hp: Math.round(90 * yearPower * asc.hpM), atk: Math.round(14 * yearPower * asc.atkM),
       atkSpeed: 1, range: 34, moveSpeed: 65, count: Math.max(4, Math.round(5 + year * 0.7)), armor: 0.08, critRate: 0.05, critMult: 1.5
     }, -1, -1, 640, 820, state.rng);
   }

   var maxEnemyTowers = year >= 10 ? Math.min(2, intactTowerSlots.length) : Math.min(1, intactTowerSlots.length);
   for (var tw = 0; tw < maxEnemyTowers; tw++) {
     var tSlot = intactTowerSlots[tw];
     var tCard = state.catalog.cardById[tSlot.cardId];
     if (!tCard) continue;
     var tb = tCard.stats || {};
     battle.actors.push(makeActor({
       id: ++battle.nextActorId,
       side: "enemy",
       cardId: tCard.id,
       spriteKey: tCard.spriteKey || "bld_catapult",
       role: "tower",
       isTower: true,
       tileR: -1,
       tileC: -1,
       x: ARENA_W - 135 - tw * 22,
       y: tw === 0 ? 115 : ARENA_H - 115,
       hp: safeNum(Math.round((tb.hp || 180) * yearPower * 1.1 * asc.hpM), 100, 50, MAX_STAT),
       atk: safeNum(Math.round((tb.atk || 26) * yearPower * 0.75 * asc.atkM), 10, 4, MAX_STAT),
       atkSpeed: Math.max(0.35, tb.atkSpeed || 0.75),
       range: Math.max(330, tb.range || 380),
       moveSpeed: 0,
       armor: 0.15,
       critRate: 0.08,
       critMult: 1.5,
       effects: tCard.effects || []
     }));
   }

   if (isBossYear) {
     var bossHp = safeNum(Math.round(980 * yearPower * 1.45 * asc.hpM), 500, 100, MAX_STAT);
     var bossAtk = safeNum(Math.round(48 * yearPower * 1.15 * asc.atkM), 20, 5, MAX_STAT);
     battle.actors.push(makeActor({
       id: ++battle.nextActorId,
       side: "enemy",
       cardId: enemyKing.id + "_boss",
       spriteKey: enemyKing.spriteKey || "king_k01",
       role: "boss",
       isTower: false,
       isBoss: true,
       tileR: -1,
       tileC: -1,
       x: 830,
       y: ARENA_H * 0.5,
       hp: bossHp,
       atk: bossAtk,
       atkSpeed: 0.9,
       range: 56,
       moveSpeed: 54,
       armor: 0.28,
       critRate: 0.15,
       critMult: 1.8,
       clusterSize: 1,
       scale: 1.9,
       effects: [{ trigger: "onAttack", target: "enemyArea", effect: "dealAoeDamage", params: { amount: bossAtk * 0.5, radius: 75, scaleAtk: 0.5 } }]
     }));
   }

   for (var ai = 0; ai < battle.actors.length; ai++) {
     var act = battle.actors[ai];
     if (act.isCitadel || act.isCamp) continue;
     if (act.side === "player") battle.playerTotalInitial += act.clusterSize;
     else battle.enemyTotalInitial += act.clusterSize;
   }

   if (battle.playerTotalInitial > (state.maxArmySize || 0)) {
     state.maxArmySize = Math.round(battle.playerTotalInitial);
   }

   state.battle = battle;
   state.phase = "BATTLE";
   return battle;
 }

 function applyDamage(state, battle, attacker, target, rawDmg, isCrit, sourceTag) {
   if (!target || target.hp <= 0) return 0;
   var mitigated = safeNum(rawDmg * (1 - safeNum(target.armor, 0, 0, 0.85)), 1, 1, MAX_STAT);
   if (attacker && attacker.side === "player") {
     if (mitigated > battle.maxSingleHit) battle.maxSingleHit = Math.round(mitigated);
     if (attacker.tileR >= 0 && attacker.tileC >= 0) {
       var tKey = attacker.tileR + "," + attacker.tileC;
       battle.tileDamage[tKey] = (battle.tileDamage[tKey] || 0) + Math.round(mitigated);
     }
   }
   var dmgLeft = mitigated;
   if (target.shield > 0) {
     var absorbed = Math.min(target.shield, dmgLeft);
     target.shield -= absorbed;
     dmgLeft -= absorbed;
   }
   target.hp = Math.max(0, target.hp - dmgLeft);
   target.hitFlash = 0.14;

   if (battle.events.length < 180) {
     battle.events.push({
       type: isCrit ? "crit" : "hit",
       targetId: target.id,
       x: target.x,
       y: target.y - 14,
       val: Math.round(mitigated),
       side: target.side,
       tag: sourceTag || "",
       isBoss: target.isBoss,
       isCitadel: target.isCitadel || target.isCamp
     });
   }

   if (attacker && attacker.hp > 0 && attacker.lifesteal > 0 && dmgLeft > 0) {
     var heal = safeNum(dmgLeft * attacker.lifesteal, 0, 0, attacker.maxHp);
     attacker.hp = Math.min(attacker.maxHp, attacker.hp + heal);
   }
   if (attacker && attacker.hp > 0 && !attacker.isTower && target.thorns > 0 && dmgLeft > 0) {
     attacker.hp -= safeNum(dmgLeft * target.thorns, 0, 0, MAX_STAT);
   }

   if (target.hp <= 0) {
     handleActorDeath(state, battle, target);
   }
   return mitigated;
 }

 function handleActorDeath(state, battle, dead) {
   if (battle.events.length < 180) {
     battle.events.push({
       type: "kill",
       targetId: dead.id,
       x: dead.x,
       y: dead.y,
       side: dead.side,
       isBoss: dead.isBoss,
       isCamp: dead.isCamp,
       isCitadel: dead.isCitadel,
       vfxKey: dead.isBoss || dead.isCamp || dead.isCitadel ? "vfx_explosion_2" : "vfx_explosion_1"
     });
   }

   if (dead.isCitadel || dead.isCamp) return;

   if (dead.side === "player") {
     if (!dead.resurrected && !dead.isTower && hasCustomOnGrid(state, "resurrectFallen")) {
       dead.resurrected = true;
       dead.hp = Math.round(dead.maxHp * 0.55);
       battle.events.push({ type: "heal", x: dead.x, y: dead.y, val: dead.hp, tag: "奇蹟復活" });
       return;
     }
     battle.enemyKills += dead.clusterSize;
     for (var r = 0; r < state.gridSize; r++) {
       for (var c = 0; c < state.gridSize; c++) {
         var t = state.grid[r][c];
         if (!t) continue;
         var card = state.catalog.cardById[t.cardId];
         if (!card || !Array.isArray(card.effects)) continue;
         for (var i = 0; i < card.effects.length; i++) {
           var ef = card.effects[i];
           if (ef.trigger === "onAllyDeath" && ef.effect === "buffAdjacent" && ef.params && ef.params.permanent) {
             var adj = getAdjacentCoords(state.gridSize, r, c, false);
             for (var a = 0; a < adj.length; a++) {
               if (state.grid[adj[a].r][adj[a].c]) {
                 applyPermBuffToTile(state.grid[adj[a].r][adj[a].c], ef.params, 1);
               }
             }
           }
         }
       }
     }
     for (var d = 0; d < dead.effects.length; d++) {
       var def = dead.effects[d];
       if (def.trigger === "onAllyDeath" && def.effect === "summonOnDeath" && battle.actors.length < 180) {
         battle.actors.push(makeActor({
           id: ++battle.nextActorId,
           side: "player",
           cardId: dead.cardId + "_summon",
           spriteKey: (def.params && def.params.unitKey) || "unit_skeleton",
           role: "melee",
           x: dead.x,
           y: dead.y,
           hp: Math.max(20, Math.round(dead.maxHp * safeNum(def.params && def.params.hpPct, 0.4, 0.1, 1.5))),
           atk: Math.max(6, Math.round(dead.atk * 0.6)),
           atkSpeed: 1.1,
           range: 30,
           moveSpeed: 75,
           clusterSize: dead.clusterSize,
           scale: 0.85
         }));
       }
     }
   } else {
     battle.playerKills += dead.clusterSize;
   }
 }

 function findTarget(actors, actor) {
   var wantBackline = false;
   for (var i = 0; i < actor.effects.length; i++) {
     if (actor.effects[i].effect === "custom" && actor.effects[i].key === "backlineAssassinate") {
       wantBackline = true;
       break;
     }
   }
   var bestMobile = null;
   var bestMobileScore = wantBackline ? -1e9 : 1e9;
   var stronghold = null;

   for (var j = 0; j < actors.length; j++) {
     var o = actors[j];
     if (o.hp <= 0 || o.side === actor.side) continue;
     if (o.isCitadel || o.isCamp) {
       stronghold = o;
       continue;
     }
     var dx = o.x - actor.x;
     var dy = o.y - actor.y;
     var dist = Math.sqrt(dx * dx + dy * dy);
     if (wantBackline) {
       var backScore = actor.side === "player" ? o.x - dist * 0.15 : -o.x - dist * 0.15;
       if (backScore > bestMobileScore) { bestMobileScore = backScore; bestMobile = o; }
     } else {
       if (dist < bestMobileScore) { bestMobileScore = dist; bestMobile = o; }
     }
   }
   return bestMobile || stronghold;
 }

 function castCitadelSkillAt(state, targetX, targetY) {
   var battle = state.battle;
   if (!battle || battle.finished || battle.citadelCd > 0) return false;
   var king = state.catalog.kingById[state.playerKingId] || state.catalog.kings[0];
   var skill = king.citadelSkill;
   if (!skill) return false;

   var tx = typeof targetX === "number" ? safeNum(targetX, ARENA_W * 0.65, 80, ARENA_W - 60) : ARENA_W * 0.65;
   var ty = typeof targetY === "number" ? safeNum(targetY, ARENA_H * 0.5, 40, ARENA_H - 40) : ARENA_H * 0.5;
   if (typeof targetX !== "number") {
     var aliveE = [];
     for (var i = 0; i < battle.actors.length; i++) {
       if (battle.actors[i].side === "enemy" && battle.actors[i].hp > 0 && !battle.actors[i].isCamp) {
         aliveE.push(battle.actors[i]);
       }
     }
     if (aliveE.length > 0) {
       var focus = aliveE[Math.floor(aliveE.length * 0.5)];
       tx = focus.x;
       ty = focus.y;
     } else if (battle.enemyCamp && battle.enemyCamp.hp > 0) {
       tx = battle.enemyCamp.x;
       ty = battle.enemyCamp.y;
     }
   }

   var startX = battle.playerCitadel ? battle.playerCitadel.x : 74;
   var startY = battle.playerCitadel ? battle.playerCitadel.y : ARENA_H * 0.5;
   var skillVfx = skill.vfxKey || "vfx_boulder";
   var yearScale = 1 + (state.year - 1) * 0.25;
   var echo = hasCustomOnGrid(state, "recastSpellEcho") ? 2 : 1;

   for (var rep = 0; rep < echo; rep++) {
     for (var e = 0; e < (skill.effects || []).length; e++) {
       var ef = skill.effects[e];
       var p = ef.params || {};
       if (ef.effect === "dealAoeDamage") {
         var rad = safeNum(p.radius, 135, 30, 500);
         var dmg = safeNum(p.amount, 105, 1, MAX_STAT) * yearScale;
         for (var a = 0; a < battle.actors.length; a++) {
           var en = battle.actors[a];
           if (en.side !== "enemy" || en.hp <= 0) continue;
           if (Math.hypot(en.x - tx, en.y - ty) <= rad) {
             applyDamage(state, battle, battle.playerCitadel, en, dmg, true, skill.name);
           }
         }
         battle.events.push({
           type: "citadel_cast", x: startX, y: startY, tx: tx, ty: ty, radius: rad,
           vfxKey: skillVfx, color: king.color || "#fbbf24", tag: skill.name, kingId: king.id
         });
       } else if (ef.effect === "chainDamage") {
         var jumps = safeNum(p.jumps, 5, 1, 12);
         var cDmg = safeNum(p.amount, 115, 1, MAX_STAT) * yearScale;
         var hitCount = 0;
         for (var ca = 0; ca < battle.actors.length && hitCount < jumps; ca++) {
           var cen = battle.actors[ca];
           if (cen.side !== "enemy" || cen.hp <= 0) continue;
           applyDamage(state, battle, battle.playerCitadel, cen, cDmg, true, skill.name);
           cDmg *= safeNum(p.falloff, 0.85, 0.2, 1);
           hitCount++;
         }
         battle.events.push({
           type: "citadel_cast", x: startX, y: startY, tx: tx, ty: ty, radius: 130,
           vfxKey: "vfx_lightning", color: "#60a5fa", tag: skill.name, kingId: king.id
         });
       } else if (ef.effect === "healAllies") {
         for (var h = 0; h < battle.actors.length; h++) {
           var al = battle.actors[h];
           if (al.side !== "player" || al.hp <= 0) continue;
           var hVal = safeNum(p.amount, 35, 0, MAX_STAT) * yearScale + al.maxHp * safeNum(p.pctMaxHp, 0.12, 0, 1);
           al.hp = Math.min(al.maxHp, al.hp + hVal);
         }
         battle.events.push({ type: "heal", x: 240, y: ARENA_H * 0.5, val: Math.round(safeNum(p.amount, 35, 0, MAX_STAT) * yearScale), tag: skill.name });
       } else if (ef.effect === "applySlow") {
         for (var s = 0; s < battle.actors.length; s++) {
           var se = battle.actors[s];
           if (se.side === "enemy" && se.hp > 0 && Math.hypot(se.x - tx, se.y - ty) <= 185) {
             se.slowPct = Math.max(se.slowPct, safeNum(p.pct, 0.35, 0.05, 0.85));
             se.slowTimer = Math.max(se.slowTimer, safeNum(p.duration, 4, 0.5, 15));
           }
         }
       } else if (ef.effect === "applyPoison") {
         for (var ps = 0; ps < battle.actors.length; ps++) {
           var pe = battle.actors[ps];
           if (pe.side === "enemy" && pe.hp > 0 && Math.hypot(pe.x - tx, pe.y - ty) <= 185) {
             pe.poisonDps += safeNum(p.dps, 24, 1, 1e6) * yearScale;
             pe.poisonTimer = Math.max(pe.poisonTimer, safeNum(p.duration, 6, 1, 20));
           }
         }
         battle.events.push({
           type: "citadel_cast", x: startX, y: startY, tx: tx, ty: ty, radius: 150,
           vfxKey: "vfx_poison_orb", color: "#22c55e", tag: skill.name, kingId: king.id
         });
       } else if (ef.effect === "gainGold") {
         state.gold += Math.round(safeNum(p.amount, 15, 1, 10000));
       } else if (ef.effect === "custom" && ef.key === "timeFreezeField") {
         for (var tf = 0; tf < battle.actors.length; tf++) {
           if (battle.actors[tf].side === "enemy" && battle.actors[tf].hp > 0 && !battle.actors[tf].isCamp) {
             battle.actors[tf].freezeTimer = Math.max(battle.actors[tf].freezeTimer, 3.5);
           }
         }
         battle.events.push({
           type: "citadel_cast", x: startX, y: startY, tx: tx, ty: ty, radius: 220,
           vfxKey: "vfx_holy_beam", color: "#a855f7", tag: "時空凝滯", kingId: king.id
         });
       }
     }
   }

   battle.citadelCd = battle.citadelMaxCd;
   return true;
 }

 function castCitadelSkill(state, targetX, targetY) {
   return castCitadelSkillAt(state, targetX, targetY);
 }

 function stepBattle(state, dt, autoCast) {
   var battle = state.battle;
   if (!battle || battle.finished) return battle;
   var step = safeNum(dt, FIXED_DT, 0.005, 0.1);
   battle.time += step;
   if (battle.citadelCd > 0) battle.citadelCd = Math.max(0, battle.citadelCd - step);
   if (autoCast && battle.citadelCd <= 0) {
     castCitadelSkillAt(state);
   }

   var pUnitsAlive = 0;
   var eUnitsAlive = 0;

   for (var i = 0; i < battle.actors.length; i++) {
     var a = battle.actors[i];
     if (a.hp <= 0) continue;
     if (!a.isCitadel && !a.isCamp) {
       if (a.side === "player") pUnitsAlive++;
       else eUnitsAlive++;
     }

     if (a.hitFlash > 0) a.hitFlash = Math.max(0, a.hitFlash - step);
     if (a.poisonTimer > 0) {
       a.poisonTimer = Math.max(0, a.poisonTimer - step);
       applyDamage(state, battle, null, a, a.poisonDps * step, false, "毒");
       if (a.hp <= 0) continue;
     }
     if (a.slowTimer > 0) {
       a.slowTimer = Math.max(0, a.slowTimer - step);
       if (a.slowTimer <= 0) a.slowPct = 0;
     }
     if (a.freezeTimer > 0) {
       a.freezeTimer = Math.max(0, a.freezeTimer - step);
       continue;
     }

     if (a.cd > 0) a.cd = Math.max(0, a.cd - step);

     var target = findTarget(battle.actors, a);
     if (!target) continue;
     var dx = target.x - a.x;
     var dy = target.y - a.y;
     var dist = Math.sqrt(dx * dx + dy * dy) || 1;
     var effRange = target.isCitadel || target.isCamp ? a.range + 28 : a.range;

     if (dist > effRange && !a.isTower) {
       var spd = a.moveSpeed * (1 - a.slowPct);
       a.x = Math.max(60, Math.min(ARENA_W - 60, a.x + (dx / dist) * spd * step));
       a.y = Math.max(40, Math.min(ARENA_H - 40, a.y + (dy / dist) * spd * step));
     } else if (a.cd <= 0) {
       var isCrit = state.rng.next() < a.critRate;
       var dmg = a.atk * (isCrit ? a.critMult : 1);
       var vfxKey = resolveAttackVfx(a);
       if (battle.events.length < 180) {
         battle.events.push({
           type: "attack",
           attackerId: a.id,
           side: a.side,
           x: a.x,
           y: a.y,
           tx: target.x,
           ty: target.y,
           role: a.role,
           vfxKey: vfxKey
         });
         if (a.isTower || a.role === "ranged" || a.role === "siege" || dist > 55) {
           battle.events.push({
             type: "projectile",
             x: a.x,
             y: a.y - 8,
             tx: target.x,
             ty: target.y - 6,
             vfxKey: vfxKey,
             size: a.isTower || a.isCitadel || a.isCamp ? 30 : 22,
             arc: a.role === "siege" || a.isCitadel ? 48 : 12,
             dur: 0.24,
             spin: vfxKey === "vfx_boulder" ? 8 : 0,
             glow: a.side === "player" ? "#fde68a" : "#f87171"
           });
         }
       }
       applyDamage(state, battle, a, target, dmg, isCrit, "");
       resolveAttackEffects(state, battle, a, target);
       a.cd = 1 / Math.max(0.2, a.atkSpeed * (1 - a.slowPct * 0.5));
     }
   }

   var citadelFallen = battle.playerCitadel && battle.playerCitadel.hp <= 0;
   var campFallen = (battle.enemyCamp && battle.enemyCamp.hp <= 0) || (eUnitsAlive === 0 && battle.enemyCamp && battle.enemyCamp.hp <= battle.enemyCamp.maxHp * 0.15);
    var bothEmpty = pUnitsAlive === 0 && eUnitsAlive === 0;

   if (citadelFallen || campFallen || bothEmpty || battle.time >= battle.maxTime) {
     battle.finished = true;
     if (citadelFallen) {
       battle.victory = false;
     } else if (campFallen) {
       battle.victory = true;
     } else if (bothEmpty) {
        battle.victory = (battle.playerCitadel ? battle.playerCitadel.hp / battle.playerCitadel.maxHp : 1) >= (battle.enemyCamp ? battle.enemyCamp.hp / battle.enemyCamp.maxHp : 0);
     } else {
       battle.victory = eUnitsAlive === 0 || pUnitsAlive >= eUnitsAlive;
     }
     concludeBattle(state);
   }
   return battle;
 }

 function resolveAttackEffects(state, battle, attacker, target) {
   for (var i = 0; i < attacker.effects.length; i++) {
     var ef = attacker.effects[i];
     if (ef.trigger !== "onAttack") continue;
     var p = ef.params || {};
     if (ef.effect === "dealAoeDamage") {
       var rad = safeNum(p.radius, 70, 20, 300);
       var aoeDmg = safeNum(p.amount, 15, 0, MAX_STAT) + attacker.atk * safeNum(p.scaleAtk, 0.5, 0, 10);
       for (var j = 0; j < battle.actors.length; j++) {
         var o = battle.actors[j];
         if (o.side === attacker.side || o.hp <= 0 || o.id === target.id) continue;
         if (Math.hypot(o.x - target.x, o.y - target.y) <= rad) {
           applyDamage(state, battle, attacker, o, aoeDmg, false, "濺射");
         }
       }
     } else if (ef.effect === "chainDamage") {
       var jumps = safeNum(p.jumps, 2, 1, 8);
       var cDmg = safeNum(p.amount, 15, 1, MAX_STAT);
       var hit = 0;
       for (var c = 0; c < battle.actors.length && hit < jumps; c++) {
         var co = battle.actors[c];
         if (co.side === attacker.side || co.hp <= 0 || co.id === target.id) continue;
         if (Math.hypot(co.x - target.x, co.y - target.y) <= 170) {
           applyDamage(state, battle, attacker, co, cDmg, false, "連鎖");
           cDmg *= safeNum(p.falloff, 0.8, 0.2, 1);
           hit++;
         }
       }
     } else if (ef.effect === "applyPoison") {
       target.poisonDps += safeNum(p.dps, 12, 1, 1e6);
       target.poisonTimer = Math.max(target.poisonTimer, safeNum(p.duration, 4, 0.5, 20));
     } else if (ef.effect === "applySlow") {
       target.slowPct = Math.max(target.slowPct, safeNum(p.pct, 0.25, 0.05, 0.8));
       target.slowTimer = Math.max(target.slowTimer, safeNum(p.duration, 3, 0.5, 15));
     } else if (ef.effect === "healAllies") {
       for (var h = 0; h < battle.actors.length; h++) {
         var al = battle.actors[h];
         if (al.side === attacker.side && al.hp > 0 && al.hp < al.maxHp && !al.isCitadel) {
           al.hp = Math.min(al.maxHp, al.hp + safeNum(p.amount, 18, 1, 1e6) + al.maxHp * safeNum(p.pctMaxHp, 0.05, 0, 1));
           break;
         }
       }
     }
   }
 }

 function initRunBounties(state) {
   var list = state.catalog.bounties || [];
   var picked = [];
   for (var stg = 1; stg <= 3; stg++) {
     var stageList = [];
     for (var i = 0; i < list.length; i++) {
       if (list[i].stage === stg) stageList.push(list[i]);
     }
     var chosen = state.rng.pick(stageList);
     if (chosen) {
       picked.push({
         id: chosen.id,
         stage: chosen.stage,
         name: chosen.name,
         desc: chosen.desc,
         metric: chosen.metric,
         target: chosen.target,
         deadlineYear: chosen.deadlineYear,
         rewardType: chosen.rewardType,
         rewardGold: chosen.rewardGold || 25,
         rewardLabel: chosen.rewardLabel || "",
         progress: 0,
         completed: false,
         failed: false
       });
     }
   }
   state.activeBounties = picked;
 }

 function evaluateMetric(state, metric) {
   if (metric === "plotsBought") return state.plotsBought || 0;
   if (metric === "wondersUnlocked") return countUnlockedWonders(state);
   if (metric === "armySize") return state.maxArmySize || 0;
   if (metric === "maxSingleHit") return state.maxSingleHit || 0;
   if (metric === "bossFlawless") return state.year > 6 && state.lives >= 3 ? 1 : 0;
   if (metric === "lv2Tiles" || metric === "lv3Tiles") {
     var minLv = metric === "lv3Tiles" ? 3 : 2;
     var cnt = 0;
     for (var r = 0; r < state.gridSize; r++) {
       for (var c = 0; c < state.gridSize; c++) {
         if (state.grid[r][c] && state.grid[r][c].level >= minLv) cnt++;
       }
     }
     return cnt;
   }
   return 0;
 }

 function updateBounties(state) {
   var list = state.activeBounties || [];
   for (var i = 0; i < list.length; i++) {
     var b = list[i];
     if (b.completed || b.failed) continue;
     b.progress = evaluateMetric(state, b.metric);
     if (b.progress >= b.target) {
       b.completed = true;
       state.gold += safeNum(b.rewardGold, 25, 0, 10000);
       if (b.rewardType === "relicGrant") {
         var unowned = [];
         for (var r = 0; r < state.catalog.relics.length; r++) {
           if (state.relicIds.indexOf(state.catalog.relics[r].id) === -1) unowned.push(state.catalog.relics[r]);
         }
         var rel = state.rng.pick(unowned);
         if (rel) state.relicIds.push(rel.id);
       } else {
         state.pendingRainbowDraft = true;
       }
       if (!state.boardEvents) state.boardEvents = [];
       state.boardEvents.push({ type: "bounty_complete", bountyId: b.id, name: b.name, rewardLabel: b.rewardLabel });
     } else if (state.year > b.deadlineYear) {
       b.failed = true;
     }
   }
 }

 function concludeBattle(state) {
   var battle = state.battle;
   if (battle.maxSingleHit > state.maxSingleHit) state.maxSingleHit = battle.maxSingleHit;

   var mvpName = "";
   var mvpDamage = 0;
   for (var tr = 0; tr < state.gridSize; tr++) {
     for (var tc = 0; tc < state.gridSize; tc++) {
       var tile = state.grid[tr][tc];
       if (!tile) continue;
       var dmg = (battle.tileDamage && battle.tileDamage[tr + "," + tc]) || 0;
       tile.lastDamage = dmg;
       tile.totalDamage = (tile.totalDamage || 0) + dmg;
       if (dmg > mvpDamage) {
         mvpDamage = dmg;
         var mCard = state.catalog.cardById[tile.cardId];
         mvpName = (mCard ? mCard.name : tile.cardId) + " ★" + tile.level;
       }
     }
   }

   if (battle.victory) {
     var gb = getGlobalBonuses(state);
     var wonderGold = 0;
     var mvpTile = null;
     var maxTileDmg = -1;
     for (var r = 0; r < state.gridSize; r++) {
       for (var c = 0; c < state.gridSize; c++) {
         var dTile = state.grid[r][c];
         if (dTile) {
           var tDmg = (battle.tileDamage && battle.tileDamage[r + "," + c]) || 0;
           dTile.lastBattleDmg = tDmg;
           dTile.totalDmg = (dTile.totalDmg || 0) + tDmg;
           var cInfo = state.catalog.cardById[dTile.cardId];
           if (tDmg > maxTileDmg) {
             maxTileDmg = tDmg;
             mvpTile = { r: r, c: c, cardId: dTile.cardId, name: cInfo ? cInfo.name : dTile.cardId, dmg: tDmg };
           }
           triggerTileEffects(state, r, c, "onYearEnd");
           if (state.plotWonders[r][c] === "wonder_gold") wonderGold += 15;
         }
       }
     }
     var baseGold = 18 + state.year * 2 + (battle.isBossYear ? 25 : 0);
     var reward = baseGold + gb.goldPerYear + wonderGold;
     state.gold += reward;
     state.winsCount += 1;
     state.lastBattleSummary = {
       year: battle.year,
       enemyKingName: battle.enemyKingName,
       isBossYear: battle.isBossYear,
       baseGold: baseGold,
       wonderGold: wonderGold,
       taxGold: gb.goldPerYear,
       totalGold: reward,
       mvpName: mvpName,
       mvpDamage: mvpDamage,
       maxSingleHit: battle.maxSingleHit,
       mvpTile: mvpTile
     };
     if (state.year === 36) {
       state.campaignCleared = true;
     }
     if (battle.isBossYear) {
       state.pendingRainbowDraft = true;
     }
     state.year += 1;
     updateBounties(state);

     if (DIPLOMACY_YEARS.indexOf(state.year) !== -1 || (state.year > 36 && state.year % 6 === 0)) {
       state.sabotageCharges = (state.sabotageCharges || 0) + 1;
       openDiplomacy(state);
     } else if (state.year % 3 === 0) {
       openMarket(state);
     } else {
       rollDraftChoices(state);
       state.phase = "BUILD";
     }
   } else {
     state.lastBattleSummary = null;
     state.lives -= 1;
     if (state.lives <= 0) {
       state.phase = "GAME_OVER";
       state.metaReward = Math.max(10, state.year * 4 + (state.campaignCleared ? 80 : 0) + state.ascension * 15);
     } else {
       state.gold += 14;
       rollDraftChoices(state);
       state.phase = "BUILD";
     }
   }
 }

 function rollDraftChoices(state) {
   if (state.pendingRainbowDraft && state.catalog.rainbowCards && state.catalog.rainbowCards.length >= 3) {
     state.pendingRainbowDraft = false;
     state.isRainbowDraft = true;
     var rbPicks = state.rng.shuffle(state.catalog.rainbowCards).slice(0, 3).map(function (c) { return c.id; });
     state.draftChoices = rbPicks;
     return rbPicks;
   }
   state.isRainbowDraft = false;
   var poolIds = [state.playerKingId].concat(state.enemyKingIds, state.alliedKingIds);
   var poolCards = [];
   for (var i = 0; i < poolIds.length; i++) {
     var k = state.catalog.kingById[poolIds[i]];
     if (k && Array.isArray(k.cards)) {
       for (var j = 0; j < k.cards.length; j++) poolCards.push(k.cards[j].id);
     }
   }
   var shuffled = state.rng.shuffle(poolCards);
   var picks = [];
   for (var s = 0; s < shuffled.length && picks.length < 3; s++) {
     if (picks.indexOf(shuffled[s]) === -1) picks.push(shuffled[s]);
   }
   if (state.stolenCardId) {
     picks[0] = state.stolenCardId;
     state.stolenCardId = null;
   }
   state.draftChoices = picks;
   return picks;
 }

 function rerollDraft(state) {
   if (state.phase !== "BUILD" || state.gold < 10) return false;
   state.gold -= 10;
   rollDraftChoices(state);
   return true;
 }

 function openMarket(state) {
   var available = [];
   for (var i = 0; i < state.catalog.relics.length; i++) {
     var rel = state.catalog.relics[i];
     if (state.relicIds.indexOf(rel.id) === -1) available.push(rel);
   }
   var picks = state.rng.shuffle(available).slice(0, 3);
   state.marketOffers = picks.map(function (r) {
     return { kind: "relic", id: r.id, name: r.name, cost: r.cost || 45, desc: r.desc, bought: false };
   });
   if (state.catalog.rainbowCards && state.catalog.rainbowCards.length > 0) {
     var rb = state.rng.pick(state.catalog.rainbowCards);
     state.marketOffers.push({
       kind: "rainbow", id: rb.id, name: "彩虹奇蹟：" + rb.name, cost: 55, desc: rb.desc, bought: false
     });
   }
   state.phase = "MARKET";
 }

 function buyMarketOffer(state, idx) {
   if (state.phase !== "MARKET") return false;
   var offer = state.marketOffers[idx];
   if (!offer || offer.bought || state.gold < offer.cost) return false;
   state.gold -= offer.cost;
   offer.bought = true;
   if (offer.kind === "relic") state.relicIds.push(offer.id);
   else if (offer.kind === "rainbow") state.stolenCardId = offer.id;
   return true;
 }

 function closeMarket(state) {
   if (state.phase !== "MARKET") return;
   rollDraftChoices(state);
   state.phase = "BUILD";
 }

 function openDiplomacy(state) {
   var others = [];
   for (var i = 0; i < state.catalog.kings.length; i++) {
     var k = state.catalog.kings[i];
     if (k.id !== state.playerKingId && state.enemyKingIds.indexOf(k.id) === -1 && state.alliedKingIds.indexOf(k.id) === -1) {
       others.push(k);
     }
   }
   var options = [];
   if (others.length > 0) {
     var warTarget = state.rng.pick(others);
     options.push({ kind: "declare_war", kingId: warTarget.id, title: "宣戰：" + warTarget.name, desc: "將「" + warTarget.name + "」拉入敵王名單，掠奪其 7 張神卡進入抽卡池！" });
   }
   if (state.enemyKingIds.length > 1) {
     var peaceTarget = state.catalog.kingById[state.enemyKingIds[0]];
     options.push({ kind: "make_peace", kingId: peaceTarget.id, title: "議和：" + peaceTarget.name, desc: "與「" + peaceTarget.name + "」停戰並獲得 +35 金幣，移除其威脅。" });
   }
   var availDec = [];
   for (var d = 0; d < state.catalog.decrees.length; d++) {
     if (state.decreeIds.indexOf(state.catalog.decrees[d].id) === -1) availDec.push(state.catalog.decrees[d]);
   }
   var decPick = state.rng.pick(availDec.length ? availDec : state.catalog.decrees);
   if (decPick) {
     options.push({ kind: "decree", decreeId: decPick.id, title: "王室法令：" + decPick.name, desc: decPick.desc });
   }
   state.diplomacyOptions = options;
   state.phase = "DIPLOMACY";
 }

 function chooseDiplomacy(state, idx) {
   if (state.phase !== "DIPLOMACY") return false;
   var opt = state.diplomacyOptions[idx];
   if (!opt) return false;
   if (opt.kind === "declare_war" && opt.kingId) {
     state.enemyKingIds.push(opt.kingId);
   } else if (opt.kind === "make_peace" && opt.kingId) {
     state.enemyKingIds = state.enemyKingIds.filter(function (id) { return id !== opt.kingId; });
     state.gold += 35;
   } else if (opt.kind === "decree" && opt.decreeId) {
     state.decreeIds.push(opt.decreeId);
     var dec = state.catalog.decreeById[opt.decreeId];
     if (dec && dec.effect && dec.effect.effect === "expandGrid") {
       expandStateGrid(state, state.gridSize);
     }
   }
   state.diplomacyOptions = [];
   rollDraftChoices(state);
   state.phase = "BUILD";
   return true;
 }

 function createRun(options) {
   var opts = options || {};
   var catalog = opts.catalog || assembleCatalog(opts.acceptedParts);
   var seed = opts.seed || (Date.now() % 1000000);
   var rng = createRng(seed);
   var playerKing = catalog.kingById[opts.kingId] || catalog.kings[0];
   var rivals = catalog.kings.filter(function (k) { return k.id !== playerKing.id; });
   var pickedRivals = rng.shuffle(rivals).slice(0, Math.min(2, rivals.length)).map(function (k) { return k.id; });
   if (pickedRivals.length === 0) pickedRivals.push(playerKing.id);

   var metaRanks = opts.metaTalentRanks || {};
   var startGold = 32 + safeNum(metaRanks.mt_01, 0, 0, 10) * 12;

   var state = {
     seed: seed,
     rng: rng,
     catalog: catalog,
     playerKingId: playerKing.id,
     enemyKingIds: pickedRivals,
     alliedKingIds: [],
     ascension: safeNum(opts.ascension, 0, 0, 10),
     metaTalentRanks: metaRanks,
     year: 1,
     lives: 3,
     gold: startGold,
     gridSize: BOARD_SIZE,
     grid: createGrid(BOARD_SIZE),
     unlockedPlots: createDefaultUnlocked(BOARD_SIZE),
     plotWonders: createWonderMap(BOARD_SIZE, catalog.wonders),
     plotsBought: 0,
     sabotageCharges: 1,
     enemySabotaged: {},
     stolenCardId: null,
     pendingRainbowDraft: false,
     isRainbowDraft: false,
     activeBounties: [],
     boardEvents: [],
     lastBattleSummary: null,
     relicIds: [],
     decreeIds: [],
     draftChoices: [],
     marketOffers: [],
     diplomacyOptions: [],
     battle: null,
     phase: "BUILD",
     campaignCleared: false,
     winsCount: 0,
     cardsPlayed: 0,
     maxArmySize: 0,
     maxSingleHit: 0,
     metaReward: 0
   };

   var starter = playerKing.cards[0];
   if (starter) {
     state.grid[2][2] = { r: 2, c: 2, cardId: starter.id, level: 1, perm: makeEmptyPerm(), placedYear: 1, lastDamage: 0, totalDamage: 0 };
   }
   initRunBounties(state);
   rollDraftChoices(state);
   return state;
 }

 function serializeRun(state) {
   var tiles = [];
   var unlocked = [];
   for (var r = 0; r < state.gridSize; r++) {
     for (var c = 0; c < state.gridSize; c++) {
       if (state.unlockedPlots && state.unlockedPlots[r][c]) unlocked.push([r, c]);
       if (state.grid[r][c]) tiles.push(state.grid[r][c]);
     }
   }
   return {
     v2: true,
     seed: state.seed,
     playerKingId: state.playerKingId,
     enemyKingIds: state.enemyKingIds.slice(),
     alliedKingIds: state.alliedKingIds.slice(),
     ascension: state.ascension,
     year: state.year,
     lives: state.lives,
     gold: state.gold,
     gridSize: BOARD_SIZE,
     unlocked: unlocked,
     plotsBought: state.plotsBought || 0,
     sabotageCharges: state.sabotageCharges || 0,
     enemySabotaged: Object.assign({}, state.enemySabotaged || {}),
     activeBounties: (state.activeBounties || []).map(function (b) { return Object.assign({}, b); }),
     tiles: tiles,
     relicIds: state.relicIds.slice(),
     decreeIds: state.decreeIds.slice(),
     draftChoices: state.draftChoices.slice(),
     isRainbowDraft: Boolean(state.isRainbowDraft),
     campaignCleared: state.campaignCleared,
     winsCount: state.winsCount,
     cardsPlayed: state.cardsPlayed,
     maxArmySize: state.maxArmySize || 0,
     maxSingleHit: state.maxSingleHit
   };
 }

 function deserializeRun(saved, catalog, metaTalentRanks) {
   if (!saved || !saved.playerKingId) return null;
   var st = createRun({ catalog: catalog, seed: saved.seed, kingId: saved.playerKingId, ascension: saved.ascension, metaTalentRanks: metaTalentRanks });
   st.enemyKingIds = Array.isArray(saved.enemyKingIds) && saved.enemyKingIds.length ? saved.enemyKingIds.slice() : st.enemyKingIds;
   st.alliedKingIds = Array.isArray(saved.alliedKingIds) ? saved.alliedKingIds.slice() : [];
   st.year = safeNum(saved.year, 1, 1, 999);
   st.lives = safeNum(saved.lives, 3, 1, 9);
   st.gold = safeNum(saved.gold, 32, 0, MAX_STAT);
   st.gridSize = BOARD_SIZE;
   st.grid = createGrid(BOARD_SIZE);
   st.unlockedPlots = createDefaultUnlocked(BOARD_SIZE);

   if (Array.isArray(saved.unlocked)) {
     for (var u = 0; u < saved.unlocked.length; u++) {
       var pair = saved.unlocked[u];
       if (pair && pair[0] >= 0 && pair[0] < BOARD_SIZE && pair[1] >= 0 && pair[1] < BOARD_SIZE) {
         st.unlockedPlots[pair[0]][pair[1]] = true;
       }
     }
   }

   var isLegacy3x3 = !saved.v2 && (saved.gridSize || 3) <= 3;
   var offset = isLegacy3x3 ? 1 : 0;
   var tiles = saved.tiles || [];
   for (var i = 0; i < tiles.length; i++) {
     var t = tiles[i];
     var nr = t.r + offset;
     var nc = t.c + offset;
     if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) {
       st.unlockedPlots[nr][nc] = true;
       st.grid[nr][nc] = {
         r: nr, c: nc, cardId: t.cardId,
         level: safeNum(t.level, 1, 1, 3),
         perm: Object.assign(makeEmptyPerm(), t.perm || {}),
         placedYear: t.placedYear || 1,
         lastDamage: safeNum(t.lastDamage, 0, 0, MAX_STAT),
         totalDamage: safeNum(t.totalDamage, 0, 0, MAX_STAT)
       };
     }
   }

   st.plotsBought = safeNum(saved.plotsBought, 0, 0, 100);
   st.sabotageCharges = safeNum(saved.sabotageCharges, 1, 0, 20);
   st.enemySabotaged = Object.assign({}, saved.enemySabotaged || {});
   if (Array.isArray(saved.activeBounties) && saved.activeBounties.length) {
     st.activeBounties = saved.activeBounties.map(function (b) { return Object.assign({}, b); });
   }
   st.relicIds = Array.isArray(saved.relicIds) ? saved.relicIds.slice() : [];
   st.decreeIds = Array.isArray(saved.decreeIds) ? saved.decreeIds.slice() : [];
   st.campaignCleared = Boolean(saved.campaignCleared);
   st.winsCount = safeNum(saved.winsCount, 0, 0, 9999);
   st.cardsPlayed = safeNum(saved.cardsPlayed, 0, 0, 9999);
   st.maxArmySize = safeNum(saved.maxArmySize, 0, 0, 99999);
   st.maxSingleHit = safeNum(saved.maxSingleHit, 0, 0, MAX_STAT);
   st.isRainbowDraft = Boolean(saved.isRainbowDraft);
   st.draftChoices = Array.isArray(saved.draftChoices) && saved.draftChoices.length ? saved.draftChoices.slice() : rollDraftChoices(st);
   st.phase = "BUILD";
   return st;
 }

 function runHeadlessSim(options) {
   var opts = options || {};
   var runs = safeNum(opts.runs, 200, 1, 500);
   var maxYear = safeNum(opts.maxYear, 36, 6, 60);
   var catalog = assembleCatalog(opts.acceptedParts);
   var wins = 0;
   var totalYears = 0;
   var totalPlotsBought = 0;
   var maxHit = 0;
   var nanCount = 0;

   for (var i = 0; i < runs; i++) {
     var king = catalog.kings[i % catalog.kings.length];
     var st = createRun({ catalog: catalog, seed: 2000 + i * 41, kingId: king.id, ascension: opts.ascension || 0 });
     var guard = 0;
     while (st.phase !== "GAME_OVER" && st.year <= maxYear && guard < 220) {
       guard++;
       if (st.phase === "MARKET") {
         for (var m = 0; m < st.marketOffers.length; m++) buyMarketOffer(st, m);
         closeMarket(st);
       } else if (st.phase === "DIPLOMACY") {
         if (st.sabotageCharges > 0) sabotageEnemyPlot(st, 1, 1, "burn");
         chooseDiplomacy(st, st.diplomacyOptions.length - 1);
       } else if (st.phase === "BUILD") {
         var buyCost = getPlotBuyCost(st);
         if (st.gold >= buyCost + 12 && st.plotsBought < 12) {
           for (var br = 0; br < st.gridSize; br++) {
             var bought = false;
             for (var bc = 0; bc < st.gridSize; bc++) {
               if (!st.unlockedPlots[br][bc]) {
                 buyPlot(st, br, bc);
                 bought = true;
                 break;
               }
             }
             if (bought) break;
           }
         }
         var placed = false;
         for (var ch = 0; ch < st.draftChoices.length && !placed; ch++) {
           for (var r = 0; r < st.gridSize && !placed; r++) {
             for (var c = 0; c < st.gridSize && !placed; c++) {
               var pv = previewPlacement(st, st.draftChoices[ch], r, c);
               if (pv.valid && (pv.mode === "upgrade" || pv.mode === "place" || pv.mode === "spell")) {
                 placeCard(st, ch, r, c);
                 placed = true;
               }
             }
           }
         }
         if (!placed) startBattle(st);
       } else if (st.phase === "BATTLE") {
         var ticks = 0;
         while (st.battle && !st.battle.finished && ticks < 1200) {
           stepBattle(st, FIXED_DT, true);
           ticks++;
         }
       }
     }
     if (st.campaignCleared || st.year > maxYear) wins++;
     totalYears += st.year;
     totalPlotsBought += st.plotsBought || 0;
     if (st.maxSingleHit > maxHit) maxHit = st.maxSingleHit;
     if (!isFinite(st.gold) || !isFinite(st.maxSingleHit)) nanCount++;
   }

   return {
     runs: runs,
     wins: wins,
     winRate: Number((wins / runs).toFixed(3)),
     avgYear: Number((totalYears / runs).toFixed(2)),
     avgPlotsBought: Number((totalPlotsBought / runs).toFixed(2)),
     maxSingleHit: maxHit,
     nanCount: nanCount
   };
 }

 var api = {
   MANIFEST: ENGINE_MANIFEST,
   ARENA_W: ARENA_W,
   ARENA_H: ARENA_H,
   FIXED_DT: FIXED_DT,
   BOARD_SIZE: BOARD_SIZE,
   MAX_CLUSTER_ACTORS: MAX_CLUSTER_ACTORS,
   safeNum: safeNum,
   createRng: createRng,
   assembleCatalog: assembleCatalog,
   createRun: createRun,
   getGlobalBonuses: getGlobalBonuses,
   getPlotBuyCost: getPlotBuyCost,
   buyPlot: buyPlot,
   getDemolishRefund: getDemolishRefund,
   demolishTile: demolishTile,
   countUnlockedWonders: countUnlockedWonders,
   getEnemyKingdomPreview: getEnemyKingdomPreview,
   sabotageEnemyPlot: sabotageEnemyPlot,
   updateBounties: updateBounties,
   computeTileStats: computeTileStats,
   previewPlacement: previewPlacement,
   placeCard: placeCard,
   rerollDraft: rerollDraft,
   startBattle: startBattle,
   stepBattle: stepBattle,
   castCitadelSkill: castCitadelSkill,
   castCitadelSkillAt: castCitadelSkillAt,
   buyMarketOffer: buyMarketOffer,
   closeMarket: closeMarket,
   chooseDiplomacy: chooseDiplomacy,
   expandStateGrid: expandStateGrid,
   getEndlessMultiplier: getEndlessMultiplier,
   serializeRun: serializeRun,
   deserializeRun: deserializeRun,
   runHeadlessSim: runHeadlessSim
 };

 root.ENGINE_MANIFEST = ENGINE_MANIFEST;
 root.KINGDOM_ENGINE = api;
 root.runHeadlessSim = runHeadlessSim;
})(typeof window !== "undefined" ? window : globalThis);

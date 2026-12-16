

(function (root) {
  "use strict";


  var MAX_STAT = 999999999;
  var MAX_CLUSTER_ACTORS = 30;
  var ARENA_W = 960;
  var ARENA_H = 420;
  var FIXED_DT = 0.05;
  var DIPLOMACY_YEARS = [4, 10, 16, 22, 28];
  var LEVEL_MULT = [0, 1.0, 1.85, 3.2];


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
      metaTalents: 10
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
          desc: "向目標區域發射王城巨型投石，造成大範圍物理重擊並擊暈緩速敵軍。",
          effects: [
            { trigger: "onCitadelCast", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 110, radius: 130, scaleAtk: 1.2 }, stacking: "none", cap: 1 },
            { trigger: "onCitadelCast", condition: "always", target: "enemyArea", effect: "applySlow", params: { pct: 0.35, duration: 3.5 }, stacking: "refresh", cap: 1 }
          ]
        },
        cards: [
          {
            id: "k01_c1", kingId: "k01", name: "皇家騎士", type: "unit", role: "melee", spriteKey: "unit_knight",
            desc: "堅實的重甲步騎，高血量與護甲能穩守前線。",
            stats: { hp: 145, atk: 18, atkSpeed: 1.0, range: 34, moveSpeed: 68, count: 6, armor: 0.2, critRate: 0.08, cdr: 0 },
            effects: [{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 6, unitKey: "unit_knight" }, stacking: "add", cap: 300 }]
          },
          {
            id: "k01_c2", kingId: "k01", name: "長弓手", type: "unit", role: "ranged", spriteKey: "unit_archer",
            desc: "超遠射程的王國射手，於後方持續傾瀉箭雨。",
            stats: { hp: 62, atk: 20, atkSpeed: 1.25, range: 220, moveSpeed: 58, count: 7, armor: 0.05, critRate: 0.15, cdr: 0 },
            effects: [{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 7, unitKey: "unit_archer" }, stacking: "add", cap: 300 }]
          },
          {
            id: "k01_c3", kingId: "k01", name: "投石車", type: "tower", role: "siege", spriteKey: "tower_catapult",
            desc: "陣地後方的攻城巨械，對敵群造成範圍轟炸。",
            stats: { hp: 220, atk: 44, atkSpeed: 0.55, range: 460, moveSpeed: 0, count: 1, armor: 0.15, critRate: 0.1, cdr: 0 },
            effects: [{ trigger: "onAttack", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 28, radius: 85, scaleAtk: 0.85 }, stacking: "none", cap: 1 }]
          },
          {
            id: "k01_c4", kingId: "k01", name: "鐵匠鋪", type: "building", role: "aura", spriteKey: "bld_blacksmith",
            desc: "使相鄰 4 格友軍與防禦塔獲得 +25% 攻擊力，每次升級額外強化。",
            stats: { hp: 180, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.2, critRate: 0, cdr: 0 },
            effects: [{ trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "atk", pct: 0.25, flat: 0, permanent: false }, stacking: "add", cap: 10 }]
          },
          {
            id: "k01_c5", kingId: "k01", name: "皇家營房", type: "building", role: "aura", spriteKey: "bld_barracks",
            desc: "使相鄰 4 格兵營每年永久增加 +2 名出戰士兵。",
            stats: { hp: 180, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.15, critRate: 0, cdr: 0 },
            effects: [{ trigger: "onYearEnd", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "count", pct: 0, flat: 2, permanent: true }, stacking: "add", cap: 200 }]
          },
          {
            id: "k01_c6", kingId: "k01", name: "堡壘城牆", type: "building", role: "defense", spriteKey: "bld_wall",
            desc: "開戰時為相鄰格單位賦予厚重護盾並提升 +25% 生命。",
            stats: { hp: 320, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.35, critRate: 0, cdr: 0 },
            effects: [
              { trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "hp", pct: 0.25, flat: 0, permanent: false }, stacking: "add", cap: 10 },
              { trigger: "onBattleStart", condition: "always", target: "adjacent4", effect: "grantShield", params: { amount: 45, pctMaxHp: 0.25, duration: 15 }, stacking: "add", cap: 5 }
            ]
          },
          {
            id: "k01_c7", kingId: "k01", name: "戰鼓號令", type: "spell", role: "buff", spriteKey: "spell_drum",
            desc: "即時法術：選定領地格及其相鄰格永久獲得 +18% 攻速與 +15% 攻擊。",
            stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
            effects: [
              { trigger: "onPlace", condition: "always", target: "targetAndAdj4", effect: "buffSelfPermanent", params: { stat: "atkSpeed", pct: 0.18, flat: 0 }, stacking: "add", cap: 10 },
              { trigger: "onPlace", condition: "always", target: "targetAndAdj4", effect: "buffSelfPermanent", params: { stat: "atk", pct: 0.15, flat: 0 }, stacking: "add", cap: 10 }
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
          desc: "引爆目標區域的鮮血魔力，重創敵人並為全場友軍回復生命。",
          effects: [
            { trigger: "onCitadelCast", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 125, radius: 135, scaleAtk: 1.3 }, stacking: "none", cap: 1 },
            { trigger: "onCitadelCast", condition: "always", target: "allAllies", effect: "healAllies", params: { amount: 40, pctMaxHp: 0.12, radius: 999 }, stacking: "none", cap: 1 }
          ]
        },
        cards: [
          {
            id: "k02_c1", kingId: "k02", name: "血祭狂徒", type: "unit", role: "melee", spriteKey: "unit_zealot",
            desc: "成群結隊的狂熱衝鋒兵，陣亡後為血祭體系提供大量養分。",
            stats: { hp: 78, atk: 24, atkSpeed: 1.3, range: 30, moveSpeed: 92, count: 10, armor: 0.0, critRate: 0.12, cdr: 0 },
            effects: [{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 10, unitKey: "unit_zealot" }, stacking: "add", cap: 400 }]
          },
          {
            id: "k02_c2", kingId: "k02", name: "吸血鬼領主", type: "unit", role: "melee", spriteKey: "unit_vampire",
            desc: "高貴的猩紅精銳，攻擊附帶 30% 吸血以戰養戰。",
            stats: { hp: 210, atk: 34, atkSpeed: 1.15, range: 38, moveSpeed: 76, count: 3, armor: 0.15, critRate: 0.18, cdr: 0 },
            effects: [
              { trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 3, unitKey: "unit_vampire" }, stacking: "add", cap: 200 },
              { trigger: "onAttack", condition: "always", target: "self", effect: "lifesteal", params: { pct: 0.3 }, stacking: "add", cap: 1.5 }
            ]
          },
          {
            id: "k02_c3", kingId: "k02", name: "惡魔祭壇", type: "building", role: "aura", spriteKey: "bld_demon_altar",
            desc: "每當任意友軍單位陣亡，鄰格單位永久獲得 +1% 攻擊力。",
            stats: { hp: 200, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.1, critRate: 0, cdr: 0 },
            effects: [{ trigger: "onAllyDeath", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "atk", pct: 0.01, flat: 0, permanent: true }, stacking: "add", cap: 50 }]
          },
          {
            id: "k02_c4", kingId: "k02", name: "鮮血魔池", type: "building", role: "aura", spriteKey: "bld_blood_pool",
            desc: "使相鄰 4 格友軍獲得 20% 攻擊吸血與 +15% 生命。",
            stats: { hp: 180, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.1, critRate: 0, cdr: 0 },
            effects: [
              { trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "hp", pct: 0.15, flat: 0, permanent: false }, stacking: "add", cap: 10 },
              { trigger: "onAttack", condition: "always", target: "adjacent4", effect: "lifesteal", params: { pct: 0.2 }, stacking: "add", cap: 1.5 }
            ]
          },
          {
            id: "k02_c5", kingId: "k02", name: "猩紅尖塔", type: "tower", role: "ranged", spriteKey: "tower_crimson",
            desc: "發射連鎖血箭彈跳 3 名敵人，造成持續壓制。",
            stats: { hp: 190, atk: 32, atkSpeed: 0.95, range: 430, moveSpeed: 0, count: 1, armor: 0.1, critRate: 0.14, cdr: 0 },
            effects: [{ trigger: "onAttack", condition: "always", target: "enemy", effect: "chainDamage", params: { amount: 26, jumps: 3, falloff: 0.8 }, stacking: "none", cap: 1 }]
          },
          {
            id: "k02_c6", kingId: "k02", name: "獻祭儀式", type: "spell", role: "buff", spriteKey: "spell_sacrifice",
            desc: "即時法術：強化選定格永久 +35% 攻擊與 +2 名兵力。",
            stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
            effects: [
              { trigger: "onPlace", condition: "always", target: "target", effect: "buffSelfPermanent", params: { stat: "atk", pct: 0.35, flat: 0 }, stacking: "add", cap: 10 },
              { trigger: "onPlace", condition: "always", target: "target", effect: "buffSelfPermanent", params: { stat: "count", pct: 0, flat: 2 }, stacking: "add", cap: 200 }
            ]
          },
          {
            id: "k02_c7", kingId: "k02", name: "嗜血狂潮", type: "spell", role: "buff", spriteKey: "spell_frenzy",
            desc: "即時法術：全領地單位永久獲得 +12% 攻速與 +8% 暴擊率。",
            stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
            effects: [
              { trigger: "onPlace", condition: "always", target: "allTiles", effect: "buffSelfPermanent", params: { stat: "atkSpeed", pct: 0.12, flat: 0 }, stacking: "add", cap: 10 },
              { trigger: "onPlace", condition: "always", target: "allTiles", effect: "buffSelfPermanent", params: { stat: "critRate", pct: 0, flat: 0.08 }, stacking: "add", cap: 1 }
            ]
          }
        ]
      }
    ],
    decrees: [
      { id: "dec_01", name: "開疆拓土令", desc: "領地網格立即向外擴張 1 圈（最高 6×6）。", effect: { trigger: "onPlace", target: "global", effect: "expandGrid", params: { targetSize: 4 } } },
      { id: "dec_02", name: "全國皆兵令", desc: "所有兵營產兵數量 +25%。", statBuff: { stat: "count", pct: 0.25 } },
      { id: "dec_03", name: "王室精鍛令", desc: "全軍攻擊力 +22%。", statBuff: { stat: "atk", pct: 0.22 } },
      { id: "dec_04", name: "重甲衛隊令", desc: "全軍生命值 +28%。", statBuff: { stat: "hp", pct: 0.28 } }
    ],
    relics: [
      { id: "rel_01", name: "黃金號角", cost: 45, desc: "全軍攻速 +18%。", statBuff: { stat: "atkSpeed", pct: 0.18 } },
      { id: "rel_02", name: "遠古王印", cost: 55, desc: "每年結束額外獲得 +15 金幣。", goldPerYear: 15 },
      { id: "rel_03", name: "雙生沙漏", cost: 65, desc: "主堡主動技冷卻縮短 22%。", statBuff: { stat: "cdr", flat: 0.22 } }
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
      { level: 2, name: "飛升 II", desc: "敵軍數量 +10%，每波金幣略減。", enemyHpMult: 1.24, enemyAtkMult: 1.22, enemyCountMult: 1.1 }
    ],
    metaTalents: [
      { id: "mt_01", name: "王室金庫", maxRank: 5, cost: 20, desc: "開局額外獲得 +12 金幣／級。", key: "startGold", perRank: 12 },
      { id: "mt_02", name: "精銳徵召", maxRank: 5, cost: 25, desc: "全軍基礎攻擊 +6%／級。", key: "atkPct", perRank: 0.06 },
      { id: "mt_03", name: "鋼鐵城防", maxRank: 5, cost: 25, desc: "全軍基礎生命 +7%／級。", key: "hpPct", perRank: 0.07 }
    ],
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
    var isFallback = kings.length < 2;
    if (isFallback) {
      kings = FALLBACK_DATA.kings.slice();
      meta = FALLBACK_DATA;
    }
    var kingById = Object.create(null);
    var cardById = Object.create(null);
    for (var k = 0; k < kings.length; k++) {
      var king = kings[k];
      kingById[king.id] = king;
      if (Array.isArray(king.cards)) {
        for (var c = 0; c < king.cards.length; c++) {
          cardById[king.cards[c].id] = king.cards[c];
        }
      }
    }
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
      for (var c = 0; c < size; c++) {
        row.push(null);
      }
      grid.push(row);
    }
    return grid;
  }


  function expandStateGrid(state, targetSize) {
    var nextSize = Math.min(6, Math.max(state.gridSize, targetSize));
    if (nextSize <= state.gridSize) return false;
    var oldSize = state.gridSize;
    var newGrid = createGrid(nextSize);
    for (var r = 0; r < oldSize; r++) {
      for (var c = 0; c < oldSize; c++) {
        newGrid[r][c] = state.grid[r][c];
      }
    }
    state.grid = newGrid;
    state.gridSize = nextSize;
    return true;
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


  function getGlobalBonuses(state) {
    var b = { hpPct: 0, atkPct: 0, atkSpeedPct: 0, countPct: 0, armor: 0, critRate: 0, cdr: 0, goldPerYear: 0, doubleYearGrowth: false };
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


    var adj = getAdjacentCoords(state.gridSize, r, c, false);
    for (var i = 0; i < adj.length; i++) {
      var nTile = state.grid[adj[i].r][adj[i].c];
      if (!nTile) continue;
      var nCard = state.catalog.cardById[nTile.cardId];
      if (!nCard || !Array.isArray(nCard.effects)) continue;
      var nMult = 1 + (nTile.level - 1) * 0.6;
      for (var e = 0; e < nCard.effects.length; e++) {
        var eff = nCard.effects[e];
        var isAdjTarget = eff.target === "adjacent4" || eff.target === "adjacent8";
        if (!isAdjTarget) continue;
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
      shieldPct: auraShieldPct
    };
  }


  function previewPlacement(state, cardId, r, c) {
    var card = state.catalog.cardById[cardId];
    if (!card || r < 0 || r >= state.gridSize || c < 0 || c >= state.gridSize) {
      return { valid: false, mode: "invalid", affectedCells: [], reason: "無效座標" };
    }
    var existing = state.grid[r][c];
    var affected = [];
    if (card.type === "spell") {
      var adj = getAdjacentCoords(state.gridSize, r, c, false);
      var needsTarget = false;
      for (var i = 0; i < (card.effects || []).length; i++) {
        var tg = card.effects[i].target;
        if (tg === "target" || tg === "targetAndAdj4") needsTarget = true;
      }
      if (needsTarget && !existing) {
        return { valid: false, mode: "spell", affectedCells: [], reason: "需指定已有建築或兵營之領地格" };
      }
      affected.push({ r: r, c: c, dir: "SELF", label: "法術生效" });
      for (var j = 0; j < adj.length; j++) {
        if (state.grid[adj[j].r][adj[j].c]) {
          affected.push({ r: adj[j].r, c: adj[j].c, dir: adj[j].dir, label: "鄰格連動" });
        }
      }
      return { valid: true, mode: "spell", affectedCells: affected, reason: "施放即時法術" };
    }


    if (existing) {
      if (existing.cardId === cardId && existing.level < 3) {
        affected.push({ r: r, c: c, dir: "SELF", label: "升星 Lv." + (existing.level + 1) });
        return { valid: true, mode: "upgrade", affectedCells: affected, reason: "同卡疊星升級" };
      }
      return { valid: false, mode: "blocked", affectedCells: [], reason: existing.level >= 3 ? "已達最高 Lv.3" : "該格已有其他單位" };
    }


    var adjCoords = getAdjacentCoords(state.gridSize, r, c, false);
    var givesAura = false;
    for (var e = 0; e < (card.effects || []).length; e++) {
      if (card.effects[e].target === "adjacent4" || card.effects[e].target === "adjacent8") givesAura = true;
    }
    for (var a = 0; a < adjCoords.length; a++) {
      var nt = state.grid[adjCoords[a].r][adjCoords[a].c];
      if (!nt) continue;
      if (givesAura) {
        affected.push({ r: adjCoords[a].r, c: adjCoords[a].c, dir: adjCoords[a].dir, label: "賦予光環" });
      }
      var nc = state.catalog.cardById[nt.cardId];
      if (nc && Array.isArray(nc.effects)) {
        for (var ne = 0; ne < nc.effects.length; ne++) {
          if (nc.effects[ne].target === "adjacent4" || nc.effects[ne].target === "adjacent8") {
            affected.push({ r: adjCoords[a].r, c: adjCoords[a].c, dir: adjCoords[a].dir, label: "受此格加成" });
            break;
          }
        }
      }
    }
    return { valid: true, mode: "place", affectedCells: affected, reason: "放置於此領地格" };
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


  function placeCard(state, choiceIndex, r, c) {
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
    } else if (prev.mode === "upgrade") {
      state.grid[r][c].level = Math.min(3, state.grid[r][c].level + 1);
      triggerTileEffects(state, r, c, "onLevelUp");
    } else {
      state.grid[r][c] = {
        r: r,
        c: c,
        cardId: cardId,
        level: 1,
        perm: makeEmptyPerm(),
        placedYear: state.year
      };
      triggerTileEffects(state, r, c, "onPlace");
    }


    state.cardsPlayed += 1;
    state.draftChoices = [];
    startBattle(state);
    return { ok: true, mode: prev.mode, echoCount: echoCount };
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
    var effs = card.effects || [];
    for (var i = 0; i < effs.length; i++) {
      var ef = effs[i];
      if (ef.effect === "expandGrid") {
        expandStateGrid(state, state.gridSize + 1);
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
              perm: Object.assign({}, src.perm),
              placedYear: state.year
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
        if (state.grid[rr][cc]) continue;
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
        applyPermBuffToTile(tile, ef.params, lvScale * gMult);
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


  function makeActor(opts) {
    return {
      id: opts.id,
      side: opts.side,
      cardId: opts.cardId,
      spriteKey: opts.spriteKey || "unit_knight",
      role: opts.role || "melee",
      isTower: Boolean(opts.isTower),
      isBoss: Boolean(opts.isBoss),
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
      var y = 55 + rng.next() * (ARENA_H - 110);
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
        range: Math.max(24, stats.range),
        moveSpeed: Math.max(20, stats.moveSpeed),
        armor: stats.armor,
        critRate: stats.critRate,
        critMult: stats.critMult,
        lifesteal: stats.lifesteal,
        thorns: stats.thorns,
        clusterSize: Math.round(clusterSize * 10) / 10,
        scale: scale,
        cd: rng.next() * 0.4,
        effects: card.effects || []
      }));
    }
  }


  function startBattle(state) {
    var year = state.year;
    var isBossYear = year % 6 === 0;
    var enemyKingId = state.enemyKingIds[(year - 1) % state.enemyKingIds.length] || state.catalog.kings[0].id;
    var enemyKing = state.catalog.kingById[enemyKingId] || state.catalog.kings[0];
    var playerKing = state.catalog.kingById[state.playerKingId] || state.catalog.kings[0];
    var gb = getGlobalBonuses(state);
    var citadelBaseCd = (playerKing.citadelSkill && playerKing.citadelSkill.cooldown) || 8;


    var battle = {
      year: year,
      enemyKingId: enemyKing.id,
      enemyKingName: enemyKing.name,
      isBossYear: isBossYear,
      time: 0,
      maxTime: 55,
      nextActorId: 0,
      actors: [],
      projectiles: [],
      events: [],
      citadelCd: 2.0,
      citadelMaxCd: Math.max(2.5, citadelBaseCd * (1 - Math.min(0.65, gb.cdr))),
      playerTotalInitial: 0,
      enemyTotalInitial: 0,
      playerKills: 0,
      enemyKills: 0,
      maxSingleHit: 0,
      finished: false,
      victory: false
    };


    var hasAnyPlayerUnit = false;
    for (var r = 0; r < state.gridSize; r++) {
      for (var c = 0; c < state.gridSize; c++) {
        var tile = state.grid[r][c];
        if (!tile) continue;
        triggerTileEffects(state, r, c, "onYearStart");
        var card = state.catalog.cardById[tile.cardId];
        if (!card) continue;
        var st = computeTileStats(state, r, c);
        if (card.type === "unit") {
          hasAnyPlayerUnit = true;
          var xMin = card.role === "ranged" ? 105 : 190;
          var xMax = card.role === "ranged" ? 185 : 310;
          spawnClusteredSquad(battle, "player", card, st, r, c, xMin, xMax, state.rng);
        } else if (card.type === "tower") {
          hasAnyPlayerUnit = true;
          battle.actors.push(makeActor({
            id: ++battle.nextActorId,
            side: "player",
            cardId: card.id,
            spriteKey: card.spriteKey || "tower_catapult",
            role: "tower",
            isTower: true,
            tileR: r,
            tileC: c,
            x: 68 + c * 22,
            y: 65 + r * ((ARENA_H - 130) / Math.max(1, state.gridSize - 1)),
            hp: st.hp * 2,
            atk: st.atk,
            atkSpeed: Math.max(0.3, st.atkSpeed),
            range: Math.max(320, st.range),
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
        hp: 100, atk: 15, atkSpeed: 1, range: 35, moveSpeed: 70, count: 4, armor: 0.1, critRate: 0.05, critMult: 1.65
      }, 0, 0, 180, 260, state.rng);
    }


    var asc = getAscensionMods(state);
    var endlessM = getEndlessMultiplier(state);
    var yearPower = (1 + (year - 1) * 0.24 + Math.pow(year, 1.32) * 0.045) * endlessM;
    var enemyUnits = [];
    for (var ec = 0; ec < enemyKing.cards.length; ec++) {
      if (enemyKing.cards[ec].type === "unit") enemyUnits.push(enemyKing.cards[ec]);
    }
    if (enemyUnits.length === 0) enemyUnits.push(enemyKing.cards[0]);


    var squads = isBossYear ? 3 : (year >= 12 ? 3 : 2);
    for (var sq = 0; sq < squads; sq++) {
      var uCard = enemyUnits[sq % enemyUnits.length];
      var ub = uCard.stats || {};
      var eStats = {
        hp: safeNum(Math.round((ub.hp || 85) * yearPower * 0.85 * asc.hpM), 30, 10, MAX_STAT),
        atk: safeNum(Math.round((ub.atk || 14) * yearPower * 0.72 * asc.atkM), 5, 1, MAX_STAT),
        atkSpeed: safeNum(ub.atkSpeed || 1.0, 1, 0.3, 6),
        range: safeNum(ub.range || 34, 34, 24, 320),
        moveSpeed: safeNum(ub.moveSpeed || 65, 65, 30, 200),
        count: Math.max(3, Math.round(((ub.count || 5) + Math.floor(year * 0.85)) * asc.cntM)),
        armor: Math.min(0.55, (ub.armor || 0.05) + year * 0.005),
        critRate: 0.06,
        critMult: 1.5
      };
      spawnClusteredSquad(battle, "enemy", uCard, eStats, -1, -1, 650, 880, state.rng);
    }


    if (isBossYear) {
      var bossHp = safeNum(Math.round(950 * yearPower * 1.45 * asc.hpM), 500, 100, MAX_STAT);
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
        x: 860,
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
        scale: 1.85,
        effects: [{ trigger: "onAttack", target: "enemyArea", effect: "dealAoeDamage", params: { amount: bossAtk * 0.5, radius: 75, scaleAtk: 0.5 } }]
      }));
    }


    for (var ai = 0; ai < battle.actors.length; ai++) {
      var act = battle.actors[ai];
      if (act.side === "player") battle.playerTotalInitial += act.clusterSize;
      else battle.enemyTotalInitial += act.clusterSize;
    }


    state.battle = battle;
    state.phase = "BATTLE";
    return battle;
  }


  function applyDamage(state, battle, attacker, target, rawDmg, isCrit, sourceTag) {
    if (!target || target.hp <= 0) return 0;
    var mitigated = safeNum(rawDmg * (1 - safeNum(target.armor, 0, 0, 0.85)), 1, 1, MAX_STAT);
    if (attacker && attacker.side === "player" && mitigated > battle.maxSingleHit) {
      battle.maxSingleHit = Math.round(mitigated);
    }
    var dmgLeft = mitigated;
    if (target.shield > 0) {
      var absorbed = Math.min(target.shield, dmgLeft);
      target.shield -= absorbed;
      dmgLeft -= absorbed;
    }
    target.hp -= dmgLeft;
    target.hitFlash = 0.14;


    if (battle.events.length < 120) {
      battle.events.push({
        type: isCrit ? "crit" : "hit",
        x: target.x,
        y: target.y - 12,
        val: Math.round(mitigated),
        side: target.side,
        tag: sourceTag || ""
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
    if (dead.side === "player") {
      if (!dead.resurrected && !dead.isTower && hasCustomOnGrid(state, "resurrectFallen")) {
        dead.resurrected = true;
        dead.hp = Math.round(dead.maxHp * 0.55);
        battle.events.push({ type: "heal", x: dead.x, y: dead.y, val: dead.hp, tag: "復活" });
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
    var best = null;
    var bestScore = wantBackline ? -1e9 : 1e9;
    for (var j = 0; j < actors.length; j++) {
      var o = actors[j];
      if (o.hp <= 0 || o.side === actor.side) continue;
      var dx = o.x - actor.x;
      var dy = o.y - actor.y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (wantBackline) {
        var backScore = actor.side === "player" ? o.x - dist * 0.15 : -o.x - dist * 0.15;
        if (backScore > bestScore) { bestScore = backScore; best = o; }
      } else {
        if (dist < bestScore) { bestScore = dist; best = o; }
      }
    }
    return best;
  }


  function castCitadelSkill(state, targetX, targetY) {
    var battle = state.battle;
    if (!battle || battle.finished || battle.citadelCd > 0) return false;
    var king = state.catalog.kingById[state.playerKingId] || state.catalog.kings[0];
    var skill = king.citadelSkill;
    if (!skill) return false;


    var tx = typeof targetX === "number" ? targetX : ARENA_W * 0.65;
    var ty = typeof targetY === "number" ? targetY : ARENA_H * 0.5;
    if (typeof targetX !== "number") {
      var aliveE = [];
      for (var i = 0; i < battle.actors.length; i++) {
        if (battle.actors[i].side === "enemy" && battle.actors[i].hp > 0) aliveE.push(battle.actors[i]);
      }
      if (aliveE.length > 0) {
        var focus = aliveE[Math.floor(aliveE.length * 0.5)];
        tx = focus.x;
        ty = focus.y;
      }
    }


    var yearScale = 1 + (state.year - 1) * 0.25;
    var echo = hasCustomOnGrid(state, "recastSpellEcho") ? 2 : 1;
    for (var rep = 0; rep < echo; rep++) {
      for (var e = 0; e < (skill.effects || []).length; e++) {
        var ef = skill.effects[e];
        var p = ef.params || {};
        if (ef.effect === "dealAoeDamage") {
          var rad = safeNum(p.radius, 130, 30, 500);
          var dmg = safeNum(p.amount, 100, 1, MAX_STAT) * yearScale;
          for (var a = 0; a < battle.actors.length; a++) {
            var en = battle.actors[a];
            if (en.side !== "enemy" || en.hp <= 0) continue;
            var dist = Math.hypot(en.x - tx, en.y - ty);
            if (dist <= rad) applyDamage(state, battle, null, en, dmg, true, skill.name);
          }
          battle.events.push({ type: "aoe", x: tx, y: ty, radius: rad, color: king.color || "#fbbf24", tag: skill.name });
        } else if (ef.effect === "chainDamage") {
          var jumps = safeNum(p.jumps, 5, 1, 12);
          var cDmg = safeNum(p.amount, 110, 1, MAX_STAT) * yearScale;
          var hitCount = 0;
          for (var ca = 0; ca < battle.actors.length && hitCount < jumps; ca++) {
            var cen = battle.actors[ca];
            if (cen.side !== "enemy" || cen.hp <= 0) continue;
            applyDamage(state, battle, null, cen, cDmg, true, skill.name);
            cDmg *= safeNum(p.falloff, 0.85, 0.2, 1);
            hitCount++;
          }
          battle.events.push({ type: "aoe", x: tx, y: ty, radius: 120, color: "#60a5fa", tag: skill.name });
        } else if (ef.effect === "healAllies") {
          for (var h = 0; h < battle.actors.length; h++) {
            var al = battle.actors[h];
            if (al.side !== "player" || al.hp <= 0) continue;
            var hVal = safeNum(p.amount, 30, 0, MAX_STAT) * yearScale + al.maxHp * safeNum(p.pctMaxHp, 0.1, 0, 1);
            al.hp = Math.min(al.maxHp, al.hp + hVal);
          }
          battle.events.push({ type: "heal", x: 240, y: ARENA_H * 0.5, val: Math.round(safeNum(p.amount, 30, 0, MAX_STAT) * yearScale), tag: skill.name });
        } else if (ef.effect === "applySlow") {
          for (var s = 0; s < battle.actors.length; s++) {
            var se = battle.actors[s];
            if (se.side === "enemy" && se.hp > 0 && Math.hypot(se.x - tx, se.y - ty) <= 180) {
              se.slowPct = Math.max(se.slowPct, safeNum(p.pct, 0.35, 0.05, 0.85));
              se.slowTimer = Math.max(se.slowTimer, safeNum(p.duration, 4, 0.5, 15));
            }
          }
        } else if (ef.effect === "applyPoison") {
          for (var ps = 0; ps < battle.actors.length; ps++) {
            var pe = battle.actors[ps];
            if (pe.side === "enemy" && pe.hp > 0 && Math.hypot(pe.x - tx, pe.y - ty) <= 180) {
              pe.poisonDps += safeNum(p.dps, 22, 1, 1e6) * yearScale;
              pe.poisonTimer = Math.max(pe.poisonTimer, safeNum(p.duration, 6, 1, 20));
            }
          }
        } else if (ef.effect === "gainGold") {
          state.gold += Math.round(safeNum(p.amount, 15, 1, 10000));
        } else if (ef.effect === "custom" && ef.key === "timeFreezeField") {
          for (var tf = 0; tf < battle.actors.length; tf++) {
            if (battle.actors[tf].side === "enemy" && battle.actors[tf].hp > 0) {
              battle.actors[tf].freezeTimer = Math.max(battle.actors[tf].freezeTimer, 3.5);
            }
          }
          battle.events.push({ type: "aoe", x: tx, y: ty, radius: 220, color: "#a855f7", tag: "時空凝滯" });
        }
      }
    }


    battle.citadelCd = battle.citadelMaxCd;
    return true;
  }


  function stepBattle(state, dt, autoCast) {
    var battle = state.battle;
    if (!battle || battle.finished) return battle;
    var step = safeNum(dt, FIXED_DT, 0.005, 0.1);
    battle.time += step;
    if (battle.citadelCd > 0) battle.citadelCd = Math.max(0, battle.citadelCd - step);
    if (autoCast && battle.citadelCd <= 0) {
      castCitadelSkill(state);
    }


    var pAlive = 0;
    var eAlive = 0;


    for (var i = 0; i < battle.actors.length; i++) {
      var a = battle.actors[i];
      if (a.hp <= 0) continue;
      if (a.side === "player") pAlive++;
      else eAlive++;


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


      if (dist > a.range && !a.isTower) {
        var spd = a.moveSpeed * (1 - a.slowPct);
        a.x = Math.max(30, Math.min(ARENA_W - 30, a.x + (dx / dist) * spd * step));
        a.y = Math.max(36, Math.min(ARENA_H - 36, a.y + (dy / dist) * spd * step));
      } else if (a.cd <= 0) {
        var isCrit = state.rng.next() < a.critRate;
        var dmg = a.atk * (isCrit ? a.critMult : 1);
        applyDamage(state, battle, a, target, dmg, isCrit, "");
        resolveAttackEffects(state, battle, a, target);
        a.cd = 1 / Math.max(0.2, a.atkSpeed * (1 - a.slowPct * 0.5));
      }
    }


    if (pAlive === 0 || eAlive === 0 || battle.time >= battle.maxTime) {
      battle.finished = true;
      battle.victory = eAlive === 0 || (battle.time >= battle.maxTime && pAlive >= eAlive);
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
          if (al.side === attacker.side && al.hp > 0 && al.hp < al.maxHp) {
            al.hp = Math.min(al.maxHp, al.hp + safeNum(p.amount, 18, 1, 1e6) + al.maxHp * safeNum(p.pctMaxHp, 0.05, 0, 1));
            break;
          }
        }
      }
    }
  }


  function concludeBattle(state) {
    var battle = state.battle;
    if (battle.maxSingleHit > state.maxSingleHit) state.maxSingleHit = battle.maxSingleHit;


    if (battle.victory) {
      var gb = getGlobalBonuses(state);
      var reward = 18 + state.year * 2 + (battle.isBossYear ? 25 : 0) + gb.goldPerYear;
      state.gold += reward;
      state.winsCount += 1;
      for (var r = 0; r < state.gridSize; r++) {
        for (var c = 0; c < state.gridSize; c++) {
          if (state.grid[r][c]) triggerTileEffects(state, r, c, "onYearEnd");
        }
      }
      if (state.year === 36) {
        state.campaignCleared = true;
      }
      state.year += 1;
      if (state.year === 10 && state.gridSize < 4) expandStateGrid(state, 4);
      if (state.year === 20 && state.gridSize < 5) expandStateGrid(state, 5);
      if (state.year === 30 && state.gridSize < 6) expandStateGrid(state, 6);


      if (DIPLOMACY_YEARS.indexOf(state.year) !== -1 || (state.year > 36 && state.year % 6 === 0)) {
        openDiplomacy(state);
      } else if (state.year % 3 === 0) {
        openMarket(state);
      } else {
        rollDraftChoices(state);
        state.phase = "BUILD";
      }
    } else {
      state.lives -= 1;
      if (state.lives <= 0) {
        state.phase = "GAME_OVER";
        state.metaReward = Math.max(10, state.year * 4 + (state.campaignCleared ? 80 : 0) + state.ascension * 15);
      } else {
        state.gold += 12;
        rollDraftChoices(state);
        state.phase = "BUILD";
      }
    }
  }


  function rollDraftChoices(state) {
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
    var practicalOffers = [];
    var available = [];
    for (var i = 0; i < state.catalog.relics.length; i++) {
      var rel = state.catalog.relics[i];
      if (state.relicIds.indexOf(rel.id) === -1) available.push(rel);
    }
    var picks = state.rng.shuffle(available).slice(0, 3);
    state.marketOffers = picks.map(function (r) { return { kind: "relic", id: r.id, name: r.name, cost: r.cost || 45, desc: r.desc, bought: false }; });
    if (state.gridSize < 6) {
      state.marketOffers.push({ kind: "expand", id: "expand_deed", name: "領地擴張券 (" + (state.gridSize + 1) + "×" + (state.gridSize + 1) + ")", cost: 40 + (state.gridSize - 3) * 25, desc: "立即擴張領地網格 1 圈，容納更多建築與光環。", bought: false });
    }
    state.phase = "MARKET";
  }


  function buyMarketOffer(state, idx) {
    if (state.phase !== "MARKET") return false;
    var offer = state.marketOffers[idx];
    if (!offer || offer.bought || state.gold < offer.cost) return false;
    state.gold -= offer.cost;
    offer.bought = true;
    if (offer.kind === "expand") expandStateGrid(state, state.gridSize + 1);
    else if (offer.kind === "relic") state.relicIds.push(offer.id);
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
        expandStateGrid(state, state.gridSize + 1);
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
    var startGold = 25 + safeNum(metaRanks.mt_01, 0, 0, 10) * 12;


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
      gridSize: 3,
      grid: createGrid(3),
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
      maxSingleHit: 0,
      metaReward: 0
    };


    var starter = playerKing.cards[0];
    if (starter) {
      state.grid[1][1] = { r: 1, c: 1, cardId: starter.id, level: 1, perm: makeEmptyPerm(), placedYear: 1 };
    }
    rollDraftChoices(state);
    return state;
  }


  function serializeRun(state) {
    var tiles = [];
    for (var r = 0; r < state.gridSize; r++) {
      for (var c = 0; c < state.gridSize; c++) {
        if (state.grid[r][c]) tiles.push(state.grid[r][c]);
      }
    }
    return {
      seed: state.seed,
      playerKingId: state.playerKingId,
      enemyKingIds: state.enemyKingIds.slice(),
      alliedKingIds: state.alliedKingIds.slice(),
      ascension: state.ascension,
      year: state.year,
      lives: state.lives,
      gold: state.gold,
      gridSize: state.gridSize,
      tiles: tiles,
      relicIds: state.relicIds.slice(),
      decreeIds: state.decreeIds.slice(),
      draftChoices: state.draftChoices.slice(),
      campaignCleared: state.campaignCleared,
      winsCount: state.winsCount,
      cardsPlayed: state.cardsPlayed,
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
    st.gold = safeNum(saved.gold, 25, 0, MAX_STAT);
    st.gridSize = safeNum(saved.gridSize, 3, 3, 6);
    st.grid = createGrid(st.gridSize);
    var tiles = saved.tiles || [];
    for (var i = 0; i < tiles.length; i++) {
      var t = tiles[i];
      if (t.r >= 0 && t.r < st.gridSize && t.c >= 0 && t.c < st.gridSize) {
        st.grid[t.r][t.c] = { r: t.r, c: t.c, cardId: t.cardId, level: safeNum(t.level, 1, 1, 3), perm: Object.assign(makeEmptyPerm(), t.perm || {}), placedYear: t.placedYear || 1 };
      }
    }
    st.relicIds = Array.isArray(saved.relicIds) ? saved.relicIds.slice() : [];
    st.decreeIds = Array.isArray(saved.decreeIds) ? saved.decreeIds.slice() : [];
    st.campaignCleared = Boolean(saved.campaignCleared);
    st.winsCount = safeNum(saved.winsCount, 0, 0, 9999);
    st.cardsPlayed = safeNum(saved.cardsPlayed, 0, 0, 9999);
    st.maxSingleHit = safeNum(saved.maxSingleHit, 0, 0, MAX_STAT);
    st.draftChoices = Array.isArray(saved.draftChoices) && saved.draftChoices.length ? saved.draftChoices.slice() : rollDraftChoices(st);
    st.phase = "BUILD";
    return st;
  }


  function runHeadlessSim(options) {
    var opts = options || {};
    var runs = safeNum(opts.runs, 40, 1, 500);
    var maxYear = safeNum(opts.maxYear, 36, 6, 60);
    var catalog = assembleCatalog(opts.acceptedParts);
    var wins = 0;
    var totalYears = 0;
    var maxHit = 0;
    var nanCount = 0;


    for (var i = 0; i < runs; i++) {
      var king = catalog.kings[i % catalog.kings.length];
      var st = createRun({ catalog: catalog, seed: 1000 + i * 37, kingId: king.id, ascension: opts.ascension || 0 });
      var guard = 0;
      while (st.phase !== "GAME_OVER" && st.year <= maxYear && guard < 200) {
        guard++;
        if (st.phase === "MARKET") {
          for (var m = 0; m < st.marketOffers.length; m++) buyMarketOffer(st, m);
          closeMarket(st);
        } else if (st.phase === "DIPLOMACY") {
          chooseDiplomacy(st, st.diplomacyOptions.length - 1);
        } else if (st.phase === "BUILD") {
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
      if (st.maxSingleHit > maxHit) maxHit = st.maxSingleHit;
      if (!isFinite(st.gold) || !isFinite(st.maxSingleHit)) nanCount++;
    }


    return {
      runs: runs,
      wins: wins,
      winRate: Number((wins / runs).toFixed(3)),
      avgYear: Number((totalYears / runs).toFixed(2)),
      maxSingleHit: maxHit,
      nanCount: nanCount
    };
  }


  var api = {
    MANIFEST: ENGINE_MANIFEST,
    ARENA_W: ARENA_W,
    ARENA_H: ARENA_H,
    FIXED_DT: FIXED_DT,
    MAX_CLUSTER_ACTORS: MAX_CLUSTER_ACTORS,
    safeNum: safeNum,
    createRng: createRng,
    assembleCatalog: assembleCatalog,
    createRun: createRun,
    computeTileStats: computeTileStats,
    previewPlacement: previewPlacement,
    placeCard: placeCard,
    rerollDraft: rerollDraft,
    startBattle: startBattle,
    stepBattle: stepBattle,
    castCitadelSkill: castCitadelSkill,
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


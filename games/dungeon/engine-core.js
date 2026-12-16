(function (ROOT) {
  "use strict";


  var TILE = { WALL: 0, FLOOR: 1, STAIRS: 2, ANVIL: 3, ALTAR: 4, SHOP: 5, CHEST: 6, TRAP: 7, HAZARD: 8 };


  var ENGINE_MANIFEST = {
    gameId: "dungeon",
    schemaVersion: 1,
    triggers: ["onAttack", "onDamaged", "onKill", "onTurnStart", "onEnterFloor", "onUseItem", "onCastSkill", "onAltarPick"],
    effects: {
      dealDamage: { amount: "number[0,1e6]", scaleAtk: "number[0,10]", scaleSpell: "number[0,10]", dmgType: "enum", radius: "number[0,8]" },
      heal: { amount: "number[0,1e6]", pctMaxHp: "number[0,1]" },
      gainShield: { amount: "number[0,1e6]", pctMaxHp: "number[0,1]" },
      applyPoison: { stacks: "number[1,50]", turns: "number[1,20]", dmgPerTurn: "number[1,1e5]" },
      applyBurn: { stacks: "number[1,50]", turns: "number[1,20]", dmgPerTurn: "number[1,1e5]" },
      applyFreeze: { turns: "number[1,10]" },
      applyBleed: { stacks: "number[1,50]", turns: "number[1,20]", dmgPerTurn: "number[1,1e5]" },
      applyStealth: { turns: "number[1,10]" },
      teleport: { range: "number[1,12]", mode: "enum" },
      summonAlly: { allyId: "string", hp: "number[1,1e6]", atk: "number[1,1e5]", turns: "number[1,30]" },
      buffStat: { stat: "enum", flat: "number[-1e4,1e5]", pct: "number[-0.9,10]", turns: "number[0,50]" },
      revealMap: { radius: "number[0,60]", fullFloor: "boolean" },
      fuseAffix: { mode: "enum", bonusPct: "number[0,2]" },
      grantGold: { amount: "number[-1e5,1e6]" },
      grantRelic: { rarity: "enum", count: "number[1,5]" }
    },
    stats: ["maxHp", "maxMp", "atk", "def", "critRate", "critDmg", "dodge", "vision", "speed", "spellPower"],
    quotas: { classes: 4, biomes: 4, monsters: 28, bosses: 2, items: 24, affixes: 14, potions: 12, scrolls: 12, relics: 16, altars: 10, ascensions: 10, blessings: 10 },
    customEffects: ["backstabCrit", "chainArcane", "corpseDetonate", "blinkStrike", "lifeDrainAura"]
  };


  function safeNum(n, fallback, min, max) {
    if (ROOT.RL_BRIDGE && typeof ROOT.RL_BRIDGE.safeNum === "function") return ROOT.RL_BRIDGE.safeNum(n, fallback, min, max);
    var v = typeof n === "number" && isFinite(n) ? n : (typeof fallback === "number" && isFinite(fallback) ? fallback : 0);
    if (typeof min === "number" && v < min) v = min;
    if (typeof max === "number" && v > max) v = max;
    return v;
  }


  function createRng(seed) {
    var a = typeof seed === "number" && isFinite(seed) ? ((seed >>> 0) || 1337) : (function (s) {
      var h = 2166136261 >>> 0;
      for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
      return h || 1337;
    })(String(seed || "TORCHBOUND"));
    function next() {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    return { seed: a, next: next, int: function (lo, hi) { return Math.floor(next() * (hi - lo + 1)) + lo; }, chance: function (p) { return next() < safeNum(p, 0, 0, 1); }, pick: function (arr) { return arr && arr.length ? arr[Math.floor(next() * arr.length)] : null; } };
  }


  var FALLBACK_DATA = {
    isFallback: true,
    classes: [
      { id: "warrior", name: "鐵誓戰士", sprite: "hero_warrior", desc: "重甲近戰，擅長護盾格擋與旋風清場。", baseStats: { maxHp: 120, maxMp: 35, atk: 16, def: 8, critRate: 0.1, critDmg: 1.6, dodge: 0.05, vision: 6, speed: 100, spellPower: 8 }, startRelic: "rel_iron_vow", skills: [
        { id: "sk_shield_bash", name: "鐵壁格擋", mpCost: 8, cd: 3, range: 1, targetType: "self", desc: "獲得護盾並強化防禦 3 回合。", effects: [{ trigger: "onCastSkill", target: "self", effect: "gainShield", params: { amount: 24, pctMaxHp: 0.15 } }, { trigger: "onCastSkill", target: "self", effect: "buffStat", params: { stat: "def", flat: 5, turns: 3 } }] },
        { id: "sk_whirlwind", name: "旋風斬", mpCost: 14, cd: 4, range: 1, targetType: "aoe", desc: "對周圍敵人造成 160% 攻擊傷害並流血。", effects: [{ trigger: "onCastSkill", target: "aoe", effect: "dealDamage", params: { amount: 8, scaleAtk: 1.6, radius: 1, dmgType: "physical" } }, { trigger: "onCastSkill", target: "aoe", effect: "applyBleed", params: { stacks: 2, turns: 3, dmgPerTurn: 5 } }] }
      ] },
      { id: "rogue", name: "幽影盜賊", sprite: "hero_rogue", desc: "高速高暴擊，潛行與閃現背刺瞬間收割。", baseStats: { maxHp: 94, maxMp: 40, atk: 18, def: 4, critRate: 0.25, critDmg: 1.9, dodge: 0.18, vision: 7, speed: 115, spellPower: 10 }, startRelic: "rel_shadow_cloak", skills: [
        { id: "sk_vanish", name: "暗影潛行", mpCost: 10, cd: 4, range: 0, targetType: "self", desc: "進入潛行 3 回合，下次攻擊必暴。", effects: [{ trigger: "onCastSkill", target: "self", effect: "applyStealth", params: { turns: 3 } }] },
        { id: "sk_blink_stab", name: "閃現背刺", mpCost: 14, cd: 4, range: 4, targetType: "enemy", desc: "瞬移至敵人身旁發動必暴背刺。", effects: [{ trigger: "onCastSkill", target: "enemy", effect: "custom", key: "blinkStrike", params: { scaleAtk: 1.9, range: 4 } }] }
      ] },
      { id: "mage", name: "秘火法師", sprite: "hero_mage", desc: "遠程元素連鎖與冰霜控場，法力充盈。", baseStats: { maxHp: 86, maxMp: 70, atk: 11, def: 3, critRate: 0.12, critDmg: 1.7, dodge: 0.08, vision: 7, speed: 100, spellPower: 22 }, startRelic: "rel_ember_focus", skills: [
        { id: "sk_chain_arcane", name: "秘法連鎖", mpCost: 12, cd: 2, range: 5, targetType: "enemy", desc: "秘法閃電在 3 名敵人間彈射。", effects: [{ trigger: "onCastSkill", target: "enemy", effect: "custom", key: "chainArcane", params: { bounces: 3, scaleSpell: 1.35, amount: 10 } }] },
        { id: "sk_frost_nova", name: "寒霜新星", mpCost: 16, cd: 5, range: 2, targetType: "aoe", desc: "凍結周圍敵人 2 回合並造成法傷。", effects: [{ trigger: "onCastSkill", target: "aoe", effect: "dealDamage", params: { amount: 12, scaleSpell: 1.2, radius: 2, dmgType: "arcane" } }, { trigger: "onCastSkill", target: "aoe", effect: "applyFreeze", params: { turns: 2 } }] }
      ] },
      { id: "summoner", name: "冥契召喚師", sprite: "hero_summoner", desc: "喚出骸骨僕從協戰，引爆殘骸橫掃地窖。", baseStats: { maxHp: 96, maxMp: 65, atk: 12, def: 4, critRate: 0.1, critDmg: 1.6, dodge: 0.08, vision: 6, speed: 100, spellPower: 18 }, startRelic: "rel_bone_sigil", skills: [
        { id: "sk_raise_wisp", name: "喚靈助戰", mpCost: 14, cd: 4, range: 2, targetType: "self", desc: "在身旁召喚骸骨衛士協助作戰。", effects: [{ trigger: "onCastSkill", target: "self", effect: "summonAlly", params: { allyId: "ally_skeleton", hp: 48, atk: 14, turns: 12 } }] },
        { id: "sk_corpse_blast", name: "血契爆破", mpCost: 15, cd: 4, range: 4, targetType: "aoe", desc: "引爆附近殘骸造成大範圍法術爆發。", effects: [{ trigger: "onCastSkill", target: "aoe", effect: "custom", key: "corpseDetonate", params: { radius: 3, scaleSpell: 1.7, amount: 18 } }] }
      ] }
    ],
    biomes: [{ id: "cellar", name: "潮濕地窖", floors: [1, 3], palette: "#2c2420", accent: "#c87d32", trapType: "spike" }],
    monsters: [
      { id: "mob_rat", name: "腐牙巨鼠", biome: "cellar", minFloor: 1, sprite: "mob_rat", hp: 28, atk: 7, def: 1, speed: 105, exp: 12, gold: 6, ai: "melee", effects: [] },
      { id: "mob_goblin", name: "地窖哥布林", biome: "cellar", minFloor: 1, sprite: "mob_goblin", hp: 38, atk: 9, def: 2, speed: 100, exp: 16, gold: 10, ai: "melee", effects: [] },
      { id: "mob_skel", name: "鏽劍骸骨", biome: "cellar", minFloor: 2, sprite: "mob_skeleton", hp: 50, atk: 12, def: 4, speed: 95, exp: 22, gold: 13, ai: "melee", effects: [{ trigger: "onAttack", target: "player", effect: "applyBleed", params: { stacks: 1, turns: 2, dmgPerTurn: 3 } }] },
      { id: "mob_bat", name: "吸血窖蝠", biome: "cellar", minFloor: 2, sprite: "mob_bat", hp: 34, atk: 10, def: 1, speed: 120, exp: 18, gold: 9, ai: "melee", effects: [{ trigger: "onAttack", target: "self", effect: "heal", params: { amount: 5 } }] }
    ],
    bosses: [{ id: "boss_warden", name: "地窖典獄長", floor: 3, isFinal: false, sprite: "boss_warden", hp: 165, atk: 18, def: 6, speed: 95, exp: 90, gold: 85, ai: "boss", effects: [{ trigger: "onAttack", target: "player", effect: "applyBleed", params: { stacks: 2, turns: 3, dmgPerTurn: 5 } }] }],
    items: [
      { id: "eq_iron_sword", name: "鏽鐵長劍", slot: "weapon", rarity: "common", sprite: "item_sword", stats: { atk: 7, critRate: 0.04 }, price: 35 },
      { id: "eq_shadow_dagger", name: "暗紋短匕", slot: "weapon", rarity: "rare", sprite: "item_dagger", stats: { atk: 9, critRate: 0.12, speed: 8 }, price: 55 },
      { id: "eq_ember_staff", name: "餘燼法杖", slot: "weapon", rarity: "rare", sprite: "item_staff", stats: { atk: 5, spellPower: 14, maxMp: 15 }, price: 55 },
      { id: "eq_leather_vest", name: "硬皮胸甲", slot: "armor", rarity: "common", sprite: "item_armor", stats: { def: 5, maxHp: 22 }, price: 35 },
      { id: "eq_chainmail", name: "鎖子重甲", slot: "armor", rarity: "rare", sprite: "item_armor_heavy", stats: { def: 9, maxHp: 35 }, price: 60 },
      { id: "eq_torch_ring", name: "微光戒環", slot: "trinket", rarity: "rare", sprite: "item_ring", stats: { vision: 2, critDmg: 0.25 }, price: 48 }
    ],
    affixes: [
      { id: "afx_keen", name: "鋒銳", stats: { atk: 5, critRate: 0.06 }, effects: [] },
      { id: "afx_vamp", name: "嗜血", stats: { atk: 3 }, effects: [{ trigger: "onKill", target: "self", effect: "heal", params: { amount: 8 } }] },
      { id: "afx_flame", name: "熾炎", stats: { spellPower: 6 }, effects: [{ trigger: "onAttack", target: "enemy", effect: "applyBurn", params: { stacks: 1, turns: 3, dmgPerTurn: 5 } }] },
      { id: "afx_ward", name: "聖護", stats: { def: 4, maxHp: 18 }, effects: [{ trigger: "onEnterFloor", target: "self", effect: "gainShield", params: { amount: 18 } }] }
    ],
    potions: [
      { id: "pot_heal", name: "猩紅治療藥水", sprite: "item_potion_red", price: 24, desc: "恢復 45% 最大生命。", effects: [{ trigger: "onUseItem", target: "self", effect: "heal", params: { amount: 25, pctMaxHp: 0.45 } }] },
      { id: "pot_mana", name: "幽藍魔力藥水", sprite: "item_potion_blue", price: 22, desc: "提升法強 6 回合。", effects: [{ trigger: "onUseItem", target: "self", effect: "buffStat", params: { stat: "spellPower", flat: 8, turns: 6 } }] },
      { id: "pot_shield", name: "石膚靈藥", sprite: "item_potion_amber", price: 26, desc: "獲得 35 點護盾。", effects: [{ trigger: "onUseItem", target: "self", effect: "gainShield", params: { amount: 35 } }] }
    ],
    scrolls: [
      { id: "scr_reveal", name: "洞察捲軸", sprite: "item_scroll", price: 25, desc: "揭開整層地牢地形與陷阱。", effects: [{ trigger: "onUseItem", target: "self", effect: "revealMap", params: { fullFloor: true } }] },
      { id: "scr_blink", name: "躍遷捲軸", sprite: "item_scroll", price: 28, desc: "瞬移至安全空地並獲護盾。", effects: [{ trigger: "onUseItem", target: "self", effect: "teleport", params: { range: 8, mode: "safe" } }, { trigger: "onUseItem", target: "self", effect: "gainShield", params: { amount: 20 } }] },
      { id: "scr_fire", name: "煉獄火捲", sprite: "item_scroll", price: 32, desc: "灼燒周圍所有敵人。", effects: [{ trigger: "onUseItem", target: "aoe", effect: "dealDamage", params: { amount: 24, scaleSpell: 1.1, radius: 5, dmgType: "fire" } }, { trigger: "onUseItem", target: "aoe", effect: "applyBurn", params: { stacks: 2, turns: 3, dmgPerTurn: 6 } }] }
    ],
    relics: [
      { id: "rel_iron_vow", name: "鐵誓徽章", rarity: "starter", desc: "每層獲得 16 點護盾。", stats: { def: 2 }, effects: [{ trigger: "onEnterFloor", target: "self", effect: "gainShield", params: { amount: 16 } }] },
      { id: "rel_shadow_cloak", name: "殘影斗篷", rarity: "starter", desc: "每層開場自動潛行 2 回合。", stats: { dodge: 0.05 }, effects: [{ trigger: "onEnterFloor", target: "self", effect: "applyStealth", params: { turns: 2 } }] },
      { id: "rel_ember_focus", name: "餘燼晶核", rarity: "starter", desc: "法術強度 +6，最大魔力 +10。", stats: { spellPower: 6, maxMp: 10 }, effects: [] },
      { id: "rel_bone_sigil", name: "骸骨印記", rarity: "starter", desc: "擊殺觸發吸魂回血。", stats: { maxHp: 12 }, effects: [{ trigger: "onKill", target: "self", effect: "custom", key: "lifeDrainAura", params: { heal: 6 } }] },
      { id: "rel_blood_chalice", name: "血月聖杯", rarity: "rare", desc: "擊殺敵人回復 7 點生命。", stats: { atk: 3 }, effects: [{ trigger: "onKill", target: "self", effect: "heal", params: { amount: 7 } }] }
    ],
    altars: [
      { id: "alt_blood", name: "鮮血祭壇", desc: "以生命換取力量或治癒。", options: [
        { label: "獻血 18 HP：永久攻擊 +4", hpCost: 18, effects: [{ trigger: "onAltarPick", target: "self", effect: "buffStat", params: { stat: "atk", flat: 4, turns: 0 } }] },
        { label: "祈禱：回復 30% 生命", hpCost: 0, effects: [{ trigger: "onAltarPick", target: "self", effect: "heal", params: { pctMaxHp: 0.3 } }] }
      ] },
      { id: "alt_fortune", name: "命運神龕", desc: "古神賜予遺物或金幣。", options: [
        { label: "領取隨機遺物", hpCost: 0, effects: [{ trigger: "onAltarPick", target: "self", effect: "grantRelic", params: { rarity: "rare", count: 1 } }] },
        { label: "收取 75 金幣", hpCost: 0, effects: [{ trigger: "onAltarPick", target: "self", effect: "grantGold", params: { amount: 75 } }] }
      ] }
    ],
    ascensions: [{ level: 1, name: "飛升 I：暗影滋長", hpMult: 1.15, atkMult: 1.1, goldMult: 1.0 }, { level: 2, name: "飛升 II：銳爪利牙", hpMult: 1.3, atkMult: 1.22, goldMult: 0.95 }],
    blessings: [
      { id: "bls_gold", name: "商旅錢袋", desc: "開局額外獲得 60 金幣。", effects: [{ trigger: "onEnterFloor", target: "self", effect: "grantGold", params: { amount: 60 } }] },
      { id: "bls_vital", name: "火炬祝福", desc: "開局最大生命 +25，視野 +1。", stats: { maxHp: 25, vision: 1 }, effects: [] },
      { id: "bls_sharp", name: "鍛鐵祝福", desc: "開局攻擊 +4，暴擊率 +6%。", stats: { atk: 4, critRate: 0.06 }, effects: [] }
    ]
  };


  function mergeDataParts(acceptedParts) {
    if (!acceptedParts || !acceptedParts.part_a || !acceptedParts.part_b) return FALLBACK_DATA;
    var a = acceptedParts.part_a, b = acceptedParts.part_b, bosses = [];
    if (a.midBoss) bosses.push(a.midBoss);
    if (Array.isArray(a.bosses)) bosses = bosses.concat(a.bosses);
    if (b.finalBoss) bosses.push(b.finalBoss);
    if (Array.isArray(b.bosses)) bosses = bosses.concat(b.bosses);
    return {
      isFallback: false,
      classes: Array.isArray(a.classes) && a.classes.length ? a.classes : FALLBACK_DATA.classes,
      biomes: (Array.isArray(a.biomes) ? a.biomes : []).concat(Array.isArray(b.biomes) ? b.biomes : []),
      monsters: (Array.isArray(a.monsters) ? a.monsters : []).concat(Array.isArray(b.monsters) ? b.monsters : []),
      bosses: bosses.length ? bosses : FALLBACK_DATA.bosses,
      items: Array.isArray(a.items) && a.items.length ? a.items : FALLBACK_DATA.items,
      affixes: Array.isArray(a.affixes) && a.affixes.length ? a.affixes : FALLBACK_DATA.affixes,
      potions: Array.isArray(b.potions) && b.potions.length ? b.potions : FALLBACK_DATA.potions,
      scrolls: Array.isArray(b.scrolls) && b.scrolls.length ? b.scrolls : FALLBACK_DATA.scrolls,
      relics: Array.isArray(b.relics) && b.relics.length ? b.relics : FALLBACK_DATA.relics,
      altars: Array.isArray(b.altars) && b.altars.length ? b.altars : FALLBACK_DATA.altars,
      ascensions: Array.isArray(b.ascensions) && b.ascensions.length ? b.ascensions : FALLBACK_DATA.ascensions,
      blessings: Array.isArray(b.blessings) && b.blessings.length ? b.blessings : FALLBACK_DATA.blessings,
      endlessRules: b.endlessRules || { hpPerFloor: 0.22, atkPerFloor: 0.16, goldPerFloor: 0.15 }
    };
  }


  function nextUid(st, pfx) { st.uidSeq = (st.uidSeq || 0) + 1; return (pfx || "u") + "_" + st.uidSeq; }
  function pushLog(st, msg, kind) { st.logs.push({ turn: st.turn, text: msg, kind: kind || "info" }); if (st.logs.length > 30) st.logs.shift(); }
  function pushFx(st, type, x, y, val, col) { st.fxEvents.push({ type: type, x: x, y: y, value: val, color: col || "#f5d799" }); if (st.fxEvents.length > 40) st.fxEvents.shift(); }
  function idx(map, x, y) { return y * map.w + x; }
  function inBounds(map, x, y) { return x >= 0 && y >= 0 && x < map.w && y < map.h; }
  function getEntityAt(st, x, y) { for (var i = 0; i < st.monsters.length; i++) if (st.monsters[i].hp > 0 && st.monsters[i].x === x && st.monsters[i].y === y) return st.monsters[i]; return null; }
  function getAllyAt(st, x, y) { for (var i = 0; i < st.allies.length; i++) if (st.allies[i].hp > 0 && st.allies[i].x === x && st.allies[i].y === y) return st.allies[i]; return null; }
  function getAscensionMods(data, level) {
    var lv = safeNum(level, 0, 0, 10);
    if (lv <= 0) return { hpMult: 1, atkMult: 1, goldMult: 1, name: "標準難度" };
    var found = (data.ascensions || []).filter(function (x) { return x.level === lv; })[0];
    return found || { hpMult: 1 + lv * 0.14, atkMult: 1 + lv * 0.1, goldMult: Math.max(0.7, 1 - lv * 0.02), name: "飛升 " + lv };
  }
  function getEndlessMultiplier(data, floor) { return floor <= 12 ? 1 : safeNum(Math.pow(1 + (data.endlessRules && data.endlessRules.hpPerFloor ? data.endlessRules.hpPerFloor : 0.22), floor - 12), 1, 1, 1e4); }


  function computePlayerStats(st) {
    var p = st.player, flat = {}, mult = {};
    ENGINE_MANIFEST.stats.forEach(function (k) { flat[k] = safeNum(p.baseStats[k], 0, -1e5, 1e6); mult[k] = 1; });
    flat.maxHp += (p.level - 1) * 12; flat.maxMp += (p.level - 1) * 4; flat.atk += (p.level - 1) * 2.5; flat.def += (p.level - 1) * 0.8; flat.spellPower += (p.level - 1) * 2;
    function addObj(o) { if (o) Object.keys(o).forEach(function (k) { if (flat[k] !== undefined) flat[k] += safeNum(o[k], 0, -1e4, 1e5); }); }
    ["weapon", "armor", "trinket"].forEach(function (sl) { var eq = p.equipment[sl]; if (eq) { addObj(eq.stats); if (Array.isArray(eq.affixes)) eq.affixes.forEach(function (af) { addObj(af.stats); }); } });
    p.relics.forEach(function (r) { addObj(r.stats); });
    p.permMods.concat(p.buffs).forEach(function (m) { if (flat[m.stat] !== undefined) { flat[m.stat] += safeNum(m.flat, 0, -1e4, 1e5); mult[m.stat] *= (1 + safeNum(m.pct, 0, -0.9, 5)); } });
    var out = {};
    ENGINE_MANIFEST.stats.forEach(function (sn) { out[sn] = safeNum(flat[sn] * mult[sn], 0, 0, 1e7); });
    out.maxHp = Math.max(20, Math.round(out.maxHp)); out.maxMp = Math.max(10, Math.round(out.maxMp)); out.atk = Math.max(1, Math.round(out.atk)); out.def = Math.max(0, Math.round(out.def)); out.spellPower = Math.max(1, Math.round(out.spellPower));
    if (out.critRate > 1) { out.critDmg += (out.critRate - 1) * 1.5; out.critRate = 1; }
    out.critRate = safeNum(out.critRate, 0.1, 0, 1); out.critDmg = safeNum(out.critDmg, 1.5, 1.1, 10); out.dodge = safeNum(out.dodge, 0.05, 0, 0.75); out.vision = Math.round(safeNum(out.vision, 6, 3, 12)); out.speed = Math.round(safeNum(out.speed, 100, 50, 260));
    p.stats = out;
    if (p.hp > out.maxHp) p.hp = out.maxHp;
    if (p.mp > out.maxMp) p.mp = out.maxMp;
    return out;
  }


  function rollGearItem(st, floor, forceRarity) {
    var base = st.rng.pick(st.data.items) || FALLBACK_DATA.items[0], scale = 1 + (floor - 1) * 0.14, stats = Object.assign({}, base.stats);
    ["atk", "def", "maxHp", "spellPower"].forEach(function (s) { if (stats[s]) stats[s] = Math.round(stats[s] * scale); });
    var rarity = forceRarity || base.rarity || "common";
    var item = { uid: nextUid(st, "eq"), kind: "equipment", id: base.id, name: base.name, slot: base.slot, rarity: rarity, sprite: base.sprite || "item_sword", stats: stats, price: Math.round(safeNum(base.price, 35, 10, 999) * (1 + floor * 0.12)), affixes: [] };
    var afxCount = rarity === "epic" ? 2 : (rarity === "rare" || st.rng.chance(0.45 + floor * 0.04) ? 1 : 0);
    for (var i = 0; i < afxCount; i++) {
      var afx = st.rng.pick(st.data.affixes || FALLBACK_DATA.affixes);
      if (afx && !item.affixes.some(function (x) { return x.id === afx.id; })) item.affixes.push({ id: afx.id, name: afx.name, stats: Object.assign({}, afx.stats), effects: afx.effects || [] });
    }
    if (item.affixes.length) item.name = item.affixes[0].name + "的" + item.name;
    return item;
  }


  function rollConsumable(st, kind) {
    var base = st.rng.pick(kind === "scroll" ? st.data.scrolls : st.data.potions) || FALLBACK_DATA.potions[0];
    return { uid: nextUid(st, kind === "scroll" ? "scr" : "pot"), kind: kind, id: base.id, name: base.name, sprite: base.sprite || (kind === "scroll" ? "item_scroll" : "item_potion_red"), desc: base.desc || "", price: safeNum(base.price, 25, 10, 500), effects: base.effects || [] };
  }


  function generateFloor(st, floorNum) {
    var w = 31, h = 23, tiles = new Array(w * h), explored = new Array(w * h), visible = new Array(w * h), rooms = [];
    for (var i = 0; i < w * h; i++) { tiles[i] = TILE.WALL; explored[i] = 0; visible[i] = 0; }
    for (var a = 0; a < 48 && rooms.length < 8; a++) {
      var rw = st.rng.int(4, 7), rh = st.rng.int(4, 6), rx = st.rng.int(1, w - rw - 2), ry = st.rng.int(1, h - rh - 2);
      if (!rooms.some(function (o) { return rx <= o.x + o.w + 1 && rx + rw + 1 >= o.x && ry <= o.y + o.h + 1 && ry + rh + 1 >= o.y; })) {
        rooms.push({ x: rx, y: ry, w: rw, h: rh, cx: Math.floor(rx + rw / 2), cy: Math.floor(ry + rh / 2) });
        for (var yy = ry; yy < ry + rh; yy++) for (var xx = rx; xx < rx + rw; xx++) tiles[yy * w + xx] = TILE.FLOOR;
      }
    }
    if (rooms.length < 2) {
      rooms = [{ x: 2, y: 2, w: 6, h: 5, cx: 5, cy: 4 }, { x: 20, y: 14, w: 6, h: 5, cx: 23, cy: 16 }];
      rooms.forEach(function (fr) { for (var fy = fr.y; fy < fr.y + fr.h; fy++) for (var fx = fr.x; fx < fr.x + fr.w; fx++) tiles[fy * w + fx] = TILE.FLOOR; });
    }
    for (var c = 1; c < rooms.length; c++) {
      var hx = rooms[c - 1].cx, hy = rooms[c - 1].cy, tx = rooms[c].cx, ty = rooms[c].cy;
      while (hx !== tx) { tiles[hy * w + hx] = TILE.FLOOR; hx += hx < tx ? 1 : -1; }
      while (hy !== ty) { tiles[hy * w + hx] = TILE.FLOOR; hy += hy < ty ? 1 : -1; }
      tiles[ty * w + tx] = TILE.FLOOR;
    }
    var startRoom = rooms[0], farRoom = rooms[rooms.length - 1], maxDist = -1;
    rooms.forEach(function (rm, ri) { if (ri > 0) { var dist = Math.abs(rm.cx - startRoom.cx) + Math.abs(rm.cy - startRoom.cy); if (dist > maxDist) { maxDist = dist; farRoom = rm; } } });
    tiles[farRoom.cy * w + farRoom.cx] = TILE.STAIRS;
    var biomes = st.data.biomes || FALLBACK_DATA.biomes;
    var biome = biomes.filter(function (b) { return Array.isArray(b.floors) && floorNum >= b.floors[0] && floorNum <= b.floors[1]; })[0] || biomes[(floorNum - 1) % biomes.length];
    st.floor = floorNum; st.biome = biome; st.map = { w: w, h: h, tiles: tiles, explored: explored, visible: visible, rooms: rooms, stairsPos: { x: farRoom.cx, y: farRoom.cy } };
    st.player.x = startRoom.cx; st.player.y = startRoom.cy;
    st.monsters = []; st.allies = []; st.groundItems = []; st.traps = {}; st.shopOffers = []; st.altarState = null; st.autoPath = []; st.corpses = [];


    var special = rooms.filter(function (rm, idxR) { return idxR > 0 && rm !== farRoom; });
    if (special[0]) tiles[special[0].cy * w + special[0].cx] = TILE.ANVIL;
    if (special[1]) tiles[special[1].cy * w + special[1].cx] = TILE.ALTAR;
    if (special[2]) { tiles[special[2].cy * w + special[2].cx] = TILE.SHOP; st.shopOffers = [{ item: rollConsumable(st, "potion"), sold: false }, { item: rollConsumable(st, "scroll"), sold: false }, { item: rollGearItem(st, floorNum, "rare"), sold: false }]; }
    if (special[3]) tiles[special[3].cy * w + special[3].cx] = TILE.CHEST;


    var asc = getAscensionMods(st.data, st.ascension), endMult = getEndlessMultiplier(st.data, floorNum);
    var mobPool = st.data.monsters.filter(function (m) { return !m.biome || m.biome === biome.id || floorNum > 12; });
    if (!mobPool.length) mobPool = st.data.monsters;
    for (var m = 0; m < Math.min(14, 5 + Math.floor(floorNum * 0.7)); m++) {
      var mRoom = rooms[st.rng.int(1, rooms.length - 1)], mx = st.rng.int(mRoom.x, mRoom.x + mRoom.w - 1), my = st.rng.int(mRoom.y, mRoom.y + mRoom.h - 1);
      if (tiles[my * w + mx] !== TILE.FLOOR || getEntityAt(st, mx, my)) continue;
      var tmpl = st.rng.pick(mobPool);
      var mHp = Math.round(safeNum(tmpl.hp, 30, 10, 1e6) * (1 + (floorNum - 1) * 0.22) * endMult * safeNum(asc.hpMult, 1, 0.5, 10));
      var mAtk = Math.round(safeNum(tmpl.atk, 8, 2, 1e5) * (1 + (floorNum - 1) * 0.16) * endMult * safeNum(asc.atkMult, 1, 0.5, 10));
      st.monsters.push({ uid: nextUid(st, "mob"), id: tmpl.id, name: tmpl.name, sprite: tmpl.sprite || "mob_rat", isBoss: false, x: mx, y: my, hp: mHp, maxHp: mHp, atk: mAtk, def: Math.round(safeNum(tmpl.def, 1, 0, 500) + floorNum * 0.5), speed: safeNum(tmpl.speed, 100, 60, 180), exp: Math.round(safeNum(tmpl.exp, 14, 5, 5000) * (1 + floorNum * 0.12)), gold: Math.round(safeNum(tmpl.gold, 8, 2, 5000) * safeNum(asc.goldMult, 1, 0.5, 3)), energy: 0, statuses: {}, effects: tmpl.effects || [] });
    }
    var isBossFloor = (st.data.isFallback && floorNum === 3) || (!st.data.isFallback && (floorNum === 6 || floorNum === 12 || (floorNum > 12 && floorNum % 6 === 0)));
    if (isBossFloor && st.data.bosses.length) {
      var bt = st.data.bosses.filter(function (b) { return b.floor === floorNum; })[0] || (floorNum >= 12 ? st.data.bosses.filter(function (b) { return b.isFinal; })[0] : st.data.bosses[0]) || st.data.bosses[0];
      var bHp = Math.round(safeNum(bt.hp, 180, 50, 1e6) * (floorNum > 12 ? endMult : 1) * safeNum(asc.hpMult, 1, 1, 10));
      var bAtk = Math.round(safeNum(bt.atk, 20, 5, 1e5) * (floorNum > 12 ? endMult : 1) * safeNum(asc.atkMult, 1, 1, 10));
      st.monsters.push({ uid: nextUid(st, "boss"), id: bt.id, name: bt.name, sprite: bt.sprite || "boss_warden", isBoss: true, isFinal: !!bt.isFinal, x: Math.max(farRoom.x, farRoom.cx - 1), y: farRoom.cy, hp: bHp, maxHp: bHp, atk: bAtk, def: Math.round(safeNum(bt.def, 6, 0, 500)), speed: safeNum(bt.speed, 100, 70, 160), exp: safeNum(bt.exp, 120, 30, 1e5), gold: safeNum(bt.gold, 100, 20, 1e5), energy: 0, statuses: {}, effects: bt.effects || [] });
      pushLog(st, "首領現身：" + bt.name + " 鎮守本層！", "boss");
    }
    for (var t = 0; t < 2 + Math.min(5, Math.floor(floorNum / 2)); t++) {
      var tr = rooms[st.rng.int(1, rooms.length - 1)], txp = st.rng.int(tr.x, tr.x + tr.w - 1), typ = st.rng.int(tr.y, tr.y + tr.h - 1);
      if (tiles[typ * w + txp] === TILE.FLOOR && !getEntityAt(st, txp, typ)) { tiles[typ * w + txp] = TILE.TRAP; st.traps[txp + "," + typ] = { triggered: false, revealed: false, dmg: Math.round((8 + floorNum * 3) * endMult) }; }
    }
    for (var l = 0; l < 3; l++) {
      var lr = rooms[st.rng.int(1, rooms.length - 1)], lx = st.rng.int(lr.x, lr.x + lr.w - 1), ly = st.rng.int(lr.y, lr.y + lr.h - 1);
      if (tiles[ly * w + lx] === TILE.FLOOR) { var rv = st.rng.next(); st.groundItems.push({ x: lx, y: ly, item: rv < 0.4 ? rollConsumable(st, "potion") : (rv < 0.7 ? rollConsumable(st, "scroll") : rollGearItem(st, floorNum)) }); }
    }
    computeFov(st); triggerPlayerEffects(st, "onEnterFloor", { floor: floorNum }); pushLog(st, "踏入第 " + floorNum + " 層｜" + biome.name, "floor");
  }


  var OCTANTS = [[1, 0, 0, 1], [0, 1, 1, 0], [0, -1, 1, 0], [-1, 0, 0, 1], [-1, 0, 0, -1], [0, -1, -1, 0], [0, 1, -1, 0], [1, 0, 0, -1]];
  function computeFov(st) {
    var map = st.map, vis = map.visible, exp = map.explored;
    for (var i = 0; i < vis.length; i++) vis[i] = 0;
    var px = st.player.x, py = st.player.y, rad = st.player.stats ? st.player.stats.vision : 6, r2 = rad * rad;
    vis[idx(map, px, py)] = 1; exp[idx(map, px, py)] = 1;
    function cast(row, startS, endS, oct) {
      if (startS < endS) return;
      var nextS = startS;
      for (var j = row; j <= rad; j++) {
        var blocked = false;
        for (var dx = -j, dy = -j; dx <= 0; dx++) {
          var lS = (dx - 0.5) / (dy + 0.5), rS = (dx + 0.5) / (dy - 0.5);
          if (startS < rS) continue;
          if (endS > lS) break;
          var mx = px + dx * oct[0] + dy * oct[1], my = py + dx * oct[2] + dy * oct[3];
          if (inBounds(map, mx, my)) {
            if (dx * dx + dy * dy <= r2) {
              var k = idx(map, mx, my); vis[k] = 1; exp[k] = 1;
              var trap = st.traps[mx + "," + my];
              if (trap && !trap.revealed && Math.abs(mx - px) <= 2 && Math.abs(my - py) <= 2 && st.rng.chance(0.35)) trap.revealed = true;
            }
            var opaque = map.tiles[idx(map, mx, my)] === TILE.WALL;
            if (blocked) { if (opaque) nextS = rS; else { blocked = false; startS = nextS; } }
            else if (opaque && j < rad) { blocked = true; cast(j + 1, startS, lS, oct); nextS = rS; }
          }
        }
        if (blocked) break;
      }
    }
    for (var o = 0; o < 8; o++) cast(1, 1.0, 0.0, OCTANTS[o]);
  }


  function hasVisibleEnemy(st) { return st.monsters.some(function (m) { return m.hp > 0 && st.map.visible[idx(st.map, m.x, m.y)]; }); }


  function findPath(st, tx, ty, allowUnexplored) {
    var map = st.map, sx = st.player.x, sy = st.player.y;
    if (!inBounds(map, tx, ty) || map.tiles[idx(map, tx, ty)] === TILE.WALL || (!allowUnexplored && !map.explored[idx(map, tx, ty)]) || (sx === tx && sy === ty)) return [];
    var startK = idx(map, sx, sy), goalK = idx(map, tx, ty), open = [startK], came = {}, g = {}, f = {}, closed = {}, dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    g[startK] = 0; f[startK] = Math.abs(tx - sx) + Math.abs(ty - sy);
    while (open.length) {
      var bi = 0; for (var i = 1; i < open.length; i++) if ((f[open[i]] || 1e9) < (f[open[bi]] || 1e9)) bi = i;
      var cur = open.splice(bi, 1)[0];
      if (cur === goalK) { var path = [], node = cur; while (node !== startK) { path.push({ x: node % map.w, y: Math.floor(node / map.w) }); node = came[node]; } return path.reverse(); }
      closed[cur] = 1;
      var cx = cur % map.w, cy = Math.floor(cur / map.w);
      for (var d = 0; d < 4; d++) {
        var nx = cx + dirs[d][0], ny = cy + dirs[d][1];
        if (!inBounds(map, nx, ny)) continue;
        var nk = idx(map, nx, ny);
        if (closed[nk] || map.tiles[nk] === TILE.WALL || (!allowUnexplored && !map.explored[nk])) continue;
        var trap = st.traps[nx + "," + ny], tentG = g[cur] + 1 + (trap && trap.revealed && !trap.triggered && nk !== goalK ? 12 : 0);
        if (g[nk] === undefined || tentG < g[nk]) { came[nk] = cur; g[nk] = tentG; f[nk] = tentG + Math.abs(tx - nx) + Math.abs(ty - ny); if (open.indexOf(nk) === -1) open.push(nk); }
      }
    }
    return [];
  }


  function applyDamageToMonster(st, mob, rawDmg, isCrit, dmgType) {
    if (!mob || mob.hp <= 0) return 0;
    var dmg = Math.round(safeNum(rawDmg - (dmgType === "arcane" || dmgType === "fire" ? mob.def * 0.35 : mob.def * 0.7), 1, 1, 999999999));
    mob.hp = Math.max(0, mob.hp - dmg);
    pushFx(st, isCrit ? "crit" : "hit", mob.x, mob.y, dmg, isCrit ? "#ffcf56" : "#ff6b57");
    if (mob.hp <= 0) handleMonsterDeath(st, mob);
    return dmg;
  }


  function handleMonsterDeath(st, mob) {
    st.kills += 1; st.score += mob.isBoss ? 350 : 25 * st.floor; st.player.gold += mob.gold; st.player.exp += mob.exp;
    st.corpses.push({ x: mob.x, y: mob.y }); if (st.corpses.length > 15) st.corpses.shift();
    pushFx(st, "death", mob.x, mob.y, mob.name, "#c94a38");
    pushLog(st, "擊敗 " + mob.name + "（+" + mob.exp + " 經驗，+" + mob.gold + " 金幣）", "kill");
    if (mob.isBoss) {
      if (mob.isFinal && !st.victoryReached) { st.victoryReached = true; st.score += 2000; pushLog(st, "已征服第 12 層終極首領！可踏入無盡深淵。", "boss"); }
      st.groundItems.push({ x: mob.x, y: mob.y, item: rollGearItem(st, st.floor + 1, "epic") });
    } else if (st.rng.chance(0.28)) {
      st.groundItems.push({ x: mob.x, y: mob.y, item: st.rng.chance(0.55) ? rollConsumable(st, st.rng.chance(0.55) ? "potion" : "scroll") : rollGearItem(st, st.floor) });
    }
    while (st.player.exp >= st.player.expToNext) {
      st.player.exp -= st.player.expToNext; st.player.level += 1; st.player.expToNext = Math.round(st.player.expToNext * 1.38 + 20);
      computePlayerStats(st); st.player.hp = Math.min(st.player.stats.maxHp, st.player.hp + 20); st.player.mp = Math.min(st.player.stats.maxMp, st.player.mp + 15);
      pushFx(st, "levelUp", st.player.x, st.player.y, "LV." + st.player.level, "#f6d365"); pushLog(st, "升級至 Lv." + st.player.level + "！", "level");
    }
    triggerPlayerEffects(st, "onKill", { target: mob });
  }


  function applyDamageToPlayer(st, rawDmg, sourceName) {
    var p = st.player;
    if (st.rng.chance(p.stats.dodge)) { pushFx(st, "dodge", p.x, p.y, "閃避", "#8ecae6"); return 0; }
    var dmg = Math.round(safeNum(rawDmg - p.stats.def * 0.65, 1, 1, 999999999));
    if (p.shield > 0) { var abs = Math.min(p.shield, dmg); p.shield -= abs; dmg -= abs; }
    if (dmg > 0) {
      p.hp = Math.max(0, p.hp - dmg); pushFx(st, "playerHit", p.x, p.y, dmg, "#e63946");
      triggerPlayerEffects(st, "onDamaged", { dmg: dmg, sourceName: sourceName });
      if (p.hp <= 0) { st.status = "gameover"; st.autoPath = []; pushLog(st, "你在第 " + st.floor + " 層倒下於 " + (sourceName || "黑暗") + " 之手。", "death"); }
    }
    return dmg;
  }


  function applyStatus(ent, name, turns, dpt, stacks) {
    if (!ent || ent.hp <= 0) return;
    var cur = ent.statuses[name];
    if (!cur) ent.statuses[name] = { turns: turns, dmg: dpt || 0, stacks: stacks || 1 };
    else { cur.turns = Math.max(cur.turns, turns); cur.stacks = Math.min(20, cur.stacks + (stacks || 1)); cur.dmg = Math.max(cur.dmg, dpt || 0); }
  }


  function executeEffect(st, entry, ctx) {
    if (!entry || !entry.effect) return;
    var p = st.player, pm = entry.params || {}, eff = entry.effect;
    if (eff === "custom") { executeCustomEffect(st, entry.key, pm, ctx); return; }
    if (eff === "dealDamage") {
      var base = safeNum(pm.amount, 0, 0, 1e6) + p.stats.atk * safeNum(pm.scaleAtk, 0, 0, 10) + p.stats.spellPower * safeNum(pm.scaleSpell, 0, 0, 10), rad = safeNum(pm.radius, 0, 0, 8);
      if (entry.target === "aoe" || rad > 0) {
        var cx = ctx && ctx.tx !== undefined ? ctx.tx : p.x, cy = ctx && ctx.ty !== undefined ? ctx.ty : p.y;
        st.monsters.forEach(function (m) { if (m.hp > 0 && Math.max(Math.abs(m.x - cx), Math.abs(m.y - cy)) <= Math.max(1, rad)) applyDamageToMonster(st, m, base, false, pm.dmgType || "physical"); });
      } else if (ctx && ctx.target) applyDamageToMonster(st, ctx.target, base, false, pm.dmgType || "physical");
    } else if (eff === "heal") {
      var amt = Math.round(safeNum(pm.amount, 0, 0, 1e6) + p.stats.maxHp * safeNum(pm.pctMaxHp, 0, 0, 1));
      if (amt > 0) { p.hp = Math.min(p.stats.maxHp, p.hp + amt); pushFx(st, "heal", p.x, p.y, "+" + amt, "#52b788"); }
    } else if (eff === "gainShield") {
      var sh = Math.round(safeNum(pm.amount, 0, 0, 1e6) + p.stats.maxHp * safeNum(pm.pctMaxHp, 0, 0, 1));
      p.shield = safeNum(p.shield + sh, sh, 0, p.stats.maxHp * 2); pushFx(st, "shield", p.x, p.y, "+" + sh, "#74c0fc");
    } else if (eff === "applyPoison" || eff === "applyBurn" || eff === "applyBleed") {
      var sk = eff === "applyPoison" ? "poison" : (eff === "applyBurn" ? "burn" : "bleed"), turns = safeNum(pm.turns, 3, 1, 20), dpt = safeNum(pm.dmgPerTurn, 4, 1, 1e5), stacks = safeNum(pm.stacks, 1, 1, 50);
      if (entry.target === "player") applyStatus(p, sk, turns, dpt, stacks);
      else if (entry.target === "aoe") st.monsters.forEach(function (mk) { if (mk.hp > 0 && Math.max(Math.abs(mk.x - p.x), Math.abs(mk.y - p.y)) <= safeNum(pm.radius, 2, 1, 6)) applyStatus(mk, sk, turns, dpt, stacks); });
      else if (ctx && ctx.target) applyStatus(ctx.target, sk, turns, dpt, stacks);
    } else if (eff === "applyFreeze") {
      var ft = safeNum(pm.turns, 2, 1, 10);
      if (entry.target === "aoe") st.monsters.forEach(function (mf) { if (mf.hp > 0 && Math.max(Math.abs(mf.x - p.x), Math.abs(mf.y - p.y)) <= 2) applyStatus(mf, "freeze", ft, 0, 1); });
      else if (ctx && ctx.target) applyStatus(ctx.target, "freeze", ft, 0, 1);
    } else if (eff === "applyStealth") {
      applyStatus(p, "stealth", safeNum(pm.turns, 3, 1, 10), 0, 1); pushFx(st, "status", p.x, p.y, "潛行", "#b197fc");
    } else if (eff === "teleport") {
      var spots = [];
      for (var ty = 1; ty < st.map.h - 1; ty++) for (var tx = 1; tx < st.map.w - 1; tx++) if (st.map.tiles[idx(st.map, tx, ty)] === TILE.FLOOR && !getEntityAt(st, tx, ty)) { var dist = Math.abs(tx - p.x) + Math.abs(ty - p.y); if (dist >= 2 && dist <= safeNum(pm.range, 8, 1, 12)) spots.push({ x: tx, y: ty }); }
      var sp = st.rng.pick(spots); if (sp) { p.x = sp.x; p.y = sp.y; computeFov(st); pushFx(st, "skill", p.x, p.y, "瞬移", "#9b5de5"); }
    } else if (eff === "summonAlly") {
      var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (var d = 0; d < dirs.length; d++) {
        var ax = p.x + dirs[d][0], ay = p.y + dirs[d][1];
        if (inBounds(st.map, ax, ay) && st.map.tiles[idx(st.map, ax, ay)] !== TILE.WALL && !getEntityAt(st, ax, ay) && !getAllyAt(st, ax, ay)) {
          var ahp = Math.round(safeNum(pm.hp, 45, 10, 1e6) + p.stats.spellPower * 1.2);
          st.allies.push({ uid: nextUid(st, "ally"), id: pm.allyId || "ally_skeleton", name: "骸骨僕從", sprite: "ally_skeleton", x: ax, y: ay, hp: ahp, maxHp: ahp, atk: Math.round(safeNum(pm.atk, 12, 2, 1e5) + p.stats.spellPower * 0.5), speed: 105, turnsLeft: safeNum(pm.turns, 12, 1, 30), energy: 0 });
          pushFx(st, "skill", ax, ay, "召喚", "#c77dff"); break;
        }
      }
    } else if (eff === "buffStat") {
      var dur = safeNum(pm.turns, 0, 0, 50), mod = { stat: pm.stat, flat: safeNum(pm.flat, 0, -1e4, 1e5), pct: safeNum(pm.pct, 0, -0.9, 10), turns: dur };
      if (dur === 0) p.permMods.push(mod); else p.buffs.push(mod); computePlayerStats(st);
    } else if (eff === "revealMap") {
      for (var r = 0; r < st.map.explored.length; r++) if (pm.fullFloor || st.map.tiles[r] !== TILE.WALL) st.map.explored[r] = 1;
      Object.keys(st.traps).forEach(function (tk) { st.traps[tk].revealed = true; }); pushLog(st, "迷霧散去，本層全貌已銘刻於心。", "info");
    } else if (eff === "grantGold") {
      p.gold = Math.max(0, p.gold + Math.round(safeNum(pm.amount, 0, -1e5, 1e6)));
    } else if (eff === "grantRelic") {
      var owned = {}; p.relics.forEach(function (rl) { owned[rl.id] = 1; });
      var chosen = st.rng.pick(st.data.relics.filter(function (rl) { return !owned[rl.id] && rl.rarity !== "starter"; }));
      if (chosen) { p.relics.push(chosen); computePlayerStats(st); pushLog(st, "獲得遺物：" + chosen.name, "relic"); }
    } else if (eff === "fuseAffix") { pushLog(st, "鐵砧共鳴，融合力量已蓄勢。", "info"); }
  }


  function executeCustomEffect(st, key, pm, ctx) {
    var p = st.player;
    if (key === "backstabCrit" && ctx && ctx.target) { applyDamageToMonster(st, ctx.target, p.stats.atk * safeNum(pm.mult, 1.8, 1, 5), true, "physical"); }
    else if (key === "chainArcane") {
      var vis = st.monsters.filter(function (m) { return m.hp > 0 && st.map.visible[idx(st.map, m.x, m.y)]; });
      vis.sort(function (a, b) { return (Math.abs(a.x - p.x) + Math.abs(a.y - p.y)) - (Math.abs(b.x - p.x) + Math.abs(b.y - p.y)); });
      var dmg = safeNum(pm.amount, 10, 0, 1e5) + p.stats.spellPower * safeNum(pm.scaleSpell, 1.35, 0.2, 5);
      for (var i = 0; i < Math.min(Math.round(safeNum(pm.bounces, 3, 1, 6)), vis.length); i++) { applyDamageToMonster(st, vis[i], dmg, false, "arcane"); dmg *= 0.85; }
    } else if (key === "corpseDetonate") {
      var rad = safeNum(pm.radius, 3, 1, 6), blast = safeNum(pm.amount, 18, 0, 1e5) + p.stats.spellPower * safeNum(pm.scaleSpell, 1.6, 0.2, 5) + st.corpses.length * 6;
      st.corpses = [];
      st.monsters.forEach(function (mob) { if (mob.hp > 0 && Math.max(Math.abs(mob.x - p.x), Math.abs(mob.y - p.y)) <= rad) applyDamageToMonster(st, mob, blast, true, "arcane"); });
      pushFx(st, "skill", p.x, p.y, "血契爆破", "#ff4d6d");
    } else if (key === "blinkStrike") {
      var target = (ctx && ctx.target) || st.monsters.filter(function (m) { return m.hp > 0 && st.map.visible[idx(st.map, m.x, m.y)] && Math.abs(m.x - p.x) + Math.abs(m.y - p.y) <= safeNum(pm.range, 5, 1, 8); })[0];
      if (target) {
        var adj = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        for (var j = 0; j < adj.length; j++) { var bx = target.x + adj[j][0], by = target.y + adj[j][1]; if (inBounds(st.map, bx, by) && st.map.tiles[idx(st.map, bx, by)] !== TILE.WALL && !getEntityAt(st, bx, by)) { p.x = bx; p.y = by; break; } }
        applyDamageToMonster(st, target, p.stats.atk * safeNum(pm.scaleAtk, 1.85, 1, 5) * p.stats.critDmg, true, "physical"); computeFov(st);
      }
    } else if (key === "lifeDrainAura") {
      var h = Math.round(safeNum(pm.heal, 6, 1, 500)); p.hp = Math.min(p.stats.maxHp, p.hp + h); pushFx(st, "heal", p.x, p.y, "+" + h, "#80ed99");
    }
  }


  function triggerPlayerEffects(st, trig, ctx) {
    var p = st.player, srcs = [];
    p.relics.forEach(function (r) { if (Array.isArray(r.effects)) srcs = srcs.concat(r.effects); });
    ["weapon", "armor", "trinket"].forEach(function (sl) { var eq = p.equipment[sl]; if (eq && Array.isArray(eq.affixes)) eq.affixes.forEach(function (af) { if (Array.isArray(af.effects)) srcs = srcs.concat(af.effects); }); });
    srcs.forEach(function (e) { if (e && e.trigger === trig) executeEffect(st, e, ctx); });
  }


  function tickEntityStatuses(st, ent, isPlayer) {
    Object.keys(ent.statuses).forEach(function (k) {
      var s = ent.statuses[k]; if (!s) return;
      if (k === "poison" || k === "burn" || k === "bleed") { var d = Math.max(1, Math.round(s.dmg * (1 + (s.stacks - 1) * 0.35))); if (isPlayer) applyDamageToPlayer(st, d, k); else applyDamageToMonster(st, ent, d, false, "arcane"); }
      s.turns -= 1; if (s.turns <= 0) delete ent.statuses[k];
    });
  }


  function advanceWorldTurn(st, actionCost) {
    if (st.status !== "playing") return;
    var p = st.player; st.turn += 1;
    for (var c = 0; c < p.skillCds.length; c++) if (p.skillCds[c] > 0) p.skillCds[c] -= 1;
    p.buffs = p.buffs.filter(function (b) { b.turns -= 1; return b.turns > 0; });
    computePlayerStats(st); tickEntityStatuses(st, p, true);
    if (st.status !== "playing") return;
    if (st.turn % 4 === 0) p.mp = Math.min(p.stats.maxMp, p.mp + 2);
    triggerPlayerEffects(st, "onTurnStart", {});
    var tu = Math.round(safeNum(actionCost, 100, 30, 200) * (100 / p.stats.speed));
    for (var a = st.allies.length - 1; a >= 0; a--) {
      var al = st.allies[a]; al.turnsLeft -= 1;
      if (al.hp <= 0 || al.turnsLeft <= 0) { st.allies.splice(a, 1); continue; }
      al.energy += Math.round(tu * (al.speed / 100));
      while (al.energy >= 100) {
        al.energy -= 100; var tgt = null, bd = 999;
        st.monsters.forEach(function (mb) { if (mb.hp > 0) { var md = Math.abs(mb.x - al.x) + Math.abs(mb.y - al.y); if (md < bd) { bd = md; tgt = mb; } } });
        if (tgt && bd === 1) applyDamageToMonster(st, tgt, al.atk, false, "physical");
        else if (tgt && bd <= 6) {
          var sx = al.x + (tgt.x > al.x ? 1 : (tgt.x < al.x ? -1 : 0)), sy = al.y + (tgt.y > al.y ? 1 : (tgt.y < al.y ? -1 : 0));
          if (sx !== al.x && st.map.tiles[idx(st.map, sx, al.y)] !== TILE.WALL && !getEntityAt(st, sx, al.y)) al.x = sx;
          else if (sy !== al.y && st.map.tiles[idx(st.map, al.x, sy)] !== TILE.WALL && !getEntityAt(st, al.x, sy)) al.y = sy;
        }
      }
    }
    for (var i = 0; i < st.monsters.length; i++) {
      var mob = st.monsters[i]; if (mob.hp <= 0) continue;
      tickEntityStatuses(st, mob, false); if (mob.hp <= 0 || mob.statuses.freeze) continue;
      mob.energy += Math.round(tu * (mob.speed / 100));
      while (mob.energy >= 100 && st.status === "playing") {
        mob.energy -= 100; var dP = Math.abs(mob.x - p.x) + Math.abs(mob.y - p.y);
        if (p.statuses.stealth && dP > 1) break;
        if (dP === 1) {
          applyDamageToPlayer(st, mob.atk, mob.name);
          if (Array.isArray(mob.effects)) mob.effects.forEach(function (me) { if (me.trigger === "onAttack") executeEffect(st, me, { target: p }); });
        } else if (dP <= 8 && (st.map.visible[idx(st.map, mob.x, mob.y)] || dP <= 5)) {
          var dx = mob.x < p.x ? 1 : (mob.x > p.x ? -1 : 0), dy = mob.y < p.y ? 1 : (mob.y > p.y ? -1 : 0);
          var tries = Math.abs(p.x - mob.x) >= Math.abs(p.y - mob.y) ? [[dx, 0], [0, dy]] : [[0, dy], [dx, 0]];
          for (var tm = 0; tm < tries.length; tm++) {
            var nx = mob.x + tries[tm][0], ny = mob.y + tries[tm][1];
            if ((nx === mob.x && ny === mob.y) || !inBounds(st.map, nx, ny)) continue;
            if (st.map.tiles[idx(st.map, nx, ny)] !== TILE.WALL && !getEntityAt(st, nx, ny) && !(nx === p.x && ny === p.y)) { mob.x = nx; mob.y = ny; break; }
          }
        }
      }
    }
    st.monsters = st.monsters.filter(function (m) { return m.hp > 0; });
    computeFov(st);
  }


  function createGameState(options) {
    var opts = options || {}, data = mergeDataParts(opts.acceptedParts), seedStr = opts.seed || ("TB-" + Math.floor(Math.random() * 900000 + 100000));
    var cls = data.classes.filter(function (c) { return c.id === opts.classId; })[0] || data.classes[0];
    var st = {
      seed: String(seedStr), rng: createRng(seedStr), data: data, status: "playing", victoryReached: false,
      floor: 1, ascension: safeNum(opts.ascension, 0, 0, 10), turn: 0, kills: 0, score: 0, uidSeq: 1, logs: [], fxEvents: [], autoPath: [], corpses: [],
      player: { classId: cls.id, className: cls.name, sprite: cls.sprite || "hero_warrior", x: 0, y: 0, level: 1, exp: 0, expToNext: 45, gold: 30, hp: cls.baseStats.maxHp, mp: cls.baseStats.maxMp, shield: 0, baseStats: Object.assign({}, cls.baseStats), stats: Object.assign({}, cls.baseStats), skills: cls.skills || [], skillCds: [0, 0], equipment: { weapon: null, armor: null, trinket: null }, inventory: [], relics: [], statuses: {}, buffs: [], permMods: [] }
    };
    var startRel = data.relics.filter(function (r) { return r.id === cls.startRelic; })[0];
    if (startRel) st.player.relics.push(startRel);
    if (opts.blessingId) {
      var bl = data.blessings.filter(function (x) { return x.id === opts.blessingId; })[0];
      if (bl) { if (bl.stats) Object.keys(bl.stats).forEach(function (bk) { st.player.permMods.push({ stat: bk, flat: bl.stats[bk], pct: 0, turns: 0 }); }); if (Array.isArray(bl.effects)) bl.effects.forEach(function (be) { executeEffect(st, be, {}); }); }
    }
    st.player.inventory.push(rollConsumable(st, "potion"), rollConsumable(st, "scroll"));
    computePlayerStats(st); st.player.hp = st.player.stats.maxHp; st.player.mp = st.player.stats.maxMp;
    generateFloor(st, 1);
    return st;
  }


  function moveOrAttack(st, dx, dy) {
    if (st.status !== "playing") return { ok: false };
    var p = st.player, nx = p.x + dx, ny = p.y + dy;
    if (!inBounds(st.map, nx, ny)) return { ok: false };
    var mob = getEntityAt(st, nx, ny);
    if (mob) {
      st.autoPath = [];
      var isSt = !!p.statuses.stealth, isCrit = isSt || st.rng.chance(p.stats.critRate);
      if (isSt) delete p.statuses.stealth;
      applyDamageToMonster(st, mob, p.stats.atk * (isCrit ? p.stats.critDmg : 1) * (isSt ? 1.35 : 1), isCrit, "physical");
      triggerPlayerEffects(st, "onAttack", { target: mob, isCrit: isCrit });
      advanceWorldTurn(st, 100);
      return { ok: true, action: "attack" };
    }
    var tile = st.map.tiles[idx(st.map, nx, ny)];
    if (tile === TILE.WALL) return { ok: false };
    p.x = nx; p.y = ny;
    for (var gi = st.groundItems.length - 1; gi >= 0; gi--) {
      if (st.groundItems[gi].x === nx && st.groundItems[gi].y === ny) {
        if (p.inventory.length < 20) { var pk = st.groundItems.splice(gi, 1)[0].item; p.inventory.push(pk); pushLog(st, "拾取：" + pk.name, "loot"); }
        else pushLog(st, "背囊已滿，無法拾取。", "warn");
      }
    }
    var trap = st.traps[nx + "," + ny];
    if (trap && !trap.triggered) { trap.triggered = true; trap.revealed = true; st.autoPath = []; pushLog(st, "觸發地刺陷阱！", "warn"); applyDamageToPlayer(st, trap.dmg, "陷阱"); }
    computeFov(st); advanceWorldTurn(st, 100);
    return { ok: true, action: "move", tile: tile };
  }


  function waitTurn(st) {
    if (st.status !== "playing") return { ok: false };
    st.autoPath = [];
    if (!hasVisibleEnemy(st)) { st.player.hp = Math.min(st.player.stats.maxHp, st.player.hp + Math.max(2, Math.round(st.player.stats.maxHp * 0.03))); st.player.mp = Math.min(st.player.stats.maxMp, st.player.mp + 3); }
    advanceWorldTurn(st, 100);
    return { ok: true };
  }


  function startAutoMove(st, tx, ty) {
    if (st.status !== "playing") return { ok: false };
    if (tx === st.player.x && ty === st.player.y) return waitTurn(st);
    if (Math.abs(tx - st.player.x) + Math.abs(ty - st.player.y) === 1) return moveOrAttack(st, tx - st.player.x, ty - st.player.y);
    st.autoPath = findPath(st, tx, ty, false);
    return { ok: st.autoPath.length > 0, steps: st.autoPath.length };
  }


  function stepAutoMove(st) {
    if (st.status !== "playing" || !st.autoPath.length) return { done: true, reason: "empty" };
    if (hasVisibleEnemy(st)) { st.autoPath = []; return { done: true, reason: "enemy" }; }
    if (st.player.hp < st.player.stats.maxHp * 0.25) { st.autoPath = []; return { done: true, reason: "lowHp" }; }
    var ns = st.autoPath.shift(), trap = st.traps[ns.x + "," + ns.y];
    if (trap && trap.revealed && !trap.triggered) { st.autoPath = []; return { done: true, reason: "trap" }; }
    var res = moveOrAttack(st, ns.x - st.player.x, ns.y - st.player.y);
    if (!res.ok) { st.autoPath = []; return { done: true, reason: "blocked" }; }
    return { done: st.autoPath.length === 0, reason: "step" };
  }


  function castSkill(st, skillIdx, targetX, targetY) {
    if (st.status !== "playing") return { ok: false, reason: "ended" };
    var p = st.player, sk = p.skills[skillIdx];
    if (!sk) return { ok: false, reason: "missing" };
    if (p.skillCds[skillIdx] > 0) return { ok: false, reason: "cooldown" };
    if (p.mp < sk.mpCost) return { ok: false, reason: "mp" };
    var target = (targetX !== undefined && targetY !== undefined) ? getEntityAt(st, targetX, targetY) : null;
    if (!target) {
      var vis = st.monsters.filter(function (m) { return m.hp > 0 && st.map.visible[idx(st.map, m.x, m.y)]; });
      vis.sort(function (a, b) { return (Math.abs(a.x - p.x) + Math.abs(a.y - p.y)) - (Math.abs(b.x - p.x) + Math.abs(b.y - p.y)); });
      target = vis[0] || null;
    }
    p.mp -= sk.mpCost; p.skillCds[skillIdx] = sk.cd; st.autoPath = [];
    pushLog(st, "施放技能：" + sk.name, "skill"); pushFx(st, "skill", p.x, p.y, sk.name, "#f4a261");
    sk.effects.forEach(function (e) { executeEffect(st, e, { target: target, tx: target ? target.x : p.x, ty: target ? target.y : p.y }); });
    triggerPlayerEffects(st, "onCastSkill", { skill: sk, target: target });
    advanceWorldTurn(st, 100);
    return { ok: true };
  }


  function equipItem(st, uid) {
    var p = st.player;
    for (var i = 0; i < p.inventory.length; i++) if (p.inventory[i].uid === uid && p.inventory[i].kind === "equipment") {
      var nextEq = p.inventory.splice(i, 1)[0], prev = p.equipment[nextEq.slot];
      p.equipment[nextEq.slot] = nextEq; if (prev) p.inventory.push(prev);
      computePlayerStats(st); pushLog(st, "裝備：" + nextEq.name, "loot"); return { ok: true };
    }
    return { ok: false };
  }


  function useInventoryItem(st, uid) {
    if (st.status !== "playing") return { ok: false };
    for (var i = 0; i < st.player.inventory.length; i++) if (st.player.inventory[i].uid === uid) {
      var it = st.player.inventory[i]; if (it.kind === "equipment") return equipItem(st, uid);
      st.player.inventory.splice(i, 1); pushLog(st, "使用：" + it.name, "item");
      it.effects.forEach(function (e) { executeEffect(st, e, {}); });
      triggerPlayerEffects(st, "onUseItem", { item: it }); advanceWorldTurn(st, 80); return { ok: true, item: it };
    }
    return { ok: false };
  }


  function fuseEquipment(st, targetSlot, donorUid) {
    var p = st.player, target = p.equipment[targetSlot], di = -1;
    if (!target) return { ok: false, reason: "no_target" };
    for (var i = 0; i < p.inventory.length; i++) if (p.inventory[i].uid === donorUid && p.inventory[i].kind === "equipment") { di = i; break; }
    if (di === -1) return { ok: false, reason: "no_donor" };
    var cost = 25 + st.floor * 5; if (p.gold < cost) return { ok: false, reason: "gold" };
    var donor = p.inventory.splice(di, 1)[0], added = 0; p.gold -= cost;
    donor.affixes.forEach(function (af) { if (target.affixes.length < 4 && !target.affixes.some(function (x) { return x.id === af.id; })) { target.affixes.push(af); added += 1; } });
    if (!added) { target.stats.atk = (target.stats.atk || 0) + 3; target.stats.def = (target.stats.def || 0) + 2; }
    computePlayerStats(st); pushFx(st, "fuse", p.x, p.y, "詞條融合", "#ffd166"); pushLog(st, "鐵砧融合成功：" + target.name + " 吸收了 " + donor.name + " 之力！", "relic");
    return { ok: true, cost: cost };
  }


  function interactTile(st) {
    if (st.status !== "playing") return { type: "none" };
    var p = st.player, tile = st.map.tiles[idx(st.map, p.x, p.y)];
    if (tile === TILE.STAIRS) {
      if (st.monsters.some(function (m) { return m.isBoss && m.hp > 0; })) { pushLog(st, "需先擊敗本層首領方可開啟階梯！", "warn"); return { type: "blocked_boss" }; }
      st.score += 120 * st.floor; generateFloor(st, st.floor + 1); return { type: "stairs", floor: st.floor };
    }
    if (tile === TILE.CHEST) {
      st.map.tiles[idx(st.map, p.x, p.y)] = TILE.FLOOR; var rew = rollGearItem(st, st.floor + 1, "rare"); p.gold += 25 + st.floor * 6;
      if (p.inventory.length < 20) p.inventory.push(rew); pushLog(st, "開啟寶箱！獲得 " + rew.name + " 與金幣。", "loot"); return { type: "chest", item: rew };
    }
    if (tile === TILE.ANVIL) return { type: "anvil", cost: 25 + st.floor * 5 };
    if (tile === TILE.SHOP) return { type: "shop", offers: st.shopOffers };
    if (tile === TILE.ALTAR) { if (!st.altarState) st.altarState = { altar: st.rng.pick(st.data.altars) || FALLBACK_DATA.altars[0], used: false }; return { type: "altar", altarState: st.altarState }; }
    return { type: "none" };
  }


  function buyShopItem(st, offerIdx) {
    var of = st.shopOffers[offerIdx];
    if (!of || of.sold || st.player.gold < of.item.price || st.player.inventory.length >= 20) return { ok: false };
    st.player.gold -= of.item.price; of.sold = true; st.player.inventory.push(of.item); pushLog(st, "向哥布林購入：" + of.item.name, "loot"); return { ok: true };
  }


  function pickAltarOption(st, optIdx) {
    if (!st.altarState || st.altarState.used) return { ok: false };
    var opt = st.altarState.altar.options[optIdx];
    if (!opt || (opt.hpCost && st.player.hp <= opt.hpCost)) return { ok: false, reason: "hp" };
    if (opt.hpCost) st.player.hp -= opt.hpCost;
    st.altarState.used = true; st.map.tiles[idx(st.map, st.player.x, st.player.y)] = TILE.FLOOR;
    opt.effects.forEach(function (e) { executeEffect(st, e, {}); }); triggerPlayerEffects(st, "onAltarPick", { option: opt }); return { ok: true };
  }


  function serializeRun(st) {
    return { seed: st.seed, floor: st.floor, ascension: st.ascension, turn: st.turn, kills: st.kills, score: st.score, victoryReached: st.victoryReached, player: { classId: st.player.classId, level: st.player.level, exp: st.player.exp, expToNext: st.player.expToNext, gold: st.player.gold, hp: st.player.hp, mp: st.player.mp, shield: st.player.shield, equipment: st.player.equipment, inventory: st.player.inventory.slice(0, 20), relicIds: st.player.relics.map(function (r) { return r.id; }), permMods: st.player.permMods } };
  }


  function deserializeRun(saved, acceptedParts) {
    if (!saved || !saved.player) return null;
    var st = createGameState({ seed: saved.seed, classId: saved.player.classId, ascension: saved.ascension || 0, acceptedParts: acceptedParts });
    st.turn = safeNum(saved.turn, 0, 0, 1e6); st.kills = safeNum(saved.kills, 0, 0, 1e6); st.score = safeNum(saved.score, 0, 0, 1e9); st.victoryReached = !!saved.victoryReached;
    st.player.level = safeNum(saved.player.level, 1, 1, 99); st.player.exp = safeNum(saved.player.exp, 0, 0, 1e7); st.player.expToNext = safeNum(saved.player.expToNext, 45, 20, 1e7); st.player.gold = safeNum(saved.player.gold, 0, 0, 1e7);
    st.player.equipment = saved.player.equipment || { weapon: null, armor: null, trinket: null }; st.player.inventory = Array.isArray(saved.player.inventory) ? saved.player.inventory : []; st.player.permMods = Array.isArray(saved.player.permMods) ? saved.player.permMods : [];
    if (Array.isArray(saved.player.relicIds)) st.player.relics = st.data.relics.filter(function (r) { return saved.player.relicIds.indexOf(r.id) !== -1; });
    computePlayerStats(st); st.player.hp = safeNum(saved.player.hp, st.player.stats.maxHp, 1, st.player.stats.maxHp); st.player.mp = safeNum(saved.player.mp, st.player.stats.maxMp, 0, st.player.stats.maxMp); st.player.shield = safeNum(saved.player.shield, 0, 0, st.player.stats.maxHp * 2);
    if (saved.floor && saved.floor > 1) generateFloor(st, saved.floor);
    return st;
  }


  function runHeadlessSim(options) {
    var opts = options || {}, runs = Math.min(200, Math.max(1, safeNum(opts.runs, 20, 1, 200))), maxTurns = safeNum(opts.maxTurns, 300, 40, 1200);
    var classIds = ["warrior", "rogue", "mage", "summoner"], totalFloor = 0, maxFloor = 1, totalTurns = 0, totalScore = 0, wins = 0, nanErrors = 0;
    for (var i = 0; i < runs; i++) {
      var st = createGameState({ seed: "SIM_" + (i + 1), classId: classIds[i % classIds.length], ascension: opts.ascension || 0, acceptedParts: opts.acceptedParts });
      for (var step = 0; step < maxTurns && st.status === "playing"; step++) {
        var p = st.player;
        if (!isFinite(p.hp) || !isFinite(p.stats.atk) || !isFinite(st.score)) nanErrors += 1;
        if (p.hp < p.stats.maxHp * 0.45) { var pot = p.inventory.filter(function (x) { return x.kind === "potion"; })[0]; if (pot) { useInventoryItem(st, pot.uid); continue; } }
        var eq = p.inventory.filter(function (x) { return x.kind === "equipment" && !p.equipment[x.slot]; })[0];
        if (eq) { equipItem(st, eq.uid); continue; }
        var adjMob = st.monsters.filter(function (mb) { return mb.hp > 0 && Math.abs(mb.x - p.x) + Math.abs(mb.y - p.y) === 1; })[0];
        if (adjMob) {
          if (p.skillCds[0] === 0 && p.mp >= p.skills[0].mpCost) castSkill(st, 0, adjMob.x, adjMob.y);
          else if (p.skillCds[1] === 0 && p.mp >= p.skills[1].mpCost) castSkill(st, 1, adjMob.x, adjMob.y);
          else moveOrAttack(st, adjMob.x - p.x, adjMob.y - p.y);
        } else if (st.map.tiles[idx(st.map, p.x, p.y)] === TILE.STAIRS) {
          if (interactTile(st).type === "blocked_boss") { var boss = st.monsters.filter(function (m) { return m.isBoss && m.hp > 0; })[0]; var bp = boss ? findPath(st, boss.x, boss.y, true) : []; if (bp.length) moveOrAttack(st, bp[0].x - p.x, bp[0].y - p.y); else waitTurn(st); }
        } else {
          var path = findPath(st, st.map.stairsPos.x, st.map.stairsPos.y, true);
          if (path.length) moveOrAttack(st, path[0].x - p.x, path[0].y - p.y); else waitTurn(st);
        }
      }
      totalFloor += st.floor; if (st.floor > maxFloor) maxFloor = st.floor; totalTurns += st.turn; totalScore += st.score; if (st.victoryReached) wins += 1;
    }
    return { runs: runs, wins: wins, avgFloor: Number((totalFloor / runs).toFixed(2)), maxFloor: maxFloor, avgTurns: Math.round(totalTurns / runs), avgScore: Math.round(totalScore / runs), nanErrors: nanErrors };
  }


  var API = { TILE: TILE, ENGINE_MANIFEST: ENGINE_MANIFEST, FALLBACK_DATA: FALLBACK_DATA, safeNum: safeNum, createRng: createRng, mergeDataParts: mergeDataParts, createGameState: createGameState, computePlayerStats: computePlayerStats, computeFov: computeFov, findPath: findPath, moveOrAttack: moveOrAttack, waitTurn: waitTurn, startAutoMove: startAutoMove, stepAutoMove: stepAutoMove, castSkill: castSkill, useInventoryItem: useInventoryItem, equipItem: equipItem, fuseEquipment: fuseEquipment, interactTile: interactTile, buyShopItem: buyShopItem, pickAltarOption: pickAltarOption, getEndlessMultiplier: getEndlessMultiplier, serializeRun: serializeRun, deserializeRun: deserializeRun, runHeadlessSim: runHeadlessSim };
  ROOT.ENGINE_MANIFEST = ENGINE_MANIFEST; ROOT.DUNGEON_ENGINE = API; ROOT.runHeadlessSim = runHeadlessSim;
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this));

(function (root) {
  "use strict";


  var STEP_MS = 50;
  var DT = STEP_MS / 1000;
  var MAX_BATTLE_SEC = 60;
  var FATIGUE_START_SEC = 15;
  var MAX_DAMAGE = 999999999;
  var MAX_GHOSTS = 60;
  var MAX_GHOST_BYTES = 280000;
  var DEBUFF_KEYS = ["poison", "burn", "cold", "blind"];
  var BUFF_KEYS = ["block", "regen", "heat", "vamp", "thorns", "luck", "empower"];
  var ALL_STATUS_KEYS = BUFF_KEYS.concat(DEBUFF_KEYS);


  var ENGINE_MANIFEST = {
    gameId: "backpack",
    schemaVersion: 1,
    triggers: [
      "onBattleStart",
      "onCooldown",
      "onHit",
      "onDamaged",
      "onHpBelowPct",
      "onStarItemTrigger",
      "onShopEnter",
      "onRoundWin"
    ],
    effects: {
      dealDamage: { amount: "number[0,1e6]", critBonus: "number[0,5]", ignoreBlock: "boolean" },
      gainBlock: { amount: "number[0,1e6]" },
      heal: { amount: "number[0,1e6]" },
      gainStamina: { amount: "number[0,10]" },
      applyBuff: { stat: "enum", stacks: "number[0,1000]" },
      applyDebuff: { stat: "enum", stacks: "number[0,1000]" },
      cleanseDebuff: { stat: "enum", stacks: "number[0,1000]" },
      stealBuff: { stat: "enum", stacks: "number[0,1000]" },
      speedUpStarred: { pct: "number[0,2]" },
      boostStarredDamage: { amount: "number[0,1000]" },
      reflectThorns: { amount: "number[0,1e6]" },
      grantGold: { amount: "number[0,1000]" },
      triggerStarredAgain: { chance: "number[0,1]", maxTriggers: "number[1,5]" },
      custom: { key: "enum" }
    },
    stats: [
      "maxHp", "staminaRegen", "block", "poison", "burn", "cold",
      "regen", "heat", "vamp", "thorns", "luck", "blind", "empower"
    ],
    quotas: { classes: 5, subclasses: 10, bags: 12, items: 90, recipes: 30, aiBuilds: 15 },
    customEffects: [
      "vampDrainConvert",
      "poisonDoubleOnThreshold",
      "phoenixRevive",
      "luckyCritCascade",
      "frostLockWeapon"
    ]
  };


  function safeNum(n, fallback, min, max) {
    if (root.RL_BRIDGE && typeof root.RL_BRIDGE.safeNum === "function") {
      return root.RL_BRIDGE.safeNum(n, fallback, min, max);
    }
    var v = Number(n);
    if (!Number.isFinite(v)) v = (fallback === undefined ? 0 : fallback);
    if (min !== undefined && v < min) v = min;
    if (max !== undefined && v > max) v = max;
    return v;
  }


  function createRng(seed) {
    var a = (Number(seed) >>> 0) || 123456789;
    return function next() {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }


  function pickOne(rng, list) {
    if (!list || !list.length) return null;
    return list[Math.floor(rng() * list.length)];
  }


  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }


  function rotatePoint(dx, dy, rot) {
    var r = ((rot % 4) + 4) % 4;
    if (r === 1) return [-dy, dx];
    if (r === 2) return [-dx, -dy];
    if (r === 3) return [dy, -dx];
    return [dx, dy];
  }


  function rotateShapeAndStars(cells, stars, rot) {
    var r = ((rot % 4) + 4) % 4;
    var rCells = [];
    var minX = Infinity;
    var minY = Infinity;
    var i, p;
    for (i = 0; i < cells.length; i++) {
      p = rotatePoint(cells[i][0], cells[i][1], r);
      rCells.push(p);
      if (p[0] < minX) minX = p[0];
      if (p[1] < minY) minY = p[1];
    }
    var normCells = [];
    var maxX = 0;
    var maxY = 0;
    for (i = 0; i < rCells.length; i++) {
      var nx = rCells[i][0] - minX;
      var ny = rCells[i][1] - minY;
      normCells.push([nx, ny]);
      if (nx > maxX) maxX = nx;
      if (ny > maxY) maxY = ny;
    }
    var normStars = [];
    var srcStars = stars || [];
    for (i = 0; i < srcStars.length; i++) {
      p = rotatePoint(srcStars[i][0], srcStars[i][1], r);
      normStars.push([p[0] - minX, p[1] - minY]);
    }
    return { cells: normCells, stars: normStars, w: maxX + 1, h: maxY + 1 };
  }


  function rotateCells(cells, rot) {
    return rotateShapeAndStars(cells, [], rot).cells;
  }


  function getFallbackData() {
    return {
      classes: [
        {
          id: "ranger",
          name: "遊俠",
          title: "林間獵手",
          baseHp: 55,
          baseGold: 12,
          starterBagId: "bag_leather",
          starterItems: ["bp01", "bp04"],
          passive: { trigger: "onBattleStart", target: "self", effect: "applyBuff", params: { stat: "luck", stacks: 2 } },
          subclasses: ["ranger_sniper", "ranger_venom"]
        },
        {
          id: "berserker",
          name: "狂戰士",
          title: "赤鐵猛將",
          baseHp: 65,
          baseGold: 12,
          starterBagId: "bag_armor",
          starterItems: ["bp02", "bp05"],
          passive: { trigger: "onBattleStart", target: "self", effect: "gainBlock", params: { amount: 8 } },
          subclasses: ["berserker_smith", "berserker_thorn"]
        }
      ],
      subclasses: [
        {
          id: "ranger_sniper", classId: "ranger", name: "暴擊神射手", relicItemId: "bp09",
          desc: "開戰獲得幸運與激怒，強化星位武器暴擊。"
        },
        {
          id: "ranger_venom", classId: "ranger", name: "劇毒陷阱師", relicItemId: "bp09",
          desc: "攻擊附帶劇毒疊層，高毒層可觸發翻倍。"
        },
        {
          id: "berserker_smith", classId: "berserker", name: "鍛造鐵匠", relicItemId: "bp09",
          desc: "開戰強化鄰近武器傷害並加速。"
        },
        {
          id: "berserker_thorn", classId: "berserker", name: "反傷重甲戰神", relicItemId: "bp09",
          desc: "疊加大量護甲與荊棘，反震敵人。"
        }
      ],
      bags: [
        { id: "bag_leather", name: "冒險皮革袋", cost: 4, rarity: "common", shape: [[0,0],[1,0],[0,1],[1,1]], bonus: { stat: "luck", stacks: 1 }, desc: "標準 2×2 皮革袋，袋內裝備開戰 +1 幸運。" },
        { id: "bag_stamina", name: "青藤耐力袋", cost: 5, rarity: "common", shape: [[0,0],[1,0]], bonus: { staminaRegen: 0.25 }, desc: "1×2 輕巧袋，每秒額外回復 0.25 耐力。" },
        { id: "bag_haste", name: "疾風腰囊", cost: 6, rarity: "uncommon", shape: [[0,0],[0,1],[1,1]], bonus: { speedPct: 0.12 }, desc: "L 型疾風袋，袋內裝備冷卻加速 12%。" },
        { id: "bag_armor", name: "鐵鉚護甲袋", cost: 6, rarity: "uncommon", shape: [[0,0],[1,0],[0,1],[1,1]], bonus: { block: 6 }, desc: "2×2 加固袋，開戰獲得 6 點護甲。" }
      ],
      items: [
        {
          id: "bp01", name: "橡木短劍", category: "weapon", rarity: "common", cost: 4, tier: 1,
          shape: [[0,0],[0,1]], stars: [[1,0],[1,1]], cooldown: 1.8, staminaCost: 0.8,
          effects: [{ trigger: "onCooldown", target: "enemy", effect: "dealDamage", params: { amount: 5 } }]
        },
        {
          id: "bp02", name: "碎石戰斧", category: "weapon", rarity: "common", cost: 5, tier: 1,
          shape: [[0,0],[1,0],[0,1]], stars: [[1,1]], cooldown: 2.3, staminaCost: 1.2,
          effects: [{ trigger: "onCooldown", target: "enemy", effect: "dealDamage", params: { amount: 8 } }]
        },
        {
          id: "bp03", name: "粗鍛磨刀石", category: "gem", rarity: "common", cost: 4, tier: 1,
          shape: [[0,0]], stars: [[0,-1],[0,1],[-1,0],[1,0]], cooldown: 0, staminaCost: 0,
          effects: [{ trigger: "onBattleStart", target: "starred", effect: "boostStarredDamage", params: { amount: 2 } }]
        },
        {
          id: "bp04", name: "熟成香蕉", category: "food", rarity: "common", cost: 3, tier: 1,
          shape: [[0,0],[1,0]], stars: [[0,-1],[1,-1]], cooldown: 3.0, staminaCost: 0,
          effects: [
            { trigger: "onCooldown", target: "self", effect: "gainStamina", params: { amount: 1.2 } },
            { trigger: "onCooldown", target: "self", effect: "heal", params: { amount: 3 } }
          ]
        },
        {
          id: "bp05", name: "旅人皮甲", category: "armor", rarity: "common", cost: 5, tier: 1,
          shape: [[0,0],[1,0],[0,1],[1,1]], stars: [[2,0],[2,1]], cooldown: 0, staminaCost: 0,
          effects: [{ trigger: "onBattleStart", target: "self", effect: "gainBlock", params: { amount: 14 } }]
        },
        {
          id: "bp06", name: "荊棘圓盾", category: "armor", rarity: "uncommon", cost: 5, tier: 1,
          shape: [[0,0],[0,1]], stars: [[1,0],[1,1]], cooldown: 2.8, staminaCost: 0,
          effects: [
            { trigger: "onCooldown", target: "self", effect: "gainBlock", params: { amount: 6 } },
            { trigger: "onBattleStart", target: "self", effect: "applyBuff", params: { stat: "thorns", stacks: 3 } }
          ]
        },
        {
          id: "bp07", name: "林地紅莓", category: "food", rarity: "common", cost: 3, tier: 1,
          shape: [[0,0]], stars: [[0,-1],[1,0]], cooldown: 2.6, staminaCost: 0,
          effects: [{ trigger: "onCooldown", target: "self", effect: "applyBuff", params: { stat: "regen", stacks: 1 } }]
        },
        {
          id: "bp08", name: "基礎治療藥水", category: "potion", rarity: "uncommon", cost: 5, tier: 1,
          shape: [[0,0],[0,1]], stars: [[0,-1]], cooldown: 0, staminaCost: 0,
          effects: [
            { trigger: "onHpBelowPct", condition: { hpPct: 0.6 }, target: "self", effect: "heal", params: { amount: 16 }, cap: 1 },
            { trigger: "onHpBelowPct", condition: { hpPct: 0.6 }, target: "self", effect: "cleanseDebuff", params: { stat: "poison", stacks: 3 }, cap: 1 }
          ]
        },
        {
          id: "bp09", name: "冒險者星盤", category: "relic", rarity: "rare", cost: 7, tier: 1,
          shape: [[0,0],[1,0]], stars: [[0,-1],[1,-1],[0,1],[1,1]], cooldown: 0, staminaCost: 0,
          effects: [
            { trigger: "onBattleStart", target: "starred", effect: "speedUpStarred", params: { pct: 0.15 } },
            { trigger: "onBattleStart", target: "self", effect: "applyBuff", params: { stat: "luck", stacks: 2 } }
          ]
        },
        {
          id: "bp69", name: "精鋼長刃", category: "weapon", rarity: "epic", cost: 9, tier: 2,
          shape: [[0,0],[0,1]], stars: [[1,0],[1,1],[-1,0]], cooldown: 1.6, staminaCost: 0.8,
          effects: [
            { trigger: "onCooldown", target: "enemy", effect: "dealDamage", params: { amount: 11 } },
            { trigger: "onHit", target: "self", effect: "applyBuff", params: { stat: "empower", stacks: 1 } }
          ]
        },
        {
          id: "bp70", name: "荊棘重鎧", category: "armor", rarity: "epic", cost: 11, tier: 2,
          shape: [[0,0],[1,0],[0,1],[1,1]], stars: [[2,0],[2,1],[-1,0]], cooldown: 2.5, staminaCost: 0,
          effects: [
            { trigger: "onBattleStart", target: "self", effect: "gainBlock", params: { amount: 26 } },
            { trigger: "onBattleStart", target: "self", effect: "applyBuff", params: { stat: "thorns", stacks: 6 } },
            { trigger: "onCooldown", target: "self", effect: "gainBlock", params: { amount: 7 } }
          ]
        },
        {
          id: "bp71", name: "紅莓秘釀靈藥", category: "potion", rarity: "epic", cost: 9, tier: 2,
          shape: [[0,0],[0,1]], stars: [[0,-1],[1,0]], cooldown: 3.2, staminaCost: 0,
          effects: [
            { trigger: "onCooldown", target: "self", effect: "heal", params: { amount: 8 } },
            { trigger: "onCooldown", target: "self", effect: "applyBuff", params: { stat: "regen", stacks: 2 } },
            { trigger: "onHpBelowPct", condition: { hpPct: 0.5 }, target: "self", effect: "heal", params: { amount: 22 }, cap: 1 }
          ]
        }
      ],
      recipes: [
        { id: "rc01", name: "鋼刃淬火", inputs: ["bp01", "bp03"], output: "bp69", tier: 2 },
        { id: "rc02", name: "棘甲鑄造", inputs: ["bp05", "bp06"], output: "bp70", tier: 2 },
        { id: "rc03", name: "秘釀濃縮", inputs: ["bp07", "bp08"], output: "bp71", tier: 2 }
      ],
      aiBuilds: [
        { id: "ai_fb_1", name: "新手旅人", minRound: 1, maxRound: 4, classId: "ranger", maxHp: 52, items: [
          { itemId: "bp01", x: 1, y: 1, rot: 0 }, { itemId: "bp04", x: 2, y: 1, rot: 0 }
        ] },
        { id: "ai_fb_2", name: "鐵盾守衛", minRound: 4, maxRound: 9, classId: "berserker", maxHp: 78, items: [
          { itemId: "bp02", x: 1, y: 1, rot: 0 }, { itemId: "bp05", x: 3, y: 1, rot: 0 }, { itemId: "bp06", x: 2, y: 2, rot: 0 }
        ] },
        { id: "ai_fb_3", name: "精鋼劍豪", minRound: 9, maxRound: 14, classId: "ranger", maxHp: 112, items: [
          { itemId: "bp69", x: 1, y: 1, rot: 0 }, { itemId: "bp09", x: 2, y: 1, rot: 0 }, { itemId: "bp04", x: 2, y: 2, rot: 0 }, { itemId: "bp71", x: 4, y: 1, rot: 0 }
        ] },
        { id: "ai_fb_4", name: "荊棘冠軍", minRound: 14, maxRound: 99, classId: "berserker", maxHp: 148, items: [
          { itemId: "bp69", x: 1, y: 1, rot: 0 }, { itemId: "bp70", x: 2, y: 1, rot: 0 }, { itemId: "bp71", x: 4, y: 1, rot: 0 }, { itemId: "bp09", x: 1, y: 3, rot: 0 }
        ] }
      ],
      metaUnlocks: []
    };
  }




  var MAX_UNDO = 15;


  function getFallbackV2Ext() {
    return {
      schemaVersion: 1,
      bagTileMap: {
        bag_leather: "bag_cell_leather",
        bag_stamina: "bag_cell_stamina",
        bag_haste: "bag_cell_haste",
        bag_armor: "bag_cell_armor",
        bag_venom: "bag_cell_potion",
        bag_vamp: "bag_cell_flame",
        bag_crit: "bag_cell_haste",
        bag_double: "bag_cell_haste",
        bag_merchant: "bag_cell_leather",
        bag_herb: "bag_cell_potion",
        bag_flame: "bag_cell_flame",
        bag_vital: "bag_cell_stamina"
      },
      spriteOverrides: {},
      subclassBadges: {},
      gemEffects: {
        bp38: { id: "bp38", name: "粗鍛磨刀石", color: "#b0b8c1", shortLabel: "銳刃", weaponDesc: "傷害 +3、暴擊率 +6%", armorDesc: "護甲 +6、荊棘 +2", weapon: { damageBonus: 3, critChance: 0.06 }, armor: { startBlock: 6, startThorns: 2 } },
        bp39: { id: "bp39", name: "熾焰紅寶石", color: "#e05246", shortLabel: "熾焰", weaponDesc: "攻擊 +2、灼燒 +2", armorDesc: "護甲 +8、再生 +2", weapon: { damageBonus: 2, burnOnHit: 2 }, armor: { startBlock: 8, startRegen: 2 } }
      },
      skillBadges: [
        { id: "sb01", name: "雙刃共振", tier: "early", classHint: "all", iconKey: "ic_sword", accent: "#5e9e68", desc: "所有武器冷卻加速 +14%", modifiers: { weaponHastePct: 0.14 } },
        { id: "sb03", name: "鐵壁反震", tier: "early", classHint: "all", iconKey: "ic_shield", accent: "#c27a3d", desc: "開戰獲得 18 護甲與 4 層荊棘", modifiers: { startBlock: 18, startThorns: 4 } },
        { id: "sb08", name: "黃金行商", tier: "early", classHint: "all", iconKey: "ic_gem", accent: "#d6a438", desc: "每回合進商店額外 +3 金幣", modifiers: { shopBonusGold: 3, freeFirstReroll: 1 } }
      ],
      namedOpponents: [],
      rarityOddsByRound: [
        { round: 1, common: 75, uncommon: 23, rare: 2, epic: 0, legendary: 0 },
        { round: 5, common: 44, uncommon: 33, rare: 18, epic: 5, legendary: 0 },
        { round: 10, common: 21, uncommon: 25, rare: 27, epic: 19, legendary: 8 },
        { round: 15, common: 13, uncommon: 18, rare: 24, epic: 27, legendary: 18 }
      ]
    };
  }


  function buildDatabase(raw) {
    var v2 = raw.v2Ext || getFallbackV2Ext();
    var db = {
      classes: raw.classes || [],
      subclasses: raw.subclasses || [],
      bags: raw.bags || [],
      items: raw.items || [],
      recipes: raw.recipes || [],
      aiBuilds: raw.aiBuilds || [],
      metaUnlocks: raw.metaUnlocks || [],
      gemEffects: v2.gemEffects || {},
      skillBadges: v2.skillBadges || [],
      namedOpponents: v2.namedOpponents || [],
      rarityOddsByRound: v2.rarityOddsByRound || [],
      bagTileMap: v2.bagTileMap || {},
      spriteOverrides: v2.spriteOverrides || {},
      subclassBadges: v2.subclassBadges || {},
      classById: Object.create(null),
      subclassById: Object.create(null),
      bagById: Object.create(null),
      itemById: Object.create(null),
      aiBuildById: Object.create(null),
      skillBadgeById: Object.create(null),
      namedOpponentById: Object.create(null),
      recipeByPair: Object.create(null),
      isFallback: Boolean(raw.isFallback)
    };
    var i;
    for (i = 0; i < db.classes.length; i++) db.classById[db.classes[i].id] = db.classes[i];
    for (i = 0; i < db.subclasses.length; i++) db.subclassById[db.subclasses[i].id] = db.subclasses[i];
    for (i = 0; i < db.bags.length; i++) db.bagById[db.bags[i].id] = db.bags[i];
    for (i = 0; i < db.items.length; i++) db.itemById[db.items[i].id] = db.items[i];
    for (i = 0; i < db.aiBuilds.length; i++) db.aiBuildById[db.aiBuilds[i].id] = db.aiBuilds[i];
    for (i = 0; i < db.skillBadges.length; i++) db.skillBadgeById[db.skillBadges[i].id] = db.skillBadges[i];
    for (i = 0; i < db.namedOpponents.length; i++) db.namedOpponentById[db.namedOpponents[i].id] = db.namedOpponents[i];
    for (i = 0; i < db.recipes.length; i++) {
      var rc = db.recipes[i];
      if (rc.inputs && rc.inputs.length === 2) {
        var k1 = rc.inputs[0] + "|" + rc.inputs[1];
        var k2 = rc.inputs[1] + "|" + rc.inputs[0];
        db.recipeByPair[k1] = rc;
        db.recipeByPair[k2] = rc;
      }
    }
    return db;
  }


  function mergeDataParts(accepted) {
    if (!accepted || !accepted.classes || !accepted.items_a || !accepted.items_b || !accepted.items_c || !accepted.items_d || !accepted.meta) {
      var fb = getFallbackData();
      fb.isFallback = true;
      fb.v2Ext = (accepted && accepted.v2_ext) ? accepted.v2_ext : getFallbackV2Ext();
      return buildDatabase(fb);
    }
    var items = []
      .concat(accepted.items_a.items || [])
      .concat(accepted.items_b.items || [])
      .concat(accepted.items_c.items || [])
      .concat(accepted.items_d.items || []);
    return buildDatabase({
      classes: accepted.classes.classes || [],
      subclasses: accepted.classes.subclasses || [],
      bags: accepted.classes.bags || [],
      items: items,
      recipes: accepted.meta.recipes || [],
      aiBuilds: accepted.meta.aiBuilds || [],
      metaUnlocks: accepted.meta.metaUnlocks || [],
      v2Ext: accepted.v2_ext || getFallbackV2Ext(),
      isFallback: false
    });
  }


  function createEmptyGrid(cols, rows, fillVal) {
    var g = [];
    for (var y = 0; y < rows; y++) {
      var row = [];
      for (var x = 0; x < cols; x++) row.push(fillVal);
      g.push(row);
    }
    return g;
  }


  function getMaxSocketsForItem(itemDef) {
    if (!itemDef) return 0;
    var cat = itemDef.category || "";
    if (cat !== "weapon" && cat !== "staff" && cat !== "armor" && cat !== "relic") return 0;
    var rar = itemDef.rarity || "common";
    if (rar === "rare" || rar === "epic" || rar === "legendary") return 2;
    return 1;
  }


  function isWeaponSocketCategory(cat) {
    return cat === "weapon" || cat === "staff";
  }


  function ensureItemSockets(it) {
    if (!it) return [];
    if (!Array.isArray(it.sockets)) it.sockets = [];
    return it.sockets;
  }


  function buildBoardOccupancy(board, db) {
    var cols = board.cols;
    var rows = board.rows;
    var unlocked = createEmptyGrid(cols, rows, false);
    var bagAt = createEmptyGrid(cols, rows, null);
    var itemAt = createEmptyGrid(cols, rows, null);
    var i, c, b, bagDef, it, itemDef, shape;


    for (i = 0; i < board.bags.length; i++) {
      b = board.bags[i];
      bagDef = db.bagById[b.bagId];
      if (!bagDef) continue;
      shape = rotateShapeAndStars(bagDef.shape, [], b.rot || 0);
      for (c = 0; c < shape.cells.length; c++) {
        var bx = b.x + shape.cells[c][0];
        var by = b.y + shape.cells[c][1];
        if (bx >= 0 && bx < cols && by >= 0 && by < rows) {
          unlocked[by][bx] = true;
          bagAt[by][bx] = b;
        }
      }
    }
    for (i = 0; i < board.items.length; i++) {
      it = board.items[i];
      ensureItemSockets(it);
      itemDef = db.itemById[it.itemId];
      if (!itemDef) continue;
      shape = rotateShapeAndStars(itemDef.shape, itemDef.stars, it.rot || 0);
      for (c = 0; c < shape.cells.length; c++) {
        var ix = it.x + shape.cells[c][0];
        var iy = it.y + shape.cells[c][1];
        if (ix >= 0 && ix < cols && iy >= 0 && iy < rows) {
          itemAt[iy][ix] = it;
        }
      }
    }
    return { unlocked: unlocked, bagAt: bagAt, itemAt: itemAt };
  }


  function canPlaceBag(board, db, bagId, x, y, rot, ignoreUid) {
    var bagDef = db.bagById[bagId];
    if (!bagDef) return false;
    var shape = rotateShapeAndStars(bagDef.shape, [], rot || 0);
    var occ = buildBoardOccupancy(board, db);
    var touchesExisting = board.bags.length === 0;
    for (var i = 0; i < shape.cells.length; i++) {
      var gx = x + shape.cells[i][0];
      var gy = y + shape.cells[i][1];
      if (gx < 0 || gx >= board.cols || gy < 0 || gy >= board.rows) return false;
      var existing = occ.bagAt[gy][gx];
      if (existing && existing.uid !== ignoreUid) return false;
      var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (var d = 0; d < 4; d++) {
        var nx = gx + dirs[d][0];
        var ny = gy + dirs[d][1];
        if (nx >= 0 && nx < board.cols && ny >= 0 && ny < board.rows) {
          var nb = occ.bagAt[ny][nx];
          if (nb && nb.uid !== ignoreUid) touchesExisting = true;
        }
      }
    }
    return touchesExisting;
  }


  function canPlaceItem(board, db, itemId, x, y, rot, ignoreUid) {
    var itemDef = db.itemById[itemId];
    if (!itemDef) return false;
    var shape = rotateShapeAndStars(itemDef.shape, itemDef.stars, rot || 0);
    var occ = buildBoardOccupancy(board, db);
    for (var i = 0; i < shape.cells.length; i++) {
      var gx = x + shape.cells[i][0];
      var gy = y + shape.cells[i][1];
      if (gx < 0 || gx >= board.cols || gy < 0 || gy >= board.rows) return false;
      if (!occ.unlocked[gy][gx]) return false;
      var existing = occ.itemAt[gy][gx];
      if (existing && existing.uid !== ignoreUid) return false;
    }
    return true;
  }


  function nextUid(run, prefix) {
    run.uidSeq = (run.uidSeq || 0) + 1;
    return (prefix || "u") + run.uidSeq;
  }


  function placeBag(run, db, bagId, x, y, rot, existingUid) {
    if (!canPlaceBag(run.board, db, bagId, x, y, rot, existingUid)) return null;
    if (existingUid) {
      for (var i = 0; i < run.board.bags.length; i++) {
        if (run.board.bags[i].uid === existingUid) {
          run.board.bags[i].x = x;
          run.board.bags[i].y = y;
          run.board.bags[i].rot = ((rot || 0) % 4 + 4) % 4;
          return run.board.bags[i];
        }
      }
    }
    var inst = { uid: existingUid || nextUid(run, "bg"), bagId: bagId, x: x, y: y, rot: ((rot || 0) % 4 + 4) % 4 };
    run.board.bags.push(inst);
    return inst;
  }


  function placeItem(run, db, itemId, x, y, rot, existingUid, sockets) {
    if (!canPlaceItem(run.board, db, itemId, x, y, rot, existingUid)) return null;
    var normRot = ((rot || 0) % 4 + 4) % 4;
    if (existingUid) {
      for (var i = 0; i < run.board.items.length; i++) {
        if (run.board.items[i].uid === existingUid) {
          run.board.items[i].x = x;
          run.board.items[i].y = y;
          run.board.items[i].rot = normRot;
          ensureItemSockets(run.board.items[i]);
          return run.board.items[i];
        }
      }
    }
    var inst = {
      uid: existingUid || nextUid(run, "it"),
      itemId: itemId,
      x: x,
      y: y,
      rot: normRot,
      sockets: Array.isArray(sockets) ? sockets.slice() : []
    };
    run.board.items.push(inst);
    return inst;
  }


  function removeItemFromBoard(run, uid) {
    for (var i = 0; i < run.board.items.length; i++) {
      if (run.board.items[i].uid === uid) {
        return run.board.items.splice(i, 1)[0];
      }
    }
    return null;
  }


  function autoPlaceItem(run, db, itemId, uid, sockets) {
    for (var r = 0; r < 4; r++) {
      for (var y = 0; y < run.board.rows; y++) {
        for (var x = 0; x < run.board.cols; x++) {
          if (canPlaceItem(run.board, db, itemId, x, y, r, uid)) {
            return placeItem(run, db, itemId, x, y, r, uid, sockets);
          }
        }
      }
    }
    return null;
  }


  function autoPlaceBag(run, db, bagId) {
    for (var r = 0; r < 4; r++) {
      for (var y = 0; y < run.board.rows; y++) {
        for (var x = 0; x < run.board.cols; x++) {
          if (canPlaceBag(run.board, db, bagId, x, y, r)) {
            return placeBag(run, db, bagId, x, y, r);
          }
        }
      }
    }
    return null;
  }


  function findItemInRun(run, uid) {
    var i;
    for (i = 0; i < run.board.items.length; i++) {
      if (run.board.items[i].uid === uid) return { loc: "board", index: i, item: run.board.items[i] };
    }
    for (i = 0; i < run.board.storage.length; i++) {
      if (run.board.storage[i].uid === uid && run.board.storage[i].kind === "item") {
        return { loc: "storage", index: i, item: run.board.storage[i] };
      }
    }
    return null;
  }


  function socketGem(run, db, gemUid, targetItemUid) {
    if (!run || !db || !gemUid || !targetItemUid || gemUid === targetItemUid) {
      return { ok: false, reason: "無效的鑲嵌目標" };
    }
    var gemRef = findItemInRun(run, gemUid);
    var targetRef = findItemInRun(run, targetItemUid);
    if (!gemRef || !targetRef) return { ok: false, reason: "找不到寶石或裝備" };
    var gemDef = db.itemById[gemRef.item.itemId];
    var targetDef = db.itemById[targetRef.item.itemId];
    if (!gemDef || gemDef.category !== "gem") return { ok: false, reason: "該物品不是寶石" };
    if (!targetDef) return { ok: false, reason: "無效的目標裝備" };
    var maxS = getMaxSocketsForItem(targetDef);
    if (maxS <= 0) return { ok: false, reason: "此類物品無法鑲嵌寶石" };
    ensureItemSockets(targetRef.item);
    if (targetRef.item.sockets.length >= maxS) return { ok: false, reason: "寶石槽已滿" };


    if (gemRef.loc === "board") {
      removeItemFromBoard(run, gemUid);
    } else {
      run.board.storage.splice(gemRef.index, 1);
    }
    targetRef.item.sockets.push(gemRef.item.itemId);
    return {
      ok: true,
      gemId: gemRef.item.itemId,
      targetUid: targetRef.item.uid,
      sockets: targetRef.item.sockets.slice()
    };
  }


  function unsocketGem(run, db, targetItemUid, socketIndex) {
    if (!run || !db || !targetItemUid) return { ok: false, reason: "無效目標" };
    var targetRef = findItemInRun(run, targetItemUid);
    if (!targetRef) return { ok: false, reason: "找不到裝備" };
    ensureItemSockets(targetRef.item);
    if (targetRef.item.sockets.length === 0) return { ok: false, reason: "沒有已鑲嵌寶石" };
    var idx = (typeof socketIndex === "number" && socketIndex >= 0 && socketIndex < targetRef.item.sockets.length) ? socketIndex : (targetRef.item.sockets.length - 1);
    var gemId = targetRef.item.sockets.splice(idx, 1)[0];
    var placed = autoPlaceItem(run, db, gemId);
    var newUid = placed ? placed.uid : nextUid(run, "st");
    if (!placed) {
      run.board.storage.push({ uid: newUid, kind: "item", itemId: gemId, sockets: [] });
    }
    return {
      ok: true,
      gemId: gemId,
      placedOnBoard: Boolean(placed),
      uid: newUid,
      sockets: targetRef.item.sockets.slice()
    };
  }


  function pushUndoSnapshot(run) {
    if (!run) return 0;
    if (!Array.isArray(run.undoStack)) run.undoStack = [];
    var snap = deepClone({
      board: run.board,
      gold: run.gold,
      shop: run.shop,
      uidSeq: run.uidSeq
    });
    run.undoStack.push(snap);
    while (run.undoStack.length > MAX_UNDO) run.undoStack.shift();
    return run.undoStack.length;
  }


  function undoLastAction(run) {
    if (!run || !Array.isArray(run.undoStack) || run.undoStack.length === 0) {
      return { ok: false, remaining: 0 };
    }
    var snap = run.undoStack.pop();
    run.board = snap.board;
    run.gold = snap.gold;
    run.shop = snap.shop;
    run.uidSeq = snap.uidSeq;
    return { ok: true, remaining: run.undoStack.length };
  }


  function stashAllItems(run) {
    if (!run || !run.board) return 0;
    var count = run.board.items.length;
    while (run.board.items.length > 0) {
      var it = run.board.items.pop();
      run.board.storage.push({
        uid: it.uid,
        kind: "item",
        itemId: it.itemId,
        sockets: Array.isArray(it.sockets) ? it.sockets.slice() : []
      });
    }
    return count;
  }


  function getStaminaStats(run, db) {
    if (!run || !db || !run.board) return { drainPerSec: 0, regenPerSec: 1 };
    var occ = buildBoardOccupancy(run.board, db);
    var regen = 1.0;
    var i;
    for (i = 0; i < run.board.bags.length; i++) {
      var bDef = db.bagById[run.board.bags[i].bagId];
      if (bDef && bDef.bonus && bDef.bonus.staminaRegen) {
        regen += safeNum(bDef.bonus.staminaRegen, 0, 0, 5);
      }
    }
    var drain = 0;
    for (i = 0; i < run.board.items.length; i++) {
      var it = run.board.items[i];
      var def = db.itemById[it.itemId];
      if (!def || def.cooldown <= 0) continue;
      var speedBonus = 0;
      var cells = rotateCells(def.shape, it.rot || 0);
      var seenBags = Object.create(null);
      for (var c = 0; c < cells.length; c++) {
        var gx = it.x + cells[c][0];
        var gy = it.y + cells[c][1];
        if (gx >= 0 && gx < run.board.cols && gy >= 0 && gy < run.board.rows) {
          var bg = occ.bagAt[gy][gx];
          if (bg && !seenBags[bg.uid]) {
            seenBags[bg.uid] = true;
            var bagD = db.bagById[bg.bagId];
            if (bagD && bagD.bonus && bagD.bonus.speedPct) speedBonus += safeNum(bagD.bonus.speedPct, 0, 0, 1);
          }
        }
      }
      var effCd = def.cooldown / Math.max(0.4, 1 + speedBonus);
      if (def.staminaCost > 0) drain += def.staminaCost / effCd;
      if (def.effects) {
        for (var e = 0; e < def.effects.length; e++) {
          if (def.effects[e].effect === "gainStamina" && def.effects[e].trigger === "onCooldown") {
            regen += safeNum(def.effects[e].params && def.effects[e].params.amount, 0, 0, 5) / effCd;
          }
        }
      }
    }
    return {
      drainPerSec: Math.round(drain * 100) / 100,
      regenPerSec: Math.round(regen * 100) / 100
    };
  }


  function clearUndoStack(run) {
    if (run) run.undoStack = [];
  }


  function computeStarLinks(board, db) {
    var occ = buildBoardOccupancy(board, db);
    var starMap = Object.create(null);
    var links = [];
    var totalLit = 0;
    for (var i = 0; i < board.items.length; i++) {
      var it = board.items[i];
      var def = db.itemById[it.itemId];
      if (!def) continue;
      var shape = rotateShapeAndStars(def.shape, def.stars, it.rot || 0);
      var matchedUids = [];
      var seen = Object.create(null);
      var starCells = [];
      for (var s = 0; s < shape.stars.length; s++) {
        var sx = it.x + shape.stars[s][0];
        var sy = it.y + shape.stars[s][1];
        var lit = false;
        if (sx >= 0 && sx < board.cols && sy >= 0 && sy < board.rows) {
          var target = occ.itemAt[sy][sx];
          if (target && target.uid !== it.uid) {
            var targetDef = db.itemById[target.itemId];
            var filterOk = !def.starFilter || !targetDef || def.starFilter.indexOf(targetDef.category) >= 0;
            if (filterOk) {
              lit = true;
              totalLit += 1;
              if (!seen[target.uid]) {
                seen[target.uid] = true;
                matchedUids.push(target.uid);
                links.push({ fromUid: it.uid, toUid: target.uid, sx: sx, sy: sy });
              }
            }
          }
        }
        starCells.push({ x: sx, y: sy, lit: lit });
      }
      starMap[it.uid] = { targets: matchedUids, cells: starCells };
    }
    return { starMap: starMap, links: links, totalLit: totalLit };
  }


  function areItemsAdjacent(board, db, itA, itB) {
    var defA = db.itemById[itA.itemId];
    var defB = db.itemById[itB.itemId];
    if (!defA || !defB) return false;
    var cellsA = rotateCells(defA.shape, itA.rot || 0);
    var cellsB = rotateCells(defB.shape, itB.rot || 0);
    for (var i = 0; i < cellsA.length; i++) {
      var ax = itA.x + cellsA[i][0];
      var ay = itA.y + cellsA[i][1];
      for (var j = 0; j < cellsB.length; j++) {
        var bx = itB.x + cellsB[j][0];
        var by = itB.y + cellsB[j][1];
        if (Math.abs(ax - bx) + Math.abs(ay - by) === 1) return true;
      }
    }
    return false;
  }


  function findFusionLinks(board, db) {
    var links = [];
    var used = Object.create(null);
    var items = board.items;
    for (var i = 0; i < items.length; i++) {
      if (used[items[i].uid]) continue;
      for (var j = i + 1; j < items.length; j++) {
        if (used[items[j].uid]) continue;
        var key = items[i].itemId + "|" + items[j].itemId;
        var rc = db.recipeByPair[key];
        if (rc && db.itemById[rc.output] && areItemsAdjacent(board, db, items[i], items[j])) {
          used[items[i].uid] = true;
          used[items[j].uid] = true;
          links.push({
            recipeId: rc.id,
            recipeName: rc.name,
            tier: rc.tier || 2,
            uidA: items[i].uid,
            uidB: items[j].uid,
            outputId: rc.output
          });
          break;
        }
      }
    }
    return links;
  }


  function findCraftHints(run, db, itemId, sourceUid) {
    var hints = [];
    if (!run || !db || !itemId) return hints;
    var sourceBoardItem = null;
    var i, j;
    if (sourceUid) {
      for (i = 0; i < run.board.items.length; i++) {
        if (run.board.items[i].uid === sourceUid) {
          sourceBoardItem = run.board.items[i];
          break;
        }
      }
    }
    for (i = 0; i < db.recipes.length; i++) {
      var rc = db.recipes[i];
      if (!rc.inputs || rc.inputs.length !== 2) continue;
      var partnerId = null;
      if (rc.inputs[0] === itemId) partnerId = rc.inputs[1];
      else if (rc.inputs[1] === itemId) partnerId = rc.inputs[0];
      if (!partnerId) continue;
      var outDef = db.itemById[rc.output];
      var partDef = db.itemById[partnerId];
      if (!outDef || !partDef) continue;


      for (j = 0; j < run.board.items.length; j++) {
        var bi = run.board.items[j];
        if (bi.itemId !== partnerId) continue;
        if (sourceUid && bi.uid === sourceUid) continue;
        var adj = sourceBoardItem ? areItemsAdjacent(run.board, db, sourceBoardItem, bi) : false;
        hints.push({
          recipeId: rc.id,
          recipeName: rc.name,
          outputId: rc.output,
          outputName: outDef.name,
          partnerId: partnerId,
          partnerName: partDef.name,
          location: "board",
          partnerUid: bi.uid,
          partnerX: bi.x,
          partnerY: bi.y,
          isAdjacent: adj,
          readyToFuse: adj
        });
      }
      for (j = 0; j < run.board.storage.length; j++) {
        var si = run.board.storage[j];
        if (si.kind !== "item" || si.itemId !== partnerId) continue;
        if (sourceUid && si.uid === sourceUid) continue;
        hints.push({
          recipeId: rc.id,
          recipeName: rc.name,
          outputId: rc.output,
          outputName: outDef.name,
          partnerId: partnerId,
          partnerName: partDef.name,
          location: "storage",
          partnerUid: si.uid,
          partnerX: -1,
          partnerY: -1,
          isAdjacent: false,
          readyToFuse: false
        });
      }
      if (run.shop && Array.isArray(run.shop.offers)) {
        for (j = 0; j < run.shop.offers.length; j++) {
          var of = run.shop.offers[j];
          if (of.bought || of.kind !== "item" || of.itemId !== partnerId) continue;
          hints.push({
            recipeId: rc.id,
            recipeName: rc.name,
            outputId: rc.output,
            outputName: outDef.name,
            partnerId: partnerId,
            partnerName: partDef.name,
            location: "shop",
            partnerUid: of.uid,
            partnerX: -1,
            partnerY: -1,
            isAdjacent: false,
            readyToFuse: false
          });
        }
      }
    }
    return hints;
  }


  function applyPostBattleFusions(run, db) {
    var links = findFusionLinks(run.board, db);
    var fused = [];
    for (var i = 0; i < links.length; i++) {
      var lk = links[i];
      var itA = removeItemFromBoard(run, lk.uidA);
      var itB = removeItemFromBoard(run, lk.uidB);
      if (!itA || !itB) continue;
      var rescuedGems = [].concat(itA.sockets || []).concat(itB.sockets || []);
      var outDef = db.itemById[lk.outputId];
      var outMaxSockets = getMaxSocketsForItem(outDef);
      var carrySockets = rescuedGems.slice(0, outMaxSockets);
      var overflowGems = rescuedGems.slice(outMaxSockets);


      var placed = placeItem(run, db, lk.outputId, itA.x, itA.y, itA.rot, null, carrySockets) || autoPlaceItem(run, db, lk.outputId, null, carrySockets);
      if (!placed) {
        run.board.storage.push({ uid: nextUid(run, "st"), kind: "item", itemId: lk.outputId, sockets: carrySockets });
      }
      for (var g = 0; g < overflowGems.length; g++) {
        var gp = autoPlaceItem(run, db, overflowGems[g]);
        if (!gp) run.board.storage.push({ uid: nextUid(run, "st"), kind: "item", itemId: overflowGems[g], sockets: [] });
      }
      fused.push({
        recipeId: lk.recipeId,
        recipeName: lk.recipeName,
        outputId: lk.outputId,
        outputName: outDef ? outDef.name : lk.outputId,
        tier: lk.tier,
        x: placed ? placed.x : itA.x,
        y: placed ? placed.y : itA.y,
        placedOnBoard: Boolean(placed)
      });
    }
    return fused;
  }


  function getRarityOddsForRound(round, db) {
    var r = Math.max(1, Math.round(safeNum(round, 1, 1, 99)));
    if (db && Array.isArray(db.rarityOddsByRound) && db.rarityOddsByRound.length > 0) {
      var best = db.rarityOddsByRound[0];
      for (var i = 0; i < db.rarityOddsByRound.length; i++) {
        if (db.rarityOddsByRound[i].round <= r) best = db.rarityOddsByRound[i];
      }
      return {
        round: r,
        common: best.common || 0,
        uncommon: best.uncommon || 0,
        rare: best.rare || 0,
        epic: best.epic || 0,
        legendary: best.legendary || 0
      };
    }
    if (r <= 3) return { round: r, common: 70, uncommon: 25, rare: 5, epic: 0, legendary: 0 };
    if (r <= 7) return { round: r, common: 45, uncommon: 35, rare: 16, epic: 4, legendary: 0 };
    if (r <= 12) return { round: r, common: 25, uncommon: 35, rare: 26, epic: 12, legendary: 2 };
    return { round: r, common: 15, uncommon: 28, rare: 30, epic: 20, legendary: 7 };
  }


  function getRarityWeights(round, db) {
    return getRarityOddsForRound(round, db);
  }


  function weightedPickItem(db, rng, round, classId) {
    var weights = getRarityWeights(round, db);
    var pool = [];
    var total = 0;
    for (var i = 0; i < db.items.length; i++) {
      var it = db.items[i];
      if ((it.tier || 1) >= 2 && !it.shoppable) continue;
      if (it.classOnly && it.classOnly !== classId) continue;
      var w = weights[it.rarity || "common"] || 0;
      if (w <= 0) continue;
      if (it.classAffinity === classId) w *= 1.6;
      pool.push({ item: it, w: w });
      total += w;
    }
    if (!pool.length) return db.items[0] || null;
    var roll = rng() * total;
    var acc = 0;
    for (var j = 0; j < pool.length; j++) {
      acc += pool[j].w;
      if (roll <= acc) return pool[j].item;
    }
    return pool[pool.length - 1].item;
  }


  function rollShop(run, db, rng) {
    var kept = [];
    var i;
    for (i = 0; i < run.shop.offers.length; i++) {
      if (run.shop.offers[i].locked && !run.shop.offers[i].bought) {
        kept.push(run.shop.offers[i]);
      }
    }
    var discountBonus = 0;
    for (i = 0; i < run.board.bags.length; i++) {
      var bDef = db.bagById[run.board.bags[i].bagId];
      if (bDef && bDef.bonus && bDef.bonus.shopDiscount) discountBonus += bDef.bonus.shopDiscount;
    }
    var targetCount = 5;
    var hasBagOffer = false;
    for (i = 0; i < kept.length; i++) {
      if (kept[i].kind === "bag") hasBagOffer = true;
    }
    var hasAffinityOrCraft = false;
    for (i = 0; i < kept.length; i++) {
      if (kept[i].kind === "item") {
        var kd = db.itemById[kept[i].itemId];
        if (kd && kd.classAffinity === run.classId) hasAffinityOrCraft = true;
      }
    }
    while (kept.length < targetCount) {
      if (!hasBagOffer && db.bags.length > 0 && rng() < 0.45) {
        var bag = pickOne(rng, db.bags);
        var bPrice = Math.max(1, Math.round(safeNum(bag.cost, 4, 1, 30) * (1 - Math.min(0.4, discountBonus))));
        kept.push({
          uid: nextUid(run, "of"), kind: "bag", bagId: bag.id,
          cost: bPrice, origCost: bag.cost, discounted: bPrice < bag.cost, locked: false, bought: false
        });
        hasBagOffer = true;
      } else {
        var it = null;
        if (!hasAffinityOrCraft && kept.length === targetCount - 1) {
          var ownedIds = Object.create(null);
          var oi;
          for (oi = 0; oi < run.board.items.length; oi++) ownedIds[run.board.items[oi].itemId] = true;
          for (oi = 0; oi < run.board.storage.length; oi++) {
            if (run.board.storage[oi].kind === "item") ownedIds[run.board.storage[oi].itemId] = true;
          }
          var craftCands = [];
          for (oi = 0; oi < db.recipes.length; oi++) {
            var rcp = db.recipes[oi];
            if (!rcp.inputs || rcp.inputs.length !== 2) continue;
            if (ownedIds[rcp.inputs[0]] && !ownedIds[rcp.inputs[1]] && db.itemById[rcp.inputs[1]]) craftCands.push(db.itemById[rcp.inputs[1]]);
            if (ownedIds[rcp.inputs[1]] && !ownedIds[rcp.inputs[0]] && db.itemById[rcp.inputs[0]]) craftCands.push(db.itemById[rcp.inputs[0]]);
          }
          if (craftCands.length > 0 && rng() < 0.65) {
            it = pickOne(rng, craftCands);
          } else {
            var affCands = [];
            for (oi = 0; oi < db.items.length; oi++) {
              var candIt = db.items[oi];
              if ((candIt.tier || 1) >= 2 && !candIt.shoppable) continue;
              if (candIt.classAffinity === run.classId) affCands.push(candIt);
            }
            if (affCands.length > 0) it = pickOne(rng, affCands);
          }
          hasAffinityOrCraft = true;
        }
        if (!it) it = weightedPickItem(db, rng, run.round, run.classId);
        if (!it) break;
        var isSale = rng() < 0.16;
        var rawCost = safeNum(it.cost, 4, 1, 40);
        var finalCost = Math.max(1, Math.round(rawCost * (isSale ? 0.5 : 1) * (1 - Math.min(0.4, discountBonus))));
        kept.push({
          uid: nextUid(run, "of"), kind: "item", itemId: it.id,
          cost: finalCost, origCost: rawCost, discounted: isSale || finalCost < rawCost, locked: false, bought: false
        });
      }
    }
    run.shop.offers = kept;
    return run.shop.offers;
  }


  function getSkillBadgeMods(badgeIds, db) {
    var agg = {
      weaponHastePct: 0, weaponLuckChance: 0,
      startEnemyPoison: 0, damagePerEnemyPoison: 0, damagePerEnemyPoisonCap: 0,
      startBlock: 0, startThorns: 0, bonusBlockOnArmorTrigger: 0,
      potionHastePct: 0, potionHealBonus: 0, potionRegenBonus: 0,
      startEnemyBurn: 0, burnDamageMult: 1,
      startEnemyChill: 0, chillSlowBonus: 0,
      startVamp: 0, lowHpHastePct: 0,
      shopBonusGold: 0, freeFirstReroll: 0,
      hastePerSocketedGem: 0, blockPerSocketedGem: 0,
      foodHastePct: 0, foodStaminaBonus: 0, foodHealBonus: 0,
      critChanceBonus: 0, critMultOverride: 0,
      petRelicHastePct: 0, startLuck: 0, maxHpBonus: 0,
      hpPerFusion: 0, blockPerFusion: 0,
      damagePerLitStar: 0, blockPerLitStar: 0,
      fatigueDamageMult: 1, fatigueOwnDamageBonus: 0
    };
    if (!Array.isArray(badgeIds) || !db || !db.skillBadgeById) return agg;
    for (var i = 0; i < badgeIds.length; i++) {
      var b = db.skillBadgeById[badgeIds[i]];
      if (!b || !b.modifiers) continue;
      var m = b.modifiers;
      if (m.weaponHastePct) agg.weaponHastePct += m.weaponHastePct;
      if (m.weaponLuckChance) agg.weaponLuckChance += m.weaponLuckChance;
      if (m.startEnemyPoison) agg.startEnemyPoison += m.startEnemyPoison;
      if (m.damagePerEnemyPoison) agg.damagePerEnemyPoison += m.damagePerEnemyPoison;
      if (m.damagePerEnemyPoisonCap) agg.damagePerEnemyPoisonCap = Math.max(agg.damagePerEnemyPoisonCap, m.damagePerEnemyPoisonCap);
      if (m.startBlock) agg.startBlock += m.startBlock;
      if (m.startThorns) agg.startThorns += m.startThorns;
      if (m.bonusBlockOnArmorTrigger) agg.bonusBlockOnArmorTrigger += m.bonusBlockOnArmorTrigger;
      if (m.potionHastePct) agg.potionHastePct += m.potionHastePct;
      if (m.potionHealBonus) agg.potionHealBonus += m.potionHealBonus;
      if (m.potionRegenBonus) agg.potionRegenBonus += m.potionRegenBonus;
      if (m.startEnemyBurn) agg.startEnemyBurn += m.startEnemyBurn;
      if (m.burnDamageMult) agg.burnDamageMult *= m.burnDamageMult;
      if (m.startEnemyChill) agg.startEnemyChill += m.startEnemyChill;
      if (m.chillSlowBonus) agg.chillSlowBonus += m.chillSlowBonus;
      if (m.startVamp) agg.startVamp += m.startVamp;
      if (m.lowHpHastePct) agg.lowHpHastePct += m.lowHpHastePct;
      if (m.shopBonusGold) agg.shopBonusGold += m.shopBonusGold;
      if (m.freeFirstReroll) agg.freeFirstReroll = 1;
      if (m.hastePerSocketedGem) agg.hastePerSocketedGem += m.hastePerSocketedGem;
      if (m.blockPerSocketedGem) agg.blockPerSocketedGem += m.blockPerSocketedGem;
      if (m.foodHastePct) agg.foodHastePct += m.foodHastePct;
      if (m.foodStaminaBonus) agg.foodStaminaBonus += m.foodStaminaBonus;
      if (m.foodHealBonus) agg.foodHealBonus += m.foodHealBonus;
      if (m.critChanceBonus) agg.critChanceBonus += m.critChanceBonus;
      if (m.critMultOverride) agg.critMultOverride = Math.max(agg.critMultOverride, m.critMultOverride);
      if (m.petRelicHastePct) agg.petRelicHastePct += m.petRelicHastePct;
      if (m.startLuck) agg.startLuck += m.startLuck;
      if (m.maxHpBonus) agg.maxHpBonus += m.maxHpBonus;
      if (m.hpPerFusion) agg.hpPerFusion += m.hpPerFusion;
      if (m.blockPerFusion) agg.blockPerFusion += m.blockPerFusion;
      if (m.damagePerLitStar) agg.damagePerLitStar += m.damagePerLitStar;
      if (m.blockPerLitStar) agg.blockPerLitStar += m.blockPerLitStar;
      if (m.fatigueDamageMult) agg.fatigueDamageMult *= m.fatigueDamageMult;
      if (m.fatigueOwnDamageBonus) agg.fatigueOwnDamageBonus += m.fatigueOwnDamageBonus;
    }
    return agg;
  }


  function rerollShop(run, db, rng) {
    var bMods = getSkillBadgeMods(run.skillBadges, db);
    var isFree = bMods.freeFirstReroll > 0 && !run.shop.freeRerollUsed;
    var cost = isFree ? 0 : safeNum(run.shop.rerollCost, 2, 0, 20);
    if (run.gold < cost) return false;
    run.gold -= cost;
    if (isFree) {
      run.shop.freeRerollUsed = true;
    } else {
      run.shop.rerollsUsed = (run.shop.rerollsUsed || 0) + 1;
      if (run.shop.rerollsUsed >= 3) run.shop.rerollCost = Math.min(5, cost + 1);
    }
    rollShop(run, db, rng);
    return true;
  }


  function buyOffer(run, db, offerUid) {
    for (var i = 0; i < run.shop.offers.length; i++) {
      var of = run.shop.offers[i];
      if (of.uid !== offerUid || of.bought) continue;
      if (run.gold < of.cost) return { ok: false, reason: "金幣不足" };
      run.gold -= of.cost;
      of.bought = true;
      of.locked = false;
      if (of.kind === "bag") {
        var placedBag = autoPlaceBag(run, db, of.bagId);
        if (!placedBag) run.board.storage.push({ uid: nextUid(run, "st"), kind: "bag", bagId: of.bagId });
        return { ok: true, kind: "bag", placed: Boolean(placedBag), id: of.bagId, uid: placedBag ? placedBag.uid : null };
      }
      var placedItem = autoPlaceItem(run, db, of.itemId);
      var stUid = nextUid(run, "st");
      if (!placedItem) run.board.storage.push({ uid: stUid, kind: "item", itemId: of.itemId, sockets: [] });
      return { ok: true, kind: "item", placed: Boolean(placedItem), id: of.itemId, uid: placedItem ? placedItem.uid : stUid };
    }
    return { ok: false, reason: "商品無效" };
  }


  function sellItem(run, db, uid, fromStorage) {
    var def = null;
    var soldInst = null;
    if (fromStorage) {
      for (var i = 0; i < run.board.storage.length; i++) {
        if (run.board.storage[i].uid === uid) {
          soldInst = run.board.storage.splice(i, 1)[0];
          def = soldInst.kind === "bag" ? db.bagById[soldInst.bagId] : db.itemById[soldInst.itemId];
          break;
        }
      }
    } else {
      soldInst = removeItemFromBoard(run, uid);
      if (soldInst) def = db.itemById[soldInst.itemId];
    }
    if (!def) return 0;
    var refund = Math.max(1, Math.floor(safeNum(def.cost, 2, 1, 50) * 0.5));
    if (soldInst && Array.isArray(soldInst.sockets) && soldInst.sockets.length > 0) {
      for (var g = 0; g < soldInst.sockets.length; g++) {
        var gp = autoPlaceItem(run, db, soldInst.sockets[g]);
        if (!gp) run.board.storage.push({ uid: nextUid(run, "st"), kind: "item", itemId: soldInst.sockets[g], sockets: [] });
      }
    }
    run.gold += refund;
    return refund;
  }


  function triggerShopEnterEffects(run, db) {
    var bonusGold = 0;
    for (var i = 0; i < run.board.items.length; i++) {
      var def = db.itemById[run.board.items[i].itemId];
      if (!def || !def.effects) continue;
      for (var j = 0; j < def.effects.length; j++) {
        var ef = def.effects[j];
        if (ef.trigger === "onShopEnter" && ef.effect === "grantGold") {
          bonusGold += safeNum(ef.params && ef.params.amount, 0, 0, 50);
        }
      }
    }
    var bMods = getSkillBadgeMods(run.skillBadges, db);
    if (bMods.shopBonusGold > 0) bonusGold += bMods.shopBonusGold;
    run.gold += bonusGold;
    return bonusGold;
  }


  function rollSkillBadgeOffer(run, db, rng) {
    if (!db || !Array.isArray(db.skillBadges) || db.skillBadges.length === 0) return null;
    var owned = Object.create(null);
    var i;
    var existing = Array.isArray(run.skillBadges) ? run.skillBadges : [];
    for (i = 0; i < existing.length; i++) owned[existing[i]] = true;
    var wantTier = run.round <= 5 ? "early" : "late";
    var preferred = [];
    var fallback = [];
    for (i = 0; i < db.skillBadges.length; i++) {
      var b = db.skillBadges[i];
      if (owned[b.id]) continue;
      if (b.tier === wantTier || b.tier === "any") {
        preferred.push(b);
        if (b.classHint === run.classId) preferred.push(b);
      } else {
        fallback.push(b);
      }
    }
    var picks = [];
    var pickedMap = Object.create(null);
    var pool = preferred.length > 0 ? preferred : fallback;
    var guard = 0;
    while (picks.length < 3 && guard < 60) {
      guard += 1;
      var src = picks.length < preferred.length ? pool : fallback.concat(preferred);
      if (src.length === 0) break;
      var cand = pickOne(rng, src);
      if (cand && !pickedMap[cand.id]) {
        pickedMap[cand.id] = true;
        picks.push(cand.id);
      }
    }
    if (picks.length > 0) {
      run.skillBadgePending = picks;
    }
    return run.skillBadgePending;
  }


  function chooseSkillBadge(run, db, badgeId) {
    if (!run || !db || !badgeId) return { ok: false, reason: "無效徽章" };
    var badge = db.skillBadgeById[badgeId];
    if (!badge) return { ok: false, reason: "找不到徽章" };
    if (!Array.isArray(run.skillBadges)) run.skillBadges = [];
    if (!Array.isArray(run.skillBadgeRoundsDone)) run.skillBadgeRoundsDone = [];
    if (run.skillBadges.indexOf(badgeId) < 0) run.skillBadges.push(badgeId);
    if (run.skillBadgeRoundsDone.indexOf(run.round) < 0) run.skillBadgeRoundsDone.push(run.round);
    run.skillBadgePending = null;
    return { ok: true, badge: badge };
  }


  function createRun(db, options) {
    var opts = options || {};
    var seed = safeNum(opts.seed, Date.now() % 1000000, 1, 2147483647);
    var rng = createRng(seed);
    var cls = db.classById[opts.classId] || db.classes[0];
    var cols = opts.gridCols === 8 ? 8 : 7;
    var rows = opts.gridRows === 6 ? 6 : 5;
    var run = {
      seed: seed,
      rngState: Math.floor(rng() * 1000000000),
      uidSeq: 1,
      classId: cls ? cls.id : "ranger",
      subclassId: null,
      subclassPending: false,
      skillBadges: [],
      skillBadgePending: null,
      skillBadgeRoundsDone: [],
      round: 1,
      wins: 0,
      maxWins: 18,
      lives: 7,
      maxLives: 7,
      gold: safeNum(cls && cls.baseGold, 12, 5, 50),
      endless: false,
      endlessScale: 1,
      ascension: safeNum(opts.ascension, 0, 0, 10),
      board: { cols: cols, rows: rows, bags: [], items: [], storage: [] },
      shop: { offers: [], rerollCost: 2, rerollsUsed: 0, freeRerollUsed: false },
      undoStack: [],
      lastFusions: [],
      stats: { totalDamage: 0, totalFusions: 0, maxHit: 0 }
    };
    var startBagId = (cls && cls.starterBagId && db.bagById[cls.starterBagId]) ? cls.starterBagId : (db.bags[0] ? db.bags[0].id : null);
    if (startBagId) {
      placeBag(run, db, startBagId, 2, 1, 0);
      placeBag(run, db, startBagId, 4, 1, 0);
      placeBag(run, db, startBagId, 2, 3, 0);
    }
    var starters = (cls && cls.starterItems) || [];
    for (var i = 0; i < starters.length; i++) {
      if (db.itemById[starters[i]]) autoPlaceItem(run, db, starters[i]);
    }
    rollShop(run, db, createRng(run.seed + run.round * 31));
    return run;
  }


  function resizeBoard(run, cols, rows) {
    run.board.cols = cols === 8 ? 8 : 7;
    run.board.rows = rows === 6 ? 6 : 5;
  }


  function chooseSubclass(run, db, subclassId) {
    var sub = db.subclassById[subclassId];
    if (!sub || sub.classId !== run.classId) return false;
    run.subclassId = sub.id;
    run.subclassPending = false;
    if (sub.relicItemId && db.itemById[sub.relicItemId]) {
      var placed = autoPlaceItem(run, db, sub.relicItemId);
      if (!placed) run.board.storage.push({ uid: nextUid(run, "st"), kind: "item", itemId: sub.relicItemId, sockets: [] });
    }
    return true;
  }


  function inferVfxType(itemRt, eventType, stat) {
    if (eventType === "heal") return "heal";
    if (eventType === "block") return "shield";
    if (stat === "poison" || eventType === "poison") return "poison";
    if (stat === "burn" || stat === "heat" || eventType === "burn") return "fire";
    if (stat === "cold" || stat === "chill") return "ice";
    if (!itemRt) return "slash";
    var cat = itemRt.category || "";
    var nm = itemRt.name || "";
    if (cat === "potion") return "poison";
    if (cat === "food") return "heal";
    if (cat === "armor") return "shield";
    if (cat === "staff") {
      if (nm.indexOf("冰") >= 0 || nm.indexOf("霜") >= 0 || nm.indexOf("寒") >= 0) return "ice";
      if (nm.indexOf("雷") >= 0 || nm.indexOf("星") >= 0 || nm.indexOf("電") >= 0) return "lightning";
      return "fire";
    }
    if (cat === "weapon") {
      if (nm.indexOf("弓") >= 0 || nm.indexOf("箭") >= 0 || nm.indexOf("弩") >= 0) return "arrow";
      if (nm.indexOf("毒") >= 0 || nm.indexOf("蛇") >= 0) return "poison";
      if (nm.indexOf("火") >= 0 || nm.indexOf("焰") >= 0 || nm.indexOf("炎") >= 0) return "fire";
      if (nm.indexOf("冰") >= 0 || nm.indexOf("霜") >= 0) return "ice";
      return "slash";
    }
    if (cat === "pet" || cat === "relic") return "lightning";
    return "slash";
  }


  function createFighterFromBoard(side, name, classId, subclassId, maxHp, board, db, scaleMult, extra) {
    var opts = extra || {};
    var mult = safeNum(scaleMult, 1, 0.5, 50);
    var boardCopy = deepClone(board || { cols: 7, rows: 5, bags: [], items: [], storage: [] });
    var occ = buildBoardOccupancy(boardCopy, db);
    var starInfo = computeStarLinks(boardCopy, db);
    var badgeIds = Array.isArray(opts.skillBadges) ? opts.skillBadges.slice() : [];
    var bMods = getSkillBadgeMods(badgeIds, db);
    var totalFusions = safeNum(opts.totalFusions, 0, 0, 100);


    var hp = Math.round(safeNum(maxHp, 55, 10, 1e6) * mult);
    var f = {
      side: side,
      name: name || (side === "player" ? "玩家" : "對手"),
      title: opts.title || "",
      quote: opts.quote || "",
      avatarKey: opts.avatarKey || ("hero_" + (classId || "ranger")),
      badgeKey: opts.badgeKey || (subclassId && db.subclassBadges ? db.subclassBadges[subclassId] : null),
      opponentId: opts.opponentId || null,
      classId: classId,
      subclassId: subclassId || null,
      skillBadges: badgeIds,
      badgeMods: bMods,
      totalLitStars: starInfo.totalLit || 0,
      socketedGemCount: 0,
      teamGemHaste: 0,
      bonusGoldOnWin: 0,
      hp: hp,
      maxHp: hp,
      stamina: 5,
      maxStamina: 5,
      staminaRegen: 1.0,
      scaleMult: mult,
      revived: false,
      board: boardCopy,
      buffs: Object.create(null),
      items: [],
      itemByUid: Object.create(null)
    };
    var i, k, g;
    for (i = 0; i < ALL_STATUS_KEYS.length; i++) f.buffs[ALL_STATUS_KEYS[i]] = 0;


    for (i = 0; i < boardCopy.bags.length; i++) {
      var bDef = db.bagById[boardCopy.bags[i].bagId];
      if (!bDef || !bDef.bonus) continue;
      if (bDef.bonus.staminaRegen) f.staminaRegen += safeNum(bDef.bonus.staminaRegen, 0, 0, 5);
      if (bDef.bonus.maxHp) {
        var addHp = Math.round(safeNum(bDef.bonus.maxHp, 0, 0, 500) * mult);
        f.maxHp += addHp;
        f.hp += addHp;
      }
      if (bDef.bonus.block) f.buffs.block += Math.round(safeNum(bDef.bonus.block, 0, 0, 500) * mult);
      if (bDef.bonus.stat && bDef.bonus.stacks) {
        k = bDef.bonus.stat;
        if (f.buffs[k] !== undefined) f.buffs[k] += safeNum(bDef.bonus.stacks, 0, 0, 200);
      }
    }


    var startEnemyChillFromGems = 0;
    for (i = 0; i < boardCopy.items.length; i++) {
      var it = boardCopy.items[i];
      ensureItemSockets(it);
      var def = db.itemById[it.itemId];
      if (!def) continue;
      var shape = rotateShapeAndStars(def.shape, def.stars, it.rot || 0);
      var speedBonus = 0;
      var critBonus = 0;
      var doubleChance = 0;
      var seenBags = Object.create(null);
      for (var c = 0; c < shape.cells.length; c++) {
        var gx = it.x + shape.cells[c][0];
        var gy = it.y + shape.cells[c][1];
        if (gx >= 0 && gx < boardCopy.cols && gy >= 0 && gy < boardCopy.rows) {
          var bg = occ.bagAt[gy][gx];
          if (bg && !seenBags[bg.uid]) {
            seenBags[bg.uid] = true;
            var bagD = db.bagById[bg.bagId];
            if (bagD && bagD.bonus) {
              if (bagD.bonus.speedPct) speedBonus += safeNum(bagD.bonus.speedPct, 0, 0, 1);
              if (bagD.bonus.critPct) critBonus += safeNum(bagD.bonus.critPct, 0, 0, 1);
              if (bagD.bonus.doubleTrigger) doubleChance += safeNum(bagD.bonus.doubleTrigger, 0, 0, 0.5);
            }
          }
        }
      }


      var gemWep = { damageBonus: 0, critChance: 0, burnOnHit: 0, chillOnHit: 0, poisonOnHit: 0, lifestealOnHit: 0, hastePct: 0, staminaOnHit: 0 };
      for (g = 0; g < it.sockets.length; g++) {
        var gEff = db.gemEffects[it.sockets[g]];
        if (!gEff) continue;
        f.socketedGemCount += 1;
        if (isWeaponSocketCategory(def.category) && gEff.weapon) {
          var gw = gEff.weapon;
          if (gw.damageBonus) gemWep.damageBonus += gw.damageBonus;
          if (gw.critChance) gemWep.critChance += gw.critChance;
          if (gw.burnOnHit) gemWep.burnOnHit += gw.burnOnHit;
          if (gw.chillOnHit) gemWep.chillOnHit += gw.chillOnHit;
          if (gw.poisonOnHit) gemWep.poisonOnHit += gw.poisonOnHit;
          if (gw.lifestealOnHit) gemWep.lifestealOnHit += gw.lifestealOnHit;
          if (gw.hastePct) gemWep.hastePct += gw.hastePct;
          if (gw.staminaOnHit) gemWep.staminaOnHit += gw.staminaOnHit;
          if (gw.bonusGoldOnWin) f.bonusGoldOnWin += gw.bonusGoldOnWin;
        } else if (gEff.armor) {
          var ga = gEff.armor;
          if (ga.startBlock) f.buffs.block += Math.round(ga.startBlock * mult);
          if (ga.startThorns) f.buffs.thorns += ga.startThorns;
          if (ga.startRegen) f.buffs.regen += ga.startRegen;
          if (ga.startEnemyChill) startEnemyChillFromGems += ga.startEnemyChill;
          if (ga.teamHastePct) f.teamGemHaste += ga.teamHastePct;
          if (ga.startLuck) f.buffs.luck += ga.startLuck;
          if (ga.startVamp) f.buffs.vamp += ga.startVamp;
          if (ga.maxHpBonus) {
            var gHp = Math.round(ga.maxHpBonus * mult);
            f.maxHp += gHp;
            f.hp += gHp;
          }
          if (ga.bonusGoldOnWin) f.bonusGoldOnWin += ga.bonusGoldOnWin;
        }
      }


      var cat = def.category || "relic";
      var badgeHaste = 0;
      if (cat === "weapon" || cat === "staff") badgeHaste += bMods.weaponHastePct;
      if (cat === "potion") badgeHaste += bMods.potionHastePct;
      if (cat === "food") badgeHaste += bMods.foodHastePct;
      if (cat === "pet" || cat === "relic") badgeHaste += bMods.petRelicHastePct;


      var rt = {
        uid: it.uid,
        itemId: it.itemId,
        name: def.name,
        category: cat,
        rarity: def.rarity || "common",
        x: it.x,
        y: it.y,
        rot: it.rot || 0,
        sockets: it.sockets.slice(),
        cooldown: safeNum(def.cooldown, 0, 0, 30),
        staminaCost: safeNum(def.staminaCost, 0, 0, 5),
        timer: 0,
        cooldownProgress: 0,
        lastTriggerTime: -99,
        triggerCount: 0,
        totalDamage: 0,
        totalBlock: 0,
        totalHeal: 0,
        totalPoison: 0,
        totalBurn: 0,
        totalChill: 0,
        speedMult: 1 + speedBonus + gemWep.hastePct + badgeHaste,
        dmgBonus: gemWep.damageBonus,
        critBonus: critBonus + gemWep.critChance + bMods.critChanceBonus,
        doubleChance: doubleChance,
        gemWeaponMods: gemWep,
        frozenSec: 0,
        starredUids: (starInfo.starMap[it.uid] && starInfo.starMap[it.uid].targets) || [],
        effects: def.effects || [],
        capCounts: Object.create(null)
      };
      f.items.push(rt);
      f.itemByUid[rt.uid] = rt;
    }


    var badgeExtraHp = Math.round((bMods.maxHpBonus + bMods.hpPerFusion * totalFusions) * mult);
    if (badgeExtraHp > 0) {
      f.maxHp += badgeExtraHp;
      f.hp += badgeExtraHp;
    }
    var badgeStartBlock = Math.round((bMods.startBlock + bMods.blockPerSocketedGem * f.socketedGemCount + bMods.blockPerFusion * totalFusions) * mult);
    if (badgeStartBlock > 0) f.buffs.block += badgeStartBlock;
    if (bMods.startThorns > 0) f.buffs.thorns += bMods.startThorns;
    if (bMods.startVamp > 0) f.buffs.vamp += bMods.startVamp;
    if (bMods.startLuck > 0) f.buffs.luck += bMods.startLuck;
    f.teamGemHaste += bMods.hastePerSocketedGem * f.socketedGemCount;
    f.pendingEnemyDebuffs = {
      poison: bMods.startEnemyPoison,
      burn: bMods.startEnemyBurn,
      cold: bMods.startEnemyChill + startEnemyChillFromGems
    };


    return f;
  }


  function applyEffect(battle, actor, target, itemRt, ef, events, depth) {
    if (!ef || depth > 3) return;
    var p = ef.params || {};
    var mult = actor.scaleMult || 1;
    var eff = ef.effect;
    var tSide = ef.target === "enemy" ? target : actor;
    var srcUid = itemRt ? itemRt.uid : null;
    var srcId = itemRt ? itemRt.itemId : null;
    var bMods = actor.badgeMods || {};
    var amt, st, stacks, i;


    if (eff === "dealDamage") {
      var hitChance = safeNum(1 + actor.buffs.luck * 0.05 - actor.buffs.blind * 0.05, 1, 0.15, 1);
      if (battle.rng() > hitChance) {
        events.push({ t: battle.time, type: "miss", side: actor.side, itemUid: srcUid, sourceItemUid: srcUid, sourceItemId: srcId, vfxType: inferVfxType(itemRt, "hit") });
        return;
      }
      var baseDmg = (safeNum(p.amount, 0, 0, 1e6) + (itemRt ? itemRt.dmgBonus : 0) + (itemRt && itemRt.category === "weapon" ? actor.buffs.empower : 0)) * mult;
      var dmgScale = 1;
      if (bMods.damagePerEnemyPoison > 0 && target.buffs.poison > 0) {
        dmgScale += Math.min(bMods.damagePerEnemyPoisonCap || 0.4, target.buffs.poison * bMods.damagePerEnemyPoison);
      }
      if (bMods.damagePerLitStar > 0 && actor.totalLitStars > 0) {
        dmgScale += Math.min(0.6, actor.totalLitStars * bMods.damagePerLitStar);
      }
      if (battle.time >= FATIGUE_START_SEC && bMods.fatigueOwnDamageBonus > 0) {
        dmgScale += bMods.fatigueOwnDamageBonus;
      }
      baseDmg *= dmgScale;


      var critRate = safeNum(0.05 + actor.buffs.luck * 0.03 + (itemRt ? itemRt.critBonus : 0) + safeNum(p.critBonus, 0, 0, 2), 0.05, 0, 3);
      var baseCritMult = bMods.critMultOverride > 0 ? bMods.critMultOverride : 1.6;
      var critMult = baseCritMult + Math.max(0, critRate - 1) * 0.5;
      var isCrit = battle.rng() < Math.min(1, critRate);
      amt = Math.round(safeNum(isCrit ? baseDmg * critMult : baseDmg, 0, 0, MAX_DAMAGE));
      var blocked = 0;
      if (!p.ignoreBlock && target.buffs.block > 0) {
        blocked = Math.min(target.buffs.block, amt);
        target.buffs.block -= blocked;
      }
      var hpDmg = Math.max(0, amt - blocked);
      target.hp = Math.max(0, target.hp - hpDmg);
      battle.stats[actor.side].damage += amt;
      if (amt > battle.stats[actor.side].maxHit) battle.stats[actor.side].maxHit = amt;
      if (itemRt) itemRt.totalDamage += amt;
      var vfxKind = inferVfxType(itemRt, isCrit ? "crit" : "hit");
      events.push({
        t: battle.time, type: isCrit ? "crit" : "hit", side: actor.side, target: target.side,
        amount: amt, blocked: blocked, hpDmg: hpDmg,
        itemUid: srcUid, sourceItemUid: srcUid, sourceItemId: srcId, vfxType: vfxKind
      });


      if (itemRt && itemRt.gemWeaponMods) {
        var gm = itemRt.gemWeaponMods;
        if (gm.burnOnHit > 0) {
          target.buffs.burn = Math.min(9999, target.buffs.burn + gm.burnOnHit);
          itemRt.totalBurn += gm.burnOnHit;
          events.push({ t: battle.time, type: "debuff", side: target.side, actorSide: actor.side, stat: "burn", stacks: gm.burnOnHit, itemUid: srcUid, sourceItemUid: srcUid, vfxType: "fire" });
        }
        if (gm.chillOnHit > 0) {
          target.buffs.cold = Math.min(9999, target.buffs.cold + gm.chillOnHit);
          itemRt.totalChill += gm.chillOnHit;
          events.push({ t: battle.time, type: "debuff", side: target.side, actorSide: actor.side, stat: "cold", stacks: gm.chillOnHit, itemUid: srcUid, sourceItemUid: srcUid, vfxType: "ice" });
        }
        if (gm.poisonOnHit > 0) {
          target.buffs.poison = Math.min(9999, target.buffs.poison + gm.poisonOnHit);
          itemRt.totalPoison += gm.poisonOnHit;
          events.push({ t: battle.time, type: "debuff", side: target.side, actorSide: actor.side, stat: "poison", stacks: gm.poisonOnHit, itemUid: srcUid, sourceItemUid: srcUid, vfxType: "poison" });
        }
        if (gm.lifestealOnHit > 0 && hpDmg > 0) {
          var gHeal = Math.min(actor.maxHp - actor.hp, Math.min(hpDmg, gm.lifestealOnHit));
          if (gHeal > 0) {
            actor.hp += gHeal;
            itemRt.totalHeal += gHeal;
            battle.stats[actor.side].heal += gHeal;
            events.push({ t: battle.time, type: "heal", side: actor.side, amount: gHeal, reason: "gemVamp", itemUid: srcUid, sourceItemUid: srcUid, vfxType: "heal" });
          }
        }
        if (gm.staminaOnHit > 0) {
          actor.stamina = Math.min(actor.maxStamina, actor.stamina + gm.staminaOnHit);
        }
      }


      if (hpDmg > 0 && actor.buffs.vamp > 0 && itemRt && itemRt.category === "weapon") {
        var vampHeal = Math.min(actor.maxHp - actor.hp, Math.min(hpDmg, actor.buffs.vamp));
        if (vampHeal > 0) {
          actor.hp += vampHeal;
          if (itemRt) itemRt.totalHeal += vampHeal;
          battle.stats[actor.side].heal += vampHeal;
          events.push({ t: battle.time, type: "heal", side: actor.side, amount: vampHeal, reason: "vamp", itemUid: srcUid, sourceItemUid: srcUid, vfxType: "heal" });
        }
      }
      if (itemRt && itemRt.category === "weapon" && target.buffs.thorns > 0) {
        var refl = Math.min(target.buffs.thorns, MAX_DAMAGE);
        var rBlk = Math.min(actor.buffs.block, refl);
        actor.buffs.block -= rBlk;
        actor.hp = Math.max(0, actor.hp - (refl - rBlk));
        battle.stats[target.side].damage += refl;
        events.push({ t: battle.time, type: "thorns", side: target.side, target: actor.side, amount: refl, sourceItemUid: null, vfxType: "shield" });
      }
      fireTrigger(battle, actor, target, "onHit", itemRt, events, depth + 1);
      fireTrigger(battle, target, actor, "onDamaged", null, events, depth + 1);
      checkLowHpTriggers(battle, target, actor, events, depth + 1);
    } else if (eff === "gainBlock") {
      var blkScale = 1 + (bMods.blockPerLitStar > 0 ? Math.min(0.6, actor.totalLitStars * bMods.blockPerLitStar) : 0);
      amt = Math.round(safeNum(p.amount, 0, 0, 1e6) * mult * blkScale);
      tSide.buffs.block = Math.min(99999, tSide.buffs.block + amt);
      battle.stats[tSide.side].block += amt;
      if (itemRt) itemRt.totalBlock += amt;
      events.push({ t: battle.time, type: "block", side: tSide.side, amount: amt, itemUid: srcUid, sourceItemUid: srcUid, sourceItemId: srcId, vfxType: "shield" });
    } else if (eff === "heal") {
      amt = Math.round(safeNum(p.amount, 0, 0, 1e6) * mult);
      var healed = Math.min(tSide.maxHp - tSide.hp, amt);
      tSide.hp += healed;
      battle.stats[tSide.side].heal += healed;
      if (itemRt) itemRt.totalHeal += healed;
      events.push({ t: battle.time, type: "heal", side: tSide.side, amount: healed, itemUid: srcUid, sourceItemUid: srcUid, sourceItemId: srcId, vfxType: "heal" });
    } else if (eff === "gainStamina") {
      amt = safeNum(p.amount, 0, 0, 10);
      tSide.stamina = Math.min(tSide.maxStamina, tSide.stamina + amt);
    } else if (eff === "applyBuff" || eff === "applyDebuff") {
      st = p.stat;
      stacks = Math.round(safeNum(p.stacks, 0, 0, 500));
      if (tSide.buffs[st] !== undefined && stacks > 0) {
        tSide.buffs[st] = Math.min(9999, tSide.buffs[st] + stacks);
        if (itemRt) {
          if (st === "poison") itemRt.totalPoison += stacks;
          if (st === "burn") itemRt.totalBurn += stacks;
          if (st === "cold") itemRt.totalChill += stacks;
        }
        events.push({
          t: battle.time, type: eff === "applyBuff" ? "buff" : "debuff",
          side: tSide.side, actorSide: actor.side, stat: st, stacks: stacks,
          itemUid: srcUid, sourceItemUid: srcUid, sourceItemId: srcId, vfxType: inferVfxType(itemRt, eff, st)
        });
      }
    } else if (eff === "cleanseDebuff") {
      st = p.stat;
      stacks = Math.round(safeNum(p.stacks, 1, 0, 500));
      if (st === "any") {
        for (i = 0; i < DEBUFF_KEYS.length; i++) {
          if (actor.buffs[DEBUFF_KEYS[i]] > 0) {
            actor.buffs[DEBUFF_KEYS[i]] = Math.max(0, actor.buffs[DEBUFF_KEYS[i]] - stacks);
            break;
          }
        }
      } else if (actor.buffs[st] !== undefined) {
        actor.buffs[st] = Math.max(0, actor.buffs[st] - stacks);
      }
    } else if (eff === "stealBuff") {
      st = p.stat;
      stacks = Math.round(safeNum(p.stacks, 1, 0, 100));
      if (st === "any") {
        for (i = 0; i < BUFF_KEYS.length; i++) {
          if (target.buffs[BUFF_KEYS[i]] > 0) { st = BUFF_KEYS[i]; break; }
        }
      }
      if (target.buffs[st] > 0) {
        var taken = Math.min(target.buffs[st], stacks);
        target.buffs[st] -= taken;
        actor.buffs[st] = Math.min(9999, actor.buffs[st] + taken);
      }
    } else if (eff === "speedUpStarred" && itemRt) {
      var pct = safeNum(p.pct, 0, 0, 2);
      for (i = 0; i < itemRt.starredUids.length; i++) {
        var su = actor.itemByUid[itemRt.starredUids[i]];
        if (su) su.speedMult = Math.min(3.5, su.speedMult + pct);
      }
    } else if (eff === "boostStarredDamage" && itemRt) {
      var bonus = safeNum(p.amount, 0, 0, 500);
      for (i = 0; i < itemRt.starredUids.length; i++) {
        var du = actor.itemByUid[itemRt.starredUids[i]];
        if (du) du.dmgBonus = Math.min(9999, du.dmgBonus + bonus);
      }
    } else if (eff === "reflectThorns") {
      amt = Math.round(safeNum(p.amount, 0, 0, 1e6) * mult);
      target.hp = Math.max(0, target.hp - amt);
      battle.stats[actor.side].damage += amt;
      if (itemRt) itemRt.totalDamage += amt;
      events.push({ t: battle.time, type: "thorns", side: actor.side, target: target.side, amount: amt, itemUid: srcUid, sourceItemUid: srcUid, vfxType: "shield" });
    } else if (eff === "grantGold") {
      battle.goldEarned[actor.side] += Math.round(safeNum(p.amount, 0, 0, 50));
    } else if (eff === "triggerStarredAgain" && itemRt && depth < 2) {
      var ch = safeNum(p.chance, 1, 0, 1);
      if (battle.rng() <= ch && itemRt.starredUids.length > 0) {
        var pickUid = pickOne(battle.rng, itemRt.starredUids);
        var starIt = actor.itemByUid[pickUid];
        if (starIt) executeItemCooldown(battle, actor, target, starIt, events, depth + 1, true);
      }
    } else if (eff === "custom") {
      applyCustomEffect(battle, actor, target, itemRt, ef.key || p.key, p, events);
    }
  }


  function applyCustomEffect(battle, actor, target, itemRt, key, p, events) {
    var srcUid = itemRt ? itemRt.uid : null;
    if (key === "vampDrainConvert") {
      var convert = Math.min(actor.buffs.vamp, safeNum(p.amount, 3, 1, 50));
      if (convert > 0) {
        var dmg = Math.round(convert * safeNum(p.mult, 2, 1, 10));
        target.hp = Math.max(0, target.hp - dmg);
        var hAmt = Math.min(actor.maxHp - actor.hp, dmg);
        actor.hp += hAmt;
        battle.stats[actor.side].damage += dmg;
        battle.stats[actor.side].heal += hAmt;
        if (itemRt) {
          itemRt.totalDamage += dmg;
          itemRt.totalHeal += hAmt;
        }
        events.push({ t: battle.time, type: "hit", side: actor.side, target: target.side, amount: dmg, custom: key, itemUid: srcUid, sourceItemUid: srcUid, vfxType: "lightning" });
      }
    } else if (key === "poisonDoubleOnThreshold") {
      var th = safeNum(p.threshold, 10, 1, 200);
      if (target.buffs.poison >= th) {
        var added = Math.round(target.buffs.poison * (safeNum(p.mult, 1.5, 1.1, 2) - 1));
        target.buffs.poison = Math.min(999, target.buffs.poison + added);
        if (itemRt) itemRt.totalPoison += added;
        events.push({ t: battle.time, type: "debuff", side: target.side, actorSide: actor.side, stat: "poison", stacks: added, custom: key, itemUid: srcUid, sourceItemUid: srcUid, vfxType: "poison" });
      }
    } else if (key === "phoenixRevive") {
      if (!actor.revived) {
        actor.revived = true;
        var revHp = Math.max(1, Math.round(actor.maxHp * safeNum(p.hpPct, 0.35, 0.1, 0.8)));
        actor.hp = Math.max(actor.hp, revHp);
        actor.buffs.heat += safeNum(p.heat, 4, 0, 50);
        if (itemRt) itemRt.totalHeal += revHp;
        events.push({ t: battle.time, type: "revive", side: actor.side, amount: revHp, itemUid: srcUid, sourceItemUid: srcUid, vfxType: "fire" });
      }
    } else if (key === "luckyCritCascade") {
      if (actor.buffs.luck >= safeNum(p.threshold, 5, 1, 50)) {
        actor.buffs.empower += safeNum(p.empower, 2, 1, 20);
        actor.buffs.heat += safeNum(p.heat, 2, 0, 20);
      }
    } else if (key === "frostLockWeapon") {
      var dur = safeNum(p.duration, 1.2, 0.2, 5);
      for (var i = 0; i < target.items.length; i++) {
        if (target.items[i].category === "weapon") {
          target.items[i].frozenSec = Math.max(target.items[i].frozenSec, dur);
          break;
        }
      }
    }
  }


  function fireTrigger(battle, actor, target, triggerName, sourceItemRt, events, depth) {
    if (depth > 3) return;
    var list = sourceItemRt ? [sourceItemRt] : actor.items;
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      for (var j = 0; j < it.effects.length; j++) {
        var ef = it.effects[j];
        if (ef.trigger !== triggerName) continue;
        var capKey = triggerName + "_" + j;
        if (ef.cap && (it.capCounts[capKey] || 0) >= ef.cap) continue;
        it.capCounts[capKey] = (it.capCounts[capKey] || 0) + 1;
        applyEffect(battle, actor, target, it, ef, events, depth);
      }
    }
  }


  function checkLowHpTriggers(battle, actor, target, events, depth) {
    if (depth > 3) return;
    var ratio = actor.maxHp > 0 ? actor.hp / actor.maxHp : 0;
    for (var i = 0; i < actor.items.length; i++) {
      var it = actor.items[i];
      for (var j = 0; j < it.effects.length; j++) {
        var ef = it.effects[j];
        if (ef.trigger !== "onHpBelowPct") continue;
        var th = safeNum(ef.condition && ef.condition.hpPct, 0.5, 0.01, 0.99);
        if (ratio > th) continue;
        var capKey = "lowHp_" + j;
        var limit = ef.cap || 1;
        if ((it.capCounts[capKey] || 0) >= limit) continue;
        it.capCounts[capKey] = (it.capCounts[capKey] || 0) + 1;
        applyEffect(battle, actor, target, it, ef, events, depth);
      }
    }
  }


  function executeItemCooldown(battle, actor, target, it, events, depth, freeStamina) {
    if (!freeStamina && it.staminaCost > 0) {
      if (actor.stamina < it.staminaCost) {
        events.push({ t: battle.time, type: "staminaWait", side: actor.side, itemUid: it.uid, sourceItemUid: it.uid });
        return false;
      }
      actor.stamina = Math.max(0, actor.stamina - it.staminaCost);
    }
    it.triggerCount += 1;
    it.lastTriggerTime = battle.time;
    events.push({
      t: battle.time, type: "trigger", side: actor.side,
      itemUid: it.uid, sourceItemUid: it.uid, sourceItemId: it.itemId,
      category: it.category, vfxType: inferVfxType(it, "trigger")
    });
    fireTrigger(battle, actor, target, "onCooldown", it, events, depth);


    var bMods = actor.badgeMods || {};
    if ((it.category === "weapon" || it.category === "staff") && bMods.weaponLuckChance > 0 && battle.rng() < bMods.weaponLuckChance) {
      actor.buffs.luck = Math.min(999, actor.buffs.luck + 1);
    }
    if (it.category === "armor" && bMods.bonusBlockOnArmorTrigger > 0) {
      actor.buffs.block = Math.min(99999, actor.buffs.block + bMods.bonusBlockOnArmorTrigger);
      it.totalBlock += bMods.bonusBlockOnArmorTrigger;
      battle.stats[actor.side].block += bMods.bonusBlockOnArmorTrigger;
    }
    if (it.category === "potion" && (bMods.potionHealBonus > 0 || bMods.potionRegenBonus > 0)) {
      if (bMods.potionHealBonus > 0) {
        var ph = Math.min(actor.maxHp - actor.hp, bMods.potionHealBonus);
        actor.hp += ph;
        it.totalHeal += ph;
        battle.stats[actor.side].heal += ph;
      }
      if (bMods.potionRegenBonus > 0) actor.buffs.regen = Math.min(999, actor.buffs.regen + bMods.potionRegenBonus);
    }
    if (it.category === "food") {
      if (bMods.foodStaminaBonus > 0) actor.stamina = Math.min(actor.maxStamina, actor.stamina + bMods.foodStaminaBonus);
      if (bMods.foodHealBonus > 0) {
        var fh = Math.min(actor.maxHp - actor.hp, bMods.foodHealBonus);
        actor.hp += fh;
        it.totalHeal += fh;
        battle.stats[actor.side].heal += fh;
      }
    }


    for (var i = 0; i < actor.items.length; i++) {
      var watcher = actor.items[i];
      if (watcher.uid === it.uid) continue;
      if (watcher.starredUids.indexOf(it.uid) >= 0) {
        events.push({ t: battle.time, type: "starBeam", side: actor.side, fromUid: watcher.uid, toUid: it.uid });
        fireTrigger(battle, actor, target, "onStarItemTrigger", watcher, events, depth + 1);
      }
    }
    if (!freeStamina && it.doubleChance > 0 && battle.rng() < it.doubleChance && depth < 2) {
      fireTrigger(battle, actor, target, "onCooldown", it, events, depth + 1);
    }
    return true;
  }


  function createBattle(playerSnap, enemySnap, db, seed) {
    var rng = createRng(safeNum(seed, 777, 1, 2147483647));
    var pFighter = createFighterFromBoard(
      "player", playerSnap.name || "冒險者", playerSnap.classId, playerSnap.subclassId,
      playerSnap.maxHp, playerSnap.board, db, 1,
      {
        skillBadges: playerSnap.skillBadges || [],
        totalFusions: playerSnap.totalFusions || 0,
        title: playerSnap.title || "",
        quote: playerSnap.quote || "",
        avatarKey: playerSnap.avatarKey || ("hero_" + (playerSnap.classId || "ranger")),
        badgeKey: playerSnap.badgeKey || null
      }
    );
    var eFighter = createFighterFromBoard(
      "enemy", enemySnap.name || "競技對手", enemySnap.classId, enemySnap.subclassId,
      enemySnap.maxHp, enemySnap.board, db, enemySnap.scaleMult || 1,
      {
        skillBadges: enemySnap.skillBadges || [],
        totalFusions: enemySnap.totalFusions || 0,
        title: enemySnap.title || "",
        quote: enemySnap.quote || "",
        avatarKey: enemySnap.avatarKey || ("hero_" + (enemySnap.classId || "ranger")),
        badgeKey: enemySnap.badgeKey || null,
        opponentId: enemySnap.opponentId || null
      }
    );
    var battle = {
      seed: seed,
      rng: rng,
      tick: 0,
      time: 0,
      fatigueCountdown: FATIGUE_START_SEC,
      done: false,
      winner: null,
      fatigueTicks: 0,
      player: pFighter,
      enemy: eFighter,
      goldEarned: { player: 0, enemy: 0 },
      stats: {
        player: { damage: 0, maxHit: 0, block: pFighter.buffs.block, heal: 0, dps: 0 },
        enemy: { damage: 0, maxHit: 0, block: eFighter.buffs.block, heal: 0, dps: 0 }
      },
      initEvents: []
    };


    var sides = [[pFighter, eFighter], [eFighter, pFighter]];
    for (var s = 0; s < 2; s++) {
      var actor = sides[s][0];
      var opp = sides[s][1];
      if (actor.pendingEnemyDebuffs) {
        if (actor.pendingEnemyDebuffs.poison > 0) opp.buffs.poison += actor.pendingEnemyDebuffs.poison;
        if (actor.pendingEnemyDebuffs.burn > 0) opp.buffs.burn += actor.pendingEnemyDebuffs.burn;
        if (actor.pendingEnemyDebuffs.cold > 0) opp.buffs.cold += actor.pendingEnemyDebuffs.cold;
      }
      var clsDef = db.classById[actor.classId];
      if (clsDef && clsDef.passive && clsDef.passive.trigger === "onBattleStart") {
        applyEffect(battle, actor, opp, null, clsDef.passive, battle.initEvents, 0);
      }
      fireTrigger(battle, actor, opp, "onBattleStart", null, battle.initEvents, 0);
    }
    return battle;
  }


  function stepBattle(battle) {
    if (battle.done) return [];
    var events = [];
    battle.tick += 1;
    battle.time = Math.round(battle.tick * STEP_MS) / 1000;
    battle.fatigueCountdown = Math.max(0, Math.round((FATIGUE_START_SEC - battle.time) * 10) / 10);


    var pairs = [[battle.player, battle.enemy], [battle.enemy, battle.player]];
    var s, i;
    for (s = 0; s < 2; s++) {
      var f = pairs[s][0];
      var opp = pairs[s][1];
      f.stamina = Math.min(f.maxStamina, f.stamina + f.staminaRegen * DT);
      var coldSlowPerStack = 0.03 * (1 + ((opp.badgeMods && opp.badgeMods.chillSlowBonus) ? opp.badgeMods.chillSlowBonus : 0));
      var lowHpBoost = (f.hp < f.maxHp * 0.5 && f.badgeMods && f.badgeMods.lowHpHastePct > 0) ? f.badgeMods.lowHpHastePct : 0;
      var globalSpeed = safeNum(1 + f.buffs.heat * 0.04 + f.teamGemHaste + lowHpBoost - f.buffs.cold * coldSlowPerStack, 1, 0.25, 3.8);
      for (i = 0; i < f.items.length; i++) {
        var it = f.items[i];
        if (it.cooldown <= 0) {
          it.cooldownProgress = 0;
          continue;
        }
        if (it.frozenSec > 0) {
          it.frozenSec = Math.max(0, it.frozenSec - DT);
          it.cooldownProgress = Math.min(1, it.timer / it.cooldown);
          continue;
        }
        it.timer += DT * safeNum(it.speedMult * globalSpeed, 1, 0.2, 4.0);
        if (it.timer >= it.cooldown) {
          if (executeItemCooldown(battle, f, opp, it, events, 0, false)) {
            it.timer -= it.cooldown;
          } else {
            it.timer = it.cooldown;
          }
        }
        it.cooldownProgress = safeNum(it.timer / it.cooldown, 0, 0, 1);
      }
    }


    if (battle.tick % 20 === 0) {
      for (s = 0; s < 2; s++) {
        var bf = pairs[s][0];
        var bOpp = pairs[s][1];
        if (bf.buffs.burn > 0) {
          var bMult = (bOpp.badgeMods && bOpp.badgeMods.burnDamageMult) ? bOpp.badgeMods.burnDamageMult : 1;
          var bDmg = Math.max(1, Math.round(bf.buffs.burn * bMult));
          var bBlk = Math.min(bf.buffs.block, bDmg);
          bf.buffs.block -= bBlk;
          bf.hp = Math.max(0, bf.hp - (bDmg - bBlk));
          bf.buffs.burn = Math.max(0, bf.buffs.burn - 1);
          battle.stats[bOpp.side].damage += bDmg;
          events.push({ t: battle.time, type: "burn", side: bf.side, amount: bDmg, sourceItemUid: null, vfxType: "fire" });
        }
      }
      if (battle.time >= FATIGUE_START_SEC) {
        battle.fatigueTicks += 1;
        var baseFat = battle.fatigueTicks * 2;
        var pFat = Math.max(1, Math.round(baseFat * ((battle.player.badgeMods && battle.player.badgeMods.fatigueDamageMult) ? battle.player.badgeMods.fatigueDamageMult : 1)));
        var eFat = Math.max(1, Math.round(baseFat * ((battle.enemy.badgeMods && battle.enemy.badgeMods.fatigueDamageMult) ? battle.enemy.badgeMods.fatigueDamageMult : 1)));
        battle.player.hp = Math.max(0, battle.player.hp - pFat);
        battle.enemy.hp = Math.max(0, battle.enemy.hp - eFat);
        events.push({ t: battle.time, type: "fatigue", amount: pFat, enemyAmount: eFat, sourceItemUid: null, vfxType: "fire" });
      }
    }


    if (battle.tick % 40 === 0) {
      for (s = 0; s < 2; s++) {
        var pf = pairs[s][0];
        var pOpp = pairs[s][1];
        if (pf.buffs.poison > 0) {
          pf.hp = Math.max(0, pf.hp - pf.buffs.poison);
          battle.stats[pOpp.side].damage += pf.buffs.poison;
          events.push({ t: battle.time, type: "poison", side: pf.side, amount: pf.buffs.poison, sourceItemUid: null, vfxType: "poison" });
        }
        if (pf.buffs.regen > 0 && pf.hp > 0) {
          var rHeal = Math.min(pf.maxHp - pf.hp, pf.buffs.regen);
          pf.hp += rHeal;
          battle.stats[pf.side].heal += rHeal;
          events.push({ t: battle.time, type: "heal", side: pf.side, amount: rHeal, reason: "regen", sourceItemUid: null, vfxType: "heal" });
        }
      }
    }


    var denom = Math.max(0.5, battle.time);
    battle.stats.player.dps = Math.round((battle.stats.player.damage / denom) * 10) / 10;
    battle.stats.enemy.dps = Math.round((battle.stats.enemy.damage / denom) * 10) / 10;


    checkLowHpTriggers(battle, battle.player, battle.enemy, events, 0);
    checkLowHpTriggers(battle, battle.enemy, battle.player, events, 0);


    if (battle.player.hp <= 0 || battle.enemy.hp <= 0 || battle.time >= MAX_BATTLE_SEC) {
      battle.done = true;
      if (battle.enemy.hp <= 0 && battle.player.hp > 0) {
        battle.winner = "player";
      } else if (battle.player.hp <= 0 && battle.enemy.hp > 0) {
        battle.winner = "enemy";
      } else {
        var pPct = battle.player.maxHp > 0 ? battle.player.hp / battle.player.maxHp : 0;
        var ePct = battle.enemy.maxHp > 0 ? battle.enemy.hp / battle.enemy.maxHp : 0;
        battle.winner = pPct >= ePct ? "player" : "enemy";
      }
      if (battle.winner === "player") {
        if (battle.player.bonusGoldOnWin > 0) battle.goldEarned.player += battle.player.bonusGoldOnWin;
        fireTrigger(battle, battle.player, battle.enemy, "onRoundWin", null, events, 0);
      }
      events.push({ t: battle.time, type: "end", winner: battle.winner });
    }
    return events;
  }


  function getBattleItemStats(battle, side) {
    if (!battle) return [];
    var f = side === "enemy" ? battle.enemy : battle.player;
    if (!f || !Array.isArray(f.items)) return [];
    var rows = [];
    for (var i = 0; i < f.items.length; i++) {
      var it = f.items[i];
      var score = it.totalDamage + it.totalBlock + it.totalHeal + it.totalPoison * 2;
      rows.push({
        uid: it.uid,
        itemId: it.itemId,
        name: it.name,
        category: it.category,
        rarity: it.rarity,
        triggerCount: it.triggerCount,
        totalDamage: it.totalDamage,
        totalBlock: it.totalBlock,
        totalHeal: it.totalHeal,
        totalPoison: it.totalPoison,
        score: score
      });
    }
    rows.sort(function (a, b) { return b.score - a.score; });
    return rows;
  }


  function runBattleToEnd(battle) {
    while (!battle.done) stepBattle(battle);
    return {
      winner: battle.winner,
      duration: battle.time,
      playerHp: battle.player.hp,
      enemyHp: battle.enemy.hp,
      goldEarned: battle.goldEarned.player,
      playerDamage: battle.stats.player.damage,
      playerBlock: battle.stats.player.block,
      playerHeal: battle.stats.player.heal,
      maxHit: battle.stats.player.maxHit,
      playerItemStats: getBattleItemStats(battle, "player"),
      enemyItemStats: getBattleItemStats(battle, "enemy")
    };
  }


  function getPlayerMaxHp(run, db) {
    var cls = db.classById[run.classId];
    var base = safeNum(cls && cls.baseHp, 55, 20, 200);
    return Math.round(base + (run.round - 1) * 7);
  }


  function createGhostSnapshot(run, db) {
    var cls = db.classById[run.classId];
    return {
      id: "g_" + run.seed + "_r" + run.round,
      round: run.round,
      name: (cls ? cls.name : "冒險者") + "幽靈",
      title: "往屆旅人 R" + run.round,
      quote: "這是你在第 " + run.round + " 回合留下的行囊印記。",
      avatarKey: "hero_" + (run.classId || "ranger"),
      badgeKey: run.subclassId && db.subclassBadges ? db.subclassBadges[run.subclassId] : null,
      classId: run.classId,
      subclassId: run.subclassId,
      skillBadges: Array.isArray(run.skillBadges) ? run.skillBadges.slice() : [],
      maxHp: getPlayerMaxHp(run, db),
      board: {
        cols: run.board.cols,
        rows: run.board.rows,
        bags: run.board.bags.map(function (b) { return { uid: b.uid, bagId: b.bagId, x: b.x, y: b.y, rot: b.rot }; }),
        items: run.board.items.map(function (it) { return { uid: it.uid, itemId: it.itemId, x: it.x, y: it.y, rot: it.rot, sockets: Array.isArray(it.sockets) ? it.sockets.slice() : [] }; })
      },
      createdAt: Date.now()
    };
  }


  function pushGhostToPool(pool, snapshot) {
    var list = Array.isArray(pool) ? pool.slice() : [];
    list.push(snapshot);
    while (list.length > MAX_GHOSTS) list.shift();
    while (list.length > 1 && JSON.stringify(list).length > MAX_GHOST_BYTES) {
      list.shift();
    }
    return list;
  }


  function buildBoardFromAi(ai, db, round, rng) {
    var board = { cols: 7, rows: 5, bags: [], items: [], storage: [] };
    var cls = db.classById[ai.classId];
    var mainBag = (cls && cls.starterBagId && db.bagById[cls.starterBagId]) ? cls.starterBagId : (db.bags[0] ? db.bags[0].id : "bag_leather");
    var altBag = db.bags.length > 2 ? db.bags[(round || 1) % db.bags.length].id : mainBag;
    board.bags.push({ uid: "ab1", bagId: mainBag, x: 1, y: 1, rot: 0 });
    board.bags.push({ uid: "ab2", bagId: altBag, x: 3, y: 1, rot: 0 });
    board.bags.push({ uid: "ab3", bagId: mainBag, x: 1, y: 3, rot: 0 });
    board.bags.push({ uid: "ab4", bagId: mainBag, x: 3, y: 3, rot: 0 });
    var src = ai.items || [];
    var gemKeys = Object.keys(db.gemEffects || {});
    for (var i = 0; i < src.length; i++) {
      var def = db.itemById[src[i].itemId];
      if (!def) continue;
      var socks = [];
      if ((round || 1) >= 6 && gemKeys.length > 0 && getMaxSocketsForItem(def) > 0 && rng && rng() < 0.35) {
        socks.push(pickOne(rng, gemKeys));
      }
      board.items.push({ uid: "ai_it_" + i, itemId: src[i].itemId, x: src[i].x, y: src[i].y, rot: src[i].rot || 0, sockets: socks });
    }
    return board;
  }


  function pickOpponent(run, db, ghostPool, rng) {
    var ghosts = Array.isArray(ghostPool) ? ghostPool : [];
    var matchedGhosts = [];
    var i;
    for (i = 0; i < ghosts.length; i++) {
      if (Math.abs((ghosts[i].round || 1) - run.round) <= 1 && ghosts[i].board && ghosts[i].board.items && ghosts[i].board.items.length > 0) {
        matchedGhosts.push(ghosts[i]);
      }
    }
    var endlessMult = run.endless ? safeNum(Math.pow(1.18, Math.max(0, run.round - 18)), 1, 1, 50) : 1;
    var ascMult = 1 + run.ascension * 0.06;
    if (matchedGhosts.length > 0 && rng() < 0.35) {
      var gh = pickOne(rng, matchedGhosts);
      return {
        source: "ghost",
        name: gh.name || ("幽靈旅人 R" + gh.round),
        title: gh.title || "往屆行囊映像",
        quote: gh.quote || "跨越時空前來切磋的冒險者！",
        avatarKey: gh.avatarKey || ("hero_" + (gh.classId || "ranger")),
        badgeKey: gh.badgeKey || (gh.subclassId && db.subclassBadges ? db.subclassBadges[gh.subclassId] : null),
        classId: gh.classId || "ranger",
        subclassId: gh.subclassId || null,
        skillBadges: Array.isArray(gh.skillBadges) ? gh.skillBadges.slice() : [],
        maxHp: gh.maxHp || getPlayerMaxHp(run, db),
        scaleMult: endlessMult * ascMult,
        board: gh.board
      };
    }


    var namedList = [];
    if (Array.isArray(db.namedOpponents) && db.namedOpponents.length > 0) {
      for (i = 0; i < db.namedOpponents.length; i++) {
        var no = db.namedOpponents[i];
        if (run.round >= (no.minRound || 1) && run.round <= (no.maxRound || 99)) namedList.push(no);
      }
      var pickedNamed = pickOne(rng, namedList.length ? namedList : db.namedOpponents);
      if (pickedNamed) {
        var baseAi = db.aiBuildById[pickedNamed.aiBuildId] || db.aiBuilds[0] || { name: pickedNamed.name, classId: pickedNamed.classId, maxHp: 50 + run.round * 7, items: [] };
        var oppBadges = [];
        if (run.round >= 5 && db.skillBadges.length > 0) {
          oppBadges.push(pickOne(rng, db.skillBadges).id);
        }
        if (run.round >= 11 && db.skillBadges.length > 1) {
          var b2 = pickOne(rng, db.skillBadges).id;
          if (oppBadges.indexOf(b2) < 0) oppBadges.push(b2);
        }
        return {
          source: "named",
          opponentId: pickedNamed.id,
          name: pickedNamed.name,
          title: pickedNamed.title || "",
          quote: pickedNamed.quote || "",
          avatarKey: pickedNamed.avatarKey || ("hero_" + (pickedNamed.classId || "ranger")),
          badgeKey: pickedNamed.badgeKey || null,
          classId: pickedNamed.classId || baseAi.classId || "ranger",
          subclassId: pickedNamed.subclassId || baseAi.subclassId || null,
          skillBadges: oppBadges,
          maxHp: Math.round(safeNum(baseAi.maxHp, 52 + run.round * 7, 30, 5000)),
          scaleMult: endlessMult * ascMult,
          board: buildBoardFromAi(baseAi, db, run.round, rng)
        };
      }
    }


    var candidates = [];
    for (i = 0; i < db.aiBuilds.length; i++) {
      var ai = db.aiBuilds[i];
      if (run.round >= (ai.minRound || 1) && run.round <= (ai.maxRound || 99)) candidates.push(ai);
    }
    var chosen = pickOne(rng, candidates.length ? candidates : db.aiBuilds) || { name: "工坊木偶", classId: "ranger", maxHp: 50, items: [] };
    return {
      source: "ai",
      name: chosen.name,
      title: "競技挑戰者",
      quote: "準備好接招了嗎？",
      avatarKey: "hero_" + (chosen.classId || "ranger"),
      badgeKey: chosen.subclassId && db.subclassBadges ? db.subclassBadges[chosen.subclassId] : null,
      classId: chosen.classId || "ranger",
      subclassId: chosen.subclassId || null,
      skillBadges: [],
      maxHp: Math.round(safeNum(chosen.maxHp, 50 + run.round * 6, 30, 5000)),
      scaleMult: endlessMult * ascMult,
      board: buildBoardFromAi(chosen, db, run.round, rng)
    };
  }


  function resolveRoundAfterBattle(run, db, battleResult) {
    clearUndoStack(run);
    var won = battleResult.winner === "player";
    if (won) run.wins += 1;
    else run.lives = Math.max(0, run.lives - 1);


    run.stats.totalDamage += safeNum(battleResult.playerDamage, 0, 0, 1e9);
    if (battleResult.maxHit > run.stats.maxHit) run.stats.maxHit = battleResult.maxHit;


    var fused = applyPostBattleFusions(run, db);
    run.lastFusions = fused;
    run.stats.totalFusions += fused.length;


    var completedCampaign = !run.endless && run.wins >= run.maxWins;
    var gameOver = run.lives <= 0;


    if (!gameOver && !completedCampaign) {
      run.round += 1;
      if (run.endless) {
        run.endlessScale = Math.round(Math.pow(1.18, Math.max(0, run.round - 18)) * 100) / 100;
      }
      var roundIncome = Math.min(18, 8 + Math.floor(run.round * 0.7)) + (won ? 2 : 1) + safeNum(battleResult.goldEarned, 0, 0, 50);
      run.gold += roundIncome;
      run.shop.rerollCost = 2;
      run.shop.rerollsUsed = 0;
      run.shop.freeRerollUsed = false;
      triggerShopEnterEffects(run, db);
      if (run.round === 8 && !run.subclassId) run.subclassPending = true;
      var doneBadges = Array.isArray(run.skillBadgeRoundsDone) ? run.skillBadgeRoundsDone : [];
      if ((run.round === 3 || run.round === 10) && doneBadges.indexOf(run.round) < 0) {
        rollSkillBadgeOffer(run, db, createRng(run.seed + run.round * 211));
      }
      rollShop(run, db, createRng(run.seed + run.round * 97));
    }


    return {
      won: won,
      fused: fused,
      completedCampaign: completedCampaign,
      gameOver: gameOver,
      subclassPending: run.subclassPending,
      skillBadgePending: run.skillBadgePending
    };
  }


  function enterEndlessMode(run, db) {
    run.endless = true;
    run.round += 1;
    run.endlessScale = Math.round(Math.pow(1.18, Math.max(0, run.round - 18)) * 100) / 100;
    run.gold += 14;
    run.shop.rerollCost = 2;
    run.shop.rerollsUsed = 0;
    run.shop.freeRerollUsed = false;
    rollShop(run, db, createRng(run.seed + run.round * 131));
    return run;
  }


  function serializeRun(run) {
    return deepClone({
      seed: run.seed,
      uidSeq: run.uidSeq,
      classId: run.classId,
      subclassId: run.subclassId,
      subclassPending: run.subclassPending,
      skillBadges: Array.isArray(run.skillBadges) ? run.skillBadges : [],
      skillBadgePending: run.skillBadgePending || null,
      skillBadgeRoundsDone: Array.isArray(run.skillBadgeRoundsDone) ? run.skillBadgeRoundsDone : [],
      round: run.round,
      wins: run.wins,
      maxWins: run.maxWins,
      lives: run.lives,
      maxLives: run.maxLives,
      gold: run.gold,
      endless: run.endless,
      endlessScale: run.endlessScale,
      ascension: run.ascension,
      board: run.board,
      shop: run.shop,
      stats: run.stats
    });
  }


  function deserializeRun(data) {
    if (!data || !data.board) return null;
    var r = deepClone(data);
    r.lastFusions = [];
    r.undoStack = [];
    if (!Array.isArray(r.skillBadges)) r.skillBadges = [];
    if (!Array.isArray(r.skillBadgeRoundsDone)) r.skillBadgeRoundsDone = [];
    if (r.skillBadgePending === undefined) r.skillBadgePending = null;
    if (r.shop && r.shop.freeRerollUsed === undefined) r.shop.freeRerollUsed = false;
    if (r.board && Array.isArray(r.board.items)) {
      for (var i = 0; i < r.board.items.length; i++) ensureItemSockets(r.board.items[i]);
    }
    if (r.board && Array.isArray(r.board.storage)) {
      for (var j = 0; j < r.board.storage.length; j++) {
        if (r.board.storage[j].kind === "item") ensureItemSockets(r.board.storage[j]);
      }
    }
    return r;
  }


  function runHeadlessSim(options) {
    var opts = options || {};
    var totalRuns = safeNum(opts.runs, 200, 1, 500);
    var db = opts.db || mergeDataParts(opts.parts || null);
    var baseSeed = safeNum(opts.seed, 2026, 1, 1e9);
    var sumWins = 0;
    var sumRounds = 0;
    var campaignClears = 0;
    var totalFusions = 0;
    var totalSocketedGems = 0;
    var totalBadgesChosen = 0;
    var maxHit = 0;
    var nanCount = 0;
    var ghostPool = [];


    for (var r = 0; r < totalRuns; r++) {
      var rng = createRng(baseSeed + r * 7919);
      var cls = db.classes[r % db.classes.length];
      var run = createRun(db, { seed: baseSeed + r * 313, classId: cls ? cls.id : "ranger" });
      var safety = 0;
      while (run.lives > 0 && run.wins < run.maxWins && safety < 40) {
        safety += 1;
        if (run.subclassPending && cls && cls.subclasses && cls.subclasses.length > 0) {
          chooseSubclass(run, db, cls.subclasses[r % cls.subclasses.length]);
        }
        if (Array.isArray(run.skillBadgePending) && run.skillBadgePending.length > 0) {
          var chosenB = chooseSkillBadge(run, db, run.skillBadgePending[r % run.skillBadgePending.length]);
          if (chosenB.ok) totalBadgesChosen += 1;
        }
        if (r === 0 && safety === 1) {
          pushUndoSnapshot(run);
          undoLastAction(run);
        }
        for (var oi = 0; oi < run.shop.offers.length; oi++) {
          var of = run.shop.offers[oi];
          if (!of.bought && run.gold >= of.cost) buyOffer(run, db, of.uid);
        }
        var gemsOnBoard = [];
        var targetsOnBoard = [];
        var bi;
        for (bi = 0; bi < run.board.items.length; bi++) {
          var bItem = run.board.items[bi];
          var bDef = db.itemById[bItem.itemId];
          if (!bDef) continue;
          if (bDef.category === "gem" && db.gemEffects[bItem.itemId]) gemsOnBoard.push(bItem);
          else if (getMaxSocketsForItem(bDef) > (bItem.sockets ? bItem.sockets.length : 0)) targetsOnBoard.push(bItem);
        }
        if (gemsOnBoard.length > 0 && targetsOnBoard.length > 0) {
          var sockRes = socketGem(run, db, gemsOnBoard[0].uid, targetsOnBoard[0].uid);
          if (sockRes.ok) totalSocketedGems += 1;
        }
        if (run.board.items.length > 0 && r < 5) {
          findCraftHints(run, db, run.board.items[0].itemId, run.board.items[0].uid);
        }
        var pSnap = {
          name: "模擬玩家",
          classId: run.classId,
          subclassId: run.subclassId,
          skillBadges: run.skillBadges,
          totalFusions: run.stats.totalFusions,
          maxHp: getPlayerMaxHp(run, db),
          board: run.board
        };
        var eSnap = pickOpponent(run, db, ghostPool, rng);
        var battle = createBattle(pSnap, eSnap, db, run.seed + run.round * 17);
        var res = runBattleToEnd(battle);
        if (!Number.isFinite(res.playerDamage) || !Number.isFinite(res.playerHp) || !Number.isFinite(battle.stats.player.dps)) {
          nanCount += 1;
        }
        if (res.maxHit > maxHit) maxHit = res.maxHit;
        ghostPool = pushGhostToPool(ghostPool, createGhostSnapshot(run, db));
        var post = resolveRoundAfterBattle(run, db, res);
        totalFusions += post.fused.length;
        if (post.completedCampaign) {
          campaignClears += 1;
          break;
        }
      }
      sumWins += run.wins;
      sumRounds += run.round;
    }


    return {
      gameId: "backpack",
      runs: totalRuns,
      avgWins: Math.round((sumWins / totalRuns) * 100) / 100,
      avgRounds: Math.round((sumRounds / totalRuns) * 100) / 100,
      winRate: Math.round((campaignClears / totalRuns) * 1000) / 1000,
      totalFusions: totalFusions,
      totalSocketedGems: totalSocketedGems,
      totalBadgesChosen: totalBadgesChosen,
      maxHit: maxHit,
      nanCount: nanCount,
      ghostPoolCount: ghostPool.length
    };
  }


  root.ENGINE_MANIFEST = ENGINE_MANIFEST;
  root.runHeadlessSim = runHeadlessSim;
  root.BACKPACK_ENGINE = {
    STEP_MS: STEP_MS,
    MANIFEST: ENGINE_MANIFEST,
    MAX_UNDO: MAX_UNDO,
    safeNum: safeNum,
    createRng: createRng,
    rotateShapeAndStars: rotateShapeAndStars,
    rotateCells: rotateCells,
    getFallbackData: getFallbackData,
    mergeDataParts: mergeDataParts,
    getMaxSocketsForItem: getMaxSocketsForItem,
    socketGem: socketGem,
    unsocketGem: unsocketGem,
    pushUndoSnapshot: pushUndoSnapshot,
    undoLastAction: undoLastAction,
    clearUndoStack: clearUndoStack,
    buildBoardOccupancy: buildBoardOccupancy,
    canPlaceBag: canPlaceBag,
    canPlaceItem: canPlaceItem,
    placeBag: placeBag,
    placeItem: placeItem,
    removeItemFromBoard: removeItemFromBoard,
    autoPlaceItem: autoPlaceItem,
    autoPlaceBag: autoPlaceBag,
    computeStarLinks: computeStarLinks,
    findFusionLinks: findFusionLinks,
    findCraftHints: findCraftHints,
    applyPostBattleFusions: applyPostBattleFusions,
    getRarityOddsForRound: getRarityOddsForRound,
    createRun: createRun,
    resizeBoard: resizeBoard,
    chooseSubclass: chooseSubclass,
    rollSkillBadgeOffer: rollSkillBadgeOffer,
    chooseSkillBadge: chooseSkillBadge,
    getSkillBadgeMods: getSkillBadgeMods,
    rollShop: rollShop,
    rerollShop: rerollShop,
    buyOffer: buyOffer,
    sellItem: sellItem,
    getPlayerMaxHp: getPlayerMaxHp,
    stashAllItems: stashAllItems,
    getStaminaStats: getStaminaStats,
    createBattle: createBattle,
    stepBattle: stepBattle,
    runBattleToEnd: runBattleToEnd,
    getBattleItemStats: getBattleItemStats,
    createGhostSnapshot: createGhostSnapshot,
    pushGhostToPool: pushGhostToPool,
    pickOpponent: pickOpponent,
    resolveRoundAfterBattle: resolveRoundAfterBattle,
    enterEndlessMode: enterEndlessMode,
    serializeRun: serializeRun,
    deserializeRun: deserializeRun,
    runHeadlessSim: runHeadlessSim
  };
})(typeof window !== "undefined" ? window : globalThis);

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


  function buildDatabase(raw) {
    var db = {
      classes: raw.classes || [],
      subclasses: raw.subclasses || [],
      bags: raw.bags || [],
      items: raw.items || [],
      recipes: raw.recipes || [],
      aiBuilds: raw.aiBuilds || [],
      metaUnlocks: raw.metaUnlocks || [],
      classById: Object.create(null),
      subclassById: Object.create(null),
      bagById: Object.create(null),
      itemById: Object.create(null),
      recipeByPair: Object.create(null),
      isFallback: Boolean(raw.isFallback)
    };
    var i;
    for (i = 0; i < db.classes.length; i++) db.classById[db.classes[i].id] = db.classes[i];
    for (i = 0; i < db.subclasses.length; i++) db.subclassById[db.subclasses[i].id] = db.subclasses[i];
    for (i = 0; i < db.bags.length; i++) db.bagById[db.bags[i].id] = db.bags[i];
    for (i = 0; i < db.items.length; i++) db.itemById[db.items[i].id] = db.items[i];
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
      var dirs = [[1,0],[-1,0],[0,1],[0,-1]];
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


  function placeItem(run, db, itemId, x, y, rot, existingUid) {
    if (!canPlaceItem(run.board, db, itemId, x, y, rot, existingUid)) return null;
    var normRot = ((rot || 0) % 4 + 4) % 4;
    if (existingUid) {
      for (var i = 0; i < run.board.items.length; i++) {
        if (run.board.items[i].uid === existingUid) {
          run.board.items[i].x = x;
          run.board.items[i].y = y;
          run.board.items[i].rot = normRot;
          return run.board.items[i];
        }
      }
    }
    var inst = { uid: existingUid || nextUid(run, "it"), itemId: itemId, x: x, y: y, rot: normRot };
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


  function autoPlaceItem(run, db, itemId, uid) {
    for (var r = 0; r < 4; r++) {
      for (var y = 0; y < run.board.rows; y++) {
        for (var x = 0; x < run.board.cols; x++) {
          if (canPlaceItem(run.board, db, itemId, x, y, r, uid)) {
            return placeItem(run, db, itemId, x, y, r, uid);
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


  function computeStarLinks(board, db) {
    var occ = buildBoardOccupancy(board, db);
    var starMap = Object.create(null);
    var links = [];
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
    return { starMap: starMap, links: links };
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


  function applyPostBattleFusions(run, db) {
    var links = findFusionLinks(run.board, db);
    var fused = [];
    for (var i = 0; i < links.length; i++) {
      var lk = links[i];
      var itA = removeItemFromBoard(run, lk.uidA);
      var itB = removeItemFromBoard(run, lk.uidB);
      if (!itA || !itB) continue;
      var placed = placeItem(run, db, lk.outputId, itA.x, itA.y, itA.rot) || autoPlaceItem(run, db, lk.outputId);
      if (!placed) {
        run.board.storage.push({ uid: nextUid(run, "st"), kind: "item", itemId: lk.outputId });
      }
      fused.push({
        recipeId: lk.recipeId,
        recipeName: lk.recipeName,
        outputId: lk.outputId,
        outputName: db.itemById[lk.outputId] ? db.itemById[lk.outputId].name : lk.outputId,
        tier: lk.tier,
        placedOnBoard: Boolean(placed)
      });
    }
    return fused;
  }


  function getRarityWeights(round) {
    if (round <= 3) return { common: 70, uncommon: 25, rare: 5, epic: 0, legendary: 0 };
    if (round <= 7) return { common: 45, uncommon: 35, rare: 16, epic: 4, legendary: 0 };
    if (round <= 12) return { common: 25, uncommon: 35, rare: 26, epic: 12, legendary: 2 };
    return { common: 15, uncommon: 28, rare: 30, epic: 20, legendary: 7 };
  }


  function weightedPickItem(db, rng, round, classId) {
    var weights = getRarityWeights(round);
    var pool = [];
    var total = 0;
    for (var i = 0; i < db.items.length; i++) {
      var it = db.items[i];
      if ((it.tier || 1) >= 2 && !it.shoppable) continue;
      if (it.classOnly && it.classOnly !== classId) continue;
      var w = weights[it.rarity || "common"] || 10;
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
        var it = weightedPickItem(db, rng, run.round, run.classId);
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


  function rerollShop(run, db, rng) {
    var cost = safeNum(run.shop.rerollCost, 2, 0, 20);
    if (run.gold < cost) return false;
    run.gold -= cost;
    run.shop.rerollsUsed = (run.shop.rerollsUsed || 0) + 1;
    if (run.shop.rerollsUsed >= 3) run.shop.rerollCost = Math.min(5, cost + 1);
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
        return { ok: true, kind: "bag", placed: Boolean(placedBag), id: of.bagId };
      }
      var placedItem = autoPlaceItem(run, db, of.itemId);
      if (!placedItem) run.board.storage.push({ uid: nextUid(run, "st"), kind: "item", itemId: of.itemId });
      return { ok: true, kind: "item", placed: Boolean(placedItem), id: of.itemId };
    }
    return { ok: false, reason: "商品無效" };
  }


  function sellItem(run, db, uid, fromStorage) {
    var def = null;
    if (fromStorage) {
      for (var i = 0; i < run.board.storage.length; i++) {
        if (run.board.storage[i].uid === uid) {
          var st = run.board.storage.splice(i, 1)[0];
          def = st.kind === "bag" ? db.bagById[st.bagId] : db.itemById[st.itemId];
          break;
        }
      }
    } else {
      var rem = removeItemFromBoard(run, uid);
      if (rem) def = db.itemById[rem.itemId];
    }
    if (!def) return 0;
    var refund = Math.max(1, Math.floor(safeNum(def.cost, 2, 1, 50) * 0.5));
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
    run.gold += bonusGold;
    return bonusGold;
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
      shop: { offers: [], rerollCost: 2, rerollsUsed: 0 },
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
      if (!placed) run.board.storage.push({ uid: nextUid(run, "st"), kind: "item", itemId: sub.relicItemId });
    }
    return true;
  }


  function createFighterFromBoard(side, name, classId, subclassId, maxHp, board, db, scaleMult) {
    var mult = safeNum(scaleMult, 1, 0.5, 50);
    var occ = buildBoardOccupancy(board, db);
    var starInfo = computeStarLinks(board, db);
    var hp = Math.round(safeNum(maxHp, 55, 10, 1e6) * mult);
    var f = {
      side: side,
      name: name || (side === "player" ? "玩家" : "對手"),
      classId: classId,
      subclassId: subclassId || null,
      hp: hp,
      maxHp: hp,
      stamina: 5,
      maxStamina: 5,
      staminaRegen: 1.0,
      scaleMult: mult,
      revived: false,
      buffs: Object.create(null),
      items: [],
      itemByUid: Object.create(null)
    };
    var i, k;
    for (i = 0; i < ALL_STATUS_KEYS.length; i++) f.buffs[ALL_STATUS_KEYS[i]] = 0;


    for (i = 0; i < board.bags.length; i++) {
      var bDef = db.bagById[board.bags[i].bagId];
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


    for (i = 0; i < board.items.length; i++) {
      var it = board.items[i];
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
        if (gx >= 0 && gx < board.cols && gy >= 0 && gy < board.rows) {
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
      var rt = {
        uid: it.uid,
        itemId: it.itemId,
        name: def.name,
        category: def.category || "relic",
        cooldown: safeNum(def.cooldown, 0, 0, 30),
        staminaCost: safeNum(def.staminaCost, 0, 0, 5),
        timer: 0,
        speedMult: 1 + speedBonus,
        dmgBonus: 0,
        critBonus: critBonus,
        doubleChance: doubleChance,
        frozenSec: 0,
        starredUids: (starInfo.starMap[it.uid] && starInfo.starMap[it.uid].targets) || [],
        effects: def.effects || [],
        capCounts: Object.create(null)
      };
      f.items.push(rt);
      f.itemByUid[rt.uid] = rt;
    }
    return f;
  }


  function applyEffect(battle, actor, target, itemRt, ef, events, depth) {
    if (!ef || depth > 3) return;
    var p = ef.params || {};
    var mult = actor.scaleMult || 1;
    var eff = ef.effect;
    var tSide = ef.target === "enemy" ? target : actor;
    var amt, st, stacks, i;


    if (eff === "dealDamage") {
      var hitChance = safeNum(1 + actor.buffs.luck * 0.05 - actor.buffs.blind * 0.05, 1, 0.15, 1);
      if (battle.rng() > hitChance) {
        events.push({ t: battle.time, type: "miss", side: actor.side, itemUid: itemRt ? itemRt.uid : null });
        return;
      }
      var baseDmg = (safeNum(p.amount, 0, 0, 1e6) + (itemRt ? itemRt.dmgBonus : 0) + (itemRt && itemRt.category === "weapon" ? actor.buffs.empower : 0)) * mult;
      var critRate = safeNum(0.05 + actor.buffs.luck * 0.03 + (itemRt ? itemRt.critBonus : 0) + safeNum(p.critBonus, 0, 0, 2), 0.05, 0, 3);
      var critMult = 1.5 + Math.max(0, critRate - 1) * 0.5;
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
      events.push({ t: battle.time, type: isCrit ? "crit" : "hit", side: actor.side, target: target.side, amount: amt, blocked: blocked, hpDmg: hpDmg, itemUid: itemRt ? itemRt.uid : null });


      if (hpDmg > 0 && actor.buffs.vamp > 0 && itemRt && itemRt.category === "weapon") {
        var vampHeal = Math.min(hpDmg, actor.buffs.vamp);
        actor.hp = Math.min(actor.maxHp, actor.hp + vampHeal);
        events.push({ t: battle.time, type: "heal", side: actor.side, amount: vampHeal, reason: "vamp" });
      }
      if (itemRt && itemRt.category === "weapon" && target.buffs.thorns > 0) {
        var refl = Math.min(target.buffs.thorns, MAX_DAMAGE);
        var rBlk = Math.min(actor.buffs.block, refl);
        actor.buffs.block -= rBlk;
        actor.hp = Math.max(0, actor.hp - (refl - rBlk));
        events.push({ t: battle.time, type: "thorns", side: target.side, target: actor.side, amount: refl });
      }
      fireTrigger(battle, actor, target, "onHit", itemRt, events, depth + 1);
      fireTrigger(battle, target, actor, "onDamaged", null, events, depth + 1);
      checkLowHpTriggers(battle, target, actor, events, depth + 1);
    } else if (eff === "gainBlock") {
      amt = Math.round(safeNum(p.amount, 0, 0, 1e6) * mult);
      tSide.buffs.block = Math.min(99999, tSide.buffs.block + amt);
      events.push({ t: battle.time, type: "block", side: tSide.side, amount: amt, itemUid: itemRt ? itemRt.uid : null });
    } else if (eff === "heal") {
      amt = Math.round(safeNum(p.amount, 0, 0, 1e6) * mult);
      var healed = Math.min(tSide.maxHp - tSide.hp, amt);
      tSide.hp += healed;
      events.push({ t: battle.time, type: "heal", side: tSide.side, amount: healed, itemUid: itemRt ? itemRt.uid : null });
    } else if (eff === "gainStamina") {
      amt = safeNum(p.amount, 0, 0, 10);
      tSide.stamina = Math.min(tSide.maxStamina, tSide.stamina + amt);
    } else if (eff === "applyBuff" || eff === "applyDebuff") {
      st = p.stat;
      stacks = Math.round(safeNum(p.stacks, 0, 0, 500));
      if (tSide.buffs[st] !== undefined && stacks > 0) {
        tSide.buffs[st] = Math.min(9999, tSide.buffs[st] + stacks);
        events.push({ t: battle.time, type: eff === "applyBuff" ? "buff" : "debuff", side: tSide.side, stat: st, stacks: stacks });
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
      events.push({ t: battle.time, type: "thorns", side: actor.side, target: target.side, amount: amt });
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
    if (key === "vampDrainConvert") {
      var convert = Math.min(actor.buffs.vamp, safeNum(p.amount, 3, 1, 50));
      if (convert > 0) {
        var dmg = Math.round(convert * safeNum(p.mult, 2, 1, 10));
        target.hp = Math.max(0, target.hp - dmg);
        actor.hp = Math.min(actor.maxHp, actor.hp + dmg);
        events.push({ t: battle.time, type: "hit", side: actor.side, target: target.side, amount: dmg, custom: key });
      }
    } else if (key === "poisonDoubleOnThreshold") {
      var th = safeNum(p.threshold, 10, 1, 200);
      if (target.buffs.poison >= th) {
        target.buffs.poison = Math.min(999, Math.round(target.buffs.poison * safeNum(p.mult, 1.5, 1.1, 2)));
        events.push({ t: battle.time, type: "debuff", side: target.side, stat: "poison", stacks: target.buffs.poison, custom: key });
      }
    } else if (key === "phoenixRevive") {
      if (!actor.revived) {
        actor.revived = true;
        var revHp = Math.max(1, Math.round(actor.maxHp * safeNum(p.hpPct, 0.35, 0.1, 0.8)));
        actor.hp = Math.max(actor.hp, revHp);
        actor.buffs.heat += safeNum(p.heat, 4, 0, 50);
        events.push({ t: battle.time, type: "revive", side: actor.side, amount: revHp });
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
        events.push({ t: battle.time, type: "staminaWait", side: actor.side, itemUid: it.uid });
        return false;
      }
      actor.stamina = Math.max(0, actor.stamina - it.staminaCost);
    }
    events.push({ t: battle.time, type: "trigger", side: actor.side, itemUid: it.uid, itemId: it.itemId });
    fireTrigger(battle, actor, target, "onCooldown", it, events, depth);
    for (var i = 0; i < actor.items.length; i++) {
      var watcher = actor.items[i];
      if (watcher.uid === it.uid) continue;
      if (watcher.starredUids.indexOf(it.uid) >= 0) {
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
    var pFighter = createFighterFromBoard("player", playerSnap.name || "冒險者", playerSnap.classId, playerSnap.subclassId, playerSnap.maxHp, playerSnap.board, db, 1);
    var eFighter = createFighterFromBoard("enemy", enemySnap.name || "競技對手", enemySnap.classId, enemySnap.subclassId, enemySnap.maxHp, enemySnap.board, db, enemySnap.scaleMult || 1);
    var battle = {
      seed: seed,
      rng: rng,
      tick: 0,
      time: 0,
      done: false,
      winner: null,
      fatigueTicks: 0,
      player: pFighter,
      enemy: eFighter,
      goldEarned: { player: 0, enemy: 0 },
      stats: { player: { damage: 0, maxHit: 0 }, enemy: { damage: 0, maxHit: 0 } },
      initEvents: []
    };


    var sides = [[pFighter, eFighter], [eFighter, pFighter]];
    for (var s = 0; s < 2; s++) {
      var actor = sides[s][0];
      var opp = sides[s][1];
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


    var pairs = [[battle.player, battle.enemy], [battle.enemy, battle.player]];
    var s, i;
    for (s = 0; s < 2; s++) {
      var f = pairs[s][0];
      var opp = pairs[s][1];
      f.stamina = Math.min(f.maxStamina, f.stamina + f.staminaRegen * DT);
      var globalSpeed = safeNum(1 + f.buffs.heat * 0.04 - f.buffs.cold * 0.03, 1, 0.25, 3.5);
      for (i = 0; i < f.items.length; i++) {
        var it = f.items[i];
        if (it.cooldown <= 0) continue;
        if (it.frozenSec > 0) {
          it.frozenSec = Math.max(0, it.frozenSec - DT);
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
      }
    }


    if (battle.tick % 20 === 0) {
      for (s = 0; s < 2; s++) {
        var bf = pairs[s][0];
        if (bf.buffs.burn > 0) {
          var bDmg = bf.buffs.burn;
          var bBlk = Math.min(bf.buffs.block, bDmg);
          bf.buffs.block -= bBlk;
          bf.hp = Math.max(0, bf.hp - (bDmg - bBlk));
          bf.buffs.burn = Math.max(0, bf.buffs.burn - 1);
          events.push({ t: battle.time, type: "burn", side: bf.side, amount: bDmg });
        }
      }
      if (battle.time >= FATIGUE_START_SEC) {
        battle.fatigueTicks += 1;
        var fatDmg = battle.fatigueTicks * 2;
        battle.player.hp = Math.max(0, battle.player.hp - fatDmg);
        battle.enemy.hp = Math.max(0, battle.enemy.hp - fatDmg);
        events.push({ t: battle.time, type: "fatigue", amount: fatDmg });
      }
    }


    if (battle.tick % 40 === 0) {
      for (s = 0; s < 2; s++) {
        var pf = pairs[s][0];
        if (pf.buffs.poison > 0) {
          pf.hp = Math.max(0, pf.hp - pf.buffs.poison);
          events.push({ t: battle.time, type: "poison", side: pf.side, amount: pf.buffs.poison });
        }
        if (pf.buffs.regen > 0 && pf.hp > 0) {
          var rHeal = Math.min(pf.maxHp - pf.hp, pf.buffs.regen);
          pf.hp += rHeal;
          events.push({ t: battle.time, type: "heal", side: pf.side, amount: rHeal, reason: "regen" });
        }
      }
    }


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
        fireTrigger(battle, battle.player, battle.enemy, "onRoundWin", null, events, 0);
      }
      events.push({ t: battle.time, type: "end", winner: battle.winner });
    }
    return events;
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
      maxHit: battle.stats.player.maxHit
    };
  }


  function getPlayerMaxHp(run, db) {
    var cls = db.classById[run.classId];
    var base = safeNum(cls && cls.baseHp, 55, 20, 200);
    return Math.round(base + (run.round - 1) * 7);
  }


  function createGhostSnapshot(run, db) {
    return {
      id: "g_" + run.seed + "_r" + run.round,
      round: run.round,
      classId: run.classId,
      subclassId: run.subclassId,
      maxHp: getPlayerMaxHp(run, db),
      board: {
        cols: run.board.cols,
        rows: run.board.rows,
        bags: run.board.bags.map(function (b) { return { uid: b.uid, bagId: b.bagId, x: b.x, y: b.y, rot: b.rot }; }),
        items: run.board.items.map(function (it) { return { uid: it.uid, itemId: it.itemId, x: it.x, y: it.y, rot: it.rot }; })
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


  function buildBoardFromAi(ai, db) {
    var board = { cols: 7, rows: 5, bags: [], items: [], storage: [] };
    var defaultBag = db.bags[0] ? db.bags[0].id : "bag_leather";
    board.bags.push({ uid: "ab1", bagId: defaultBag, x: 1, y: 1, rot: 0 });
    board.bags.push({ uid: "ab2", bagId: defaultBag, x: 3, y: 1, rot: 0 });
    board.bags.push({ uid: "ab3", bagId: defaultBag, x: 1, y: 3, rot: 0 });
    board.bags.push({ uid: "ab4", bagId: defaultBag, x: 3, y: 3, rot: 0 });
    var src = ai.items || [];
    for (var i = 0; i < src.length; i++) {
      if (db.itemById[src[i].itemId]) {
        board.items.push({ uid: "ai_it_" + i, itemId: src[i].itemId, x: src[i].x, y: src[i].y, rot: src[i].rot || 0 });
      }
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
    if (matchedGhosts.length > 0 && rng() < 0.45) {
      var gh = pickOne(rng, matchedGhosts);
      return {
        source: "ghost",
        name: "幽靈旅人 R" + gh.round,
        classId: gh.classId || "ranger",
        subclassId: gh.subclassId || null,
        maxHp: gh.maxHp || getPlayerMaxHp(run, db),
        scaleMult: endlessMult * ascMult,
        board: gh.board
      };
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
      classId: chosen.classId || "ranger",
      subclassId: chosen.subclassId || null,
      maxHp: Math.round(safeNum(chosen.maxHp, 50 + run.round * 6, 30, 5000)),
      scaleMult: endlessMult * ascMult,
      board: buildBoardFromAi(chosen, db)
    };
  }


  function resolveRoundAfterBattle(run, db, battleResult) {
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
      triggerShopEnterEffects(run, db);
      if (run.round === 8 && !run.subclassId) run.subclassPending = true;
      rollShop(run, db, createRng(run.seed + run.round * 97));
    }


    return {
      won: won,
      fused: fused,
      completedCampaign: completedCampaign,
      gameOver: gameOver,
      subclassPending: run.subclassPending
    };
  }


  function enterEndlessMode(run, db) {
    run.endless = true;
    run.round += 1;
    run.endlessScale = Math.round(Math.pow(1.18, Math.max(0, run.round - 18)) * 100) / 100;
    run.gold += 14;
    run.shop.rerollCost = 2;
    run.shop.rerollsUsed = 0;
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
    return r;
  }


  function runHeadlessSim(options) {
    var opts = options || {};
    var totalRuns = safeNum(opts.runs, 50, 1, 500);
    var db = opts.db || mergeDataParts(opts.parts || null);
    var baseSeed = safeNum(opts.seed, 2026, 1, 1e9);
    var sumWins = 0;
    var sumRounds = 0;
    var campaignClears = 0;
    var totalFusions = 0;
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
        for (var oi = 0; oi < run.shop.offers.length; oi++) {
          var of = run.shop.offers[oi];
          if (!of.bought && run.gold >= of.cost) buyOffer(run, db, of.uid);
        }
        var pSnap = { name: "模擬玩家", classId: run.classId, subclassId: run.subclassId, maxHp: getPlayerMaxHp(run, db), board: run.board };
        var eSnap = pickOpponent(run, db, ghostPool, rng);
        var battle = createBattle(pSnap, eSnap, db, run.seed + run.round * 17);
        var res = runBattleToEnd(battle);
        if (!Number.isFinite(res.playerDamage) || !Number.isFinite(res.playerHp)) nanCount += 1;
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
    safeNum: safeNum,
    createRng: createRng,
    rotateShapeAndStars: rotateShapeAndStars,
    rotateCells: rotateCells,
    getFallbackData: getFallbackData,
    mergeDataParts: mergeDataParts,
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
    applyPostBattleFusions: applyPostBattleFusions,
    createRun: createRun,
    resizeBoard: resizeBoard,
    chooseSubclass: chooseSubclass,
    rollShop: rollShop,
    rerollShop: rerollShop,
    buyOffer: buyOffer,
    sellItem: sellItem,
    getPlayerMaxHp: getPlayerMaxHp,
    createBattle: createBattle,
    stepBattle: stepBattle,
    runBattleToEnd: runBattleToEnd,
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

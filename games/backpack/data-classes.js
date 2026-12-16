window.RL_REGISTER("backpack", "classes", {
  schemaVersion: 1,
  classes: [
    {
      id: "ranger",
      name: "遊俠",
      title: "林間獵手",
      baseHp: 56,
      baseGold: 12,
      starterBagId: "bag_leather",
      starterItems: ["bp01", "bp24"],
      desc: "擅長幸運暴擊與劇毒陷阱，開戰獲得 2 層幸運。",
      passive: {
        trigger: "onBattleStart",
        condition: null,
        target: "self",
        effect: "applyBuff",
        params: { stat: "luck", stacks: 2 },
        stacking: "add",
        cap: 1
      },
      subclasses: ["ranger_sniper", "ranger_venom"]
    },
    {
      id: "berserker",
      name: "狂戰士",
      title: "赤鐵猛將",
      baseHp: 66,
      baseGold: 12,
      starterBagId: "bag_armor",
      starterItems: ["bp02", "bp13"],
      desc: "高血量前排工匠，擅長鍛造強化與重甲反傷，開戰獲得 10 護甲。",
      passive: {
        trigger: "onBattleStart",
        condition: null,
        target: "self",
        effect: "gainBlock",
        params: { amount: 10 },
        stacking: "add",
        cap: 1
      },
      subclasses: ["berserker_smith", "berserker_thorn"]
    },
    {
      id: "alchemist",
      name: "煉金術師",
      title: "秘藥調配師",
      baseHp: 58,
      baseGold: 13,
      starterBagId: "bag_herb",
      starterItems: ["bp31", "bp25"],
      desc: "擅長藥水連鎖與食物加速，開戰獲得 2 層回復。",
      passive: {
        trigger: "onBattleStart",
        condition: null,
        target: "self",
        effect: "applyBuff",
        params: { stat: "regen", stacks: 2 },
        stacking: "add",
        cap: 1
      },
      subclasses: ["alchemist_chain", "alchemist_chef"]
    },
    {
      id: "reaper",
      name: "收割者",
      title: "暗影渡魂者",
      baseHp: 60,
      baseGold: 12,
      starterBagId: "bag_vamp",
      starterItems: ["bp03", "bp14"],
      desc: "掌控鮮血吸取與極寒控場，開戰獲得 2 層吸血。",
      passive: {
        trigger: "onBattleStart",
        condition: null,
        target: "self",
        effect: "applyBuff",
        params: { stat: "vamp", stacks: 2 },
        stacking: "add",
        cap: 1
      },
      subclasses: ["reaper_blood", "reaper_frost"]
    },
    {
      id: "pyromancer",
      name: "火法師",
      title: "爐火喚炎師",
      baseHp: 54,
      baseGold: 13,
      starterBagId: "bag_flame",
      starterItems: ["bp04", "bp38"],
      desc: "操控熾焰燃燒與加速星火，開戰獲得 3 層加速。",
      passive: {
        trigger: "onBattleStart",
        condition: null,
        target: "self",
        effect: "applyBuff",
        params: { stat: "heat", stacks: 3 },
        stacking: "add",
        cap: 1
      },
      subclasses: ["pyro_inferno", "pyro_star"]
    }
  ],
  subclasses: [
    {
      id: "ranger_sniper",
      classId: "ranger",
      name: "暴擊神射手",
      relicItemId: "bp59",
      desc: "獲得「鷹眼星徽」，大幅提升幸運與星位武器傷害，高幸運時觸發連環暴擊加速。"
    },
    {
      id: "ranger_venom",
      classId: "ranger",
      name: "劇毒陷阱師",
      relicItemId: "bp60",
      desc: "獲得「蛇牙毒匣」，快速累積敵人劇毒並在毒層達標時爆發翻倍。"
    },
    {
      id: "berserker_smith",
      classId: "berserker",
      name: "鍛造鐵匠",
      relicItemId: "bp61",
      desc: "獲得「矮人鍛錘印」，開戰強化周圍武器傷害與冷卻速度。"
    },
    {
      id: "berserker_thorn",
      classId: "berserker",
      name: "反傷重甲戰神",
      relicItemId: "bp62",
      desc: "獲得「鋼棘戰徽」，堆疊高額護甲與荊棘，將敵人攻勢反彈致死。"
    },
    {
      id: "alchemist_chain",
      classId: "alchemist",
      name: "連鎖藥劑師",
      relicItemId: "bp63",
      desc: "獲得「玻璃蒸餾瓶」，星位物品觸發時連鎖再次觸發周圍藥水與遺物。"
    },
    {
      id: "alchemist_chef",
      classId: "alchemist",
      name: "暴食加速廚師",
      relicItemId: "bp64",
      desc: "獲得「黃金湯勺徽」，食物觸發時提供加速、耐力與持續回血。"
    },
    {
      id: "reaper_blood",
      classId: "reaper",
      name: "吸血死神",
      relicItemId: "bp65",
      desc: "獲得「緋紅契約書」，將吸血疊層轉化為真實吸取傷害並回復生命。"
    },
    {
      id: "reaper_frost",
      classId: "reaper",
      name: "冰霜控場術士",
      relicItemId: "bp66",
      desc: "獲得「永凍冰核」，施加大量寒冷並凍結敵人武器冷卻。"
    },
    {
      id: "pyro_inferno",
      classId: "pyromancer",
      name: "燃燒爆炎師",
      relicItemId: "bp67",
      desc: "獲得「熾焰火種」，施加大量燃燒並在瀕死時以鳳凰烈焰重生一次。"
    },
    {
      id: "pyro_star",
      classId: "pyromancer",
      name: "幸運星火術士",
      relicItemId: "bp68",
      desc: "獲得「星火占卜球」，星位觸發時疊加幸運與加速並觸發星火爆發。"
    }
  ],
  bags: [
    {
      id: "bag_leather",
      name: "冒險皮革袋",
      cost: 4,
      rarity: "common",
      shape: [[0, 0], [1, 0], [0, 1], [1, 1]],
      bonus: { stat: "luck", stacks: 1 },
      desc: "經典 2×2 皮革袋，開戰額外獲得 1 層幸運。"
    },
    {
      id: "bag_stamina",
      name: "青藤耐力袋",
      cost: 5,
      rarity: "common",
      shape: [[0, 0], [1, 0]],
      bonus: { staminaRegen: 0.3 },
      desc: "輕巧 1×2 編織袋，每秒額外回復 0.30 耐力。"
    },
    {
      id: "bag_haste",
      name: "疾風腰囊",
      cost: 6,
      rarity: "uncommon",
      shape: [[0, 0], [0, 1], [1, 1]],
      bonus: { speedPct: 0.14 },
      desc: "L 型風紋袋，袋內裝備冷卻速度 +14%。"
    },
    {
      id: "bag_armor",
      name: "鐵鉚護甲袋",
      cost: 5,
      rarity: "common",
      shape: [[0, 0], [1, 0], [0, 1], [1, 1]],
      bonus: { block: 8 },
      desc: "堅固 2×2 護甲袋，開戰獲得 8 點護甲。"
    },
    {
      id: "bag_venom",
      name: "蛇皮毒囊袋",
      cost: 6,
      rarity: "uncommon",
      shape: [[0, 0], [1, 0]],
      bonus: { speedPct: 0.08, stat: "empower", stacks: 1 },
      desc: "1×2 獵手毒囊，袋內裝備加速 8% 且開戰 +1 激怒。"
    },
    {
      id: "bag_vamp",
      name: "緋紅吸血袋",
      cost: 6,
      rarity: "uncommon",
      shape: [[0, 0], [0, 1], [1, 1]],
      bonus: { stat: "vamp", stacks: 2 },
      desc: "L 型暗紅絨袋，開戰獲得 2 層吸血。"
    },
    {
      id: "bag_crit",
      name: "鷹眼暴擊袋",
      cost: 7,
      rarity: "rare",
      shape: [[0, 0], [1, 0]],
      bonus: { critPct: 0.18 },
      desc: "1×2 精準箭袋，袋內裝備暴擊率 +18%。"
    },
    {
      id: "bag_double",
      name: "迴響雙觸袋",
      cost: 8,
      rarity: "epic",
      shape: [[0, 0], [1, 0], [0, 1]],
      bonus: { doubleTrigger: 0.16 },
      desc: "L 型符文魔袋，袋內裝備有 16% 機率雙倍觸發。"
    },
    {
      id: "bag_merchant",
      name: "降價行商袋",
      cost: 6,
      rarity: "rare",
      shape: [[0, 0], [1, 0], [0, 1], [1, 1]],
      bonus: { shopDiscount: 0.12 },
      desc: "2×2 金邊商袋，商店所有商品額外享 12% 折扣。"
    },
    {
      id: "bag_herb",
      name: "草藥滋養袋",
      cost: 5,
      rarity: "common",
      shape: [[0, 0], [1, 0]],
      bonus: { stat: "regen", stacks: 2 },
      desc: "1×2 藥草香囊，開戰獲得 2 層回復。"
    },
    {
      id: "bag_flame",
      name: "爐火加速袋",
      cost: 6,
      rarity: "uncommon",
      shape: [[0, 0], [1, 0], [1, 1]],
      bonus: { stat: "heat", stacks: 3 },
      desc: "L 型耐熱火袋，開戰獲得 3 層加速。"
    },
    {
      id: "bag_vital",
      name: "巨木活力袋",
      cost: 7,
      rarity: "rare",
      shape: [[0, 0], [1, 0], [0, 1], [1, 1]],
      bonus: { maxHp: 14, stat: "thorns", stacks: 2 },
      desc: "2×2 古樹行囊，最大生命 +14 且開戰 +2 荊棘。"
    }
  ]
});

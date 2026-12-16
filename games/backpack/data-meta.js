window.RL_REGISTER("backpack", "meta", {
  schemaVersion: 1,
  recipes: [
    { id: "rc01", name: "鋼刃淬火", inputs: ["bp01", "bp38"], output: "bp69", tier: 2 },
    { id: "rc02", name: "熔岩鑄斧", inputs: ["bp02", "bp39"], output: "bp70", tier: 2 },
    { id: "rc03", name: "淬毒幽刃", inputs: ["bp03", "bp32"], output: "bp71", tier: 2 },
    { id: "rc04", name: "赤炎槍鑄", inputs: ["bp04", "bp27"], output: "bp72", tier: 2 },
    { id: "rc05", name: "星辰弓藝", inputs: ["bp05", "bp44"], output: "bp73", tier: 2 },
    { id: "rc06", name: "血月祭刃", inputs: ["bp07", "bp43"], output: "bp74", tier: 2 },
    { id: "rc07", name: "永霜寒斧", inputs: ["bp08", "bp40"], output: "bp75", tier: 2 },
    { id: "rc08", name: "疾風細劍", inputs: ["bp09", "bp42"], output: "bp76", tier: 2 },
    { id: "rc09", name: "棘甲鍛造", inputs: ["bp13", "bp14"], output: "bp77", tier: 2 },
    { id: "rc10", name: "聖光鎖甲", inputs: ["bp16", "bp37"], output: "bp78", tier: 2 },
    { id: "rc11", name: "月影魔鏡", inputs: ["bp19", "bp21"], output: "bp79", tier: 2 },
    { id: "rc12", name: "紅莓秘釀", inputs: ["bp25", "bp31"], output: "bp80", tier: 2 },
    { id: "rc13", name: "黃金果昔", inputs: ["bp24", "bp33"], output: "bp81", tier: 2 },
    { id: "rc14", name: "龍焰權杖", inputs: ["bp52", "bp55"], output: "bp82", tier: 2 },
    { id: "rc15", name: "極寒王杖", inputs: ["bp53", "bp36"], output: "bp83", tier: 2 },
    { id: "rc16", name: "黏寶加冕", inputs: ["bp58", "bp28"], output: "bp84", tier: 2 },
    { id: "rc17", name: "星界聖劍", inputs: ["bp69", "bp45"], output: "bp85", tier: 3 },
    { id: "rc18", name: "鳳凰焚天", inputs: ["bp70", "bp23"], output: "bp86", tier: 3 },
    { id: "rc19", name: "噬魂鐮刀", inputs: ["bp71", "bp74"], output: "bp87", tier: 3 },
    { id: "rc20", name: "泰坦神鎧", inputs: ["bp77", "bp78"], output: "bp88", tier: 3 },
    { id: "rc21", name: "冰火法典", inputs: ["bp82", "bp83"], output: "bp89", tier: 3 },
    { id: "rc22", name: "豐饒聖杯", inputs: ["bp80", "bp81"], output: "bp90", tier: 3 },
    { id: "rc23", name: "破甲鍛鋼", inputs: ["bp12", "bp38"], output: "bp69", tier: 2 },
    { id: "rc24", name: "鍛錘淬火", inputs: ["bp10", "bp39"], output: "bp70", tier: 2 },
    { id: "rc25", name: "毒蛙秘刃", inputs: ["bp11", "bp56"], output: "bp71", tier: 2 },
    { id: "rc26", name: "狂血彎刀", inputs: ["bp07", "bp35"], output: "bp74", tier: 2 },
    { id: "rc27", name: "霜甲重鑄", inputs: ["bp20", "bp34"], output: "bp77", tier: 2 },
    { id: "rc28", name: "自然秘釀", inputs: ["bp54", "bp31"], output: "bp80", tier: 2 },
    { id: "rc29", name: "星弓神鍛", inputs: ["bp73", "bp45"], output: "bp85", tier: 3 },
    { id: "rc30", name: "黏王豐饒", inputs: ["bp84", "bp45"], output: "bp90", tier: 3 }
  ],
  aiBuilds: [
    {
      id: "ai01", name: "林間見習遊俠", minRound: 1, maxRound: 3, classId: "ranger", maxHp: 52,
      items: [{ itemId: "bp01", x: 1, y: 1, rot: 0 }, { itemId: "bp24", x: 2, y: 1, rot: 0 }, { itemId: "bp25", x: 2, y: 2, rot: 0 }]
    },
    {
      id: "ai02", name: "工坊鐵斧學徒", minRound: 1, maxRound: 4, classId: "berserker", maxHp: 60,
      items: [{ itemId: "bp02", x: 1, y: 1, rot: 0 }, { itemId: "bp15", x: 3, y: 1, rot: 0 }, { itemId: "bp26", x: 2, y: 2, rot: 0 }]
    },
    {
      id: "ai03", name: "草藥行商學徒", minRound: 2, maxRound: 5, classId: "alchemist", maxHp: 62,
      items: [{ itemId: "bp03", x: 1, y: 1, rot: 0 }, { itemId: "bp31", x: 2, y: 1, rot: 0 }, { itemId: "bp32", x: 3, y: 1, rot: 0 }, { itemId: "bp25", x: 1, y: 2, rot: 0 }]
    },
    {
      id: "ai04", name: "暗巷收割學徒", minRound: 3, maxRound: 6, classId: "reaper", maxHp: 68,
      items: [{ itemId: "bp07", x: 1, y: 1, rot: 0 }, { itemId: "bp08", x: 2, y: 1, rot: 0 }, { itemId: "bp14", x: 4, y: 1, rot: 0 }, { itemId: "bp24", x: 2, y: 2, rot: 0 }]
    },
    {
      id: "ai05", name: "爐火見習法師", minRound: 4, maxRound: 7, classId: "pyromancer", maxHp: 72,
      items: [{ itemId: "bp04", x: 1, y: 1, rot: 0 }, { itemId: "bp27", x: 2, y: 1, rot: 0 }, { itemId: "bp39", x: 2, y: 2, rot: 0 }, { itemId: "bp17", x: 3, y: 1, rot: 0 }]
    },
    {
      id: "ai06", name: "幸運箭雨射手", minRound: 6, maxRound: 10, classId: "ranger", maxHp: 92,
      items: [{ itemId: "bp73", x: 1, y: 1, rot: 0 }, { itemId: "bp46", x: 2, y: 1, rot: 0 }, { itemId: "bp24", x: 3, y: 1, rot: 0 }, { itemId: "bp57", x: 3, y: 2, rot: 0 }]
    },
    {
      id: "ai07", name: "劇毒沼澤獵手", minRound: 6, maxRound: 10, classId: "ranger", maxHp: 94,
      items: [{ itemId: "bp71", x: 1, y: 1, rot: 0 }, { itemId: "bp11", x: 2, y: 1, rot: 0 }, { itemId: "bp56", x: 2, y: 2, rot: 0 }, { itemId: "bp41", x: 1, y: 2, rot: 0 }, { itemId: "bp16", x: 4, y: 1, rot: 0 }]
    },
    {
      id: "ai08", name: "赤鐵鍛造大師", minRound: 7, maxRound: 11, classId: "berserker", maxHp: 108,
      items: [{ itemId: "bp69", x: 1, y: 1, rot: 0 }, { itemId: "bp10", x: 2, y: 1, rot: 0 }, { itemId: "bp13", x: 4, y: 1, rot: 0 }, { itemId: "bp24", x: 1, y: 3, rot: 0 }]
    },
    {
      id: "ai09", name: "荊棘堡壘戰神", minRound: 8, maxRound: 12, classId: "berserker", maxHp: 116,
      items: [{ itemId: "bp77", x: 1, y: 1, rot: 0 }, { itemId: "bp62", x: 3, y: 1, rot: 0 }, { itemId: "bp06", x: 3, y: 2, rot: 0 }, { itemId: "bp34", x: 5, y: 1, rot: 0 }]
    },
    {
      id: "ai10", name: "秘藥連鎖大師", minRound: 9, maxRound: 13, classId: "alchemist", maxHp: 114,
      items: [{ itemId: "bp80", x: 1, y: 1, rot: 0 }, { itemId: "bp81", x: 2, y: 1, rot: 0 }, { itemId: "bp63", x: 4, y: 1, rot: 0 }, { itemId: "bp54", x: 5, y: 1, rot: 0 }]
    },
    {
      id: "ai11", name: "鮮血鐮刀死神", minRound: 10, maxRound: 14, classId: "reaper", maxHp: 126,
      items: [{ itemId: "bp74", x: 1, y: 1, rot: 0 }, { itemId: "bp65", x: 2, y: 1, rot: 0 }, { itemId: "bp49", x: 3, y: 1, rot: 0 }, { itemId: "bp79", x: 4, y: 1, rot: 0 }]
    },
    {
      id: "ai12", name: "極地寒霜術士", minRound: 11, maxRound: 15, classId: "reaper", maxHp: 130,
      items: [{ itemId: "bp83", x: 1, y: 1, rot: 0 }, { itemId: "bp75", x: 2, y: 1, rot: 0 }, { itemId: "bp66", x: 2, y: 2, rot: 0 }, { itemId: "bp20", x: 4, y: 1, rot: 0 }]
    },
    {
      id: "ai13", name: "爆炎鳳凰魔導", minRound: 12, maxRound: 16, classId: "pyromancer", maxHp: 136,
      items: [{ itemId: "bp82", x: 1, y: 1, rot: 0 }, { itemId: "bp72", x: 2, y: 1, rot: 0 }, { itemId: "bp67", x: 3, y: 1, rot: 0 }, { itemId: "bp50", x: 3, y: 2, rot: 0 }]
    },
    {
      id: "ai14", name: "聖劍破曉冠軍", minRound: 14, maxRound: 99, classId: "ranger", maxHp: 158,
      items: [{ itemId: "bp85", x: 1, y: 1, rot: 0 }, { itemId: "bp59", x: 2, y: 1, rot: 0 }, { itemId: "bp78", x: 4, y: 1, rot: 0 }, { itemId: "bp90", x: 2, y: 2, rot: 0 }]
    },
    {
      id: "ai15", name: "冰火不朽傳說", minRound: 16, maxRound: 99, classId: "pyromancer", maxHp: 176,
      items: [{ itemId: "bp86", x: 1, y: 1, rot: 0 }, { itemId: "bp89", x: 3, y: 1, rot: 0 }, { itemId: "bp88", x: 4, y: 1, rot: 0 }, { itemId: "bp84", x: 1, y: 3, rot: 0 }]
    }
  ],
  metaUnlocks: [
    { id: "mu01", name: "工坊黃金錢袋", cost: 40, desc: "每局起始金幣 +2。" },
    { id: "mu02", name: "行商貴賓卡", cost: 60, desc: "每回合第一次重抽商店免費。" },
    { id: "mu03", name: "工匠藍圖集", cost: 80, desc: "商店稀有裝備出現權重提升 10%。" },
    { id: "mu04", name: "星界擴充腰帶", cost: 120, desc: "開局額外獲贈一個青藤耐力袋。" },
    { id: "mu05", name: "冠軍飛升徽章", cost: 160, desc: "解鎖段位飛升 1–10 階挑戰。" }
  ]
});

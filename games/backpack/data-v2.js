window.RL_REGISTER("backpack", "v2_ext", {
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


  spriteOverrides: {
    bp02: "ic_greatsword",
    bp04: "ic_spear",
    bp05: "ic_hammer",
    bp06: "ic_rapier",
    bp08: "ic_spear",
    bp12: "ic_greatsword",
    bp15: "ic_hammer",
    bp16: "ic_rapier",
    bp19: "ic_cloak",
    bp20: "ic_boots",
    bp22: "ic_cloak",
    bp25: "ic_bread",
    bp27: "ic_chili",
    bp28: "ic_ham",
    bp30: "ic_bread",
    bp43: "ic_amethyst",
    bp45: "ic_diamond",
    bp48: "ic_quiver",
    bp52: "ic_cauldron",
    bp55: "ic_lantern",
    bp57: "ic_cat",
    bp58: "ic_chalice",
    bp69: "ic_greatsword",
    bp71: "ic_rapier",
    bp73: "ic_hammer",
    bp75: "ic_spear",
    bp78: "ic_chalice",
    bp82: "ic_cauldron",
    bp85: "ic_lantern",
    bp88: "ic_cat",
    bp89: "ic_greatsword",
    bp90: "ic_chalice"
  },


  subclassBadges: {
    ranger_sniper: "sub_sniper",
    ranger_venom: "sub_venom",
    berserker_smith: "sub_smith",
    berserker_thorn: "sub_thorns",
    alchemist_chain: "sub_alch",
    alchemist_chef: "sub_chef",
    reaper_blood: "sub_blood",
    reaper_frost: "sub_frost",
    pyro_inferno: "sub_inferno",
    pyro_star: "sub_astral"
  },


  gemEffects: {
    bp38: {
      id: "bp38",
      name: "粗鍛磨刀石",
      color: "#b0b8c1",
      shortLabel: "銳刃",
      weaponDesc: "鑲嵌武器：傷害 +3、暴擊率 +6%",
      armorDesc: "鑲嵌護甲：開戰護甲 +6、荊棘 +2",
      weapon: { damageBonus: 3, critChance: 0.06 },
      armor: { startBlock: 6, startThorns: 2 }
    },
    bp39: {
      id: "bp39",
      name: "熾焰紅寶石",
      color: "#e05246",
      shortLabel: "熾焰",
      weaponDesc: "鑲嵌武器：攻擊 +2、命中附加灼燒 +2",
      armorDesc: "鑲嵌護甲：開戰護甲 +8、再生 +2",
      weapon: { damageBonus: 2, burnOnHit: 2 },
      armor: { startBlock: 8, startRegen: 2 }
    },
    bp40: {
      id: "bp40",
      name: "蒼藍冰晶石",
      color: "#4da3e8",
      shortLabel: "冰晶",
      weaponDesc: "鑲嵌武器：命中附加寒冷 +2、冷卻加速 +8%",
      armorDesc: "鑲嵌護甲：開戰護甲 +10、賦予敵方寒冷 +3",
      weapon: { chillOnHit: 2, hastePct: 0.08 },
      armor: { startBlock: 10, startEnemyChill: 3 }
    },
    bp41: {
      id: "bp41",
      name: "翠毒祖母綠",
      color: "#45b36b",
      shortLabel: "翠毒",
      weaponDesc: "鑲嵌武器：命中附加中毒 +2、命中吸血 +1",
      armorDesc: "鑲嵌護甲：開戰再生 +3、護甲 +6",
      weapon: { poisonOnHit: 2, lifestealOnHit: 1 },
      armor: { startRegen: 3, startBlock: 6 }
    },
    bp42: {
      id: "bp42",
      name: "琥珀疾風石",
      color: "#e6a83a",
      shortLabel: "疾風",
      weaponDesc: "鑲嵌武器：冷卻加速 +15%、命中回耐 +0.25",
      armorDesc: "鑲嵌護甲：全場冷卻加速 +6%、開戰幸運 +2",
      weapon: { hastePct: 0.15, staminaOnHit: 0.25 },
      armor: { teamHastePct: 0.06, startLuck: 2 }
    },
    bp43: {
      id: "bp43",
      name: "血月紫水晶",
      color: "#9f5be0",
      shortLabel: "血月",
      weaponDesc: "鑲嵌武器：命中吸血 +3、暴擊率 +10%",
      armorDesc: "鑲嵌護甲：開戰吸血 +3、最大生命 +14",
      weapon: { lifestealOnHit: 3, critChance: 0.10 },
      armor: { startVamp: 3, maxHpBonus: 14 }
    },
    bp44: {
      id: "bp44",
      name: "招財黃水晶",
      color: "#f2c94c",
      shortLabel: "招財",
      weaponDesc: "鑲嵌武器：暴擊率 +8%、勝場金幣 +2",
      armorDesc: "鑲嵌護甲：開戰幸運 +3、勝場金幣 +2",
      weapon: { critChance: 0.08, bonusGoldOnWin: 2 },
      armor: { startLuck: 3, bonusGoldOnWin: 2 }
    },
    bp45: {
      id: "bp45",
      name: "星輝白鑽石",
      color: "#e8f4ff",
      shortLabel: "星鑽",
      weaponDesc: "鑲嵌武器：傷害 +5、暴擊率 +14%、冷卻加速 +10%",
      armorDesc: "鑲嵌護甲：開戰護甲 +15、再生 +3、最大生命 +18",
      weapon: { damageBonus: 5, critChance: 0.14, hastePct: 0.10 },
      armor: { startBlock: 15, startRegen: 3, maxHpBonus: 18 }
    }
  },


  skillBadges: [
    {
      id: "sb01",
      name: "雙刃共振",
      tier: "early",
      classHint: "ranger",
      iconKey: "sb_twin_blade",
      accent: "#5e9e68",
      desc: "所有武器冷卻加速 +14%，每次武器觸發有 25% 機率獲得 1 層幸運。",
      modifiers: { weaponHastePct: 0.14, weaponLuckChance: 0.25 }
    },
    {
      id: "sb02",
      name: "劇毒催化",
      tier: "early",
      classHint: "ranger",
      iconKey: "sb_venom_catalyst",
      accent: "#4da85b",
      desc: "開戰賦予敵方 3 層中毒；敵方每有 1 層中毒，我方傷害 +2%（上限 +40%）。",
      modifiers: { startEnemyPoison: 3, damagePerEnemyPoison: 0.02, damagePerEnemyPoisonCap: 0.40 }
    },
    {
      id: "sb03",
      name: "鐵壁反震",
      tier: "early",
      classHint: "berserker",
      iconKey: "sb_iron_thorns",
      accent: "#c27a3d",
      desc: "開戰獲得 18 護甲與 4 層荊棘，每件護甲觸發時額外 +3 護甲。",
      modifiers: { startBlock: 18, startThorns: 4, bonusBlockOnArmorTrigger: 3 }
    },
    {
      id: "sb04",
      name: "秘藥虹吸",
      tier: "early",
      classHint: "alchemist",
      iconKey: "sb_elixir_siphon",
      accent: "#60a8a3",
      desc: "藥水冷卻加速 +15%，每次觸發額外回復 6 生命並獲得 2 層再生。",
      modifiers: { potionHastePct: 0.15, potionHealBonus: 6, potionRegenBonus: 2 }
    },
    {
      id: "sb05",
      name: "鳳凰餘燼",
      tier: "early",
      classHint: "pyromancer",
      iconKey: "sb_phoenix_ember",
      accent: "#d95b38",
      desc: "開戰賦予敵方 4 層灼燒，所有灼燒傷害提升 +35%。",
      modifiers: { startEnemyBurn: 4, burnDamageMult: 1.35 }
    },
    {
      id: "sb06",
      name: "極地凍結",
      tier: "early",
      classHint: "reaper",
      iconKey: "sb_arctic_freeze",
      accent: "#4c96d7",
      desc: "開戰賦予敵方 4 層寒冷，寒冷造成的減速效果額外提高 +15%。",
      modifiers: { startEnemyChill: 4, chillSlowBonus: 0.15 }
    },
    {
      id: "sb07",
      name: "鮮血狂潮",
      tier: "early",
      classHint: "reaper",
      iconKey: "sb_blood_tide",
      accent: "#9e496e",
      desc: "開戰獲得 4 層吸血；當生命低於 50% 時，全體裝備冷卻加速 +22%。",
      modifiers: { startVamp: 4, lowHpHastePct: 0.22 }
    },
    {
      id: "sb08",
      name: "黃金行商",
      tier: "early",
      classHint: "all",
      iconKey: "sb_golden_merchant",
      accent: "#d6a438",
      desc: "每回合進商店額外獲得 +3 金幣，且該回合首次重抽商店免費。",
      modifiers: { shopBonusGold: 3, freeFirstReroll: 1 }
    },
    {
      id: "sb09",
      name: "寶石共鳴",
      tier: "any",
      classHint: "all",
      iconKey: "sb_gem_resonance",
      accent: "#72a6d6",
      desc: "每鑲嵌 1 顆寶石，全隊裝備冷卻加速 +5%，並於開戰獲得 +4 護甲。",
      modifiers: { hastePerSocketedGem: 0.05, blockPerSocketedGem: 4 }
    },
    {
      id: "sb10",
      name: "美食盛宴",
      tier: "any",
      classHint: "alchemist",
      iconKey: "sb_gourmet_feast",
      accent: "#cf8b4a",
      desc: "食物類裝備冷卻加速 +20%，每次觸發額外回復 0.35 耐力與 3 生命。",
      modifiers: { foodHastePct: 0.20, foodStaminaBonus: 0.35, foodHealBonus: 3 }
    },
    {
      id: "sb11",
      name: "致命鷹眼",
      tier: "late",
      classHint: "ranger",
      iconKey: "sb_hawkeye",
      accent: "#4e8c5b",
      desc: "所有攻擊暴擊率 +16%，暴擊傷害倍率由 1.6× 提升至 1.95×。",
      modifiers: { critChanceBonus: 0.16, critMultOverride: 1.95 }
    },
    {
      id: "sb12",
      name: "魔寵主宰",
      tier: "late",
      classHint: "all",
      iconKey: "sb_familiar_master",
      accent: "#9a6bc7",
      desc: "寵物與遺物冷卻加速 +24%，開戰獲得 3 層幸運與 +10 最大生命。",
      modifiers: { petRelicHastePct: 0.24, startLuck: 3, maxHpBonus: 10 }
    },
    {
      id: "sb13",
      name: "鍛造大師",
      tier: "late",
      classHint: "berserker",
      iconKey: "sb_master_smith",
      accent: "#b86432",
      desc: "累計每完成 1 次合成融合，開戰額外獲得 +8 最大生命與 +5 護甲。",
      modifiers: { hpPerFusion: 8, blockPerFusion: 5 }
    },
    {
      id: "sb14",
      name: "星位超載",
      tier: "late",
      classHint: "pyromancer",
      iconKey: "sb_star_overload",
      accent: "#e39b36",
      desc: "背包中每個已點亮的星位，為全體裝備提供 +2% 傷害與 +2% 護甲。",
      modifiers: { damagePerLitStar: 0.02, blockPerLitStar: 0.02 }
    },
    {
      id: "sb15",
      name: "疲勞掌控",
      tier: "late",
      classHint: "all",
      iconKey: "sb_fatigue_mastery",
      accent: "#7b6399",
      desc: "進入疲勞階段時承受的疲勞傷害減半，且全體裝備傷害 +25%。",
      modifiers: { fatigueDamageMult: 0.5, fatigueOwnDamageBonus: 0.25 }
    }
  ],


  namedOpponents: [
    { id: "opp01", name: "林風見習生・艾倫", title: "青藤弓手", classId: "ranger", subclassId: null, avatarKey: "opp_apprentice", badgeKey: "sub_sniper", aiBuildId: "ai01", minRound: 1, maxRound: 4, quote: "箭袋剛繫緊，請多指教！" },
    { id: "opp02", name: "爐邊學徒・托比", title: "粗鐵鍛工", classId: "berserker", subclassId: null, avatarKey: "opp_tinkerer", badgeKey: "sub_smith", aiBuildId: "ai02", minRound: 1, maxRound: 4, quote: "這把斧頭昨天才開刃！" },
    { id: "opp03", name: "藥草旅人・莉莉", title: "採露見習", classId: "alchemist", subclassId: null, avatarKey: "opp_druid", badgeKey: "sub_alch", aiBuildId: "ai03", minRound: 1, maxRound: 4, quote: "剛熬好的蘋果草藥茶，要試試嗎？" },
    { id: "opp04", name: "霧巷幽影・莫克", title: "夜行拾荒者", classId: "reaper", subclassId: null, avatarKey: "opp_darkelf", badgeKey: "sub_blood", aiBuildId: "ai04", minRound: 1, maxRound: 4, quote: "暗巷裡的戰利品可不會自己飛來。" },
    { id: "opp05", name: "火塘學童・皮特", title: "火星司燈", classId: "pyromancer", subclassId: null, avatarKey: "opp_apprentice", badgeKey: "sub_inferno", aiBuildId: "ai05", minRound: 1, maxRound: 4, quote: "小心別被我的暖爐燙到手！" },
    { id: "opp06", name: "晨露巡林客・菲奧娜", title: "微風快箭", classId: "ranger", subclassId: "ranger_sniper", avatarKey: "opp_nomad", badgeKey: "sub_sniper", aiBuildId: "ai06", minRound: 3, maxRound: 8, quote: "風向剛剛好，三步穿楊。" },
    { id: "opp07", name: "沼澤獵手・維克多", title: "蛇毒佈陣師", classId: "ranger", subclassId: "ranger_venom", avatarKey: "opp_darkelf", badgeKey: "sub_venom", aiBuildId: "ai07", minRound: 4, maxRound: 10, quote: "每一根毒針都浸透了翠藤汁液。" },
    { id: "opp08", name: "赤砧鐵匠・巴爾", title: "千錘百煉", classId: "berserker", subclassId: "berserker_smith", avatarKey: "opp_tinkerer", badgeKey: "sub_smith", aiBuildId: "ai08", minRound: 4, maxRound: 10, quote: "裝備越敲越燙手，這才叫工坊魂！" },
    { id: "opp09", name: "棘甲守衛・格倫", title: "移動堡壘", classId: "berserker", subclassId: "berserker_thorn", avatarKey: "opp_shieldmaiden", badgeKey: "sub_thorns", aiBuildId: "ai09", minRound: 5, maxRound: 11, quote: "打我越痛，你自己反傷越狠。" },
    { id: "opp10", name: "秘泉調劑師・希爾薇", title: "連鎖瓶匠", classId: "alchemist", subclassId: "alchemist_chain", avatarKey: "opp_brewer", badgeKey: "sub_alch", aiBuildId: "ai10", minRound: 4, maxRound: 11, quote: "一瓶觸發三瓶，這就是煉金美學。" },
    { id: "opp11", name: "行旅大廚・波波", title: "滿漢全席", classId: "alchemist", subclassId: "alchemist_chef", avatarKey: "opp_brewer", badgeKey: "sub_chef", aiBuildId: "ai10", minRound: 5, maxRound: 11, quote: "吃飽喝足，出招速度自然翻倍！" },
    { id: "opp12", name: "緋月鐮使・卡蜜拉", title: "血宴收割", classId: "reaper", subclassId: "reaper_blood", avatarKey: "opp_countess", badgeKey: "sub_blood", aiBuildId: "ai11", minRound: 5, maxRound: 12, quote: "你的生命力，我就收下當晚餐了。" },
    { id: "opp13", name: "霜鐘隱士・伊芙", title: "靜止時針", classId: "reaper", subclassId: "reaper_frost", avatarKey: "opp_icewitch", badgeKey: "sub_frost", aiBuildId: "ai12", minRound: 5, maxRound: 12, quote: "寒氣一到，連你的背包都會結霜。" },
    { id: "opp14", name: "熾爐魔導・伊格納", title: "爆炎鍛燃", classId: "pyromancer", subclassId: "pyro_inferno", avatarKey: "opp_gladiator", badgeKey: "sub_inferno", aiBuildId: "ai13", minRound: 6, maxRound: 13, quote: "看誰先在烈焰中撐不住！" },
    { id: "opp15", name: "觀星術士・露娜", title: "星火預言", classId: "pyromancer", subclassId: "pyro_star", avatarKey: "opp_druid", badgeKey: "sub_astral", aiBuildId: "ai13", minRound: 6, maxRound: 13, quote: "今夜星象說——我會連續暴擊。" },
    { id: "opp16", name: "蒼穹神射・萊戈", title: "貫日之箭", classId: "ranger", subclassId: "ranger_sniper", avatarKey: "opp_nomad", badgeKey: "sub_sniper", aiBuildId: "ai14", minRound: 9, maxRound: 18, quote: "我的箭袋裡裝著百步必中的星光。" },
    { id: "opp17", name: "萬毒女王・薇拉", title: "腐沼主宰", classId: "ranger", subclassId: "ranger_venom", avatarKey: "opp_countess", badgeKey: "sub_venom", aiBuildId: "ai07", minRound: 9, maxRound: 18, quote: "別慌，只是三十層劇毒而已。" },
    { id: "opp18", name: "神鍛巨匠・奧丁", title: "不朽金砧", classId: "berserker", subclassId: "berserker_smith", avatarKey: "opp_paladin", badgeKey: "sub_smith", aiBuildId: "ai08", minRound: 9, maxRound: 18, quote: "這口背包裡的每一件都是傳世傑作。" },
    { id: "opp19", name: "鋼鐵壁壘・雷因", title: "無畏重甲", classId: "berserker", subclassId: "berserker_thorn", avatarKey: "opp_shieldmaiden", badgeKey: "sub_thorns", aiBuildId: "ai09", minRound: 10, maxRound: 18, quote: "先打破這層百點護甲再說吧！" },
    { id: "opp20", name: "賢者之石・梅林", title: "永動機藥師", classId: "alchemist", subclassId: "alchemist_chain", avatarKey: "opp_brewer", badgeKey: "sub_alch", aiBuildId: "ai10", minRound: 10, maxRound: 18, quote: "當藥水連成星陣，勝負已分。" },
    { id: "opp21", name: "冥河伯爵・德古", title: "永夜血主", classId: "reaper", subclassId: "reaper_blood", avatarKey: "opp_pirate", badgeKey: "sub_blood", aiBuildId: "ai11", minRound: 10, maxRound: 18, quote: "傷口越多，我的鐮刀越鋒利。" },
    { id: "opp22", name: "冰冠女皇・艾莎", title: "永冬主宰", classId: "reaper", subclassId: "reaper_frost", avatarKey: "opp_icewitch", badgeKey: "sub_frost", aiBuildId: "ai12", minRound: 11, maxRound: 18, quote: "在絕對零度前，一切都慢了下來。" },
    { id: "opp23", name: "聖劍破曉・亞瑟", title: "黃金冠軍", classId: "ranger", subclassId: "ranger_sniper", avatarKey: "opp_paladin", badgeKey: "sub_sniper", aiBuildId: "ai14", minRound: 12, maxRound: 99, quote: "讓我看看你這趟冒險的最強行囊！" },
    { id: "opp24", name: "冰火雙星・阿斯特拉", title: "工坊傳說", classId: "pyromancer", subclassId: "pyro_star", avatarKey: "opp_gladiator", badgeKey: "sub_astral", aiBuildId: "ai15", minRound: 13, maxRound: 99, quote: "星火與寒霜交織，這就是巔峰對決！" }
  ],


  rarityOddsByRound: [
    { round: 1,  common: 75, uncommon: 23, rare: 2,  epic: 0,  legendary: 0 },
    { round: 2,  common: 68, uncommon: 28, rare: 4,  epic: 0,  legendary: 0 },
    { round: 3,  common: 58, uncommon: 33, rare: 8,  epic: 1,  legendary: 0 },
    { round: 4,  common: 50, uncommon: 34, rare: 14, epic: 2,  legendary: 0 },
    { round: 5,  common: 44, uncommon: 33, rare: 18, epic: 5,  legendary: 0 },
    { round: 6,  common: 38, uncommon: 32, rare: 21, epic: 8,  legendary: 1 },
    { round: 7,  common: 33, uncommon: 31, rare: 23, epic: 11, legendary: 2 },
    { round: 8,  common: 28, uncommon: 29, rare: 25, epic: 14, legendary: 4 },
    { round: 9,  common: 24, uncommon: 27, rare: 26, epic: 17, legendary: 6 },
    { round: 10, common: 21, uncommon: 25, rare: 27, epic: 19, legendary: 8 },
    { round: 11, common: 19, uncommon: 23, rare: 27, epic: 21, legendary: 10 },
    { round: 12, common: 17, uncommon: 21, rare: 27, epic: 23, legendary: 12 },
    { round: 13, common: 15, uncommon: 20, rare: 26, epic: 25, legendary: 14 },
    { round: 14, common: 14, uncommon: 19, rare: 25, epic: 26, legendary: 16 },
    { round: 15, common: 13, uncommon: 18, rare: 24, epic: 27, legendary: 18 },
    { round: 16, common: 12, uncommon: 17, rare: 23, epic: 28, legendary: 20 },
    { round: 17, common: 11, uncommon: 16, rare: 22, epic: 29, legendary: 22 },
    { round: 18, common: 10, uncommon: 15, rare: 22, epic: 30, legendary: 23 }
  ]
});

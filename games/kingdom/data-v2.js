window.RL_REGISTER("kingdom", "v2_ext", {
 schemaVersion: 1,
 spriteOverrides: {
   k02_c2: "unit_vampire",
   k04_c2: "unit_mech",
   k04_c4: "bld_coil",
   k05_c3: "tower_tesla",
   k07_c3: "bld_graveyard",
   k11_c5: "bld_lighthouse",
   k12_c2: "unit_astral_archer",
   rb_01: "spell_mirror"
 },
 wonders: [
   {
     id: "wonder_gold",
     name: "黃金礦脈",
     tileKey: "wonder_gold",
     iconKey: "bld_treasure",
     color: "#f59e0b",
     defaultCoords: { r: 0, c: 2 },
     desc: "天然奇觀地塊：建於此格的建築或兵營每年戰勝額外開採 +15 金幣。",
     bonusType: "goldPerWin",
     goldBonus: 15,
     stat: "gold",
     pct: 0,
     flat: 15,
     targetScope: "self"
   },
   {
     id: "wonder_mana",
     name: "奧術魔力泉",
     tileKey: "wonder_mana",
     iconKey: "bld_obelisk",
     color: "#38bdf8",
     defaultCoords: { r: 2, c: 0 },
     desc: "天然奇觀地塊：使相鄰 4 格友軍與防禦塔攻速提升 +30%。",
     bonusType: "adjacentAura",
     goldBonus: 0,
     stat: "atkSpeed",
     pct: 0.3,
     flat: 0,
     targetScope: "adjacent4"
   },
   {
     id: "wonder_ruin",
     name: "古戰場遺跡",
     tileKey: "wonder_ruin",
     iconKey: "bld_barracks",
     color: "#a855f7",
     defaultCoords: { r: 4, c: 2 },
     desc: "天然奇觀地塊：駐紮於此格的兵營出戰士兵數量額外 +4 名。",
     bonusType: "selfStat",
     goldBonus: 0,
     stat: "count",
     pct: 0,
     flat: 4,
     targetScope: "selfUnit"
   },
   {
     id: "wonder_hill",
     name: "箭塔高地",
     tileKey: "wonder_hill",
     iconKey: "bld_catapult",
     color: "#22c55e",
     defaultCoords: { r: 2, c: 4 },
     desc: "天然奇觀地塊：駐紮於此格的遠程部隊與防禦塔攻擊力提升 +45%。",
     bonusType: "rangedOrTowerAtk",
     goldBonus: 0,
     stat: "atk",
     pct: 0.45,
     flat: 0,
     targetScope: "selfRangedOrTower"
   }
 ],
 rainbowCards: [
   {
     id: "rb_01",
     kingId: "rainbow",
     name: "鏡像萬華鏡",
     rarity: "rainbow",
     frameKey: "card_rainbow",
     type: "spell",
     role: "miracle",
     spriteKey: "spell_mirror",
     fallbackSpriteKey: "bld_observatory",
     vfxKey: "vfx_buff_spark",
     miracleAction: "mirrorAdjacent",
     desc: "彩虹奇蹟：選定一處已解鎖空地，複製其相鄰最強建築或兵營（完整保留當前星級）。",
     stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
     effects: [
       { trigger: "onPlace", condition: "always", target: "target", effect: "cloneSquad", params: { copies: 1, statPct: 1.0 }, stacking: "none", cap: 1 }
     ]
   },
   {
     id: "rb_02",
     kingId: "rainbow",
     name: "星輝整行升階",
     rarity: "rainbow",
     frameKey: "card_rainbow",
     type: "spell",
     role: "miracle",
     spriteKey: "bld_observatory",
     vfxKey: "vfx_holy_beam",
     miracleAction: "promoteRow",
     desc: "彩虹奇蹟：選定領地格所在整橫行的所有已建單位與建築強制升 1 星（最高三星）。",
     stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
     effects: [
       { trigger: "onPlace", condition: "always", target: "target", effect: "buffSelfPermanent", params: { stat: "atk", pct: 0.25, flat: 0 }, stacking: "add", cap: 20 }
     ]
   },
   {
     id: "rb_03",
     kingId: "rainbow",
     name: "煉金拆解倍賞",
     rarity: "rainbow",
     frameKey: "card_rainbow",
     type: "spell",
     role: "miracle",
     spriteKey: "bld_treasure",
     vfxKey: "vfx_coin_rain",
     miracleAction: "demolishDoubleGold",
     desc: "彩虹奇蹟：拆除選定領地格建築並獲得星級 × 45 金幣（雙倍返還），且相鄰 4 格永久 +25% 攻擊。",
     stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
     effects: [
       { trigger: "onPlace", condition: "always", target: "global", effect: "gainGold", params: { amount: 45, pctInterest: 0 }, stacking: "none", cap: 1 },
       { trigger: "onPlace", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "atk", pct: 0.25, flat: 0, permanent: true }, stacking: "add", cap: 20 }
     ]
   },
   {
     id: "rb_04",
     kingId: "rainbow",
     name: "雙魂英靈殿",
     rarity: "rainbow",
     frameKey: "card_rainbow",
     type: "unit",
     role: "melee",
     spriteKey: "unit_paladin",
     dualUnitKey: "unit_astral_archer",
     vfxKey: "vfx_holy_beam",
     miracleAction: "dualSoulBarracks",
     desc: "彩虹奇蹟兵營：每次出戰同時召喚 5 名聖殿重甲騎士與 5 名星界神射手並肩作戰。",
     stats: { hp: 185, atk: 28, atkSpeed: 1.2, range: 36, moveSpeed: 76, count: 10, armor: 0.24, critRate: 0.18, cdr: 0 },
     effects: [
       { trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 5, unitKey: "unit_paladin" }, stacking: "add", cap: 200 },
       { trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 5, unitKey: "unit_astral_archer" }, stacking: "add", cap: 200 }
     ]
   },
   {
     id: "rb_05",
     kingId: "rainbow",
     name: "縱貫天柱升星",
     rarity: "rainbow",
     frameKey: "card_rainbow",
     type: "spell",
     role: "miracle",
     spriteKey: "bld_cathedral",
     vfxKey: "vfx_holy_beam",
     miracleAction: "promoteCol",
     desc: "彩虹奇蹟：選定領地格所在整直列的所有已建單位與建築強制升 1 星（最高三星）。",
     stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
     effects: [
       { trigger: "onPlace", condition: "always", target: "target", effect: "buffSelfPermanent", params: { stat: "hp", pct: 0.25, flat: 0 }, stacking: "add", cap: 20 }
     ]
   },
   {
     id: "rb_06",
     kingId: "rainbow",
     name: "七彩聖域聖堂",
     rarity: "rainbow",
     frameKey: "card_rainbow",
     type: "building",
     role: "aura",
     spriteKey: "bld_cathedral",
     vfxKey: "vfx_buff_spark",
     miracleAction: "rainbowSanctuary",
     desc: "彩虹奇蹟建築：使相鄰 4 格同時獲得 +35% 攻擊力、+35% 最大生命與 +25% 攻速。",
     stats: { hp: 280, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.25, critRate: 0, cdr: 0 },
     effects: [
       { trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "atk", pct: 0.35, flat: 0, permanent: false }, stacking: "add", cap: 15 },
       { trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "hp", pct: 0.35, flat: 0, permanent: false }, stacking: "add", cap: 15 },
       { trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "atkSpeed", pct: 0.25, flat: 0, permanent: false }, stacking: "add", cap: 15 }
     ]
   },
   {
     id: "rb_07",
     kingId: "rainbow",
     name: "點金成山聖典",
     rarity: "rainbow",
     frameKey: "card_rainbow",
     type: "spell",
     role: "miracle",
     spriteKey: "bld_treasure",
     vfxKey: "vfx_coin_rain",
     miracleAction: "goldenTransmute",
     desc: "彩虹奇蹟：國庫立即進帳 +65 金幣，且全領地單位永久獲得 +15% 暴擊率。",
     stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
     effects: [
       { trigger: "onPlace", condition: "always", target: "global", effect: "gainGold", params: { amount: 65, pctInterest: 0 }, stacking: "none", cap: 1 },
       { trigger: "onPlace", condition: "always", target: "allTiles", effect: "buffSelfPermanent", params: { stat: "critRate", pct: 0, flat: 0.15 }, stacking: "add", cap: 2 }
     ]
   },
   {
     id: "rb_08",
     kingId: "rainbow",
     name: "永恆沙漏核心",
     rarity: "rainbow",
     frameKey: "card_rainbow",
     type: "building",
     role: "aura",
     spriteKey: "bld_observatory",
     vfxKey: "vfx_lightning",
     miracleAction: "chronoOverdrive",
     desc: "彩虹奇蹟建築：每年戰勝結束時，使全領地所有已建單位永久獲得 +10% 攻擊與 +10% 攻速。",
     stats: { hp: 250, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.22, critRate: 0, cdr: 0 },
     effects: [
       { trigger: "onYearEnd", condition: "always", target: "allTiles", effect: "buffSelfPermanent", params: { stat: "atk", pct: 0.1, flat: 0 }, stacking: "add", cap: 30 },
       { trigger: "onYearEnd", condition: "always", target: "allTiles", effect: "buffSelfPermanent", params: { stat: "atkSpeed", pct: 0.1, flat: 0 }, stacking: "add", cap: 30 }
     ]
   },
   {
     id: "rb_09",
     kingId: "rainbow",
     name: "四方共鳴方尖碑",
     rarity: "rainbow",
     frameKey: "card_rainbow",
     type: "building",
     role: "defense",
     spriteKey: "bld_cathedral",
     vfxKey: "vfx_holy_beam",
     miracleAction: "astralConvergence",
     desc: "彩虹奇蹟建築：開戰時為相鄰 4 格賦予 50% 最大生命護盾，並縮短主堡技冷卻 25%。",
     stats: { hp: 270, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.28, critRate: 0, cdr: 0 },
     effects: [
       { trigger: "onBattleStart", condition: "always", target: "adjacent4", effect: "grantShield", params: { amount: 100, pctMaxHp: 0.5, duration: 30 }, stacking: "add", cap: 5 },
       { trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "cdr", pct: 0, flat: 0.25, permanent: false }, stacking: "add", cap: 0.7 }
     ]
   },
   {
     id: "rb_10",
     kingId: "rainbow",
     name: "開疆神諭卷軸",
     rarity: "rainbow",
     frameKey: "card_rainbow",
     type: "spell",
     role: "miracle",
     spriteKey: "bld_smithy",
     vfxKey: "vfx_buff_spark",
     miracleAction: "wonderAwaken",
     desc: "彩虹奇蹟：立即免費解鎖外圍 2 塊鎖鏈領地格（優先開啟天然奇觀地塊）並獲得 +20 金幣。",
     stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
     effects: [
       { trigger: "onPlace", condition: "always", target: "global", effect: "gainGold", params: { amount: 20, pctInterest: 0 }, stacking: "none", cap: 1 }
     ]
   },
   {
     id: "rb_11",
     kingId: "rainbow",
     name: "虹光骨龍騎士團",
     rarity: "rainbow",
     frameKey: "card_rainbow",
     type: "unit",
     role: "melee",
     spriteKey: "unit_bonedragon",
     vfxKey: "vfx_fireball",
     miracleAction: "prismaticDragon",
     desc: "彩虹奇蹟兵營：召喚 3 頭遠古虹光巨龍，自帶 30% 吸血與烈焰龍息範圍轟炸。",
     stats: { hp: 420, atk: 62, atkSpeed: 0.95, range: 72, moveSpeed: 76, count: 3, armor: 0.32, critRate: 0.2, cdr: 0 },
     effects: [
       { trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 3, unitKey: "unit_bonedragon" }, stacking: "add", cap: 120 },
       { trigger: "onAttack", condition: "always", target: "self", effect: "lifesteal", params: { pct: 0.3 }, stacking: "add", cap: 1.5 },
       { trigger: "onAttack", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 34, radius: 95, scaleAtk: 0.7 }, stacking: "none", cap: 1 }
     ]
   },
   {
     id: "rb_12",
     kingId: "rainbow",
     name: "十二王冠加冕禮",
     rarity: "rainbow",
     frameKey: "card_rainbow",
     type: "spell",
     role: "miracle",
     spriteKey: "bld_cathedral",
     vfxKey: "vfx_holy_beam",
     miracleAction: "sovereignDecree",
     desc: "終極彩虹奇蹟：全領地所有已建單位永久獲得 +30% 攻擊、+30% 生命與 +2 名出戰兵力。",
     stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
     effects: [
       { trigger: "onPlace", condition: "always", target: "allTiles", effect: "buffSelfPermanent", params: { stat: "atk", pct: 0.3, flat: 0 }, stacking: "add", cap: 25 },
       { trigger: "onPlace", condition: "always", target: "allTiles", effect: "buffSelfPermanent", params: { stat: "hp", pct: 0.3, flat: 0 }, stacking: "add", cap: 25 },
       { trigger: "onPlace", condition: "always", target: "allTiles", effect: "buffSelfPermanent", params: { stat: "count", pct: 0, flat: 2 }, stacking: "add", cap: 400 }
     ]
   }
 ],
 bounties: [
   {
     id: "bty_01",
     stage: 1,
     name: "開疆先鋒",
     desc: "第 8 年結束前，購買開拓至少 2 塊外圍鎖鏈地塊。",
     metric: "plotsBought",
     target: 2,
     deadlineYear: 8,
     rewardType: "rainbowDraft",
     rewardGold: 25,
     rewardLabel: "彩虹奇蹟卡 3 選 1 ＋ 25 金幣"
   },
   {
     id: "bty_02",
     stage: 1,
     name: "雙星閃耀",
     desc: "第 8 年結束前，領地上擁有至少 2 座二星以上單位或建築。",
     metric: "lv2Tiles",
     target: 2,
     deadlineYear: 8,
     rewardType: "rainbowDraft",
     rewardGold: 25,
     rewardLabel: "彩虹奇蹟卡 3 選 1 ＋ 25 金幣"
   },
   {
     id: "bty_03",
     stage: 1,
     name: "奇觀拓荒者",
     desc: "第 9 年結束前，解鎖並啟用至少 1 塊天然奇觀地塊。",
     metric: "wondersUnlocked",
     target: 1,
     deadlineYear: 9,
     rewardType: "relicGrant",
     rewardGold: 30,
     rewardLabel: "免費隨機聖物 ＋ 30 金幣"
   },
   {
     id: "bty_04",
     stage: 1,
     name: "鐵血初捷",
     desc: "第 6 年擊敗首位敵王親征首領，且王冠生命維持在 3 點滿值。",
     metric: "bossFlawless",
     target: 1,
     deadlineYear: 6,
     rewardType: "rainbowDraft",
     rewardGold: 30,
     rewardLabel: "彩虹奇蹟卡 3 選 1 ＋ 30 金幣"
   },
   {
     id: "bty_05",
     stage: 2,
     name: "版圖擴張者",
     desc: "第 18 年結束前，累計購買開拓至少 6 塊外圍領地格。",
     metric: "plotsBought",
     target: 6,
     deadlineYear: 18,
     rewardType: "rainbowDraft",
     rewardGold: 45,
     rewardLabel: "彩虹奇蹟卡 3 選 1 ＋ 45 金幣"
   },
   {
     id: "bty_06",
     stage: 2,
     name: "三星神兵",
     desc: "第 18 年結束前，打造出至少 1 座滿星三星建築或兵營。",
     metric: "lv3Tiles",
     target: 1,
     deadlineYear: 18,
     rewardType: "relicGrant",
     rewardGold: 45,
     rewardLabel: "免費隨機聖物 ＋ 45 金幣"
   },
   {
     id: "bty_07",
     stage: 2,
     name: "百戰雄師",
     desc: "單場戰役我方出戰總兵力達到 45 名以上並獲勝。",
     metric: "armySize",
     target: 45,
     deadlineYear: 20,
     rewardType: "rainbowDraft",
     rewardGold: 40,
     rewardLabel: "彩虹奇蹟卡 3 選 1 ＋ 40 金幣"
   },
   {
     id: "bty_08",
     stage: 2,
     name: "奇觀共鳴",
     desc: "第 20 年結束前，解鎖至少 2 塊天然奇觀地塊。",
     metric: "wondersUnlocked",
     target: 2,
     deadlineYear: 20,
     rewardType: "relicGrant",
     rewardGold: 50,
     rewardLabel: "免費隨機聖物 ＋ 50 金幣"
   },
   {
     id: "bty_09",
     stage: 3,
     name: "帝國大一統",
     desc: "第 30 年結束前，累計購買開拓至少 12 塊外圍領地格。",
     metric: "plotsBought",
     target: 12,
     deadlineYear: 30,
     rewardType: "rainbowDraft",
     rewardGold: 75,
     rewardLabel: "彩虹奇蹟卡 3 選 1 ＋ 75 金幣"
   },
   {
     id: "bty_10",
     stage: 3,
     name: "傳奇陣列",
     desc: "領地上同時擁有至少 4 座滿星三星建築或兵營。",
     metric: "lv3Tiles",
     target: 4,
     deadlineYear: 35,
     rewardType: "relicGrant",
     rewardGold: 80,
     rewardLabel: "免費傳說聖物 ＋ 80 金幣"
   },
   {
     id: "bty_11",
     stage: 3,
     name: "破軍神擊",
     desc: "單場戰鬥打出超過 2,500 點單擊傷害。",
     metric: "maxSingleHit",
     target: 2500,
     deadlineYear: 36,
     rewardType: "rainbowDraft",
     rewardGold: 80,
     rewardLabel: "彩虹奇蹟卡 3 選 1 ＋ 80 金幣"
   },
   {
     id: "bty_12",
     stage: 3,
     name: "四大奇觀主宰",
     desc: "成功開拓並控制全部 4 塊天然奇觀地塊。",
     metric: "wondersUnlocked",
     target: 4,
     deadlineYear: 36,
     rewardType: "rainbowDraft",
     rewardGold: 100,
     rewardLabel: "彩虹奇蹟卡 3 選 1 ＋ 100 金幣"
   }
 ],
 enemyBlueprints: [
   {
     kingId: "k01",
     kingName: "均衡之王",
     title: "王冠守護者",
     bannerSprite: "king_k01",
     campTile: "enemy_camp",
     flagTile: "banner_enemy",
     signatureCardId: "k01_c1",
     vfxKey: "vfx_boulder",
     formationName: "皇家鐵壁重裝陣",
     slots: [
       { r: 0, c: 0, cardId: "k01_c2", baseLevel: 2 },
       { r: 0, c: 1, cardId: "k01_c4", baseLevel: 2 },
       { r: 0, c: 2, cardId: "k01_c1", baseLevel: 2 },
       { r: 1, c: 0, cardId: "k01_c3", baseLevel: 2 },
       { r: 1, c: 1, cardId: "k01_c5", baseLevel: 2 },
       { r: 1, c: 2, cardId: "k01_c6", baseLevel: 2 },
       { r: 2, c: 0, cardId: "k01_c2", baseLevel: 1 },
       { r: 2, c: 1, cardId: "k01_c4", baseLevel: 1 },
       { r: 2, c: 2, cardId: "k01_c1", baseLevel: 2 }
     ]
   },
   {
     kingId: "k02",
     kingName: "鮮血之王",
     title: "猩紅暴君",
     bannerSprite: "king_k02",
     campTile: "enemy_camp",
     flagTile: "banner_enemy",
     signatureCardId: "k02_c2",
     vfxKey: "vfx_blood_slash",
     formationName: "猩紅血祭獻祭陣",
     slots: [
       { r: 0, c: 0, cardId: "k02_c5", baseLevel: 2 },
       { r: 0, c: 1, cardId: "k02_c3", baseLevel: 2 },
       { r: 0, c: 2, cardId: "k02_c1", baseLevel: 2 },
       { r: 1, c: 0, cardId: "k02_c4", baseLevel: 2 },
       { r: 1, c: 1, cardId: "k02_c2", baseLevel: 2 },
       { r: 1, c: 2, cardId: "k02_c1", baseLevel: 2 },
       { r: 2, c: 0, cardId: "k02_c5", baseLevel: 1 },
       { r: 2, c: 1, cardId: "k02_c3", baseLevel: 1 },
       { r: 2, c: 2, cardId: "k02_c2", baseLevel: 1 }
     ]
   },
   {
     kingId: "k03",
     kingName: "黃金之王",
     title: "財富主宰",
     bannerSprite: "king_k03",
     campTile: "enemy_camp",
     flagTile: "banner_enemy",
     signatureCardId: "k03_c1",
     vfxKey: "vfx_coin_rain",
     formationName: "黃金傭兵印鈔陣",
     slots: [
       { r: 0, c: 0, cardId: "k03_c6", baseLevel: 2 },
       { r: 0, c: 1, cardId: "k03_c4", baseLevel: 2 },
       { r: 0, c: 2, cardId: "k03_c1", baseLevel: 2 },
       { r: 1, c: 0, cardId: "k03_c2", baseLevel: 2 },
       { r: 1, c: 1, cardId: "k03_c3", baseLevel: 2 },
       { r: 1, c: 2, cardId: "k03_c5", baseLevel: 2 },
       { r: 2, c: 0, cardId: "k03_c2", baseLevel: 1 },
       { r: 2, c: 1, cardId: "k03_c4", baseLevel: 1 },
       { r: 2, c: 2, cardId: "k03_c1", baseLevel: 2 }
     ]
   },
   {
     kingId: "k04",
     kingName: "蒸汽科技之王",
     title: "齒輪大帝",
     bannerSprite: "king_k04",
     campTile: "enemy_camp",
     flagTile: "banner_enemy",
     signatureCardId: "k04_c2",
     vfxKey: "vfx_fireball",
     formationName: "過載機甲火力網",
     slots: [
       { r: 0, c: 0, cardId: "k04_c1", baseLevel: 2 },
       { r: 0, c: 1, cardId: "k04_c4", baseLevel: 2 },
       { r: 0, c: 2, cardId: "k04_c2", baseLevel: 2 },
       { r: 1, c: 0, cardId: "k04_c6", baseLevel: 2 },
       { r: 1, c: 1, cardId: "k04_c5", baseLevel: 2 },
       { r: 1, c: 2, cardId: "k04_c3", baseLevel: 2 },
       { r: 2, c: 0, cardId: "k04_c1", baseLevel: 1 },
       { r: 2, c: 1, cardId: "k04_c4", baseLevel: 1 },
       { r: 2, c: 2, cardId: "k04_c3", baseLevel: 2 }
     ]
   },
   {
     kingId: "k05",
     kingName: "奧術之王",
     title: "星穹大法師",
     bannerSprite: "king_k05",
     campTile: "enemy_camp",
     flagTile: "banner_enemy",
     signatureCardId: "k05_c3",
     vfxKey: "vfx_lightning",
     formationName: "星穹連鎖秘法陣",
     slots: [
       { r: 0, c: 0, cardId: "k05_c3", baseLevel: 2 },
       { r: 0, c: 1, cardId: "k05_c4", baseLevel: 2 },
       { r: 0, c: 2, cardId: "k05_c2", baseLevel: 2 },
       { r: 1, c: 0, cardId: "k05_c1", baseLevel: 2 },
       { r: 1, c: 1, cardId: "k05_c5", baseLevel: 2 },
       { r: 1, c: 2, cardId: "k05_c2", baseLevel: 1 },
       { r: 2, c: 0, cardId: "k05_c1", baseLevel: 2 },
       { r: 2, c: 1, cardId: "k05_c6", baseLevel: 1 },
       { r: 2, c: 2, cardId: "k05_c3", baseLevel: 1 }
     ]
   },
   {
     kingId: "k06",
     kingName: "瘟疫菌王",
     title: "孢子主腦",
     bannerSprite: "king_k06",
     campTile: "enemy_camp",
     flagTile: "banner_enemy",
     signatureCardId: "k06_c2",
     vfxKey: "vfx_poison_orb",
     formationName: "腐殖菌絲毒霧陣",
     slots: [
       { r: 0, c: 0, cardId: "k06_c4", baseLevel: 2 },
       { r: 0, c: 1, cardId: "k06_c3", baseLevel: 2 },
       { r: 0, c: 2, cardId: "k06_c1", baseLevel: 2 },
       { r: 1, c: 0, cardId: "k06_c5", baseLevel: 2 },
       { r: 1, c: 1, cardId: "k06_c2", baseLevel: 2 },
       { r: 1, c: 2, cardId: "k06_c1", baseLevel: 2 },
       { r: 2, c: 0, cardId: "k06_c4", baseLevel: 1 },
       { r: 2, c: 1, cardId: "k06_c3", baseLevel: 1 },
       { r: 2, c: 2, cardId: "k06_c2", baseLevel: 1 }
     ]
   },
   {
     kingId: "k07",
     kingName: "亡靈之王",
     title: "骸骨君主",
     bannerSprite: "king_k07",
     campTile: "enemy_camp",
     flagTile: "banner_enemy",
     signatureCardId: "k07_c5",
     vfxKey: "vfx_poison_orb",
     formationName: "冥界骨龍骸骨潮",
     slots: [
       { r: 0, c: 0, cardId: "k07_c4", baseLevel: 2 },
       { r: 0, c: 1, cardId: "k07_c3", baseLevel: 2 },
       { r: 0, c: 2, cardId: "k07_c1", baseLevel: 2 },
       { r: 1, c: 0, cardId: "k07_c2", baseLevel: 2 },
       { r: 1, c: 1, cardId: "k07_c5", baseLevel: 2 },
       { r: 1, c: 2, cardId: "k07_c1", baseLevel: 2 },
       { r: 2, c: 0, cardId: "k07_c2", baseLevel: 1 },
       { r: 2, c: 1, cardId: "k07_c3", baseLevel: 1 },
       { r: 2, c: 2, cardId: "k07_c5", baseLevel: 1 }
     ]
   },
   {
     kingId: "k08",
     kingName: "巨人石王",
     title: "山嶽泰坦",
     bannerSprite: "king_k08",
     campTile: "enemy_camp",
     flagTile: "banner_enemy",
     signatureCardId: "k08_c1",
     vfxKey: "vfx_boulder",
     formationName: "山嶽泰坦反傷堡",
     slots: [
       { r: 0, c: 0, cardId: "k08_c5", baseLevel: 2 },
       { r: 0, c: 1, cardId: "k08_c6", baseLevel: 2 },
       { r: 0, c: 2, cardId: "k08_c1", baseLevel: 2 },
       { r: 1, c: 0, cardId: "k08_c2", baseLevel: 2 },
       { r: 1, c: 1, cardId: "k08_c3", baseLevel: 2 },
       { r: 1, c: 2, cardId: "k08_c1", baseLevel: 2 },
       { r: 2, c: 0, cardId: "k08_c2", baseLevel: 1 },
       { r: 2, c: 1, cardId: "k08_c4", baseLevel: 2 },
       { r: 2, c: 2, cardId: "k08_c3", baseLevel: 1 }
     ]
   },
   {
     kingId: "k09",
     kingName: "暗影刺客王",
     title: "夜幕之刃",
     bannerSprite: "king_k09",
     campTile: "enemy_camp",
     flagTile: "banner_enemy",
     signatureCardId: "k09_c1",
     vfxKey: "vfx_blood_slash",
     formationName: "夜幕奇襲毒刃陣",
     slots: [
       { r: 0, c: 0, cardId: "k09_c5", baseLevel: 2 },
       { r: 0, c: 1, cardId: "k09_c3", baseLevel: 2 },
       { r: 0, c: 2, cardId: "k09_c1", baseLevel: 2 },
       { r: 1, c: 0, cardId: "k09_c4", baseLevel: 2 },
       { r: 1, c: 1, cardId: "k09_c2", baseLevel: 2 },
       { r: 1, c: 2, cardId: "k09_c1", baseLevel: 2 },
       { r: 2, c: 0, cardId: "k09_c5", baseLevel: 1 },
       { r: 2, c: 1, cardId: "k09_c3", baseLevel: 1 },
       { r: 2, c: 2, cardId: "k09_c2", baseLevel: 1 }
     ]
   },
   {
     kingId: "k10",
     kingName: "聖光教皇王",
     title: "神聖仲裁者",
     bannerSprite: "king_k10",
     campTile: "enemy_camp",
     flagTile: "banner_enemy",
     signatureCardId: "k10_c1",
     vfxKey: "vfx_holy_beam",
     formationName: "神聖聖盾奇蹟陣",
     slots: [
       { r: 0, c: 0, cardId: "k10_c5", baseLevel: 2 },
       { r: 0, c: 1, cardId: "k10_c3", baseLevel: 2 },
       { r: 0, c: 2, cardId: "k10_c1", baseLevel: 2 },
       { r: 1, c: 0, cardId: "k10_c2", baseLevel: 2 },
       { r: 1, c: 1, cardId: "k10_c4", baseLevel: 2 },
       { r: 1, c: 2, cardId: "k10_c1", baseLevel: 2 },
       { r: 2, c: 0, cardId: "k10_c2", baseLevel: 1 },
       { r: 2, c: 1, cardId: "k10_c6", baseLevel: 1 },
       { r: 2, c: 2, cardId: "k10_c4", baseLevel: 1 }
     ]
   },
   {
     kingId: "k11",
     kingName: "風暴海盜王",
     title: "七海霸主",
     bannerSprite: "king_k11",
     campTile: "enemy_camp",
     flagTile: "banner_enemy",
     signatureCardId: "k11_c3",
     vfxKey: "vfx_fireball",
     formationName: "七海艦隊掠奪陣",
     slots: [
       { r: 0, c: 0, cardId: "k11_c3", baseLevel: 2 },
       { r: 0, c: 1, cardId: "k11_c5", baseLevel: 2 },
       { r: 0, c: 2, cardId: "k11_c1", baseLevel: 2 },
       { r: 1, c: 0, cardId: "k11_c2", baseLevel: 2 },
       { r: 1, c: 1, cardId: "k11_c4", baseLevel: 2 },
       { r: 1, c: 2, cardId: "k11_c1", baseLevel: 2 },
       { r: 2, c: 0, cardId: "k11_c2", baseLevel: 1 },
       { r: 2, c: 1, cardId: "k11_c5", baseLevel: 1 },
       { r: 2, c: 2, cardId: "k11_c3", baseLevel: 1 }
     ]
   },
   {
     kingId: "k12",
     kingName: "時間星象王",
     title: "永恆編織者",
     bannerSprite: "king_k12",
     campTile: "enemy_camp",
     flagTile: "banner_enemy",
     signatureCardId: "k12_c3",
     vfxKey: "vfx_lightning",
     formationName: "永恆星象日晷陣",
     slots: [
       { r: 0, c: 0, cardId: "k12_c3", baseLevel: 2 },
       { r: 0, c: 1, cardId: "k12_c5", baseLevel: 2 },
       { r: 0, c: 2, cardId: "k12_c1", baseLevel: 2 },
       { r: 1, c: 0, cardId: "k12_c2", baseLevel: 2 },
       { r: 1, c: 1, cardId: "k12_c4", baseLevel: 2 },
       { r: 1, c: 2, cardId: "k12_c1", baseLevel: 2 },
       { r: 2, c: 0, cardId: "k12_c2", baseLevel: 1 },
       { r: 2, c: 1, cardId: "k12_c5", baseLevel: 1 },
       { r: 2, c: 2, cardId: "k12_c3", baseLevel: 1 }
     ]
   }
 ]
});

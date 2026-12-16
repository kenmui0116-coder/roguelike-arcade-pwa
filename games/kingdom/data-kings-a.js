window.RL_REGISTER("kingdom", "kings_a", {
schemaVersion: 1,
kings: [
{
id: "k01",
name: "均衡之王",
title: "王冠守護者",
color: "#d4af37",
accent: "#3b82f6",
spriteKey: "king_k01",
desc: "攻守兼備的騎士王國，以鐵匠鍛造、營房徵兵與城牆護盾構築無懈可擊的鋼鐵方陣。",
citadelSkill: {
id: "cs_k01",
name: "巨石轟擊",
cooldown: 8,
desc: "向目標區域發射王城巨型投石，造成大範圍物理重擊並緩速敵軍。",
effects: [
{ trigger: "onCitadelCast", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 115, radius: 135, scaleAtk: 1.2 }, stacking: "none", cap: 1 },
{ trigger: "onCitadelCast", condition: "always", target: "enemyArea", effect: "applySlow", params: { pct: 0.35, duration: 3.5 }, stacking: "refresh", cap: 1 }
]
},
cards: [
{
id: "k01_c1",
kingId: "k01",
name: "騎士",
type: "unit",
role: "melee",
spriteKey: "unit_knight",
desc: "堅實的重甲王國騎士，高血量與護甲能穩守戰場前線。",
stats: { hp: 150, atk: 19, atkSpeed: 1.0, range: 34, moveSpeed: 70, count: 6, armor: 0.22, critRate: 0.08, cdr: 0 },
effects: [
{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 6, unitKey: "unit_knight" }, stacking: "add", cap: 300 }
]
},
{
id: "k01_c2",
kingId: "k01",
name: "長弓手",
type: "unit",
role: "ranged",
spriteKey: "unit_archer",
desc: "超遠射程的精銳長弓兵，於前線後方持續傾瀉致命箭雨。",
stats: { hp: 65, atk: 21, atkSpeed: 1.25, range: 225, moveSpeed: 58, count: 7, armor: 0.05, critRate: 0.16, cdr: 0 },
effects: [
{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 7, unitKey: "unit_archer" }, stacking: "add", cap: 300 }
]
},
{
id: "k01_c3",
kingId: "k01",
name: "投石車",
type: "tower",
role: "siege",
spriteKey: "tower_catapult",
desc: "陣地後方的攻城巨械，每次轟擊對敵軍密集區域造成範圍傷害。",
stats: { hp: 230, atk: 46, atkSpeed: 0.55, range: 470, moveSpeed: 0, count: 1, armor: 0.18, critRate: 0.1, cdr: 0 },
effects: [
{ trigger: "onAttack", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 30, radius: 90, scaleAtk: 0.85 }, stacking: "none", cap: 1 }
]
},
{
id: "k01_c4",
kingId: "k01",
name: "鐵匠鋪",
type: "building",
role: "aura",
spriteKey: "bld_blacksmith",
desc: "光環建築：使相鄰 4 格友軍與防禦塔獲得 +28% 攻擊力，升星大幅增強。",
stats: { hp: 190, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.2, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "atk", pct: 0.28, flat: 0, permanent: false }, stacking: "add", cap: 10 }
]
},
{
id: "k01_c5",
kingId: "k01",
name: "營房",
type: "building",
role: "aura",
spriteKey: "bld_barracks",
desc: "成長建築：每年戰勝結束時，使相鄰 4 格兵營永久增加 +2 名出戰士兵。",
stats: { hp: 185, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.15, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onYearEnd", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "count", pct: 0, flat: 2, permanent: true }, stacking: "add", cap: 200 }
]
},
{
id: "k01_c6",
kingId: "k01",
name: "堡壘城牆",
type: "building",
role: "defense",
spriteKey: "bld_wall",
desc: "防禦建築：使相鄰 4 格獲得 +25% 生命，且開戰時賦予厚重護盾。",
stats: { hp: 340, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.35, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "hp", pct: 0.25, flat: 0, permanent: false }, stacking: "add", cap: 10 },
{ trigger: "onBattleStart", condition: "always", target: "adjacent4", effect: "grantShield", params: { amount: 50, pctMaxHp: 0.25, duration: 15 }, stacking: "add", cap: 5 }
]
},
{
id: "k01_c7",
kingId: "k01",
name: "戰鼓號令",
type: "spell",
role: "buff",
spriteKey: "spell_drum",
desc: "即時法術：選定領地格及其相鄰 4 格永久獲得 +18% 攻速與 +16% 攻擊。",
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
desc: "以友軍犧牲換取無盡力量的血族霸主，透過惡魔祭壇疊攻與吸血以戰養戰。",
citadelSkill: {
id: "cs_k02",
name: "血爆收割",
cooldown: 7.5,
desc: "引爆目標區域的猩紅血能重創敵軍，並為全場友軍回復大量生命。",
effects: [
{ trigger: "onCitadelCast", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 125, radius: 135, scaleAtk: 1.3 }, stacking: "none", cap: 1 },
{ trigger: "onCitadelCast", condition: "always", target: "allAllies", effect: "healAllies", params: { amount: 45, pctMaxHp: 0.14, radius: 999 }, stacking: "none", cap: 1 }
]
},
cards: [
{
id: "k02_c1",
kingId: "k02",
name: "血祭狂徒",
type: "unit",
role: "melee",
spriteKey: "unit_zealot",
desc: "成群衝鋒的狂熱血徒，高速接戰並為惡魔祭壇提供豐沛祭品。",
stats: { hp: 80, atk: 24, atkSpeed: 1.32, range: 30, moveSpeed: 94, count: 10, armor: 0.0, critRate: 0.12, cdr: 0 },
effects: [
{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 10, unitKey: "unit_zealot" }, stacking: "add", cap: 400 }
]
},
{
id: "k02_c2",
kingId: "k02",
name: "吸血鬼領主",
type: "unit",
role: "melee",
spriteKey: "unit_vampire",
desc: "高貴的猩紅精銳，攻擊自帶 32% 吸血效果，單挑與續戰力極強。",
stats: { hp: 220, atk: 36, atkSpeed: 1.15, range: 38, moveSpeed: 76, count: 3, armor: 0.16, critRate: 0.2, cdr: 0 },
effects: [
{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 3, unitKey: "unit_vampire" }, stacking: "add", cap: 200 },
{ trigger: "onAttack", condition: "always", target: "self", effect: "lifesteal", params: { pct: 0.32 }, stacking: "add", cap: 1.5 }
]
},
{
id: "k02_c3",
kingId: "k02",
name: "惡魔祭壇",
type: "building",
role: "aura",
spriteKey: "bld_demon_altar",
desc: "核心成長建築：每當友軍單位陣亡，相鄰 4 格單位永久獲得 +1% 攻擊力。",
stats: { hp: 210, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.12, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onAllyDeath", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "atk", pct: 0.01, flat: 0, permanent: true }, stacking: "add", cap: 50 }
]
},
{
id: "k02_c4",
kingId: "k02",
name: "血池",
type: "building",
role: "aura",
spriteKey: "bld_blood_pool",
desc: "光環建築：使相鄰 4 格友軍獲得 22% 攻擊吸血與 +18% 生命值。",
stats: { hp: 185, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.1, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "hp", pct: 0.18, flat: 0, permanent: false }, stacking: "add", cap: 10 },
{ trigger: "onAttack", condition: "always", target: "adjacent4", effect: "lifesteal", params: { pct: 0.22 }, stacking: "add", cap: 1.5 }
]
},
{
id: "k02_c5",
kingId: "k02",
name: "猩紅尖塔",
type: "tower",
role: "ranged",
spriteKey: "tower_crimson",
desc: "防禦塔：發射鮮血鎖鏈，於 3 名敵軍之間彈跳造成高額傷害。",
stats: { hp: 195, atk: 34, atkSpeed: 0.95, range: 435, moveSpeed: 0, count: 1, armor: 0.1, critRate: 0.14, cdr: 0 },
effects: [
{ trigger: "onAttack", condition: "always", target: "enemy", effect: "chainDamage", params: { amount: 28, jumps: 3, falloff: 0.82 }, stacking: "none", cap: 1 }
]
},
{
id: "k02_c6",
kingId: "k02",
name: "獻祭儀式",
type: "spell",
role: "buff",
spriteKey: "spell_sacrifice",
desc: "即時法術：選定格永久獲得 +38% 攻擊力並額外增加 +2 名兵力。",
stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onPlace", condition: "always", target: "target", effect: "buffSelfPermanent", params: { stat: "atk", pct: 0.38, flat: 0 }, stacking: "add", cap: 10 },
{ trigger: "onPlace", condition: "always", target: "target", effect: "buffSelfPermanent", params: { stat: "count", pct: 0, flat: 2 }, stacking: "add", cap: 200 }
]
},
{
id: "k02_c7",
kingId: "k02",
name: "嗜血狂潮",
type: "spell",
role: "buff",
spriteKey: "spell_frenzy",
desc: "即時法術：全領地單位永久獲得 +12% 攻速與 +10% 暴擊率。",
stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onPlace", condition: "always", target: "allTiles", effect: "buffSelfPermanent", params: { stat: "atkSpeed", pct: 0.12, flat: 0 }, stacking: "add", cap: 10 },
{ trigger: "onPlace", condition: "always", target: "allTiles", effect: "buffSelfPermanent", params: { stat: "critRate", pct: 0, flat: 0.1 }, stacking: "add", cap: 1 }
]
}
]
},
{
id: "k03",
name: "黃金之王",
title: "財富主宰",
color: "#eab308",
accent: "#ca8a04",
spriteKey: "king_k03",
desc: "以磅礴金幣碾壓戰局的商業帝國，靠金庫生息與印鈔機將財富轉化為極致攻速。",
citadelSkill: {
id: "cs_k03",
name: "金幣雨",
cooldown: 8.5,
desc: "天降純金重擊目標敵群，同時為王室國庫補充 +18 金幣。",
effects: [
{ trigger: "onCitadelCast", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 105, radius: 145, scaleAtk: 1.1 }, stacking: "none", cap: 1 },
{ trigger: "onCitadelCast", condition: "always", target: "global", effect: "gainGold", params: { amount: 18, pctInterest: 0 }, stacking: "none", cap: 1 }
]
},
cards: [
{
id: "k03_c1",
kingId: "k03",
name: "黃金傭兵",
type: "unit",
role: "melee",
spriteKey: "unit_mercenary",
desc: "裝備奢華金甲的重裝傭兵，綜合體質優異且暴擊率不俗。",
stats: { hp: 135, atk: 24, atkSpeed: 1.1, range: 34, moveSpeed: 74, count: 6, armor: 0.18, critRate: 0.18, cdr: 0 },
effects: [
{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 6, unitKey: "unit_mercenary" }, stacking: "add", cap: 300 }
]
},
{
id: "k03_c2",
kingId: "k03",
name: "賞金獵手",
type: "unit",
role: "ranged",
spriteKey: "unit_bounty",
desc: "精準的火銃遠程射手，戰勝年份結束後額外搜刮隨機賞金。",
stats: { hp: 72, atk: 26, atkSpeed: 1.15, range: 210, moveSpeed: 64, count: 5, armor: 0.08, critRate: 0.24, cdr: 0 },
effects: [
{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 5, unitKey: "unit_bounty" }, stacking: "add", cap: 300 },
{ trigger: "onYearEnd", condition: "always", target: "global", effect: "grantRandomLoot", params: { goldMin: 8, goldMax: 20, cardChance: 0 }, stacking: "add", cap: 100 }
]
},
{
id: "k03_c3",
kingId: "k03",
name: "金庫",
type: "building",
role: "economy",
spriteKey: "bld_vault",
desc: "經濟建築：每年結束獲得 +12 金幣與當前國庫 15% 複利利息。",
stats: { hp: 240, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.25, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onYearEnd", condition: "always", target: "global", effect: "gainGold", params: { amount: 12, pctInterest: 0.15 }, stacking: "add", cap: 100 }
]
},
{
id: "k03_c4",
kingId: "k03",
name: "印鈔機",
type: "building",
role: "aura",
spriteKey: "bld_mint",
desc: "核心引擎：每年開戰前消耗 15 金幣，使相鄰 4 格永久獲得 +14% 攻速。",
stats: { hp: 190, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.15, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "goldToAtkSpeed", params: { goldCost: 15, pct: 0.14 }, stacking: "add", cap: 50 }
]
},
{
id: "k03_c5",
kingId: "k03",
name: "商隊驛站",
type: "building",
role: "aura",
spriteKey: "bld_caravan",
desc: "使相鄰 4 格獲得 +18% 暴擊率，且每年額外進貢 +10 金幣。",
stats: { hp: 180, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.12, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "critRate", pct: 0, flat: 0.18, permanent: false }, stacking: "add", cap: 1 },
{ trigger: "onYearEnd", condition: "always", target: "global", effect: "gainGold", params: { amount: 10, pctInterest: 0 }, stacking: "add", cap: 100 }
]
},
{
id: "k03_c6",
kingId: "k03",
name: "點金塔",
type: "tower",
role: "ranged",
spriteKey: "tower_midas",
desc: "高暴擊射線防禦塔，攻擊附帶緩速效果並於每年產出額外金幣。",
stats: { hp: 200, atk: 38, atkSpeed: 1.05, range: 440, moveSpeed: 0, count: 1, armor: 0.15, critRate: 0.25, cdr: 0 },
effects: [
{ trigger: "onAttack", condition: "always", target: "enemy", effect: "applySlow", params: { pct: 0.3, duration: 2.5 }, stacking: "refresh", cap: 1 },
{ trigger: "onYearEnd", condition: "always", target: "global", effect: "gainGold", params: { amount: 8, pctInterest: 0 }, stacking: "add", cap: 100 }
]
},
{
id: "k03_c7",
kingId: "k03",
name: "重賞徵兵",
type: "spell",
role: "buff",
spriteKey: "spell_bounty_call",
desc: "即時法術：立即獲得 +30 金幣，並使選定領地格永久 +3 名兵力與 +15% 攻擊。",
stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onPlace", condition: "always", target: "global", effect: "gainGold", params: { amount: 30, pctInterest: 0 }, stacking: "none", cap: 1 },
{ trigger: "onPlace", condition: "always", target: "target", effect: "buffSelfPermanent", params: { stat: "count", pct: 0, flat: 3 }, stacking: "add", cap: 200 },
{ trigger: "onPlace", condition: "always", target: "target", effect: "buffSelfPermanent", params: { stat: "atk", pct: 0.15, flat: 0 }, stacking: "add", cap: 10 }
]
}
]
}
]
});

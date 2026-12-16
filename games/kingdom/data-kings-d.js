window.RL_REGISTER("kingdom", "kings_d", {
schemaVersion: 1,
kings: [
{
id: "k10",
name: "聖光教皇王",
title: "神聖仲裁者",
color: "#fef08a",
accent: "#eab308",
spriteKey: "king_k10",
desc: "擁有奇蹟復活、厚重聖盾與全場治療的神聖教廷，讓整支軍團化作不滅光輝。",
citadelSkill: {
id: "cs_k10",
name: "聖光審判",
cooldown: 8.0,
desc: "降下神聖光柱審判敵群，同時為全場友軍恢復大量生命值。",
effects: [
{ trigger: "onCitadelCast", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 115, radius: 135, scaleAtk: 1.2 }, stacking: "none", cap: 1 },
{ trigger: "onCitadelCast", condition: "always", target: "allAllies", effect: "healAllies", params: { amount: 65, pctMaxHp: 0.22, radius: 999 }, stacking: "none", cap: 1 }
]
},
cards: [
{
id: "k10_c1",
kingId: "k10",
name: "聖殿騎士",
type: "unit",
role: "melee",
spriteKey: "unit_paladin",
desc: "身披聖光重甲的十字軍精銳，高護甲且攻擊時附帶生命回復。",
stats: { hp: 200, atk: 24, atkSpeed: 1.0, range: 36, moveSpeed: 68, count: 5, armor: 0.28, critRate: 0.1, cdr: 0 },
effects: [
{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 5, unitKey: "unit_paladin" }, stacking: "add", cap: 250 },
{ trigger: "onAttack", condition: "always", target: "self", effect: "lifesteal", params: { pct: 0.18 }, stacking: "add", cap: 1.5 }
]
},
{
id: "k10_c2",
kingId: "k10",
name: "牧師團",
type: "unit",
role: "ranged",
spriteKey: "unit_cleric",
desc: "神聖支援部隊，每次施放聖光攻擊時同步治療一名受傷友軍。",
stats: { hp: 82, atk: 18, atkSpeed: 1.15, range: 220, moveSpeed: 60, count: 6, armor: 0.1, critRate: 0.1, cdr: 0 },
effects: [
{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 6, unitKey: "unit_cleric" }, stacking: "add", cap: 250 },
{ trigger: "onAttack", condition: "always", target: "ally", effect: "healAllies", params: { amount: 24, pctMaxHp: 0.08, radius: 400 }, stacking: "none", cap: 1 }
]
},
{
id: "k10_c3",
kingId: "k10",
name: "治療聖堂",
type: "building",
role: "aura",
spriteKey: "bld_cathedral",
desc: "神聖建築：使相鄰 4 格獲得 +32% 生命值與 18% 攻擊回血。",
stats: { hp: 240, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.2, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "hp", pct: 0.32, flat: 0, permanent: false }, stacking: "add", cap: 10 },
{ trigger: "onAttack", condition: "always", target: "adjacent4", effect: "lifesteal", params: { pct: 0.18 }, stacking: "add", cap: 1.5 }
]
},
{
id: "k10_c4",
kingId: "k10",
name: "聖盾祭壇",
type: "building",
role: "defense",
spriteKey: "bld_aegis_altar",
desc: "光環建築：開戰時為相鄰 4 格賦予等同 40% 最大生命的厚重聖盾。",
stats: { hp: 230, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.25, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onBattleStart", condition: "always", target: "adjacent4", effect: "grantShield", params: { amount: 80, pctMaxHp: 0.4, duration: 25 }, stacking: "add", cap: 5 }
]
},
{
id: "k10_c5",
kingId: "k10",
name: "審判光塔",
type: "tower",
role: "ranged",
spriteKey: "tower_judgment",
desc: "釋放高能審判光束的聖塔，範圍灼燒敵軍並治療前排友軍。",
stats: { hp: 220, atk: 40, atkSpeed: 0.95, range: 460, moveSpeed: 0, count: 1, armor: 0.18, critRate: 0.15, cdr: 0 },
effects: [
{ trigger: "onAttack", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 22, radius: 80, scaleAtk: 0.65 }, stacking: "none", cap: 1 },
{ trigger: "onAttack", condition: "always", target: "ally", effect: "healAllies", params: { amount: 28, pctMaxHp: 0.06, radius: 600 }, stacking: "none", cap: 1 }
]
},
{
id: "k10_c6",
kingId: "k10",
name: "奇蹟復活",
type: "building",
role: "special",
spriteKey: "bld_miracle",
desc: "傳奇建築：在場時，所有我方士兵陣亡後自動奇蹟復活一次（恢復 55% 生命）！",
stats: { hp: 220, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.2, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onPlace", condition: "always", target: "global", effect: "custom", key: "resurrectFallen", params: {}, stacking: "none", cap: 1 }
]
},
{
id: "k10_c7",
kingId: "k10",
name: "神聖祈禱",
type: "spell",
role: "buff",
spriteKey: "spell_prayer",
desc: "即時法術：全領地單位永久獲得 +20% 生命、+14% 攻擊與 +5% 護甲。",
stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onPlace", condition: "always", target: "allTiles", effect: "buffSelfPermanent", params: { stat: "hp", pct: 0.2, flat: 0 }, stacking: "add", cap: 10 },
{ trigger: "onPlace", condition: "always", target: "allTiles", effect: "buffSelfPermanent", params: { stat: "atk", pct: 0.14, flat: 0 }, stacking: "add", cap: 10 },
{ trigger: "onPlace", condition: "always", target: "allTiles", effect: "buffSelfPermanent", params: { stat: "armor", pct: 0, flat: 0.05 }, stacking: "add", cap: 0.6 }
]
}
]
},
{
id: "k11",
name: "風暴海盜王",
title: "七海霸主",
color: "#0ea5e9",
accent: "#0369a1",
spriteKey: "king_k11",
desc: "以艦炮齊射與掠奪藏寶庫縱橫四海的海洋霸主，越打越富有且火力兇猛。",
citadelSkill: {
id: "cs_k11",
name: "艦隊齊射",
cooldown: 8.0,
desc: "召喚海盜旗艦齊射重磅砲彈，轟炸目標大範圍敵軍並掠奪 +12 金幣。",
effects: [
{ trigger: "onCitadelCast", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 140, radius: 150, scaleAtk: 1.35 }, stacking: "none", cap: 1 },
{ trigger: "onCitadelCast", condition: "always", target: "global", effect: "gainGold", params: { amount: 12, pctInterest: 0 }, stacking: "none", cap: 1 }
]
},
cards: [
{
id: "k11_c1",
kingId: "k11",
name: "登船水手",
type: "unit",
role: "melee",
spriteKey: "unit_corsair",
desc: "悍不畏死的海盜彎刀手，高攻速高移速衝散敵陣。",
stats: { hp: 108, atk: 24, atkSpeed: 1.35, range: 32, moveSpeed: 90, count: 8, armor: 0.08, critRate: 0.16, cdr: 0 },
effects: [
{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 8, unitKey: "unit_corsair" }, stacking: "add", cap: 350 }
]
},
{
id: "k11_c2",
kingId: "k11",
name: "火砲手",
type: "unit",
role: "ranged",
spriteKey: "unit_cannoneer",
desc: "扛著手砲的重火力海盜，每次開火對目標周圍造成爆炸濺射。",
stats: { hp: 88, atk: 32, atkSpeed: 0.9, range: 205, moveSpeed: 60, count: 5, armor: 0.08, critRate: 0.14, cdr: 0 },
effects: [
{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 5, unitKey: "unit_cannoneer" }, stacking: "add", cap: 250 },
{ trigger: "onAttack", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 18, radius: 68, scaleAtk: 0.65 }, stacking: "none", cap: 1 }
]
},
{
id: "k11_c3",
kingId: "k11",
name: "海盜戰艦",
type: "tower",
role: "siege",
spriteKey: "tower_galleon",
desc: "重裝武裝帆船砲塔，遠距離轟炸大範圍敵軍並附帶擊退緩速。",
stats: { hp: 280, atk: 54, atkSpeed: 0.62, range: 490, moveSpeed: 0, count: 1, armor: 0.22, critRate: 0.16, cdr: 0 },
effects: [
{ trigger: "onAttack", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 36, radius: 105, scaleAtk: 0.9 }, stacking: "none", cap: 1 },
{ trigger: "onAttack", condition: "always", target: "enemyArea", effect: "applySlow", params: { pct: 0.3, duration: 2.5 }, stacking: "refresh", cap: 1 }
]
},
{
id: "k11_c4",
kingId: "k11",
name: "藏寶庫",
type: "building",
role: "economy",
spriteKey: "bld_treasure",
desc: "戰利品建築：每年戰勝結束掉落隨機寶箱（獲得 18–42 金幣）。",
stats: { hp: 210, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.18, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onYearEnd", condition: "always", target: "global", effect: "grantRandomLoot", params: { goldMin: 18, goldMax: 42, cardChance: 0.2 }, stacking: "add", cap: 100 }
]
},
{
id: "k11_c5",
kingId: "k11",
name: "燈塔",
type: "building",
role: "aura",
spriteKey: "bld_lighthouse",
desc: "光環建築：使相鄰 4 格獲得 +30% 攻速與 +16% 暴擊率。",
stats: { hp: 200, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.18, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "atkSpeed", pct: 0.3, flat: 0, permanent: false }, stacking: "add", cap: 10 },
{ trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "critRate", pct: 0, flat: 0.16, permanent: false }, stacking: "add", cap: 1.5 }
]
},
{
id: "k11_c6",
kingId: "k11",
name: "掠奪法令",
type: "spell",
role: "buff",
spriteKey: "spell_plunder",
desc: "即時法術：立即掠奪 25–55 隨機金幣，並使領地擴張 1 圈（最高 6×6）。",
stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onPlace", condition: "always", target: "global", effect: "grantRandomLoot", params: { goldMin: 25, goldMax: 55, cardChance: 0 }, stacking: "none", cap: 1 },
{ trigger: "onPlace", condition: "always", target: "global", effect: "expandGrid", params: { targetSize: 6 }, stacking: "none", cap: 1 }
]
},
{
id: "k11_c7",
kingId: "k11",
name: "狂風巨浪",
type: "spell",
role: "buff",
spriteKey: "spell_maelstrom",
desc: "即時法術：選定格與相鄰 4 格永久獲得 +24% 攻速與 +18% 攻擊力。",
stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onPlace", condition: "always", target: "targetAndAdj4", effect: "buffSelfPermanent", params: { stat: "atkSpeed", pct: 0.24, flat: 0 }, stacking: "add", cap: 10 },
{ trigger: "onPlace", condition: "always", target: "targetAndAdj4", effect: "buffSelfPermanent", params: { stat: "atk", pct: 0.18, flat: 0 }, stacking: "add", cap: 10 }
]
}
]
},
{
id: "k12",
name: "時間星象王",
title: "永恆編織者",
color: "#a855f7",
accent: "#6b21a8",
spriteKey: "king_k12",
desc: "掌控時空凝滯與雙倍年份成長的星界帝王，後期疊層滾雪球速度冠絕十二王。",
citadelSkill: {
id: "cs_k12",
name: "時空凝滯",
cooldown: 9.0,
desc: "凍結全場敵軍 3.5 秒並對目標區域釋放星界震盪重擊。",
effects: [
{ trigger: "onCitadelCast", condition: "always", target: "allEnemies", effect: "custom", key: "timeFreezeField", params: {}, stacking: "refresh", cap: 1 },
{ trigger: "onCitadelCast", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 100, radius: 160, scaleAtk: 1.2 }, stacking: "none", cap: 1 }
]
},
cards: [
{
id: "k12_c1",
kingId: "k12",
name: "時空守衛",
type: "unit",
role: "melee",
spriteKey: "unit_chronoguard",
desc: "身纏時間砂礫的星界衛士，攻擊大幅減緩敵軍並擁有高護甲。",
stats: { hp: 185, atk: 24, atkSpeed: 1.15, range: 36, moveSpeed: 76, count: 5, armor: 0.24, critRate: 0.12, cdr: 0 },
effects: [
{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 5, unitKey: "unit_chronoguard" }, stacking: "add", cap: 250 },
{ trigger: "onAttack", condition: "always", target: "enemy", effect: "applySlow", params: { pct: 0.35, duration: 2.5 }, stacking: "refresh", cap: 1 }
]
},
{
id: "k12_c2",
kingId: "k12",
name: "星界射手",
type: "unit",
role: "ranged",
spriteKey: "unit_astral_archer",
desc: "射出星光箭矢的遠程射手，連鎖跳躍 2 名敵人並極速連發。",
stats: { hp: 72, atk: 24, atkSpeed: 1.4, range: 240, moveSpeed: 64, count: 6, armor: 0.06, critRate: 0.18, cdr: 0 },
effects: [
{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 6, unitKey: "unit_astral_archer" }, stacking: "add", cap: 300 },
{ trigger: "onAttack", condition: "always", target: "enemy", effect: "chainDamage", params: { amount: 14, jumps: 2, falloff: 0.85 }, stacking: "none", cap: 1 }
]
},
{
id: "k12_c3",
kingId: "k12",
name: "日晷塔",
type: "tower",
role: "ranged",
spriteKey: "tower_sundial",
desc: "時間防禦塔：使相鄰 4 格攻速 +28% 並縮短主堡技冷卻 +18%，攻擊緩速敵軍。",
stats: { hp: 215, atk: 32, atkSpeed: 1.15, range: 455, moveSpeed: 0, count: 1, armor: 0.16, critRate: 0.15, cdr: 0 },
effects: [
{ trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "atkSpeed", pct: 0.28, flat: 0, permanent: false }, stacking: "add", cap: 10 },
{ trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "cdr", pct: 0, flat: 0.18, permanent: false }, stacking: "add", cap: 0.65 },
{ trigger: "onAttack", condition: "always", target: "enemy", effect: "applySlow", params: { pct: 0.35, duration: 3.0 }, stacking: "refresh", cap: 1 }
]
},
{
id: "k12_c4",
kingId: "k12",
name: "星象觀測台",
type: "building",
role: "special",
spriteKey: "bld_observatory",
desc: "傳奇建築：在場時，所有「每年結束（onYearEnd）」永久成長建築疊層翻倍！",
stats: { hp: 210, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.18, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onPlace", condition: "always", target: "global", effect: "custom", key: "doubleYearGrowth", params: {}, stacking: "none", cap: 1 }
]
},
{
id: "k12_c5",
kingId: "k12",
name: "時光沙漏",
type: "building",
role: "aura",
spriteKey: "bld_hourglass",
desc: "成長建築：每年結束使相鄰 4 格永久獲得 +12% 攻速與 +12% 攻擊。",
stats: { hp: 195, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.15, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onYearEnd", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "atkSpeed", pct: 0.12, flat: 0, permanent: true }, stacking: "add", cap: 20 },
{ trigger: "onYearEnd", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "atk", pct: 0.12, flat: 0, permanent: true }, stacking: "add", cap: 20 }
]
},
{
id: "k12_c6",
kingId: "k12",
name: "回溯重鑄",
type: "spell",
role: "buff",
spriteKey: "spell_rewind",
desc: "即時法術：複製選定領地格至最近空地，並為其賦予 +15% 攻速。",
stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onPlace", condition: "always", target: "target", effect: "cloneSquad", params: { copies: 1, statPct: 1.0 }, stacking: "none", cap: 1 },
{ trigger: "onPlace", condition: "always", target: "target", effect: "buffSelfPermanent", params: { stat: "atkSpeed", pct: 0.15, flat: 0 }, stacking: "add", cap: 10 }
]
},
{
id: "k12_c7",
kingId: "k12",
name: "時間加速",
type: "spell",
role: "buff",
spriteKey: "spell_haste",
desc: "即時法術：全領地單位永久獲得 +18% 攻速與 +8% 主堡冷卻縮減。",
stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onPlace", condition: "always", target: "allTiles", effect: "buffSelfPermanent", params: { stat: "atkSpeed", pct: 0.18, flat: 0 }, stacking: "add", cap: 10 },
{ trigger: "onPlace", condition: "always", target: "allTiles", effect: "buffSelfPermanent", params: { stat: "cdr", pct: 0, flat: 0.08 }, stacking: "add", cap: 0.65 }
]
}
]
}
]
});

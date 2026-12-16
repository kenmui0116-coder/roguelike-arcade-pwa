window.RL_REGISTER("kingdom", "kings_c", {
schemaVersion: 1,
kings: [
{
id: "k07",
name: "亡靈之王",
title: "骸骨君主",
color: "#94a3b8",
accent: "#475569",
spriteKey: "king_k07",
desc: "統御無盡骷髏海與骨龍軍團的冥界君王，每場戰役都能召喚更多亡骸疊加兵力。",
citadelSkill: {
id: "cs_k07",
name: "死靈震爆",
cooldown: 8.0,
desc: "在戰場中央引爆冥界死靈衝擊波，重創大範圍敵軍並施加緩速。",
effects: [
{ trigger: "onCitadelCast", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 130, radius: 145, scaleAtk: 1.35 }, stacking: "none", cap: 1 },
{ trigger: "onCitadelCast", condition: "always", target: "enemyArea", effect: "applySlow", params: { pct: 0.32, duration: 3.5 }, stacking: "refresh", cap: 1 }
]
},
cards: [
{
id: "k07_c1",
kingId: "k07",
name: "骷髏海",
type: "unit",
role: "melee",
spriteKey: "unit_skeleton",
desc: "數量極為龐大的白骨步兵潮，陣亡時還能再召出殘骸繼續死戰。",
stats: { hp: 52, atk: 14, atkSpeed: 1.25, range: 28, moveSpeed: 84, count: 16, armor: 0.0, critRate: 0.08, cdr: 0 },
effects: [
{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 16, unitKey: "unit_skeleton" }, stacking: "add", cap: 500 },
{ trigger: "onAllyDeath", condition: "always", target: "self", effect: "summonOnDeath", params: { count: 1, unitKey: "unit_skeleton", hpPct: 0.35 }, stacking: "none", cap: 1 }
]
},
{
id: "k07_c2",
kingId: "k07",
name: "死靈法師",
type: "unit",
role: "ranged",
spriteKey: "unit_necro",
desc: "操控冥火的遠程法師團，攻擊附帶吸血並於每年結束增強自身兵力。",
stats: { hp: 74, atk: 24, atkSpeed: 1.05, range: 215, moveSpeed: 56, count: 5, armor: 0.06, critRate: 0.14, cdr: 0 },
effects: [
{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 5, unitKey: "unit_necro" }, stacking: "add", cap: 300 },
{ trigger: "onAttack", condition: "always", target: "self", effect: "lifesteal", params: { pct: 0.2 }, stacking: "add", cap: 1.5 },
{ trigger: "onYearEnd", condition: "always", target: "self", effect: "buffSelfPermanent", params: { stat: "count", pct: 0, flat: 1 }, stacking: "add", cap: 300 }
]
},
{
id: "k07_c3",
kingId: "k07",
name: "古墓園",
type: "building",
role: "aura",
spriteKey: "bld_graveyard",
desc: "核心成長建築：每年戰勝結束時，為相鄰 4 格永久召骸疊加 +3 名兵力。",
stats: { hp: 200, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.18, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onYearEnd", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "count", pct: 0, flat: 3, permanent: true }, stacking: "add", cap: 400 }
]
},
{
id: "k07_c4",
kingId: "k07",
name: "靈魂收割塔",
type: "tower",
role: "ranged",
spriteKey: "tower_soul",
desc: "發射穿透靈魂箭的冥塔，連鎖彈跳 4 名敵軍並吸取生命。",
stats: { hp: 200, atk: 34, atkSpeed: 1.05, range: 445, moveSpeed: 0, count: 1, armor: 0.14, critRate: 0.16, cdr: 0 },
effects: [
{ trigger: "onAttack", condition: "always", target: "enemy", effect: "chainDamage", params: { amount: 26, jumps: 4, falloff: 0.85 }, stacking: "none", cap: 1 },
{ trigger: "onAttack", condition: "always", target: "self", effect: "lifesteal", params: { pct: 0.25 }, stacking: "add", cap: 1.5 }
]
},
{
id: "k07_c5",
kingId: "k07",
name: "骨龍巢穴",
type: "unit",
role: "melee",
spriteKey: "unit_bonedragon",
desc: "召喚遠古骸骨巨龍，超高血量並以吐息對周圍敵人造成範圍傷害。",
stats: { hp: 380, atk: 54, atkSpeed: 0.85, range: 65, moveSpeed: 72, count: 2, armor: 0.28, critRate: 0.15, cdr: 0 },
effects: [
{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 2, unitKey: "unit_bonedragon" }, stacking: "add", cap: 100 },
{ trigger: "onAttack", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 26, radius: 85, scaleAtk: 0.65 }, stacking: "none", cap: 1 }
]
},
{
id: "k07_c6",
kingId: "k07",
name: "亡者復甦",
type: "spell",
role: "buff",
spriteKey: "spell_raise_dead",
desc: "即時法術：選定兵營永久增加 +5 名兵力與 +15% 生命值。",
stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onPlace", condition: "always", target: "target", effect: "buffSelfPermanent", params: { stat: "count", pct: 0, flat: 5 }, stacking: "add", cap: 400 },
{ trigger: "onPlace", condition: "always", target: "target", effect: "buffSelfPermanent", params: { stat: "hp", pct: 0.15, flat: 0 }, stacking: "add", cap: 10 }
]
},
{
id: "k07_c7",
kingId: "k07",
name: "靈魂虹吸",
type: "spell",
role: "buff",
spriteKey: "spell_siphon",
desc: "即時法術：選定格及其相鄰 4 格永久獲得 +22% 攻擊與 +18% 生命。",
stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onPlace", condition: "always", target: "targetAndAdj4", effect: "buffSelfPermanent", params: { stat: "atk", pct: 0.22, flat: 0 }, stacking: "add", cap: 10 },
{ trigger: "onPlace", condition: "always", target: "targetAndAdj4", effect: "buffSelfPermanent", params: { stat: "hp", pct: 0.18, flat: 0 }, stacking: "add", cap: 10 }
]
}
]
},
{
id: "k08",
name: "巨人石王",
title: "山嶽泰坦",
color: "#a8a29e",
accent: "#78716c",
spriteKey: "king_k08",
desc: "不動如山的巨岩王朝，憑藉厚重護甲、高倍反傷壁壘與震盪巨石粉碎一切來犯者。",
citadelSkill: {
id: "cs_k08",
name: "隕石天降",
cooldown: 9.0,
desc: "召喚燃燒巨型隕石砸落敵陣，造成極高額範圍重傷並重度緩速。",
effects: [
{ trigger: "onCitadelCast", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 165, radius: 140, scaleAtk: 1.5 }, stacking: "none", cap: 1 },
{ trigger: "onCitadelCast", condition: "always", target: "enemyArea", effect: "applySlow", params: { pct: 0.45, duration: 4.0 }, stacking: "refresh", cap: 1 }
]
},
cards: [
{
id: "k08_c1",
kingId: "k08",
name: "岩石巨像",
type: "unit",
role: "melee",
spriteKey: "unit_colossus",
desc: "極致耐打的山嶽巨像，超高護甲並自帶 30% 反傷荊棘。",
stats: { hp: 360, atk: 34, atkSpeed: 0.78, range: 42, moveSpeed: 48, count: 2, armor: 0.42, critRate: 0.08, cdr: 0 },
effects: [
{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 2, unitKey: "unit_colossus" }, stacking: "add", cap: 120 },
{ trigger: "onAttack", condition: "always", target: "self", effect: "applyThorns", params: { pct: 0.3, flat: 0 }, stacking: "add", cap: 3 }
]
},
{
id: "k08_c2",
kingId: "k08",
name: "巨魔投石手",
type: "unit",
role: "ranged",
spriteKey: "unit_troll",
desc: "拋擲巨岩的遠程巨人，每次攻擊皆引發小範圍碎石濺射。",
stats: { hp: 165, atk: 36, atkSpeed: 0.82, range: 215, moveSpeed: 54, count: 4, armor: 0.18, critRate: 0.12, cdr: 0 },
effects: [
{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 4, unitKey: "unit_troll" }, stacking: "add", cap: 200 },
{ trigger: "onAttack", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 18, radius: 65, scaleAtk: 0.6 }, stacking: "none", cap: 1 }
]
},
{
id: "k08_c3",
kingId: "k08",
name: "反傷壁壘",
type: "building",
role: "defense",
spriteKey: "bld_thorns_wall",
desc: "防禦光環：使相鄰 4 格獲得 +40% 荊棘反傷與 +15% 護甲。",
stats: { hp: 360, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.4, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "armor", pct: 0, flat: 0.15, permanent: false }, stacking: "add", cap: 0.85 },
{ trigger: "onAttack", condition: "always", target: "adjacent4", effect: "applyThorns", params: { pct: 0.4, flat: 0 }, stacking: "add", cap: 3 }
]
},
{
id: "k08_c4",
kingId: "k08",
name: "符文採石場",
type: "building",
role: "aura",
spriteKey: "bld_quarry",
desc: "成長建築：每年結束使相鄰 4 格永久獲得 +18% 生命並產出 +10 金幣。",
stats: { hp: 240, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.25, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onYearEnd", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "hp", pct: 0.18, flat: 0, permanent: true }, stacking: "add", cap: 25 },
{ trigger: "onYearEnd", condition: "always", target: "global", effect: "gainGold", params: { amount: 10, pctInterest: 0 }, stacking: "add", cap: 100 }
]
},
{
id: "k08_c5",
kingId: "k08",
name: "地震塔",
type: "tower",
role: "siege",
spriteKey: "tower_quake",
desc: "震盪大地防禦塔，大範圍重擊並使敵軍陷入 40% 緩速。",
stats: { hp: 260, atk: 44, atkSpeed: 0.65, range: 440, moveSpeed: 0, count: 1, armor: 0.25, critRate: 0.1, cdr: 0 },
effects: [
{ trigger: "onAttack", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 30, radius: 110, scaleAtk: 0.8 }, stacking: "none", cap: 1 },
{ trigger: "onAttack", condition: "always", target: "enemyArea", effect: "applySlow", params: { pct: 0.4, duration: 3.0 }, stacking: "refresh", cap: 1 }
]
},
{
id: "k08_c6",
kingId: "k08",
name: "泰坦鍛爐",
type: "building",
role: "aura",
spriteKey: "bld_titan_forge",
desc: "使相鄰 4 格獲得 +32% 生命值與 +22% 攻擊力。",
stats: { hp: 250, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.28, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "hp", pct: 0.32, flat: 0, permanent: false }, stacking: "add", cap: 10 },
{ trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "atk", pct: 0.22, flat: 0, permanent: false }, stacking: "add", cap: 10 }
]
},
{
id: "k08_c7",
kingId: "k08",
name: "山崩地裂",
type: "spell",
role: "buff",
spriteKey: "spell_landslide",
desc: "即時法術：全領地單位永久獲得 +24% 生命與 +6% 護甲。",
stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onPlace", condition: "always", target: "allTiles", effect: "buffSelfPermanent", params: { stat: "hp", pct: 0.24, flat: 0 }, stacking: "add", cap: 10 },
{ trigger: "onPlace", condition: "always", target: "allTiles", effect: "buffSelfPermanent", params: { stat: "armor", pct: 0, flat: 0.06 }, stacking: "add", cap: 0.6 }
]
}
]
},
{
id: "k09",
name: "暗影刺客王",
title: "夜幕之刃",
color: "#7c3aed",
accent: "#4c1d95",
spriteKey: "king_k09",
desc: "專精切後排、極致暴擊與毒刃斬殺的暗殺教團，瞬間蒸發敵方核心輸出與首領。",
citadelSkill: {
id: "cs_k09",
name: "影刃齊斬",
cooldown: 6.5,
desc: "在目標區域發動暗影連環斬擊，造成高額爆發傷害並附加致命劇毒。",
effects: [
{ trigger: "onCitadelCast", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 120, radius: 115, scaleAtk: 1.4 }, stacking: "none", cap: 1 },
{ trigger: "onCitadelCast", condition: "always", target: "enemyArea", effect: "applyPoison", params: { dps: 28, duration: 5, stacks: 4 }, stacking: "add", cap: 50 }
]
},
cards: [
{
id: "k09_c1",
kingId: "k09",
name: "影襲刺客",
type: "unit",
role: "melee",
spriteKey: "unit_assassin",
desc: "繞後切殺敵軍後排的暗影精銳，超高移速與極高暴擊率。",
stats: { hp: 76, atk: 34, atkSpeed: 1.45, range: 32, moveSpeed: 115, count: 6, armor: 0.05, critRate: 0.35, cdr: 0 },
effects: [
{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 6, unitKey: "unit_assassin" }, stacking: "add", cap: 300 },
{ trigger: "onBattleStart", condition: "always", target: "self", effect: "custom", key: "backlineAssassinate", params: {}, stacking: "none", cap: 1 }
]
},
{
id: "k09_c2",
kingId: "k09",
name: "幻影分身",
type: "unit",
role: "melee",
spriteKey: "unit_phantom",
desc: "高速閃現的影分身部隊，攻擊附加劇毒並成群干擾敵陣。",
stats: { hp: 62, atk: 24, atkSpeed: 1.55, range: 30, moveSpeed: 110, count: 9, armor: 0.02, critRate: 0.25, cdr: 0 },
effects: [
{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 9, unitKey: "unit_phantom" }, stacking: "add", cap: 350 },
{ trigger: "onAttack", condition: "always", target: "enemy", effect: "applyPoison", params: { dps: 12, duration: 4, stacks: 2 }, stacking: "add", cap: 50 }
]
},
{
id: "k09_c3",
kingId: "k09",
name: "暗影公會",
type: "building",
role: "aura",
spriteKey: "bld_shadow_guild",
desc: "光環建築：使相鄰 4 格獲得 +32% 暴擊率與 +20% 攻速。",
stats: { hp: 175, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.1, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "critRate", pct: 0, flat: 0.32, permanent: false }, stacking: "add", cap: 2 },
{ trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "atkSpeed", pct: 0.2, flat: 0, permanent: false }, stacking: "add", cap: 10 }
]
},
{
id: "k09_c4",
kingId: "k09",
name: "毒刃工坊",
type: "building",
role: "aura",
spriteKey: "bld_poison_shop",
desc: "成長建築：每年結束使相鄰 4 格永久獲得 +14% 攻擊力與 +6% 暴擊率。",
stats: { hp: 175, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.1, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onYearEnd", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "atk", pct: 0.14, flat: 0, permanent: true }, stacking: "add", cap: 25 },
{ trigger: "onYearEnd", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "critRate", pct: 0, flat: 0.06, permanent: true }, stacking: "add", cap: 2 }
]
},
{
id: "k09_c5",
kingId: "k09",
name: "迷霧祭壇",
type: "tower",
role: "ranged",
spriteKey: "tower_mist",
desc: "暗影狙擊塔，極高暴擊與射程，專點敵方關鍵目標並附帶劇毒。",
stats: { hp: 180, atk: 48, atkSpeed: 1.1, range: 480, moveSpeed: 0, count: 1, armor: 0.1, critRate: 0.4, cdr: 0 },
effects: [
{ trigger: "onAttack", condition: "always", target: "enemy", effect: "applyPoison", params: { dps: 22, duration: 5, stacks: 3 }, stacking: "add", cap: 50 }
]
},
{
id: "k09_c6",
kingId: "k09",
name: "致命斬殺",
type: "spell",
role: "buff",
spriteKey: "spell_execute",
desc: "即時法術：選定格永久獲得 +45% 攻擊力與 +22% 暴擊率。",
stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onPlace", condition: "always", target: "target", effect: "buffSelfPermanent", params: { stat: "atk", pct: 0.45, flat: 0 }, stacking: "add", cap: 15 },
{ trigger: "onPlace", condition: "always", target: "target", effect: "buffSelfPermanent", params: { stat: "critRate", pct: 0, flat: 0.22 }, stacking: "add", cap: 2 }
]
},
{
id: "k09_c7",
kingId: "k09",
name: "暗幕降臨",
type: "spell",
role: "buff",
spriteKey: "spell_veil",
desc: "即時法術：複製選定刺客或兵營至最近空地，強化暗影突襲陣容。",
stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onPlace", condition: "always", target: "target", effect: "cloneSquad", params: { copies: 1, statPct: 1.0 }, stacking: "none", cap: 1 }
]
}
]
}
]
});

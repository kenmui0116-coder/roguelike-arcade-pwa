window.RL_REGISTER("kingdom", "kings_b", {
schemaVersion: 1,
kings: [
{
id: "k04",
name: "蒸汽科技之王",
title: "齒輪大帝",
color: "#f97316",
accent: "#78716c",
spriteKey: "king_k04",
desc: "以工業火力與過載線圈主宰戰場的機械王朝，極致攻速與範圍砲擊交織成彈幕風暴。",
citadelSkill: {
id: "cs_k04",
name: "軌道電磁砲",
cooldown: 8.5,
desc: "從高空發射超高能量電磁光束，對目標區域造成毀滅性貫穿轟擊。",
effects: [
{ trigger: "onCitadelCast", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 155, radius: 120, scaleAtk: 1.45 }, stacking: "none", cap: 1 }
]
},
cards: [
{
id: "k04_c1",
kingId: "k04",
name: "加特林機槍塔",
type: "tower",
role: "ranged",
spriteKey: "tower_gatling",
desc: "極高射速的旋轉機槍防禦塔，搭配過載線圈可瞬間融化前排敵軍。",
stats: { hp: 210, atk: 16, atkSpeed: 3.2, range: 430, moveSpeed: 0, count: 1, armor: 0.2, critRate: 0.14, cdr: 0 },
effects: [
{ trigger: "onAttack", condition: "always", target: "enemy", effect: "applySlow", params: { pct: 0.15, duration: 1.5 }, stacking: "refresh", cap: 1 }
]
},
{
id: "k04_c2",
kingId: "k04",
name: "蒸汽機甲",
type: "unit",
role: "melee",
spriteKey: "unit_mech",
desc: "重型鋼鐵步行機甲，超高裝甲與範圍震盪鐵拳能碾碎敵軍前陣。",
stats: { hp: 310, atk: 42, atkSpeed: 0.85, range: 40, moveSpeed: 56, count: 2, armor: 0.35, critRate: 0.1, cdr: 0 },
effects: [
{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 2, unitKey: "unit_mech" }, stacking: "add", cap: 150 },
{ trigger: "onAttack", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 18, radius: 65, scaleAtk: 0.5 }, stacking: "none", cap: 1 }
]
},
{
id: "k04_c3",
kingId: "k04",
name: "噴火兵",
type: "unit",
role: "ranged",
spriteKey: "unit_flamer",
desc: "中近距離火焰噴射部隊，每次攻擊點燃敵群造成範圍灼燒。",
stats: { hp: 105, atk: 20, atkSpeed: 1.35, range: 130, moveSpeed: 68, count: 6, armor: 0.12, critRate: 0.1, cdr: 0 },
effects: [
{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 6, unitKey: "unit_flamer" }, stacking: "add", cap: 300 },
{ trigger: "onAttack", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 12, radius: 60, scaleAtk: 0.55 }, stacking: "none", cap: 1 }
]
},
{
id: "k04_c4",
kingId: "k04",
name: "過載線圈",
type: "building",
role: "aura",
spriteKey: "bld_coil",
desc: "核心光環：使相鄰 4 格攻速大幅提升 +65%（升星突破翻倍）。",
stats: { hp: 175, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.15, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "atkSpeed", pct: 0.65, flat: 0, permanent: false }, stacking: "add", cap: 10 }
]
},
{
id: "k04_c5",
kingId: "k04",
name: "齒輪工廠",
type: "building",
role: "aura",
spriteKey: "bld_factory",
desc: "成長建築：每年結束使相鄰 4 格永久獲得 +12% 攻擊與 +10% 生命。",
stats: { hp: 220, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.22, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onYearEnd", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "atk", pct: 0.12, flat: 0, permanent: true }, stacking: "add", cap: 20 },
{ trigger: "onYearEnd", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "hp", pct: 0.1, flat: 0, permanent: true }, stacking: "add", cap: 20 }
]
},
{
id: "k04_c6",
kingId: "k04",
name: "迫擊砲台",
type: "tower",
role: "siege",
spriteKey: "tower_mortar",
desc: "超遠程重型曲射火砲，大範圍炸裂並減緩敵軍推進速度。",
stats: { hp: 230, atk: 52, atkSpeed: 0.5, range: 520, moveSpeed: 0, count: 1, armor: 0.18, critRate: 0.12, cdr: 0 },
effects: [
{ trigger: "onAttack", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 34, radius: 105, scaleAtk: 0.9 }, stacking: "none", cap: 1 },
{ trigger: "onAttack", condition: "always", target: "enemyArea", effect: "applySlow", params: { pct: 0.25, duration: 2.5 }, stacking: "refresh", cap: 1 }
]
},
{
id: "k04_c7",
kingId: "k04",
name: "工業革命",
type: "spell",
role: "buff",
spriteKey: "spell_industry",
desc: "即時法術：全領地單位永久獲得 +16% 攻速，並使主堡技冷卻縮短 +6%。",
stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onPlace", condition: "always", target: "allTiles", effect: "buffSelfPermanent", params: { stat: "atkSpeed", pct: 0.16, flat: 0 }, stacking: "add", cap: 10 },
{ trigger: "onPlace", condition: "always", target: "allTiles", effect: "buffSelfPermanent", params: { stat: "cdr", pct: 0, flat: 0.06 }, stacking: "add", cap: 0.6 }
]
}
]
},
{
id: "k05",
name: "奧術之王",
title: "星穹大法師",
color: "#3b82f6",
accent: "#6366f1",
spriteKey: "king_k05",
desc: "精通連鎖閃電與雙重施法迴響的秘法帝國，能讓每次法術與主堡技雙倍爆發。",
citadelSkill: {
id: "cs_k05",
name: "連鎖天雷",
cooldown: 7.0,
desc: "召喚高壓奧術天雷，在最多 7 名敵軍之間高速彈跳造成重創。",
effects: [
{ trigger: "onCitadelCast", condition: "always", target: "enemy", effect: "chainDamage", params: { amount: 120, jumps: 7, falloff: 0.88 }, stacking: "none", cap: 1 }
]
},
cards: [
{
id: "k05_c1",
kingId: "k05",
name: "秘法導師",
type: "unit",
role: "ranged",
spriteKey: "unit_mage",
desc: "發射彈跳奧術飛彈的精銳法師團，能同時打擊多名敵人。",
stats: { hp: 68, atk: 24, atkSpeed: 1.1, range: 230, moveSpeed: 58, count: 6, armor: 0.05, critRate: 0.16, cdr: 0 },
effects: [
{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 6, unitKey: "unit_mage" }, stacking: "add", cap: 300 },
{ trigger: "onAttack", condition: "always", target: "enemy", effect: "chainDamage", params: { amount: 15, jumps: 2, falloff: 0.8 }, stacking: "none", cap: 1 }
]
},
{
id: "k05_c2",
kingId: "k05",
name: "元素魔像",
type: "unit",
role: "melee",
spriteKey: "unit_golem_arc",
desc: "奧術晶體構築的護衛魔像，開戰自帶厚重護盾與冰霜緩速衝擊。",
stats: { hp: 260, atk: 30, atkSpeed: 0.9, range: 38, moveSpeed: 60, count: 3, armor: 0.25, critRate: 0.08, cdr: 0 },
effects: [
{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 3, unitKey: "unit_golem_arc" }, stacking: "add", cap: 180 },
{ trigger: "onAttack", condition: "always", target: "enemy", effect: "applySlow", params: { pct: 0.3, duration: 2.5 }, stacking: "refresh", cap: 1 }
]
},
{
id: "k05_c3",
kingId: "k05",
name: "閃電塔",
type: "tower",
role: "ranged",
spriteKey: "tower_tesla",
desc: "高頻電弧防禦塔，每次射擊連鎖跳躍 5 名敵人，清群效率頂級。",
stats: { hp: 195, atk: 34, atkSpeed: 1.15, range: 450, moveSpeed: 0, count: 1, armor: 0.12, critRate: 0.15, cdr: 0 },
effects: [
{ trigger: "onAttack", condition: "always", target: "enemy", effect: "chainDamage", params: { amount: 28, jumps: 5, falloff: 0.85 }, stacking: "none", cap: 1 }
]
},
{
id: "k05_c4",
kingId: "k05",
name: "法力尖碑",
type: "building",
role: "aura",
spriteKey: "bld_obelisk",
desc: "光環建築：縮短主堡技冷卻 +16%，並使相鄰 4 格獲得 +22% 攻擊力。",
stats: { hp: 185, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.15, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "cdr", pct: 0, flat: 0.16, permanent: false }, stacking: "add", cap: 0.65 },
{ trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "atk", pct: 0.22, flat: 0, permanent: false }, stacking: "add", cap: 10 }
]
},
{
id: "k05_c5",
kingId: "k05",
name: "符文放大器",
type: "building",
role: "aura",
spriteKey: "bld_amplifier",
desc: "使相鄰 4 格獲得 +24% 暴擊率與 +20% 攻擊力。",
stats: { hp: 175, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.12, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "critRate", pct: 0, flat: 0.24, permanent: false }, stacking: "add", cap: 1.5 },
{ trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "atk", pct: 0.2, flat: 0, permanent: false }, stacking: "add", cap: 10 }
]
},
{
id: "k05_c6",
kingId: "k05",
name: "雙重施法陣",
type: "building",
role: "special",
spriteKey: "bld_echo_circle",
desc: "傳奇建築：在場時，所有即時法術與主堡主動技皆觸發「雙重施法迴響」！",
stats: { hp: 200, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.15, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onPlace", condition: "always", target: "global", effect: "custom", key: "recastSpellEcho", params: {}, stacking: "none", cap: 1 }
]
},
{
id: "k05_c7",
kingId: "k05",
name: "奧術新星",
type: "spell",
role: "buff",
spriteKey: "spell_nova",
desc: "即時法術：選定格與相鄰 4 格永久獲得 +26% 攻擊力與 +12% 暴擊率。",
stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onPlace", condition: "always", target: "targetAndAdj4", effect: "buffSelfPermanent", params: { stat: "atk", pct: 0.26, flat: 0 }, stacking: "add", cap: 10 },
{ trigger: "onPlace", condition: "always", target: "targetAndAdj4", effect: "buffSelfPermanent", params: { stat: "critRate", pct: 0, flat: 0.12 }, stacking: "add", cap: 1.5 }
]
}
]
},
{
id: "k06",
name: "瘟疫菌王",
title: "孢子主腦",
color: "#22c55e",
accent: "#15803d",
spriteKey: "king_k06",
desc: "靠劇毒持續腐蝕與每年無盡增殖的菌絲大軍淹沒對手，拖入持久戰無人能敵。",
citadelSkill: {
id: "cs_k06",
name: "劇毒孢子雲",
cooldown: 7.5,
desc: "在目標區域散播致命瘟疫雲霧，造成持續劇毒傷害並大幅緩速敵軍。",
effects: [
{ trigger: "onCitadelCast", condition: "always", target: "enemyArea", effect: "applyPoison", params: { dps: 36, duration: 7, stacks: 5 }, stacking: "add", cap: 50 },
{ trigger: "onCitadelCast", condition: "always", target: "enemyArea", effect: "applySlow", params: { pct: 0.4, duration: 5 }, stacking: "refresh", cap: 1 }
]
},
cards: [
{
id: "k06_c1",
kingId: "k06",
name: "自爆孢子",
type: "unit",
role: "melee",
spriteKey: "unit_spore",
desc: "大量高速衝鋒的劇毒菌體，攻擊附加劇毒並濺射周圍敵人。",
stats: { hp: 58, atk: 22, atkSpeed: 1.35, range: 28, moveSpeed: 102, count: 12, armor: 0.0, critRate: 0.08, cdr: 0 },
effects: [
{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 12, unitKey: "unit_spore" }, stacking: "add", cap: 500 },
{ trigger: "onAttack", condition: "always", target: "enemy", effect: "applyPoison", params: { dps: 14, duration: 5, stacks: 2 }, stacking: "add", cap: 50 }
]
},
{
id: "k06_c2",
kingId: "k06",
name: "菌絲巨人",
type: "unit",
role: "melee",
spriteKey: "unit_mycelium",
desc: "龐大的腐殖巨獸，高生命且攻擊時為周圍敵軍施加劇毒與緩速。",
stats: { hp: 295, atk: 30, atkSpeed: 0.85, range: 42, moveSpeed: 54, count: 2, armor: 0.22, critRate: 0.06, cdr: 0 },
effects: [
{ trigger: "onBattleStart", condition: "always", target: "self", effect: "spawnSquad", params: { count: 2, unitKey: "unit_mycelium" }, stacking: "add", cap: 150 },
{ trigger: "onAttack", condition: "always", target: "enemyArea", effect: "applyPoison", params: { dps: 18, duration: 6, stacks: 3 }, stacking: "add", cap: 50 },
{ trigger: "onAttack", condition: "always", target: "enemy", effect: "applySlow", params: { pct: 0.28, duration: 3 }, stacking: "refresh", cap: 1 }
]
},
{
id: "k06_c3",
kingId: "k06",
name: "蘑菇培育田",
type: "building",
role: "aura",
spriteKey: "bld_mushroom_farm",
desc: "增殖建築：每年結束時，使相鄰 4 格兵營永久增殖 +3 名士兵。",
stats: { hp: 185, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.1, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onYearEnd", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "count", pct: 0, flat: 3, permanent: true }, stacking: "add", cap: 300 }
]
},
{
id: "k06_c4",
kingId: "k06",
name: "毒霧塔",
type: "tower",
role: "ranged",
spriteKey: "tower_venom",
desc: "噴射高壓毒霧的防禦塔，使目標疊加高額持續毒傷並範圍濺射。",
stats: { hp: 195, atk: 24, atkSpeed: 1.2, range: 430, moveSpeed: 0, count: 1, armor: 0.12, critRate: 0.1, cdr: 0 },
effects: [
{ trigger: "onAttack", condition: "always", target: "enemy", effect: "applyPoison", params: { dps: 24, duration: 6, stacks: 4 }, stacking: "add", cap: 50 },
{ trigger: "onAttack", condition: "always", target: "enemyArea", effect: "dealAoeDamage", params: { amount: 14, radius: 75, scaleAtk: 0.5 }, stacking: "none", cap: 1 }
]
},
{
id: "k06_c5",
kingId: "k06",
name: "腐蝕沼澤",
type: "building",
role: "aura",
spriteKey: "bld_swamp",
desc: "使相鄰 4 格友軍獲得 +30% 生命與 +25% 荊棘反傷。",
stats: { hp: 230, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0.2, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onYearStart", condition: "always", target: "adjacent4", effect: "buffAdjacent", params: { stat: "hp", pct: 0.3, flat: 0, permanent: false }, stacking: "add", cap: 10 },
{ trigger: "onAttack", condition: "always", target: "adjacent4", effect: "applyThorns", params: { pct: 0.25, flat: 0 }, stacking: "add", cap: 3 }
]
},
{
id: "k06_c6",
kingId: "k06",
name: "寄生瘟疫",
type: "spell",
role: "buff",
spriteKey: "spell_parasite",
desc: "即時法術：複製選定兵營於最近空地，迅速倍增菌群規模。",
stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onPlace", condition: "always", target: "target", effect: "cloneSquad", params: { copies: 1, statPct: 1.0 }, stacking: "none", cap: 1 }
]
},
{
id: "k06_c7",
kingId: "k06",
name: "孢子爆發",
type: "spell",
role: "buff",
spriteKey: "spell_spore_burst",
desc: "即時法術：全領地兵營永久獲得 +2 名兵力與 +18% 生命值。",
stats: { hp: 0, atk: 0, atkSpeed: 0, range: 0, moveSpeed: 0, count: 0, armor: 0, critRate: 0, cdr: 0 },
effects: [
{ trigger: "onPlace", condition: "always", target: "allTiles", effect: "buffSelfPermanent", params: { stat: "count", pct: 0, flat: 2 }, stacking: "add", cap: 300 },
{ trigger: "onPlace", condition: "always", target: "allTiles", effect: "buffSelfPermanent", params: { stat: "hp", pct: 0.18, flat: 0 }, stacking: "add", cap: 10 }
]
}
]
}
]
});

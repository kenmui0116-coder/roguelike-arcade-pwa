// Game 2: 微光地窖 (Torchbound) — Data Pack B (Items, Affixes, Potions, Scrolls, Relics, Altars, Ascensions, Blessings)
"use strict";
window.RL_REGISTER("dungeon", "part_b", {
  "schemaVersion": 1,
  "biomes": [
    {
      "id": "forge", "name": "矮人熔爐", "floors": [7,9], "palette": "#261614", "accent": "#e85d2a",
      "trapType": "lava", "desc": "熔岩溝壑與古老鍛鐵爐轟鳴不絕的矮人深層工坊。"
    },
    {
      "id": "abyss", "name": "虛空深淵", "floors": [10,12], "palette": "#151224", "accent": "#9d4edd",
      "trapType": "void", "desc": "空間扭曲、星蝕凝視的最深處禁域，唯有提燈者敢於踏足。"
    }
  ],
  "monsters": [
    {
      "id": "m_d01", "name": "餘燼地精", "biome": "forge", "minFloor": 7, "sprite": "mob_imp", "hp": 72,
      "atk": 19, "def": 4, "speed": 112, "exp": 48, "gold": 24, "ai": "melee",
      "effects": [
        {"trigger":"onAttack","target":"player","effect":"applyBurn","params":{"stacks":2,"turns":3,"dmgPerTurn":6}}
      ]
    },
    {
      "id": "m_d02", "name": "失控鍛造偶", "biome": "forge", "minFloor": 7, "sprite": "mob_golem",
      "hp": 115, "atk": 22, "def": 10, "speed": 80, "exp": 60, "gold": 30, "ai": "melee", "effects": []
    },
    {
      "id": "m_d03", "name": "熔岩火蜥", "biome": "forge", "minFloor": 7, "sprite": "mob_salamander",
      "hp": 88, "atk": 21, "def": 5, "speed": 104, "exp": 54, "gold": 27, "ai": "melee",
      "effects": [
        {"trigger":"onAttack","target":"player","effect":"applyBurn","params":{"stacks":2,"turns":4,"dmgPerTurn":7}}
      ]
    },
    {
      "id": "m_d04", "name": "黑鐵狂戰矮人", "biome": "forge", "minFloor": 8, "sprite": "mob_dwarf",
      "hp": 102, "atk": 25, "def": 8, "speed": 96, "exp": 64, "gold": 34, "ai": "melee",
      "effects": [
        {"trigger":"onAttack","target":"player","effect":"applyBleed","params":{"stacks":2,"turns":3,"dmgPerTurn":7}}
      ]
    },
    {
      "id": "m_d05", "name": "齒輪自走炮", "biome": "forge", "minFloor": 8, "sprite": "mob_turret",
      "hp": 84, "atk": 26, "def": 7, "speed": 90, "exp": 62, "gold": 32, "ai": "melee",
      "effects": [
        {"trigger":"onAttack","target":"player","effect":"applyBurn","params":{"stacks":1,"turns":3,"dmgPerTurn":8}}
      ]
    },
    {
      "id": "m_d06", "name": "熾炭元素", "biome": "forge", "minFloor": 8, "sprite": "mob_elemental",
      "hp": 96, "atk": 24, "def": 5, "speed": 108, "exp": 66, "gold": 33, "ai": "melee",
      "effects": [
        {"trigger":"onAttack","target":"player","effect":"applyBurn","params":{"stacks":3,"turns":3,"dmgPerTurn":6}}
      ]
    },
    {
      "id": "m_d07", "name": "熔爐重甲守衛", "biome": "forge", "minFloor": 9, "sprite": "mob_knight",
      "hp": 132, "atk": 27, "def": 12, "speed": 86, "exp": 76, "gold": 40, "ai": "melee",
      "effects": [
        {"trigger":"onAttack","target":"player","effect":"applyBleed","params":{"stacks":2,"turns":4,"dmgPerTurn":7}}
      ]
    },
    {
      "id": "m_a01", "name": "虛空潛伏者", "biome": "abyss", "minFloor": 10, "sprite": "mob_stalker",
      "hp": 108, "atk": 29, "def": 6, "speed": 124, "exp": 84, "gold": 42, "ai": "melee",
      "effects": [
        {"trigger":"onAttack","target":"player","effect":"applyBleed","params":{"stacks":2,"turns":3,"dmgPerTurn":8}}
      ]
    },
    {
      "id": "m_a02", "name": "裂隙凝視眼", "biome": "abyss", "minFloor": 10, "sprite": "mob_eye", "hp": 96,
      "atk": 31, "def": 5, "speed": 106, "exp": 86, "gold": 44, "ai": "melee",
      "effects": [
        {"trigger":"onAttack","target":"player","effect":"applyBurn","params":{"stacks":2,"turns":3,"dmgPerTurn":9}}
      ]
    },
    {
      "id": "m_a03", "name": "星蝕教徒", "biome": "abyss", "minFloor": 10, "sprite": "mob_cultist",
      "hp": 112, "atk": 30, "def": 7, "speed": 100, "exp": 90, "gold": 46, "ai": "melee",
      "effects": [
        {"trigger":"onAttack","target":"player","effect":"applyPoison","params":{"stacks":2,"turns":4,"dmgPerTurn":8}}
      ]
    },
    {
      "id": "m_a04", "name": "深淵吞噬魔", "biome": "abyss", "minFloor": 11, "sprite": "mob_fiend",
      "hp": 148, "atk": 33, "def": 9, "speed": 94, "exp": 104, "gold": 52, "ai": "melee",
      "effects": [
        {"trigger":"onAttack","target":"self","effect":"heal","params":{"amount":14}}
      ]
    },
    {
      "id": "m_a05", "name": "扭曲影騎士", "biome": "abyss", "minFloor": 11, "sprite": "mob_darkknight",
      "hp": 156, "atk": 35, "def": 13, "speed": 92, "exp": 112, "gold": 56, "ai": "melee",
      "effects": [
        {"trigger":"onAttack","target":"player","effect":"applyBleed","params":{"stacks":3,"turns":3,"dmgPerTurn":9}}
      ]
    },
    {
      "id": "m_a06", "name": "虛空編織者", "biome": "abyss", "minFloor": 11, "sprite": "mob_weaver",
      "hp": 122, "atk": 34, "def": 8, "speed": 114, "exp": 108, "gold": 54, "ai": "melee",
      "effects": [
        {"trigger":"onAttack","target":"player","effect":"applyPoison","params":{"stacks":3,"turns":4,"dmgPerTurn":9}}
      ]
    },
    {
      "id": "m_a07", "name": "終焉守門人", "biome": "abyss", "minFloor": 12, "sprite": "mob_archguard",
      "hp": 175, "atk": 38, "def": 14, "speed": 90, "exp": 128, "gold": 64, "ai": "melee",
      "effects": [
        {"trigger":"onAttack","target":"player","effect":"applyBurn","params":{"stacks":3,"turns":4,"dmgPerTurn":10}}
      ]
    }
  ],
  "finalBoss": {"id":"boss_void_archon","name":"虛空主宰・阿札托斯之影","floor":12,"isFinal":true,"sprite":"boss_void","hp":680,"atk":44,"def":15,"speed":105,"exp":600,"gold":500,"ai":"boss","effects":[{"trigger":"onAttack","target":"player","effect":"applyBurn","params":{"stacks":3,"turns":4,"dmgPerTurn":11}},{"trigger":"onAttack","target":"self","effect":"heal","params":{"amount":22}}]},
  "endlessRules": {"startFloor":13,"hpPerFloor":0.22,"atkPerFloor":0.16,"goldPerFloor":0.15,"bossEvery":6},
  "potions": [
    {
      "id": "pot01", "name": "猩紅治療藥水", "sprite": "item_potion_red", "price": 24, "desc": "恢復 45% 最大生命並額外回血 25。",
      "effects": [
        {"trigger":"onUseItem","target":"self","effect":"heal","params":{"amount":25,"pctMaxHp":0.45}}
      ]
    },
    {
      "id": "pot02", "name": "大瓶生命靈藥", "sprite": "item_potion_red", "price": 46, "desc": "恢復 80% 最大生命並獲得 20 護盾。",
      "effects": [
        {"trigger":"onUseItem","target":"self","effect":"heal","params":{"amount":40,"pctMaxHp":0.8}},
        {"trigger":"onUseItem","target":"self","effect":"gainShield","params":{"amount":20}}
      ]
    },
    {
      "id": "pot03", "name": "石膚護盾藥水", "sprite": "item_potion_amber", "price": 28, "desc": "立即獲得 45 點護盾並強化防禦 6 回合。",
      "effects": [
        {"trigger":"onUseItem","target":"self","effect":"gainShield","params":{"amount":45,"pctMaxHp":0.15}},
        {"trigger":"onUseItem","target":"self","effect":"buffStat","params":{"stat":"def","flat":5,"pct":0,"turns":6}}
      ]
    },
    {
      "id": "pot04", "name": "狂怒血酒", "sprite": "item_potion_red", "price": 30, "desc": "8 回合內攻擊力提升 30%。",
      "effects": [
        {"trigger":"onUseItem","target":"self","effect":"buffStat","params":{"stat":"atk","flat":4,"pct":0.3,"turns":8}}
      ]
    },
    {
      "id": "pot05", "name": "幽藍秘法藥水", "sprite": "item_potion_blue", "price": 28, "desc": "8 回合內法術強度 +12。",
      "effects": [
        {"trigger":"onUseItem","target":"self","effect":"buffStat","params":{"stat":"spellPower","flat":12,"pct":0.15,"turns":8}}
      ]
    },
    {
      "id": "pot06", "name": "疾風迅捷藥劑", "sprite": "item_potion_green", "price": 28, "desc": "8 回合內行動速度 +30、閃避 +12%。",
      "effects": [
        {"trigger":"onUseItem","target":"self","effect":"buffStat","params":{"stat":"speed","flat":30,"pct":0,"turns":8}},
        {"trigger":"onUseItem","target":"self","effect":"buffStat","params":{"stat":"dodge","flat":0.12,"pct":0,"turns":8}}
      ]
    },
    {
      "id": "pot07", "name": "暗影煙霧瓶", "sprite": "item_potion_purple", "price": 32, "desc": "立刻進入潛行狀態 4 回合。",
      "effects": [
        {"trigger":"onUseItem","target":"self","effect":"applyStealth","params":{"turns":4}}
      ]
    },
    {
      "id": "pot08", "name": "鷹眼暴擊靈藥", "sprite": "item_potion_amber", "price": 30, "desc": "8 回合內暴擊率 +25%、視野 +2。",
      "effects": [
        {"trigger":"onUseItem","target":"self","effect":"buffStat","params":{"stat":"critRate","flat":0.25,"pct":0,"turns":8}},
        {"trigger":"onUseItem","target":"self","effect":"buffStat","params":{"stat":"vision","flat":2,"pct":0,"turns":8}}
      ]
    },
    {
      "id": "pot09", "name": "腐蝕毒霧瓶", "sprite": "item_potion_green", "price": 30, "desc": "對周圍 3 格敵人施加 3 層劇毒。",
      "effects": [
        {"trigger":"onUseItem","target":"aoe","effect":"applyPoison","params":{"stacks":3,"turns":4,"dmgPerTurn":8,"radius":3}}
      ]
    },
    {
      "id": "pot10", "name": "液態烈焰瓶", "sprite": "item_potion_amber", "price": 34, "desc": "燃燒周圍 3 格敵人並造成火焰爆發。",
      "effects": [
        {"trigger":"onUseItem","target":"aoe","effect":"dealDamage","params":{"amount":26,"scaleAtk":0,"scaleSpell":0.9,"radius":3,"dmgType":"fire"}},
        {"trigger":"onUseItem","target":"aoe","effect":"applyBurn","params":{"stacks":2,"turns":3,"dmgPerTurn":8,"radius":3}}
      ]
    },
    {
      "id": "pot11", "name": "極寒霜露瓶", "sprite": "item_potion_blue", "price": 34, "desc": "凍結周圍敵人 3 回合。",
      "effects": [
        {"trigger":"onUseItem","target":"aoe","effect":"applyFreeze","params":{"turns":3}}
      ]
    },
    {
      "id": "pot12", "name": "不朽金蘋果酒", "sprite": "item_potion_amber", "price": 65, "desc": "永久最大生命 +15 並回復 50% 生命。",
      "effects": [
        {"trigger":"onUseItem","target":"self","effect":"buffStat","params":{"stat":"maxHp","flat":15,"pct":0,"turns":0}},
        {"trigger":"onUseItem","target":"self","effect":"heal","params":{"amount":20,"pctMaxHp":0.5}}
      ]
    }
  ],
  "scrolls": [
    {
      "id": "scr01", "name": "洞察地圖捲軸", "sprite": "item_scroll", "price": 24, "desc": "揭開整層地形、樓梯與所有隱藏陷阱。",
      "effects": [
        {"trigger":"onUseItem","target":"self","effect":"revealMap","params":{"fullFloor":true,"radius":60}}
      ]
    },
    {
      "id": "scr02", "name": "空間躍遷捲軸", "sprite": "item_scroll", "price": 28, "desc": "瞬移至安全空地並獲得 25 點護盾。",
      "effects": [
        {"trigger":"onUseItem","target":"self","effect":"teleport","params":{"range":10,"mode":"safe"}},
        {"trigger":"onUseItem","target":"self","effect":"gainShield","params":{"amount":25}}
      ]
    },
    {
      "id": "scr03", "name": "煉獄火海捲軸", "sprite": "item_scroll", "price": 36, "desc": "以烈焰席捲周圍 5 格所有敵人。",
      "effects": [
        {"trigger":"onUseItem","target":"aoe","effect":"dealDamage","params":{"amount":30,"scaleAtk":0,"scaleSpell":1.25,"radius":5,"dmgType":"fire"}},
        {"trigger":"onUseItem","target":"aoe","effect":"applyBurn","params":{"stacks":2,"turns":4,"dmgPerTurn":8,"radius":5}}
      ]
    },
    {
      "id": "scr04", "name": "絕對零度捲軸", "sprite": "item_scroll", "price": 36, "desc": "對周圍敵人造成冰霜傷害並凍結 3 回合。",
      "effects": [
        {"trigger":"onUseItem","target":"aoe","effect":"dealDamage","params":{"amount":20,"scaleAtk":0,"scaleSpell":1,"radius":4,"dmgType":"arcane"}},
        {"trigger":"onUseItem","target":"aoe","effect":"applyFreeze","params":{"turns":3}}
      ]
    },
    {
      "id": "scr05", "name": "亡靈召喚捲軸", "sprite": "item_scroll", "price": 34, "desc": "在身旁召喚強壯骸骨衛士助戰 16 回合。",
      "effects": [
        {"trigger":"onUseItem","target":"self","effect":"summonAlly","params":{"allyId":"ally_skeleton","hp":65,"atk":18,"turns":16}}
      ]
    },
    {
      "id": "scr06", "name": "秘法雷暴捲軸", "sprite": "item_scroll", "price": 38, "desc": "釋放 5 段連鎖秘法閃電轟擊視野內敵群。",
      "effects": [
        {"trigger":"onUseItem","target":"enemy","effect":"custom","key":"chainArcane","params":{"bounces":5,"scaleSpell":1.5,"amount":18}}
      ]
    },
    {
      "id": "scr07", "name": "聖光壁壘捲軸", "sprite": "item_scroll", "price": 34, "desc": "獲得等同 50% 最大生命的巨額護盾。",
      "effects": [
        {"trigger":"onUseItem","target":"self","effect":"gainShield","params":{"amount":30,"pctMaxHp":0.5}}
      ]
    },
    {
      "id": "scr08", "name": "點金秘術捲軸", "sprite": "item_scroll", "price": 22, "desc": "將地牢微光轉化為 95 枚金幣。",
      "effects": [
        {"trigger":"onUseItem","target":"self","effect":"grantGold","params":{"amount":95}}
      ]
    },
    {
      "id": "scr09", "name": "鍛魂強化捲軸", "sprite": "item_scroll", "price": 48, "desc": "永久提升攻擊 +3、防禦 +2。",
      "effects": [
        {"trigger":"onUseItem","target":"self","effect":"buffStat","params":{"stat":"atk","flat":3,"pct":0,"turns":0}},
        {"trigger":"onUseItem","target":"self","effect":"buffStat","params":{"stat":"def","flat":2,"pct":0,"turns":0}}
      ]
    },
    {
      "id": "scr10", "name": "血契爆裂捲軸", "sprite": "item_scroll", "price": 38, "desc": "引爆戰場殘骸造成毀滅性秘法爆炸。",
      "effects": [
        {"trigger":"onUseItem","target":"aoe","effect":"custom","key":"corpseDetonate","params":{"radius":4,"scaleSpell":1.9,"amount":28}}
      ]
    },
    {
      "id": "scr11", "name": "暗影步法捲軸", "sprite": "item_scroll", "price": 32, "desc": "瞬移並進入 3 回合潛行狀態。",
      "effects": [
        {"trigger":"onUseItem","target":"self","effect":"teleport","params":{"range":7,"mode":"safe"}},
        {"trigger":"onUseItem","target":"self","effect":"applyStealth","params":{"turns":3}}
      ]
    },
    {
      "id": "scr12", "name": "古神遺寶捲軸", "sprite": "item_scroll", "price": 75, "desc": "召喚一件稀世遺物加入你的收藏。",
      "effects": [
        {"trigger":"onUseItem","target":"self","effect":"grantRelic","params":{"rarity":"rare","count":1}}
      ]
    }
  ],
  "relics": [
    {
      "id": "rel_iron_vow", "name": "鐵誓徽章", "rarity": "starter", "desc": "每踏入新樓層自動獲得 18 點護盾。",
      "stats": {"def":2},
      "effects": [
        {"trigger":"onEnterFloor","target":"self","effect":"gainShield","params":{"amount":18,"pctMaxHp":0.08}}
      ]
    },
    {
      "id": "rel_shadow_cloak", "name": "殘影斗篷", "rarity": "starter", "desc": "每層開場自動潛行 2 回合，閃避 +6%。",
      "stats": {"dodge":0.06},
      "effects": [
        {"trigger":"onEnterFloor","target":"self","effect":"applyStealth","params":{"turns":2}}
      ]
    },
    {
      "id": "rel_ember_focus", "name": "餘燼晶核", "rarity": "starter", "desc": "法術強度 +7，最大魔力 +12。",
      "stats": {"spellPower":7,"maxMp":12}, "effects": []
    },
    {
      "id": "rel_bone_sigil", "name": "骸骨印記", "rarity": "starter", "desc": "擊殺敵人觸發吸魂光環回血。", "stats": {"maxHp":14},
      "effects": [
        {"trigger":"onKill","target":"self","effect":"custom","key":"lifeDrainAura","params":{"heal":7}}
      ]
    },
    {
      "id": "rel05", "name": "血月聖杯", "rarity": "rare", "desc": "每次擊殺敵人回復 10 點生命。", "stats": {"atk":3},
      "effects": [
        {"trigger":"onKill","target":"self","effect":"heal","params":{"amount":10,"pctMaxHp":0.02}}
      ]
    },
    {
      "id": "rel06", "name": "永燃火炬", "rarity": "rare", "desc": "視野 +3，攻擊附帶點燃灼燒。", "stats": {"vision":3},
      "effects": [
        {"trigger":"onAttack","target":"enemy","effect":"applyBurn","params":{"stacks":1,"turns":3,"dmgPerTurn":6}}
      ]
    },
    {
      "id": "rel07", "name": "矮人鍛造鉗", "rarity": "rare", "desc": "攻擊 +5、防禦 +4，進入樓層獲得護盾。", "stats": {"atk":5,"def":4},
      "effects": [
        {"trigger":"onEnterFloor","target":"self","effect":"gainShield","params":{"amount":22}}
      ]
    },
    {
      "id": "rel08", "name": "哥布林金幣袋", "rarity": "rare", "desc": "每層獲得 45 金幣，擊殺額外加金。", "stats": {"speed":6},
      "effects": [
        {"trigger":"onEnterFloor","target":"self","effect":"grantGold","params":{"amount":45}},
        {"trigger":"onKill","target":"self","effect":"grantGold","params":{"amount":5}}
      ]
    },
    {
      "id": "rel09", "name": "劇毒之牙", "rarity": "rare", "desc": "每次攻擊對目標施加 2 層劇毒。", "stats": {"atk":4,"critRate":0.05},
      "effects": [
        {"trigger":"onAttack","target":"enemy","effect":"applyPoison","params":{"stacks":2,"turns":3,"dmgPerTurn":5}}
      ]
    },
    {
      "id": "rel10", "name": "寒霜之心", "rarity": "rare", "desc": "受擊時反擊凍結周圍敵人 1 回合。", "stats": {"maxHp":24,"spellPower":6},
      "effects": [
        {"trigger":"onDamaged","target":"aoe","effect":"applyFreeze","params":{"turns":1}}
      ]
    },
    {
      "id": "rel11", "name": "刺客黑羽", "rarity": "epic", "desc": "暴擊率 +15%、暴擊傷害 +40%。", "stats": {"critRate":0.15,"critDmg":0.4,"speed":10},
      "effects": []
    },
    {
      "id": "rel12", "name": "星界羅盤", "rarity": "epic", "desc": "踏入新樓層即自動揭露整層地圖。", "stats": {"vision":2,"dodge":0.08},
      "effects": [
        {"trigger":"onEnterFloor","target":"self","effect":"revealMap","params":{"fullFloor":true,"radius":60}}
      ]
    },
    {
      "id": "rel13", "name": "死靈骨笛", "rarity": "epic", "desc": "每進入新樓層自動喚出 1 名骸骨僕從。", "stats": {"spellPower":10},
      "effects": [
        {"trigger":"onEnterFloor","target":"self","effect":"summonAlly","params":{"allyId":"ally_skeleton","hp":58,"atk":16,"turns":18}}
      ]
    },
    {
      "id": "rel14", "name": "血契魔典", "rarity": "epic", "desc": "施放技能後立即回復 12 點生命與護盾。", "stats": {"maxMp":24,"spellPower":12},
      "effects": [
        {"trigger":"onCastSkill","target":"self","effect":"heal","params":{"amount":12}},
        {"trigger":"onCastSkill","target":"self","effect":"gainShield","params":{"amount":12}}
      ]
    },
    {
      "id": "rel15", "name": "荊棘王冠", "rarity": "epic", "desc": "受擊時對周圍敵人造成反震物理傷害。", "stats": {"def":6,"maxHp":35},
      "effects": [
        {"trigger":"onDamaged","target":"aoe","effect":"dealDamage","params":{"amount":16,"scaleAtk":0.6,"scaleSpell":0,"radius":1,"dmgType":"physical"}}
      ]
    },
    {
      "id": "rel16", "name": "虛空提燈核心", "rarity": "epic", "desc": "全能增幅：攻擊 +8、法強 +12、最大生命 +30。",
      "stats": {"atk":8,"spellPower":12,"maxHp":30,"critRate":0.08}, "effects": []
    }
  ],
  "altars": [
    {
      "id": "alt01", "name": "鮮血祭壇", "desc": "古老石盆盛滿暗紅鮮血，回應渴望力量之人。",
      "options": [
        {"label":"獻血 18 HP：永久攻擊 +5","hpCost":18,"effects":[{"trigger":"onAltarPick","target":"self","effect":"buffStat","params":{"stat":"atk","flat":5,"pct":0,"turns":0}}]},
        {"label":"靜默祈禱：回復 35% 生命","hpCost":0,"effects":[{"trigger":"onAltarPick","target":"self","effect":"heal","params":{"pctMaxHp":0.35}}]}
      ]
    },
    {
      "id": "alt02", "name": "命運神龕", "desc": "盲眼女神的天秤在微光中搖曳。",
      "options": [
        {"label":"領取一件隨機遺物","hpCost":0,"effects":[{"trigger":"onAltarPick","target":"self","effect":"grantRelic","params":{"rarity":"rare","count":1}}]},
        {"label":"收取 90 枚金幣","hpCost":0,"effects":[{"trigger":"onAltarPick","target":"self","effect":"grantGold","params":{"amount":90}}]}
      ]
    },
    {
      "id": "alt03", "name": "烈焰聖壇", "desc": "不滅餘燼燃燒於黑曜石柱之上。",
      "options": [
        {"label":"觸碰火核：永久法強 +8","hpCost":12,"effects":[{"trigger":"onAltarPick","target":"self","effect":"buffStat","params":{"stat":"spellPower","flat":8,"pct":0,"turns":0}}]},
        {"label":"汲取暖意：獲得 45 護盾","hpCost":0,"effects":[{"trigger":"onAltarPick","target":"self","effect":"gainShield","params":{"amount":45}}]}
      ]
    },
    {
      "id": "alt04", "name": "堅壁聖像", "desc": "佈滿劍痕的古騎士雕像散發威嚴。",
      "options": [
        {"label":"立下鐵誓：永久防禦 +4","hpCost":0,"effects":[{"trigger":"onAltarPick","target":"self","effect":"buffStat","params":{"stat":"def","flat":4,"pct":0,"turns":0}}]},
        {"label":"強化體魄：永久生命 +28","hpCost":0,"effects":[{"trigger":"onAltarPick","target":"self","effect":"buffStat","params":{"stat":"maxHp","flat":28,"pct":0,"turns":0}},{"trigger":"onAltarPick","target":"self","effect":"heal","params":{"amount":28}}]}
      ]
    },
    {
      "id": "alt05", "name": "幽影密壇", "desc": "無聲黑霧繚繞的刺客秘龕。",
      "options": [
        {"label":"領悟影步：永久閃避 +8%、速度 +10","hpCost":10,"effects":[{"trigger":"onAltarPick","target":"self","effect":"buffStat","params":{"stat":"dodge","flat":0.08,"pct":0,"turns":0}},{"trigger":"onAltarPick","target":"self","effect":"buffStat","params":{"stat":"speed","flat":10,"pct":0,"turns":0}}]},
        {"label":"潛影庇護：立刻潛行 5 回合","hpCost":0,"effects":[{"trigger":"onAltarPick","target":"self","effect":"applyStealth","params":{"turns":5}}]}
      ]
    },
    {
      "id": "alt06", "name": "洞察之眼", "desc": "懸浮水晶球映照整座地牢脈絡。",
      "options": [
        {"label":"開眼洞察：揭露本層全圖並視野 +1","hpCost":0,"effects":[{"trigger":"onAltarPick","target":"self","effect":"revealMap","params":{"fullFloor":true}},{"trigger":"onAltarPick","target":"self","effect":"buffStat","params":{"stat":"vision","flat":1,"pct":0,"turns":0}}]},
        {"label":"凝視暴擊：永久暴擊率 +8%","hpCost":10,"effects":[{"trigger":"onAltarPick","target":"self","effect":"buffStat","params":{"stat":"critRate","flat":0.08,"pct":0,"turns":0}}]}
      ]
    },
    {
      "id": "alt07", "name": "骸骨祭台", "desc": "白骨堆砌而成的亡靈契約碑。",
      "options": [
        {"label":"喚醒守衛：召喚強力骸骨僕從","hpCost":0,"effects":[{"trigger":"onAltarPick","target":"self","effect":"summonAlly","params":{"allyId":"ally_skeleton","hp":75,"atk":20,"turns":20}}]},
        {"label":"血換遺寶：獻血 20 HP 獲得遺物","hpCost":20,"effects":[{"trigger":"onAltarPick","target":"self","effect":"grantRelic","params":{"rarity":"epic","count":1}}]}
      ]
    },
    {
      "id": "alt08", "name": "貪婪寶龕", "desc": "閃耀金光的哥布林財神像。",
      "options": [
        {"label":"搜刮供品：獲得 130 金幣（扣 15 HP）","hpCost":15,"effects":[{"trigger":"onAltarPick","target":"self","effect":"grantGold","params":{"amount":130}}]},
        {"label":"禮貌取金：安全獲得 55 金幣","hpCost":0,"effects":[{"trigger":"onAltarPick","target":"self","effect":"grantGold","params":{"amount":55}}]}
      ]
    },
    {
      "id": "alt09", "name": "秘泉洗禮池", "desc": "泛著銀藍微光的地下聖泉。",
      "options": [
        {"label":"痛飲泉水：回復 65% 生命","hpCost":0,"effects":[{"trigger":"onAltarPick","target":"self","effect":"heal","params":{"pctMaxHp":0.65}}]},
        {"label":"魔力灌注：永久最大魔力 +20","hpCost":0,"effects":[{"trigger":"onAltarPick","target":"self","effect":"buffStat","params":{"stat":"maxMp","flat":20,"pct":0,"turns":0}}]}
      ]
    },
    {
      "id": "alt10", "name": "虛空裂隙碑", "desc": "低語著深淵秘密的紫色方尖碑。",
      "options": [
        {"label":"擁抱虛空：攻擊 +6、法強 +8（扣 22 HP）","hpCost":22,"effects":[{"trigger":"onAltarPick","target":"self","effect":"buffStat","params":{"stat":"atk","flat":6,"pct":0,"turns":0}},{"trigger":"onAltarPick","target":"self","effect":"buffStat","params":{"stat":"spellPower","flat":8,"pct":0,"turns":0}}]},
        {"label":"轉身離去：獲得 30 護盾","hpCost":0,"effects":[{"trigger":"onAltarPick","target":"self","effect":"gainShield","params":{"amount":30}}]}
      ]
    }
  ],
  "ascensions": [
    {
      "level": 1, "name": "飛升 I：暗影滋長", "hpMult": 1.12, "atkMult": 1.08, "goldMult": 1
    },
    {
      "level": 2, "name": "飛升 II：銳爪利牙", "hpMult": 1.24, "atkMult": 1.16, "goldMult": 0.98
    },
    {
      "level": 3, "name": "飛升 III：腐蝕迷霧", "hpMult": 1.36, "atkMult": 1.24, "goldMult": 0.95
    },
    {
      "level": 4, "name": "飛升 IV：鐵壁魔群", "hpMult": 1.5, "atkMult": 1.32, "goldMult": 0.92
    },
    {
      "level": 5, "name": "飛升 V：血月降臨", "hpMult": 1.65, "atkMult": 1.42, "goldMult": 0.9
    },
    {
      "level": 6, "name": "飛升 VI：菌林狂潮", "hpMult": 1.82, "atkMult": 1.52, "goldMult": 0.88
    },
    {
      "level": 7, "name": "飛升 VII：熔爐煉獄", "hpMult": 2, "atkMult": 1.64, "goldMult": 0.85
    },
    {
      "level": 8, "name": "飛升 VIII：深淵低語", "hpMult": 2.2, "atkMult": 1.76, "goldMult": 0.82
    },
    {
      "level": 9, "name": "飛升 IX：星蝕審判", "hpMult": 2.45, "atkMult": 1.9, "goldMult": 0.8
    },
    {
      "level": 10, "name": "飛升 X：無盡絕境", "hpMult": 2.75, "atkMult": 2.08, "goldMult": 0.78
    }
  ],
  "blessings": [
    {
      "id": "bls01", "name": "商旅錢袋", "desc": "開局立即獲得 70 枚金幣。", "stats": {},
      "effects": [
        {"trigger":"onEnterFloor","target":"self","effect":"grantGold","params":{"amount":70}}
      ]
    },
    {
      "id": "bls02", "name": "長明火炬", "desc": "開局最大生命 +28，火把視野 +1。", "stats": {"maxHp":28,"vision":1},
      "effects": []
    },
    {
      "id": "bls03", "name": "鍛鐵利刃", "desc": "開局攻擊 +5，暴擊率 +6%。", "stats": {"atk":5,"critRate":0.06},
      "effects": []
    },
    {
      "id": "bls04", "name": "聖堂鐵盾", "desc": "開局防禦 +4，每層起始獲 15 護盾。", "stats": {"def":4},
      "effects": [
        {"trigger":"onEnterFloor","target":"self","effect":"gainShield","params":{"amount":15}}
      ]
    },
    {
      "id": "bls05", "name": "秘儀學徒", "desc": "開局法強 +8，最大魔力 +18。", "stats": {"spellPower":8,"maxMp":18},
      "effects": []
    },
    {
      "id": "bls06", "name": "暗影步履", "desc": "開局速度 +14，閃避率 +8%。", "stats": {"speed":14,"dodge":0.08},
      "effects": []
    },
    {
      "id": "bls07", "name": "古墓遺產", "desc": "開局直接獲贈一件隨機稀有遺物。", "stats": {},
      "effects": [
        {"trigger":"onEnterFloor","target":"self","effect":"grantRelic","params":{"rarity":"rare","count":1}}
      ]
    },
    {
      "id": "bls08", "name": "嗜血印記", "desc": "開局暴擊傷害 +35%，攻擊 +3。", "stats": {"critDmg":0.35,"atk":3},
      "effects": []
    },
    {
      "id": "bls09", "name": "斥候地圖", "desc": "開局視野 +2，行動速度 +8。", "stats": {"vision":2,"speed":8},
      "effects": []
    },
    {
      "id": "bls10", "name": "雙生微光", "desc": "開局最大生命 +20、攻擊 +3、法強 +5。", "stats": {"maxHp":20,"atk":3,"spellPower":5},
      "effects": []
    }
  ]
});

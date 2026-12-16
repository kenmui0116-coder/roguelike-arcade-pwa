// Game 2: 微光地窖 (Torchbound) — Data Pack A (Classes, Biomes, Monsters, Bosses)
"use strict";
window.RL_REGISTER("dungeon", "part_a", {
  "schemaVersion": 1,
  "classes": [
    {
      "id": "warrior", "name": "鐵誓戰士", "title": "重甲破陣衛士",
      "sprite": "hero_warrior", "desc": "身披舊聖堂黑鐵甲冑，能以厚重護盾硬扛首領重擊，並用旋風斬撕裂圍攻敵群。",
      "baseStats": {"maxHp":128,"maxMp":38,"atk":17,"def":9,"critRate":0.1,"critDmg":1.65,"dodge":0.05,"vision":6,"speed":100,"spellPower":8},
      "startRelic": "rel_iron_vow",
      "skills": [
        {"id":"sk_shield_bash","name":"鐵壁格擋","mpCost":8,"cd":3,"range":1,"targetType":"self","desc":"舉盾蓄力獲得高額護盾，並於 3 回合內強化防禦。","effects":[{"trigger":"onCastSkill","condition":"always","target":"self","effect":"gainShield","params":{"amount":26,"pctMaxHp":0.16},"stacking":"add","cap":1},{"trigger":"onCastSkill","condition":"always","target":"self","effect":"buffStat","params":{"stat":"def","flat":6,"pct":0,"turns":3},"stacking":"refresh","cap":1}]},
        {"id":"sk_whirlwind","name":"旋風斬","mpCost":14,"cd":4,"range":1,"targetType":"aoe","desc":"揮舞巨刃橫掃周身一圈，造成 165% 攻擊物理傷害並附加流血。","effects":[{"trigger":"onCastSkill","condition":"always","target":"aoe","effect":"dealDamage","params":{"amount":10,"scaleAtk":1.65,"scaleSpell":0,"radius":1,"dmgType":"physical"},"stacking":"none","cap":1},{"trigger":"onCastSkill","condition":"always","target":"aoe","effect":"applyBleed","params":{"stacks":2,"turns":3,"dmgPerTurn":6},"stacking":"add","cap":10}]}
      ]
    },
    {
      "id": "rogue", "name": "幽影盜賊", "title": "暗巷背刺專家",
      "sprite": "hero_rogue", "desc": "行動極為迅捷的地下城獵手，透過暗影潛行與閃現背刺打出致命暴擊收割。",
      "baseStats": {"maxHp":96,"maxMp":44,"atk":19,"def":4,"critRate":0.26,"critDmg":1.95,"dodge":0.2,"vision":7,"speed":118,"spellPower":10},
      "startRelic": "rel_shadow_cloak",
      "skills": [
        {"id":"sk_vanish","name":"暗影潛行","mpCost":10,"cd":4,"range":0,"targetType":"self","desc":"隱入陰影 3 回合避開遠距索敵，下一次近戰攻擊必定暴擊。","effects":[{"trigger":"onCastSkill","condition":"always","target":"self","effect":"applyStealth","params":{"turns":3},"stacking":"refresh","cap":1},{"trigger":"onCastSkill","condition":"always","target":"self","effect":"buffStat","params":{"stat":"critDmg","flat":0.35,"pct":0,"turns":3},"stacking":"refresh","cap":1}]},
        {"id":"sk_blink_stab","name":"閃現背刺","mpCost":14,"cd":4,"range":5,"targetType":"enemy","desc":"瞬間穿梭至視野內敵人背後，發動高倍率必暴背刺並附加劇毒。","effects":[{"trigger":"onCastSkill","condition":"always","target":"enemy","effect":"custom","key":"blinkStrike","params":{"scaleAtk":1.95,"range":5},"stacking":"none","cap":1},{"trigger":"onCastSkill","condition":"always","target":"enemy","effect":"applyPoison","params":{"stacks":2,"turns":4,"dmgPerTurn":6},"stacking":"add","cap":10}]}
      ]
    },
    {
      "id": "mage", "name": "秘火法師", "title": "燭火秘儀學者",
      "sprite": "hero_mage", "desc": "駕馭古舊火燭與寒霜秘儀，擅長遠距元素連鎖彈射與範圍冰封控場。",
      "baseStats": {"maxHp":88,"maxMp":76,"atk":11,"def":3,"critRate":0.14,"critDmg":1.75,"dodge":0.08,"vision":7,"speed":100,"spellPower":24},
      "startRelic": "rel_ember_focus",
      "skills": [
        {"id":"sk_chain_arcane","name":"秘法連鎖","mpCost":12,"cd":2,"range":5,"targetType":"enemy","desc":"釋放高壓秘法電弧，於 3 名視野內敵人間連續彈射。","effects":[{"trigger":"onCastSkill","condition":"always","target":"enemy","effect":"custom","key":"chainArcane","params":{"bounces":3,"scaleSpell":1.4,"amount":12},"stacking":"none","cap":1}]},
        {"id":"sk_frost_nova","name":"寒霜新星","mpCost":16,"cd":5,"range":2,"targetType":"aoe","desc":"以自身為中心爆發寒霜衝擊，凍結周圍敵人 2 回合併造成法術傷害。","effects":[{"trigger":"onCastSkill","condition":"always","target":"aoe","effect":"dealDamage","params":{"amount":14,"scaleAtk":0,"scaleSpell":1.25,"radius":2,"dmgType":"arcane"},"stacking":"none","cap":1},{"trigger":"onCastSkill","condition":"always","target":"aoe","effect":"applyFreeze","params":{"turns":2},"stacking":"refresh","cap":1}]}
      ]
    },
    {
      "id": "summoner", "name": "冥契召喚師", "title": "骸骨血契行者",
      "sprite": "hero_summoner", "desc": "以古墓血契喚醒骸骨僕從協助作戰，並引爆戰場殘骸席捲整間地牢。",
      "baseStats": {"maxHp":98,"maxMp":68,"atk":12,"def":4,"critRate":0.1,"critDmg":1.65,"dodge":0.08,"vision":6,"speed":100,"spellPower":20},
      "startRelic": "rel_bone_sigil",
      "skills": [
        {"id":"sk_raise_wisp","name":"喚靈助戰","mpCost":14,"cd":4,"range":2,"targetType":"self","desc":"在身旁召喚骸骨衛士協同攻擊，持續 14 回合。","effects":[{"trigger":"onCastSkill","condition":"always","target":"self","effect":"summonAlly","params":{"allyId":"ally_skeleton","hp":52,"atk":15,"turns":14},"stacking":"none","cap":2}]},
        {"id":"sk_corpse_blast","name":"血契爆破","mpCost":15,"cd":4,"range":4,"targetType":"aoe","desc":"引爆戰場殘骸與血契之力，對周圍敵人造成高額秘法爆發傷害。","effects":[{"trigger":"onCastSkill","condition":"always","target":"aoe","effect":"custom","key":"corpseDetonate","params":{"radius":3,"scaleSpell":1.75,"amount":20},"stacking":"none","cap":1}]}
      ]
    }
  ],
  "biomes": [
    {
      "id": "cellar", "name": "潮濕地窖", "floors": [1,3],
      "palette": "#1e1a18", "accent": "#d4883a",
      "trapType": "spike", "desc": "滲水青苔石磚與鏽鐵牢籠交織的上層舊地窖。"
    },
    {
      "id": "fungal", "name": "劇毒菌林", "floors": [4,6],
      "palette": "#18211b", "accent": "#6bbd5b",
      "trapType": "spore", "desc": "散發幽綠螢光孢子的地下菌絲洞窟，處處潛藏劇毒。"
    }
  ],
  "monsters": [
    {
      "id": "m_c01", "name": "腐牙巨鼠", "biome": "cellar",
      "minFloor": 1, "sprite": "mob_rat", "hp": 28,
      "atk": 7, "def": 1, "speed": 106, "exp": 12,
      "gold": 6, "ai": "melee", "effects": []
    },
    {
      "id": "m_c02", "name": "地窖哥布林", "biome": "cellar",
      "minFloor": 1, "sprite": "mob_goblin",
      "hp": 38, "atk": 9, "def": 2, "speed": 100,
      "exp": 16, "gold": 10, "ai": "melee",
      "effects": []
    },
    {
      "id": "m_c03", "name": "鏽劍骸骨", "biome": "cellar",
      "minFloor": 1, "sprite": "mob_skeleton",
      "hp": 46, "atk": 11, "def": 3, "speed": 94,
      "exp": 20, "gold": 12, "ai": "melee",
      "effects": [
        {"trigger":"onAttack","target":"player","effect":"applyBleed","params":{"stacks":1,"turns":2,"dmgPerTurn":3}}
      ]
    },
    {
      "id": "m_c04", "name": "吸血窖蝠", "biome": "cellar",
      "minFloor": 2, "sprite": "mob_bat", "hp": 34,
      "atk": 10, "def": 1, "speed": 122, "exp": 18,
      "gold": 9, "ai": "melee",
      "effects": [
        {"trigger":"onAttack","target":"self","effect":"heal","params":{"amount":5}}
      ]
    },
    {
      "id": "m_c05", "name": "陰溝史萊姆", "biome": "cellar",
      "minFloor": 2, "sprite": "mob_slime",
      "hp": 56, "atk": 9, "def": 4, "speed": 82,
      "exp": 22, "gold": 11, "ai": "melee",
      "effects": [
        {"trigger":"onAttack","target":"player","effect":"applyPoison","params":{"stacks":1,"turns":3,"dmgPerTurn":3}}
      ]
    },
    {
      "id": "m_c06", "name": "提燈怨靈", "biome": "cellar",
      "minFloor": 2, "sprite": "mob_wraith",
      "hp": 42, "atk": 13, "def": 2, "speed": 108,
      "exp": 25, "gold": 14, "ai": "melee",
      "effects": [
        {"trigger":"onAttack","target":"player","effect":"applyBurn","params":{"stacks":1,"turns":2,"dmgPerTurn":4}}
      ]
    },
    {
      "id": "m_c07", "name": "黑鐵獄卒", "biome": "cellar",
      "minFloor": 3, "sprite": "mob_jailer",
      "hp": 68, "atk": 14, "def": 6, "speed": 88,
      "exp": 32, "gold": 18, "ai": "melee",
      "effects": [
        {"trigger":"onAttack","target":"player","effect":"applyBleed","params":{"stacks":2,"turns":3,"dmgPerTurn":4}}
      ]
    },
    {
      "id": "m_f01", "name": "孢子爬行者", "biome": "fungal",
      "minFloor": 4, "sprite": "mob_spore",
      "hp": 52, "atk": 13, "def": 2, "speed": 104,
      "exp": 28, "gold": 15, "ai": "melee",
      "effects": [
        {"trigger":"onAttack","target":"player","effect":"applyPoison","params":{"stacks":2,"turns":3,"dmgPerTurn":4}}
      ]
    },
    {
      "id": "m_f02", "name": "毒傘菌人", "biome": "fungal",
      "minFloor": 4, "sprite": "mob_shroom",
      "hp": 66, "atk": 15, "def": 4, "speed": 92,
      "exp": 34, "gold": 18, "ai": "melee",
      "effects": [
        {"trigger":"onAttack","target":"player","effect":"applyPoison","params":{"stacks":2,"turns":4,"dmgPerTurn":5}}
      ]
    },
    {
      "id": "m_f03", "name": "腐葉巨蛛", "biome": "fungal",
      "minFloor": 4, "sprite": "mob_spider",
      "hp": 54, "atk": 16, "def": 2, "speed": 118,
      "exp": 32, "gold": 16, "ai": "melee",
      "effects": [
        {"trigger":"onAttack","target":"player","effect":"applyPoison","params":{"stacks":1,"turns":4,"dmgPerTurn":5}}
      ]
    },
    {
      "id": "m_f04", "name": "寄生屍菇", "biome": "fungal",
      "minFloor": 5, "sprite": "mob_zombie",
      "hp": 78, "atk": 16, "def": 5, "speed": 86,
      "exp": 38, "gold": 20, "ai": "melee",
      "effects": [
        {"trigger":"onAttack","target":"player","effect":"applyBleed","params":{"stacks":1,"turns":3,"dmgPerTurn":5}}
      ]
    },
    {
      "id": "m_f05", "name": "螢光飛蛾", "biome": "fungal",
      "minFloor": 5, "sprite": "mob_moth", "hp": 48,
      "atk": 17, "def": 2, "speed": 124, "exp": 36,
      "gold": 19, "ai": "melee",
      "effects": [
        {"trigger":"onAttack","target":"player","effect":"applyBurn","params":{"stacks":1,"turns":2,"dmgPerTurn":5}}
      ]
    },
    {
      "id": "m_f06", "name": "泥潭毒蛙", "biome": "fungal",
      "minFloor": 5, "sprite": "mob_toad", "hp": 74,
      "atk": 15, "def": 4, "speed": 96, "exp": 40,
      "gold": 22, "ai": "melee",
      "effects": [
        {"trigger":"onAttack","target":"player","effect":"applyPoison","params":{"stacks":3,"turns":3,"dmgPerTurn":4}}
      ]
    },
    {
      "id": "m_f07", "name": "菌甲巨蠹", "biome": "fungal",
      "minFloor": 6, "sprite": "mob_beetle",
      "hp": 92, "atk": 18, "def": 8, "speed": 84,
      "exp": 48, "gold": 26, "ai": "melee",
      "effects": [
        {"trigger":"onAttack","target":"player","effect":"applyBleed","params":{"stacks":2,"turns":3,"dmgPerTurn":5}}
      ]
    }
  ],
  "midBoss": {"id":"boss_mycelium_lord","name":"菌絲腐王・莫爾格","floor":6,"isFinal":false,"sprite":"boss_mycelium","hp":340,"atk":26,"def":9,"speed":96,"exp":220,"gold":180,"ai":"boss","effects":[{"trigger":"onAttack","target":"player","effect":"applyPoison","params":{"stacks":3,"turns":4,"dmgPerTurn":7}},{"trigger":"onAttack","target":"self","effect":"heal","params":{"amount":12}}]},
  "items": [
    {
      "id": "eq01", "name": "鏽鐵長劍", "slot": "weapon",
      "rarity": "common", "sprite": "item_sword",
      "stats": {"atk":7,"critRate":0.04}, "price": 32
    },
    {
      "id": "eq02", "name": "守夜人闊劍", "slot": "weapon",
      "rarity": "common", "sprite": "item_sword",
      "stats": {"atk":9,"def":2}, "price": 42
    },
    {
      "id": "eq03", "name": "暗紋短匕", "slot": "weapon",
      "rarity": "rare", "sprite": "item_dagger",
      "stats": {"atk":10,"critRate":0.12,"speed":8},
      "price": 58
    },
    {
      "id": "eq04", "name": "血誓巨斧", "slot": "weapon",
      "rarity": "rare", "sprite": "item_axe",
      "stats": {"atk":15,"critDmg":0.25,"speed":-5},
      "price": 66
    },
    {
      "id": "eq05", "name": "餘燼法杖", "slot": "weapon",
      "rarity": "rare", "sprite": "item_staff",
      "stats": {"atk":6,"spellPower":15,"maxMp":16},
      "price": 60
    },
    {
      "id": "eq06", "name": "霜紋魔杖", "slot": "weapon",
      "rarity": "rare", "sprite": "item_wand",
      "stats": {"atk":5,"spellPower":13,"critRate":0.08,"maxMp":12},
      "price": 56
    },
    {
      "id": "eq07", "name": "冥骨權杖", "slot": "weapon",
      "rarity": "epic", "sprite": "item_scepter",
      "stats": {"atk":8,"spellPower":20,"maxHp":18},
      "price": 88
    },
    {
      "id": "eq08", "name": "熔爐戰錘", "slot": "weapon",
      "rarity": "epic", "sprite": "item_hammer",
      "stats": {"atk":18,"def":4,"critDmg":0.2},
      "price": 92
    },
    {
      "id": "eq09", "name": "影襲雙刃", "slot": "weapon",
      "rarity": "epic", "sprite": "item_dagger",
      "stats": {"atk":14,"critRate":0.18,"dodge":0.06,"speed":12},
      "price": 96
    },
    {
      "id": "eq10", "name": "虛空斬魂刃", "slot": "weapon",
      "rarity": "epic", "sprite": "item_sword",
      "stats": {"atk":20,"critRate":0.12,"spellPower":10},
      "price": 110
    },
    {
      "id": "eq11", "name": "硬皮胸甲", "slot": "armor",
      "rarity": "common", "sprite": "item_armor",
      "stats": {"def":5,"maxHp":22}, "price": 34
    },
    {
      "id": "eq12", "name": "守墓人斗篷", "slot": "armor",
      "rarity": "common", "sprite": "item_cloak",
      "stats": {"def":3,"dodge":0.08,"maxHp":16},
      "price": 38
    },
    {
      "id": "eq13", "name": "鎖子重甲", "slot": "armor",
      "rarity": "rare", "sprite": "item_armor_heavy",
      "stats": {"def":9,"maxHp":36}, "price": 62
    },
    {
      "id": "eq14", "name": "秘火法袍", "slot": "armor",
      "rarity": "rare", "sprite": "item_robe",
      "stats": {"def":4,"maxMp":24,"spellPower":10},
      "price": 60
    },
    {
      "id": "eq15", "name": "菌絲軟甲", "slot": "armor",
      "rarity": "rare", "sprite": "item_armor",
      "stats": {"def":6,"dodge":0.1,"maxHp":28},
      "price": 64
    },
    {
      "id": "eq16", "name": "矮人鍛鋼鎧", "slot": "armor",
      "rarity": "epic", "sprite": "item_armor_heavy",
      "stats": {"def":14,"maxHp":52}, "price": 98
    },
    {
      "id": "eq17", "name": "幽影夜行衣", "slot": "armor",
      "rarity": "epic", "sprite": "item_cloak",
      "stats": {"def":6,"dodge":0.15,"critRate":0.08,"speed":10},
      "price": 94
    },
    {
      "id": "eq18", "name": "虛空織影袍", "slot": "armor",
      "rarity": "epic", "sprite": "item_robe",
      "stats": {"def":7,"maxMp":35,"spellPower":18,"vision":1},
      "price": 102
    },
    {
      "id": "eq19", "name": "微光戒環", "slot": "trinket",
      "rarity": "common", "sprite": "item_ring",
      "stats": {"vision":2,"critRate":0.05},
      "price": 40
    },
    {
      "id": "eq20", "name": "銅製懷錶", "slot": "trinket",
      "rarity": "common", "sprite": "item_amulet",
      "stats": {"speed":10,"dodge":0.05}, "price": 42
    },
    {
      "id": "eq21", "name": "猩紅狼牙墜", "slot": "trinket",
      "rarity": "rare", "sprite": "item_amulet",
      "stats": {"atk":6,"critDmg":0.3}, "price": 64
    },
    {
      "id": "eq22", "name": "秘銀魔力戒", "slot": "trinket",
      "rarity": "rare", "sprite": "item_ring",
      "stats": {"maxMp":22,"spellPower":11},
      "price": 64
    },
    {
      "id": "eq23", "name": "不朽石心徽", "slot": "trinket",
      "rarity": "epic", "sprite": "item_amulet",
      "stats": {"maxHp":45,"def":6}, "price": 90
    },
    {
      "id": "eq24", "name": "星界提燈", "slot": "trinket",
      "rarity": "epic", "sprite": "item_lantern",
      "stats": {"vision":3,"spellPower":12,"critRate":0.1},
      "price": 96
    }
  ],
  "affixes": [
    {
      "id": "afx01", "name": "鋒銳", "stats": {"atk":5,"critRate":0.05},
      "effects": []
    },
    {
      "id": "afx02", "name": "嗜血", "stats": {"atk":3},
      "effects": [
        {"trigger":"onKill","condition":"always","target":"self","effect":"heal","params":{"amount":9,"pctMaxHp":0.03},"stacking":"add","cap":1}
      ]
    },
    {
      "id": "afx03", "name": "熾炎", "stats": {"spellPower":6},
      "effects": [
        {"trigger":"onAttack","condition":"always","target":"enemy","effect":"applyBurn","params":{"stacks":1,"turns":3,"dmgPerTurn":6},"stacking":"add","cap":10}
      ]
    },
    {
      "id": "afx04", "name": "劇毒", "stats": {"atk":2,"speed":4},
      "effects": [
        {"trigger":"onAttack","condition":"always","target":"enemy","effect":"applyPoison","params":{"stacks":2,"turns":3,"dmgPerTurn":5},"stacking":"add","cap":10}
      ]
    },
    {
      "id": "afx05", "name": "裂傷", "stats": {"atk":4},
      "effects": [
        {"trigger":"onAttack","condition":"always","target":"enemy","effect":"applyBleed","params":{"stacks":2,"turns":3,"dmgPerTurn":5},"stacking":"add","cap":10}
      ]
    },
    {
      "id": "afx06", "name": "寒霜", "stats": {"spellPower":5,"def":2},
      "effects": [
        {"trigger":"onAttack","condition":"always","target":"enemy","effect":"applyFreeze","params":{"turns":1},"stacking":"refresh","cap":1}
      ]
    },
    {
      "id": "afx07", "name": "聖護", "stats": {"def":4,"maxHp":20},
      "effects": [
        {"trigger":"onEnterFloor","condition":"always","target":"self","effect":"gainShield","params":{"amount":20,"pctMaxHp":0.08},"stacking":"add","cap":1}
      ]
    },
    {
      "id": "afx08", "name": "疾影", "stats": {"speed":12,"dodge":0.07},
      "effects": []
    },
    {
      "id": "afx09", "name": "致命", "stats": {"critRate":0.1,"critDmg":0.25},
      "effects": []
    },
    {
      "id": "afx10", "name": "秘能", "stats": {"maxMp":18,"spellPower":9},
      "effects": []
    },
    {
      "id": "afx11", "name": "火炬", "stats": {"vision":2,"atk":3},
      "effects": []
    },
    {
      "id": "afx12", "name": "貪婪", "stats": {"critRate":0.04},
      "effects": [
        {"trigger":"onKill","condition":"always","target":"self","effect":"grantGold","params":{"amount":8},"stacking":"add","cap":1}
      ]
    },
    {
      "id": "afx13", "name": "暗影", "stats": {"dodge":0.06},
      "effects": [
        {"trigger":"onKill","condition":"always","target":"self","effect":"applyStealth","params":{"turns":2},"stacking":"refresh","cap":1}
      ]
    },
    {
      "id": "afx14", "name": "反震", "stats": {"def":5,"maxHp":16},
      "effects": [
        {"trigger":"onDamaged","condition":"always","target":"aoe","effect":"dealDamage","params":{"amount":12,"scaleAtk":0.4,"scaleSpell":0,"radius":1,"dmgType":"physical"},"stacking":"none","cap":1}
      ]
    }
  ]
});

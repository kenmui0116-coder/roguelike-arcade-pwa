window.RL_REGISTER("backpack", "items_b", {
  schemaVersion: 1,
  items: [
    {
      id: "bp24", name: "熟成香蕉", category: "food", rarity: "common", cost: 3, tier: 1,
      shape: [[0, 0], [1, 0]], stars: [[0, -1], [1, -1]], cooldown: 2.9, staminaCost: 0,
      desc: "補充 1.2 耐力並回復 3 生命，武器流派必備糧食。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "self", effect: "gainStamina", params: { amount: 1.2 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "heal", params: { amount: 3 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp25", name: "林地紅莓", category: "food", rarity: "common", cost: 3, tier: 1,
      shape: [[0, 0]], stars: [[0, -1], [1, 0]], cooldown: 2.5, staminaCost: 0,
      desc: "每次觸發獲得 1 層回復與 1 層幸運。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "self", effect: "applyBuff", params: { stat: "regen", stacks: 1 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "applyBuff", params: { stat: "luck", stacks: 1 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp26", name: "蒜香麵包", category: "food", rarity: "common", cost: 3, tier: 1,
      shape: [[0, 0]], stars: [[0, -1], [0, 1], [-1, 0], [1, 0]], cooldown: 2.7, staminaCost: 0,
      desc: "提供 5 護甲並有穩定防吸血功效，淨化 1 層劇毒。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "self", effect: "gainBlock", params: { amount: 5 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "cleanseDebuff", params: { stat: "poison", stacks: 1 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp27", name: "炙烤紅辣椒", category: "food", rarity: "uncommon", cost: 4, tier: 1,
      shape: [[0, 0]], stars: [[-1, 0], [1, 0]], cooldown: 2.6, staminaCost: 0,
      desc: "辣到冒火！獲得 2 層加速並對敵人施加 1 層燃燒。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "self", effect: "applyBuff", params: { stat: "heat", stacks: 2 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "burn", stacks: 1 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp28", name: "蜂蜜起司塊", category: "food", rarity: "uncommon", cost: 5, tier: 1,
      shape: [[0, 0], [1, 0]], stars: [[0, -1], [1, -1], [0, 1], [1, 1]], cooldown: 3.0, staminaCost: 0,
      desc: "開戰加速星位食物，並週期回復 6 生命。",
      effects: [
        { trigger: "onBattleStart", condition: null, target: "starred", effect: "speedUpStarred", params: { pct: 0.1 }, stacking: "add", cap: 1 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "heal", params: { amount: 6 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp29", name: "霜糖藍莓派", category: "food", rarity: "rare", cost: 6, tier: 1,
      shape: [[0, 0], [1, 0], [0, 1], [1, 1]], stars: [[0, -1], [1, -1]], cooldown: 3.1, staminaCost: 0,
      desc: "同時回復耐力、護甲與寒冷控場的工坊點心。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "self", effect: "gainStamina", params: { amount: 1.0 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "gainBlock", params: { amount: 7 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "cold", stacks: 2 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp30", name: "煙燻火腿排", category: "food", rarity: "rare", cost: 6, tier: 1,
      shape: [[0, 0], [1, 0], [0, 1]], stars: [[1, 1]], cooldown: 3.2, staminaCost: 0,
      desc: "高蛋白主食，回復 8 生命並獲得 1 層激怒。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "self", effect: "heal", params: { amount: 8 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "applyBuff", params: { stat: "empower", stacks: 1 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp31", name: "基礎治療藥水", category: "potion", rarity: "common", cost: 5, tier: 1,
      shape: [[0, 0], [0, 1]], stars: [[0, -1]], cooldown: 0, staminaCost: 0,
      desc: "生命低於 60% 時自動飲用，回復 16 生命並解毒 3 層。",
      effects: [
        { trigger: "onHpBelowPct", condition: { hpPct: 0.6 }, target: "self", effect: "heal", params: { amount: 16 }, stacking: "add", cap: 1 },
        { trigger: "onHpBelowPct", condition: { hpPct: 0.6 }, target: "self", effect: "cleanseDebuff", params: { stat: "poison", stacks: 3 }, stacking: "add", cap: 1 }
      ]
    },
    {
      id: "bp32", name: "翠綠劇毒瓶", category: "potion", rarity: "common", cost: 5, tier: 1,
      shape: [[0, 0], [0, 1]], stars: [[0, -1]], cooldown: 0, staminaCost: 0,
      desc: "開戰即投擲，施加 5 層劇毒。",
      effects: [{ trigger: "onBattleStart", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "poison", stacks: 5 }, stacking: "add", cap: 1 }]
    },
    {
      id: "bp33", name: "活力耐力藥劑", category: "potion", rarity: "uncommon", cost: 5, tier: 1,
      shape: [[0, 0], [0, 1]], stars: [[0, -1]], cooldown: 4.0, staminaCost: 0,
      desc: "週期回復 1.8 耐力並獲得 2 層加速。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "self", effect: "gainStamina", params: { amount: 1.8 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "applyBuff", params: { stat: "heat", stacks: 2 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp34", name: "石膚防禦藥劑", category: "potion", rarity: "uncommon", cost: 6, tier: 1,
      shape: [[0, 0], [0, 1]], stars: [[0, -1]], cooldown: 0, staminaCost: 0,
      desc: "生命低於 70% 時獲得 22 護甲與 3 層荊棘。",
      effects: [
        { trigger: "onHpBelowPct", condition: { hpPct: 0.7 }, target: "self", effect: "gainBlock", params: { amount: 22 }, stacking: "add", cap: 1 },
        { trigger: "onHpBelowPct", condition: { hpPct: 0.7 }, target: "self", effect: "applyBuff", params: { stat: "thorns", stacks: 3 }, stacking: "add", cap: 1 }
      ]
    },
    {
      id: "bp35", name: "血色狂暴藥水", category: "potion", rarity: "rare", cost: 7, tier: 1,
      shape: [[0, 0], [0, 1]], stars: [[0, -1]], cooldown: 0, staminaCost: 0,
      desc: "生命低於 55% 時獲得 4 層激怒與 4 層吸血。",
      effects: [
        { trigger: "onHpBelowPct", condition: { hpPct: 0.55 }, target: "self", effect: "applyBuff", params: { stat: "empower", stacks: 4 }, stacking: "add", cap: 1 },
        { trigger: "onHpBelowPct", condition: { hpPct: 0.55 }, target: "self", effect: "applyBuff", params: { stat: "vamp", stacks: 4 }, stacking: "add", cap: 1 }
      ]
    },
    {
      id: "bp36", name: "液態極寒瓶", category: "potion", rarity: "rare", cost: 6, tier: 1,
      shape: [[0, 0], [0, 1]], stars: [[0, -1]], cooldown: 0, staminaCost: 0,
      desc: "開戰施加 6 層寒冷並短暫凍結敵人一把武器。",
      effects: [
        { trigger: "onBattleStart", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "cold", stacks: 6 }, stacking: "add", cap: 1 },
        { trigger: "onBattleStart", condition: null, target: "enemy", effect: "custom", key: "frostLockWeapon", params: { duration: 1.5 }, stacking: "add", cap: 1 }
      ]
    },
    {
      id: "bp37", name: "星塵幸運藥水", category: "potion", rarity: "rare", cost: 7, tier: 1,
      shape: [[0, 0], [0, 1]], stars: [[0, -1]], cooldown: 0, staminaCost: 0,
      desc: "開戰獲得 5 層幸運並淨化 2 層任意負面狀態。",
      effects: [
        { trigger: "onBattleStart", condition: null, target: "self", effect: "applyBuff", params: { stat: "luck", stacks: 5 }, stacking: "add", cap: 1 },
        { trigger: "onBattleStart", condition: null, target: "self", effect: "cleanseDebuff", params: { stat: "any", stacks: 2 }, stacking: "add", cap: 1 }
      ]
    },
    {
      id: "bp38", name: "粗鍛磨刀石", category: "gem", rarity: "common", cost: 4, tier: 1,
      shape: [[0, 0]], stars: [[0, -1], [0, 1], [-1, 0], [1, 0]], cooldown: 0, staminaCost: 0,
      desc: "開戰讓四方星位裝備傷害 +2，亦是重要合成材料。",
      effects: [{ trigger: "onBattleStart", condition: null, target: "starred", effect: "boostStarredDamage", params: { amount: 2 }, stacking: "add", cap: 1 }]
    },
    {
      id: "bp39", name: "熾焰紅寶石", category: "gem", rarity: "uncommon", cost: 5, tier: 1,
      shape: [[0, 0]], stars: [[0, -1], [0, 1], [-1, 0], [1, 0]], cooldown: 2.8, staminaCost: 0,
      desc: "星位增傷 +2 且週期對敵人施加 2 層燃燒。",
      effects: [
        { trigger: "onBattleStart", condition: null, target: "starred", effect: "boostStarredDamage", params: { amount: 2 }, stacking: "add", cap: 1 },
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "burn", stacks: 2 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp40", name: "蒼藍冰晶石", category: "gem", rarity: "uncommon", cost: 5, tier: 1,
      shape: [[0, 0]], stars: [[0, -1], [0, 1], [-1, 0], [1, 0]], cooldown: 3.0, staminaCost: 0,
      desc: "週期獲得 5 護甲並施加 2 層寒冷。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "self", effect: "gainBlock", params: { amount: 5 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "cold", stacks: 2 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp41", name: "翠毒祖母綠", category: "gem", rarity: "uncommon", cost: 5, tier: 1,
      shape: [[0, 0]], stars: [[0, -1], [0, 1], [-1, 0], [1, 0]], cooldown: 2.8, staminaCost: 0,
      desc: "週期施加 2 層劇毒並獲得 1 層回復。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "poison", stacks: 2 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "applyBuff", params: { stat: "regen", stacks: 1 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp42", name: "琥珀疾風石", category: "gem", rarity: "rare", cost: 6, tier: 1,
      shape: [[0, 0]], stars: [[0, -1], [0, 1], [-1, 0], [1, 0]], cooldown: 0, staminaCost: 0,
      desc: "開戰讓四方星位裝備冷卻加速 16%。",
      effects: [{ trigger: "onBattleStart", condition: null, target: "starred", effect: "speedUpStarred", params: { pct: 0.16 }, stacking: "add", cap: 1 }]
    },
    {
      id: "bp43", name: "血月紫水晶", category: "gem", rarity: "rare", cost: 6, tier: 1,
      shape: [[0, 0]], stars: [[0, -1], [0, 1], [-1, 0], [1, 0]], cooldown: 3.1, staminaCost: 0,
      desc: "開戰提供 2 層吸血，並週期偷取敵人 1 層增益。",
      effects: [
        { trigger: "onBattleStart", condition: null, target: "self", effect: "applyBuff", params: { stat: "vamp", stacks: 2 }, stacking: "add", cap: 1 },
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "stealBuff", params: { stat: "any", stacks: 1 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp44", name: "招財黃水晶", category: "gem", rarity: "uncommon", cost: 5, tier: 1,
      shape: [[0, 0]], stars: [[0, -1], [0, 1], [-1, 0], [1, 0]], cooldown: 0, staminaCost: 0,
      desc: "每回合進商店額外獲 2 金幣，開戰獲得 2 層幸運。",
      effects: [
        { trigger: "onShopEnter", condition: null, target: "self", effect: "grantGold", params: { amount: 2 }, stacking: "add", cap: 0 },
        { trigger: "onBattleStart", condition: null, target: "self", effect: "applyBuff", params: { stat: "luck", stacks: 2 }, stacking: "add", cap: 1 }
      ]
    },
    {
      id: "bp45", name: "星輝白鑽石", category: "gem", rarity: "epic", cost: 8, tier: 1,
      shape: [[0, 0]], stars: [[0, -1], [0, 1], [-1, 0], [1, 0]], cooldown: 3.6, staminaCost: 0,
      desc: "頂級萬用寶石，開戰增傷 +3 並有機會雙觸星位物品。",
      effects: [
        { trigger: "onBattleStart", condition: null, target: "starred", effect: "boostStarredDamage", params: { amount: 3 }, stacking: "add", cap: 1 },
        { trigger: "onCooldown", condition: null, target: "starred", effect: "triggerStarredAgain", params: { chance: 0.45, maxTriggers: 1 }, stacking: "add", cap: 0 }
      ]
    }
  ]
});

window.RL_REGISTER("backpack", "items_a", {
  schemaVersion: 1,
  items: [
    {
      id: "bp01", name: "橡木短劍", category: "weapon", rarity: "common", cost: 4, tier: 1,
      shape: [[0, 0], [0, 1]], stars: [[1, 0], [1, 1]], cooldown: 1.8, staminaCost: 0.8,
      desc: "輕便的冒險短劍，可與磨刀石合成精鋼長刃。",
      effects: [{ trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 5 }, stacking: "add", cap: 0 }]
    },
    {
      id: "bp02", name: "碎石戰斧", category: "weapon", rarity: "common", cost: 5, tier: 1,
      shape: [[0, 0], [1, 0], [0, 1]], stars: [[1, 1]], cooldown: 2.3, staminaCost: 1.2,
      desc: "厚重戰斧，單擊傷害紮實，可與烈焰寶石合成熔岩巨斧。",
      effects: [{ trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 9 }, stacking: "add", cap: 0 }]
    },
    {
      id: "bp03", name: "暗影匕首", category: "weapon", rarity: "common", cost: 4, tier: 1,
      shape: [[0, 0]], stars: [[0, -1], [0, 1]], cooldown: 1.5, staminaCost: 0.4,
      desc: "低耐力消耗的高頻匕首，擊中附帶 1 層劇毒。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 3 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "poison", stacks: 1 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp04", name: "火絨長矛", category: "weapon", rarity: "common", cost: 5, tier: 1,
      shape: [[0, 0], [0, 1], [0, 2]], stars: [[1, 0], [1, 1], [1, 2]], cooldown: 2.1, staminaCost: 1.0,
      desc: "1×3 長柄火矛，攻擊時施加 2 層燃燒。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 6 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "burn", stacks: 2 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp05", name: "獵手短弓", category: "weapon", rarity: "common", cost: 5, tier: 1,
      shape: [[0, 0], [0, 1]], stars: [[1, 0], [2, 0]], cooldown: 1.9, staminaCost: 0.7,
      desc: "具額外暴擊加成的短弓，適合遊俠幸運構築。",
      effects: [{ trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 5, critBonus: 0.15 }, stacking: "add", cap: 0 }]
    },
    {
      id: "bp06", name: "鑄鐵釘錘", category: "weapon", rarity: "uncommon", cost: 6, tier: 1,
      shape: [[0, 0], [1, 0], [0, 1]], stars: [[1, 1], [-1, 0]], cooldown: 2.4, staminaCost: 1.1,
      desc: "沉重釘錘，攻擊同時自身獲得 4 點護甲。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 8 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "gainBlock", params: { amount: 4 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp07", name: "吸血彎刀", category: "weapon", rarity: "uncommon", cost: 6, tier: 1,
      shape: [[0, 0], [0, 1]], stars: [[1, 0], [-1, 1]], cooldown: 1.9, staminaCost: 0.9,
      desc: "每次命中為自身疊加 1 層吸血。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 6 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "self", effect: "applyBuff", params: { stat: "vamp", stacks: 1 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp08", name: "霜紋手斧", category: "weapon", rarity: "uncommon", cost: 6, tier: 1,
      shape: [[0, 0], [1, 0]], stars: [[0, 1], [1, 1]], cooldown: 2.0, staminaCost: 0.9,
      desc: "寒鐵鍛造的手斧，命中施加 2 層寒冷降速敵人。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 6 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "cold", stacks: 2 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp09", name: "閃光細劍", category: "weapon", rarity: "rare", cost: 7, tier: 1,
      shape: [[0, 0], [0, 1], [0, 2]], stars: [[-1, 1], [1, 1]], cooldown: 1.4, staminaCost: 0.7,
      desc: "迅捷刺劍，命中時施加 1 層致盲並獲得 1 層加速。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 6 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "blind", stacks: 1 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "self", effect: "applyBuff", params: { stat: "heat", stacks: 1 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp10", name: "鐵匠鍛錘", category: "weapon", rarity: "rare", cost: 7, tier: 1,
      shape: [[0, 0], [1, 0], [1, 1]], stars: [[0, 1], [2, 0]], cooldown: 2.5, staminaCost: 1.1,
      desc: "開戰強化星位裝備傷害 +3，戰鬥中造成重擊。",
      effects: [
        { trigger: "onBattleStart", condition: null, target: "starred", effect: "boostStarredDamage", params: { amount: 3 }, stacking: "add", cap: 1 },
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 9 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp11", name: "毒牙吹箭", category: "weapon", rarity: "uncommon", cost: 5, tier: 1,
      shape: [[0, 0], [1, 0]], stars: [[0, -1], [1, -1]], cooldown: 1.7, staminaCost: 0.5,
      desc: "幾乎不耗耐力的遠程毒箭，施加 2 層劇毒。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 3 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "poison", stacks: 2 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp12", name: "破甲巨劍", category: "weapon", rarity: "rare", cost: 8, tier: 1,
      shape: [[0, 0], [0, 1], [0, 2]], stars: [[1, 0], [1, 1], [1, 2]], cooldown: 2.7, staminaCost: 1.4,
      desc: "無視敵人護甲直接斬擊生命的重型雙手劍。",
      effects: [{ trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 12, ignoreBlock: true }, stacking: "add", cap: 0 }]
    },
    {
      id: "bp13", name: "旅人皮甲", category: "armor", rarity: "common", cost: 5, tier: 1,
      shape: [[0, 0], [1, 0], [0, 1], [1, 1]], stars: [[2, 0], [2, 1]], cooldown: 0, staminaCost: 0,
      desc: "穩固的 2×2 皮甲，開戰獲得 14 點護甲。",
      effects: [{ trigger: "onBattleStart", condition: null, target: "self", effect: "gainBlock", params: { amount: 14 }, stacking: "add", cap: 1 }]
    },
    {
      id: "bp14", name: "荊棘圓盾", category: "armor", rarity: "common", cost: 5, tier: 1,
      shape: [[0, 0], [0, 1]], stars: [[1, 0], [1, 1]], cooldown: 2.8, staminaCost: 0,
      desc: "開戰提供 3 層荊棘，並週期性補充 6 點護甲。",
      effects: [
        { trigger: "onBattleStart", condition: null, target: "self", effect: "applyBuff", params: { stat: "thorns", stacks: 3 }, stacking: "add", cap: 1 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "gainBlock", params: { amount: 6 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp15", name: "橡木小圓盾", category: "armor", rarity: "common", cost: 4, tier: 1,
      shape: [[0, 0], [1, 0]], stars: [[0, 1], [1, 1]], cooldown: 2.5, staminaCost: 0,
      desc: "受擊時有穩定防禦，每 2.5 秒獲得 7 點護甲。",
      effects: [{ trigger: "onCooldown", condition: null, target: "self", effect: "gainBlock", params: { amount: 7 }, stacking: "add", cap: 0 }]
    },
    {
      id: "bp16", name: "秘銀鎖子甲", category: "armor", rarity: "uncommon", cost: 7, tier: 1,
      shape: [[0, 0], [1, 0], [0, 1], [1, 1]], stars: [[-1, 0], [-1, 1], [2, 0], [2, 1]], cooldown: 3.4, staminaCost: 0,
      desc: "開戰獲得 18 護甲，且週期性淨化 1 層負面狀態。",
      effects: [
        { trigger: "onBattleStart", condition: null, target: "self", effect: "gainBlock", params: { amount: 18 }, stacking: "add", cap: 1 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "cleanseDebuff", params: { stat: "any", stacks: 1 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp17", name: "鐵羽頭盔", category: "armor", rarity: "uncommon", cost: 5, tier: 1,
      shape: [[0, 0], [1, 0]], stars: [[0, 1], [1, 1]], cooldown: 0, staminaCost: 0,
      desc: "開戰獲得 10 護甲，生命低於 50% 時再獲 12 護甲。",
      effects: [
        { trigger: "onBattleStart", condition: null, target: "self", effect: "gainBlock", params: { amount: 10 }, stacking: "add", cap: 1 },
        { trigger: "onHpBelowPct", condition: { hpPct: 0.5 }, target: "self", effect: "gainBlock", params: { amount: 12 }, stacking: "add", cap: 1 }
      ]
    },
    {
      id: "bp18", name: "疾風護腕", category: "armor", rarity: "uncommon", cost: 5, tier: 1,
      shape: [[0, 0]], stars: [[0, -1], [0, 1], [-1, 0], [1, 0]], cooldown: 0, staminaCost: 0,
      desc: "輕巧護腕，開戰讓周圍星位裝備加速 12%。",
      effects: [{ trigger: "onBattleStart", condition: null, target: "starred", effect: "speedUpStarred", params: { pct: 0.12 }, stacking: "add", cap: 1 }]
    },
    {
      id: "bp19", name: "反魔鏡盾", category: "armor", rarity: "rare", cost: 7, tier: 1,
      shape: [[0, 0], [0, 1]], stars: [[1, 0], [1, 1]], cooldown: 3.0, staminaCost: 0,
      desc: "週期性獲得護甲並偷取對手 1 層增益狀態。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "self", effect: "gainBlock", params: { amount: 8 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "stealBuff", params: { stat: "any", stacks: 1 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp20", name: "霜鋼胸甲", category: "armor", rarity: "rare", cost: 8, tier: 1,
      shape: [[0, 0], [1, 0], [0, 1], [1, 1]], stars: [[0, -1], [1, -1]], cooldown: 0, staminaCost: 0,
      desc: "開戰獲得 20 護甲，受擊時反給敵人 1 層寒冷。",
      effects: [
        { trigger: "onBattleStart", condition: null, target: "self", effect: "gainBlock", params: { amount: 20 }, stacking: "add", cap: 1 },
        { trigger: "onDamaged", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "cold", stacks: 1 }, stacking: "add", cap: 8 }
      ]
    },
    {
      id: "bp21", name: "暗影斗篷", category: "armor", rarity: "uncommon", cost: 6, tier: 1,
      shape: [[0, 0], [0, 1], [1, 1]], stars: [[1, 0]], cooldown: 3.2, staminaCost: 0,
      desc: "L 型斗篷，開戰致盲敵人 2 層並持續補充護甲。",
      effects: [
        { trigger: "onBattleStart", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "blind", stacks: 2 }, stacking: "add", cap: 1 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "gainBlock", params: { amount: 7 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp22", name: "月銀戰靴", category: "armor", rarity: "rare", cost: 6, tier: 1,
      shape: [[0, 0], [1, 0]], stars: [[0, -1], [1, -1]], cooldown: 2.6, staminaCost: 0,
      desc: "週期獲得 1 層加速與 4 護甲，提升節奏。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "self", effect: "applyBuff", params: { stat: "heat", stacks: 1 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "gainBlock", params: { amount: 4 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp23", name: "龍鱗護肩", category: "armor", rarity: "epic", cost: 9, tier: 1,
      shape: [[0, 0], [1, 0], [2, 0]], stars: [[0, 1], [1, 1], [2, 1]], cooldown: 3.0, staminaCost: 0,
      desc: "開戰獲得 16 護甲與 2 層激怒，週期反彈 5 點荊棘傷害。",
      effects: [
        { trigger: "onBattleStart", condition: null, target: "self", effect: "gainBlock", params: { amount: 16 }, stacking: "add", cap: 1 },
        { trigger: "onBattleStart", condition: null, target: "self", effect: "applyBuff", params: { stat: "empower", stacks: 2 }, stacking: "add", cap: 1 },
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "reflectThorns", params: { amount: 5 }, stacking: "add", cap: 0 }
      ]
    }
  ]
});

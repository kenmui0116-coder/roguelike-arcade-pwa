window.RL_REGISTER("backpack", "items_d", {
  schemaVersion: 1,
  items: [
    {
      id: "bp69", name: "精鋼長刃", category: "weapon", rarity: "epic", cost: 10, tier: 2,
      shape: [[0, 0], [0, 1]], stars: [[1, 0], [1, 1], [-1, 0]], cooldown: 1.6, staminaCost: 0.8,
      desc: "橡木短劍＋粗鍛磨刀石合成：高攻速長刃，每次命中疊加 1 層激怒。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 11 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "self", effect: "applyBuff", params: { stat: "empower", stacks: 1 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp70", name: "熔岩巨斧", category: "weapon", rarity: "epic", cost: 11, tier: 2,
      shape: [[0, 0], [1, 0], [0, 1]], stars: [[1, 1], [0, 2]], cooldown: 2.1, staminaCost: 1.1,
      desc: "碎石戰斧＋熾焰紅寶石合成：重斬並施加 4 層燃燒與 1 層加速。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 16 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "burn", stacks: 4 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "self", effect: "applyBuff", params: { stat: "heat", stacks: 1 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp71", name: "劇毒幽刃", category: "weapon", rarity: "epic", cost: 10, tier: 2,
      shape: [[0, 0]], stars: [[0, -1], [0, 1], [1, 0], [-1, 0]], cooldown: 1.3, staminaCost: 0.4,
      desc: "暗影匕首＋翠綠劇毒瓶合成：極速 1×1 毒刃，命中疊 3 層劇毒。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 7 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "poison", stacks: 3 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp72", name: "赤炎龍槍", category: "weapon", rarity: "epic", cost: 11, tier: 2,
      shape: [[0, 0], [0, 1], [0, 2]], stars: [[1, 0], [1, 1], [1, 2]], cooldown: 1.9, staminaCost: 1.0,
      desc: "火絨長矛＋炙烤紅辣椒合成：猛烈突刺並造成 5 層燃燒與 2 層加速。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 14 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "burn", stacks: 5 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "self", effect: "applyBuff", params: { stat: "heat", stacks: 2 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp73", name: "星辰長弓", category: "weapon", rarity: "epic", cost: 11, tier: 2,
      shape: [[0, 0], [0, 1]], stars: [[1, 0], [2, 0], [1, 1]], cooldown: 1.7, staminaCost: 0.7,
      desc: "獵手短弓＋招財黃水晶合成：超高暴擊率，命中疊幸運。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 12, critBonus: 0.35 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "self", effect: "applyBuff", params: { stat: "luck", stacks: 2 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp74", name: "血月魔刃", category: "weapon", rarity: "epic", cost: 12, tier: 2,
      shape: [[0, 0], [0, 1]], stars: [[1, 0], [-1, 0], [1, 1]], cooldown: 1.7, staminaCost: 0.9,
      desc: "吸血彎刀＋血月紫水晶合成：雙重吸血並觸發鮮血吸取傷害。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 13 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "self", effect: "applyBuff", params: { stat: "vamp", stacks: 2 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "enemy", effect: "custom", key: "vampDrainConvert", params: { amount: 3, mult: 2 }, stacking: "add", cap: 6 }
      ]
    },
    {
      id: "bp75", name: "永霜戰斧", category: "weapon", rarity: "epic", cost: 11, tier: 2,
      shape: [[0, 0], [1, 0]], stars: [[0, 1], [1, 1]], cooldown: 1.9, staminaCost: 0.9,
      desc: "霜紋手斧＋蒼藍冰晶石合成：施加 4 寒冷並凍結敵人武器。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 12 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "cold", stacks: 4 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "enemy", effect: "custom", key: "frostLockWeapon", params: { duration: 1.1 }, stacking: "add", cap: 5 }
      ]
    },
    {
      id: "bp76", name: "炫光決鬥劍", category: "weapon", rarity: "epic", cost: 12, tier: 2,
      shape: [[0, 0], [0, 1], [0, 2]], stars: [[-1, 1], [1, 1], [1, 0]], cooldown: 1.2, staminaCost: 0.6,
      desc: "閃光細劍＋琥珀疾風石合成：疾速連刺，附加致盲與大量加速。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 10 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "blind", stacks: 2 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "self", effect: "applyBuff", params: { stat: "heat", stacks: 2 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp77", name: "荊棘重鎧", category: "armor", rarity: "epic", cost: 11, tier: 2,
      shape: [[0, 0], [1, 0], [0, 1], [1, 1]], stars: [[2, 0], [2, 1], [-1, 0]], cooldown: 2.5, staminaCost: 0,
      desc: "旅人皮甲＋荊棘圓盾合成：開戰 28 護甲與 7 荊棘，週期補盾。",
      effects: [
        { trigger: "onBattleStart", condition: null, target: "self", effect: "gainBlock", params: { amount: 28 }, stacking: "add", cap: 1 },
        { trigger: "onBattleStart", condition: null, target: "self", effect: "applyBuff", params: { stat: "thorns", stacks: 7 }, stacking: "add", cap: 1 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "gainBlock", params: { amount: 8 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp78", name: "聖光秘銀甲", category: "armor", rarity: "epic", cost: 12, tier: 2,
      shape: [[0, 0], [1, 0], [0, 1], [1, 1]], stars: [[-1, 0], [2, 0], [0, -1], [1, -1]], cooldown: 2.8, staminaCost: 0,
      desc: "秘銀鎖子甲＋星塵幸運藥水合成：高額護甲、淨化負面並回復生命。",
      effects: [
        { trigger: "onBattleStart", condition: null, target: "self", effect: "gainBlock", params: { amount: 30 }, stacking: "add", cap: 1 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "cleanseDebuff", params: { stat: "any", stacks: 2 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "heal", params: { amount: 7 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp79", name: "月影幻鏡盾", category: "armor", rarity: "epic", cost: 12, tier: 2,
      shape: [[0, 0], [0, 1]], stars: [[1, 0], [1, 1], [-1, 0]], cooldown: 2.5, staminaCost: 0,
      desc: "反魔鏡盾＋暗影斗篷合成：持續偷取增益、致盲並補充護甲。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "self", effect: "gainBlock", params: { amount: 11 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "stealBuff", params: { stat: "any", stacks: 2 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "blind", stacks: 1 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp80", name: "紅莓秘釀靈藥", category: "potion", rarity: "epic", cost: 10, tier: 2,
      shape: [[0, 0], [0, 1]], stars: [[0, -1], [1, 0], [-1, 0]], cooldown: 3.0, staminaCost: 0,
      desc: "林地紅莓＋基礎治療藥水合成：週期回血疊回復，半血自動爆發治癒。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "self", effect: "heal", params: { amount: 9 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "applyBuff", params: { stat: "regen", stacks: 2 }, stacking: "add", cap: 0 },
        { trigger: "onHpBelowPct", condition: { hpPct: 0.5 }, target: "self", effect: "heal", params: { amount: 26 }, stacking: "add", cap: 1 }
      ]
    },
    {
      id: "bp81", name: "黃金果昔壺", category: "food", rarity: "epic", cost: 10, tier: 2,
      shape: [[0, 0], [1, 0]], stars: [[0, -1], [1, -1], [0, 1], [1, 1]], cooldown: 2.4, staminaCost: 0,
      desc: "熟成香蕉＋活力耐力藥劑合成：源源不絕的耐力、加速與回血補給。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "self", effect: "gainStamina", params: { amount: 2.2 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "applyBuff", params: { stat: "heat", stacks: 2 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "heal", params: { amount: 6 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp82", name: "烈焰大法杖", category: "staff", rarity: "epic", cost: 12, tier: 2,
      shape: [[0, 0], [0, 1], [0, 2]], stars: [[1, 0], [1, 1], [1, 2], [-1, 1]], cooldown: 1.8, staminaCost: 0.8,
      desc: "熾焰魔杖＋小火龍幼崽合成：高頻爆炎轟擊，大量疊加燃燒與加速。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 15 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "burn", stacks: 5 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "self", effect: "applyBuff", params: { stat: "heat", stacks: 2 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp83", name: "極地冰霜王杖", category: "staff", rarity: "epic", cost: 12, tier: 2,
      shape: [[0, 0], [0, 1], [0, 2]], stars: [[1, 0], [1, 1], [1, 2]], cooldown: 2.0, staminaCost: 0.8,
      desc: "極寒冰杖＋液態極寒瓶合成：強力控場法杖，持續冰封對手武器。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 13 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "cold", stacks: 5 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "enemy", effect: "custom", key: "frostLockWeapon", params: { duration: 1.5 }, stacking: "add", cap: 6 }
      ]
    },
    {
      id: "bp84", name: "王冠史萊姆王", category: "pet", rarity: "epic", cost: 12, tier: 2,
      shape: [[0, 0], [1, 0], [0, 1], [1, 1]], stars: [[0, -1], [1, -1], [0, 2], [1, 2], [-1, 0], [2, 0]], cooldown: 0, staminaCost: 0,
      desc: "史萊姆黏寶＋蜂蜜起司塊合成：星位觸發即提供高額護甲、回血與 1 激怒。",
      effects: [
        { trigger: "onStarItemTrigger", condition: null, target: "self", effect: "gainBlock", params: { amount: 8 }, stacking: "add", cap: 20 },
        { trigger: "onStarItemTrigger", condition: null, target: "self", effect: "heal", params: { amount: 5 }, stacking: "add", cap: 20 },
        { trigger: "onStarItemTrigger", condition: null, target: "self", effect: "applyBuff", params: { stat: "empower", stacks: 1 }, stacking: "add", cap: 10 }
      ]
    },
    {
      id: "bp85", name: "星界破曉聖劍", category: "weapon", rarity: "legendary", cost: 16, tier: 3,
      shape: [[0, 0], [0, 1], [0, 2]], stars: [[-1, 0], [1, 0], [-1, 1], [1, 1], [-1, 2], [1, 2]], cooldown: 1.4, staminaCost: 0.7,
      desc: "三階神裝（精鋼長刃＋星輝白鑽石）：無視護甲斬擊、強化星位並連環暴擊。",
      effects: [
        { trigger: "onBattleStart", condition: null, target: "starred", effect: "boostStarredDamage", params: { amount: 5 }, stacking: "add", cap: 1 },
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 22, critBonus: 0.35, ignoreBlock: true }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "self", effect: "applyBuff", params: { stat: "empower", stacks: 2 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp86", name: "鳳凰焚天戰斧", category: "weapon", rarity: "legendary", cost: 16, tier: 3,
      shape: [[0, 0], [1, 0], [0, 1]], stars: [[1, 1], [2, 0], [0, 2]], cooldown: 1.8, staminaCost: 1.0,
      desc: "三階神裝（熔岩巨斧＋龍鱗護肩）：毀滅火焰重劈，並附帶鳳凰浴火重生。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 26 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "burn", stacks: 7 }, stacking: "add", cap: 0 },
        { trigger: "onHpBelowPct", condition: { hpPct: 0.2 }, target: "self", effect: "custom", key: "phoenixRevive", params: { hpPct: 0.45, heat: 8 }, stacking: "add", cap: 1 }
      ]
    },
    {
      id: "bp87", name: "萬毒噬魂鐮刀", category: "weapon", rarity: "legendary", cost: 16, tier: 3,
      shape: [[0, 0], [1, 0], [0, 1], [0, 2]], stars: [[1, 1], [1, 2]], cooldown: 1.7, staminaCost: 0.8,
      desc: "三階神裝（劇毒幽刃＋血月魔刃）：同時爆發劇毒翻倍與鮮血吸取的死神鐮刀。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 18 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "poison", stacks: 4 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "enemy", effect: "custom", key: "poisonDoubleOnThreshold", params: { threshold: 12, mult: 1.5 }, stacking: "add", cap: 3 },
        { trigger: "onHit", condition: null, target: "enemy", effect: "custom", key: "vampDrainConvert", params: { amount: 4, mult: 2.5 }, stacking: "add", cap: 6 }
      ]
    },
    {
      id: "bp88", name: "泰坦不朽神鎧", category: "armor", rarity: "legendary", cost: 16, tier: 3,
      shape: [[0, 0], [1, 0], [0, 1], [1, 1]], stars: [[-1, 0], [-1, 1], [2, 0], [2, 1]], cooldown: 2.2, staminaCost: 0,
      desc: "三階神裝（荊棘重鎧＋聖光秘銀甲）：開戰 52 護甲與 12 荊棘，持續反傷與回血。",
      effects: [
        { trigger: "onBattleStart", condition: null, target: "self", effect: "gainBlock", params: { amount: 52 }, stacking: "add", cap: 1 },
        { trigger: "onBattleStart", condition: null, target: "self", effect: "applyBuff", params: { stat: "thorns", stacks: 12 }, stacking: "add", cap: 1 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "gainBlock", params: { amount: 14 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "reflectThorns", params: { amount: 10 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp89", name: "冰火雙星法典", category: "relic", rarity: "legendary", cost: 16, tier: 3,
      shape: [[0, 0], [1, 0], [0, 1]], stars: [[1, 1], [2, 0], [0, -1], [-1, 0]], cooldown: 2.0, staminaCost: 0,
      desc: "三階神裝（烈焰大法杖＋極地冰霜王杖）：冰火雙重轟炸並高機率雙觸星位裝備。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "burn", stacks: 5 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "cold", stacks: 5 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "starred", effect: "triggerStarredAgain", params: { chance: 0.75, maxTriggers: 1 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp90", name: "星界豐饒聖杯", category: "relic", rarity: "legendary", cost: 16, tier: 3,
      shape: [[0, 0], [1, 0]], stars: [[0, -1], [1, -1], [0, 1], [1, 1], [-1, 0], [2, 0]], cooldown: 2.2, staminaCost: 0,
      desc: "三階神裝（紅莓秘釀靈藥＋黃金果昔壺）：全能補給聖杯，加速星位 30% 並持續回血回耐。",
      effects: [
        { trigger: "onBattleStart", condition: null, target: "starred", effect: "speedUpStarred", params: { pct: 0.3 }, stacking: "add", cap: 1 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "heal", params: { amount: 14 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "gainStamina", params: { amount: 2.5 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "applyBuff", params: { stat: "luck", stacks: 3 }, stacking: "add", cap: 0 }
      ]
    }
  ]
});

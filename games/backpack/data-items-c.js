window.RL_REGISTER("backpack", "items_c", {
  schemaVersion: 1,
  items: [
    {
      id: "bp46", name: "遊俠四葉箭囊", category: "relic", rarity: "rare", cost: 7, tier: 1, classAffinity: "ranger",
      shape: [[0, 0], [0, 1]], stars: [[1, 0], [1, 1], [-1, 0]], cooldown: 2.8, staminaCost: 0,
      desc: "遊俠專屬箭囊，開戰加星位傷 +3 並週期獲 2 層幸運。",
      effects: [
        { trigger: "onBattleStart", condition: null, target: "starred", effect: "boostStarredDamage", params: { amount: 3 }, stacking: "add", cap: 1 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "applyBuff", params: { stat: "luck", stacks: 2 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp47", name: "狂戰士怒火角盔", category: "armor", rarity: "rare", cost: 7, tier: 1, classAffinity: "berserker",
      shape: [[0, 0], [1, 0]], stars: [[0, 1], [1, 1]], cooldown: 0, staminaCost: 0,
      desc: "狂戰士專屬，受擊疊加激怒並於半血以下獲高額護甲。",
      effects: [
        { trigger: "onDamaged", condition: null, target: "self", effect: "applyBuff", params: { stat: "empower", stacks: 1 }, stacking: "add", cap: 6 },
        { trigger: "onHpBelowPct", condition: { hpPct: 0.5 }, target: "self", effect: "gainBlock", params: { amount: 20 }, stacking: "add", cap: 1 }
      ]
    },
    {
      id: "bp48", name: "煉金師銅坩堝", category: "relic", rarity: "rare", cost: 7, tier: 1, classAffinity: "alchemist",
      shape: [[0, 0], [1, 0], [0, 1], [1, 1]], stars: [[0, -1], [1, -1], [2, 0], [-1, 0]], cooldown: 3.2, staminaCost: 0,
      desc: "星位物品觸發時回復 3 生命並有 35% 機率再觸發一次。",
      effects: [
        { trigger: "onStarItemTrigger", condition: null, target: "self", effect: "heal", params: { amount: 3 }, stacking: "add", cap: 12 },
        { trigger: "onCooldown", condition: null, target: "starred", effect: "triggerStarredAgain", params: { chance: 0.35, maxTriggers: 1 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp49", name: "收割者魂燈", category: "relic", rarity: "rare", cost: 7, tier: 1, classAffinity: "reaper",
      shape: [[0, 0], [0, 1]], stars: [[1, 0], [1, 1], [-1, 0], [-1, 1]], cooldown: 2.9, staminaCost: 0,
      desc: "週期為自身加 2 層吸血並對敵施加 2 層寒冷。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "self", effect: "applyBuff", params: { stat: "vamp", stacks: 2 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "cold", stacks: 2 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp50", name: "火法師餘燼斗蓬", category: "armor", rarity: "rare", cost: 7, tier: 1, classAffinity: "pyromancer",
      shape: [[0, 0], [1, 0], [0, 1]], stars: [[1, 1], [2, 0]], cooldown: 2.6, staminaCost: 0,
      desc: "開戰獲得 4 層加速，週期向敵方散播 3 層燃燒。",
      effects: [
        { trigger: "onBattleStart", condition: null, target: "self", effect: "applyBuff", params: { stat: "heat", stacks: 4 }, stacking: "add", cap: 1 },
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "burn", stacks: 3 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp51", name: "橡木學徒法杖", category: "staff", rarity: "uncommon", cost: 6, tier: 1,
      shape: [[0, 0], [0, 1], [0, 2]], stars: [[1, 0], [-1, 0]], cooldown: 2.2, staminaCost: 0.9,
      desc: "基礎 1×3 魔杖，造成魔法傷害並為自己補 4 護甲。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 7 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "gainBlock", params: { amount: 4 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp52", name: "熾焰魔杖", category: "staff", rarity: "rare", cost: 7, tier: 1,
      shape: [[0, 0], [0, 1], [0, 2]], stars: [[1, 1], [-1, 1]], cooldown: 2.0, staminaCost: 0.9,
      desc: "發射火球造成傷害並施加 3 層燃燒與自身 1 層加速。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 7 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "burn", stacks: 3 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "self", effect: "applyBuff", params: { stat: "heat", stacks: 1 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp53", name: "極寒冰杖", category: "staff", rarity: "rare", cost: 7, tier: 1,
      shape: [[0, 0], [0, 1], [0, 2]], stars: [[1, 0], [1, 2]], cooldown: 2.3, staminaCost: 0.9,
      desc: "冰霜法杖，造成傷害、施加 3 層寒冷並短暫凍結敵方武器。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 6 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "cold", stacks: 3 }, stacking: "add", cap: 0 },
        { trigger: "onHit", condition: null, target: "enemy", effect: "custom", key: "frostLockWeapon", params: { duration: 0.9 }, stacking: "add", cap: 4 }
      ]
    },
    {
      id: "bp54", name: "自然治癒權杖", category: "staff", rarity: "rare", cost: 7, tier: 1,
      shape: [[0, 0], [0, 1], [0, 2]], stars: [[-1, 0], [-1, 1], [-1, 2]], cooldown: 2.4, staminaCost: 0.6,
      desc: "低耐力消耗輔助杖，每次揮動回復 6 生命並加 2 層回復。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "self", effect: "heal", params: { amount: 6 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "applyBuff", params: { stat: "regen", stacks: 2 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp55", name: "小火龍幼崽", category: "pet", rarity: "rare", cost: 7, tier: 1,
      shape: [[0, 0], [1, 0], [0, 1]], stars: [[1, 1]], cooldown: 2.5, staminaCost: 0,
      desc: "可愛工坊火龍寵物，零耐力消耗噴火造成傷害並施加 2 燃燒。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "dealDamage", params: { amount: 6 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "burn", stacks: 2 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp56", name: "劇毒樹蛙", category: "pet", rarity: "uncommon", cost: 6, tier: 1,
      shape: [[0, 0], [1, 0]], stars: [[0, -1], [1, -1]], cooldown: 2.4, staminaCost: 0,
      desc: "每次觸發施加 3 層劇毒並獲得 1 層回復。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "poison", stacks: 3 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "applyBuff", params: { stat: "regen", stacks: 1 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp57", name: "寶箱小貓咪", category: "pet", rarity: "rare", cost: 6, tier: 1,
      shape: [[0, 0], [0, 1]], stars: [[1, 0], [-1, 0]], cooldown: 3.0, staminaCost: 0,
      desc: "進商店時叼回 2 金幣，戰鬥中週期提供 2 層幸運與 4 護甲。",
      effects: [
        { trigger: "onShopEnter", condition: null, target: "self", effect: "grantGold", params: { amount: 2 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "applyBuff", params: { stat: "luck", stacks: 2 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "gainBlock", params: { amount: 4 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp58", name: "史萊姆黏寶", category: "pet", rarity: "uncommon", cost: 5, tier: 1,
      shape: [[0, 0], [1, 0], [0, 1], [1, 1]], stars: [[0, -1], [1, -1], [0, 2], [1, 2]], cooldown: 0, staminaCost: 0,
      desc: "星位物品每觸發 1 次即獲 4 護甲與 2 生命回復，絕佳合成核心。",
      effects: [
        { trigger: "onStarItemTrigger", condition: null, target: "self", effect: "gainBlock", params: { amount: 4 }, stacking: "add", cap: 15 },
        { trigger: "onStarItemTrigger", condition: null, target: "self", effect: "heal", params: { amount: 2 }, stacking: "add", cap: 15 }
      ]
    },
    {
      id: "bp59", name: "鷹眼星徽", category: "relic", rarity: "epic", cost: 10, tier: 2, shoppable: false,
      shape: [[0, 0], [1, 0]], stars: [[0, -1], [1, -1], [0, 1], [1, 1]], cooldown: 2.8, staminaCost: 0,
      desc: "暴擊神射手轉職遺物：強化星位傷 +4，高幸運時觸發連環暴擊加速。",
      effects: [
        { trigger: "onBattleStart", condition: null, target: "starred", effect: "boostStarredDamage", params: { amount: 4 }, stacking: "add", cap: 1 },
        { trigger: "onBattleStart", condition: null, target: "self", effect: "applyBuff", params: { stat: "luck", stacks: 4 }, stacking: "add", cap: 1 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "custom", key: "luckyCritCascade", params: { threshold: 5, empower: 2, heat: 2 }, stacking: "add", cap: 5 }
      ]
    },
    {
      id: "bp60", name: "蛇牙毒匣", category: "relic", rarity: "epic", cost: 10, tier: 2, shoppable: false,
      shape: [[0, 0], [1, 0]], stars: [[0, -1], [1, -1], [0, 1], [1, 1]], cooldown: 3.0, staminaCost: 0,
      desc: "劇毒陷阱師轉職遺物：持續下毒，敵方劇毒達 10 層時觸發翻倍爆發。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "poison", stacks: 3 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "custom", key: "poisonDoubleOnThreshold", params: { threshold: 10, mult: 1.5 }, stacking: "add", cap: 3 }
      ]
    },
    {
      id: "bp61", name: "矮人鍛錘印", category: "relic", rarity: "epic", cost: 10, tier: 2, shoppable: false,
      shape: [[0, 0], [1, 0]], stars: [[0, -1], [1, -1], [0, 1], [1, 1]], cooldown: 0, staminaCost: 0,
      desc: "鍛造鐵匠轉職遺物：開戰星位增傷 +5 且冷卻加速 20%。",
      effects: [
        { trigger: "onBattleStart", condition: null, target: "starred", effect: "boostStarredDamage", params: { amount: 5 }, stacking: "add", cap: 1 },
        { trigger: "onBattleStart", condition: null, target: "starred", effect: "speedUpStarred", params: { pct: 0.2 }, stacking: "add", cap: 1 }
      ]
    },
    {
      id: "bp62", name: "鋼棘戰徽", category: "relic", rarity: "epic", cost: 10, tier: 2, shoppable: false,
      shape: [[0, 0], [1, 0]], stars: [[0, -1], [1, -1], [0, 1], [1, 1]], cooldown: 2.6, staminaCost: 0,
      desc: "反傷重甲戰神轉職遺物：開戰獲 24 護甲與 7 荊棘，週期反震敵方。",
      effects: [
        { trigger: "onBattleStart", condition: null, target: "self", effect: "gainBlock", params: { amount: 24 }, stacking: "add", cap: 1 },
        { trigger: "onBattleStart", condition: null, target: "self", effect: "applyBuff", params: { stat: "thorns", stacks: 7 }, stacking: "add", cap: 1 },
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "reflectThorns", params: { amount: 6 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp63", name: "玻璃蒸餾瓶", category: "relic", rarity: "epic", cost: 10, tier: 2, shoppable: false,
      shape: [[0, 0], [0, 1]], stars: [[-1, 0], [1, 0], [-1, 1], [1, 1]], cooldown: 2.6, staminaCost: 0,
      desc: "連鎖藥劑師轉職遺物：高機率雙倍觸發星位裝備並淨化負面狀態。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "starred", effect: "triggerStarredAgain", params: { chance: 0.65, maxTriggers: 1 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "cleanseDebuff", params: { stat: "any", stacks: 2 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp64", name: "黃金湯勺徽", category: "relic", rarity: "epic", cost: 10, tier: 2, shoppable: false,
      shape: [[0, 0], [1, 0]], stars: [[0, -1], [1, -1], [0, 1], [1, 1]], cooldown: 2.4, staminaCost: 0,
      desc: "暴食加速廚師轉職遺物：加速星位 22%，週期補充耐力與加速。",
      effects: [
        { trigger: "onBattleStart", condition: null, target: "starred", effect: "speedUpStarred", params: { pct: 0.22 }, stacking: "add", cap: 1 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "gainStamina", params: { amount: 1.5 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "applyBuff", params: { stat: "heat", stacks: 2 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp65", name: "緋紅契約書", category: "relic", rarity: "epic", cost: 10, tier: 2, shoppable: false,
      shape: [[0, 0], [0, 1]], stars: [[-1, 0], [1, 0], [-1, 1], [1, 1]], cooldown: 2.7, staminaCost: 0,
      desc: "吸血死神轉職遺物：開戰 +5 吸血，週期將吸血層轉化為直接吸取傷害。",
      effects: [
        { trigger: "onBattleStart", condition: null, target: "self", effect: "applyBuff", params: { stat: "vamp", stacks: 5 }, stacking: "add", cap: 1 },
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "custom", key: "vampDrainConvert", params: { amount: 4, mult: 2.5 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp66", name: "永凍冰核", category: "relic", rarity: "epic", cost: 10, tier: 2, shoppable: false,
      shape: [[0, 0], [1, 0]], stars: [[0, -1], [1, -1], [0, 1], [1, 1]], cooldown: 2.8, staminaCost: 0,
      desc: "冰霜控場術士轉職遺物：持續施加寒冷並反覆凍結敵方武器。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "cold", stacks: 4 }, stacking: "add", cap: 0 },
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "custom", key: "frostLockWeapon", params: { duration: 1.4 }, stacking: "add", cap: 0 }
      ]
    },
    {
      id: "bp67", name: "熾焰火種", category: "relic", rarity: "epic", cost: 10, tier: 2, shoppable: false,
      shape: [[0, 0], [1, 0]], stars: [[0, -1], [1, -1], [0, 1], [1, 1]], cooldown: 2.5, staminaCost: 0,
      desc: "燃燒爆炎師轉職遺物：持續施加燃燒，血量見底時鳳凰重生一次。",
      effects: [
        { trigger: "onCooldown", condition: null, target: "enemy", effect: "applyDebuff", params: { stat: "burn", stacks: 4 }, stacking: "add", cap: 0 },
        { trigger: "onHpBelowPct", condition: { hpPct: 0.2 }, target: "self", effect: "custom", key: "phoenixRevive", params: { hpPct: 0.4, heat: 6 }, stacking: "add", cap: 1 }
      ]
    },
    {
      id: "bp68", name: "星火占卜球", category: "relic", rarity: "epic", cost: 10, tier: 2, shoppable: false,
      shape: [[0, 0], [1, 0]], stars: [[0, -1], [1, -1], [0, 1], [1, 1]], cooldown: 2.6, staminaCost: 0,
      desc: "幸運星火術士轉職遺物：星位觸發疊幸運與加速，並觸發星火連暴。",
      effects: [
        { trigger: "onStarItemTrigger", condition: null, target: "self", effect: "applyBuff", params: { stat: "luck", stacks: 1 }, stacking: "add", cap: 12 },
        { trigger: "onStarItemTrigger", condition: null, target: "self", effect: "applyBuff", params: { stat: "heat", stacks: 1 }, stacking: "add", cap: 12 },
        { trigger: "onCooldown", condition: null, target: "self", effect: "custom", key: "luckyCritCascade", params: { threshold: 5, empower: 2, heat: 3 }, stacking: "add", cap: 6 }
      ]
    }
  ]
});

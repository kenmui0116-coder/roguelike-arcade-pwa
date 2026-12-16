window.RL_REGISTER("survivor", "part_c", {
  schemaVersion: 1,
  evolutions: [
    {
      id: "evo01",
      name: "終極：超新星軌道砲",
      desc: "脈衝直線雷射與超頻電容共鳴，釋放貫穿光束並同步觸發電磁新星。",
      weaponId: "w01",
      passiveId: "p01",
      pattern: "beam",
      color: "#39ff14",
      baseCooldown: 0.52,
      baseDamage: 92,
      range: 660,
      radius: 22,
      pierce: 25,
      customEffect: {
        trigger: "onFire",
        condition: "always",
        target: "area",
        effect: "custom",
        key: "empStunNova",
        params: {
          damage: 48,
          radius: 118
        }
      }
    },
    {
      id: "evo02",
      name: "終極：猩紅事件視界",
      desc: "環繞電漿力場與獵殺暴擊融合，化為高速切割的重力奇點環。",
      weaponId: "w02",
      passiveId: "p02",
      pattern: "orbit",
      color: "#ff007f",
      baseCooldown: 0.2,
      baseDamage: 62,
      speed: 4.1,
      radius: 24,
      orbitRadius: 94,
      pierce: 50,
      onHitEffect: {
        trigger: "onHit",
        condition: "always",
        target: "enemy",
        effect: "applyVuln",
        params: {
          pct: 0.35,
          duration: 3.0
        },
        stacking: "max",
        cap: 1
      },
      customEffect: {
        trigger: "onFire",
        condition: "always",
        target: "area",
        effect: "custom",
        key: "blackHolePull",
        params: {
          radius: 135,
          pullForce: 155,
          dps: 38,
          duration: 2.4
        }
      }
    },
    {
      id: "evo03",
      name: "終極：天罰雷網矩陣",
      desc: "連鎖弧光閃電融合奈米再生，無限彈跳雷電並展開時空遲滯區。",
      weaponId: "w03",
      passiveId: "p03",
      pattern: "chain",
      color: "#fff04d",
      baseCooldown: 0.78,
      baseDamage: 84,
      range: 360,
      chainCount: 9,
      onHitEffect: {
        trigger: "onHit",
        condition: "always",
        target: "enemy",
        effect: "applyShock",
        params: {
          pct: 0.38,
          duration: 3.5
        },
        stacking: "max",
        cap: 1
      },
      customEffect: {
        trigger: "onFire",
        condition: "always",
        target: "area",
        effect: "custom",
        key: "timeDilationField",
        params: {
          radius: 145,
          slowPct: 0.5,
          duration: 2.6
        }
      }
    },
    {
      id: "evo04",
      name: "終極：煉獄破滅風暴",
      desc: "霓虹散射霰彈與空間透鏡融合，扇形爆裂彈幕附帶高壓破片分裂。",
      weaponId: "w04",
      passiveId: "p04",
      pattern: "spread",
      color: "#ff4500",
      baseCooldown: 0.66,
      baseDamage: 66,
      speed: 580,
      radius: 10,
      pierce: 4,
      range: 480,
      onHitEffect: {
        trigger: "onHit",
        condition: "always",
        target: "enemy",
        effect: "split",
        params: {
          count: 4,
          dmgRatio: 0.65
        },
        stacking: "none",
        cap: 1
      }
    },
    {
      id: "evo05",
      name: "終極：天啟蜂群飛彈",
      desc: "追蹤微導彈群融合彈幕分裂，發射高燃燒彈頭並召喚分身協擊。",
      weaponId: "w05",
      passiveId: "p05",
      pattern: "homing",
      color: "#00ff88",
      baseCooldown: 0.72,
      baseDamage: 74,
      speed: 440,
      radius: 10,
      pierce: 1,
      range: 640,
      onHitEffect: {
        trigger: "onHit",
        condition: "always",
        target: "enemy",
        effect: "applyBurn",
        params: {
          dps: 48,
          duration: 4.5
        },
        stacking: "max",
        cap: 1
      },
      customEffect: {
        trigger: "onFire",
        condition: "always",
        target: "self",
        effect: "custom",
        key: "mirrorClone",
        params: {
          damage: 34,
          duration: 3.5
        }
      }
    },
    {
      id: "evo06",
      name: "終極：次元斷罪月輪",
      desc: "迴旋等離子刃與磁力渦輪融合，雙倍尺寸月輪穿透全圖並吸取生命。",
      weaponId: "w06",
      passiveId: "p06",
      pattern: "boomerang",
      color: "#00ffe5",
      baseCooldown: 0.76,
      baseDamage: 86,
      speed: 560,
      radius: 22,
      pierce: 40,
      range: 560,
      onHitEffect: {
        trigger: "onHit",
        condition: "always",
        target: "self",
        effect: "lifesteal",
        params: {
          pct: 0.025,
          flat: 2
        },
        stacking: "none",
        cap: 1
      }
    },
    {
      id: "evo07",
      name: "終極：女武神母艦陣列",
      desc: "蜂巢自律無人機與量子經驗矩陣融合，高頻火力僚機並觸發軌道掃射。",
      weaponId: "w07",
      passiveId: "p07",
      pattern: "drone",
      color: "#ffd000",
      baseCooldown: 1.15,
      baseDamage: 68,
      speed: 2.2,
      radius: 15,
      orbitRadius: 76,
      pierce: 50,
      customEffect: {
        trigger: "onFire",
        condition: "always",
        target: "arena",
        effect: "custom",
        key: "orbitalLaserSweep",
        params: {
          damage: 95,
          width: 64,
          duration: 1.4
        }
      }
    },
    {
      id: "evo08",
      name: "終極：暗物質引力雷",
      desc: "磁暴感應地雷與反應裝甲融合，引爆同時生成微型黑洞拉扯敵軍。",
      weaponId: "w08",
      passiveId: "p08",
      pattern: "mine",
      color: "#ff00cc",
      baseCooldown: 1.02,
      baseDamage: 118,
      radius: 56,
      pierce: 0,
      customEffect: {
        trigger: "onFire",
        condition: "always",
        target: "area",
        effect: "custom",
        key: "blackHolePull",
        params: {
          radius: 150,
          pullForce: 190,
          dps: 46,
          duration: 3.0
        }
      }
    },
    {
      id: "evo09",
      name: "終極：裁決太陽神光砲",
      desc: "高能聚束光矛融合高壓線圈，超寬毀滅光柱蒸發沿途所有裝甲。",
      weaponId: "w09",
      passiveId: "p09",
      pattern: "beam",
      color: "#38f0ff",
      baseCooldown: 0.85,
      baseDamage: 128,
      range: 720,
      radius: 30,
      pierce: 50,
      onHitEffect: {
        trigger: "onHit",
        condition: "always",
        target: "enemy",
        effect: "applyVuln",
        params: {
          pct: 0.45,
          duration: 4.0
        },
        stacking: "max",
        cap: 1
      }
    },
    {
      id: "evo10",
      name: "終極：零點震盪奇點",
      desc: "震盪脈衝新星與相位加速融合，大範圍雙重震波附帶強控電磁脈衝。",
      weaponId: "w10",
      passiveId: "p10",
      pattern: "nova",
      color: "#d066ff",
      baseCooldown: 1.08,
      baseDamage: 96,
      range: 215,
      radius: 215,
      pierce: 50,
      customEffect: {
        trigger: "onFire",
        condition: "always",
        target: "area",
        effect: "custom",
        key: "empStunNova",
        params: {
          damage: 64,
          radius: 180
        }
      }
    },
    {
      id: "evo11",
      name: "終極：萬花筒量子稜鏡",
      desc: "分裂稜鏡射線與火控雷達融合，每擊分裂出六道高暴擊量子破片。",
      weaponId: "w11",
      passiveId: "p11",
      pattern: "projectile",
      color: "#76ff03",
      baseCooldown: 0.56,
      baseDamage: 72,
      speed: 620,
      radius: 11,
      pierce: 4,
      range: 620,
      onHitEffect: {
        trigger: "onHit",
        condition: "always",
        target: "enemy",
        effect: "split",
        params: {
          count: 6,
          dmgRatio: 0.65
        },
        stacking: "none",
        cap: 1
      }
    },
    {
      id: "evo12",
      name: "終極：恆星熔爐風暴",
      desc: "炙熱熱熔火彈與廣域力場融合，傾瀉焦土火海並生成能量護盾。",
      weaponId: "w12",
      passiveId: "p12",
      pattern: "spread",
      color: "#ff8800",
      baseCooldown: 0.74,
      baseDamage: 76,
      speed: 520,
      radius: 12,
      pierce: 3,
      range: 480,
      onHitEffect: {
        trigger: "onHit",
        condition: "always",
        target: "enemy",
        effect: "applyBurn",
        params: {
          dps: 68,
          duration: 5.0
        },
        stacking: "max",
        cap: 1
      }
    }
  ],
  bosses: [
    {
      id: "b01",
      name: "深淵監視者 MK-I",
      title: "第五分鐘・軌道偵察巨眼",
      hp: 1650,
      speed: 78,
      radius: 34,
      damage: 24,
      xpValue: 180,
      metaReward: 15,
      color: "#ff0055",
      phases: [
        { hpPct: 1.0, fireInterval: 2.3, bulletCount: 8, bulletSpeed: 195 },
        { hpPct: 0.5, fireInterval: 1.45, bulletCount: 14, bulletSpeed: 240 }
      ]
    },
    {
      id: "b02",
      name: "猩紅電鋸屠夫 MK-II",
      title: "第十分鐘・重裝狂戰機神",
      hp: 2400,
      speed: 92,
      radius: 38,
      damage: 30,
      xpValue: 260,
      metaReward: 22,
      color: "#ff3300",
      phases: [
        { hpPct: 1.0, fireInterval: 2.1, bulletCount: 10, bulletSpeed: 210 },
        { hpPct: 0.5, fireInterval: 1.35, bulletCount: 16, bulletSpeed: 255 }
      ]
    },
    {
      id: "b03",
      name: "電磁母體・海德拉",
      title: "第十五分鐘・雷暴核心體",
      hp: 3300,
      speed: 82,
      radius: 40,
      damage: 34,
      xpValue: 340,
      metaReward: 28,
      color: "#ffe600",
      phases: [
        { hpPct: 1.0, fireInterval: 1.9, bulletCount: 12, bulletSpeed: 220 },
        { hpPct: 0.5, fireInterval: 1.25, bulletCount: 18, bulletSpeed: 265 }
      ]
    },
    {
      id: "b04",
      name: "虛空織網者・克洛諾斯",
      title: "第二十分鐘・時空異常體",
      hp: 4400,
      speed: 86,
      radius: 42,
      damage: 38,
      xpValue: 440,
      metaReward: 35,
      color: "#b84dff",
      phases: [
        { hpPct: 1.0, fireInterval: 1.8, bulletCount: 14, bulletSpeed: 230 },
        { hpPct: 0.5, fireInterval: 1.2, bulletCount: 20, bulletSpeed: 275 }
      ]
    },
    {
      id: "b05",
      name: "蒼白審判者・熾天使",
      title: "第二十五分鐘・軌道殲滅兵器",
      hp: 5800,
      speed: 90,
      radius: 44,
      damage: 44,
      xpValue: 560,
      metaReward: 42,
      color: "#00f3ff",
      phases: [
        { hpPct: 1.0, fireInterval: 1.7, bulletCount: 16, bulletSpeed: 245 },
        { hpPct: 0.5, fireInterval: 1.1, bulletCount: 22, bulletSpeed: 290 }
      ]
    },
    {
      id: "b06",
      name: "終焉核心・歐米茄零號",
      title: "第三十分鐘・無盡深淵霸主",
      hp: 7600,
      speed: 96,
      radius: 48,
      damage: 52,
      xpValue: 720,
      metaReward: 55,
      color: "#39ff14",
      phases: [
        { hpPct: 1.0, fireInterval: 1.55, bulletCount: 18, bulletSpeed: 260 },
        { hpPct: 0.5, fireInterval: 1.0, bulletCount: 24, bulletSpeed: 310 }
      ]
    }
  ],
  shrines: [
    {
      id: "sh01",
      name: "超載血契祭壇",
      desc: "敵人移速 +20%，我方暴擊率 +18%、暴擊傷害 +45%",
      effects: [
        { trigger: "onShrinePick", condition: "always", target: "arena", effect: "curseTradeoff", params: { enemySpeedPct: 0.2, playerStat: "critRate", playerPct: 0.18 }, stacking: "add", cap: 3 },
        { trigger: "onShrinePick", condition: "always", target: "self", effect: "buffStat", params: { stat: "critDmg", flat: 0.45 }, stacking: "add", cap: 3 }
      ]
    },
    {
      id: "sh02",
      name: "鋼鐵代價祭壇",
      desc: "敵人血量 +25%，我方攻擊力 +30%、護甲 +6",
      effects: [
        { trigger: "onShrinePick", condition: "always", target: "arena", effect: "curseTradeoff", params: { enemyHpPct: 0.25, playerStat: "atk", playerPct: 0.3 }, stacking: "add", cap: 3 },
        { trigger: "onShrinePick", condition: "always", target: "self", effect: "buffStat", params: { stat: "armor", flat: 6 }, stacking: "add", cap: 3 }
      ]
    },
    {
      id: "sh03",
      name: "重力虹吸祭壇",
      desc: "敵人傷害 +20%，我方拾取範圍 +120、經驗倍率 +35%",
      effects: [
        { trigger: "onShrinePick", condition: "always", target: "arena", effect: "curseTradeoff", params: { enemyDmgPct: 0.2, playerStat: "xpGain", playerPct: 0.35 }, stacking: "add", cap: 3 },
        { trigger: "onShrinePick", condition: "always", target: "self", effect: "xpMagnet", params: { rangeBonus: 120 }, stacking: "add", cap: 3 }
      ]
    },
    {
      id: "sh04",
      name: "狂暴頻率祭壇",
      desc: "敵人移速 +25%，我方攻速 +32%、冷卻縮減 +10%",
      effects: [
        { trigger: "onShrinePick", condition: "always", target: "arena", effect: "curseTradeoff", params: { enemySpeedPct: 0.25, playerStat: "atkSpeed", playerPct: 0.32 }, stacking: "add", cap: 3 },
        { trigger: "onShrinePick", condition: "always", target: "self", effect: "buffStat", params: { stat: "cdr", flat: 0.1 }, stacking: "add", cap: 3 }
      ]
    },
    {
      id: "sh05",
      name: "巨型空間祭壇",
      desc: "敵人血量 +30%，我方武器範圍 +38%、投射物 +1",
      effects: [
        { trigger: "onShrinePick", condition: "always", target: "arena", effect: "curseTradeoff", params: { enemyHpPct: 0.3, playerStat: "area", playerPct: 0.38 }, stacking: "add", cap: 3 },
        { trigger: "onShrinePick", condition: "always", target: "self", effect: "buffStat", params: { stat: "projectileCount", flat: 1 }, stacking: "add", cap: 3 }
      ]
    },
    {
      id: "sh06",
      name: "玻璃大砲祭壇",
      desc: "敵人傷害 +35%，我方攻擊力 +48%、暴擊率 +12%",
      effects: [
        { trigger: "onShrinePick", condition: "always", target: "arena", effect: "curseTradeoff", params: { enemyDmgPct: 0.35, playerStat: "atk", playerPct: 0.48 }, stacking: "add", cap: 3 },
        { trigger: "onShrinePick", condition: "always", target: "self", effect: "buffStat", params: { stat: "critRate", flat: 0.12 }, stacking: "add", cap: 3 }
      ]
    },
    {
      id: "sh07",
      name: "極速幽靈祭壇",
      desc: "敵人移速 +18%、傷害 +15%，我方移速 +28%、再生 +3.0",
      effects: [
        { trigger: "onShrinePick", condition: "always", target: "arena", effect: "curseTradeoff", params: { enemySpeedPct: 0.18, enemyDmgPct: 0.15, playerStat: "moveSpeed", playerPct: 0.28 }, stacking: "add", cap: 3 },
        { trigger: "onShrinePick", condition: "always", target: "self", effect: "buffStat", params: { stat: "regen", flat: 3.0 }, stacking: "add", cap: 3 }
      ]
    },
    {
      id: "sh08",
      name: "泰坦核心祭壇",
      desc: "敵人血量 +35%，我方生命上限 +45%、護甲 +8",
      effects: [
        { trigger: "onShrinePick", condition: "always", target: "arena", effect: "curseTradeoff", params: { enemyHpPct: 0.35, playerStat: "maxHp", playerPct: 0.45 }, stacking: "add", cap: 3 },
        { trigger: "onShrinePick", condition: "always", target: "self", effect: "buffStat", params: { stat: "armor", flat: 8 }, stacking: "add", cap: 3 }
      ]
    },
    {
      id: "sh09",
      name: "零度超頻祭壇",
      desc: "敵人傷害 +22%，我方冷卻縮減 +15%、武器範圍 +22%",
      effects: [
        { trigger: "onShrinePick", condition: "always", target: "arena", effect: "curseTradeoff", params: { enemyDmgPct: 0.22, playerStat: "area", playerPct: 0.22 }, stacking: "add", cap: 3 },
        { trigger: "onShrinePick", condition: "always", target: "self", effect: "buffStat", params: { stat: "cdr", flat: 0.15 }, stacking: "add", cap: 3 }
      ]
    },
    {
      id: "sh10",
      name: "智械貪婪祭壇",
      desc: "敵人血量 +22%、移速 +15%，我方經驗倍率 +55%、拾取 +150",
      effects: [
        { trigger: "onShrinePick", condition: "always", target: "arena", effect: "curseTradeoff", params: { enemyHpPct: 0.22, enemySpeedPct: 0.15, playerStat: "xpGain", playerPct: 0.55 }, stacking: "add", cap: 3 },
        { trigger: "onShrinePick", condition: "always", target: "self", effect: "xpMagnet", params: { rangeBonus: 150 }, stacking: "add", cap: 3 }
      ]
    },
    {
      id: "sh11",
      name: "雙重彈幕祭壇",
      desc: "敵人血量 +40%，我方攻速 +20%、投射物 +2",
      effects: [
        { trigger: "onShrinePick", condition: "always", target: "arena", effect: "curseTradeoff", params: { enemyHpPct: 0.4, playerStat: "atkSpeed", playerPct: 0.2 }, stacking: "add", cap: 3 },
        { trigger: "onShrinePick", condition: "always", target: "self", effect: "buffStat", params: { stat: "projectileCount", flat: 2 }, stacking: "add", cap: 3 }
      ]
    },
    {
      id: "sh12",
      name: "終焉覺醒祭壇",
      desc: "敵人全屬性 +20%，我方攻擊力 +35%、暴傷 +60%、再生 +2.5",
      effects: [
        { trigger: "onShrinePick", condition: "always", target: "arena", effect: "curseTradeoff", params: { enemyHpPct: 0.2, enemySpeedPct: 0.2, enemyDmgPct: 0.2, playerStat: "atk", playerPct: 0.35 }, stacking: "add", cap: 3 },
        { trigger: "onShrinePick", condition: "always", target: "self", effect: "buffStat", params: { stat: "critDmg", flat: 0.6 }, stacking: "add", cap: 3 },
        { trigger: "onShrinePick", condition: "always", target: "self", effect: "buffStat", params: { stat: "regen", flat: 2.5 }, stacking: "add", cap: 3 }
      ]
    }
  ],
  metaTalents: [
    { id: "mt01", name: "奈米裝甲鍍層", desc: "每級永久增加 15 點最大生命值。", maxLevel: 5, stat: "maxHp", flatPerLv: 15 },
    { id: "mt02", name: "超導武器校準", desc: "每級永久提升 6% 全武器攻擊力。", maxLevel: 5, stat: "atk", pctPerLv: 0.06 },
    { id: "mt03", name: "量子冷卻迴路", desc: "每級永久增加 3% 技能冷卻縮減。", maxLevel: 5, stat: "cdr", flatPerLv: 0.03 },
    { id: "mt04", name: "推進器超頻", desc: "每級永久提升 5% 機體移動速度。", maxLevel: 5, stat: "moveSpeed", pctPerLv: 0.05 },
    { id: "mt05", name: "重力拾取力場", desc: "每級永久擴大 25 像素經驗磁吸半徑。", maxLevel: 5, stat: "pickupRange", flatPerLv: 25 },
    { id: "mt06", name: "神經經驗加速", desc: "每級永久提升 8% 經驗獲取效率。", maxLevel: 5, stat: "xpGain", pctPerLv: 0.08 },
    { id: "mt07", name: "複合護盾裝甲", desc: "每級永久增加 2 點固定護甲減傷。", maxLevel: 5, stat: "armor", flatPerLv: 2 },
    { id: "mt08", name: "緊急備份核心", desc: "每局陣亡時自動重啟一次並恢復 50% 生命。", maxLevel: 1, stat: "reviveCharge", flatPerLv: 1 }
  ]
});

window.RL_REGISTER("survivor", "part_b", {
  schemaVersion: 1,
  weapons: [
    {
      id: "w09",
      name: "高能聚束光矛",
      desc: "瞬間發射貫穿整條射線的高壓雷射光矛，令目標陷入破甲易傷。",
      pattern: "beam",
      color: "#00d9ff",
      baseCooldown: 1.35,
      baseDamage: 42,
      range: 560,
      radius: 16,
      pierce: 30,
      levels: [
        { level: 1, dmgMult: 1.0, count: 1, cdMult: 1.0, areaMult: 1.0 },
        { level: 2, dmgMult: 1.26, count: 1, cdMult: 0.93, areaMult: 1.1 },
        { level: 3, dmgMult: 1.55, count: 1, cdMult: 0.86, areaMult: 1.2 },
        { level: 4, dmgMult: 1.9, count: 1, cdMult: 0.8, areaMult: 1.32 },
        { level: 5, dmgMult: 2.35, count: 1, cdMult: 0.72, areaMult: 1.45 }
      ],
      onHitEffect: {
        trigger: "onHit",
        condition: "always",
        target: "enemy",
        effect: "applyVuln",
        params: {
          pct: 0.28,
          duration: 3.2
        },
        stacking: "max",
        cap: 1
      }
    },
    {
      id: "w10",
      name: "震盪脈衝新星",
      desc: "週期性釋放環狀能量衝擊波，無死角清退周身蜂擁而至的敵群。",
      pattern: "nova",
      color: "#b84dff",
      baseCooldown: 1.6,
      baseDamage: 34,
      range: 138,
      radius: 138,
      pierce: 50,
      levels: [
        { level: 1, dmgMult: 1.0, count: 1, cdMult: 1.0, areaMult: 1.0 },
        { level: 2, dmgMult: 1.25, count: 1, cdMult: 0.93, areaMult: 1.12 },
        { level: 3, dmgMult: 1.54, count: 1, cdMult: 0.86, areaMult: 1.24 },
        { level: 4, dmgMult: 1.88, count: 1, cdMult: 0.79, areaMult: 1.36 },
        { level: 5, dmgMult: 2.3, count: 1, cdMult: 0.72, areaMult: 1.5 }
      ],
      onHitEffect: {
        trigger: "onHit",
        condition: "always",
        target: "enemy",
        effect: "applySlow",
        params: {
          pct: 0.3,
          duration: 1.8
        },
        stacking: "max",
        cap: 1
      }
    },
    {
      id: "w11",
      name: "分裂稜鏡射線",
      desc: "高速能量結晶彈，命中目標時自動裂解為多枚次級霓虹破片。",
      pattern: "projectile",
      color: "#39ff14",
      baseCooldown: 0.88,
      baseDamage: 25,
      speed: 520,
      radius: 8,
      pierce: 1,
      range: 500,
      levels: [
        { level: 1, dmgMult: 1.0, count: 1, cdMult: 1.0, pierceBonus: 0, areaMult: 1.0 },
        { level: 2, dmgMult: 1.24, count: 1, cdMult: 0.94, pierceBonus: 1, areaMult: 1.05 },
        { level: 3, dmgMult: 1.5, count: 2, cdMult: 0.88, pierceBonus: 1, areaMult: 1.1 },
        { level: 4, dmgMult: 1.82, count: 2, cdMult: 0.82, pierceBonus: 2, areaMult: 1.16 },
        { level: 5, dmgMult: 2.2, count: 3, cdMult: 0.76, pierceBonus: 2, areaMult: 1.22 }
      ],
      onHitEffect: {
        trigger: "onHit",
        condition: "always",
        target: "enemy",
        effect: "split",
        params: {
          count: 3,
          dmgRatio: 0.55
        },
        stacking: "none",
        cap: 1
      }
    },
    {
      id: "w12",
      name: "炙熱熱熔火彈",
      desc: "寬幅噴射高溫電漿火焰彈幕，對扇形範圍敵軍施加持續燃燒。",
      pattern: "spread",
      color: "#ff6600",
      baseCooldown: 1.05,
      baseDamage: 21,
      speed: 450,
      radius: 8,
      pierce: 1,
      range: 380,
      levels: [
        { level: 1, dmgMult: 1.0, count: 1, cdMult: 1.0, pierceBonus: 0, areaMult: 1.0 },
        { level: 2, dmgMult: 1.24, count: 2, cdMult: 0.94, pierceBonus: 1, areaMult: 1.08 },
        { level: 3, dmgMult: 1.5, count: 2, cdMult: 0.88, pierceBonus: 1, areaMult: 1.16 },
        { level: 4, dmgMult: 1.8, count: 3, cdMult: 0.82, pierceBonus: 2, areaMult: 1.24 },
        { level: 5, dmgMult: 2.18, count: 4, cdMult: 0.76, pierceBonus: 2, areaMult: 1.32 }
      ],
      onHitEffect: {
        trigger: "onHit",
        condition: "always",
        target: "enemy",
        effect: "applyBurn",
        params: {
          dps: 22,
          duration: 3.6
        },
        stacking: "max",
        cap: 1
      }
    },
    {
      id: "w13",
      name: "虹吸噬能飛鏢",
      desc: "雙程貫穿的品紅能量鏢，每次切割敵體皆可為機體汲取生命修復。",
      pattern: "boomerang",
      color: "#ff2a85",
      baseCooldown: 1.26,
      baseDamage: 24,
      speed: 490,
      radius: 12,
      pierce: 25,
      range: 440,
      levels: [
        { level: 1, dmgMult: 1.0, count: 1, cdMult: 1.0, areaMult: 1.0 },
        { level: 2, dmgMult: 1.25, count: 1, cdMult: 0.93, areaMult: 1.08 },
        { level: 3, dmgMult: 1.5, count: 2, cdMult: 0.87, areaMult: 1.16 },
        { level: 4, dmgMult: 1.82, count: 2, cdMult: 0.81, areaMult: 1.24 },
        { level: 5, dmgMult: 2.2, count: 3, cdMult: 0.75, areaMult: 1.32 }
      ],
      onHitEffect: {
        trigger: "onHit",
        condition: "always",
        target: "self",
        effect: "lifesteal",
        params: {
          pct: 0.015,
          flat: 1
        },
        stacking: "none",
        cap: 1
      }
    },
    {
      id: "w14",
      name: "雷霆網格線圈",
      desc: "高壓脈衝線圈釋放多段跳躍電網，瞬間麻痺並增幅敵軍承受傷害。",
      pattern: "chain",
      color: "#00ffff",
      baseCooldown: 1.24,
      baseDamage: 32,
      range: 290,
      chainCount: 4,
      levels: [
        { level: 1, dmgMult: 1.0, count: 1, chainBonus: 0, cdMult: 1.0, areaMult: 1.0 },
        { level: 2, dmgMult: 1.24, count: 1, chainBonus: 1, cdMult: 0.93, areaMult: 1.08 },
        { level: 3, dmgMult: 1.5, count: 2, chainBonus: 2, cdMult: 0.87, areaMult: 1.16 },
        { level: 4, dmgMult: 1.82, count: 2, chainBonus: 3, cdMult: 0.81, areaMult: 1.24 },
        { level: 5, dmgMult: 2.2, count: 3, chainBonus: 4, cdMult: 0.74, areaMult: 1.32 }
      ],
      onHitEffect: {
        trigger: "onHit",
        condition: "always",
        target: "enemy",
        effect: "applyShock",
        params: {
          pct: 0.28,
          duration: 3.0
        },
        stacking: "max",
        cap: 1
      }
    },
    {
      id: "w15",
      name: "獵殺蜂刺導彈",
      desc: "高機動精準鎖定導彈，命中後擊穿敵人護甲令其承受高額易傷。",
      pattern: "homing",
      color: "#ffe600",
      baseCooldown: 0.98,
      baseDamage: 27,
      speed: 390,
      radius: 6,
      pierce: 0,
      range: 580,
      levels: [
        { level: 1, dmgMult: 1.0, count: 1, cdMult: 1.0, areaMult: 1.0 },
        { level: 2, dmgMult: 1.24, count: 2, cdMult: 0.94, areaMult: 1.05 },
        { level: 3, dmgMult: 1.52, count: 2, cdMult: 0.88, areaMult: 1.1 },
        { level: 4, dmgMult: 1.84, count: 3, cdMult: 0.82, areaMult: 1.16 },
        { level: 5, dmgMult: 2.24, count: 4, cdMult: 0.76, areaMult: 1.22 }
      ],
      onHitEffect: {
        trigger: "onHit",
        condition: "always",
        target: "enemy",
        effect: "applyVuln",
        params: {
          pct: 0.24,
          duration: 3.4
        },
        stacking: "max",
        cap: 1
      }
    },
    {
      id: "w16",
      name: "守護重裝軌道砲",
      desc: "重型護衛衛星繞行機體外環，以高動量撞擊並強力擊退靠近的敵軍。",
      pattern: "orbit",
      color: "#ff3b30",
      baseCooldown: 0.28,
      baseDamage: 21,
      speed: 2.8,
      radius: 18,
      orbitRadius: 96,
      pierce: 50,
      levels: [
        { level: 1, dmgMult: 1.0, count: 2, cdMult: 1.0, areaMult: 1.0 },
        { level: 2, dmgMult: 1.26, count: 2, cdMult: 0.95, areaMult: 1.1 },
        { level: 3, dmgMult: 1.54, count: 3, cdMult: 0.9, areaMult: 1.2 },
        { level: 4, dmgMult: 1.88, count: 3, cdMult: 0.85, areaMult: 1.3 },
        { level: 5, dmgMult: 2.3, count: 4, cdMult: 0.8, areaMult: 1.4 }
      ],
      onHitEffect: {
        trigger: "onHit",
        condition: "always",
        target: "enemy",
        effect: "knockback",
        params: {
          force: 150
        },
        stacking: "none",
        cap: 1
      }
    }
  ],
  passives: [
    {
      id: "p01",
      name: "超頻電容核心",
      desc: "提升攻擊速度與技能冷卻縮減。",
      maxLevel: 5,
      perLevel: [
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "atkSpeed", pct: 0.08 }, stacking: "mul", cap: 5 },
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "cdr", flat: 0.05 }, stacking: "add", cap: 5 }
      ]
    },
    {
      id: "p02",
      name: "獵殺暴擊晶片",
      desc: "大幅強化暴擊率與暴擊倍率。",
      maxLevel: 5,
      perLevel: [
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "critRate", flat: 0.06 }, stacking: "add", cap: 5 },
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "critDmg", flat: 0.18 }, stacking: "add", cap: 5 }
      ]
    },
    {
      id: "p03",
      name: "奈米再生護板",
      desc: "提高生命上限並持續提供每秒修復。",
      maxLevel: 5,
      perLevel: [
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "maxHp", flat: 24 }, stacking: "add", cap: 5 },
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "regen", flat: 0.9 }, stacking: "add", cap: 5 }
      ]
    },
    {
      id: "p04",
      name: "空間擴張透鏡",
      desc: "放大所有武器攻擊範圍並增加拾取半徑。",
      maxLevel: 5,
      perLevel: [
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "area", pct: 0.12 }, stacking: "mul", cap: 5 },
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "pickupRange", flat: 18 }, stacking: "add", cap: 5 }
      ]
    },
    {
      id: "p05",
      name: "彈幕分裂模組",
      desc: "增加額外投射物數量並微幅強化基礎攻擊。",
      maxLevel: 3,
      perLevel: [
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "projectileCount", flat: 1 }, stacking: "add", cap: 3 },
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "atk", pct: 0.05 }, stacking: "mul", cap: 3 }
      ]
    },
    {
      id: "p06",
      name: "磁力渦輪引擎",
      desc: "顯著提高機體移速與經驗晶石磁吸範圍。",
      maxLevel: 5,
      perLevel: [
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "moveSpeed", pct: 0.08 }, stacking: "mul", cap: 5 },
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "pickupRange", flat: 30 }, stacking: "add", cap: 5 }
      ]
    },
    {
      id: "p07",
      name: "量子經驗矩陣",
      desc: "加速經驗獲取效率並降低冷卻時間。",
      maxLevel: 5,
      perLevel: [
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "xpGain", pct: 0.14 }, stacking: "mul", cap: 5 },
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "cdr", flat: 0.03 }, stacking: "add", cap: 5 }
      ]
    },
    {
      id: "p08",
      name: "複合反應裝甲",
      desc: "提供高額護甲減傷與百分比血量加成。",
      maxLevel: 5,
      perLevel: [
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "armor", flat: 3 }, stacking: "add", cap: 5 },
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "maxHp", pct: 0.08 }, stacking: "mul", cap: 5 }
      ]
    },
    {
      id: "p09",
      name: "高壓增幅線圈",
      desc: "全面拉高全武器攻擊力與暴擊傷害。",
      maxLevel: 5,
      perLevel: [
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "atk", pct: 0.12 }, stacking: "mul", cap: 5 },
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "critDmg", flat: 0.12 }, stacking: "add", cap: 5 }
      ]
    },
    {
      id: "p10",
      name: "相位加速核心",
      desc: "同步提升射擊頻率與閃避移動速度。",
      maxLevel: 5,
      perLevel: [
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "atkSpeed", pct: 0.1 }, stacking: "mul", cap: 5 },
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "moveSpeed", pct: 0.05 }, stacking: "mul", cap: 5 }
      ]
    },
    {
      id: "p11",
      name: "精準火控雷達",
      desc: "校正鎖定演算法，強化暴擊率與攻擊倍率。",
      maxLevel: 5,
      perLevel: [
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "critRate", flat: 0.07 }, stacking: "add", cap: 5 },
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "atk", pct: 0.06 }, stacking: "mul", cap: 5 }
      ]
    },
    {
      id: "p12",
      name: "廣域力場增幅",
      desc: "擴大範圍武器半徑並強化外層防禦裝甲。",
      maxLevel: 5,
      perLevel: [
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "area", pct: 0.14 }, stacking: "mul", cap: 5 },
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "armor", flat: 2 }, stacking: "add", cap: 5 }
      ]
    },
    {
      id: "p13",
      name: "零度散熱導管",
      desc: "維持機體低溫運行，提供高額冷卻縮減與回血。",
      maxLevel: 5,
      perLevel: [
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "cdr", flat: 0.06 }, stacking: "add", cap: 5 },
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "regen", flat: 0.7 }, stacking: "add", cap: 5 }
      ]
    },
    {
      id: "p14",
      name: "終端超導電池",
      desc: "同時強化火力輸出與經驗轉化效率。",
      maxLevel: 5,
      perLevel: [
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "atk", pct: 0.09 }, stacking: "mul", cap: 5 },
        { trigger: "onTick", condition: "always", target: "self", effect: "buffStat", params: { stat: "xpGain", pct: 0.1 }, stacking: "mul", cap: 5 }
      ]
    }
  ]
});

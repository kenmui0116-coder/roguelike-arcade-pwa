window.RL_REGISTER("survivor", "part_a", {
  schemaVersion: 1,
  mechs: [
    {
      id: "m01",
      name: "先鋒衛士 V-01",
      title: "均衡突擊型機體",
      desc: "配備高穩定度脈衝核心與軌道淨化支援，攻守均衡，適合所有戰局。",
      color: "#00f3ff",
      startWeapon: "w01",
      baseStats: {
        maxHp: 140,
        atk: 1.0,
        atkSpeed: 1.0,
        critRate: 0.08,
        critDmg: 1.75,
        moveSpeed: 185,
        area: 1.0,
        projectileCount: 0,
        cdr: 0.0,
        armor: 2,
        pickupRange: 95,
        xpGain: 1.0,
        regen: 0.8
      },
      passiveEffect: {
        trigger: "onTick",
        condition: "always",
        target: "self",
        effect: "buffStat",
        params: {
          stat: "atk",
          pct: 0.1
        },
        stacking: "mul",
        cap: 1
      },
      ultimate: {
        name: "軌道淨化光束",
        desc: "召喚旋轉軌道雷射橫掃全場，對路徑敵軍造成持續穿透傷害。",
        cooldown: 18,
        trigger: "onUltimate",
        target: "arena",
        effect: "custom",
        key: "orbitalLaserSweep",
        params: {
          damage: 160,
          width: 85,
          duration: 2.2
        }
      }
    },
    {
      id: "m02",
      name: "幻影雙刃 S-02",
      title: "高速暴擊刺客機",
      desc: "犧牲部分裝甲換取極致機動與暴擊輸出，可投影全息分身協同點射。",
      color: "#ff2a85",
      startWeapon: "w04",
      baseStats: {
        maxHp: 112,
        atk: 1.08,
        atkSpeed: 1.12,
        critRate: 0.16,
        critDmg: 2.05,
        moveSpeed: 215,
        area: 0.95,
        projectileCount: 0,
        cdr: 0.05,
        armor: 1,
        pickupRange: 105,
        xpGain: 1.0,
        regen: 0.5
      },
      passiveEffect: {
        trigger: "onTick",
        condition: "always",
        target: "self",
        effect: "buffStat",
        params: {
          stat: "critRate",
          pct: 0.15
        },
        stacking: "mul",
        cap: 1
      },
      ultimate: {
        name: "全息幻影分身",
        desc: "在身旁部署自律霓虹分身，高速鎖定並狙擊射程內的敵方目標。",
        cooldown: 16,
        trigger: "onUltimate",
        target: "self",
        effect: "custom",
        key: "mirrorClone",
        params: {
          damage: 36,
          duration: 7.5
        }
      }
    },
    {
      id: "m03",
      name: "蜂群母艦 D-03",
      title: "無人機協同指揮機",
      desc: "內建多通道投射陣列與電磁脈衝核，擅長以自律蜂群與範圍控場壓制屍潮。",
      color: "#ffe600",
      startWeapon: "w07",
      baseStats: {
        maxHp: 132,
        atk: 0.96,
        atkSpeed: 1.04,
        critRate: 0.06,
        critDmg: 1.65,
        moveSpeed: 182,
        area: 1.15,
        projectileCount: 1,
        cdr: 0.06,
        armor: 2,
        pickupRange: 120,
        xpGain: 1.08,
        regen: 0.7
      },
      passiveEffect: {
        trigger: "onTick",
        condition: "always",
        target: "self",
        effect: "buffStat",
        params: {
          stat: "area",
          pct: 0.12
        },
        stacking: "mul",
        cap: 1
      },
      ultimate: {
        name: "超載電磁脈衝新星",
        desc: "以自身為中心引爆強電磁震盪波，對範圍敵人造成傷害並施加強烈緩速。",
        cooldown: 15,
        trigger: "onUltimate",
        target: "area",
        effect: "custom",
        key: "empStunNova",
        params: {
          damage: 110,
          radius: 195
        }
      }
    },
    {
      id: "m04",
      name: "鋼鐵堡壘 F-04",
      title: "重裝引力防禦機",
      desc: "搭載複合重裝甲與微型黑洞發生器，正面抗壓能力極強，擅長近身碾壓。",
      color: "#ff3b30",
      startWeapon: "w02",
      baseStats: {
        maxHp: 210,
        atk: 1.04,
        atkSpeed: 0.92,
        critRate: 0.05,
        critDmg: 1.6,
        moveSpeed: 162,
        area: 1.12,
        projectileCount: 0,
        cdr: 0.0,
        armor: 6,
        pickupRange: 90,
        xpGain: 1.0,
        regen: 1.6
      },
      passiveEffect: {
        trigger: "onTick",
        condition: "always",
        target: "self",
        effect: "buffStat",
        params: {
          stat: "maxHp",
          pct: 0.12
        },
        stacking: "mul",
        cap: 1
      },
      ultimate: {
        name: "奇點黑洞牽引",
        desc: "於前方生成高重力奇點，持續牽引周圍敵軍並造成每秒碾壓傷害。",
        cooldown: 20,
        trigger: "onUltimate",
        target: "area",
        effect: "custom",
        key: "blackHolePull",
        params: {
          radius: 185,
          pullForce: 230,
          dps: 58,
          duration: 4.6
        }
      }
    },
    {
      id: "m05",
      name: "時空行者 C-05",
      title: "相位冷卻法師機",
      desc: "擁有超規格冷卻縮減與經驗增幅，能張開時空遲滯力場掌控全場節奏。",
      color: "#b84dff",
      startWeapon: "w03",
      baseStats: {
        maxHp: 122,
        atk: 1.02,
        atkSpeed: 1.06,
        critRate: 0.1,
        critDmg: 1.8,
        moveSpeed: 192,
        area: 1.08,
        projectileCount: 0,
        cdr: 0.14,
        armor: 1,
        pickupRange: 110,
        xpGain: 1.15,
        regen: 0.9
      },
      passiveEffect: {
        trigger: "onTick",
        condition: "always",
        target: "self",
        effect: "buffStat",
        params: {
          stat: "xpGain",
          pct: 0.12
        },
        stacking: "mul",
        cap: 1
      },
      ultimate: {
        name: "時空膨脹力場",
        desc: "展開大型相位力場，令範圍內所有敵方單位行動大幅遲緩。",
        cooldown: 17,
        trigger: "onUltimate",
        target: "area",
        effect: "custom",
        key: "timeDilationField",
        params: {
          radius: 210,
          slowPct: 0.65,
          duration: 5.5
        }
      }
    }
  ],
  weapons: [
    {
      id: "w01",
      name: "脈衝直線雷射",
      desc: "高速穿透光束彈，具備穩定擊退與直線清理能力。",
      pattern: "projectile",
      color: "#00f3ff",
      baseCooldown: 0.66,
      baseDamage: 24,
      speed: 560,
      radius: 7,
      pierce: 1,
      range: 540,
      levels: [
        { level: 1, dmgMult: 1.0, count: 1, cdMult: 1.0, pierceBonus: 0, areaMult: 1.0 },
        { level: 2, dmgMult: 1.24, count: 1, cdMult: 0.94, pierceBonus: 1, areaMult: 1.05 },
        { level: 3, dmgMult: 1.48, count: 2, cdMult: 0.89, pierceBonus: 1, areaMult: 1.1 },
        { level: 4, dmgMult: 1.78, count: 2, cdMult: 0.84, pierceBonus: 2, areaMult: 1.16 },
        { level: 5, dmgMult: 2.18, count: 3, cdMult: 0.78, pierceBonus: 2, areaMult: 1.24 }
      ],
      onHitEffect: {
        trigger: "onHit",
        condition: "always",
        target: "enemy",
        effect: "knockback",
        params: {
          force: 65
        },
        stacking: "none",
        cap: 1
      }
    },
    {
      id: "w02",
      name: "環繞電漿力場",
      desc: "多顆高能電漿球環繞機體高速旋轉，切碎近身敵軍並附帶緩速。",
      pattern: "orbit",
      color: "#ff2a85",
      baseCooldown: 0.25,
      baseDamage: 17,
      speed: 3.2,
      radius: 16,
      orbitRadius: 78,
      pierce: 50,
      levels: [
        { level: 1, dmgMult: 1.0, count: 2, cdMult: 1.0, areaMult: 1.0 },
        { level: 2, dmgMult: 1.25, count: 3, cdMult: 0.96, areaMult: 1.08 },
        { level: 3, dmgMult: 1.52, count: 3, cdMult: 0.92, areaMult: 1.16 },
        { level: 4, dmgMult: 1.84, count: 4, cdMult: 0.88, areaMult: 1.24 },
        { level: 5, dmgMult: 2.25, count: 5, cdMult: 0.84, areaMult: 1.34 }
      ],
      onHitEffect: {
        trigger: "onHit",
        condition: "always",
        target: "enemy",
        effect: "applySlow",
        params: {
          pct: 0.24,
          duration: 1.4
        },
        stacking: "max",
        cap: 1
      }
    },
    {
      id: "w03",
      name: "連鎖弧光閃電",
      desc: "自動鎖定敵群並於目標間高速跳躍，施加感電易傷狀態。",
      pattern: "chain",
      color: "#ffe600",
      baseCooldown: 1.12,
      baseDamage: 30,
      range: 270,
      chainCount: 3,
      levels: [
        { level: 1, dmgMult: 1.0, count: 1, chainBonus: 0, cdMult: 1.0, areaMult: 1.0 },
        { level: 2, dmgMult: 1.22, count: 1, chainBonus: 1, cdMult: 0.94, areaMult: 1.06 },
        { level: 3, dmgMult: 1.48, count: 2, chainBonus: 2, cdMult: 0.88, areaMult: 1.12 },
        { level: 4, dmgMult: 1.78, count: 2, chainBonus: 3, cdMult: 0.82, areaMult: 1.18 },
        { level: 5, dmgMult: 2.15, count: 3, chainBonus: 4, cdMult: 0.76, areaMult: 1.26 }
      ],
      onHitEffect: {
        trigger: "onHit",
        condition: "always",
        target: "enemy",
        effect: "applyShock",
        params: {
          pct: 0.22,
          duration: 2.6
        },
        stacking: "max",
        cap: 1
      }
    },
    {
      id: "w04",
      name: "霓虹散射霰彈",
      desc: "向前方扇形傾瀉高密度離子彈丸，近距離瞬間爆發與強擊退。",
      pattern: "spread",
      color: "#ff5e3a",
      baseCooldown: 0.95,
      baseDamage: 20,
      speed: 520,
      radius: 6,
      pierce: 0,
      range: 360,
      levels: [
        { level: 1, dmgMult: 1.0, count: 1, cdMult: 1.0, pierceBonus: 0, areaMult: 1.0 },
        { level: 2, dmgMult: 1.22, count: 2, cdMult: 0.94, pierceBonus: 0, areaMult: 1.06 },
        { level: 3, dmgMult: 1.45, count: 2, cdMult: 0.88, pierceBonus: 1, areaMult: 1.12 },
        { level: 4, dmgMult: 1.72, count: 3, cdMult: 0.82, pierceBonus: 1, areaMult: 1.18 },
        { level: 5, dmgMult: 2.08, count: 4, cdMult: 0.76, pierceBonus: 2, areaMult: 1.25 }
      ],
      onHitEffect: {
        trigger: "onHit",
        condition: "always",
        target: "enemy",
        effect: "knockback",
        params: {
          force: 110
        },
        stacking: "none",
        cap: 1
      }
    },
    {
      id: "w05",
      name: "追蹤微導彈群",
      desc: "發射具主動導引演算法的微型導彈，命中後點燃敵方裝甲。",
      pattern: "homing",
      color: "#39ff14",
      baseCooldown: 1.08,
      baseDamage: 26,
      speed: 350,
      radius: 7,
      pierce: 0,
      range: 560,
      levels: [
        { level: 1, dmgMult: 1.0, count: 1, cdMult: 1.0, areaMult: 1.0 },
        { level: 2, dmgMult: 1.24, count: 2, cdMult: 0.94, areaMult: 1.05 },
        { level: 3, dmgMult: 1.5, count: 2, cdMult: 0.88, areaMult: 1.1 },
        { level: 4, dmgMult: 1.82, count: 3, cdMult: 0.82, areaMult: 1.16 },
        { level: 5, dmgMult: 2.2, count: 4, cdMult: 0.75, areaMult: 1.24 }
      ],
      onHitEffect: {
        trigger: "onHit",
        condition: "always",
        target: "enemy",
        effect: "applyBurn",
        params: {
          dps: 16,
          duration: 3.2
        },
        stacking: "max",
        cap: 1
      }
    },
    {
      id: "w06",
      name: "迴旋等離子刃",
      desc: "擲出高頻能量飛刃，到達最遠距離後自動折返並標記破甲易傷。",
      pattern: "boomerang",
      color: "#00ffcc",
      baseCooldown: 1.18,
      baseDamage: 28,
      speed: 470,
      radius: 13,
      pierce: 25,
      range: 460,
      levels: [
        { level: 1, dmgMult: 1.0, count: 1, cdMult: 1.0, areaMult: 1.0 },
        { level: 2, dmgMult: 1.26, count: 1, cdMult: 0.92, areaMult: 1.1 },
        { level: 3, dmgMult: 1.52, count: 2, cdMult: 0.86, areaMult: 1.18 },
        { level: 4, dmgMult: 1.85, count: 2, cdMult: 0.8, areaMult: 1.26 },
        { level: 5, dmgMult: 2.25, count: 3, cdMult: 0.74, areaMult: 1.35 }
      ],
      onHitEffect: {
        trigger: "onHit",
        condition: "always",
        target: "enemy",
        effect: "applyVuln",
        params: {
          pct: 0.25,
          duration: 3.5
        },
        stacking: "max",
        cap: 1
      }
    },
    {
      id: "w07",
      name: "蜂巢自律無人機",
      desc: "部署環繞巡航的武裝僚機，持續朝射程內最近目標傾瀉電擊火力。",
      pattern: "drone",
      color: "#ffcc00",
      baseCooldown: 1.8,
      baseDamage: 22,
      speed: 1.5,
      radius: 11,
      orbitRadius: 62,
      pierce: 50,
      levels: [
        { level: 1, dmgMult: 1.0, count: 1, cdMult: 1.0, areaMult: 1.0 },
        { level: 2, dmgMult: 1.25, count: 2, cdMult: 0.95, areaMult: 1.06 },
        { level: 3, dmgMult: 1.5, count: 2, cdMult: 0.9, areaMult: 1.12 },
        { level: 4, dmgMult: 1.82, count: 3, cdMult: 0.85, areaMult: 1.18 },
        { level: 5, dmgMult: 2.2, count: 4, cdMult: 0.8, areaMult: 1.25 }
      ],
      onHitEffect: {
        trigger: "onHit",
        condition: "always",
        target: "enemy",
        effect: "applyShock",
        params: {
          pct: 0.18,
          duration: 2.2
        },
        stacking: "max",
        cap: 1
      }
    },
    {
      id: "w08",
      name: "磁暴感應地雷",
      desc: "於戰場周圍佈設高爆感應地雷，敵軍踩踏即引爆大範圍震盪減速。",
      pattern: "mine",
      color: "#ff00aa",
      baseCooldown: 1.45,
      baseDamage: 38,
      radius: 38,
      pierce: 0,
      levels: [
        { level: 1, dmgMult: 1.0, count: 1, cdMult: 1.0, areaMult: 1.0 },
        { level: 2, dmgMult: 1.28, count: 2, cdMult: 0.94, areaMult: 1.1 },
        { level: 3, dmgMult: 1.56, count: 2, cdMult: 0.88, areaMult: 1.2 },
        { level: 4, dmgMult: 1.9, count: 3, cdMult: 0.82, areaMult: 1.3 },
        { level: 5, dmgMult: 2.35, count: 4, cdMult: 0.76, areaMult: 1.42 }
      ],
      onHitEffect: {
        trigger: "onHit",
        condition: "always",
        target: "enemy",
        effect: "applySlow",
        params: {
          pct: 0.35,
          duration: 2.2
        },
        stacking: "max",
        cap: 1
      }
    }
  ]
});

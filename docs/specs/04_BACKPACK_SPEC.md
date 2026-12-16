# 04_BACKPACK_SPEC — Game 4《行囊激鬥》（Pocket Brawl）規格書

## 1. 遊戲定位與核心體驗
- **題材與節奏**：奇幻冒險者工坊行囊，色彩鮮明、裝備形狀極易辨識。定位 **30–45 分鐘深局起步**——**18 勝冠軍戰役（7 條命）**，第 8 回合觸發**子職業專精轉職（2 選 1 改變後半局構築）**，18 勝通關後開放**無盡生存模式**與段位飛升。
- **手機／iPad 防伏操作設計**：
  - 網格採用手機黃金比例 **7×5（35 格，iPhone 每格約 48px；iPad 橫屏自動展開「左商店＋右背包」雙欄，並支援切換 8×6 擴充視野）**。
  - **雙模式操控**：主打**「點選物品 → 一鍵旋轉 90° → 點格放置」**，並支援**手指拖曳時物品自動向上偏移 48px** 防遮擋；點擊或選取物品時，底部常駐大字詳情條清晰顯示星位效果（⭐）與所有可用合成配方。
  - 合成提示：兩件可合成裝備相鄰時顯示發光藍／金連線，存活一戰自動融合進階為二階／三階神裝。

## 2. 精確內容量硬配額（90 件裝備 ＋ 30 條合成公式）
- **5 大職業 × 2 子職業＝10 子職業專精**：
  1. 遊俠（暴擊神射手／劇毒陷阱師）
  2. 狂戰士（鍛造鐵匠／反傷重甲戰神）
  3. 煉金術師（連鎖藥劑師／暴食加速廚師）
  4. 收割者（吸血死神／冰霜控場術士）
  5. 火法師（燃燒爆炎師／幸運星火術士）
- **12 種功能背包袋**（不同形狀 1×2 / 2×2 / L 型，內置加速袋、耐力袋、毒囊袋、吸血袋、護甲袋、暴擊袋、雙倍觸發袋、降價商袋等）。
- **90 件多形狀裝備**（1×1、1×2、1×3、2×2、L 型、T 型，涵蓋武器、護甲、食物、藥水、寶石、寵物、法杖、遺物；每件含旋轉矩陣與相對星位座標 `stars: [[dx, dy], ...]`）。
- **30 條相鄰合成公式**（含二階進階裝備與三階傳說神裝）。
- **完整戰鬥系統（50ms 固定步長 Fixed Timestep）**：
  - 1x / 2x / 3x 倍速完全確定性一致。
  - **耐力（Stamina）**：每秒回復 1.0，武器攻擊消耗耐力，不足時延遲出招（考驗香蕉／耐力袋配置）。
  - **11 種狀態疊層**：護甲（Block）、劇毒（Poison）、燃燒（Burn）、寒冷（Cold 降速）、回復（Regen）、加速（Heat/Haste）、吸血（Vamp）、荊棘（Thorns）、幸運（Luck）、致盲（Blind）、激怒（Empower）。
  - **15 秒疲勞（Fatigue）**：15 秒後雙方每秒承受遞增真實傷害，杜絕僵局。
- **離線對手系統**：**15 套分階段預設流派 AI 庫** ＋ **本地幽靈對手系統**（每回合自動快照玩家背包存入 `meta.ghosts`，嚴格遵守 FIFO ≤ 60 份＆ ≤ 300KB 上限）。

## 3. 引擎與資料包步驟拆分（S17–S24）

| Step | 產出檔案 | 目標行數 | 內容與驗收配額 |
| :--- | :--- | :--- | :--- |
| **S17** | `games/backpack/engine-core.js` | ≤ 800 行 | 無 DOM 純邏輯核心：7×5/8×6 袋格開鎖、多聯骨牌形狀旋轉與碰撞、星位鄰格圖、合成連線偵測與戰後融合、商店抽卡／鎖定／折扣／重抽、50ms 定步戰鬥模擬（耐力/11 狀態/疲勞）、本地幽靈快照與配對、無頭模擬 `runHeadlessSim`、`ENGINE_MANIFEST`、內建 12 件裝備＋3 合成 Vertical Slice 回退資料 |
| **S18 ★** | `games/backpack/index.html` | ≤ 800 行 | 工坊風 UI＋Canvas/DOM 混合網格、點選放置＋一鍵旋轉 90°＋48px 上偏移拖曳、星位高亮（⭐）與藍/金合成連線、手機直屏／iPad 雙欄、1x/2x/3x 戰鬥條與飄字、Web Audio 音效、串接 `RL_BRIDGE` |
| **S19** | `games/backpack/data-classes.js` | 400–600 行 | `RL_REGISTER("backpack", "classes", ...)`：**5 職業**＋**10 子職業轉職遺物**＋**12 種功能背包袋** |
| **S20** | `games/backpack/data-items-a.js` | 400–600 行 | `RL_REGISTER("backpack", "items_a", ...)`：**裝備 1–23**（基礎武器與防具：`bp01`–`bp23`） |
| **S21** | `games/backpack/data-items-b.js` | 400–600 行 | `RL_REGISTER("backpack", "items_b", ...)`：**裝備 24–45**（食物、藥水與寶石：`bp24`–`bp45`） |
| **S22** | `games/backpack/data-items-c.js` | 400–600 行 | `RL_REGISTER("backpack", "items_c", ...)`：**裝備 46–68**（職業裝備、法杖與寵物：`bp46`–`bp68`） |
| **S23** | `games/backpack/data-items-d.js` | 400–600 行 | `RL_REGISTER("backpack", "items_d", ...)`：**裝備 69–90**（進階二／三階合成成品神裝：`bp69`–`bp90`） |
| **S24** | `games/backpack/data-meta.js` | 400–600 行 | `RL_REGISTER("backpack", "meta", ...)`：**30 條相鄰合成公式**（精準引用 `bp01`–`bp90`）＋ **15 套分階段流派 AI 背包庫** ＋ 局外解鎖與飛升規則 |

## 4. `ENGINE_MANIFEST` 預期契約（S17 須匯出並由 QA 凍結）
- `gameId: "backpack"`, `schemaVersion: 1`
- `triggers`: `["onBattleStart", "onCooldown", "onHit", "onDamaged", "onHpBelowPct", "onStarItemTrigger", "onShopEnter", "onRoundWin"]`
- `effects`: `dealDamage`, `gainBlock`, `heal`, `gainStamina`, `applyBuff`, `applyDebuff`, `cleanseDebuff`, `stealBuff`, `speedUpStarred`, `boostStarredDamage`, `reflectThorns`, `grantGold`, `triggerStarredAgain`
- `stats`: `["maxHp", "staminaRegen", "block", "poison", "burn", "cold", "regen", "heat", "vamp", "thorns", "luck", "blind", "empower"]`
- `quotas`: `{ classes: 5, subclasses: 10, bags: 12, items: 90, recipes: 30, aiBuilds: 15 }`
- `customEffects`: `["vampDrainConvert", "poisonDoubleOnThreshold", "phoenixRevive", "luckyCritCascade", "frostLockWeapon"]`

# 01_SURVIVOR_SPEC — Game 1《霓虹清道夫》（Cyber Survivor）規格書

## 1. 遊戲定位與核心體驗
- **題材**：賽博霓虹終端風（深黑格線競技場＋高對比霓虹子彈／雷射／力場／傷害浮字）。
- **模式**：**不限時長・無盡生存計時制**（主打極限生存時間與擊殺波次；無強制 10 分鐘結算，活越久倍率越高）。
- **操作**：
  - **直屏（Portrait）**：單手全螢幕浮動虛擬搖桿自動射擊 ＋ 右下角「衝刺（無敵幀）」與「超載大招」雙鍵。
  - **橫屏（Landscape）**：雙手佈局——左半屏虛擬搖桿移動 ＋ 右半屏「衝刺」「超載大招」「自動／右搖桿手動瞄準切換」。
- **Roguelike 重玩亮點**：
  - **5 款差異化機體**（基礎屬性＋專屬被動＋專屬起始武器＋專屬超載大招）。
  - **16 款主動武器 ＋ 14 款被動插件 ＋ 12 種超武進化**（武器達 Lv.5 且持有對應被動，開精英／Boss 進化箱即融合成超武）。
  - **每 2–3 分鐘刷新賽博祭壇（詛咒契約）**：高風險高回報 3 選 1（例：敵人移速 +25% 換取全武器暴擊 +20% ＆ 暴傷 +50%）。
  - **每 5 分鐘巨型 Boss 戰**：獨特彈幕階段＋必掉超武進化箱與局外「霓虹晶核」。
  - **局外永久天賦樹（Roguelite Meta）**：8 項可升級永久天賦（血量、攻擊、冷卻、移速、磁鐵、經驗、護盾、單局復活 1 次）＋ 解鎖機體。

## 2. 效能與數值防爆規範
- **物件池（Object Pool）**：子彈（上限 450）、敵人（上限 280）、經驗球（上限 240，超額自動合併高面額大經驗球）、傷害數字（上限 90），嚴禁每幀大量 `new` 物件導致 GC 卡頓。
- **空間雜湊網格（Spatial Hash Grid）**：格寬 96px，所有子彈↔敵人與敵人↔玩家碰撞走鄰格查詢，維持 60fps。
- **無盡強度公式**：`scale(min) = 1 + 0.18 * min + 0.015 * min^2`（每 5 分鐘額外疊加 1 層異常詞條），HUD 顯示 `×N` 倍率徽章；單擊傷害上限 `1e7`，冷卻縮減上限 `65%`，暴擊率上限 `100%`（溢出轉爆傷）。
- **檢查點自動存檔**：僅保存 `{ seed, elapsedSec, wave, mechId, hp, maxHp, level, xp, weapons, passives, evolutions, curses, kills, metaEarned }`（遠小於 20KB），重開可無縫續戰。

## 3. 引擎與資料包步驟拆分（S01–S05）

| Step | 產出檔案 | 目標行數 | 內容與驗收配額 |
| :--- | :--- | :--- | :--- |
| **S01** | `games/survivor/engine-core.js` | ≤ 800 行 | 無 DOM 純邏輯核心：`createRng(seed)`、`ENGINE_MANIFEST`、物件池、空間網格、自動／手動瞄準、10+ 種發射模式（直線/散射/追蹤/環繞/雷射/連鎖閃電/領域/地雷/迴旋鏢/無人機）、超武進化判定、祭壇詛咒、Boss 階段、無頭模擬介面 `runHeadlessSim(seed, sec, mechId)`、內建 3 武器＋2 被動＋1 超武＋1 機體 Vertical Slice 回退資料 |
| **S02 ★** | `games/survivor/index.html` | ≤ 800 行 | 霓虹 Canvas 2D 渲染（限 DPR≤2）、直/橫屏自適應觸控（浮動搖桿＋右鍵區）、升級三選一／祭壇／超武箱彈窗、局外機體與天賦介面、Web Audio 合成音效、完整串接 `RL_BRIDGE` |
| **S03** | `games/survivor/data-a.js` | 400–600 行 | `RL_REGISTER("survivor", "part_a", ...)`：**5 機體**（`m01`–`m05`）＋ **主動武器 1–8**（`w01`–`w08`，含 Lv.1–Lv.5 成長參數） |
| **S04** | `games/survivor/data-b.js` | 400–600 行 | `RL_REGISTER("survivor", "part_b", ...)`：**主動武器 9–16**（`w09`–`w16`）＋ **被動插件 1–14**（`p01`–`p14`） |
| **S05** | `games/survivor/data-c.js` | 400–600 行 | `RL_REGISTER("survivor", "part_c", ...)`：**12 超武進化**（`evo01`–`evo12`，精準引用 `w01`–`w16` 與 `p01`–`p14`）＋ **6 巨型 Boss** ＋ **12 祭壇詛咒契約** ＋ **8 局外天賦** |

## 4. `ENGINE_MANIFEST` 預期契約（S01 須匯出並由 QA 凍結）
- `gameId: "survivor"`, `schemaVersion: 1`
- `triggers`: `["onFire", "onHit", "onKill", "onTick", "onDash", "onUltimate", "onLevelUp", "onShrinePick"]`
- `patterns`（武器行為類型）: `["projectile", "spread", "homing", "orbit", "beam", "chain", "nova", "boomerang", "mine", "drone"]`
- `effects`: `dealDamage`, `applySlow`, `applyBurn`, `applyShock`, `applyVuln`, `lifesteal`, `knockback`, `pierce`, `split`, `buffStat`, `curseTradeoff`, `shieldGain`, `xpMagnet`, `reviveCharge`
- `stats`: `["maxHp", "atk", "atkSpeed", "critRate", "critDmg", "moveSpeed", "area", "projectileCount", "cdr", "armor", "pickupRange", "xpGain", "regen"]`
- `quotas`: `{ mechs: 5, weapons: 16, passives: 14, evolutions: 12, bosses: 6, shrines: 12, metaTalents: 8 }`
- `customEffects`: `["orbitalLaserSweep", "timeDilationField", "empStunNova", "mirrorClone", "blackHolePull"]`

# 02_DUNGEON_SPEC — Game 2《微光地窖》（Torchbound）規格書

## 1. 遊戲定位與核心體驗
- **題材**：暗黑像素奇幻地下城，帶動態火把光照戰爭迷霧（Shadowcasting FOV）與已探索灰色記憶視野。
- **操作**：直屏單手優先 ＋ iPad 寬視野佈局。
  - 點擊已探索遠格 → **A* 自動尋路連走**；視野內一旦出現敵人、陷阱或血量低於 25% **立即自動停步**。
  - 點擊相鄰敵人即近戰攻擊；點擊自己等待 1 回合（回血／回魔）；底部 5 格大按鈕快捷職業技／藥水／捲軸／背囊。
- **深度與耐玩性**：
  - **4 職業**：戰士（格擋反擊／旋風斬）、盜賊（潛行必暴／閃現背刺）、法師（法杖充能／元素連鎖）、召喚師（喚靈協助／血契爆破）。
  - **12 層 4 大生態系**：F1–F3 潮濕地窖 → F4–F6 劇毒菌林 → F7–F9 矮人熔爐 → F10–F12 虛空深淵（第 6 層中 Boss、第 12 層終極 Boss）。
  - **通關後無盡深淵（F13+）＋ 難度飛升（Ascension 1–10）＋ 隨機種子碼**。
  - **裝備詞條融合（鐵砧房）**：可將一件裝備的詞條轉移／疊加到主武器或護甲上，打造破格構築；另含祭壇抉擇房、哥布林商店、寶箱房、捲軸與藥水。
  - **局外成長（Roguelite Meta）**：解鎖職業、解鎖開局祝福（開局 3 選 1）、擴大遺物池。

## 2. 引擎與資料包步驟拆分（S06–S09）

| Step | 產出檔案 | 目標行數 | 內容與驗收配額 |
| :--- | :--- | :--- | :--- |
| **S06** | `games/dungeon/engine-core.js` | ≤ 800 行 | 無 DOM 純邏輯核心：`createRng(seed)`、BSP/房間走廊地牢生成（保連通、樓梯、事件房）、Shadowcasting FOV、A* 自動尋路與遇敵停步、回合制速度／行動值戰鬥、詞條融合、狀態效果、無頭模擬 `runHeadlessSim`、`ENGINE_MANIFEST`、內建 F1–F3 Vertical Slice 回退資料 |
| **S07 ★** | `games/dungeon/index.html` | ≤ 800 行 | 暗黑像素風 Canvas 2D 渲染（火把搖曳光暈＋小地圖）、單手觸控與底部快捷欄、背包／裝備融合／祭壇／商店／升級彈窗、Web Audio 復古音效、串接 `RL_BRIDGE` |
| **S08** | `games/dungeon/data-a.js` | 400–600 行 | `RL_REGISTER("dungeon", "part_a", ...)`：**4 職業**（含專屬起始遺物與 2 主動技）＋ **生態 1–2（F1–F6）14 種怪物、1 中 Boss、陷阱與地形** ＋ **24 件基礎武器／護甲／飾品與 14 種裝備詞條** |
| **S09** | `games/dungeon/data-b.js` | 400–600 行 | `RL_REGISTER("dungeon", "part_b", ...)`：**生態 3–4（F7–F12）14 種怪物、1 終極 Boss、無盡深淵縮放規則** ＋ **12 藥水／12 捲軸／16 遺物／10 祭壇事件／10 飛升詞條／10 開局祝福** |

## 3. `ENGINE_MANIFEST` 預期契約（S06 須匯出並由 QA 凍結）
- `gameId: "dungeon"`, `schemaVersion: 1`
- `triggers`: `["onAttack", "onDamaged", "onKill", "onTurnStart", "onEnterFloor", "onUseItem", "onCastSkill", "onAltarPick"]`
- `effects`: `dealDamage`, `heal`, `gainShield`, `applyPoison`, `applyBurn`, `applyFreeze`, `applyBleed`, `applyStealth`, `teleport`, `summonAlly`, `buffStat`, `revealMap`, `fuseAffix`, `grantGold`, `grantRelic`
- `stats`: `["maxHp", "maxMp", "atk", "def", "critRate", "critDmg", "dodge", "vision", "speed", "spellPower"]`
- `quotas`: `{ classes: 4, biomes: 4, monsters: 28, bosses: 2, items: 24, affixes: 14, potions: 12, scrolls: 12, relics: 16, altars: 10, ascensions: 10, blessings: 10 }`
- `customEffects`: `["backstabCrit", "chainArcane", "corpseDetonate", "blinkStrike", "lifeDrainAura"]`

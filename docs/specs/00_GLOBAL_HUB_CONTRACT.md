# 00_GLOBAL_HUB_CONTRACT — 全域技術合約與共同規範

> 所有 4 隻遊戲（S01–S24）必須 100% 遵守本合約。未符合任一條款者，Antigravity QA Gate 將直接退回。

## 1. 零外部依賴與同源隔離（C5）
- **嚴禁外部 URL**：不可出現任何 `http://` 或 `https://`（禁 Google Fonts、CDN JS/CSS、外部圖片/音檔）。
- **相對路徑強制**：所有資源與跳轉一律用相對路徑（例如返回大廳必須是 `../../index.html`，引用共用橋接必須是 `../../shared/hub-bridge.js`）；**嚴禁根目錄絕對路徑**（禁止 `href="/..."`、`src="/..."`）。
- **純程序繪圖與音效**：圖像用 Canvas 2D / Inline SVG / CSS 繪製；音效用純 Web Audio API 即時合成，並在設定頁註明「iPhone 開啟側面靜音掣會令音效靜音」。

## 2. 強制引用 `shared/hub-bridge.js` 與腳本載入順序（D11 / I2）
每隻遊戲的 `index.html` 的 `<head>` 與 `<body>` 必須嚴格採用以下載入順序：
```html
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <script>
    window.__RL_PART_QUEUE__ = window.__RL_PART_QUEUE__ || Object.create(null);
    window.RL_REGISTER = window.RL_REGISTER || function(g, p, d) {
      (window.__RL_PART_QUEUE__[g] = window.__RL_PART_QUEUE__[g] || Object.create(null))[p] = d;
    };
  </script>
  <script defer src="../../shared/hub-bridge.js"></script>
  <script defer src="./engine-core.js"></script>
  <!-- 各遊戲對應的 data-*.js，皆加 defer -->
</head>
```
- 啟動時（`DOMContentLoaded`）呼叫 `window.RL_BRIDGE.drainParts(gameId, schemaVersion, requiredParts)`，其回傳物件為 `{ accepted, rejected, missing, isComplete }`（讀取各包請用 `drainResult.accepted[partName]`）：
  - 若 `isComplete === false`（例如尚未部署內容包或 `schemaVersion` 不符），必須呼叫 `window.RL_BRIDGE.showPackWarningBadge(drainResult)` 顯示「內容包缺失／版本不符（試玩模式）」徽章，並**整包切換為內建 Vertical Slice 測試資料**（不可靜默混用不完整資料）。
- 左上角必須呼叫 `window.RL_BRIDGE.renderBackButton({ gameId, getState, hubPath: '../../index.html' })` 呈現「← 大廳」鍵。
- 必須呼叫 `window.RL_BRIDGE.bindAutoSave(gameId, getState)`（自動綁定 `visibilitychange` + `pagehide`）與 `window.RL_BRIDGE.unlockAudio(getAudioCtx)`。

## 3. 統一存檔結構（`rl_hub_v1_<gameId>`）
透過 `RL_BRIDGE.load(gameId, defaults)` / `RL_BRIDGE.save(gameId, state)` 讀寫：
```json
{
  "schemaVersion": 1,
  "gameVersion": "1.0.0",
  "summary": {
    "bestScore": 0,
    "bestLabel": "尚未遊玩",
    "wins": 0,
    "totalRuns": 0,
    "metaCurrency": 0,
    "unlockedCount": 0,
    "totalUnlockables": 20,
    "hasActiveRun": false,
    "lastPlayedAt": null
  },
  "meta": {},
  "activeRun": null,
  "settings": { "muted": false, "speed": 1 }
}
```
- **容量硬上限**：`activeRun` 必須用**輕量檢查點格式（Seed + 構築 ID/等級 + 計時/波次 + 關鍵座標）**，嚴禁存大量粒子或歷史日誌，確保 ≤ 200KB；Game 4 本地幽靈池上限 60 份且 ≤ 300KB。

## 4. iPhone / iPad PWA 觸控與畫面鐵律
- 高度使用 `100dvh`（禁止只寫 `100vh`），四邊尊重 `env(safe-area-inset-top/bottom/left/right)`。
- 遊戲畫布與操作區強制套用：`touch-action: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none;`（iOS 會忽略 `user-scalable=no`，必須靠 `touch-action` 防雙擊縮放與下拉回彈）。
- Canvas DPR 上限鎖定 `Math.min(window.devicePixelRatio || 1, 2)`。
- 介面語言：**繁體中文**，字體清楚不小於 12px，點選熱區 ≥ 44×44px。

## 5. 引擎 ↔ 資料合約與宣告式 DSL（C6）
- 每個 `engine-core.js` **不可操作 DOM（零 `document` / `CanvasRenderingContext2D` 依賴）**，必須可在 Node `vm` 無頭運行並支援種子化 PRNG（`createRng(seed)`）做 200 局平衡模擬。
- 每個 `engine-core.js` 必須匯出 `window.ENGINE_MANIFEST`：
  ```js
  window.ENGINE_MANIFEST = {
    gameId: "survivor",
    schemaVersion: 1,
    triggers: ["onTick", "onHit", ...],
    effects: {
      dealDamage: { amount: "number[0,1e6]" },
      buffStat: { stat: "enum", pct: "number[-0.9,10]" }
    },
    stats: ["hp", "atk", "atkSpeed", ...],
    quotas: { ... },
    customEffects: ["..."]
  };
  ```
- **所有 `data-*.js` 內容包必須是純宣告式 JSON-like 物件**：
  - 嚴禁出現任何 `function`、`=>`、`eval`、`new Function`。
  - 每個技能／效果條目採標準形狀：`{ trigger, condition, target, effect, params, stacking, cap }`。
  - 特殊機制透過逃生口 `{ effect: "custom", key: "<customKey>", params: {} }` 宣告，且 `key` 必須存在於 `ENGINE_MANIFEST.customEffects`。

## 6. 數值防爆與平衡規則（I6）
- 所有核心傷害／血量／倍率計算必須經 `RL_BRIDGE.safeNum(n, fallback, min, max)`（無橋接時用引擎內建同等 `safeNum`）夾住 `NaN` / `Infinity`。
- 屬性疊加原則：**同類乘算、跨類加算**，並設攻速上限、暴擊率上限（≤ 1.0 或溢轉爆傷）、單擊傷害上限 `< 1e9`。
- 無盡模式必須有明確縮放公式與 UI「`×N` 強度倍率」徽章顯示。

## 7. Gemini 輸出與防截斷規範
- 每步只輸出 1 個目標檔，行數控制：引擎步 ≤ 800 行、資料步 400–600 行。
- 檔頭照抄 `STEP / ATTEMPT / PROTOCOL_REV / TARGET_PATH`，完整代碼夾於 `<<<BEGIN_FILE: path>>>` 與 `<<<END_FILE>>>` 之間（勿在哨兵內加 ``` 反引號）。
- 嚴禁 `TODO`、`...`（註解省略）、`省略`、`其餘同理`、`同上`、`以此類推`。

## 8. 全視覺 Nano Banana 插畫貼圖與微動畫整合合約（`RL_ASSETS`）
四大遊戲各自擁有獨立畫風（1 日系賽博動漫／2 暗黑哥德手繪水墨／3 油彩 12 王＋16-bit 像素戰場／4 歐美水彩繪本工坊），**所有前端渲染頁（`S02`、`S07`、`S11`、`S18`）必須以生圖貼圖作為視覺主體**：
1. **啟動預載**：建立 `const assets = window.RL_ASSETS.create(gameId); await assets.preload();`（自動讀取 `../../assets/<gameId>/art-manifest.json`，未匯入圖片前靜默回退，絕不報錯）。
2. **全介面視覺掛載**：
   - **標題畫面**：優先載入 `assets.getUrl('ui', 'title')` 作為全屏主視覺背景（疊加漸層遮罩確保按鈕可讀）。
   - **UI 面板與卡片**：優先用 `assets.getUrl('ui', 'panel')` 或 `assets.drawPanel(ctx, 'panel', ...)` 作為 HUD 與選單底紋；角色／國王／職業／武器／裝備卡片透過 `assets.getUrl('sprites', key)` 顯示精靈立繪或手繪圖示。
   - **戰鬥場景底圖**：優先呼叫 `assets.drawBackground(ctx, 'main', w, h, alpha)`。
   - **遊戲內所有實體**：角色、機體、敵人、Boss、建築、兵種、祭壇、寶箱、背包裝備優先呼叫 `assets.drawSprite(ctx, key, x, y, size, { time, bob: true, breathe: true, flipX, hitFlash, glow, fallbackKey })` 或 `assets.drawAnimSprite(...)`；只有當貼圖尚未就緒時才繪製與該遊戲畫風一致的多層精細 Canvas 造型（絕不可畫枯燥純色圓點／白方塊）。
3. **必備動態光效（Canvas 僅作光影與動畫疊加）**：粒子拖尾、擊中閃白、受擊輕微螢幕震動（Screen Shake）、暴擊彈跳浮字、雷射／光環／星位連線發光脈衝。



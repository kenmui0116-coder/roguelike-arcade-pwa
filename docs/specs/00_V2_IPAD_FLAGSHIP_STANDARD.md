# 00_V2_IPAD_FLAGSHIP_STANDARD

> **定位**：Roguelike Arcade v2.0 — **iPad 橫屏線上旗艦版（1024×768–1366×1024）**。  
> **權限**：本規格書由 Antigravity 維護，Gemini 嚴格遵守。

---

## 1. 核心架構切換（v1.0 離線 → v2.0 iPad 線上旗艦版）
- **目標裝置**：優先針對 **iPad 橫屏（1024×768 / 1180×820 / 1366×1024）** 最佳化排版與視覺比例（不須為 iPhone 390px 犧牲大畫面與對手視窗）。
- **資源規格解放**：不再受 3 MB 離線快取上限約束；改為線上動態載入高清 WebP（單款遊戲可達 **8–15 MB**，重要精靈與頭像 **512px**、背景與戰場 **1920×1080**）。
- **本地存檔與跨裝置備份保留**：繼續透過 `window.RL_BRIDGE.load / save / bindAutoSave`（`rl_hub_v1_*` 前綴）儲存進度與 `RLA1:` 備份碼，完全兼容 v1.0 舊存檔並支援無縫遷移。
- **零外部 CDN**：仍嚴禁在 HTML/JS 引用外部 `http(s)://` 腳本、字體或圖片；所有素材皆為倉庫相對路徑 `../../assets/<game>/`。

---

## 2. 「目之所及 100% Nano Banana 圖片化」＋「去 AI 感」7 大鐵律

1. **禁止幾何充數**：嚴禁用純色 `arc()` 充當子彈、純色方塊充當草地/空地/地磚/背包袋格、紅線 `×` 充當陷阱、純黑邊框空盒充當按鈕或卡牌。所有物體、地塊、彈幕、斬擊、爆炸、星位、卡框與介面底紋，必須讀取 `art-manifest.json` 內的 Nano Banana 圖素。
2. **視覺比例放大 2×–2.5×**：iPad 螢幕大，單位不可細如螞蟻！戰場兵種 `52–76px`、英雄/首領 `96–180px`、UI 圖示 `48–68px`、頭像 `72–110px`。
3. **打擊感三件套（強制使用 `window.RL_JUICE`）**：
   - 暴擊／重擊／建築升星／合成融合必觸發 **Hitstop 微停幀（25–45ms）** ＋ **微震（`shake.add`）** ＋ **擠壓拉伸（`scaleX/scaleY`）** ＋ **受擊閃白（`hitFlash: true`）**。
   - 所有主堡、英雄、對手血條必須配備 **白色延遲殘血條（`RL_JUICE.createGhostBar`）**。
4. **音樂音階遞升音效**：使用 `RL_JUICE.createAudio()`，連續拾取金幣／連殺／連觸裝備時呼叫 `audio.playCoin(combo)` 或 `audio.playScale(step)`，讓五聲音階逐級攀升；點擊、確認、錯誤、鍛造、勝出各有獨立音色。
5. **觸控微互動與過渡節奏**：所有按鈕具真實按壓感（`transform: scale(0.95)`＋高光）；落子升級／融合先播 **0.6–0.7s 視覺強化演出** 再進入下一階段，禁止瞬間閃切令玩家看不清發生什麼事。
6. **頂欄乾淨零遮擋**：呼叫 `RL_BRIDGE.renderBackButton({ gameId, getState, mountTo: '#topBarLeft' })` 直接將 `← 大廳` 嵌入頂欄最左端，**禁止懸浮遮住角色名稱或血條**。
7. **零工程師代號、零 AI 罐頭句**：嚴禁出現 `W01 L1`、`k01_c1`、`模式: orbit`、「永久強化數值」等開發語彙；所有數值變化必用綠/金色具體呈現（如 `攻擊 18 → 27 (+50%)`）。

---

## 3. 共用 API 參考（已上線於 `shared/hub-bridge.js`）

### 3.1 `RL_ASSETS.create(gameId)`（v2.0 擴充）
支援 6 大資產群組：`sprites`、`backgrounds`、`ui`、`tiles`、`vfx`、`frames`（自動去重預載）：
- `assets.preload()` -> `Promise<manifest>`
- `assets.getUrl(group, key)` -> 取得相對路徑供 `<img>` 或 CSS `background-image` 使用
- `assets.drawBackground(ctx, key, w, h, alpha)`
- `assets.drawTile(ctx, key, x, y, w, h, { alpha, pixelated, glow })` —— 鋪滿方格的地磚／草地／背包皮革格
- `assets.drawFrame(ctx, key, x, y, w, h, { alpha, glow })` —— 卡牌框／面板框
- `assets.drawSprite(ctx, key, x, y, size, { group, time, bob, breathe, scaleX, scaleY, flipX, rotation, alpha, pixelated, glow, hitFlash, fallbackKey })`
- `assets.drawVfx(ctx, key, x, y, size, opts)` —— 繪製 `vfx` 群組投射物或爆發特效

### 3.2 `window.RL_JUICE`（v2.0 新增）
- `var hitstop = RL_JUICE.createHitstop();` → `hitstop.trigger(35)` / `var effDt = hitstop.step(dt)`
- `var shake = RL_JUICE.createShake();` → `shake.add(7, 0.2)` / `var offset = shake.step(dt)`
- `var hpBar = RL_JUICE.createGhostBar(1);` → `hpBar.setTarget(hp / maxHp)` / `var { value, ghost } = hpBar.step(dt)`
- `var spr = RL_JUICE.createSpring(1, 260, 22);` → `spr.impulse(4)` / `spr.setTarget(1)` / `var s = spr.step(dt)`
- `var sfx = RL_JUICE.createAudio();` → `sfx.unlock()`, `sfx.setMuted(b)`, `sfx.playClick()`, `sfx.playConfirm()`, `sfx.playError()`, `sfx.playCoin(combo)`, `sfx.playScale(i)`, `sfx.playHit(isCrit)`, `sfx.playForge()`, `sfx.playFanfare()`
- `var vfx = RL_JUICE.createVfxPool(200);` → `vfx.spawnProjectile({ x, y, tx, ty, spriteKey, group: 'vfx', size, arc, dur, spin, glow, onArrive })`, `vfx.spawnSpriteFx({ x, y, keys, size, life, glow })`, `vfx.spawnBurst({ x, y, count, color })`, `vfx.spawnFloater({ x, y, text, color, crit })`, `vfx.step(dt)`, `vfx.draw(ctx, assets)`

---

## 4. Gemini 輸出格式與 QA 紅線（嚴格遵守）
- **每次回覆僅產出 1 個代碼 Step**（防止截斷）。
- **Google Doc 輸出格式**：
  - 第 1 行：`# {EXPECTED_DOC_TITLE}`
  - 緊接 4 行 Metadata：
    ```
    STEP: V2-SXX
    ATTEMPT: 1
    PROTOCOL_REV: 9
    TARGET_PATH: games/<game>/<file>
    ```
  - 完整程式碼包夾於 `<<<BEGIN_FILE: {TARGET_PATH}>>>` 與 `<<<END_FILE>>>` 之間（**禁止**加反引號 code fence）。
  - **防止 Google Docs 破壞 `||`**：邏輯或運算子請保持在正常代碼行內，切勿讓 `||` 單獨貼齊行首導致轉檔變成 Markdown 表格。
- **嚴禁內容**：`TODO`、`...`（省略註解）、`省略`、`其餘同理`、`eval`、`new Function`、外部 `http(s)://` URL；資料包檔案內嚴禁出現 JS `function` 或 `=>`（必須 100% 純資料聲明式 JSON-safe 物件，透過 `window.RL_REGISTER(gameId, partName, data)` 註冊）。
- **Deferred Script 鐵律**：HTML 內聯 `<script>` 不可在 IIFE 頂部就快取 `window.*_ENGINE` 或 `window.RL_BRIDGE`，必須在 `DOMContentLoaded` 內再取值！

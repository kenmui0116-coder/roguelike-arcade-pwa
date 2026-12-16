# 03_KINGDOM_V2_SPEC — 《十二王紀元》Twelve Crowns v2.0（iPad 旗艦重製規格）

> **優先順序**：v2.0 第一波（與 Game 4 優先上線）  
> **美術風格**：古典厚塗油彩 12 王王座肖像 × 高解析 16-bit 像素精靈王國沙盤與戰場  
> **市場標竿**：*9 Kings 1.0*（大版圖可買地擴張＋奇觀地形＋鄰格強化光束演出＋雙主堡軍團對決＋偵察敵王基地＋彩虹奇蹟卡）

---

## 1. 必改痛點與 v2.0 核心目標（對照 v1.0 實機截圖）
1. **消滅黑漆漆「空地」方格、擴大沙盤規模**：開局直接呈現 **5×5（25 格）完整王國沙盤**（中央 3×3 開放，外圍 16 格為帶天然奇觀的鎖鏈邊境格，玩家可隨時花金幣買地擴張！）。所有格子 100% 貼上 Nano Banana 草地/石板/鎖鏈/奇觀地塊圖。
2. **徹底「看見你的對手」**：
   - 右側戰場 **左端＝我方 3 階進化主堡**（具血量條＋手動點地瞄準發射主堡大招）VS **右端＝敵王攻城大營＋飄揚王旗**。
   - 戰場頂部展示 **大型油彩敵王肖像橫幅＋稱號＋本年進攻兵種圖示預告＋Boss 年紅光警戒條**。
   - 新增 **「偵察敵王基地」彈窗**，實時生成並展示敵王的 3×3/4×4 領地佈局（玩家可看清敵王起了哪些兵營/光環塔），並且在外交年支援 **「指定燒毀或掠奪敵王某一格建築／偷走其王牌卡」**！
3. **戰鬥爽度與視覺比例 2.5× 升級**：
   - 兵種精靈放大至 `52–68px`（巨型/Boss 單位 `96px`），腳下繪製橢圓接觸陰影，衝鋒時揚起像素塵土。
   - 全部投射物換用 `vfx` 群組 Nano Banana 貼圖（箭雨、巨石、金幣雨、火球、血斬、連鎖雷電、劇毒彈、衝擊波）並經 `RL_JUICE.createVfxPool()` 驅動。
   - **0.7 秒強化展示緩衝**：放牌／升星後先在沙盤上播放 **金光連線光束（從光環建築射向受強化鄰格）＋浮動跳字（`+25% 攻!` / `★2 進階!`）** 持續 `0.7s`，再吹響號角開戰！
4. **策略深度與趣味爆升**：
   - 新增 **4 種天然奇觀地形** 鑲嵌在外圍可買地塊（`wonder_gold` 金礦脈每勝 +15 金、`wonder_mana` 魔力泉鄰格攻速 +30%、`wonder_ruin` 古戰場遺跡放置兵營 +4 兵力、`wonder_hill` 箭塔高地遠程/塔傷害 +45%）。
   - 新增 **12 張「彩虹奇蹟卡」（Rainbow Cards）**（如鏡像複製相鄰格、全行強制升星、拆除變金幣翻倍、跨王雙魂兵營）於特定年份／奇蹟事件出現。
   - 新增 **王室懸賞任務（Royal Bounties）**（每局 3 階段懸賞，例如「第 6 年前開拓 2 塊外圍地塊」→ 獎勵彩虹卡或傳說遺物）。

---

## 2. 既有資料包完全兼容＋擴充架構（3 個代碼 Step）

> 既有 v1.0 的 5 份資料包（`data-kings-a.js`, `data-kings-b.js`, `data-kings-c.js`, `data-kings-d.js`, `data-meta.js`：12 王、84 張卡、12 主堡技、24 法令、20 遺物、10 飛升、10 天賦）**全部保留並繼續載入**，v2.0 新增第 6 份資料包 `data-v2.js`！

| Step ID | 目標路徑 | DOC 標題 | 職責 |
| :--- | :--- | :--- | :--- |
| **V2-S07** | `games/kingdom/data-v2.js` | `V2_S07_a1__kingdom_data_v2` | 註冊 `RL_REGISTER("kingdom", "v2_ext", { schemaVersion: 1, wonders: [...4], rainbowCards: [...12], bounties: [...12], enemyBlueprints: [...12] })`（100% 純資料，零函式）。 |
| **V2-S08** | `games/kingdom/engine-core.js` | `V2_S08_a1__kingdom_engine_v2` | 升級核心引擎（保留所有 v1.0 公開 API 並兼容舊存檔）：① 5×5 沙盤＋外圍 `locked` 鎖鏈地塊＋`buyPlot(state, r, c)` 買地（費用隨已購次數遞增：`18 + bought*10`）；② 4 大天然奇觀加成計算；③ `getEnemyKingdomPreview(state)` 生成可見的敵王 3×3/4×4 基地沙盤與本波兵種清單；④ `sabotageEnemyPlot(state, r, c)` 外交破壞／掠奪敵王指定建築；⑤ 彩虹奇蹟卡與懸賞進度推進；⑥ 戰鬥新增 **左主堡實體（具 HP 與 `castCitadelSkillAt(state, x, y)` 定點施放）** 與 **右敵王攻城營寨實體**，並於 `battle.events` 輸出精細事件流（`attack`, `projectile`, `crit`, `kill`, `citadel_cast`, `aura_pulse`）供前端 `RL_JUICE` 播放特效！⑦ `runHeadlessSim` 驗證 200 局（涵蓋 12 王＋買地＋奇觀＋彩虹卡）0 NaN。 |
| **V2-S09** | `games/kingdom/index.html` | `V2_S09_a1__kingdom_ui_v2` | iPad 橫屏旗艦 UI 全面重製（必引 `../../shared/hub-bridge.js`＋6 份資料包＋`engine-core.js`）：① 頂欄嵌入 `RL_BRIDGE.renderBackButton({ ..., mountTo: '#topBarLeft' })` 零遮擋，含年份、愛心、金幣、懸賞進度鈕、偵察敵王鈕、1x/2x/3x、主堡自動/手動、靜音；② 左欄（44% 寬）：**5×5 像素王國沙盤**（全貼 Nano Banana `tiles:*` 草地/石板/鎖鏈/奇觀圖，點鎖鏈格彈出買地確認；已建地塊顯示大張 `44px` 像素建築/兵種＋星級冠＋兵數＋0.7s 鄰格強化金光連線與浮字！）＋下方 **3 張大尺寸燙金羊皮紙卡牌**（貼 `frames:card_*` 底框＋大圖＋彩色數值高亮）；③ 右欄（56% 寬）：頂部 **敵王油彩肖像橫幅**（大頭像 `72px`＋稱號＋本波敵兵圖示清單＋我方/敵方雙延遲殘血條），主戰場 Canvas 繪製 **左端 3 階我方主堡** VS **右端敵王攻城營寨＋飄揚王旗**，支援**手指點戰場任意處發射主堡大招**＋Hitstop＋震動＋Nano Banana 彈幕與爆炸 VFX；④ 「偵察敵王基地」彈窗直接繪製敵王沙盤格與外交破壞按鈕；⑤ `DOMContentLoaded` 後才讀取 `window.KINGDOM_ENGINE` 與 `window.RL_BRIDGE`。 |

---

## 3. 新增 Nano Banana 資產鍵位對照表（`V2-A09`–`V2-A12`）
所有以下鍵位將由 Antigravity 寫入 `assets/kingdom/art-manifest.json`（同時保留原有 v1.0 的 `k01`–`k12`、`citadel`、`bld_*`、`unit_*`、`backgrounds:main`、`ui:title`）：
- `tiles`: `plot_grass`, `plot_stone`, `plot_locked`, `wonder_gold`, `wonder_mana`, `wonder_ruin`, `wonder_hill`, `enemy_camp`, `banner_player`, `banner_enemy`, `road_tile`, `citadel_pad`
- `sprites`（新增補完）: `citadel_lv2`, `citadel_lv3`, `bld_catapult`, `bld_cathedral`, `bld_plague_tower`, `bld_observatory`, `bld_treasure`, `bld_smithy`, `unit_bonedragon`, `unit_paladin`, `unit_assassin`, `unit_corsair`, `unit_chronoguard`, `unit_cleric`, `unit_flamer`, `unit_colossus`
- `vfx`: `vfx_arrow`, `vfx_boulder`, `vfx_coin_rain`, `vfx_fireball`, `vfx_blood_slash`, `vfx_lightning`, `vfx_poison_orb`, `vfx_holy_beam`, `vfx_explosion_1`, `vfx_explosion_2`, `vfx_buff_spark`, `vfx_horn_wave`
- `frames`: `card_common`, `card_rare`, `card_legend`, `card_rainbow`, `enemy_banner`, `btn_gold`

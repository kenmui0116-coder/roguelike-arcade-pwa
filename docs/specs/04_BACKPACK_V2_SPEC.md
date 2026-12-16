# 04_BACKPACK_V2_SPEC — 《行囊激鬥》Pocket Brawl v2.0（iPad 旗艦重製規格）

> **優先順序**：v2.0 第一波（與 Game 3 優先上線）  
> **美術風格**：吉卜力工作室水彩手繪奇幻冒險者工坊（暖紙羊皮卷、縫線皮革袋、柔和自然光影）  
> **市場標竿**：*Backpack Battles 1.0*（iPad 左右對稱雙背包即時戰鬥＋藍/金合成光繩＋拉繩重抽＋寶箱賣出＋寶石鑲嵌＋第 3/10 回合專屬技能＋戰後傷害統計圖表）

---

## 1. 必改痛點與 v2.0 核心目標（對照 v1.0 實機截圖）
1. **戰鬥畫面升級「左右對稱雙背包對決舞台」**：
   - 開戰瞬間商店流暢滑出，iPad 寬屏切換為 **左半場＝我方吉卜力英雄大立繪＋我方完整背包** VS **右半場＝對手大立繪＋對手完整即時運作背包**！
   - 雙方每件武器/食物/藥水/寵物都有獨立冷卻掃描光澤，觸發瞬間 **彈簧跳動（Spring Pop）＋發光**，並從該裝備格子中心發射對應的 **Nano Banana 飛行 VFX（飛劍、箭矢、劇毒瓶、火球、冰錐、治癒星光、護盾環）** 跨越中線擊中對方英雄或裝備！
   - 雙方頂部皆具 **白色延遲殘血條（`RL_JUICE.createGhostBar`）**、耐力條、大號狀態徽章（中毒/灼燒/寒冷/再生/護甲/幸運/吸血/荊棘）。
2. **徹底根治 iPad 頂欄遮字與底欄死區**：
   - `RL_BRIDGE.renderBackButton({ ..., mountTo: '#topBarLeft' })` 嵌入式置於頂欄最左側，絕不壓住「遊俠」或對手名。
   - **商店期底欄**：顯示選中物品詳情、星位條件、合成預覽、`旋轉 90°`、`↩ 復原上一步`、`📖 合成圖鑑`、以及可拖曳/點按的 **「賣出寶箱怪」**。
   - **戰鬥期底欄自動切換**：收起旋轉/售出，換成 **`0.5x / 1x / 2x / 4x` 變速、`暫停/繼續`、疲勞倒數計時、實時 DPS / 護甲 / 中毒統計條**；戰後彈窗附 **「傷害與回復排行長條圖」** 顯示每件裝備貢獻！
3. **徹底消滅單色方塊背包與硬色矩形**：
   - 背包袋格全面貼上 Nano Banana `tiles:bag_*` **縫線皮革／青藤／疾風／鍊金／火焰袋紋理**。
   - 物品不再蓋厚實的純紅/純綠/純藍矩形底塊！改為 **柔和半透明水彩稀有度描邊＋超大填滿格子的立體水彩道具插畫**（附鑲嵌寶石小圖標與冷卻半透明掃描線）。
   - **星位與合成光繩**：選中或拖曳物品時，未啟動星位顯示清晰空心星 `vfx:star_empty`，成功對準有效目標瞬間點亮旋轉金星 `vfx:star_lit`＋連線；凡能與背包/商店物品合成者，拉出 **藍色虛線（可合成）**，相鄰擺好後化為 **閃爍金色麻花光繩（戰後自動融合，並播融合金光爆裂特效！）**。
4. **策略深度 3 大加料**：
   - **寶石鑲嵌系統（Gem Socketing）**：武器/護甲自帶 1–2 個寶石槽，所有 `gem` 類型物品（紅寶石/藍寶石/祖母綠/疾風石/紫水晶/鑽石等）可直接拖進武器或護甲**鑲嵌本體（不佔背包格！）**，依裝備類型賦予暴擊、吸血、劇毒、冰緩、回耐或護甲加成，且支援免費拆下！
   - **第 3＆第 10 回合專屬技能徽章（Skill Badges）**：共 15 張高衝擊力流派被動徽章（3 選 1），徹底打開不同構築上限。
   - **24 位具名有頭像有稱號嘅流派對手＋戰前「VS 對決名片」**：取代單調無臉對手（仍兼容本地 60 幽靈池）。

---

## 2. 既有資料包完全兼容＋擴充架構（3 個代碼 Step）

> 既有 v1.0 的 6 份資料包（`data-classes.js`, `data-items-a/b/c/d.js`, `data-meta.js`：5 職業、10 子職業、12 背包、90 裝備、30 合成、15 AI 流派）**全部保留**，v2.0 新增第 7 份資料包 `data-v2.js`！

| Step ID | 目標路徑 | DOC 標題 | 職責 |
| :--- | :--- | :--- | :--- |
| **V2-S10** | `games/backpack/data-v2.js` | `V2_S10_a1__backpack_data_v2` | 註冊 `RL_REGISTER("backpack", "v2_ext", { schemaVersion: 1, gemEffects: {...}, skillBadges: [...15], namedOpponents: [...24], rarityOddsByRound: [...] })`（100% 純資料，零函式）。 |
| **V2-S11** | `games/backpack/engine-core.js` | `V2_S11_a1__backpack_engine_v2` | 升級核心引擎（保留所有 v1.0 API 並兼容舊存檔）：① 裝備加入 `sockets` 與 `socketGem(run, db, gemUid, targetItemUid)` / `unsocketGem(...)` 寶石鑲嵌與拆除（戰鬥結算自動疊加寶石詞條）；② `pushUndoSnapshot(run)` / `undoLastAction(run)` 商店整理期復原棧（最多 15 步，開戰自動清空）；③ 第 3＆第 10 回合自動觸發 `skillBadgePending` 3 選 1 技能徽章；④ `createBattle` 保留完整 `enemy.board`（含對手全部袋子與裝備座標）及每件裝備的實時 `cooldownProgress`、`triggerCount`、`totalDamage`、`totalBlock`、`totalHeal`、`totalPoison` 統計，並在 `stepBattle` 事件中回傳 `sourceItemUid` 與 `side` 讓前端精準從該裝備格子發射飛行特效！⑤ `findCraftHints(run, db, itemId)` 回傳所有可與該物品合成的「背包中／商店中」配對座標供繪製藍線與金繩；⑥ `runHeadlessSim` 驗證 200 局（全 5 職業＋90 裝備＋寶石鑲嵌＋技能徽章）0 NaN。 |
| **V2-S12** | `games/backpack/index.html` | `V2_S12_a1__backpack_ui_v2` | iPad 橫屏旗艦雙期 UI 重製（必引 `../../shared/hub-bridge.js`＋7 份資料包＋`engine-core.js`）：① 頂欄最左嵌入 `RL_BRIDGE.renderBackButton({ ..., mountTo: '#topBarLeft' })` 零重疊；② **商店期（左 36% 商店櫃檯＋右 64% 大背包）**：吉卜力店主頭像＋**拉繩重抽動效**＋商店稀有度機率條＋商品帶大水彩圖＋**賣出寶箱怪拖曳/點按區**＋**📖 合成圖鑑篩選（高亮目前背包已有材料！）**＋**↩ 復原上一步**；背包全面貼 `tiles:bag_*` 縫線皮革紋理、去除純色矩形背景、顯示 `vfx:star_empty/star_lit` 星位、拉出藍/金合成繩、顯示裝備鑲嵌寶石槽；③ **戰鬥期（100% 寬雙背包對決舞台）**：開戰前 0.6s 彈出雙方吉卜力頭像「VS 名片」；Canvas 左側繪我方背包、右側繪對手背包，每件裝備冷卻掃描＋觸發彈跳＋呼叫 `RL_JUICE` 發射 `vfx:proj_*` 飛越中線對轟＋Hitstop＋雙延遲殘血條；底欄切換為 `0.5x/1x/2x/4x`、暫停、疲勞計時、實時 DPS；戰後彈窗顯示 **融合金光演出** 與 **裝備傷害/護甲/治療統計條**；④ `DOMContentLoaded` 後才讀取 `window.BACKPACK_ENGINE` 與 `window.RL_BRIDGE`。 |

---

## 3. 新增 Nano Banana 資產鍵位對照表（`V2-A13`–`V2-A16`）
以下鍵位將由 Antigravity 寫入 `assets/backpack/art-manifest.json`（同時保留原有 v1.0 的 5 職業、店主、`bag_*`、`ic_*`、`backgrounds:main`、`ui:title`）：
- `tiles`: `bag_cell_leather`, `bag_cell_stamina`, `bag_cell_haste`, `bag_cell_potion`, `bag_cell_flame`, `bag_cell_armor`, `bag_cell_empty`, `bag_cell_locked`
- `vfx`: `proj_slash`, `proj_arrow`, `proj_poison`, `proj_fire`, `proj_ice`, `proj_heal`, `proj_shield`, `proj_lightning`, `star_empty`, `star_lit`, `fusion_burst`, `mimic_chest`, `reroll_rope`, `gem_socket`, `fatigue_skull`, `vs_emblem`
- `sprites`（新增 16 件進階/傳說神裝大圖，減少 90 件裝備借圖重複）: `ic_spear`, `ic_hammer`, `ic_rapier`, `ic_greatsword`, `ic_cloak`, `ic_boots`, `ic_bread`, `ic_chili`, `ic_ham`, `ic_amethyst`, `ic_diamond`, `ic_quiver`, `ic_cauldron`, `ic_lantern`, `ic_cat`, `ic_chalice`
- `sprites`（新增 10 大子職業轉職大徽章＋招牌）: `sub_sniper`, `sub_venom`, `sub_smith`, `sub_thorns`, `sub_alch`, `sub_chef`, `sub_blood`, `sub_frost`, `sub_inferno`, `sub_astral`, `ui_shop_sign`, `ui_wood_frame`

# 03_KINGDOM_SPEC — Game 3《十二王紀元》（Twelve Crowns）規格書

## 1. 遊戲定位與核心體驗
- **靈感與去卡牌化改造**：保留 *9 Kings* 最上癮的「小領地格放置＋同格疊星（Tall Build）＋鄰格光環聯動＋軍團自動對撞＋擊敗敵王掠奪對方兵種池＋主堡主動技＋打破平衡爽感」，但全程採用**「點選查看大字說明 → 點領地格實時預覽鄰格箭頭 → 確認放置」**，完全告別手機長按遮手指痛點。
- **單局時長與耐玩性**：**30–45 分鐘深度單局起步**——**36 年戰役制**（每 6 年大型敵王 Boss 戰、第 36 年終局決戰），通關後可進入**無盡霸業（Year 37+）**，並支援 **10 級飛升難度（Ascension）**與局外王權天賦解鎖。
- **領地擴張與操作佈局**：
  - 起始 **3×3 領地格**，隨年份／法令擴張至 **4×4 → 5×5 → 6×6**。
  - 手機直屏：上戰場 Canvas ＋ 中領地格 ＋ 下三選一選項與外交按鈕；iPad 橫屏：左領地＋選項，右大戰場。
  - 戰鬥支援 **1x / 2x / 3x 倍速**，主堡主動技可設「手動點擊落點」或「自動施放」。

## 2. 12 位國王陣容與精確配額（84 卡 ＋ 12 主堡技）
每位國王嚴格定義 **7 張專屬卡（兵種／光環建築／防禦塔／即時法術）＋ 1 項專屬主堡主動技**（共 **84 張卡 ＋ 12 項主堡技**）：

1. **`k01` 均衡之王（King of Crown）**：騎士／長弓手／投石車／鐵匠鋪／營房／堡壘城牆／戰鼓號令｜主堡技：巨石轟擊
2. **`k02` 鮮血之王（King of Blood）**：血祭狂徒／吸血鬼領主／惡魔祭壇（友軍陣亡永久疊攻）／血池／猩紅尖塔／獻祭儀式／嗜血狂潮｜主堡技：血爆收割
3. **`k03` 黃金之王（King of Greed）**：黃金傭兵／賞金獵手／金庫（每年生息）／印鈔機（燒金轉永久攻速）／商隊驛站／點金塔／重賞徵兵｜主堡技：金幣雨
4. **`k04` 蒸汽科技之王（King of Progress）**：加特林機槍塔／蒸汽機甲／噴火兵／過載線圈（鄰格攻速翻倍）／齒輪工廠／迫擊砲台／工業革命｜主堡技：軌道電磁砲
5. **`k05` 奧術之王（King of Spells）**：秘法導師／元素魔像／閃電塔（連鎖跳躍）／法力尖碑／符文放大器／雙重施法陣／奧術新星｜主堡技：連鎖天雷
6. **`k06` 瘟疫菌王（King of Spores）**：自爆孢子／菌絲巨人／蘑菇培育田（每年增殖單位）／毒霧塔／腐蝕沼澤／寄生瘟疫／孢子爆發｜主堡技：劇毒孢子雲
7. **`k07` 亡靈之王（King of Bones）**：骷髏海／死靈法師／古墓園（戰後召骸疊加）／靈魂收割塔／骨龍巢穴／亡者復甦／靈魂虹吸｜主堡技：死靈震爆
8. **`k08` 巨人石王（King of Stone）**：岩石巨像／巨魔投石手／反傷壁壘／符文採石場／地震塔／泰坦鍛爐／山崩地裂｜主堡技：隕石天降
9. **`k09` 暗影刺客王（King of Shadows）**：影襲刺客（繞後切後排）／幻影分身／暗影公會／毒刃工坊／迷霧祭壇／致命斬殺／暗幕降臨｜主堡技：影刃齊斬
10. **`k10` 聖光教皇王（King of Light）**：聖殿騎士／牧師團／治療聖堂／聖盾祭壇／審判光塔／奇蹟復活／神聖祈禱｜主堡技：聖光審判
11. **`k11` 風暴海盜王（King of Storms）**：登船水手／火砲手／海盜戰艦（艦炮齊射）／藏寶庫（戰勝掉隨機寶箱）／燈塔／掠奪法令／狂風巨浪｜主堡技：艦隊齊射
12. **`k12` 時間星象王（King of Chronos）**：時空守衛／星界射手／日晷塔（加速鄰格冷卻）／星象觀測台（雙倍年份疊層）／時光沙漏／回溯重鑄／時間加速｜主堡技：時空凝滯

## 3. 效能與深度系統規範
- **軍團聚類壓縮（Swarm Clustering）**：單格產兵超過 30 名時，渲染層壓縮為最多 30 個縮放模型（帶 `×N` 數量徽章與等倍血攻），避免後期千軍萬馬掉幀；傷害與血量一律經 `safeNum(..., 0, 0, 1e9)` 防爆。
- **外交與跨池構築（36 年戰役核心）**：
  - 開局對戰 2 位隨機敵王；每勝 1 年從「自己＋當前敵王」共享卡池 3 選 1。
  - **關鍵外交節點**：第 4/10/16/22/28 年觸發外交會議（宣戰新敵王拉入對方神卡池／議和移除棘手敵王／結盟借兵／王室法令 3 選 1）；每 3 年開啟黑市商人購買聖物或土地擴張券。

## 4. 引擎與資料包步驟拆分（S10–S16）

| Step | 產出檔案 | 目標行數 | 內容與驗收配額 |
| :--- | :--- | :--- | :--- |
| **S10** | `games/kingdom/engine-core.js` | ≤ 800 行 | 無 DOM 純邏輯核心：3×3→6×6 領地、Lv.1–Lv.3 疊星、鄰格光環計算、Swarm Clustering 軍團自動對撞模擬、主堡技、外交卡池與 36 年戰役循環、無頭模擬 `runHeadlessSim`、`ENGINE_MANIFEST`、內建 2 王 Vertical Slice 回退資料 |
| **S11 ★** | `games/kingdom/index.html` | ≤ 800 行 | Canvas 戰場＋像素風格小兵對撞＋領地格網格 UI、點選睇詳情→點格即時顯示鄰格加成箭頭、手機直屏／iPad 左右分欄、1x/2x/3x 倍速、Web Audio 音效、串接 `RL_BRIDGE` |
| **S12** | `games/kingdom/data-kings-a.js` | 400–600 行 | `RL_REGISTER("kingdom", "kings_a", ...)`：王 1–3（`k01`–`k03`，精確 21 卡＋3 主堡技） |
| **S13** | `games/kingdom/data-kings-b.js` | 400–600 行 | `RL_REGISTER("kingdom", "kings_b", ...)`：王 4–6（`k04`–`k06`，精確 21 卡＋3 主堡技） |
| **S14** | `games/kingdom/data-kings-c.js` | 400–600 行 | `RL_REGISTER("kingdom", "kings_c", ...)`：王 7–9（`k07`–`k09`，精確 21 卡＋3 主堡技） |
| **S15** | `games/kingdom/data-kings-d.js` | 400–600 行 | `RL_REGISTER("kingdom", "kings_d", ...)`：王 10–12（`k10`–`k12`，精確 21 卡＋3 主堡技） |
| **S16** | `games/kingdom/data-meta.js` | 400–600 行 | `RL_REGISTER("kingdom", "meta", ...)`：24 張王室法令、20 件黑市聖物、36 年外交事件表、10 級飛升詞條、10 項局外王權天賦與無盡縮放參數 |

## 5. `ENGINE_MANIFEST` 預期契約（S10 須匯出並由 QA 凍結）
- `gameId: "kingdom"`, `schemaVersion: 1`
- `triggers`: `["onPlace", "onLevelUp", "onYearStart", "onBattleStart", "onTick", "onAttack", "onAllyDeath", "onEnemyDeath", "onYearEnd", "onCitadelCast"]`
- `effects`: `spawnSquad`, `buffAdjacent`, `buffSelfPermanent`, `dealAoeDamage`, `chainDamage`, `healAllies`, `grantShield`, `applyPoison`, `applySlow`, `applyThorns`, `lifesteal`, `gainGold`, `goldToAtkSpeed`, `summonOnDeath`, `grantRandomLoot`, `expandGrid`, `cloneSquad`
- `stats`: `["hp", "atk", "atkSpeed", "range", "moveSpeed", "count", "armor", "critRate", "cdr"]`
- `quotas`: `{ kings: 12, cardsPerKing: 7, citadelSkills: 12, decrees: 24, relics: 20, ascensions: 10, metaTalents: 10 }`
- `customEffects`: `["backlineAssassinate", "timeFreezeField", "doubleYearGrowth", "resurrectFallen", "recastSpellEcho"]`

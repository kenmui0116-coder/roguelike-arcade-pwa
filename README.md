# Roguelike Arcade PWA｜四合一肉鴿遊樂場

專為 iPhone 與 iPad 打造的離線 PWA 四合一 Roguelite 合集，部署於 GitHub Pages（同源快取以 `rla-` 前綴完全隔離）。

- **1.《霓虹清道夫》（Cyber Survivor）**：賽博霓虹無盡生存割草，支援直屏單手與橫屏雙手，5 機體・16 主動武器・14 被動・12 超武進化。
- **2.《微光地窖》（Torchbound）**：暗黑像素回合制地牢，4 職業・12 層 4 生態系＋無盡深淵・點格尋路遇敵自動停。
- **3.《十二王紀元》（Twelve Crowns）**：12 位國王（84 專屬卡＋12 主堡技）・36 年戰役外交掠奪・3×3→6×6 九宮格建城自動戰。
- **4.《行囊激鬥》（Pocket Brawl）**：5 職業＋10 子職業・12 功能袋・90 件多形狀裝備・30 條合成公式・7×5 黃金網格與本地幽靈對手。

## 開發與自動化 QA
- 生成 `sw.js`：`npm run build:sw`
- 執行單步 QA：`node scripts/qa-runner.mjs --input <exported.txt> --expected-step S01 --expected-attempt 1 --expected-rev 3 --expected-path games/survivor/engine-core.js`
- 全套規格書見 `docs/specs/`。

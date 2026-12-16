# 05_NANO_BANANA_ART_SPEC — Nano Banana 美術插畫與精靈圖集生成規格書（A01–A08）

> 本文件專門指導 Gemini 呼叫 **Nano Banana 生圖工具** 產出全合集的封面插畫、角色／國王立繪、物件精靈圖集與場景底圖。
> **核心原則**：高視覺衝擊、統一畫風、純色底圖集一次出多圖，下載／存入 Drive `20_ART_ASSETS/` 後由 Antigravity 自動執行 `scripts/process-art.py` 切圖、去背、壓縮為輕量 WebP 並寫入 `art-manifest.json`。

## 通用生圖鐵律（請嚴格套用於所有精靈圖集）
1. **封面與背景圖**：無任何文字（NO text, NO logo, NO watermark），比例 `16:9`（封面）或 `9:16`／`16:9`（場景底圖，暗調低干擾以便前景彈幕／角色清晰可讀）。
2. **角色／國王／物件精靈圖集（Sprite Sheets）**：
   - 必須嚴格指定 **均勻網格（如 2×3、3×4、4×4）**，每格大小完全一致、物件置中留 15% 邊距。
   - **禁止畫格線、禁止寫文字或編號**。
   - **統一純平底色**：暗黑系角色用純綠底 `#00FF00`（便於精準去背），亮色系物件用純黑底 `#000000` 或純白底 `#FFFFFF`（四角純色無漸層）。
3. **交付方式**：Gemini 用 Nano Banana 生出圖片後，使用者下載或直接存入 Drive 資料夾 `Roguelike_Arcade_Inbox/20_ART_ASSETS/`，檔名依下表前綴命名（如 `A01_hub_survivor.png`），或隨意放進對應遊戲子資料夾由 Antigravity 自動歸類。

---

## 美術任務清單（A01–A08）

### A01｜PWA 大廳 4 隻遊戲主視覺封面（4 張 16:9 橫幅插畫）
1. **`A01_hub_survivor.png`**（16:9）
   - Prompt：`Vibrant cyberpunk roguelite action game key art banner, sleek futuristic neon cyan and magenta combat mech firing orbital laser beams against glowing mechanical drone swarms in a dark cyber grid arena, dramatic lighting, crisp high-contrast indie game art style, NO text, NO logo, NO UI.`
2. **`A01_hub_dungeon.png`**（16:9）
   - Prompt：`Atmospheric dark fantasy pixel-art roguelike dungeon key art banner, hooded adventurer holding a warm glowing orange torch inside ancient mossy stone catacombs with mysterious glowing runes, treasure chest and lurking shadow monsters in the fog, rich warm amber and deep indigo palette, crisp modern HD-2D indie game style, NO text, NO logo.`
3. **`A01_hub_kingdom.png`**（16:9）
   - Prompt：`Epic stylized fantasy-meets-steampunk kingdom builder auto-battler key art banner, grand golden citadel atop a 3x3 fortress plateau with medieval knights, arcane lightning towers, and steampunk gatling turrets clashing against rival pixel-styled armies below, vibrant royal gold and violet sky, crisp indie strategy game illustration, NO text, NO logo.`
4. **`A01_hub_backpack.png`**（16:9）
   - Prompt：`Cozy vibrant fantasy alchemist workshop and adventurer backpack key art banner, open leather grid backpack packed tightly with glowing enchanted swords, sparkling ruby gems, bubbling emerald potions, roasted food and golden stars radiating synergy magic on a warm wooden tavern table, crisp stylized indie game illustration, NO text, NO logo.`

---

### A02｜Game 1《霓虹清道夫》機體＋Boss 精靈圖集 & 賽博競技場底圖
1. **`A02_survivor_mechs_2x3.png`**（1:1 或 3:2，嚴格 **2 列 × 3 欄**，對應 `m01, m02, m03, m04, m05, b01`）
   - Prompt：`Top-down 2D game sprite sheet arranged in a strict uniform 2 rows by 3 columns grid with equal cells, NO grid lines, NO text, solid flat pure #00FF00 chroma green background. Cyberpunk neon sci-fi style, bold clean silhouettes, glowing neon accents. Row 1: (1) sleek cyan vanguard combat mech, (2) magenta twin-blade stealth assassin mech, (3) yellow hexagonal drone-carrier mech. Row 2: (4) crimson heavy fortress tank mech, (5) violet chronos phase-mage mech, (6) massive terrifying red-and-black biomechanical eye megaboss.`
2. **`A02_survivor_bg_arena.png`**（1:1 可平鋪暗底）
   - Prompt：`Top-down dark cyberpunk virtual arena floor texture, deep obsidian slate #080c14 with subtle dark teal circuit traces and faint geometric hex tiles, very low contrast dark background suitable for bright neon bullets on top, NO characters, NO text.`

---

### A03｜Game 1 敵人與獎勵圖示精靈圖集（2×3 格）
1. **`A03_survivor_enemies_2x3.png`**（嚴格 **2 列 × 3 欄**，對應 `enemy_basic, enemy_fast, enemy_tank, enemy_elite, shrine, chest`）
   - Prompt：`Top-down 2D cyberpunk game sprite sheet in a strict uniform 2 rows by 3 columns grid, NO grid lines, NO text, solid flat pure #00FF00 chroma green background. Row 1: (1) small red mechanical spider drone, (2) sharp orange fast interceptor dart bot, (3) bulky purple armored cyber golem. Row 2: (4) glowing violet elite cyber sentinel with energy halo, (5) eerie neon crimson cyber curse altar shrine, (6) glowing gold and cyan futuristic supply loot chest.`

---

### A04｜Game 2《微光地窖》4 職業＋2 Boss 精靈圖集 & 地牢底圖
1. **`A04_dungeon_chars_2x3.png`**（嚴格 **2 列 × 3 欄**，對應 `cls_warrior, cls_rogue, cls_mage, cls_summoner, boss_mid, boss_final`）
   - Prompt：`Crisp 32-bit HD pixel art dark fantasy roguelike sprite sheet in a strict uniform 2 rows by 3 columns grid, NO grid lines, NO text, solid flat pure #00FF00 chroma green background. Centered full-body front-facing characters with warm torch rim lighting. Row 1: (1) armored knight warrior with kite shield and broadsword, (2) hooded rogue assassin with twin glowing daggers, (3) arcane mage with glowing crystal staff. Row 2: (4) dark necromancer summoner with floating skull spirits, (5) giant toxic mushroom spore guardian mid-boss, (6) towering eldritch void dragon final boss.`
2. **`A04_dungeon_bg_stone.png`**（1:1 暗石磚底圖）
   - Prompt：`Top-down dark fantasy dungeon ancient cobblestone floor texture, moody charcoal stone slabs with tiny moss cracks and subtle warm vignette, low-contrast dark floor suitable as tile backdrop, NO characters, NO text.`

---

### A05｜Game 3《十二王紀元》12 位國王頭像圖集（一次 3×4 格出齊 12 王！）
1. **`A05_kingdom_12kings_3x4.png`**（嚴格 **3 列 × 4 欄**，對應 `k01` 至 `k12`）
   - Prompt：`Stylized fantasy-and-steampunk strategy game character portrait sheet in a strict uniform 3 rows by 4 columns grid, NO grid lines, NO text, solid flat pure #00FF00 chroma green background. Expressive bust portraits of 12 distinct rival monarchs wearing crowns, clean bold ink outlines and vibrant colors. Row 1: (1) Noble golden armored King of Crown, (2) Pale gothic crimson vampire King of Blood, (3) Jeweled merchant King of Greed with gold coins, (4) Goggled brass steampunk inventor King of Progress. Row 2: (5) Glowing blue arcane wizard King of Spells, (6) Bioluminescent fungal mushroom King of Spores, (7) Skeletal lich necromancer King of Bones, (8) Craggy granite titan King of Stone. Row 3: (9) Masked violet ninja King of Shadows, (10) Radiant haloed paladin Pope King of Light, (11) Tricorne-hat storm pirate Admiral King of Storms, (12) Celestial clockwork astrolabe King of Chronos.`

---

### A06｜Game 3 建築與兵種精靈圖集（3×4 格）& 戰場底圖
1. **`A06_kingdom_units_3x4.png`**（嚴格 **3 列 × 4 欄**，對應 `citadel, unit_knight, unit_archer, unit_vamp, unit_mech, unit_mage, unit_skeleton, unit_titan, bld_tower, bld_altar, bld_forge, bld_cannon`）
   - Prompt：`Charming crisp pixel-art medieval-meets-steampunk strategy game sprite sheet in a strict uniform 3 rows by 4 columns grid, NO grid lines, NO text, solid flat pure #00FF00 chroma green background. Row 1: (1) grand castle citadel fortress, (2) armored silver knight, (3) green ranger archer, (4) crimson winged vampire. Row 2: (5) brass steampunk combat mech, (6) glowing blue wizard, (7) skeleton warrior, (8) huge stone golem titan. Row 3: (9) arcane lightning watchtower, (10) demonic blood sacrifice altar, (11) glowing blacksmith forge, (12) bronze pirate ship cannon.`
2. **`A06_kingdom_bg_battlefield.png`**（16:9 戰場草地石磚底圖）
   - Prompt：`Top-down stylized 2D pixel-art medieval kingdom battlefield terrain, soft muted olive-green meadow on left transitioning to dusty battleground plain on right with subtle stone path, clean readable low-noise ground texture for tiny pixel armies, NO units, NO buildings, NO text.`

---

### A07｜Game 4《行囊激鬥》5 職業立繪圖集 & 工坊木桌底圖
1. **`A07_backpack_classes_2x3.png`**（嚴格 **2 列 × 3 欄**，對應 `c_ranger, c_berserker, c_alchemist, c_reaper, c_pyromancer, shopkeeper`）
   - Prompt：`Vibrant stylized fantasy RPG portrait sprite sheet in a strict uniform 2 rows by 3 columns grid, NO grid lines, NO text, solid flat pure #00FF00 chroma green background. Expressive cartoon-fantasy adventurers with warm shading. Row 1: (1) emerald elf ranger with bow, (2) fierce horned berserker blacksmith with hammer, (3) quirky alchemist chef with goggles and potions. Row 2: (4) hooded amethyst reaper with scythe, (5) fiery red pyromancer mage with flame crown, (6) cheerful stout goblin merchant shopkeeper.`
2. **`A07_backpack_bg_tavern.png`**（16:9 工坊木桌底圖）
   - Prompt：`Top-down cozy warm dark oak wooden workbench tabletop texture in a medieval fantasy alchemist shop, subtle wood grain and soft warm candlelight vignette around edges, clean low-clutter surface for placing a backpack grid on top, NO items, NO text.`

---

### A08｜Game 4 核心裝備與寶石精靈圖集（4×4 格）
1. **`A08_backpack_items_4x4.png`**（嚴格 **4 列 × 4 欄**，對應 `icon_sword, icon_dagger, icon_axe, icon_bow, icon_staff, icon_shield, icon_armor, icon_helm, icon_potion_hp, icon_potion_poison, icon_banana, icon_cheese, icon_gem_ruby, icon_gem_sapphire, icon_whetstone, icon_pet_dragon`）
   - Prompt：`Crisp vibrant stylized 2D fantasy RPG inventory icon sprite sheet in a strict uniform 4 rows by 4 columns grid, NO grid lines, NO text, solid flat pure #00FF00 chroma green background. Bold readable silhouettes with clean dark outlines. Row 1: hero broadsword, curved poison dagger, twin battleaxe, emerald longbow. Row 2: glowing crystal magic staff, spiked iron tower shield, golden plate armor, horned viking helmet. Row 3: red health potion flask, bubbling green poison vial, bright yellow banana, wedge of golden cheese. Row 4: glowing ruby gem, glowing sapphire gem, glowing whetstone sharpening rock, cute baby fire dragon pet.`

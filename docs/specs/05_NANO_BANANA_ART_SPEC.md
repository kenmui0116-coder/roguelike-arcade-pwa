# 05_NANO_BANANA_ART_SPEC — 全視覺 4 套獨立畫風 Nano Banana 生圖總聖經（A01–A12）

> 本文件專門指導 Gemini 呼叫 **Nano Banana 生圖工具** 產出全合集 **100% 視覺主體素材**（涵蓋大廳封面、標題主視覺、UI 面板底紋、場景底圖、角色／12 王立繪、敵人／Boss、武器／建築／裝備精靈圖集）。
> **四大遊戲強制鎖定 4 套截然不同美術風格**，絕不撞風；生成後存入 Google Drive `Roguelike_Arcade_Inbox/20_ART_ASSETS/`，由 Antigravity 以 `scripts/process-art.py` 全自動切圖、去背、轉輕量 WebP 並生成 `art-manifest.json`。

---

## 四大遊戲鎖定畫風憲章（Art Direction Pillars）

| 遊戲 | 專屬畫風 | 色彩與筆觸特徵 |
| :--- | :--- | :--- |
| **Game 1｜《霓虹清道夫》** | **日系賽博動漫 × 街機霓虹線條風** | 深黑電路底、高飽和青／品紅／電黃光暈、銳利日漫機甲線稿、未來感金屬 HUD |
| **Game 2｜《微光地窖》** | **暗黑哥德手繪水墨風（*Darkest Dungeon* 質感）** | 濃厚黑墨排線與強陰影、暖橘火把逆光、古舊羊皮紙 UI、粗獷硬派暗黑魔物 |
| **Game 3｜《十二王紀元》** | **華麗油彩紋章立繪（12 王）＋ 16-bit 復古像素精靈（戰場）** | 12 位國王用中世紀油畫金框紋章立繪；戰場建築與千軍萬馬用極致清晰可愛 16-bit 像素精靈 |
| **Game 4｜《行囊激鬥》** | **歐美手繪水彩繪本 × 吉卜力溫暖奇幻工坊風** | 溫暖木桌與水彩厚塗質感、飽滿色彩、柔和手繪墨線，每件裝備擺入背包如實體工藝品 |

---

## 通用生圖鐵律（切圖零失誤關鍵）
1. **嚴禁文字**：所有圖片一律 `NO text, NO letters, NO numbers, NO logo, NO watermark`。
2. **均勻網格精靈圖集（Sprite Sheets）**：必須 `strict uniform R rows by C columns grid, equal-sized cells, NO grid lines, NO borders, centered subject inside each cell with generous margin`。
3. **純綠底去背（Chroma Green `#00FF00`）**：所有角色／敵人／建築／物件圖集統一指定 `solid flat pure #00FF00 chroma green background, zero shadows on background, zero gradient`，確保 `process-art.py` 一鍵乾淨去背無殘邊。

---

## 12 套全視覺生圖清單（A01–A12）

### A01｜PWA 大廳 4 張主視覺橫幅封面（16:9，四種畫風一眼分明）
1. **`A01_hub_survivor.png`**（16:9）
   - Prompt：`Japanese cyberpunk anime mecha action game key art banner, sharp cel-shaded ink lines, sleek neon cyan and magenta combat mecha unleashing an orbital plasma beam against swarms of glowing mechanical drones over a dark circuit grid city, high-contrast arcade energy, NO text, NO logo, NO UI.`
2. **`A01_hub_dungeon.png`**（16:9）
   - Prompt：`Darkest Dungeon inspired gothic hand-inked dark fantasy roguelike key art banner, heavy black ink crosshatching and dramatic chiaroscuro shadows, hooded adventurer holding a blazing orange torch inside ancient stone catacombs surrounded by looming ink-shadow monsters and a glowing cursed altar, NO text, NO logo.`
3. **`A01_hub_kingdom.png`**（16:9）
   - Prompt：`Charming crisp 16-bit HD pixel art kingdom builder auto-battler key art banner, grand golden castle citadel on a tiled fortress plateau flanked by medieval knights, arcane lightning towers and brass steampunk gatling turrets clashing with tiny rival pixel armies across a sunny battlefield, vibrant royal gold and violet sky, NO text, NO logo.`
4. **`A01_hub_backpack.png`**（16:9）
   - Prompt：`Warm hand-painted Studio Ghibli inspired watercolor and gouache fantasy storybook key art banner, open stitched leather adventurer backpack on a candlelit oak workshop table packed tightly with painted broadswords, glowing ruby gems, emerald potions, golden bananas and radiating synergy stars, cozy tactile craft illustration, NO text, NO logo.`

---

### Game 1《霓虹清道夫》— 日系賽博動漫 × 霓虹線條風（A02–A04）

#### A02｜Game 1 標題主視覺 ＋ 競技場底圖 ＋ 賽博 UI 面板底紋
1. **`A02_survivor_title.png`**（9:16 豎版標題海報）
   - Prompt：`Vertical Japanese cyberpunk anime mecha key art poster, heroic sleek neon-cyan vanguard combat mech standing amidst electric magenta sparks and dark cybernetic monoliths, bold anime cel-shading and dramatic rim light, open dark space near top and bottom for UI buttons, NO text, NO logo.`
2. **`A02_survivor_bg_main.png`**（1:1 競技場暗底）
   - Prompt：`Top-down dark cyberpunk anime virtual arena floor texture, deep midnight navy #070b14 with faint dark cyan hexagonal circuit patterns and subtle recessed tech panels, very low contrast dark surface so bright neon projectiles pop clearly, NO characters, NO text.`
3. **`A02_survivor_ui_panel.png`**（16:9 UI 金屬框底紋）
   - Prompt：`Sleek dark Japanese sci-fi mecha HUD frame texture, brushed gunmetal dark navy metal plate with thin glowing cyan and magenta beveled corner brackets and faint scanline grid, clean empty dark center for text overlay, NO text, NO numbers.`

#### A03｜Game 1 機體／Boss 圖集 ＋ 敵人／祭壇／寶箱圖集
1. **`A03_survivor_mechs_2x3.png`**（嚴格 **2 列 × 3 欄**，對應 `m01, m02, m03, m04, m05, b01`）
   - Prompt：`Top-down Japanese cyberpunk anime mecha sprite sheet in a strict uniform 2 rows by 3 columns grid, equal cells, NO grid lines, NO text, solid flat pure #00FF00 chroma green background, bold anime ink outlines and neon glow. Row 1: (1) sleek cyan vanguard mech, (2) magenta twin-blade stealth assassin mech, (3) yellow hexagonal drone-carrier mech. Row 2: (4) crimson heavy armored fortress mech, (5) violet chronos phase-mage mech, (6) colossal biomechanical crimson-and-black eye megaboss.`
2. **`A03_survivor_enemies_2x3.png`**（嚴格 **2 列 × 3 欄**，對應 `enemy_basic, enemy_fast, enemy_tank, enemy_elite, shrine, chest`）
   - Prompt：`Top-down Japanese cyberpunk anime enemy and prop sprite sheet in a strict uniform 2 rows by 3 columns grid, equal cells, NO grid lines, NO text, solid flat pure #00FF00 chroma green background, crisp cel-shaded outlines. Row 1: (1) red spider cyber drone, (2) orange razor-wing interceptor bot, (3) bulky purple cybernetic golem. Row 2: (4) violet glowing elite sentinel with energy wings, (5) ominous crimson neon cyber curse shrine obelisk, (6) glowing gold-and-cyan futuristic evolution supply chest.`

#### A04｜Game 1 武器／超武／插件核心圖示圖集（4×4）
1. **`A04_survivor_weapons_4x4.png`**（嚴格 **4 列 × 4 欄**，對應 `w01..w16` 全部 16 把主動武器！）
   - Prompt：`Japanese cyberpunk anime sci-fi weapon icon sprite sheet in a strict uniform 4 rows by 4 columns grid, equal cells, NO grid lines, NO text, solid flat pure #00FF00 chroma green background, crisp cel-shaded neon glow icons. Row 1: cyan pulse laser rifle, magenta orbiting plasma core, yellow arc-lightning emitter, neon green scatter plasma shotgun. Row 2: crimson homing micro-missile pod, glowing cyber boomerang blade, orange proximity laser mine, hovering twin assault drone. Row 3: high-power railgun beam cannon, expanding shockwave nova ring, cryo frost emitter, flamethrower thermal lance. Row 4: gravity vortex launcher, dual cyber katana blades, sonic disruptor wavegun, orbital satellite strike beacon.`

---

### Game 2《微光地窖》— 暗黑哥德手繪水墨風（A05–A07）

#### A05｜Game 2 標題主視覺 ＋ 哥德地牢石磚底圖 ＋ 羊皮紙 UI 底紋
1. **`A05_dungeon_title.png`**（9:16 豎版哥德水墨海報）
   - Prompt：`Vertical Darkest Dungeon style gothic hand-inked dark fantasy poster, heavy black ink shadows and dramatic crosshatching, weary armored knight holding a warm flickering amber torch before a cavernous gothic stone archway with glowing runes, dark open space top and bottom for UI, NO text, NO logo.`
2. **`A05_dungeon_bg_main.png`**（1:1 哥德暗石地磚）
   - Prompt：`Top-down gothic hand-inked dark fantasy dungeon cobblestone texture, heavy ink linework on weathered dark slate flagstones with subtle moss cracks and deep charcoal tones, low contrast floor backdrop for bright torchlit sprites, NO characters, NO text.`
3. **`A05_dungeon_ui_panel.png`**（16:9 暗黑羊皮紙＋鐵釘 UI 底紋）
   - Prompt：`Dark gothic fantasy aged weathered parchment panel framed by tarnished wrought-iron gothic corners and rivets, hand-inked Darkest Dungeon style shading, clean dark-brown readable center for stats overlay, NO text, NO symbols.`

#### A06｜Game 2 四職業＋2 Boss 水墨精靈圖集 ＋ 地牢怪物／互動體圖集
1. **`A06_dungeon_chars_2x3.png`**（嚴格 **2 列 × 3 欄**，對應 `cls_warrior, cls_rogue, cls_mage, cls_summoner, boss_mid, boss_final`）
   - Prompt：`Darkest Dungeon style hand-inked gothic dark fantasy character sprite sheet in a strict uniform 2 rows by 3 columns grid, equal cells, NO grid lines, NO text, solid flat pure #00FF00 chroma green background, heavy black ink linework and warm torch rim lighting. Row 1: (1) grim knight warrior with battered shield and broadsword, (2) hooded rogue assassin with twin daggers, (3) gaunt arcane mage with glowing runic staff. Row 2: (4) hooded necromancer summoner with floating skull wisp, (5) towering grotesque toxic mushroom spore guardian mid-boss, (6) eldritch horned void dragon final boss.`
2. **`A06_dungeon_mobs_3x4.png`**（嚴格 **3 列 × 4 欄**，對應 `mob_rat, mob_goblin, mob_skeleton, mob_slime, mob_mushroom, mob_spider, mob_golem, mob_imp, prop_chest, prop_altar, prop_anvil, prop_stairs`）
   - Prompt：`Darkest Dungeon style hand-inked gothic fantasy monster and dungeon prop sprite sheet in a strict uniform 3 rows by 4 columns grid, equal cells, NO grid lines, NO text, solid flat pure #00FF00 chroma green background, heavy black ink shadows. Row 1: giant plague rat, hunched cave goblin, tattered skeleton warrior, acidic dark slime. Row 2: venomous spore mushroom beast, cavernous giant spider, molten dwarven iron golem, horned abyssal shadow imp. Row 3: iron-bound treasure chest, glowing bloodstone sacrifice altar, glowing dwarven blacksmith fusion anvil, spiral stone dungeon stairwell.`

#### A07｜Game 2 裝備／藥水／捲軸／遺物水墨圖集（4×4）
1. **`A07_dungeon_items_4x4.png`**（嚴格 **4 列 × 4 欄**，對應 `item_sword, item_axe, item_dagger, item_staff, item_armor, item_shield, item_ring, item_amulet, pot_hp, pot_mp, pot_poison, scroll_fire, scroll_tp, scroll_map, relic_torch, relic_skull`）
   - Prompt：`Darkest Dungeon style hand-inked gothic RPG inventory icon sprite sheet in a strict uniform 4 rows by 4 columns grid, equal cells, NO grid lines, NO text, solid flat pure #00FF00 chroma green background, heavy black ink outlines with warm amber and crimson highlights. Row 1: notched longsword, heavy battleaxe, curved bone dagger, arcane crystal staff. Row 2: gothic plate armor, iron kite shield, ruby signet ring, runic bone amulet. Row 3: crimson healing flask, cobalt mana flask, emerald venom vial, burning wax-sealed fire scroll. Row 4: glowing blue teleport scroll, rolled ancient map scroll, everburning iron torch relic, cursed gilded skull relic.`

---

### Game 3《十二王紀元》— 華麗油彩紋章 12 王 ＋ 16-bit 像素精靈戰場（A08–A10）

#### A08｜Game 3 標題主視覺 ＋ 16-bit 像素戰場底圖 ＋ 皇室紋章 UI 面板底紋
1. **`A08_kingdom_title.png`**（9:16 豎版油彩×像素史詩海報）
   - Prompt：`Vertical epic fantasy-and-steampunk royal strategy game poster, grand golden crown floating over a blazing medieval fortress citadel with pixel-styled knights, lightning wizards and steampunk gatling towers arrayed in battle, dramatic twilight gold and purple sky, dark open space top and bottom for UI, NO text, NO logo.`
2. **`A08_kingdom_bg_main.png`**（16:9 16-bit 像素戰場底圖）
   - Prompt：`Top-down crisp 16-bit pixel art medieval kingdom battlefield background, lush muted olive-green grassy territory grid plain on left meeting a sunlit dusty cobblestone battleground on right with tiny decorative grass tufts, clean readable low-noise ground texture for pixel armies, NO units, NO buildings, NO text.`
3. **`A08_kingdom_ui_panel.png`**（16:9 皇家金紋石板 UI 底紋）
   - Prompt：`Ornate medieval royal heraldic UI panel texture, deep royal indigo slate background bordered by fine gilded gold filigree corners and tiny corner crowns, clean dark center for readable strategy stats, NO text, NO numbers.`

#### A09｜Game 3 **12 位國王華麗油彩紋章立繪頭像（3×4 一次出齊全部 12 王！）**
1. **`A09_kingdom_12kings_3x4.png`**（嚴格 **3 列 × 4 欄**，對應 `k01` 至 `k12`）
   - Prompt：`Rich classical oil-painted fantasy and steampunk royal portrait sheet in a strict uniform 3 rows by 4 columns grid, equal cells, NO grid lines, NO text, solid flat pure #00FF00 chroma green background. Expressive dramatic bust portraits of 12 distinct crowned monarchs with regal brushwork and vibrant lighting. Row 1: (1) noble golden armored King of Crown, (2) pale gothic crimson vampire King of Blood, (3) jeweled opulent merchant King of Greed with gold coins, (4) brass-goggled steampunk inventor King of Progress. Row 2: (5) glowing sapphire arcane wizard King of Spells, (6) bioluminescent fungal mushroom King of Spores, (7) skeletal crowned lich King of Bones, (8) craggy granite titan King of Stone. Row 3: (9) masked violet shadow ninja King of Shadows, (10) radiant haloed paladin Pope King of Light, (11) tricorne storm pirate Admiral King of Storms, (12) celestial clockwork astrolabe King of Chronos.`

#### A10｜Game 3 16-bit 像素建築／防禦塔／軍團兵種精靈圖集（4×4）
1. **`A10_kingdom_sprites_4x4.png`**（嚴格 **4 列 × 4 欄**，對應 `citadel, bld_barracks, bld_forge, bld_altar, bld_vault, bld_gatling, bld_arcanetower, bld_ship, unit_knight, unit_archer, unit_vamp, unit_mech, unit_mage, unit_spore, unit_skeleton, unit_titan`）
   - Prompt：`Crisp charming 16-bit pixel art medieval-and-steampunk strategy game sprite sheet in a strict uniform 4 rows by 4 columns grid, equal cells, NO grid lines, NO text, solid flat pure #00FF00 chroma green background, sharp pixel outlines. Row 1: grand castle citadel, wooden barracks, glowing blacksmith forge, demonic blood altar. Row 2: golden treasure vault, brass steampunk gatling turret, glowing blue lightning tower, armed pirate warship. Row 3: silver armored knight, green archer, winged crimson vampire, brass steam combat mech. Row 4: arcane wizard, glowing mushroom sporeling, skeleton soldier, massive stone golem titan.`

---

### Game 4《行囊激鬥》— 歐美水彩手繪繪本 × 吉卜力溫暖奇幻工坊風（A11–A12）

#### A11｜Game 4 標題主視覺 ＋ 溫暖木桌工坊底圖 ＋ 5 職業＋商人水彩立繪圖集
1. **`A11_backpack_title.png`**（9:16 豎版水彩繪本海報）
   - Prompt：`Vertical warm Studio Ghibli inspired watercolor and gouache fantasy adventure poster, charming leather backpack overflowing with glowing swords, potions, roasted food and shimmering stars on an old wooden alchemy table lit by warm lantern light, clean breathing space top and bottom for UI, NO text, NO logo.`
2. **`A11_backpack_bg_main.png`**（16:9 溫暖木桌工坊底圖）
   - Prompt：`Top-down hand-painted watercolor and gouache warm dark oak wooden workbench tabletop texture in a cozy medieval fantasy alchemist shop, soft wood grain and gentle warm amber lantern glow vignette around borders, clean calm background for placing a backpack grid on top, NO items, NO text.`
3. **`A11_backpack_classes_2x3.png`**（嚴格 **2 列 × 3 欄**，對應 `c_ranger, c_berserker, c_alchemist, c_reaper, c_pyromancer, shopkeeper`）
   - Prompt：`Hand-painted watercolor and gouache storybook fantasy RPG character portrait sheet in a strict uniform 2 rows by 3 columns grid, equal cells, NO grid lines, NO text, solid flat pure #00FF00 chroma green background. Expressive cozy storybook adventurers with warm brush textures. Row 1: (1) emerald elf ranger with wooden bow, (2) fierce horned berserker blacksmith with glowing hammer, (3) quirky alchemist chef with brass goggles and bubbling flask. Row 2: (4) hooded amethyst reaper with crescent scythe, (5) fiery red pyromancer mage with flame crown, (6) cheerful stout goblin merchant shopkeeper.`

#### A12｜Game 4 裝備／食物／藥水／寶石／背包袋水彩雙圖集（2 張 4×4 = 32 款核心高頻手繪圖示！）
1. **`A12_backpack_gear_4x4.png`**（嚴格 **4 列 × 4 欄**，對應 `ic_sword, ic_herosword, ic_dagger, ic_axe, ic_bow, ic_staff, ic_scythe, ic_pan, ic_shield, ic_armor, ic_helm, ic_gloves, bag_leather, bag_stamina, bag_fanny, bag_potion`）
   - Prompt：`Hand-painted watercolor and gouache fantasy RPG equipment icon sprite sheet in a strict uniform 4 rows by 4 columns grid, equal cells, NO grid lines, NO text, solid flat pure #00FF00 chroma green background, soft ink outlines and tactile painted shading. Row 1: wooden practice sword, gleaming golden hero broadsword, curved venom dagger, twin-headed battleaxe. Row 2: emerald recurve bow, glowing crystal wizard staff, dark amethyst reaper scythe, cast-iron frying pan. Row 3: reinforced round wooden shield, golden plate breastplate, horned iron helmet, leather fighter gloves. Row 4: stitched brown leather pouch, bright yellow stamina pouch, green speed fanny pack, violet alchemist belt pouch.`
2. **`A12_backpack_consumables_4x4.png`**（嚴格 **4 列 × 4 欄**，對應 `ic_pot_hp, ic_pot_poison, ic_pot_mana, ic_pot_hero, ic_banana, ic_garlic, ic_cheese, ic_pineapple, ic_berry, ic_herb, ic_ruby, ic_sapphire, ic_emerald, ic_whetstone, ic_pet_dragon, ic_pet_goobert`）
   - Prompt：`Hand-painted watercolor and gouache fantasy RPG food, potion, gem and pet icon sprite sheet in a strict uniform 4 rows by 4 columns grid, equal cells, NO grid lines, NO text, solid flat pure #00FF00 chroma green background, vibrant delicious storybook painting style. Row 1: red healing potion bottle, bubbling green poison vial, glowing blue mana bottle, golden legendary elixir. Row 2: ripe yellow banana, braided white garlic bulb, wedge of golden swiss cheese, spiky tropical pineapple. Row 3: cluster of glowing blueberries, bundle of healing green herbs, faceted glowing ruby gem, faceted glowing sapphire gem. Row 4: faceted glowing emerald gem, grey blacksmith whetstone rock, cute baby fire dragon pet, adorable bouncy green slime jelly pet.`

# 06_V2_NANO_BANANA_ART_SPEC — v2.0 全視覺 100% Nano Banana 補完生圖手冊

> **總則**：所有圖片皆使用 Gemini 內建 **Nano Banana** 生成高解析 PNG，並直接上傳至 Google Drive `Roguelike_Arcade_Inbox/20_ART_ASSETS/`（或 `10_SUBMISSIONS/`），由 Antigravity 自動去背、精準切格並壓縮為 512px/1080p 高清 WebP 掛載至遊戲。  
> **去背鐵律**：凡屬「精靈表 / 特效表 / 卡框 / 物件表」，一律強制純色亮綠背景 **`solid flat #00FF00 chroma green background, no drop shadow on background, no text, no numbers, no grid borders, evenly spaced uniform grid`**；凡屬「無縫地磚 / 縫線袋格（Tileset）」，每格須填滿方格繪製不留白邊（Antigravity 會用 `--keep-bg --no-pad` 切割）。

---

## 第一優先波次：Game 3《十二王紀元》v2.0（`V2-A09`–`V2-A12`）

### `V2-A09`｜王國沙盤地塊與奇觀 Tileset（3 行 × 4 列 = 12 格｜`4:3`）
- **檔名**：`V2_A09_kingdom_tiles_3x4.png`
- **切圖參數（Antigravity）**：`--group tiles --rows 3 --cols 4 --keep-bg --no-pad --sprite-size 384`
- **Keys**：`plot_grass,plot_stone,plot_locked,wonder_gold,wonder_mana,wonder_ruin,wonder_hill,enemy_camp,banner_player,banner_enemy,road_tile,citadel_pad`
- **Nano Banana Prompt**：
  > 16-bit SNES/GBA high-detail pixel art top-down strategy game terrain tile sheet, strictly arranged in an exact 3 rows by 4 columns uniform square grid (12 full-bleed square tiles touching seamlessly, no gaps, no text, no labels). Row 1: (1) lush sunlit medieval meadow grass plot with tiny wildflowers, (2) warm cobblestone royal courtyard plot, (3) mist-shrouded locked frontier territory with iron chains and wax seal on dark grass, (4) glittering golden ore vein mine tile. Row 2: (5) glowing cyan arcane mana spring fountain tile, (6) ancient mossy stone battlefield ruins tile, (7) elevated rocky archer cliff high-ground tile, (8) dark crimson spiked enemy war siege camp tent with bonfire. Row 3: (9) royal blue-and-gold fluttering kingdom war banner on cobblestone, (10) crimson-and-black enemy war banner on scorched earth, (11) dirt-and-cobble medieval marching road tile, (12) grand royal marble citadel foundation tile. Crisp pixel edges, vibrant warm indie strategy palette like 9 Kings and Into the Breach.

### `V2-A10`｜王國進階建築、主堡進化與高階兵種補完表（4 行 × 4 列 = 16 格｜`1:1`）
- **檔名**：`V2_A10_kingdom_units_bld_4x4.png`
- **切圖參數**：`--group sprites --rows 4 --cols 4 --sprite-size 512`
- **Keys**：`citadel_lv2,citadel_lv3,bld_catapult,bld_cathedral,bld_plague_tower,bld_observatory,bld_treasure,bld_smithy,unit_bonedragon,unit_paladin,unit_assassin,unit_corsair,unit_chronoguard,unit_cleric,unit_flamer,unit_colossus`
- **Nano Banana Prompt**：
  > 16-bit high-detail pixel art medieval-fantasy strategy sprite sheet, strictly arranged in an exact 4 rows by 4 columns uniform grid, every icon centered inside its cell with generous margin, on a completely solid flat #00FF00 bright chroma green background, no grid lines, no ground shadows, no text, no letters. Row 1: (1) fortified tier-2 royal stone citadel fortress with gold flags, (2) grand tier-3 imperial golden-domed castle citadel with arcane spires, (3) wooden siege catapult tower, (4) radiant white-and-gold cathedral building. Row 2: (5) toxic glowing mushroom plague watchtower, (6) celestial brass-and-blue star observatory tower, (7) overflowing golden royal treasury vault, (8) glowing medieval blacksmith forge with chimney smoke. Row 3: (9) winged skeletal bone dragon unit, (10) radiant golden armored paladin knight, (11) hooded dark purple shadow assassin with twin daggers, (12) pirate corsair captain with cutlass. Row 4: (13) golden hourglass chrono-guard warrior, (14) white-robed holy cleric healer with staff, (15) steampunk brass flamethrower soldier, (16) massive mossy stone colossus golem. Bold readable silhouettes, crisp pixel art.

### `V2-A11`｜王國戰場投射物與主堡大招 VFX 表（3 行 × 4 列 = 12 格｜`4:3`）
- **檔名**：`V2_A11_kingdom_vfx_3x4.png`
- **切圖參數**：`--group vfx --rows 3 --cols 4 --sprite-size 384`
- **Keys**：`vfx_arrow,vfx_boulder,vfx_coin_rain,vfx_fireball,vfx_blood_slash,vfx_lightning,vfx_poison_orb,vfx_holy_beam,vfx_explosion_1,vfx_explosion_2,vfx_buff_spark,vfx_horn_wave`
- **Nano Banana Prompt**：
  > 16-bit vibrant pixel art combat VFX and projectile sprite sheet, strictly arranged in an exact 3 rows by 4 columns uniform grid, centered icons with padding, on a completely solid flat #00FF00 bright chroma green background, no text, no grid lines. Row 1: (1) glowing golden volley arrow pointing right with motion trail, (2) flaming siege boulder meteorite, (3) falling shower of sparkling gold coins, (4) blazing orange fireball projectile pointing right. Row 2: (5) crimson crescent blood sword slash arc, (6) jagged cyan chain lightning bolt, (7) bubbling purple-and-amber venom orb, (8) radiant golden holy light pillar impact. Row 3: (9) bright pixel explosion flash frame 1, (10) expanding fiery smoke blast ring frame 2, (11) golden upward star upgrade buff sparkle burst, (12) golden royal war horn soundwave shockring. High contrast, punchy arcade VFX.

### `V2-A12`｜王國燙金羊皮紙卡框與 UI 面板件（2 行 × 3 列 = 6 格｜`3:2`）
- **檔名**：`V2_A12_kingdom_frames_2x3.png`
- **切圖參數**：`--group frames --rows 2 --cols 3 --sprite-size 512`
- **Keys**：`card_common,card_rare,card_legend,card_rainbow,enemy_banner,btn_gold`
- **Nano Banana Prompt**：
  > Rich classical oil-painted medieval fantasy UI frames and card borders sheet, strictly arranged in an exact 2 rows by 3 columns uniform grid, completely solid flat #00FF00 bright chroma green background outside each frame, no text, no letters, no numbers. Row 1: (1) ornate bronze-trimmed dark parchment vertical card frame with empty dark interior, (2) ornate royal sapphire-and-silver vertical card frame with empty interior, (3) ornate gilded gold-and-ruby legendary vertical card frame with crown emblem at top. Row 2: (4) iridescent prismatic rainbow-gold miracle card frame glowing with celestial filigree, (5) wide dark-crimson gilded enemy king battle banner plaque frame, (6) beveled ornate medieval gold-trimmed wooden action button plate. Painterly AAA indie strategy UI craftsmanship.

---

## 第一優先波次：Game 4《行囊激鬥》v2.0（`V2-A13`–`V2-A16`）

### `V2-A13`｜吉卜力縫線背包袋底格紋理表（2 行 × 4 列 = 8 格｜`2:1`）
- **檔名**：`V2_A13_backpack_cells_2x4.png`
- **切圖參數**：`--group tiles --rows 2 --cols 4 --keep-bg --no-pad --sprite-size 256`
- **Keys**：`bag_cell_leather,bag_cell_stamina,bag_cell_haste,bag_cell_potion,bag_cell_flame,bag_cell_armor,bag_cell_empty,bag_cell_locked`
- **Nano Banana Prompt**：
  > Studio Ghibli cozy hand-painted watercolor and gouache fantasy inventory bag cell textures, strictly arranged in an exact 2 rows by 4 columns uniform square grid (8 full-bleed square tiles, no gaps, no text, no labels). Row 1: (1) warm stitched tan leather backpack pocket square tile with brass corner rivets, (2) woven sage-green vine and leaf stamina pouch square tile, (3) sky-blue wind-embroidered canvas haste pocket square tile, (4) soft lavender velvet alchemist potion pocket square tile. Row 2: (5) warm terracotta ember-stitched fireproof pouch square tile, (6) riveted iron-trimmed sturdy armor pouch square tile, (7) subtle warm wooden workbench recessed slot tile, (8) darker aged oak wood locked grid slot with faint brass corner brackets. Soft painterly brushstrokes, cozy tactile workshop feel like Backpack Battles meets Ghibli.

### `V2-A14`｜工坊戰鬥飛行 VFX、星位與互動道具表（4 行 × 4 列 = 16 格｜`1:1`）
- **檔名**：`V2_A14_backpack_vfx_4x4.png`
- **切圖參數**：`--group vfx --rows 4 --cols 4 --sprite-size 384`
- **Keys**：`proj_slash,proj_arrow,proj_poison,proj_fire,proj_ice,proj_heal,proj_shield,proj_lightning,star_empty,star_lit,fusion_burst,mimic_chest,reroll_rope,gem_socket,fatigue_skull,vs_emblem`
- **Nano Banana Prompt**：
  > Studio Ghibli warm hand-painted watercolor and ink game VFX and UI icon sheet, strictly arranged in an exact 4 rows by 4 columns uniform grid, centered icons with padding, completely solid flat #00FF00 bright chroma green background, no text, no letters, no grid lines. Row 1: (1) gleaming curved silver sword slash swoosh pointing right, (2) feathered wooden archer arrow flying right with wind trail, (3) tossed glowing purple venom flask with splashes, (4) cozy orange-gold magical fireball flying right. Row 2: (5) crystalline sky-blue frost icicle shard pointing right, (6) warm sparkling golden-pink healing heart & leaves aura, (7) translucent golden protective shield ripple ring, (8) crackling amber-blue arcane spark bolt. Row 3: (9) delicate dark-brass hollow star socket outline, (10) brilliantly glowing golden filled synergy star with rays, (11) radiant golden-and-turquoise alchemy crafting fusion starburst, (12) cute wooden treasure mimic chest open-mouthed for selling items. Row 4: (13) braided hemp tavern shop reroll pull-rope with brass tassel, (14) ornate round brass gem socket ring bezel, (15) moody purple hourglass-and-skull battle fatigue emblem, (16) crossed golden swords storybook battle crest emblem (no letters). Warm ink outlines, charming gouache painting.

### `V2-A15`｜進階裝備與傳說融合成品補完表（4 行 × 4 列 = 16 格｜`1:1`）
- **檔名**：`V2_A15_backpack_gear2_4x4.png`
- **切圖參數**：`--group sprites --rows 4 --cols 4 --sprite-size 512`
- **Keys**：`ic_spear,ic_hammer,ic_rapier,ic_greatsword,ic_cloak,ic_boots,ic_bread,ic_chili,ic_ham,ic_amethyst,ic_diamond,ic_quiver,ic_cauldron,ic_lantern,ic_cat,ic_chalice`
- **Nano Banana Prompt**：
  > Studio Ghibli hand-painted watercolor and ink fantasy equipment and food item icons, strictly arranged in an exact 4 rows by 4 columns uniform grid, centered isolated objects with padding, completely solid flat #00FF00 bright chroma green background, no text, no shadows on background, no grid lines. Row 1: (1) flaming iron-tipped spear, (2) dwarf blacksmith forging hammer, (3) ornate gleaming silver dueling rapier, (4) radiant celestial golden greatsword. Row 2: (5) midnight-blue hooded shadow cloak, (6) silver-winged traveler leather boots, (7) crusty golden garlic bread loaf, (8) roasted glowing red chili pepper. Row 3: (9) sizzling smoked honey ham steak, (10) faceted glowing purple amethyst gem, (11) sparkling starlight white diamond gem, (12) ranger leather quiver with four-leaf clover charm. Row 4: (13) bubbling copper alchemist cauldron, (14) eerie glowing purple soul lantern, (15) adorable calico treasure cat peeking from coin pouch, (16) ornate golden celestial abundance chalice overflowing with light. Lush storybook watercolor texture, crisp ink outlines.

### `V2-A16`｜10 大子職業轉職大徽章與工坊招牌表（3 行 × 4 列 = 12 格｜`4:3`）
- **檔名**：`V2_A16_backpack_subclasses_3x4.png`
- **切圖參數**：`--group sprites --rows 3 --cols 4 --sprite-size 512`
- **Keys**：`sub_sniper,sub_venom,sub_smith,sub_thorns,sub_alch,sub_chef,sub_blood,sub_frost,sub_inferno,sub_astral,ui_shop_sign,ui_wood_frame`
- **Nano Banana Prompt**：
  > Studio Ghibli hand-painted watercolor fantasy class specialization emblems and workshop wooden signs, strictly arranged in an exact 3 rows by 4 columns uniform grid, centered isolated medallions with padding, completely solid flat #00FF00 bright chroma green background, no text, no letters, no grid lines. Row 1: (1) golden eagle-eye bow medallion, (2) coiled viper fang poison brooch, (3) blazing anvil and hammer blacksmith crest, (4) steel-thorn spiked war shield badge. Row 2: (5) glass distillation alembic alchemy emblem, (6) golden chef ladle and spice pot medallion, (7) crimson wax-sealed blood grimoire crest, (8) crystalline eternal frost core amulet. Row 3: (9) roaring phoenix ember flame sigil, (10) glowing starlight crystal fortune orb, (11) cozy carved wooden tavern workshop hanging plaque (blank wood surface, no text), (12) ornate stitched leather and brass storybook tooltip frame with empty cream center. Warm hand-painted Ghibli gouache style.

---

## 第二波次預告（待 Game 3 & Game 4 上線驗收後啟動）
- **Game 1《霓虹清道夫》v2.0**：`V2-A01`（16 格彈幕/斬擊/爆炸 VFX）、`V2-A02`（14 格被動插件大圖標）、`V2-A03`（12 格超武終極圖標＋補給箱/磁鐵/經驗水晶）、`V2-A04`（賽博霓虹卡框＋圓形發光技能鍵＋寶箱輪盤底圖）。
- **Game 2《微光地窖》v2.0**：`V2-A05`（16 格 4 生態地磚＋2.5D 石牆＋木門＋壁燈）、`V2-A06`（16 格陷阱＋水/油/火/毒/冰地形＋哥德奇遇互動點）、`V2-A07`（12 格戰鬥 VFX＋敵人意圖徽章＋8 職業技圖標）、`V2-A08`（哥德雕花鐵砧/商店/奇遇橫幅插畫）。

# mAsh

A small browser cousin of **Ash**. It borrows Ash's biomes, elements, creatures, folklore beings, flora and per-tier descriptors, and keeps SortCraft's engine: WebGL, a seeded infinite world, and host-run multiplayer by invite code.

You wake as a Shadow beneath the great Ash, with no memory. It's a browser RPG about exploring outward, collecting and sorting. The world is generated from a seed and grows forever in every direction. Biomes get stranger, deadlier and richer the farther you go from the Trunk, ring by ring.

**Rated 16+:** fantasy violence and blood (blood can be switched off in Settings).

## New in 0.30.29
- Interface mode: touch controls appear only in a phone browser's mobile mode. "Desktop site" (or `?desktop`) gets the desktop interface laid out at a desktop width (1280 px). Settings → General → Interface picks Automatic, Desktop or Touch; `?touch` / `?desktop` are remembered and `?auto` forgets them.

## New in 0.30.28
- The Spellbook (Y) is rebuilt: the Dekeract (left, a Realm × Rank × Level cube of your spells), the Triquetra (middle, opened by the arrow on the Dekeract's right edge) and the Realms of Creation (right, hidden by the arrow on its left edge).
- Weave a spell on the Triquetra's three knots (realm, rank, level), drag arrows between knots, set its Mana or Blood cost (range, duration, area, potency), then Memorize it or Write it Down as a Spell Scroll item. Scrolls can be given to anyone; they can learn or cast them only with the realms open at the ranks the spell needs.
- Spells cast from the hotbar (drag them from the Dekeract's list). Classic spells and spells woven on the crafting dial sit in the Dekeract too.

## New in 0.30.27
- Console `realm [name | all] [1–5 | +n | open | lock]`: list realm ranks, or open a realm and set or raise its rank for testing.

## New in 0.30.26
- Typing in the crafting dial's name field stays in the field (the keys no longer move your character); Enter or Escape leaves the field.

## New in 0.30.25
- Hole sounds are quieter (the distant gnawing most of all).
- The crafting bowl splits by ring: the outer ring (Form) takes the main material; turning the second ring (the item's second part, e.g. the grip) or the third ring off Blank opens a compartment of the bowl for that part's material. On Blank the part is made of the main material (an all-iron blade has an iron grip). With the + layers, the Fourth part ring opens a fourth compartment; Measure needs no material (and now holds Folded, Quenched and Infused). The Element ring for material crafts moved to the outer + layer.
- Realms start locked and open the first time you craft anything that includes them (Spellbook, Y).
- Wizardry gifts are passive magic bonuses (Mana Flow, Spell Thrift, Attunement, Deep Well, Spell Force, Quick Casting, Blood Thrift, Inner Ward, Echo). The old Wizardry spells are classic spells in the Spellbook, each needing the realm ranks of its Triquetra build.
- Beta lock: `python3 tools/beta.py . VERSION codes.json OUT [--new N]` builds an encrypted Beta tree that only opens with a Beta Tester code. Keep codes.json private.

## New in 0.30.24
- Enter on a hole sends your nearest Nisse there: it walks over, goes down out of sight (no name tag) and the hole glows in the Nisse's own light until it climbs out with ore.
- Stylised trees (Sveppwood mushrooms, charred, dead and glowing trees) follow Tuning → Tree and rock size, stand 25% bigger than a tile at the default, and sort by row, so you walk behind them.

## New in 0.30.23
- **Click to select:** clicking a creature, person or structure selects it and opens a small panel beside it: **Speak With**, **Attack**, **Move**, **Enter** (enter or use a place), **Offer Tribute** (greyed out where they don't apply). Aggressive creatures are still attacked straight away, and empty ground still walks. Tribute to an animal offers it food; to a person, an item of your choice (remembered by their tradition); at a place, an item left there.
- **Your first Nisse gets a random name**, and the first meeting is an **encounter**: one statement at a time, with Continue ▸.
- **Speak with your Nisse** any time (click it → Speak With) and ask: who it is, how to name it (and name it there and then), what it eats, how to set it to work, where to go next, the Elder Ashling, Felix, the start points.
- **Dropped things** (pickups and piles) are drawn 40% smaller.
- **Fix:** trees no longer wear the Branch bark (canopies whose leaf texture was layer 20 or higher shared the Branch's shader flag).
- **Official address** set: `https://odo123445.github.io/mobileAsh/`.

## New in 0.30.22 — build integrity and verification
- **Files can't be changed on the way:** every script and stylesheet tag in `index.html` and `crafting/rings.html` carries an `integrity` fingerprint (SHA-384), so the browser refuses any file that differs by a single byte from what was published. A Content-Security-Policy lets code run only from the game's own site. PeerJS now ships with the game (`js/vendor/`), so nothing is fetched from another site.
- **Official and current:** at start-up (and every 30 minutes) the game fetches the published `build.json`, never from cache, and compares its root fingerprint with this copy's (`js/buildid.js`). The badge beside the version (title screen, Escape menu, Co-op session) reads **Verified build** (with the time), **Newer build published** (reload), **Unofficial copy (identical files)**, **Unverified copy**, or **Official site unreachable**. A page left open over a day is asked to reload.
- **Co-op: the host checks every guest:** each guest sends its build fingerprint; a guest whose build doesn't match the published one (or the host's, if that can't be fetched) is turned away with the reason (`SC.BUILD_POLICY='refuse'` in `js/config.js`), or let in and marked with `'mark'`. Co-op session lists each player's build status.
- **Set the official address** in `js/config.js` (`SC.OFFICIAL_URL`, e.g. `'https://yourname.github.io/mash/'`). Left empty, any `*.github.io` address counts as official.
- **Publishing:** run `python3 tools/integrity.py` after any change and before uploading, or the browser will refuse the changed files. Every zip from here on has it run already.
- Limits: a downloaded copy can be edited to remove its own checks; the host-side check is what keeps an edited guest out of other people's worlds. Images and sounds are covered by the build fingerprint, not by the browser's per-file check.

## New in 0.30.21
- **Norse typeface** (the supplied Norse.otf) for every heading, tab and title, the crafting shack included.
- **Body and look removed**, with its Appearance window. Body type is now in Settings → Character.
- **Settings:** the first tab is **Character**: nickname, body type, the Save journal (autosave, exports, load, save now), **Achievements** and **Player metrics**, the last three in folded sections. **General** joins Overview and Gameplay in four folded sections (Look and world, Play and convenience, Gameplay rules, Accessibility). **Tuning** is the last tab; Save journal and Tuning are gone from the Escape menu's rail.
- **Co-op session:** your role, the seed, the players with each link's round-trip time (direct or relay), how the session is secured, and an **invite link** (`?join=CODE`) that opens mAsh, fills in the code and joins once a character is chosen.
- **Encounter portraits** show the creature or person you meet, drawn from their own sprite at the art's full resolution (whole-number scaling only).
- **Crafting:** the Alignment readout and log are part of **Item being crafted**; the **Rings** panel is gone; Turn or Thread, how many rings, and dial sound are in Settings → Tuning → Crafting. Empty the bowl and Classic crafting sit above Make, which stays in view.
- **Character screen:** hovering worn gear shows its full tooltip.
- **Bag tooltips** for gear gain a **Compared with equipped** column: what you wear there and how each stat would change.
- **Inventory:** Inspect stays inside its frame; bag cells are the hotbar's size (42 px); Show (All, Gear, Food and potions…) is a dropdown left of Sort; Quick-stack, Sort, Rows, Arrange and the rest sit at the bag's foot. The **▸** on the Bag's right edge widens it over Inspect with a side column holding **Squeeze** and the **Materials** ledger (bag plus nearby containers); the **◂** on the Compendium's left edge widens it over Inspect.
- **Icon textures:** fungi, herbs, flowers, minerals and fauna parts get a seeded surface pattern from their name (spots, gills, rings, scales, veins, speckles, strata, stripes), and spoiled or cultured food shows mould or a culture sheen, so items that share a shape read apart.

## New in 0.30.20
- **Quick-craft (Shift+K, or Quick-craft in the key links):** a small window like the Quick bag for disposable things. Four kinds (Bag, Ammo, Snack, Tool), then four rows: **Type** (Pouch/Satchel/Pack; Arrows/Throwing darts/Sling stones; Trail cake/Jerky/Herb wrap; Torches/Hatchet/Pick), **Material** (the primary material), **Binding** (bag thread, arrow fletching binding, torch rope, tool lashing, snack binder) and **Element** (any realm, for 1 Heartsap). No Process step. Shafts and hafts take 1 Wood or Twigs. Items get the usual Level from their materials and carry your name; they can't be imbued. The old crafting window keeps its full list of forms.
- **Separate windows fixed:** with HUD → Separate windows, windows such as the Journal, Quests, Map, Spells and Inventory no longer open off-screen at the top left after the full-screen menu has been used.
- **Updates and Events** keeps the last 60 seconds of events, growing up to twice its height and then scrolling, and stays up 2 s longer (11 s). Game events no longer go to the chat box; chat keeps what people say and social notices.
- **New tuning defaults** from your 31 Dec report: Branch bark size 1.5 tiles, canopy cell 7 tiles, sun patches 4–10 tiles with edge sharpness 0.05, Seamglow density 0.12; engine: ground texture 1.5 tiles, at most 80 sun patches.
- **World map:** one fixed level of detail (half as many contour lines, sampled every 8 tiles), built once and simply scaled when you zoom, so zooming no longer rebuilds it. You can't zoom out past 0.5 px per tile any more; Whole world shows the rings overview.

## New in 0.30.19 — the rest of Ash's road to co-op, as far as mAsh lacked it
- **Population cycles (Ash v0.31.0):** every species rises and falls per region (96 × 96 tiles) on a seeded 6–14 real-day cycle; predators trail their prey by a quarter cycle. Hunting one species hard thins it there, recovering over about a day. Fewer spawn points refill while a species is low. F5 → `pop` shows the creatures around you and where their cycles stand. Tuning: Population cycles, cycle length, swing.
- **UI Stress (Ash v0.33.0):** F5 → `uistress` fills the bag past full, gives an item a very long name, fills every hotbar slot, piles on conditions and 40 events, steps through the interface scales, flicks through every menu tab twice, and prints the slowest frame of each step. `uistress undo` puts everything back.
- **Expert and Master training is a training encounter (roadmap step 5):** a trainer sets three trials of the profession; pass two to take the title. Each trial passes at 45%, +3% per skill level above the threshold, +1% per 5 points of the profession's attribute. Fall short and half the fee comes back.
- Already in mAsh: Blood rites (spells sealed from a Blood bowl are paid in Health), the affinity meter over a fed animal, and Item Level 1–800 on crafted items.

## New in 0.30.18 — Ash v0.29.0's survival and combat rules, the parts mAsh still lacked
- **Wind-ups with ground markers:** every creature blow winds up (0.6 s, longer for big creatures) with a red marker filling on the tile it will land on. Step off the tile in time and it misses ("dodged"). Tuning → Creature wind-up (0 turns it off).
- **Limits on hard control:** Stunned and Petrified last about 1 s, then you shrug off all hard control for 5 s. Double-tap a direction key to twist free early (the dodge).
- **Hold position (H):** while held, clicks turn you to face the spot instead of walking; you still strike a creature next to you.
- **Hold or toggle:** Settings → Gameplay → Accessibility makes Shift (compare) and H (hold position) toggles instead of held keys.
- **Two animals and one follower** can be out at once (choose them in the Companions window; animals still join only at camp). **No Nisse cap**: hunger limits them.
- **While dead you walk as your Haming's spirit animal**, translucent, instead of a Shadow-tinted body.
- Already in mAsh from earlier builds: the cold and heat ladders, the Grave Pole, a rescuer for every climate, resistance rolls per the GDD (fortune left out of creature hits), WASD movement.

## New in 0.30.17
- **Branches wear the Ash bark** (Ash_Bark_small_trans). The grain follows each Branch's direction, and the cut-out cracks show the green and orange Heartsap glow scrolling outward from the Trunk. The same bark is used for Branch tiles on the minimap. Settings → Tuning → Branch bark size (2.5 tiles per repeat) sets the scale.

## New in 0.30.16
- **Journal: Record.** The middle column has three buttons, Diary, Traditions and Record. The Record lists every event, one line each (pickups, crafting, fights, travel, the Nisse...), newest first, with category filters (Hide combat in one click) and a search. It is kept per character and world. The Updates and Events box has a **Record** button that opens it.
- **Journal: Quests** is the new left column (leads, jobs, what you've finished); **Names and clues** moves to the right.
- **Inventory:** no Equipped column (gear stays on the Character tab). Bag on the left, Inspect in the middle, the **Compendium** on the right, so you can drag collectables straight onto it. In the Bag, the buttons sit at the top, then the weight box ending with **Current Bag:** and the bag in use. The **Materials** summary sits at the foot of Inspect and adds materials in containers within 6 tiles.
- **Crafting** reaches the foot of the screen, so the right-hand panels show in full; the dial sits 10% lower, clear of the profession bar. The hotbar steps aside while Crafting is open; the Health and Mana orbs stay for dragging Blood and Mana.
- **Health and Mana orbs** are now the two halves of the logo's taijitu: Health the bottom-left half, Mana the top-right, with Z and X in each half's hollow.

## New in 0.30.15
- **New characters wake at a start point:** a new character (or one entering a world for the first time) wakes beside one of the four start points round the Trunk, picked from the world and the character's name. The Nisse is trapped in a tree near where you wake. Camp and the Elder Ashling stay where they were and show on the map.
- **The Trunk on the World map** is filled solid dark brown across its rings, explored or not; only tunnels you have walked show through in light brown.
- Fix: while the map is still drawing, a coarse placeholder no longer spills past its own square.

## New in 0.30.14
- **Crafting: Reset panels button** above the dial, beside Undo. It puts every panel back to its starting size and place and returns the dial to 1.25×. The Undo, Reset panels, − and + buttons now stay on one line.

## New in 0.30.13
- **Raakomage window at 1.4×:** the card table opens 40% larger. On small screens it is kept inside the window and scrolls if it has to. Tablut and the Pastimes lobby keep their size.

## New in 0.30.12
- **Slime trails hug the screen's sides:** trails keep their painted shape at any window size. Trails toward Conditions, the player panel (vitals, and the Character, Bag and Inventory links) and Health grow from the left edge; trails toward every other part of the HUD are mirrored and grow from the right edge.

## New in 0.30.11
- **Full-screen windows fill the browser's width:** the menu still scales to fit the height, then widens to the window's width, and every plate and panel spreads and widens with it. Settings → Tuning → Stretch menu to width (0 brings back the 1440 × 900 stage).
- **Key places on the World map**, shown and labelled whether or not you have explored them: the Camp, the Elder Ashling, the tree with the trapped Nisse (until you free it), and the four start points (Calgacus at the North one). When one is outside the view, an arrow at the map's edge points to it, with its name.

## New in 0.30.10
- **Crafting rings:**
  - The runes are gone. Each word now sits at the top of its space with a small icon beneath that shows what it is: elements (☀ Light, 🔥 Fire, ❄ Frost…), forms, measures and targets.
  - Long words shrink to fit their slot.
  - The rings are lighter, and the words are black, with a dark glow when chosen.

## New in 0.30.9
- **Crafting screen:**
  - **Panels:** drag a panel by its title to move it, and by its bottom-right corner to size it. The layout is kept between sessions; Reset layout (in Rings) puts everything back.
  - **Dial:** it sits behind the panels at 1.25× its old size. − and + above it scale it in 0.25 steps (0.5× to 2.5×), and the size is kept.
  - **Labels:** the words on the rings are 1.8× larger, and the runes a little larger.
  - **Undo** (above the dial, or Ctrl+Z) takes back the last turn of a ring or change of the number of rings.
- **Drop** replaces Discard in the Inventory and the Quick bag. The item goes onto a pile on the ground in front of you, or the nearest free tile, as a plain brown heap with odd shapes showing. A heap holds up to 16 stacks of anything and grows as you add to it. Open it like any pile to take things back; an empty heap disappears.
- **Chopping:** chopping a tree now takes 3 seconds, like digging. Your character strikes the tree about every 0.7 s, leaning into each stroke, and chips fly. Moving stops it.

## New in 0.30.8
- **Crafting tab, laid out as Ash's crafting shack screen** (`crafting/shack30.css`, `shack30.js`):
  - A rail of material filters on the left.
  - **Item being crafted:** picture, name (the name is given to what you make), bowl, Form, Element and Step, and Make · Enter.
  - **Materials** as tiles with item icons, with Blood and Mana first.
  - **Professions** above the dial: Weapon, Armour and Tool Smith, Alchemist, Botanist. Alchemist and Botanist stay locked until initiation; Expert abilities are locked below.
  - **Workshop:** the chosen profession's stations, whether one is close by, and Step outside.
  - **Rings:** Turn or Thread, 3, 5 or 7, Empty the bowl, Sound. **Alignment** with a log, and the **Mortar** (placeholder).
- **Crafted pop-up:** when a craft finishes, a card shows what was made, its stats, and where it went (your bag, stacked, the Compendium, or carried over a full bag), with Show in inventory.
- **Containers:** a chest, crate or pile now opens with the full Inventory, the container laid over the Inspect column. Fixes the small bag window drawing its cells shifted to the right after the full Inventory had been open.
- **Menu and keys:**
  - Character is the first tab, then Inventory.
  - **I** opens the full Inventory and **B** the Quick bag; Shift+B is still the handpan. Music has no key now; open it from its tab.
  - Traditions has no hotkey. It is the Journal's middle column: a button at the top swaps it with the Diary.
- **Right-click an empty tile** to turn and face it.
- **? help:** every window and HUD element has a ? (HUD ones show while the pointer is over them) that explains what it is and how to use it. The crafting panels have their own. Settings → Tuning → Help buttons.

## New in 0.30.7
- **Tents:** clicking a tent's door flap from up to 3 tiles away (in front of it) takes you straight in, without walking to it first.
- **Placing things:** a chest, crate, barrel or wardrobe now has a **Place** button in the Inventory and the Quick bag. Press it, then click any free tile within 4 tiles to set the item down there. A ghost of the item follows the cursor, green where it fits and red where it doesn't, and the log gives the reason (too far, solid, occupied, inside the Trunk, a creature, water). Right-click or Esc cancels. Inside a tent, Place still sets it on the floor tile you face.

## New in 0.30.6
- **The first hours** (lines from "Ash: story craft for subplots and quests"):
  - A new character wakes a few steps from a tree where the first Nisse is trapped. You hear scratching inside it as you come near.
  - Click the tree (or press Space beside it) to free the Nisse. No tool is needed for now; this stands in for the GDD's Trunk tunnel and first tool.
  - Once free, it hesitates, follows you by its own choice, names itself, explains what Nisse are, and tells how Felix came.
  - After that, it comments the first time you meet each thing: clean water, a fire or bench (Rest and bind), bark and twigs (Nisse food), the Crafting dial, leaving the Trunk (cold), coming back from death, ring 6, Calgacus, creatures, tradition folk, wayposts, ways down, ore holes, Branches, Grave Poles, fungi and the night.
  - Traditions (H) → Hints can reread everything it has said, or turn the hints off.
- **Time:** seasons follow the moon (GDD 26 Dec 2026). A year of four seasons runs from new moon to new moon, about 7.4 real days per season, with midwinter at the new moon and midsummer at the full moon. The date shows under the clock as "Summer, day 7", plus Ragnarök while it lasts. There is no year number until a reckoning is learned, which mAsh doesn't have yet. Flora growth, eras and Ragnarök keep their real-calendar timing.
- **Nisse work spot:** Character tab → Nisse → **Gather here** sets the spot a Nisse gathers around, and **Around me** clears it. On the World map, right-click → **Nisse: gather here** sets it for all working Nisse, and the map shows the spot with its range.
- **Holes:** a worked hole rests for 30 s (it was 10 minutes) and shrinks to half size while resting. The host's own player sees the shrinking; other players see holes at full size (placeholder).
- **Piles:** a pile opens as "Pile", described as "A collection of items that have been left on the ground."

## New in 0.30.5
- **Hole sound:** the mining holes have their own sound (Itens_15, mono OGG, 16 KB, `audio/sfx/sfx_hole.ogg`). You hear it from the nearest hole, louder as you near (about once every 1.7 s), when you send a Nisse down with Space, and when one of your Nisse goes down a hole or climbs out.

## New in 0.30.4
- **Slime-mould alert trails, the new design** (`js/slime30.js`, `img/slime/`):
  - When an event touches part of the HUD, the painted trail whose end lies nearest it plays. The first half fades in (250 ms), crossfades to the last half (700 ms), holds (600 ms) and dries away (900 ms), with a faint lime glow round the screen's edges.
  - The pack's twelve 1920 × 1080 PNGs (2.5 MB) are cropped to each trail and saved as WebP, 106 KB in all. The edge glow is drawn by CSS instead of being baked into every image.
  - Settings → Tuning → Slime trails (0) brings back the old drawn strands.

## New in 0.30.3
- **World map (M) as a vector relief map** (`js/vmap30.js`; decided 19 Dec 2026):
  - Built only from explored ground. Biome areas are filled in their colours on parchment, with smooth curves for coastlines, biome borders and relief contours, and Branches as green strokes.
  - Each block of ground is turned into curves once and cached, so later redraws only rescale it. Blocks get coarser as you zoom out and are built a few at a time, only while the map is open. A redraw takes about 1 ms, even zoomed out over everything to ring 8.
  - Region and whole-world views (26 rings drawn evenly, tier rings dashed, explored ground as a speck). Layers: the surface or any stratum you've explored.
  - Markers: the Trunk, ring lines, start points, seats, wayposts, dungeon entrances, stairs, forges, statues, outposts, holes, Grave Poles, your bound place, companions and players.
  - Custom pins: right-click explored ground to place one with a label, colour and icon. Drag to move, right-click to edit or remove.
  - The side panel lists your pins (click one to go there), explored area, cursor position and how travel works. Space returns to you.
  - Tuning → Vector relief map switches back to the painted map.
- **Nisse work holes:** a Nisse set to gather now goes down a hole within range by itself. It walks onto the hole, disappears inside for its gathering time and climbs out with ore, which it hauls to a pile. Each hole then rests for 10 minutes, and the message says how long is left.
- **Digging animation:** the body heaves with each stroke, earth flies from the spot and the hole grows under your feet.
- **Quick bag:** selecting an item slides out a bar beside the window with its details (rarity, stats, value, description). Close it with ✕ or by selecting nothing.

## New in 0.30.2
- **Inventory's left column** now matches the Character tab's: the same gear figure with its slot columns, the same Vitals bars, and the same name card (level, body, Haming, Body and look). The order differs: the gear comes first, with Vitals and the other details below it. Weapon, Bags and Lowest durability are in a card at the bottom, and the column scrolls if the plate is short.
- **Performance overlay (F3)** splits the quads drawn each frame into tiles, creatures, objects and players, and effects. Lights, loaded creatures and chunks are on their own line.

## New in 0.30.1
- Fix: the start-up could stay on the title card. A failsafe in index.html now clears the cards if `js/title26.js` doesn't start within 4 s, and always after 40 s. Any error during start-up drops straight to the main menu (the error is logged in the browser console).

## New in 0.30.0: mAsh catches up with Ash's 0.27–0.30 road map
mAsh versions follow Ash's minor version, so this build jumps from 0.26.4 to 0.30.0. It covers the four Unity builds planned after 0.26.
- **0.27, underground spaces and the camera by place** (`js/u27.js`):
  - **Ruins:** about a third of the 64 × 64 stretches of every stratum hold a ruin of 2–4 walled rooms with doorways, joined by corridors. The largest room has a chest. Every room gives a line of lore the first time you enter.
  - **Root caverns:** under rings 1–4, the first stratum opens into wide caverns of the Trunk's roots, where ash buds grow.
  - **Camera by place:** the view eases closer underground (1.25×) and in tents, a little closer in dense growth, and wider in the open. Tuning → Camera by place.
- **0.28, sky** (`js/s28.js`): when you stand on a Branch out of the canopy, a band of sky fades in along the top and bottom of the view. It is coloured by the time of day, the season and Ragnarök, with distant Branches hanging from above and rising from below. Tuning → Sky glimpses. There is no curving of distant terrain, because a top-down 2D view has no horizon to bend.
- **0.29, the bag:** nothing new. mAsh already has what Ash's 0.29 adds: the shaped grid, squeeze, nested bags (bags carried in bags) and slowing down past the carry limit.
- **0.30, the handpan** (`js/p30.js`): the last two of the seven handpan recommendations.
  - The pan is tuned to one scale and its blessing follows that tuning. Retune it beside a fire or a natural forge with **Retune…** on the pan bar; it takes 5 s, standing still. The scale menu inside the pan is locked.
  - The pan has shell and tone-field stats: the starter pan has a Nitrided steel shell, die 4, and 9 tone fields.

## New in 0.26.4: start-up, main menu, report a bug, sharper bodies
- **Start-up:** a title card for Sacred Rings Games and Sacred Roots Studios, then a disclaimer about flashing lights (photosensitive epilepsy) and mature content (16+). Then a loading screen: world tables, painted art, and the multiplayer connection check. Any key or click skips the cards. Add `?noboot` to the address to skip all three.
- **Main menu:**
  - A new darker background: golden rings round a dim Trunk, with slow embers.
  - The title with *Edo Saga*, "a game by odo mckloaki" and the copyright line.
  - The character currently loaded, drawn large with name, level and Haming.
- **Report a bug** (main menu and pause menu): gathers version, browser, world, place, recent log lines and caught errors with your notes, to copy or save as a .txt file.
- **Sharper bodies and creatures:**
  - The atlas is now 4096 px, and its big cells are 96 px (3× before).
  - Painted bodies keep 3× their old detail from the Miniature Army parts.
  - Creatures were rebuilt from the original packs at 60 px (`img/cre/creatures26.png`); they stay the same size in the world.
  - Bodies and creatures are smoothed when shown smaller than their pixels, and stay crisp when zoomed in.

## New in 0.26.3: the GDD's 24 and 25 Dec 2026 decisions

### Survival
- **Cold and heat:**
  - In a Frost place you start Cooling at once. After 30 s you are Cold and Freezing; 30 s later Frozen; 30 s after that you faint.
  - A body that fainted from cold dies after 3 minutes unless there is a fire within 3 tiles of it.
  - Heat works the same way in Fire-realm and desert places: Warming, then Hot and Burning (heat), then Burned. Water beside the body cools it.
  - Being wet speeds up the cold steps and slows the heat steps.
- **Health drains:** Freezing, Burning and Thirsty each cost 2% of max Health every 5 s, and they add together.

### Shadows and death
- A snapped tether no longer costs skill XP. It leaves a permanent mark on the character instead ("born, dying, reborn").
- Each climate has its own rescuer: a frost hare in cold places, a desert beetle in hot, dry ones, and a travelling mushroom in damp ones.
- A body that fainted from thirst slowly recovers while your Shadow stands on it (90 s).
- **Grave Pole:**
  - Dying raises a carved pole whose runes say who you were and how you died. There is one pole per 50 × 50 m; a later death there reuses it.
  - It becomes a Fellowship pole when other players are within 50 m.
  - After a Renew, the biome's materials stay in the pole's bag, and your gear loses 10% durability. Press Space beside the pole to read it and take the bag back.
- While dead you are a spirit of your Haming animal.

### Companions and travel
- Only one humanoid follower travels with you at a time.
- Transit fares are capped at 20 g.
- Boots give no extra speed on a Branch.

### Combat
- Resistance rolls no longer count fortune.

### The first Nisse
- Once freed, it hesitates, follows you by its own choice and names itself.
- It tells how Felix came to its people, and teaches hover-crafting.

### The world changes with time (`js/w26.js`)
- Seasons follow the real calendar (UTC). In winter, the outer rings count as Frost places: all day from ring 20, at night from ring 12.
- Plants grow a little each month, from January to December. Each size group has its own range, scaled so the mid-year size is mAsh's normal size. Turn it off with Settings → Tuning → Seasonal growth.
- Each tradition's settlement has a condition for the current quarter. Vendors add up to 50% to prices as it gets worse; generous traditions add nothing.
- Ragnarök runs from 10 Dec to 15 Jan and peaks on 1 Jan. Cold comes on up to 50% faster, and settlements strain.
- The HUD shows the season next to the weather.

### Ore below, holes above (`js/o26.js`)
- Ore on the surface is replaced by holes ringed with fungi named after the metal. The ore itself is in the dungeon strata.
- The ore-eating creatures in a hole can be heard: you hear the nearest hole gnaw, louder as you get closer, and the log says which way it is.
- Press Space at a hole while you have an active Nisse: it climbs down and returns after 15 s with ore. Each hole works once every 10 minutes.

### Fungi and food (`js/f26.js`)
- **Fungi:** a third are harmful (Sick and Poisoned), a third heal, and a third are food. About two thirds of the food fungi are condition foods.
- **Preparing:** some fungi must be boiled first; use them next to a fire.
- **Spoiling:** some fungi spoil within a game day, and bread grows Blue mould after three.
- **Hover-crafting:** hold a fungus over bread or mead. A harmful one spoils it; any other makes Wild-yeast mead or Sourdough.
- A Botanist can see a fungus's effects.
- Prepared, spoiled and cultured states are lost when the game reloads.

## New in 0.26.2 — the GDD's 23 Dec 2026 decisions
- **Reputation, Titles and Positions** (Alpha):
  - **Reputation:** −100 to +100 per tradition, worked out from your deeds, starting at −5 per weight of the tradition's xenophobia. Trades, gifts (a new tab on every member), jobs, truces and titles are deeds, and each tradition weighs them by its ideology. Deeds fade by 1 point a game day.
  - **Bands:** Feud, Hostile, Wary, Stranger.
  - **Rungs:** Gest at +15 (the gate opens without a token, −5% prices), Vin at +35 (−10%, the Trade pact), and Hirdman at +55 after swearing to the tradition's head (−15%, Master trainers, the Guest pact: rest and bind at the seat).
  - **Truces:** gatekeepers and envoys offer truces at Wary or worse (wergild in silver, or an oath), lasting 7 game days. Feud stops trade.
- **Titles:** Ring-walker, Nisse-freer, Oathkeeper, Wolf-friend, Deep-delver, and Níding for a broken truce. Choose one as your epithet in Traditions (H) under Honours; it shows on the Character tab.
- **Members' roles:** each tradition now has a head, a lawspeaker and two envoys at its seat.
- **Vendor prices** (after Might and Magic VI–VIII):
  - five price classes by ring (a markup of ×1.2 to ×2.0 on value);
  - your Haming fortune and standing shrink only the markup, and nothing sells below its value;
  - selling pays half the value, raised by the same factor; each tradition's valued goods sell for 10% more;
  - training costs follow the same factor.
- **Transit:** the stops are wayposts and start points. The fare is 1 g + √distance ÷ 20, the ride takes 1.5 s, and travel between start points is free.
- **Respawning:** with nothing bound you Renew at the nearest start point. After a Renew your body is marked in the HUD.
- **Cold and Freezing:** Cold after 2 minutes in a Frost-realm biome without warmth, Freezing after 5 more; being wet halves both. Cold halves Stamina regeneration. Freezing costs 5 Health every 5 seconds and faints you. Warming up by a fire for 5 s gives Thawed or Steam-born.
- **The first Nisse:** it is trapped in a Trunk tunnel near the camp, and you free it with a blade or a torch. It then gives first-hours hints (switch them off in Traditions, H).
- **Nisse hunger:** Nisse forage for 30 s after 6 loads. A new order, Forage, feeds the others. Up to 12 Nisse can be active.

## New in 0.26.1 — Shadows, dungeons, followers, landmarks
- **Shadows** (GDD Survival and Shadows): fainting (thirst) or dying leaves your body where it fell and you rise as a Shadow. You move at half speed, with no inventory, skills, encounters or interaction; a panel at the top shows your state.
  - **Water:** walking through water gathers up to 3 units. Reach a fainted body with 2 and it wakes. The dead can't be woken with water.
  - **Tether:** full control within 100 tiles of the body; beyond that, control drops out 2 s in every 5; at 200 it snaps, forcing a respawn that restores nothing and costs skill XP.
  - **Rescuers:** an active Nisse fetches water (about 1 minute). In damp places a travelling mushroom comes (about 3 minutes). Dry, hot and frozen places get none.
  - **Mares:** after 20 s on the surface one hunts you within 40 tiles; 10 s of contact absorbs you and forces a respawn. Breaking away drains its progress.
  - **Renew:** respawn at your bound point after 8 s plus 1 s per 1,000 tiles (60 s at most). Materials gathered in the biome where your body lay are reclaimed, and your gear loses 15% durability. Bind at any waypost's bench; with none bound, you Renew at the world centre.
  - This replaces waking at the centre for 20% of your silver.
- **Dungeon strata:** entrances (at most one per 256-tile cell, from ring 6, more of them farther out) lead down 1–9 strata. Each stratum is a cavern in its cell with:
  - stairs up and down;
  - a repair station by the arrival point;
  - 1–3 springs, which reappear in every deeper stratum;
  - its own creatures and ore, and no daylight.
  - **Dungeon biomes:** strata 1–2 echo the biome above; 3 is Rootdark; then the Svartalf Deeps. The last quarter goes down into ice or fire, and the south-east turns cold from stratum 3.
  - **Void Hollows:** Space facing the Void steps in and lands you in a Hollow beneath it.
  - Strata sit far east in the same world, so co-op, fog and saves work as on the surface. The renderer now keeps its shader coordinates local, which also fixes texture shimmer far from the Trunk.
- **Greet and followers** (parked for Ash, tested here): R near a humanoid greets it, and it turns indifferent for 45 s. R again asks it to follow. A follower takes the companion slot and keeps a share of what you collect (5–75%, by its level against yours). Set the share on the Character tab; below what it asks, it grows unsatisfied and leaves. Mares, Lost Shadows, Vættir and bosses never follow.
- **Landmarks:**
  - **Statues** (inscriptions from the local tradition's history).
  - **Natural forges** (2 ore and 1 wood make an ingot).
  - **Outposts** of one or two buildings, whose keeper trades and sells the local token of passage.

## New in 0.26.0 — traditions, traders, travel
- **41 traditions** (GDD 15–18 Dec 2026). 25 lie north of the line through the Trunk and 16 south. 33 hold land in rings 6–17; the 8 most esoteric hold rings 18–26. Territories are seeded per world. Each tradition has:
  - an ideology: three vices (no two traditions share the same three), two virtues, two communal virtues and three stances, each weighted 1–3;
  - a 150–1,000-year chronology;
  - a seat hall with a gatekeeper;
  - 46 seeded members: 10 trainers in rings 6–10, 10 masters in rings 10–20, a gatekeeper and 25 others (traders, job-givers, folk).
  - Walking into a tradition's land, meeting one of its members or reading its notice board makes it known.
- **Traditions (H):** every tradition you know, with its ideology, chronology and members met. With none selected it shows your professions, jobs and travel progress.
- **Traders:** members marked trader, trainer or master trade for Hacksilver. Stock is seeded and changes every 10 minutes; prices follow the ring and the tradition's ways. Each also sells its token of passage.
- **Seats:** the gatekeeper admits whoever carries the tradition's token: a Foyer pause, then the hall. The hall is a placeholder record (ideology, chronology, and the roster with where each member lives) rather than an interior.
- **Professions:** the ten professions are titles. Train to Expert at a trainer (skill 15 and silver), then to Master at a master (skill 30). Alchemist and Botanist trainers also initiate. Placeholder: each profession reads one of mAsh's seven skills. Titles show on the Character tab.
- **Jobs** (parked for Ash, tested here): job-givers ask for 5–15 of a material, paid in silver plus a token of passage. Up to three at once; they show in the HUD under Jobs.
- **Fast travel** (GDD 19–23 Dec 2026):
  - **Start points:** four, at the cardinal points round the Trunk. Each stone carries you to the others once you have touched them.
  - **Wayposts:** seat, fire, repair bench and water, about every 600 tiles. They are the transit network for now: ride between wayposts you have reached, paying silver by distance (the vehicle isn't designed yet).
  - **Attunement** gates every jump: an anchor works once you've reached it. One in ring N also needs an unbroken crossing of ring N−1 on foot, from its inner edge to its outer edge with no jumps. Rings 1–6 need only to have been reached.
- **Core Progression Locations:** Calgacus at the north start point; Felix in ring 12, then again in ring 14 (placeholder lines). New quests show in the HUD.
- **The first Nisse is rescued, not given** (GDD 19 Dec 2026): new characters find Chip snared by the centre camp. Existing characters keep theirs.

## New in 0.25.8
- Character tab › Nisse lists every Nisse you have. Resting ones show "Call to work"; working ones show Gather / Follow / Stay and Rest. Before, a Nisse that wasn't called out didn't show at all.
- Companions… P now opens the full companion list in the middle column, with "← Back to the character sheet", instead of closing and reopening the menu.

## New in 0.25.7
- **Nisse stack what they gather in piles** (decided 19 Dec 2026 for Ash too; GDD updated), instead of handing it to you. For each item a Nisse takes it to:
  1. your fullest pile of that item that still has room;
  2. else a new pile beside your tent;
  3. else your Rootchest;
  4. else a new pile beside you.
- **Piles:** one stack of one thing on one tile, up to the stack cap (Tuning › stack size). A full pile starts a new one beside it. Wood shows as a log pile that grows; other things show as a heap of their icon. Space opens a pile like a one-slot chest; an emptied pile disappears. Piles are saved with the world.
- **Start a pile yourself:** Drop on a stackable item (Quick bag) lays it on a pile in front of you, topping up a pile of the same thing next to it. Non-stackable items are still destroyed when dropped.
- **Nisse orders** on the Character tab (right column): Gather (default), Follow (no gathering) or Stay (holds its spot). Orders are kept and resent when your Nisse are called.

## New in 0.25.6
- **A plate per panel:** every menu panel now has its own carved plate (wood frame, stone well, green or blue rim), drawn live from the boards' filters, on every tab (Crafting, Skills, Spellbook, Music and World map too). Each window sits centred in its plate's well; the Inventory's three columns each sit in their own plate.
- Tuning › Interface now works per plate:
  - Plate offset and Plate width/height move and size the plates, spreading them from the stage centre so the gaps stay in proportion.
  - Panel width/height size each window inside its own plate (1 = fills the well), kept centred; Panel offset nudges it.
  - Your old plate values convert once to keep the same look, and the panel values reset, since windows now centre themselves.
- The three full-board plate pictures (img/ash/plates-*.svg) are no longer used: delete them.

## New in 0.25.5
- Fix: the Inventory's three columns now scale with the panel tuning (width and height) instead of keeping their fixed 375 / 606 / 375 px. Before, a narrower panel made the window overflow, and it scrolled itself up and to the left a moment after opening.
- The weight key shows silver in grams under 1 kg.

## New in 0.25.4
- **Silver is carried, as in Ash** (decided 19 Dec 2026): Hacksilver stacks in grams sit in the bag (up to 1 kg a stack), weigh 1 g a gram, and can be stored, dropped or traded like any item. Your old silver count turns into Hacksilver once. Shown as "315 g silver".
- **The Ash interface is the only interface** (decided 19 Dec 2026): the 19 extra colour themes, Slate and the Settings → Theme tab are gone, and so is the Graphics switch for the Ash interface.
- HUD to the board: the biome banner reads "Ring 6 · band 0 · Surface · Common · Danger 1"; the moon (Ny waxing, Ne waning) and the weather show under the clock. Weather is a placeholder: seeded per biome and 10 minutes, nothing falls yet.
- Quick bag (I) to the board:
  - header with weight and silver, and ⤢ for the full inventory
  - the bag grid replaces Recent items; picked items get Use, To hotbar, Drop and Inspect, and Quick-stack sits under the grid. mAsh has no items on the ground yet, so Drop destroys the item; valuable ones ask first.
  - Food: up to three food buffs with timers, and Eat…. Placeholder: they time out but do nothing yet.
  - Hotbar items with how many are left; Equipment sets marked "worn", and **V** cycles your saved sets.

## New in 0.25.3
- Settings → Tuning → **Interface** (21 rows, mAsh engine only):
  - Menu stage scale; carved plate offset across/down and width/height; panel offset across/down and width/height (scaled from the stage centre so gaps stay in proportion); menu panel and HUD window border widths; panel padding across/down.
  - Text multipliers: All text, Menu text, Menu headings, Menu tabs, Window titles, HUD windows, Chat and log, Tooltips. Every CSS font size now multiplies by these; text drawn on the game canvas (name plates, numbers) doesn't.
- Changes apply at once and appear in the tuning report.

## New in 0.25.2
- Inventory Bag column rebuilt from the Ash board: search with Sort and "then by" pickers on one line, filter chips (All, Gear, Food and potions, Materials, Collectables, Other), the grid, a Squeeze panel when the bag is full or things wait in overflow, a Materials ledger (units and weight per material, scrolls), a weight bar split into worn / items / materials / silver with the limit marked, and Quick-stack, Sort, Rows/Columns, Arrange, +10 materials and Compendium along the foot.
- Inspect column rebuilt: name and kind, a preview well, a comparison with what you wear in that slot (▲ better, ▼ worse), Weight, Provenance (metal, biome of origin), Made, when it came to you, Fingerprint, lore, then the old details; the actions sit along the bottom.
- Quick bag (I): a scrolling grid of everything in your bag, newest first. Click to pick (Use, To hotbar, Inspect), double-click to use. Recent items now shows the last 4.

## New in 0.25.1
- Character tab rebuilt from the Ash board: Vitals (Health, Stamina, Mana), name with the big level number, Haming, Body and look; Gear with the figure between two slot columns. Middle: At a glance (summary, strongest skills, best defence, weakest spot), Attributes (Might, Grace, Vigour, Wits, with condition nudges), Companion with Follow / Stay / Guard. Right: the 10 most recent conditions (when, active / ended / lifted) and skill bars.
- Inventory's Equipped column rebuilt: Set 1–3 buttons (wear a saved set), Armour, Weapon, Bags, Lowest durability, Look; the figure between labelled slot columns (drag and drop still works); body type note.
- Both only on the full-screen menu with the Ash interface on.

## New in 0.25.0 — the Ash interface, new creatures, Mimic chests
- **The Ash in-game UI** (the design canvas's playable page, 13 Dec 2026) is mAsh's interface now. The full-screen menu is the canvas's 1440 × 900 stage, scaled to fit your window, with each tab's carved plates (cut from the canvas boards) behind it: mAsh's live windows sit on the plates' panels at the boards' positions (columns of 375, 606 and 375 on the golden grid). Windows, cards, buttons and slots everywhere take the boards' look: bevelled dark-wood frames, stone wells, wood planks, the Norse and Uncial headings in orange and the lime open tab. Settings → Graphics → Ash interface switches back to the Slate windows.
- **Encounter window** laid out like the canvas's: a large portrait on the left, the scene and its responses (with their odds) on the right.
- **Fixed: portraits** were missing for people met on the road; every person now shows a painted face, and every creature its own sprite, enlarged.
- **Fixed: Crafting** has its Make button at the top of the right panel (Enter makes too), and the Health and Mana orbs sit under the materials instead of off the bottom of the screen.
- **Fixed: the World map** fills the whole tab instead of a 1000-pixel box.
- **New creatures** from Monsters Creatures Fantasy 1 and 2, DungeonMonsters2D (whose monsters also roam the surface) and the Pet Cats and Pet Dogs packs, drawn at up to 20 px: wolves are huskies, bears Saint Bernards, the Draugr a zombie, the Hill Troll a meat golem, the wyrms red dragons, the Mare a succubus, the Huldufólk a vampire, and so on. The target frame shows the creature's own sprite.
- **Every chest is the Mimic's closed chest**, and **the Rootchest is the Mimic**, walking on its root-legs when it moves and breathing while it waits.
- **Trees and rocks** start at 0.75 for everyone once (an older saved size is dropped).

## New in 0.24.4 — music by its original file names
- The music now uses the tracks' original file names, as they come in the two packs: `01_Limbo.ogg` to `07_WhenDarknessWins.ogg` (Darkness and Demon Fields) and `WAV_Bonfires.ogg` to `WAV_Voices_From_The_Grove.ogg` (Bonfires). Copies renamed by 0.23.0 (`Bonfires_…`, `Demon_Fields_…`) still work. The track list in Settings → Audio now comes from the game script itself, so it can't fall behind, and a missing track says so in the log once.

## New in 0.24.3 — Slate in Ash's colours, music fixes
- **Slate is the default theme and carries Ash's colours**: the stone warmed toward dark walnut, orange headings and accents, green for the most important window and blue for the second. Players on the old default (Ash Wood) move to it once; every other theme is still a hue variant.
- **Pinewood plays Limbo.**
- **Music fixes**: Settings → Audio no longer labels every track "Ars Sonor"; Now playing names the track's pack (Bonfires, or Darkness and Demon Fields). A track picked under "In-game music" before the swap no longer exists, so the game now drops that choice and follows the biome again.

## New in 0.24.2 — the 12–13 Dec interface, Slate everywhere
- **Slate is mAsh's window art now** (GUI Fantasy Kit): iron-framed slate windows, slots, buttons and bars in every theme. **Each colour theme is a hue variant of Slate**: the slate keeps its grain and takes the theme's hue (Fire glows ember-brown, Stone and Iron goes red-grey, the default leans to walnut); Slate itself is the plain blue-grey.
- **Your own body in the Equipped panel and on the Character tab**: the painted figure the world draws for you (body, gear and colour), cropped and enlarged crisp, in place of the old silhouette. It changes as you change gear.
- **Inventory**: the gear slots stand in two columns at the Equipped panel's edges with your figure between them, and the three panels (Equipped, Bag, Inspect) sit centred.
- **Journal in three sections** (12 Dec 2026): **Names and clues** on the left (every being and place your diary has met, with the entries it turned up in; filters All, Beings, Places, Kennings), the **Diary and Story threads** in the middle and the **Compendium** on the right. Choosing a name lights its diary entries; choosing a diary entry lights its names.
- **Conditions log**: the Conditions window (Character tab) lists conditions and ailments as they come and go.
- **Events window** is see-through with a slowly pulsing mould rim, and the full-screen menu darkens the world only to 40% so it stays visible behind.

## New in 0.24.1 — seeded villages (placeholders)
- **Villages** from the MedievalVillage 2.5D Starter pack, shrunk to the world's pixel size: about one in three 360-tile stretches of a settled biome (Barrow Meadow, Birchwood, Pinewood, Ochre Downs, Fjord Shallows, Spruce Taiga, Greyfell, Alfheim Glade) holds one, away from the Trunk, the Branches, the Void and the Mist. Each has a well in a small square, 3–6 buildings round it (clay, slate and thatched cottages, a hayloft barn, a chicken coop, a market stall) and barrels, crates, hay, carts, benches, lamp posts, a scarecrow, apple and oak trees between them. The same seed always grows the same villages. Buildings and the well are solid; nobody lives there yet. Settings → Graphics → Villages hides them.
- **Realms**: Spruce Taiga (Frost and Earth), Tundra (Frost) and Badlands (Earth and Fire) are now Ash's own assignment (GDD, 14 Dec 2026); their rings and climate are still provisional.

## New in 0.24.0 — the handpan
- **The Music tab (B) is the handpan**, brought over from the Handpan prototype whole: hold a tone field and let go (louder the longer you hold), the note delay and its timeline, dragging between two notes to repeat the pair, rim slaps, Ctrl and Alt bindings, phrases saved by dragging right from the rim (numbered studs around the pan that loop until pressed again, keys 1–9 and 0), and the full tuning sheet (scales, tuning, echo, reverb, presets). Phrases and settings are kept in this browser.
- **Blessings** (Ash's handpan rules, accepted 9 Dec 2026): your pan's scale sets its blessing. Ionian is Hearth (standing still restores Health), Hijaz is Wolf-howl (hostile blows land softer), D Kurd, Integral and Equinox are Shieldwall (temporary Health that renews while you play); Celtic minor (Saga) and Aegean (Bifrost) are named but wait on mAsh systems; Pygmy carries none. A blessing starts once 8 notes have sounded and pulses while any note, struck or looped, has sounded in the last 2 seconds. The starter pan has die 4.
- **Playing**: while your loops run you count as playing and move at 80%; attacking or casting stops your loops. While the pan has focus it takes the keyboard (A–L notes, Space the ding, 1–9 and 0 phrases); B, Q, E, the tab keys and Esc still reach the game.
- **Take the pan out** with **Shift+B**: the pan alone sits in the HUD's top-left third, playable while you walk, and loops keep playing when you close the Music tab.

## New in 0.23.2 — the crafting rings, new icons, the Slate theme, spell effects
- **The Crafting tab (K) is the crafting rings**, brought over from the mAsh Crafting Rings test. Materials come from your bag (grouped by kind: metal, wood, hide, fibre, stone and bone), and the Health and Mana orbs are your own pools. Drag a material into the bowl and the outer ring offers every form the crafting core can make from it; the inner rings pick its realm, its process (Fold, Quench, Infuse…), and with more rings showing its measure (Reach and Weight make it longer or bigger, Haste and Edge shorter) and a second realm. **Seal the craft** starts a crafting job, with any other parts (a grip, a haft, a lining) taken from your bag. The realm rings add a small leaning of that realm to what you make.
- **Spells from the rings**: fill the bowl from Health or Mana and the outer ring holds the spell aspects (Bolt, Nova, Mend Flesh…); the element ring sets its realm and the second ring can add a second aspect. Sealing spends what was in the bowl and writes the spell into your book. A spell sealed from **Health** is a Blood rite: it is cast with Health instead of Mana.
- **Classic crafting, fossils and enchanting** open from a button under the rings. With separate windows (Settings → HUD), K opens the classic window as before. Keys the rings don't use (tab keys, Q, E, Esc) still reach the game.
- **New item icons** from game-icons.net, coloured from each item's own colours with a dark outline (Settings → Graphics → Game-icons item icons switches back to the painted and drawn ones). **Gems** are painted from the Gem Pack: each gem kind takes the loose gem nearest its colour.
- **Slate theme** (Settings → Theme), from the GUI Fantasy Kit: iron-framed slate windows, slots and buttons on a night-blue ground.
- **Spell effects** (2D Mega Pack, Gem Pack): a Bolt flies from you to its target (fire as painted, other realms tinted to their colour), a Nova bursts round you, and Mend Flesh sparkles. Settings → Graphics → Spell effects.

## New in 0.23.1 — catching up with Ash's design
- **Realms as Ash assigns them** (Biome Sheet, 11 Dec 2026): Barrow Meadow is Spirit, Sveppwood and Fjord Shallows Chthonic, Lindworm Fens Spirit, Birchwood has no realm, and so on. Many biomes now carry **two realms**: the first leads toward the middle of each biome, the second toward its edges, and the first wins more often overall (about 85% in the middle, 40% at the edge). A creature's ailment follows the realm of the spot where you stand. Biomes Ash doesn't have take their two parents' realms.
- **Three new biomes** (working names, from Ash's cross-reference with Canada and Scandinavia): **Spruce Taiga** (from ring 8, dark spruce forest, rare Spruce Gum), **Badlands** (from ring 10, eroded red rock, rare Hoodoo Ochre) and **Tundra** (from ring 12, open lichen ground, rare Cloudberry). Their realms, rings and climate are provisional until Ash's Biome Sheet sets them.
- **Feed is Interact**: press **E** facing a calm creature while you carry something it eats, and you feed it; anything else E attacks or uses as before. R still feeds too.
- **Ring 26 is Divine**, the final tier, one above Supreme.
- **Ash Giants rise from their Branch**: each is joined to its Branch by a bark lead-up 2–4 tiles long, so it reads as a branch of Yggdrasil standing up, and Giants grow larger away from the Trunk (up to 1.6× by ring 26). Worlds generate Giants afresh.

## New in 0.23.0 — a darker soundtrack, sharper faces, new defaults
mAsh's version now follows Ash's minor version again (0.23).
- **Music, to test a different mood**: the Ars Sonor tracks are replaced by the Bonfires dungeon music pack and Darkness and Demon Fields (16 tracks, 26 MB instead of 86 MB). Barrow Meadow plays Limbo, Alfheim Glade Temple Of Illas, Lindworm Fens Mistridden Woods, Jotun Highlands Ruins In The Deep, Frostmark Glacier Silence, Muspel Ember Fields Bonfires, Sveppwood Voices From The Grove, Ironwood Necrons Tower and Valkyr Heights Tyrants Lament; the hybrid biomes share Darkness, Limbo 2, Dark Fields, Cursemark, When Darkness Wins and Limbo 3. The title screen plays Nightfall and the tent Limbo 3.
- **Portraits for interactions**: the 500 BIG PORTRAITS are re-cut from the pack at 192 px (they were 96 px), so faces stay sharp. They now show for every humanoid you meet in an encounter (yeti, merfolk and kappa folk too, not only people) and in the target frame when you target a humanoid creature.
- **Pause menu**: Settings' tabs line up from the left, next to the page title.
- **New defaults** (from the 15 Dec tuning report): carry limit 40 kg (was 30), full stack 100 Units (was 50), longest inventory task 2 s (was 3), Giant creaks off (chance 0, range 4 tiles); daylight ambient 0.35, ground texture 3.5 tiles, ground tint 0.35, leaf texture 1 tile, trees and rocks 0.75×, water texture 2.5 tiles, vignette darkness 0.66 starting at 0.59, closest zoom 1.

## New in 0.21.27 — rocks block again, container buttons, a clearer item column
- **Big rocks block** you, your companions and Nisse again; squeezing under them at 5% speed (0.21.24) is gone.
- **Take all** and **Place stacks** in the bag while a chest, Rootchest or spare bag is open: Place stacks tops up every stack the container already holds from your bag (locked slots stay put).
- **Ctrl-click** (Cmd-click on a Mac) moves a thing into the open container or out of it, like Shift-click.
- **Item info column**: bigger text, left-justified, and right up against the bag grid.

## New in 0.21.26 — Rootchest fixes, crouch and prone, friendly healing
- **Rootchest**: E opens it only when you face it, or when there's nothing else in front of you, so chests and people nearby work again. The copy that appeared in the camp pen (a Rootchest that's out was also being shown as penned) is gone.
- **Rootchest commands** (in its chest window and the Companions window): Follow (it never runs after creatures now), Stay, and Root: it roots itself in place, sinking a little into the ground, and creatures can't see it or attack it.
- **Healing reaches friends**: Heal, Mending, Poultice, the Philosopher's Stone and spellcrafted heals also heal every companion, Nisse and Rootchest (yours or anyone's; a fainted one gets up) and every other player within 3 tiles.
- **Crouch and prone** (N; Shift+N stands up): each step down halves your speed and how far creatures notice you (6 tiles standing, 3 crouched, 1–2 prone) and halves how opaque you look to other players, and hides your name plate. A crouched hit on a creature that hasn't noticed anyone is a sneak attack (×2); a hit from prone does half damage (both in Tuning). Painted bodies fold their legs to crouch and lie along the ground when prone.

## New in 0.21.25 — bark Branches, shadows, a new Graphics menu
- **Bark Branches**: Branch tiles are bark now, with the grain running out from the Trunk. Raised ridges cross from tile to tile where another Branch tile lies beyond, meeting at a point set by the shared edge, so they join up into long branching ribs (like Carcassonne roads). The darkest cracks open onto green and orange Heartsap light that always flows away from the Trunk, without end.
- **Shadows** under every player, person, animal and creature, lighter under flyers. See-through objects now use a fine ordered dither, so any amount works.
- **Graphics menu rebuilt**: presets (Low, Medium, High, Ultra) and Display, Light and colour, World, Characters and Effects sections: render resolution, frame rate limit, crisp pixels, brightness, contrast, colour, hue, tree size and see-through, bush and flower amount, plant clusters, bark and glow (speed, brightness), wind sway, shadow size, darkness and flyers, and every earlier switch.
- **Plant clusters**: now and then a biome's own plant grows with its grass either side (three tiles) or all round (five).
- **Audio**: In-game music can follow the biome or keep one chosen track playing everywhere; Listen plays any of the 108 tracks, effects and ambience loops.
- **Combat and movement**: attacks reach diagonal neighbours (you turn to their side); painted bodies face the way you walk; and the heavier the load slowing you, the further your character bends forward (others see it too).

## New in 0.21.24 — painted creatures, bodies, portraits, trees and rocks
- **Creatures** come from the 100 Fantasy Characters pack: each Unity prefab is put together from its parts, shrunk to 24 px pixel art, and matched to a mAsh creature by shape and colour (named creatures have their own pick; anything else takes the nearest colour among sprites of its shape). Companions you have customised and dragons keep their own look.
- **Bodies**: players and people are built from the Miniature Army 2D parts. The body and head are moved down onto the legs (proportions kept, nothing squashed) so most of the figure fits one tile, then roughed down to 32 px with a dark outline. Your gear picks the soldier (armour and helm → knight, helm → soldier, staff → priest, dagger or cloak → thief, otherwise peasant); your colour dyes the tunic, and weapon, shield and bow are swapped in. People take an archetype from their kind.
- **Portraits**: each person or spirit you meet shows one of the 500 BIG PORTRAITS in the encounter window, picked by seed, so the same person always has the same face.
- **Trees, rocks, bushes and flowers** from Mythryl's Pixel Terrain stand taller than their tile, with soft shadows. Leaves take the biome's leaf colour and rocks its rock colour; mushroom, charred, dead and glowing trees keep mAsh's own art. Anyone standing behind one turns it half see-through.
- **Under rocks**: you can now squeeze through a big rock at 5% speed, drawn passing under it. Companions and Nisse go wherever you can: through trees, water and the Mist, and under rocks.
- Settings has a switch for each, beside Painted ground: Painted creatures, Painted bodies, Encounter portraits, Painted trees and rocks. Tuning: rock pace, tree and rock size, tree see-through.

## New in 0.21.23 — the Stone and Iron theme
- **Settings → Theme → Stone and Iron**, built from the Gui_parts pack: iron-banded stone window frames with scrolled corners, dark stone backgrounds, red stone buttons (lit when hovered or chosen), iron-framed slots and iron rings around the Health and Mana crescents and the clock. Dark wood stays the default. The pieces were cut down to 38 KB of WebP.

## New in 0.21.22 — painted leaves and water
- **Tree canopies** take leaf textures from the retrogard set (nine leafy textures, from pale olive and greens to autumn orange, blue-grey and russet). Each biome gets the one nearest its leaf colour, tinted the rest of the way. Only the leaf pixels change: trunks, snow, outlines and fruit stay painted, and the texture sways with the tree.
- **Water** in lakes, rivers and the sea now drifts: two slowly moving samples of retrogard texture 147 (shallow) or 168 (deep), keeping each biome's water colour and the old shimmer. Lava is unchanged.
- All the painted textures now stay crisp when magnified (nearest-texel) rather than blurring, to keep the pixel-art grit.
- Settings → Overview has **Painted leaves** and **Painted water** switches (both need Painted ground); Settings → Tuning → World has leaf texture size and tint, and water texture size.
- The 11 new textures were cut from 1024 to 512 px and add 236 KB.

## New in 0.21.21
- The title screen now reads: Ash and mAsh are © Sacred Roots Studios, a division of Sacred Rings Games.
- Fixed: realm ranks only reloaded from a save when you had also chosen a bag sort mode, so they could fall back to rank 1.

## New in 0.21.20 — painted ground
- **The ground is painted now**, from your Textures_Small set: 15 grounds (grass, moss, dirt, stone and cobble roads) in six looks each. Each was cut from 2048 to 512 px (25%) and saved as WebP, so all 90 together weigh 2.7 MB; mAsh loads the 26 it uses into one WebGL2 texture array (about 36 MB of video memory with mipmaps).
- **Like Ash, the grit comes from the textures, not the render:** the ground is sampled in world space, so one texture runs across 8 tiles without seams and its features sit about one texel to a screen pixel. Trees, rocks, flowers, water, the Branches and everything else still draw on top as before.
- **Every biome gets the ground nearest its look** (Barrow Meadow dry grass, Moss Bog heavy moss, Greyfell and Jotun Highlands stone, Frostmark Glacier winter stone, Ironwood autumn brown moss, and so on), tinted part-way toward its own palette so blue Glimmerwood or violet Wisp Hollow still read as themselves. The Trunk's tunnel floors use the old cobble road.
- **Settings → Overview → Painted ground** switches back to the pixel-art ground. **Settings → Tuning → World** holds the texture size (tiles per repeat, default 8) and the biome tint (0 shows the textures as painted, default 0.45).

## New in 0.21.16–0.21.19 — the Ash In-game UI canvas (10 Dec 2026)
Everything on the canvas that mAsh can show is now in the game. The **Wood panels** setting (on by default) carries the new look.
- **Look (0.21.16):** windows are framed in dark, grained wood with a bevelled edge; inset cards are stone slabs with a grey bevelled lip; buttons are dark planks; corners are rounded and a little uneven everywhere.
- **Bottom bar and hotbar (0.21.16):** a wavy dark-wood bar runs across the bottom, with the **Health crescent** on the left (slot **Z** inside it) and the **Mana crescent** on the right (slot **X**). The hotbar runs **1** top left, **2** under it, then **3 4 5** to the right; on the other side **0** top right, **9** under it, then **8 7 6** to the left, with the stamina plank between. **Any slot takes anything**: abilities, spells, potions, food, gear. Drag an item from your bag onto a slot (it stays in the bag, marked with the slot's key), use **To hotbar** in Skills, the Spellbook or the Quick bag, drag one slot onto another to swap, or right-click a slot and then click another. Shift + right-click clears a slot. Your old slots carry over: Z quaffs, 1–3 are Dig, Blink and Bamf, 4–6 and 0 your assigned abilities, 7–9 your quick consumables. Tethers still grow from the crescents: a red-veined vine from Health, a blue-veined mould strand from Mana.
- **HUD (0.21.17):** the name plate top left with a tall **Conditions** pill under it; an **Updates · Events** window that appears when something happens and grows slime-mould strands to what each event touches (Thirsty to the conditions and Health, a creature to the mini-map, a Nisse delivery to Jobs), then dries back (Replay shows it again); the location plate top centre; a square, see-through **mini-map** top right with the distance and direction to the Trunk (its corner grip cycles 144, 233 and 377); the clock beside it at half its size; **Quests, Jobs and Players** under the mini-map; **Chat** bottom right; level-up **alerts** above the bar; small key links bottom left. The compass strip, the group frames and the panel buttons are gone, as on the canvas.
- **Full-screen menu (0.21.18):** the world shows behind at 80% black and the bottom bar stays visible. The tab bar is a wavy wood strip at the top, the open tab glowing lime, with your name plate to its left and silver and Close to its right. **Eight tabs:** Inventory (I), Character (C), Crafting (K), **Skills (U)**, **Spellbook (Y)**, **Music (B)**, Journal (J), World map (M); Q and E step through them. Windows sit on the golden grid (side columns of 375 around the middle), with green and blue importance glows.
  - **Inventory:** three framed columns: Equipped, Bag (green), Inspect.
  - **Character:** vitals, name and Haming, at a glance and attributes; Companions; Conditions.
  - **Skills: gifts.** Each skill level gives one point to claim that skill's gifts; claiming doesn't lower the level. In mAsh a skill's abilities are its gifts, one point each, laid out on a golden spiral of slime mould: bright nodes are ready, ticked ones claimed, dim ones need a higher level. Abilities you already had are claimed for you; new ones wait for you to claim them in Skills (U). With separate windows (Settings → HUD), C and U open the old Skills window instead.
  - **Spellbook:** the **Realms of Creation** (your rank in each of the nine realms, what each rank opens, casts to the next) beside your spell book.
  - **Music:** a placeholder until the handpan comes to mAsh; it links to Pastimes, which moved from U to **O**.
  - **Crafting** keeps mAsh's four-step crafting for now: the canvas's ring dial waits on your crafting theme.
- **Escape menu (0.21.19):** while playing, Esc shows the title ASH with an ember glow and "Paused · the world keeps running", your version and seed, and a column of choices: **Resume**, Settings, Save journal, Co-op session (host or guest and players), Tuning and About, with **Quit to title** at the bottom. The page opens on the right from the golden line, with Settings' tabs across its top.
- **Keys:** 1–0, Z and X use the hotbar; U Skills, Y Spellbook, B Music, O Pastimes. Q still quaffs outside the menu, and Shift+1–3 still swap equipment sets (V stays the companion command).

## New in 0.21.15 — Thirsty and the affinity meter
- **Thirsty** (Ash's GDD, causes and fainting confirmed 9 Dec 2026). Thirst is a condition, not a meter. You become Thirsty after about 4 minutes in a hot or dry (Fire) biome without drinking, or from a fever (Diseased). While Thirsty you lose 5 Health every 5 seconds until you drink: press **F** beside water, or drink a potion or mead. A 💧 icon shows under your character plate. If thirst takes your last Health you faint instead of dying: you rise as a Shadow where you stood, keep everything you carry, and take a body to go on. Salted food and encounter causes wait until those exist.
- **Affinity meter** (decided 9 Dec 2026). Feeding a creature now fills a pink ♥ meter over it, shown to everyone nearby (grey when someone else is feeding it). When it fills, the creature becomes your companion. Affinity holds for 45 s after a feed, then fades slowly instead of resetting. The words "tame" and "tamed" are gone from the messages.
- New tuning (Settings → Tuning → Movement): thirst time in Fire biomes, thirst Health cost and tick, affinity hold and fade.

## New in 0.21.14 — the bag's faded grid and a new squeeze
- **Faded grid behind big items** (decided 9 Dec 2026). A sword, helm or cuirass still reshapes its border around its cells, and the plain grid now shows faintly through it, so you can count the cells it covers.
- **Squeeze, reworked** (decided 9 Dec 2026, as the GDD now words it). There's no limit on squeeze slots any more, and single items (gear, bags, anything that doesn't stack) are always safe. A squeeze is paid by the first group that has stacks: stacked basic materials first, then stackable consumables, then stackable craftables. Every stack in that group loses 5% of its count, rounded down, so stacks under 20 lose nothing; the next group only pays once the one before is used up. If a Rare or better stack would lose something, it asks first; say no and nothing is lost. **Squeeze styles** (Settings → Game → Gameplay): Default, Spare consumables (craftables pay before consumables) or Spare materials (craftables, then consumables, then materials). Squeeze cost and the rarity that asks are in Settings → Tuning.

## New in 0.21.13 — the Rootchest

- A new kind of companion: the Rootchest. Place a Storage Chest at the Trunk camp, open it, and press **Wake it (1 Heartsap)**: it grows root-legs and follows you with everything inside. It comes along beside your companion and your Nisse.
- Within 2 tiles, E opens it next to your bag. What it carries doesn't weigh on you, but a full chest walks slower (up to 2.2× slower when completely full) and can fall behind.
- Creatures can attack it. If it faints it spills 1–3 stacks into a crate beside it; take them back and the crate goes. Tend it back up with Space like any companion.
- Pick it in the Companions window to send it home to the camp or call it out again (at the camp). Its contents are kept in your save.
- The sunlit patches have firmer edges: the fade is a quarter shorter, at the same size (Settings → Tuning → Canopy and sun → Patch edge sharpness).

## New in 0.21.12 — sunlight through the canopy, a lighter screen, and Tuning

- The canopy is now sunlight, not shadow. The ground under Yggdrasil's canopy is dimmer (half the ambient light by day, 10% less at night), and direct sun reaches it through gaps: one seeded layer of sunlit patches, alone or in small groups. The patches hold still, then step every 15 s, drifting west to east by at most 5 tiles from sunrise to sundown, and reset at sundown. Everyone sees the same patches at the same hour. There are none in the Trunk or over a Void, and fewer where the canopy is thick. The old shadow layers, sun shafts and the Giants' crown shade are gone.
- The sun patches are drawn as lights in the WebGL lighting pass, and the vignette and edge blur are drawn in the final WebGL pass, so none of them need a full-screen page layer any more. On the test machine this raised the frame rate by about half.
- The vignette and the edge blur are separate switches now (Settings → Features), and both start 5% further in.
- Hover-crafting works again inside the full-screen menu: its progress ring had been hidden behind the menu since the menu went full-screen, and the bag's red "no room" outline covered the target. Holding an item over another now makes only basic combinations (smelting, brewing, dyeing, setting a gem and the like). Anything that needs a shape, such as a blade's length or a bow's curve, says "Shaped in the Crafting screen (K)" instead of opening it.
- New: Settings → Tuning. Every adjustable number in one place, in tabs (Light and sky, Canopy and sun, Screen effects, Camera and touch, Movement and carrying, Combat and realms, Inventory, World, Sound). Each tab is split into WebGL engine values (mAsh only) and Ash design values (candidates for the GDD). Changes apply at once. **Export to Clipboard** copies a report of every value that differs from its default, plus any feature switch you changed, to paste as the defaults for the next version.

## New in 0.21.11 — performance display

- Press F3 (or Settings → Features → Performance display, or the console command `perf`) to see frames per second, a frame-time graph, and how many milliseconds each part of the game uses per second: movement, companions, the HUD, world drawing (split into building the scene, the WebGL draw and the overlay), canopy shadows and Giants, the minimap, the network, the host simulation, and every timer by the file that set it.
- It also shows quads and lights drawn, creatures, chunks held, JS memory (Chrome) and page elements.
- "Try off" buttons switch an effect off until you click again (canopy shadows, vignette and blur, biome mist, fungal glow, lights, hotbar tethers), so you can see what each one costs on your machine.
- If fps is low while the game code's share is small, the cost is in drawing the page rather than in the game's own work.

## New in 0.21.10

- The hotbar is two rows high. Right box: 1–3 and Q on top, 4–6 below. Left box: E and Feed on top, 7–9 and Spells below. The Tent is with the menu buttons under the chat (G still opens it).
- Route tracing is back, as an option: Settings → Features → Route tracing. With it on, hold the left mouse button and draw the way you want to walk over explored land; let go and you walk it. A plain click still walks or acts as usual. Off (the default) keeps hold-to-preview.
- Hotbar tethers follow Ash's new look: Health's is a vine with red running through it, Magic's a slime-mould strand with flecks of blue.

## New in 0.21.9 — Ash Giants and seam flora

- Ash Giants: great living trunks rise beside the Branches, 4 to 8 m across, about one every 140 m of Branch on average. They're solid, so you walk around them; their crowns, far overhead, cast a soft shadow that leans away from the sun. Stand near one and you'll hear it creak in the wind. The creak is seeded by the Giant and the time, so everyone nearby hears it at the same moment.
- Seam flora: Seamglow grows where the Trunk's tunnels meet its wood, glowing faintly. Gathering it gives Seamglow and a little Heartsap, and some Botanist experience.
- Fixed: the minimap could throw an error west of the Trunk when a Giant was in view.

## New in 0.21.8 — touch, equipment sets and the realms filled in

- Touch: pinch with two fingers to zoom the world and the World map. Hold a finger on a slot, hotbar button or anything with a tip for half a second to see its tooltip (it won't press the button). The full-screen menu now fits a phone: tabs scroll, panels stack, and the bag's cells shrink to fit.
- Equipment sets: three sets in the Quick bag. Save what you wear into a set, then wear it again with Shift+1, 2 or 3. Slots a set leaves empty are left alone; your bag isn't part of a set.
- Charmed (Spirit): spirits and fey can charm you, and for 3 s you can't attack the one that did. Beasts still frighten.
- Rusted (Iron): Iron-realm creatures rust your armour, −25% for 8 s. Armed folk still make you bleed.
- Diseased (Chthonic): undead and rot creatures can make you sick: −15% max Health for 60 s. Any potion or a night on your bedroll cures it. It can pass to party members and your companion within 3 m.
- Resistances from gear: a set gem gives 10 to its realm (a diamond 4 to each), metal armour gives Iron resistance (2 per metal tier), and crafted pieces add their elements. Half of a beast's blow (all of a dragon's) is its realm's damage, which can be halved up to four times; each halving succeeds at 1 − 30/(30 + resistance + fortune). A hit you resist leaves no ailment. See them on the Equipped panel.
- Realm ranks 1–5: each realm ranks up as you cast spells of it (10, 30, 70 and 150 casts), up to half your Wizardry level, rounded up. Each rank adds 15% to that realm's spell power. See them on the Wizardry skill page.
- Realm spells leave their ailment: a realm's Bolt or Nova can leave that realm's ailment on a creature (12%, +6% per rank). Stunned and Petrified creatures stand still, Afraid ones back off, Blinded ones miss, Slowed and Chilled ones move slower, Burning, Poisoned and Bleeding ones take damage over time, and Rusted or Soaked ones take 25% more from your hits.

## New in 0.21.7 — the shaped bag

- Things in your bag now take shaped cells. Small things take one cell. Swords, axes, maces and hammers take 1×2, and spears, staves, scythes, atgeirs and bows take 1×3. Helms, greaves, shields, cloaks, spare bags, chests, crates and barrels take 2×2, and cuirasses and wardrobes take 2×3. Boots, torches and fossils take 1×2.
- Crafted things size themselves: a blade (or axe, hammer, spear, bow, staff, pick or hatchet) in the lower third of its possible length takes one cell, the middle third two and the top third three. Shields, armour, cloaks and bags in the lower third of their possible size take one cell; larger ones take 2×2.
- Turn a long thing while you drag it with R, the right mouse button or the mouse wheel; on a touch screen, tap with a second finger. A green or red outline shows where it will land. Selected things also have a Turn button.
- Stacks still take one cell. A stack's border fills clockwise as it nears a full stack of 50.
- Squeeze slots only take one-cell things.
- Sort into rows or columns (the Rows/Columns button). Right-click a second sort type to split each row (or column) by it; its name shows small in each cell. Arrange closes the gaps.
- Sorting, arranging and filing run quietly behind the game under a bar (Sorting, Arranging Bag or Taking Stock) for 1 to 3 seconds.
- Something with no room goes to overflow, as before: you carry it, and you're never stuck.
- Where things sit, and which way they're turned, is saved only on your machine.
- The carry limit is doubled.

## New in 0.21.6

- The hotbar is now two separate boxes. The left box holds E, R/G/B and 7–9; the right box holds Q and 1–6. The health-to-magic colour gradient still runs across both boxes.
- The menu buttons moved to the right side, just under the chat window (on desktop). Chat and menu sit above the Magic orb. On phones the menu stays along the bottom edge.

## New in 0.21.5 — the nine realms

- **Ash's nine realms replace the old ten elements**: Spirit, Light, Storm, Fire, Earth, Frost, Water, Iron and Chthonic. One set for biomes, materials, potions, enchanting, spells and dragons.
- **Each base biome carries one realm**: Sveppwood Spirit, Alfheim Glade Light, Valkyr Heights Storm, Muspel Ember Fields Fire, Jotun Highlands Earth, Frostmark Glacier Frost, Lindworm Fens Water, Ironwood Iron, Barrow Meadow Chthonic. Hybrids carry both of theirs.
- **An ailment per realm**: a creature's hit can leave the ailment of the biome's realm (up to 11%, more likely the lower your health). New: Afraid (Spirit: your blows land 30% softer), Blinded (Light: a quarter of your swings miss), Stunned (Storm: you can't move for a second), Slowed (Earth: 20% slower; a second hit while Slowed petrifies you for 1.5 s) and Soaked (Water: Storm and Frost hit 25% harder). Burning (Fire), Chilled (Frost) and Poisoned (Chthonic) stay. Bleeding is now Iron's: armed folk leave it wherever you meet them.
- **Spells keep their realm**: a Bolt or Nova cast in a creature's own realm does nothing to it ("immune"). Light is full strength under open sky by day, weaker under the canopy and at night, and bites Chthonic creatures 50% harder.
- **Your things come with you**: potions, crafted leanings, enchantments, spells and chest contents move to the realm of the biome that gave them their old element. Potions keep their names where they can.
- **Canopy shadows are 2.5 times larger and move far more slowly**: the fastest layer now moves at the speed the slowest one had.

## New in 0.21.4 — canopy shadows follow the sun

- The canopy shadows no longer drift with a random wind. From sunrise to sundown each layer slides slowly from left to right, as the sun moves across the branches; lower layers travel farther. At sundown they start over. They follow the host's clock, so every player sees the same shadows, and the same at the same hour every day.

## New in 0.21.3 — canopy shadows

- The shadows of Yggdrasil's branches drift over the ground in 2–4 seeded layers. The highest layer (long boughs) is the softest and drifts slowest; each lower one (branches, twigs, then leaves) is sharper and moves faster.
- Four layers hang in ring 6, just outside the Trunk, three in rings 7–9 and two farther out. Forest biomes add one, up to four. There are none inside the Trunk or over the Void.
- By day, faint sun shafts slant across the ground with the sun's angle, shaded by the branches. At night only a faint moon-shadow remains.
- Settings → Features → Canopy shadows turns it off.

## New in 0.21.2 — varied foliage

- Every large plant (trees of every kind, giant mushrooms and big ferns) now comes in two more forms. About one in five is 15% smaller. Another one in five is worn: a bitten edge on the crown or cap, browned leaves, a bark scar and a snapped limb (a dried frond on ferns). Which form a plant takes is fixed by the world seed, so everyone sees the same, and the world map shows them too.

## New in 0.21.1 — the hotbar in two groups

- The hotbar is now two small grids, as in the full-screen crafting layout. One holds Quaff (Q) in its top-right corner above Dig, Blink and Bamf (1–3) and skill slots 4–6. The other holds Act (E) in its top-left corner, quick slots 7–9 along the bottom, and a column of Feed (R), Tent (G) and Spells (B) on the right. Space still acts, as before.

## New in 0.21.0 — parity with Ash

A check pass against Ash's design, with bug fixes only. From here mAsh follows Ash's minor version.

- **Dragons appear again.** Since 0.13 a broken line had set their spawn chance to nothing, so none appeared. They live from ring 8 out (about 4,500 m from the Trunk).
- **Phone layout**: the compass and the biome banner sit under the character plate instead of over it and the minimap.
- Every earlier test passes again on the new world scale.

Still to come after parity: Ash's nine realms in place of the old ten elements, and ring crafting as mAsh's main crafting interface.

## New in 0.15.0 — companions and the start (catch-up with Ash)

- **The awakening**: a new character wakes as a Shadow (dark, at half speed) and chooses one of five bodies, from most masculine to most feminine. Taking one ends the Shadow. Existing characters are asked once too, and Character → Body… changes it later.
- **Haming by the real moon**: the moon you woke under sets your Haming. A waxing moon gives Ny (hare, stag, swan, bee, boar or squirrel), leaning to growing and creating: +10% Crafting, Botanist and Alchemist XP. A waning moon gives Nith (wolf, raven, bear, lynx, owl or eagle), leaning to protection and hunting: +10% Hunter and Study XP and +1 armour. Its fortune (1–5, highest near a full moon) raises drop rarity. Existing characters get theirs from the day they were born. It shows on the character plate and in the Character tab.
- **Companion commands: follow, stay and guard.** Set them in the Companions window, by clicking the companion frame or with V. Follow stays close and fights what comes within 6 m of you. Stay holds its spot. Guard keeps at your side and fights only what comes within 2 m of you.
- **Shared stats within 30 m**: your potion and food buffs add to your companion's attack and armour, and the XP you earn nearby grows it too.
- **Fainting instead of dying**: creatures can now fight back against your companion. When it falls it faints; stand beside it and press Space to tend it, or it gets up after 30 seconds.
- **The pen at the Trunk camp**: one companion follows you, and the others wait in a pen beside the camp, where you can see them. You swap companions at the camp; away from it you can only call yours back. Nisse still go out from anywhere.
- **Companion frame** under the party frames: name, level, health, command, and whether it's close enough to share.

## New in 0.14.0 — HUD and handling (catch-up with Ash)

- **Stamina and sprinting**: hold Shift to sprint at 1.5× speed. Stamina shows as a slim bar under the hotbar that hides when full, and refills quickly once you stop.
- **Compass strip** (top centre): N, E, S and W around the way you face, with the Trunk (✦) and the nearest Branch (◆) and how far each is.
- **Sun and moon dial** beside the minimap: the time of day, and the real moon's phase tonight.
- **Overlay map** (Tab): a see-through map of the ground you've explored over the world around you, off, faint or strong, with an opacity slider in Settings → HUD. A gold arrow points to the Trunk.
- **Hotbar tethers**: vines from the Health and Mana orbs to the slots that use or restore them. A slot whose content changes grows its vine again over 2 seconds.
- **Quick slots 7–9 for potions, food and draughts.** Select one in your bag and press "To 7", "To 8" or "To 9", then press the key to use it. Skill slots are now 4–6; anything you had on 7 or 8 moved to a free skill slot.
- **Quick bag** (I): a small pop-up with your quick slots, recent items (use, put on a quick slot) and your load. Shift+I opens the full inventory; Settings → HUD can make I open the full inventory instead.
- **Units and weight**: materials count in Units (logs, kg, m), shown on the stacks and in item details with each item's weight. The inventory shows a weight breakdown (worn, items, materials, silver) against your carry limit (30 kg + Might × 3 + your bag). Past the limit you walk slower, never stuck.
- **Squeeze slots**: with your bag full, "Squeeze one in" puts the next overflow item in one of up to three squeeze slots. Every other stack of 20 or more loses 5%.
- **Spare bags hold things** (one level): select a spare bag in your bag and press Open. It holds up to 12 things, but never another bag. A bag still holding things can't be worn until it's empty.
- **Search, filter and lock**: search your bag by name or filter by kind. "Lock slot" (or Alt-click) keeps a slot's item in place when you sort, file to the compendium or shift-click.
- **Highlights**: the most important button in a window glows green with a diamond; the second glows blue with a dot.

## New in 0.13.2 — map sharing, explore to a ring, path preview

- **Zoom out twice as far**: the mouse wheel, + / − and the Default zoom setting now go down to 0.175.
- **Share your map** (World Map → Share map…): pick one or more players in your world and they get everything you've explored added to their own map. It travels in small pieces alongside chat, so it takes a few seconds.
- **Explore to a ring** (World Map → Explore to ring…): everything out to the end of the ring you choose counts as explored. The land you actually walked stays explored if you undo it. Far-out map views are now drawn from a sample of each chunk, so they stay quick, and the map export covers the whole disc.
- **Hold the left mouse button to preview a path**: move over the land and you see the way you'd walk and how many steps it is (a red cross where there's no way). Let go to walk there. A plain click still walks as before.
- **The right-button route tracing is gone** for now.

## New in 0.13.1 — Ash's original scale, and fixes

- **The world is at Ash's original scale**: rings start at 250 tiles (1 tile = 1 m) instead of 24, so levels climb slowly and the world goes on for a very long way. The Trunk's edge is about 1,700 tiles from the centre. Groves are Ash-sized (radius 20–30), side branches use Ash's spacing and length, and the Trunk has more and bigger halls. Branch widths stay at 5, 4, 3 and 2 tiles. Old worlds generate differently.
- **Talking with Space works reliably**: Space now talks to someone standing right beside you even when you're facing away or a passing animal is next to you. Opening a new talk sets aside one you left unanswered instead of silently doing nothing.
- **Raakomage deals varied cards**: draws were nearly the same each time; they now go through the seeded random generator.
- The eight satellite Trunks in ring 26 are parked until the Beta version.

## New in 0.13.0 — Ash's world generation
The world is now made by Ash's world function (golden rings), drawn in mAsh's own 2D tiles, fog and sprites (`js/ashgen.js`).
- **26 golden rings**, each φ times the last (ring 1 is 24 tiles out, ring 5 164, ring 10 about 1,800, ring 15 about 20,000). Levels, danger and rarity follow your ring position, not raw distance.
- **The Trunk** (rings 1–5) is a solid wood mass you can't cut: walk around its core through seeded tunnels (a ring of them round the core, 24 radial ones and broken circles further out), with a few open halls. Nothing spawns inside. You wake at a camp just outside it, beside the first major root.
- **Branches**: 7 major and 7 minor roots grow from ring 4. Every Branch forks at ring 6 (leaving at 65°), then one in φ² every two rings, each steering to the centre of its own sector. Minor Branches end at ring 6 or 9 (a seeded seam) in **Ash groves**: a clearing, a fresh pool and Ash Buds to gather. Boughs from ring 6 join neighbouring Branches into a lattice; side branches and twigs sprout along them. All of them sway, and all give the 2× Branch speed.
- **Biomes from the Biome Sheet**: each unlocks at its ring and fades out by its fade ring; temperature and moisture pick the nearest climate centre, high elevation picks the mountains (Greyfell, Dvergr Holds, Surtsfell), high ley the magic biomes; new biomes get a frontier bonus where they first appear; about one cell in eight holds its microbiome (Wisp Hollow, Hanging Tree, Frost Geyser, Sunwell, Verdigris Seep, Fulgurite Field).
- **Void and Mist** from ring 8 and 10 outward, on a coarser region grid and more common further out. A Void is a gap in the world, ringed by Mist; only Branches cross it. Mist slows you to half speed (mAsh has no levitation yet).
- Not yet: Bridge obstacles, Ash Giants, seam flora, the satellite Trunks in ring 26, Void Hollows, levitation.
- Worlds from earlier versions regenerate with the new layout; chests and changes you made in them may sit somewhere odd. Dragons now appear from ring 8 (the rings are much larger).

## New in 0.12.3
- Opening a chest, storage or any container now shows a small **Bag** window beside it (just your bag's slots) instead of the full-screen menu, so both are in view. Drag, shift-click and Take all work as before; closing the container closes the bag too. Pressing I afterwards opens the full menu as usual.

## New in 0.12.2
- Fixed: loading a save file now brings its worlds back. Exports wrote world keys wrongly (`ld.SEED`); imports fix old files too and set the most recent as "Continue world".
- The title screen lists **Your worlds** (areas explored, last played); click one to continue it.
- A character's **name is permanent** once you play: it signs your save and is what hashes and checks use. **New character…** starts over in this browser (export first to keep the old one).
- **Nickname:** set it on the title screen or in Settings → Overview, any time. It's what others see on name plates, in chat, the party list, the map and your plate, with your real name beneath in small type.

## New in 0.12.1
- **Journey diary** (Journal tab, beside the Compendium): every encounter you meet, with who, where (biome, ring) and when, the response you chose, how it went, and any condition it gave or lifted. Walking away is noted too. Kept in your own save (up to 400 entries).
- **Story threads:** sometimes a new encounter opens with a line tied to one of your past ones ("You still owe Hagun of Sveppwood…"), picked by a Markov chain over story beats (debt, rescue, theft, kinship, oath, curse, revenge, repayment, homecoming) and seeded, so the same moment always gives the same line. Linked encounters gather under Story threads.
- **Reading back:** any entry, or a whole thread from first to last, opens a map with each entry pinned in order and the path you walked to get there (dashed). The music switches to the biome where that entry happened, and returns when you stop (untick "Biome music when reading back" to keep your current music). "Show on the world map" puts the same pins on the big map.
- **Settings → Saves → Export map image:** everything you've explored in this world as one PNG at the game's own 16 px a tile (very large maps step down to fit what the browser can make).
- Creatures can be fed from up to two tiles away: R feeds the one you face, or else the nearest within two tiles, and turns you toward it.
- Fixed: crafted bags (such as a 9 × 10) couldn't be equipped ("too small for everything you carry").

## New in 0.12.0
**Full-screen menu** (after the In-game UI map): Inventory (I), Character (C: Skills, Conditions and Companions side by side; P jumps there too), Crafting (K), Spellbook (B), Journal (J) and World map (M) are tabs on one screen. Q and E change tab, Esc or Close shuts it, and the world keeps running dimmed behind it. Name and level sit top left, silver top right, key hints along the bottom. Settings → HUD → "Menus open as" switches back to separate windows.

**Encounters follow the GDD's rules:**
- Results are seeded by world, NPC, the 30-minute slot, the response and the player: the same choice gives the same result.
- Final chances run 5–90%; the skill a response uses always earns XP, win or lose.
- Walking more than 20 m away ends an encounter ("fled"); that NPC won't meet you again in the same half-hour. Encounters no longer freeze you in place.
- Hostile NPCs that confront you bind you: you're held until it's resolved, unless something else hurts you.
- An ally within 20 m can talk to the same NPC to join; they watch, and share the skill XP.
- Conditions from the GDD's starter list (Raven-marked, Oathbreaker, Troll-touched, Beloved of the Alfar, Mead-sworn, Coward's name, Wyrd-woven, Hearth-friend, Shadow-kissed) come from some outcomes and lift through matching ones (Honor or Aid makes amends; a won Duel or Attack clears Coward's name). Each colours how NPCs greet you and nudges one attribute, which mAsh reads as Might → attack, Grace → speed, Vigour → health, Wits → magic. A day is one 26-minute cycle. They show on the plate and in Character → Conditions.

**Dragons:** Frost, Fire, Storm, Stone and Nidhogg-spawn, by the biome's element. They take up 2×2 tiles and fly like the `fly` command (rock, water and walls don't stop them), appear rarely from ring 5 outward (about 1 spawn point in 30), can't be tamed, and drop rich loot, three Rare hides and blood. They still keep to safe ground and out of the Trunk's clearing.

## New in 0.11.8
- Safe ground: aggressive creatures keep at least 10 m (10 tiles) from every NPC and every creature that has an encounter, so you can talk without being attacked. None spawn inside that radius; ones that chase you stop at its edge; any that end up inside don't attack and walk back out. Creatures that an encounter itself sets on you (an ambush, a fight you chose) and console spawns are exempt. Pets and Nisse are unaffected.

## New in 0.11.7
- Ailment chance now scales with lost health: 0% at full health, up to 11% as health nears zero (checked after the hit).
- Music is another 33% quieter: tracks now play at half the slider's value.
- Settings → HUD → **✥ Edit windows**: every button on the HUD and open windows greys out, and any panel or window can be dragged by clicking anywhere on it (mouse wheel over it scales it). Hidden panels show as outlines so they can be placed too. Done or Esc ends it.
- Settings → HUD: a Scale slider (50–200%) on each element's row.

## New in 0.11.6
- Lingering ailments. A creature's hit has a 15% chance to leave one, set by the element of the biome you're in: Ember → Burning (4 s), Rot → Poisoned (6 s), Frost → Chilled (4 s, 30% slower), Blood → Bleeding (5 s). Lava also leaves Burning (3 s). Damaging ailments take 1.5–2% of your health each second. They show as red-bordered condition icons and clear when you fall.
- Seventh boot upgrade, the Mercury's Treads analogue: drop Bark onto plain boots (Crafting 3) for **Barkwarden Treads**: +12% speed, and ailments last half as long.

## New in 0.11.5 — boots, League of Legends style
- Any boots: +8% speed (shown on the item). One pair is worn at a time, so boot bonuses never stack.
- With Crafting 3, drop one material onto plain boots (in the bag or worn) to make an upgraded pair. Each upgrade is final:

| Drop on | Becomes | Effect |
| --- | --- | --- |
| Ingot | Ironshod Boots | +12% speed, +3 armour (+1 per metal tier), creature hits deal 10% less |
| Blood Flask | Berserker's Greaves | +12% speed, attacks 12% faster |
| Potion | Seidr Shoes | +12% speed, +5 magic |
| Mineral | Runic Boots | +12% speed, ability and spell cooldowns 15% shorter |
| Leather | Fleet Boots | +18% speed, thickets and water slow you half as much |
| Heartsap | Wayfarer's Boots | +8% speed, or +30% with no wild creature within 7 tiles and no damage taken for 6 seconds |

- Each upgrade has its own painted icon. Wayfarer's bonus shows as a Boots condition while it's active.

## New in 0.11.4
- Two new equipment slots, Hands (Gloves) and Feet (Boots). Both drop as loot and can be crafted in the Crafting window (Gloves: shell + lining; Boots: shell + sole).
- Gloves help gathering: +6% (+3% per rarity step; crafted gloves +6% plus 1% per 80 Levels, total capped at 60%). That is the chance of one extra item from every pick, ore vein and tree chop, and digging that much faster.
- Leather and Linen: drop Bark onto Hide to tan Leather; drop 2 Flax Fibre onto Twigs (kept) to weave Linen. Drop a plant or animal specimen onto Linen to dye it. Both are better crafting stock than raw hide and fibre.
- Condition icons under the character plate, gold-bordered, with time left: Boots when you're faster (haste or a Branch), crossed-out Boots when a thicket or water slows you, Gloves while worn gear helps gathering, Shoulder or Slash when emboldened, Cloak when unseen, and others as glyphs. Hover for what each does.

## New in 0.11.3
- Painted icons (img/icons, about 450 KB of 128 px WebP) for weapons, armour, ores and ingots, hides, meat, potions, flowers, the seven skills, many abilities, spells, hotbar actions and four menu buttons.
- Armour art follows what it is made of (plate, leather or cloth) and switches to the Epic set at Epic rarity and above. Long crafted blades show the longsword, long axes the greataxe, Spirit- or Blood-leaning staffs the priest staff.
- Ores and ingots above Bronze, potions, Blood Flasks and flowers are tinted from one painting to their own colour.
- Anything without a painting keeps its procedural icon; items lying in the world keep their pixel sprites. `SC.paintedIcons=false` in the console switches back.

## New in 0.11.2

- **Every HUD element is shown by default.** Anything you had set to "hide after 3 seconds" is switched to shown once; anything you hid stays hidden.
- **Music** plays 25% quieter at every volume setting.
- **Chat** can be resized: drag its bottom-right corner (⤡) to show more lines. It remembers the size.
- **Tents are bigger inside than out:** the room is two tiles larger each way than the tent, so a 3×3 tent holds a 5×5 room. Every tent comes with a bedroll, a lamp, a storage chest (24 slots), a table with a stool, and a shelf, plus a rug; larger tents add more lamps and a centre pole.

## New in 0.11.1

- **Skills are back to levels 1–10**, as in Ash: about one ability unlocks at each level, and an encounter response tied to a skill gains 3% per level (+30% at level 10). Nothing is lost: each skill keeps its strength and only the level number changes (a level 3 skill from 0.9–0.11 shows as level 6). Fossils now tell their size and condition at Study 3 and their creature at Study 5.

## New in 0.11

- **Fossils:** bones from Ash's creatures: Radius & Ulna, Humerus, Femur, Left and Right Foot, Left and Right Claw, Pelvis, Spine & Scapula, Head, Wings and Tail, each Small, Medium or Large, and Near Perfect, Lightly, Moderately or Heavily Weathered, or Damaged. Dig for them (about one dig in three), find them now and then when mining, or pick them up from fossil beds (about one area in seven). **Study** decides what you can tell: level 1 the bone, 3 its size and condition, 5 the creature it came from and its tier.
- **Bringing them back** (Crafting → 🦴 Fossils): the left two-thirds are the twelve bones, the right third the creature they make. A skeleton needs the bones of its body plan (a wolf needs nine; a serpent three). Bones from similar creatures fit (any beast's femur can finish a wolf), and the result takes their average tier. Size sets its speed, condition its hit points. Spend 1 Heartsap and some of your own health: 10 raises it as skeletal undead, 40 or more brings it back as it lived. It joins your companions.
- **Several Nisse at once:** up to six can gather together (Companions → Send out to gather). Wild Nisse now turn up, rarely, in wooded lands; feed one to tame it.
- **Tents** are stopped only by mountains (Greyfell, Dvergr Holds, Surtsfell), water, the Void, Mist and hostile creatures. Trees, rocks and the camp no longer get in the way.
- **Branches** are at least 2 tiles wide everywhere.

## New in 0.10.1

- **Ash Wood theme** (the new default; players on the old blue Ash theme are moved to it once): panels on wood grain, windows framed by branches with knotted corners, rough plank buttons. A green glow marks the most important button in a window and a blue glow the second (chosen tabs and sort, the selected slot). Wood panels can be put on any of the other themes too (Settings → Overview → Wood panels).
- **Fungal glow in the world:** spore-violet and sulphur-yellow fungi grow on open ground: rare in most places, common in Sveppwood, Glowcap Grotto, Spore Barrens, Moss Bog and the caves, scarce in the cold. They glow dully all the time, and now and then one flares bright for a few seconds (with real light at night), so a bright one is in view only part of the time. Settings → Overview → Fungal glow turns them off.
- **Mushroom title screen:** big spotted caps with gills under them, slime mould creeping in from the corners with beaded rivulets, and translucent spores drifting up, all glowing violet and sulphur.
- **Two new sorts:** **Date** (newest at the top, in rows: last 5 minutes, last hour, last day, last week, earlier) and **Craft** (rows by which part of a form a material suits: Metal for blades, heads and points; Wood for grips, hafts and shafts; Hide and Fibre for grips, strings and linings; plus fuel, quench liquids, essence, brewing, crafted items, and things that aren't crafting parts).

## New in 0.10

- **Movement:** base walking speed is half what it was. Walking to a spot 1–3 tiles away is slower still (half speed), rising to full speed for trips of 7 tiles or more. Branches still double it.
- **Path preview:** hold the left mouse button and move over the land to see the way you'd walk to the square under the pointer (and how many steps). Let go to walk there.
- **Attack aims itself:** Space turns you to the most dangerous creature you can reach (the one that hits hardest, then the nearest) and strikes it.
- **Digging** takes 5 seconds (a ring shows the progress); moving stops it.
- **World map (M):** opens at the same scale as play and, zoomed in, shows the game's own tiles; zoomed out, the colour overview. Both are toned toward sepia. Hover any explored tile for its biome (ring, tier, element, danger) and, on plants, ore veins and trees, what you can gather there.
- **Hover tooltips in the world:** plants, ore veins and trees show what they give, with the biome.
- **Edit the hotbar and orbs:** they now have ✥ and 🖌 like every other panel (moving one lifts it out of the bottom row; Reset puts it back). The 🖌 editor window can be dragged by its title.

## New in 0.9.1

- **Inventory:** the details panel is half as wide again, and you can resize it from its bottom-right corner (it remembers the width). Sorting now lays your bag out in rows: each row is a group (least rare at the top for Rarity; the biome of origin for Biome; type, value band or first letter for the others), labelled on the left. A big group runs over several rows (the labels after the first are dimmed); when there isn't room for every group to have its own row, small groups share one.
- **Menu bar:** one row of icons along the bottom centre, under the hotbar (hover for the name and key).
- **Minimap zoom:** comma zooms in, full stop zooms out.
- **Chip** (the starting Nisse, formerly Chips) now spends 30 seconds on each gather, and only gathers from trees and plants. Its deliveries play the pickup sound 25% quieter.
- **Branches** show raised roots and veins in their tiles, joining from tile to tile, with the odd green glint of the tree's magic.

## New in 0.9

mAsh now carries Ash's rules for the things it's used to test: items and crafting, colour, narrative and encounters.

- **Crafting without recipes** (K): pick a form, put any suitable material in each part, choose how to work it, and the item's stats come from its materials and processes. Items get a Level from 1 to 800. Enchant with Heartsap and imbue with your Haming.
- **Golden rings**: Ash's 26 rings, scaled to mAsh's map, set biome bands and the tier of everything you gather (Ash's 22-step scale, Common up to Supreme).
- **Branches**: the eight spokes from the Trunk are Branches; you travel twice as fast on them.
- **Taming by feeding** (R), and **Nisse** that gather for you. Every character starts with one, called Chip.
- **Ash's seven skills** (crafting, wizardry, alchemist, study, hunter, botanist, inspect), levels 1 to 10 (since 0.11.1).
- **Spirit**, the tenth element. **Silver** replaces gold. Metals are named by tier (Common Iron … Supreme Iron).
- **Touch sticks** for phones and tablets.

Saves from 0.8 load: skills are converted to the 1–10 scale, Geologist becomes Study, Inspect starts at level 1, and Chip joins you.

## Play

Open the GitHub Pages site for this repository (see *Publish* below). No install or account needed.

- **Host:** type a name, pick or roll a seed, then **Create & host**. Your browser runs the world.
- **Invite:** open **Settings → Multiplayer** and send the invite code (it looks like `SEED.abcd1234`) to friends.
- **Join:** friends open the same site, paste the code under **Join a friend**, and they're in.

The world only exists while the host has it open, so keep the host's tab open (and preferably in front). Each player's character, inventory, compendium and explored map are saved in their own browser. **Settings → Saves → Export** downloads a save file; **Load save file…** on the title screen restores it.

### Controls

| Key | Action |
| --- | --- |
| WASD / arrows | Move; hold two keys (e.g. W + D) to walk diagonally. Walk into a low rock to jump over it |
| Left click | Walk to a tile; clicking a creature, NPC, chest, ore or tent walks there and uses it |
| Right button, hold and drag | Draw a path; let go to walk it |
| Middle-drag | Pan the view (middle-click or Home to recentre) |
| Space or E | Attack (turns you to the most dangerous creature in reach), talk, open, mine, pick up, enter tents, chop trees |
| 1 / 2 / 3 | Dig (5 seconds) / Blink / Bamf |
| Q | Drink best healing potion |
| 4–6 | Skill slots (abilities and spells) |
| 7–9 | Quick slots (potions, food, draughts) |
| Shift (hold) | Sprint (uses Stamina) |
| Tab | Overlay map: off, faint, strong |
| V | Companion command: follow, stay, guard |
| I · Shift+I | Quick bag · full inventory |
| G | Tent |
| R | Feed the creature you face, to tame it |
| P | Companions |
| L | Appearance editor |
| F5, or click the invisible square in the bottom-left corner | Console (see below) |
| B | Spellbook |
| I / K / J / C / M | Inventory / Crafting / Compendium / Skills / Map |
| Touch screens | Left stick moves (eight ways); right stick turns you and acts when you let go, with buttons for 1, 2, 3, Q and Feed. ☰ opens the menu. Size, opacity and left-handed layout are under Settings → Controls |
| U | Pastimes: Tablut and Raakomage |
| T | Chat |
| Mouse wheel, + / − | Zoom (default 0.5) |
| , / . | Minimap zoom in / out |
| Esc | Close windows / Settings |

## Features at a glance

- Infinite seeded world; creature levels run from 1 to 9001, rising with distance from the Trunk. Creatures show Ash's 22-step tier (Common at level 1, up to Supreme) and a descriptor in their name (Dire Wolf, Elder Lindworm).
- Tame creatures by feeding them, then name them, recolour them and keep up to 12 companions.
- Appearance editor: hue, saturation, brightness and pixel painting on front/back/side, up to 3 pixels past the sprite's edge.
- Readable items (scrolls, journals, Wisppers) with rich text: `[c=#ff8800]colour[/c]`, `[c=red]…[/c]`, `[b]`, `[i]`, `[h]heading[/h]`, `[br]` or new lines. Sign to seal the words forever.
- Tents with storage furniture inside (chest, crate, barrel, wardrobe).
- Biome mist and ambient music that crossfade as you travel (music fades over about 20 seconds; default volume 15%).
- Terrain: forests, trees and bushes can be walked through at half speed; water too, but it costs 5% of your health every second (magma in Muspel Ember Fields and Surtsfell, 20%). Half-height rocks can be jumped; full boulders cannot.
- Sight radius is 1.5× your base sight by day and 1.25× by night.

## Bags and crafting materials

- **Bag slot:** the bag you equip sets how many inventory slots you have. With no bag you have pockets (4 × 4). New characters start with a Hide Satchel (8 × 6); older characters are given one too.
- **Bags:** Belt Pouch 6 × 4 · Hide Satchel 8 × 6 · Frame Rucksack 8 × 8 · Traveller's Pack 9 × 8 · Delver's Pack 9 × 9 · Jotun Haul-sack 9 × 10 (the maximum). Tinker's Satchel (Crafting 5) adds one more row, up to 10.
- **Making them:** drag 3 Flax Fibre onto Hide for a Belt Pouch. Then drag materials onto a bag (in your bag or the one you wear) to make the next size: 4 Hide (Crafting 1), 6 Wood (Crafting 2), 8 Flax Fibre (Crafting 3), 10 Hide (Crafting 3), 12 Wood (Crafting 4). Or make a bag in the Crafting window from hide or fibre and a frame. A bag that's too small for what you carry can't be equipped.
- **Materials:** chopping a tree (face it and press Space; three chops fell it) gives a log of Wood every time, Bark about half the time and Twigs about one time in ten, after Ash's rule. Trees beside a Branch sometimes weep **Heartsap**. Beasts give Hide, Raw Meat and sometimes a Blood Flask. Flax Fibre comes with plants. Everything you gather carries the tier of the ring it came from. **+10 materials** in the bag window adds 10 each of Wood, Hide, Flax Fibre, Bark, Twigs, Heartsap, Blood Flasks, Common and Fine Iron Ore.
- **Combination glow:** hover an item and everything it can be crafted with lights up. Bright, pulsing glows are the common, useful crafts (smelting ore on Wood or Twigs, gems, bags); medium glows are two parts that suit a form (drop one on the other to open the Crafting window with both in place); dimmer ones are brews that make a plain tincture, or dyes. The tooltip says how many matches there are.

## Crafting (K)

Ash has no recipes, and neither does mAsh now. Open **Crafting** (K, or the menu button):

1. **Form**: a shape, not a recipe (Blade, Axe, Hammer, Spear, Bow, Staff, Shield, Helm, Armour, Leggings, Cloak, Ring, Pick, Hatchet, Bag).
2. **Materials**: any material in your bag that suits each part, and how many Units (1 kg, 1 litre, 1 metre or 1 log). A blade takes metal, bone, stone or crystal; its grip takes wood, leather, fibre or bone. Ore is smelted on the way.
3. **Process** (when the first part is metal or ore): heat and forge (uses 1 Wood or Twigs), fold up to 3 times (tougher, purer, a little lost), and quench in water, a Blood Flask or Heartsap. Quenching hardens but makes it more brittle, and the liquid lends its element. A flask isn't used up, but each use weakens it (100%, 62%, 38%, 24%, 15%, then about 9%). You can also infuse Heartsap for a Spirit leaning.
4. **Result**: a live preview of the item: its Level (1–800), damage, speed and reach (or armour), durability, elemental leanings, and with **Keen Eye** (Inspect) the full making and the fingerprint. The same choices always make the same item; different ones make different items. Making takes a few seconds that can't be hurried, and finishes even if you close the window.

Select a crafted item in your bag to **Enchant** it (1 Heartsap each; choose the effect and element). Each item has a capacity from its purity and charge; going over risks a side effect that the item's own making decides. **Imbue** it once to give it a name and lore: it's sealed with a fingerprint and gains 5%. Crafting skill cuts waste and instability, never the stats.

This is the first browser version of Ash's crafting rules; what testers find here feeds back into Ash's design.

## Rings, tiers and Branches

- **Rings:** Ash's world is 26 golden-ratio rings around the Trunk. mAsh scales them to its map (ring 1 is the camp, ring 26 starts about 4,000 tiles out). The location plate shows your ring and its material tier.
- **Tiers:** everything you gather or loot carries the tier of the ring it came from: Common up to ring 7, then one step every two rings, up to Supreme; about one find in seven comes out a tier higher. Creatures show their ring's tier too.
- **Branches:** the eight roads from the Trunk are its Branches. Walking on one doubles your speed. There's no momentum damage in mAsh.

## Taming and Nisse

- **Taming:** stand close to a creature, face it and press **R** to feed it from your bag. Plant-eaters take plants or bread, meat-eaters take meat or animal specimens, and some take anything. Each feed calms it (it won't attack you while calm, and holds still to eat). Bigger and higher-tier creatures need more feeds; Hunter helps a little. Hurting it starts over. Bosses, Mares, Lost Shadows and Vættir can't be tamed.
- **Nisse:** small spirits that gather instead of fighting. Summon one in Companions (P) and it looks for trees and plants near you, spends 30 seconds collecting from a tree or plant, and brings you what that place gives, at that ring's tier. Every character has one called Chip.

## Skills

Ash's seven encounter skills: **Crafting, Wizardry, Alchemist, Study, Hunter, Botanist and Inspect**, each from level 1 to 10, as in Ash. They rise with use and unlock an ability at about every level. In encounters, a response tied to a skill gains 3% per level (+30% at level 10). Study takes over from Geologist (minerals, mining, digging). Inspect is new: Keen Eye (an item's tier, Level and making), Danger Sense (hostiles on the minimap), Secrets (buried caches on the minimap) and True Worth (what a creature eats and how many feeds it needs).

## Command spells

In the Spellbook, the **Rune of Command** aspect runs a console command line when the spell is cast, instead of a set effect. Join several with `;`. Placeholders: `{x} {z}` your position, `{fx} {fz}` the tile ahead, `{cx} {cz}` the tile under the mouse, `{tx} {tz}` your target. Examples: `terrain water 2 at={cx},{cz}` · `tp {cx},{cz}` · `spawn wolf 2; heal`. Errors and results appear as captions.

## Pastimes: Tablut and Raakomage

The two table games from Ash. Open **Pastimes** (U, or the menu button) to practise against an NPC at three strengths, or to challenge another player in your world. They get an invite they can accept or decline. Some people you meet also offer a game for a stake: look for **Play Tablut** or **Play Raakomage** in encounters. Win and they pay the stake (plus a little loot and XP); lose and you pay; a draw leaves both stakes where they were.

- **Tablut:** the 9×9 tafl game Linnaeus recorded in 1732. Sixteen attackers move first against eight defenders and the king; pieces move like rooks. Trap an enemy between two of yours, or against the empty throne. Only the king may stop on the throne. The king escapes at any edge, and is taken by four attackers on the throne, three beside it, or two elsewhere. A side with no legal move loses; threefold repetition is a draw.
- **Raakomage:** a card game of halls and curses. Your Forge, Hof and Mead-hall give Iron, Runes and Warband at the start of each turn. Each card costs one resource: Blessings raise your houses or resources, Curses lower your foe's, Deeds build or attack. Play one card or discard one (right-click, or the Discard button); some cards let you play again. Damage hits the Palisade before the Hall. Win by raising your Hall to 50, bringing your foe's to 0, or gathering 150 of any resource.

## HUD and interface

Health and magic sit in two half-circle orbs anchored to the bottom of the screen, either side of the hotbar, with the numbers shown inside. The hotbar's backdrop runs from Health Red on the far left to Mana Blue on the far right, and each end loses its colour as that pool empties. The top-left plate keeps your name, level, silver and active effects.

- **Move, scale and recolour any window or panel** (the hotbar and the health and magic orbs too). HUD panels show a faint ✥ (drag to move, mouse wheel to scale) and 🖌 in their corner; windows have 🖌 beside the close button and move by their title bar. The 🖌 editor has scale, opacity, five colours (background, border, accent, text, buttons), **Override all UI** (every window and panel takes this one's colours), **Reset** and **Reset all UI**. Layouts are saved in your browser.
- **Captions go to chat history:** every message that pops up (loot, warnings, companion speech, encounter results, entering a biome) is also written, with the time, into the chat panel, so you can scroll back if you missed it.
- **Screen effects:** a subtle oval vignette and a gentle focus blur toward the edges (Settings → Features → Vignette and edge blur).
- **Wind:** trees, flowers and grasses in every biome sway, each at its own phase; exposed places (Valkyr Heights, the Glacier, the Jotun Highlands) sway faster and sheltered ones (Sveppwood, Glimmerwood, the caves) slower.

## Sound

Settings → Audio has **Master**, **Music** and **Effects** volumes (100%, 15% and 70% by default), plus Mute all and Mute music only. The console's `volume` command takes a channel too (`volume effects 40`).

- **Ambience:** each biome has its own layered bed (wind, forest birds by day, night insects after dark, cicadas, rain and thunder on the stormy heights, the sea on the fjord, caves, magma), plus nearby water (streams and rivers), magma and the Trunk's campfire. Inside a tent you hear a small fire. Occasional spot sounds: ravens, wolves at night, frogs, gulls, thunder, a distant smithy in the dwarven halls.
- **Effects:** footsteps (grass, snow, stone, wood inside tents, splashes in water), swings, hits, hurts, deaths, monster deaths, jumps, loot and rare loot, coins, level-ups, drinking, crafting and brewing, mining, digging, chests, tents, teleports and spells, taming, encounters, Tablut pieces and Raakomage cards, wins and losses, chat and challenges, and the interface.

## Console

Press **F5** or click the invisible square in the very bottom-left corner. The console is modelled on Ash's: a resizable wood-framed window you can drag by its title bar, with **+** for a second console, minimise (it docks as a tab, bottom left), maximise and close. Enter runs a command; Tab completes it; ↑ ↓ step through history; Ctrl+L clears the log; F5 or Esc closes it.

| Command | Does |
| --- | --- |
| `help [command]` | Lists the commands, or one command's syntax |
| `where` · `players` · `fps` · `version` | Position, biome, level and tier; who's in the world; frame rate |
| `zoom <0.175–2.5>` · `volume <0–100>` | Camera zoom; music volume |
| `console` | Opens a second console |
| `exploremap [on \| off]` · `resetmap` | Cheat: reveals the whole map (view only, never saved) |
| `nocost [on \| off]` | Cheat: magic stays full, and crafting, brewing and drinking use nothing up |
| `tp <x,z>` · `tp <x> <z>` · `tp <player>` | Cheat: teleport to coordinates (as `where` shows them) or beside another player |

Cheats affect only you, and the lit flags under the title show which ones are on.

**More commands**, after JereKuusela's World Edit Commands and Valheim's devcommands (`help <command>` gives the syntax):

| Command | Does |
| --- | --- |
| `god` · `ghost` · `fly` (or `noclip`) · `heal` · `speed <0.25–5>` | Cheats for you: no damage; creatures ignore you; walk over rock, water and walls; full health and magic; walking speed |
| `give <item> [count] [m=<metal>] [r=<rarity>]` | Items into your bag (`give iron sword`, `give wood 50`) |
| `raiseskill <skill> <levels (1–10)>` · `resetskill <skill>` · `pos` · `goto` · `findmobs [radius]` · `wind <0–4>` | Skills; position; teleport; nearby creatures; how hard plants sway |
| `terrain <kind \| reset> [radius=<0–12>] [square] [at=<x,z>]` · `undo` · `redo` | Paint tiles (grass, flowers, path, water, deep, tree, rock, lowrock, sand, floor, hole …) |
| `object <info \| remove \| kill \| heal \| tame \| level=<n> \| health=<n>>` | Acts on the creature under the mouse, faced or beside you; `remove` also clears ore, plants and NPCs |
| `spawn <creature \| item> [amount] [level]` (also `spawn_object`) · `tame` · `killall [radius]` | Creatures around you, or items into your bag |
| `tod <dawn \| noon \| dusk \| midnight \| 0–1 \| hour>` · `skiptime <90s \| 5m \| 2h \| 1d>` | Move the world's time forward |
| `devcommands guests on \| off` | Host only: let guests use the world-changing commands (terrain, object, spawn, tame, killall, tod, skiptime) |

## Editing names and biomes

The `data/` folder holds CSV exports of every name in the game (items, biomes, creatures, NPC kinds, the 100 NPC name adjectives, encounter responses, skills, abilities and more), plus `biomes.csv` with every biome setting. Edit them in any spreadsheet app and send them back to have the changes built into the game. The game doesn't read these files directly yet.

## Publish on GitHub Pages

1. Create a new repository on GitHub (it can be public or, on paid plans, private) and upload every file in this folder, keeping the `css/`, `js/` and `audio/` folders. The web uploader takes up to 100 files at a time; if it complains, upload the `audio/` folder in a second batch.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to *Deploy from a branch*, choose the `main` branch and the `/ (root)` folder, then **Save**.
4. After a minute or two the site appears at `https://<your-username>.github.io/<repository-name>/`. Share that link with friends.

## How multiplayer works

Players find each other through the free public [PeerJS](https://peerjs.com) broker, then connect **directly, browser to browser** (WebRTC). The host's browser runs the monsters, chests, NPCs and encounters and streams them to everyone else. No game server is needed.

### If joining fails

- **"No world is open with that code right now"**: the code is wrong, or the host has left. The host's tab must stay open with the world loaded (the code changes each time the host reloads).
- **"The host was found, but your two networks won't let the browsers link up directly"**: the code is right, but a home router, mobile network, VPN or firewall is blocking direct links. This is common; it needs a **relay (TURN server)**:
  1. Make a free account at **metered.ca** (Open Relay TURN, 20 GB a month free) and create a TURN app.
  2. Copy its credentials URL, which looks like `https://YOURAPP.metered.live/api/v1/turn/credentials?apiKey=…`.
  3. **For everyone at once:** paste it into `SC.TURN_API` in `js/config.js` and re-upload that file. **Or per player:** title screen → **Network settings…** (or Settings → Multiplayer) → paste it → **Save and test**. One player having a relay usually fixes it; both is safest.
- **"Could not reach the host"** after a long wait: the broker didn't answer in time. The game retries once by itself; try again, and make sure both of you have the same version of the site loaded (refresh both tabs).
- To avoid relying on the public broker, run your own [PeerServer](https://github.com/peers/peerjs-server) and put its address in `SC.PEER` in `js/config.js`.

## Files

- `index.html`, `css/style.css`: page and interface
- `js/config.js`: network settings
- `js/core.js`, `js/data.js`, `js/items.js`: utilities, biomes, creatures, encounters, abilities, item database
- `js/craft.js`: the crafting core (materials, processes, forms, item Level, enchanting, imbuing), pure logic with no page code
- `js/ash.js`: Ash's rules: rings, tiers, Spirit, skills 1–10, silver, Branches, taming by feeding, Nisse
- `js/crafting.js`: the Crafting window, crafted items' stats, enchant and imbue
- `js/joy.js`: touch sticks
- `js/world.js`, `js/host.js`: infinite world generation and the host simulation
- `js/icons.js`, `js/render.js`: item icons and the WebGL renderer
- `js/extras.js`: new creatures, portraits, appearance editing, readable text, mist and music
- `js/ui.js`, `js/ui2.js`, `js/powers.js`, `js/main.js`: interface, abilities and tents, and the game loop with networking
- `audio/`: biome music

## Credits

- Music (0.23.0): the **Bonfires** dungeon music pack and **Darkness and Demon Fields** (the `.ogg` tracks in `audio/`, replacing Ars Sonor for a mood test). Check the licences the packs were released under before publishing, and keep this credit.
- Sound effects and ambience: the Free Sound Pack (TM 355) and the ambience loops supplied for this build (`audio/sfx/`, `audio/amb/`, converted to OGG). Check their licences before publishing.
- Fonts: Averia Serif Libre, MedievalSharp and Courier Prime (Google Fonts).
- Multiplayer: [PeerJS](https://peerjs.com) over WebRTC.

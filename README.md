# mAsh

A small browser cousin of **Ash**. It borrows Ash's biomes, elements, creatures, folklore beings, flora and per-tier descriptors, and keeps SortCraft's engine: WebGL, a seeded infinite world, and host-run multiplayer by invite code.

You wake as a Shadow beneath the great Ash, with no memory. It's a browser RPG about exploring outward, collecting and sorting. The world is generated from a seed and grows forever in every direction. Biomes get stranger, deadlier and richer the farther you go from the World Tree.

**Rated 16+:** fantasy violence and blood (blood can be switched off in Settings).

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
| Middle-drag | Pan the view (middle-click or Home to recentre) |
| Space or E | Talk, attack, open, mine, pick up, enter tents, chop trees (for Wood) |
| 1 / 2 / 3 | Dig / Blink / Bamf |
| Q | Drink best healing potion |
| 4–8 | Quick slots (abilities and spells) |
| G | Tent |
| R | Tame the creature you face (once it's below half health) |
| P | Companions |
| L | Appearance editor |
| F5, or click the invisible square in the bottom-left corner | Console (see below) |
| B | Spellbook |
| I / J / K / M | Inventory / Compendium / Skills / Map |
| U | Pastimes: Tablut and Raakomage |
| T | Chat |
| Mouse wheel, + / − | Zoom (default 0.5) |
| Esc | Close windows / Settings |

## Features at a glance

- Infinite seeded world; creature levels run from 1 to 9001, rising with distance from the Trunk. Creatures show Ash's 22-step tier (Common at level 1, up to Supreme) and a descriptor in their name (Dire Wolf, Elder Lindworm).
- Tame any creature (a host setting), then name it, recolour it and keep up to 12 companions.
- Appearance editor: hue, saturation, brightness and pixel painting on front/back/side, up to 3 pixels past the sprite's edge.
- Readable items (scrolls, journals, Wisppers) with rich text: `[c=#ff8800]colour[/c]`, `[c=red]…[/c]`, `[b]`, `[i]`, `[h]heading[/h]`, `[br]` or new lines. Sign to seal the words forever.
- Tents with storage furniture inside (chest, crate, barrel, wardrobe).
- Biome mist and ambient music that crossfade as you travel (music fades over about 20 seconds; default volume 15%).
- Terrain: forests, trees and bushes can be walked through at half speed; water too, but it costs 5% of your health every second (magma in Muspel Ember Fields and Surtsfell, 20%). Half-height rocks can be jumped; full boulders cannot.
- Sight radius is 1.5× your base sight by day and 1.25× by night.

## Bags and crafting materials

- **Bag slot:** the bag you equip sets how many inventory slots you have. With no bag you have pockets (4 × 4). New characters start with a Hide Satchel (8 × 6); older characters are given one too.
- **Bags:** Belt Pouch 6 × 4 · Hide Satchel 8 × 6 · Frame Rucksack 8 × 8 · Traveller's Pack 9 × 8 · Delver's Pack 9 × 9 · Jotun Haul-sack 9 × 10 (the maximum). Tinker's Satchel (Crafting 25) adds one more row, up to 10.
- **Making them:** drag 3 Flax Fibre onto Hide for a Belt Pouch. Then drag materials onto a bag (in your bag or the one you wear) to make the next size: 4 Hide (Crafting 1), 6 Wood (Crafting 3), 8 Flax Fibre (Crafting 5), 10 Hide (Crafting 8), 12 Wood (Crafting 12). A bag that's too small for what you carry can't be equipped.
- **Materials:** Wood from chopping trees (face one and press Space; three chops fell it), Hide from beasts, Flax Fibre with plants you gather. **+10 materials** in the bag window adds 10 each of Wood, Hide, Flax Fibre, Bronze ore and Iron ore.
- **Combination glow:** hover an item and everything it can be crafted with lights up. Bright, pulsing glows are the common, useful crafts (smelting, forging, gems, bags); dimmer ones are brews that make a plain tincture, or dyes. The tooltip says how many matches there are.

## Command spells

In the Spellbook, the **Rune of Command** aspect runs a console command line when the spell is cast, instead of a set effect. Join several with `;`. Placeholders: `{x} {z}` your position, `{fx} {fz}` the tile ahead, `{cx} {cz}` the tile under the mouse, `{tx} {tz}` your target. Examples: `terrain water 2 at={cx},{cz}` · `tp {cx},{cz}` · `spawn wolf 2; heal`. Errors and results appear as captions.

## Pastimes: Tablut and Raakomage

The two table games from Ash. Open **Pastimes** (U, or the menu button) to practise against an NPC at three strengths, or to challenge another player in your world. They get an invite they can accept or decline. Some people you meet also offer a game for a stake: look for **Play Tablut** or **Play Raakomage** in encounters. Win and they pay the stake (plus a little loot and XP); lose and you pay; a draw leaves both stakes where they were.

- **Tablut:** the 9×9 tafl game Linnaeus recorded in 1732. Sixteen attackers move first against eight defenders and the king; pieces move like rooks. Trap an enemy between two of yours, or against the empty throne. Only the king may stop on the throne. The king escapes at any edge, and is taken by four attackers on the throne, three beside it, or two elsewhere. A side with no legal move loses; threefold repetition is a draw.
- **Raakomage:** a card game of halls and curses. Your Forge, Hof and Mead-hall give Iron, Runes and Warband at the start of each turn. Each card costs one resource: Blessings raise your houses or resources, Curses lower your foe's, Deeds build or attack. Play one card or discard one (right-click, or the Discard button); some cards let you play again. Damage hits the Palisade before the Hall. Win by raising your Hall to 50, bringing your foe's to 0, or gathering 150 of any resource.

## HUD and interface

Health and magic sit in two half-circle orbs anchored to the bottom of the screen, either side of the hotbar, with the numbers shown inside. The hotbar's backdrop runs from Health Red on the far left to Mana Blue on the far right, and each end loses its colour as that pool empties. The top-left plate keeps your name, level, gold and active effects.

- **Move, scale and recolour any window or panel** (everything except the hotbar and the health and magic orbs). HUD panels show a faint ✥ (drag to move, mouse wheel to scale) and 🖌 in their corner; windows have 🖌 beside the close button and move by their title bar. The 🖌 editor has scale, opacity, five colours (background, border, accent, text, buttons), **Override all UI** (every window and panel takes this one's colours), **Reset** and **Reset all UI**. Layouts are saved in your browser.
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
| `zoom <0.35–2.5>` · `volume <0–100>` | Camera zoom; music volume |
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
| `raiseskill <skill> <levels>` · `resetskill <skill>` · `pos` · `goto` · `findmobs [radius]` · `wind <0–4>` | Skills; position; teleport; nearby creatures; how hard plants sway |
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
- `js/world.js`, `js/host.js`: infinite world generation and the host simulation
- `js/icons.js`, `js/render.js`: item icons and the WebGL renderer
- `js/extras.js`: new creatures, portraits, appearance editing, readable text, mist and music
- `js/ui.js`, `js/ui2.js`, `js/powers.js`, `js/main.js`: interface, abilities and tents, and the game loop with networking
- `audio/`: biome music

## Credits

- Music: **Ars Sonor** (the `.ogg` tracks in `audio/`). Check the licence the tracks were released under before publishing, and keep this credit.
- Sound effects and ambience: the Free Sound Pack (TM 355) and the ambience loops supplied for this build (`audio/sfx/`, `audio/amb/`, converted to OGG). Check their licences before publishing.
- Fonts: Averia Serif Libre, MedievalSharp and Courier Prime (Google Fonts).
- Multiplayer: [PeerJS](https://peerjs.com) over WebRTC.

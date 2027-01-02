# Ruin Runner: handoff brief for an AI or developer

Read this first, then `index.html`. `CHANGELOG.md` has every change so far (81), newest first.

## What it is
A top-down indie maze game, Gauntlet-like, meant to become an online multiplayer dungeon crawler.
This is a browser prototype: ONE self-contained HTML file (about 3,100 lines, 450 KB), vanilla
JavaScript on a canvas. No build step, no libraries, art and font embedded.

- Run it: open `index.html` in a desktop browser.
- Code: https://github.com/justinoconnell7-code/ruin-runner2 (public, may lag behind this copy)
- Online play only works when hosted as a claude.ai artifact (it uses `window.claude.use('room')`,
  host runs the game). Opened as a plain file, solo and AI teammates work; online is disabled.

## How the owner likes to work
- Casual messages with typos; keep replies short and in plain language.
- Build only what is asked. State your interpretation and the numbers you chose.
- For art or design choices, show several mockup options BEFORE building.
- When they say they like something, do not redraw or swap it.
- Log every change in CHANGELOG.md and keep an undo copy ("undo 7" must work).
- When a game number changes, update the wiki too (the owner keeps a private one; ask for it).
- Push to GitHub only when told "push it".

## Game today
**Flow:** title screen (castle; pick up to 5 heroes, right-click swaps male/female) -> town
(5 race quarters, NPCs, shops, mana orb, starting gear) -> portal -> floor 1 -> floor 2 -> deeper.
Floor time is 300 s on floor 1, plus 120 s per floor. Running out sends you to town. Death is permanent.

**Races:** elf, human, barbarian, dwarf, beastman (code id `fox`). Any race can take any role,
except barbarians cannot be mages. Race powers are first drafts: elf spirit contract, barbarian soul
tattoos, dwarf numbered items with cooldowns, beastman one of three beast gifts, human trade discount
and better mana odds.

**Progression:** XP comes only from the first kill of each monster type. Level 2 needs 3 XP (three different kinds of monster), after that level N needs N XP.
Levels give no stat points; each adds one essence slot (mages get none). Essences are meant to be the
main source of stats but do not drop yet. Currency is souls (red crystals): tier 1 = 20, tier 2 = 100,
tier 3 = 300. Prices are deliberately high (longbow 12,000, magic missile tome 5,000, grapple 30,000).

**Floor 1:** randomised ruin maze, goblin camps with huts, roaming packs, bat dens, ghouls far from
the portal, one rare undead human, a few goblin shamans (no area spells, cast rarely). All tier 1, easy. No chests or
items: floor 1 is for beginners. What goes in chests is undecided; ask the owner.

**Floor 2:** glowing night forest, 112x84 tiles, bare dead trees (the owner loves these), no goblins.
Dire wolves in 18 packs: 3 shadow stalkers each (fade nearly invisible, one lunges PAST you with a
swipe while the others circle), plus 2 blight wolves in 8 packs (charge up, throw 3 zaps).
Mood only: crows, rustling bushes with eyes, mist.

**Bonus room:** the old floor 2 ruin maze, console `!bonus`. Floors 3+ are still ruin mazes.

**Mages:** element found on awakening (fire burns, lightning stuns, air knocks back, water soaks).
Mana 75 at level 1 on floor 1, +25 per floor down, +10 per level, +5 per achievement, 3/s regen.
Left click: cheap bolt (0.7 s, 1 mana). Element spell: instant, 25 mana, area burst, friendly fire.
Soak: 1 stack per bubble, max 5, 6 s; at 3 stacks 5% slower. Water does NOT heal.

**Combat:** friendly fire 50%. Crouch lets shots pass over; shields block when crouched
(buckler 30%, medium 42%, large 60%, tower 85% of melee), bigger shields need Strength and slow you.
Carried weight over half of Strength+Endurance+Leg Power costs 2.5% speed a point, max 40%.

**Also in:** climbing (boots, picks, grapple), day/night and weather, AI teammates that dodge, block,
drink potions and retreat, book-style menus (no page flipping: owner had it removed), rebindable keys.

## Finding things in index.html
Sections are marked with `// ---- Name ----` comments. Tuning tables: `CFG`, `SHEET`, `WEAPONS`,
`SHIELDS`, `FOES`, `WOLF`, `FOREST`, `SPOOK`, `MANA`, `SOAK`, `AI`.
Key functions: `build`, `buildForest`, `update`, `goblinAI`, `wolfFight`, `ally_control`, `draw`,
`renderSheet` (menus), `applySnap` (online), `command` (console).
Map values: 0 floor, 1 wall, 3 portal, 4 solid prop or tree. Tile 32 px.
If you add a monster, append it to `FOES` (order matters for online sync).

## Testing
Press `-` for the console; type `!help`. Useful: `!next`, `!town`, `!bonus`, `!mage water`, `!swap`,
god mode, no monsters, stop timer.
Automated checks were done with Playwright (headless Chromium), calling game functions directly:
    squad.length=0; addPick('fox'); addPick('dwarf'); startAlone(squad.slice(1));
    floor=2; seed=5; build(); for(let i=0;i<600;i++) update(1/60);
Syntax check: extract the <script> block and run `node --check` on it.

## Wanted or undecided (do not build without asking)
- Essences (drops, skills, passives, stats), a deep stat system
- Character creator; possibly rolling for rare, powerful mages
- Healers / divine power
- Numbered items (the owner will say which items are numbered)
- Drop table for the rare undead human (proposed, not approved)
- Better water spell art; more monster types; no sound exists yet

## If doing a big overhaul
- It is one large file with global state, and host-authoritative networking threaded through it.
  Splitting into modules and separating simulation from drawing would be the first step.
- Keep a playable build at every step, and keep seeds deterministic for map generation (online
  clients rebuild the map from the seed).
- Keep the look the owner approved: ruin maze, forest with its dead trees, black wolves, book menus.

## Check before releasing publicly
See CREDITS.md. The UI pack is CC BY 4.0 (credit required). The watchtower art came from a pack with
no license file, and the embedded font's license was not recorded. Confirm both.

## The 2D/3D version (branch `2d-3d`)
- Play `index-3d.html`. Keys: `N` next look, `Q` / `E` turn the camera (so climb/talk is `F`, drink is `X`, locked spell 2 is `H` in this version), `L` next picture filter. There is no 2D switch any more (change 106): the 2D world drawing is only a plain backup for browsers without 3D, so new things need no 2D version.
- Those are the defaults: every key can be changed in Settings. New controls go in `ACTIONS` (3D ones via `3d/build.py`), never as a fixed key.
- `index.html` is still the real game: rules, maps, AI, HUD, menus, online. **Never edit `index-3d.html` by hand.**
  Change `index.html`, `3d/models.js` or `3d/view3d.js`, then run `python3 3d/build.py`. If a patch no longer fits, the build stops and says which.
- `3d/view3d.js` replaces only the world drawing. It asks the game's own sprite code to draw each hero, monster and prop,
  then stands that picture up in a three.js scene. New monsters drawn with `blit` appear in 3D with no extra work.
- `3d/models.js` holds every 3D prop, one short entry each in `MODELS`, built from boxes, tubes and clumps in the original palette.
- 1 unit = 1 game pixel. Game x is X, game y is Z, height is Y. Walls are `H` (54) tall.
- The three looks are the `LOOKS` table at the top of `3d/view3d.js`. The owner has not picked one yet.

### Characters in 3D
- Style: "Tall blocks" (number 6), picked by the owner.
- OWNER RULE: armour and weapons must be visible on the character when equipped. Any new item needs a model.
- `3d/characters.js`: `WPN` (held items), `CHEST` and `HEAD` (worn items), `RACE` and `OUT` (bodies and class outfits), `PART` (joints),
  `Act3` (the moves). A new item is one entry, and it fits every race. `view3d.js` decides who wears what (search `gear=`).
- `CHEST.iron`, `CHEST.gold`, `CHEST.robe` and `HEAD.gold` are ready-made looks; iron and gold are not items in the game yet.
- Helmets say how much hair they hide (`cover`); ears, horns, beards and snouts must stay visible.
- Monsters have no swing timer in the rules, so the view starts a swing when their cooldown (`cd`) jumps up.

### Teammates and pings
- `TEAM`, `formation`, `aiPost`, `aiFoe`, `ally_control`: the perimeter and how they fight. `PINGS`, `command_`, `orderNow`: the ping wheel and its orders.
- These, like all rules, live in `index.html`, so the 2D view has them too. The change log says what changed from number 90 on.

### Open issues
See `3d/ISSUES.md`.

## Inventory and ground loot (change 95)
`itemInfo(id)` knows every item by a short name (`paper:3`, `w:axe`, `sh:2`, `mail`, `hook`, `own:1`, `potion`, `loot:0`). Worn things are still the old flags on the hero; `h.bag` holds spares, `h.pin` the paper on the belt. All actions go through `bagAct` on the host; guests ask with `askBag`. Dropped things are `items` of type `drop` with negative ids, sent in the snapshot's `hk`.

## Castle and bosses (change 96)
`placeCastle`, `carveCastle` (layout in tiles), `paintCastle` (floor and rugs), `castleWall` (which stone goes where). Its art is `CASTLE_ART`, one voxel = 2 game pixels; `vox(key)` unpacks it, `standPic` makes the 2D picture, `Kit3.voxels` the 3D model. Use `ri()`/`rand()` for anything about the layout, never `Math.random`, or guests build a different castle.
Bosses: `FOES.king`, `FOES.princess`, `FOES.echo`; numbers in `BOSS`; fighting in `bossAI`. States: 9 asleep, 7 waking, 1/3/5 winding up (shown by `bossMarks`), 6 charging, 8 resting. The forest ground is kept at half size to save memory.

## Priests (change 98)
`h.div` 0 untested, 1 no, 2 priest. Numbers in `DIVINE`; `channel` heals, `cure` cures, `ordain` makes one. Testing console: `!priest`. Calling quests are `CALL_QUESTS` (numbers 5 and up in `quests`).

## Guild (change 101, single player only)
Everything lasting is in `G` (see `newGuild`). `G.bench` = members resting in town, full hero objects. `h.who` = name and deal (`founder`, `hour`, `clear`, `party`, `carry`). `goDeeper` / `goHome` / `carryOn` are the only ways a trip moves on or ends. `recruit()` makes a hireling, `newQuest()` a quest. Save: `saveGuild`, browser storage key `ruin-runner-guild`, only written in town.
Owner's plans, not built: putting your own character up for hire, essences, more shield stat rules.

## The round town (changes 102 and 103)
(laid out again in change 105) Everything is in tiles, middle 66,57. `layStreets` holds all streets (`hw` = half width), `SQUARES` the peoples' squares, `PAVED` paved corners, `CANAL` the canal. `HOUSES` are the fixed shops; `buildTown` then lines every street with houses (fixed random numbers, so everyone gets the same town) and gives each a footpath (`PATHS`). `streetNear(x,y)` under 1.25 means paved: nothing solid may stand there. A building has `rot` (which way its front looks) and `kind` for the great ones (`ghall`, `vtower`). To open one of the "opening soon" shops, give it an entry in `SHOPS` or a room in `ROOMS` and `DOORS`. Townsfolk and animals are looks only and differ per player.
Rooms are real tiles in a strip below the town (`ROOMS`, rows 116 and up); `useDoor` moves you in and out, `roomOf` says where somebody is. The 3D view hides the town while you are inside.
House models: Kit3 key `hs~people~width~depth~floors~variant`, made in `3d/village.js`.
The 2D view has simple stand-ins for the new things.

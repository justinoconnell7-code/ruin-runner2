# Ruin Runner change log

Newest first. "Undo file" is the saved copy from just before that change.
To undo, tell Claude the change number (for example "undo 7").

| # | Date | Change | Undo file |
|---|------|--------|-----------|
| 143 | Jan 2 | Gear screen: everything worn and the turning hero on the left, inventory on the right, with tabs to switch between it and the stats page. Healing no longer redraws the squares, which could swallow a double click | `renderBag`, `GEAR_TABS` |
| 142 | Jan 2 | Settings in three short tabs (Screen, Picture and team, Keys) instead of one long page, keys sorted in groups. Four menu designs to choose from: Ranger's book, Iron and ember, Royal blue, Elf wood | `renderSettings`, `SKINS`, style `skins` |
| 141 | Jan 2 | Signs are back to the old wooden boards over shops and stalls, turned the way the stall faces | `board` |
| 140 | Jan 2 | Elf ward: every house is now a tall tree house with decks, winding stairs, lanterns and rope bridges between them. Deer with fawns, stags, rabbits and squirrels that run when you come close, ferns, glowing mushrooms, fireflies at night | `elfTree`, `ebridge`, `beasts` |
| 139 | Jan 2 | Barbarian camp instead of four houses at the top of their ward: hide huts, beast skull, tusk gate, roasting spit, drums, bone fences, sparring fighters. Every ward got its own things | `buildTown`, `WARD`, `Kit3` |
| 138 | Jan 2 | Training yard behind Quartermaster Tolan: six more dummies, with recruits hitting them with sword, axe, spear, hammer, daggers and greatsword | `buildTown`, `THEME` |
| 137 | Jan 2 | Second house for sale: the red roof house beside the temple, 45,000 souls. Own both and choose which one you live in | `HOMES`, `home2` |
| 136 | Jan 2 | Smoke from the chimneys (thicker in cold and dark) and windows that light up at night, in winter and in dark weather | `skyLife`, `uNight`, `houseKit` |
| 135 | Jan 2 | Furniture shop Sofa So Good (was Dough You Loaf Me) can be entered: 20 pieces to buy, place, turn and move at home | `FURN`, `setDown`, `pickFurn` |
| 134 | Jan 2 | Houses for sale have a yard sign and a seller who calls out. You can look around inside before buying | `homeSign`, `sellerAt`, `renderDeed` |
| 133 | Jan 2 | Rain reworked: puddles, glossy streets that mirror the town, splashes, umbrellas, rain without lightning, drifting fog, foggy days. More walkers on every road | `worldly`, `brolly`, `WEATHER`, `peopleTown` |
| 132 | Jan 2 | About 90 more people in town: most walk the long ring road, and every leader's camp has neighbours who shop, chat and try the mana stone (some light it up) | `peopleTown`, `visit` |
| 131 | Jan 2 | Signs are wooden plates with sharp letters, cut to the width of their stall, two lines for long names | `plates`, `cutSign`, `drawSigns` |
| 130 | Jan 2 | Snow covers roofs, trees, stalls and streets, the canal freezes, drifts and snowmen appear | `worldly`, `heaps` |
| 129 | Jan 2 | Weather schedule: a day and night is 50 minutes, each weather lasts 5 to 10 minutes, the same on every floor, and the clock is saved with the guild | `WEATHER`, `DAY`, `skySlot` |
| 128 | Jan 2 | Removed the health drain completely. Only monsters, falls and effects hurt. The Undead Human essence now mends 1 health every 3 seconds instead | `update`, `ESSENCES` |
| 127 | Jan 2 | Accuracy on the stat page: 70% + 3% per Dexterity (longbow +4, crossbow +6, at most 99%). Bow and crossbow shots stray a little by what is missing | `accuracy`, `ACCURACY` |
| 126 | Jan 2 | Fixed: the dungeon's slow health drain also ran in town, so heroes died there after a few minutes. In town wounds now heal in about 12 seconds | `update` |
| 125 | Jan 2 | A house by the bakery for sale (60,000 souls) and a room over the tavern for rent (500 souls a trip), each with a bed (sleep to morning, full health) and a chest (42 and 18 squares). You return to your own door after a trip. Single player only | `DOORS`, `THINGS`, `renderDeed`, `stash`, `payRent` |
| 124 | Jan 2 | Guests sit on the bar stools properly | `peopleRooms` |
| 123 | Jan 2 | Camps of the leaders keep every tent and prop off the roads. Square: south stalls face the portal, blossom tree and sword monument with round benches instead of fountains, fire bowl and benches for looking for party | `campSpot`, `outfit` |
| 122 | Jan 2 | Climbing gear is never given any more: Climbing Boots 8,000, Climbing Picks 12,000, Grappling Hook 30,000. One worn at a time | `CLIMBERS`, `getTool` |
| 121 | Jan 2 | New inventory: live 3D hero with a slot for everything worn, drag to move, swap, wear or drop, double click to put on or take off | `renderBag`, `hold`, `dropOn`, `doll3` |
| 120 | Jan 2 | Essence Collector (8,000 souls) sold by Archmage Orren in the mage tower, to everyone. Without one an essence can only be absorbed where it lies. Holds one, breaks when the essence comes out. No stacking. Slots: none at level 1, two at level 2, then one per level | `openSoul`, `essenceSlots`, `bagAct`, `SHOP` |
| 119 | Jan 2 | Essences are in the game: 10 kinds, each tied to its own monster, from floor 2 on (very rare, bosses always). Stats plus one passive, absorbed for good, kept online and in the guild save, orbiting the hero. Console: !essence name, !level | `ESSENCES`, `essDrop`, `takeEss`, `paintEss`, `soul3` |
| 118 | Jan 2 | The coloured stone ring portraits with the drawn faces are back as the standard, all the same size. The other designs stay in Settings | `stoneIcon`, `LOOKS2` |
| 117 | Jan 2 | Essence art: 12 animated designs in any colour, in essences/ (not in the game yet, rules still open) | `essences/` |
| 116 | Jan 2 | Every screen piece can be dragged, resized or hidden (Settings: Move and resize pieces), plus one size slider for everything. Saved in the browser. Messages are now centred and full size | `piece`, `PIECES`, `startUiEdit` |
| 115 | Jan 2 | Six new portrait designs (Crest, Banner, Plate, Gem, Potion, Ring) next to the old medal, picked from pictures in Settings. Your own portrait is big, the others smaller, in a row or a column | `LOOKS2`, `portrait`, `drawParty` |
| 114 | Jan 2 | Interface drawn on its own canvas at the screen's real sharpness: portraits, words, name tags and maps are no longer blurry | `hudPen`, `draw` |
| 113 | Jan 2 | The town is built while the title screen is up and kept between visits, so Play starts in about 0.2 seconds (was 2.4) with a soft fade. Names, speech and signs over heads are drawn sharp on top and never go dark | `warmUp`, `townW`, `townG`, `label` |
| 112 | Jan 2 | Every people's leader has a camp beside the road: yurts, flower shrine, forge, bone tents. Two wells in every ward, mailboxes, two postmen, sellers of flowers and bread, a town crier. Shops and stalls have silly names. Portal is slimmer and much taller. Mage tower moved off the ring road, nothing decorative may stand on a street. Townsfolk keep out of each other. Benches can be sat on | `outfit`, `HELP`, `JOBS`, `outdoorSeats` |
| 111 | Jan 2 | The guild hall is 63 x 18 tiles: 16 long tables, bar, stage, kitchen, quest boards, hire corner, queue at the desk. Players and their party can sit; a waiter comes and takes orders (water free, ale 20, wine 40, bread 30, stew 50, chicken 90, pie 45 souls). Food has no effect on fighting. A band plays music and three short plays are acted in turn. Full temple, priests, choir; more mages in the tower | `peopleRooms`, `TABLES`, `MENU`, `tavernTick`, `PLAYS`, `tune` in 3d/view3d.js |
| 110 | Jan 2 | Life round the portal: four adventuring parties with their camps and short speech lines, city watch at the doors, seven new armour sets (knight, dragon, shadow, arcane, wolf, sun, wild) worn by them, not yet to be had by players. Townsfolk no longer circle: they visit stalls and fountains, chat in pairs, keep apart and go home down the streets. Lamps close together share their light, so nothing washes out at night | `CAMPS`, `visit`, `walkFree`, `HEAD`/`CHEST` in 3d/characters.js |
| 109 | Jan 2 | The great portal: a floating stone ring with a moving vortex that always faces you, inlaid floor with turning runes, eight crystal stones, lightning, beam of light, circling rocks; it wakes up when you come near | `grandPortal` in 3d/view3d.js |
| 108 | Jan 2 | Party portraits are drawn from the 3D models with the gear worn, in cast metal frames. Merchant Tolan is now Quartermaster Tolan with a counter, tents, weapon barrels, armour stands and a cooking fire. More flowers, planters, window boxes, washing lines, ducks, lilies and boats in the canal, pigeons, butterflies, chimney smoke. All maps are drawn on parchment | `partyIcon`, `outfit`, `drawTownPic`, `waterLife`, `skyLife` |
| 107 | Jan 2 | Picture filters in Settings are one line with two arrows instead of nine buttons | `renderSettings` patch in 3d/build.py |
| 106 | Jan 2 | The 2D / 3D switch (P) is gone. The plain 2D view is only a backup when 3D cannot run; 3D now tries to recover by itself after an error, and Settings has Start 3D again. Settings buttons are much smaller | undo commit |
| 105 | Jan 2 | The town is laid out again as a capital city, after the owner's sketch. Portal square in the middle with market stalls on all four sides (armour, gear, potions, bread, cloth, flowers, fish, fruit, meat, pots, cheese, sweets, books). Guild hall 18 x 8 tiles right below the square, with a door to the square and one to the south. Temple about a third bigger and closer. Mage tower about 700 high (was 290). A canal with eight bridges round the trade ward, a gate for each ward, tall city wall with towers, statues, garlands. About 110 houses in rows, 1 to 3 floors, every one with a path to the street. Twelve named shops (bakery, tailor, smithy and so on) stand ready and say "opening soon". Nothing stands on a street any more. The map in town shows streets, water, houses and names | `layStreets`, `HOUSES`, `buildTown`, `drawTownMap`, kits in 3d/village.js |
| 104 | Jan 2 | Settings has a Picture filters part: click a filter to turn it on, click again to turn it off, Previous and Next to flip through, and a strength slider remembered for each filter. NES is softer: smaller pixels, less speckle, 55% strength to start with | `renderSettings` (patched in 3d/build.py), `power_` and `V3.strength` in 3d/view3d.js |
| 103 | Jan 2 | Talking to people: in 3D the camera moves in close, they stand on the left and the words are on the right. The temple, the guild hall and the archmage's tower are rooms you walk into (talk key at the door). Recruits for hire sit in the tavern and can be talked to. Picture filters on the L key, off by default: sunny shaders, toy diorama, storybook, chunky blocks, old CRT TV, NES, fuzzy VHS tape, Game Boy | `talkFocus`, `ROOMS`, `DOORS`, `V3.filter` |
| 102 | Jan 2 | New round town from the owner's map, about seven times the area (132 x 114 tiles): portal in the middle, walls between the quarters, human and church to the north, beastmen and elves to the east, market and mage tower to the south, dwarves and barbarians to the west. 75 houses built from the Modular Village pieces in each people's colours, market stalls, gardens, fields, ponds, windmill, water wheel, trees, benches, townsfolk and animals | `buildTown`, `HOUSES`, `TOWN`, 3d/village.js |
| 101 | Jan 2 | Single player guild: portals now ask "deeper or home". After the first trip home the Guild Hall opens: tavern with 6 recruits (hourly pay, pay per clear, looking for a party, looking for a carry), a quest board, and your roster. Members can be left in town (home quarter, tavern, portal square, temple square, roaming) and do odd jobs for souls. Party of 1 to 5. Dead is dead: worn things drop, the bag is destroyed, essences never drop. Progress is saved in this browser in town ("Continue" on the home screen). Online: whoever dies is a new level 1 character once the party is back in town | Undo commit |
| 100 | Jan 2 | Shields need Strength 6 (medium), 7 (large), 10 (tower). Draft rules: a tower shield takes both hands, so no attacking; a large shield with a hammer or spear needs Strength 8 and Endurance 6 | `SHIELDS`, `shieldNo` |
| 99 | Jan 2 | New weapons anyone (but priests) can use: wooden stick (10 damage, 0.5 s) and daggers (7 damage, 0.24 s, one in each hand) | `WEAPONS` |
| 98 | Jan 2 | Priests, the 4th class: a 4% chance at the new temple, one try each, never barbarians. Yellow portrait and circle. No attack: hold attack and stand still to channel healing (9 health a second for 10 divine power), spell key cures poison (30). Only the blessed staff. Ghoul scratches can poison from floor 2 on (2 damage a second for 6 seconds). Temple, archmage's tower, two extra quests each for priests and mages | `DIVINE` in index.html |
| 97 | Jan 2 | Fixed an old bug: in solo play the game stopped with an error when your own hero died while teammates were still alive. You now carry on as a living teammate. Removed the market stall standing behind the house in the Human Quarter | Undo commit |
| 96 | Jan 2 | Floor 2 is about three times bigger (200 x 150 tiles, was 112 x 84), has more wolf packs (40, was 18) and 12 minutes on the clock (was 7). A castle stands at its north side, built from the voxel rooms (throne, princess chamber, stairs, corridor, garden): garden, great hall, winding corridors, three guard rooms. Boss: the Hollow King in the throne room (3000 souls and a Silver Chalice). Mini boss: the Mirror Princess (1200 souls and a Jade Idol). All of it is optional. Red marks on the floor show each blow before it lands, and teammates step out of them | `FOREST`, `CASTLE`, `BOSS` in index.html; undo commit |
| 95 | Jan 2 | Every hero starts with a scrap of paper with a random note on it. Right-click (or click) anything in the bag for Read / Equip / Take off / Drink, Drop and Delete (asks twice). Dropped things lie on the ground, for anybody to pick up with the climb/talk key. Teammates run by the computer leave them alone. A paper you equip hangs on your belt. Spare weapons, shields and armour can now be carried in the bag and swapped in the dungeon. Starting weapon can only be dropped after equipping another | Undo commit |
| 94 | Jan 1 | Floor 1 has no chests and nothing lying around, and its shamans no longer drop a hook (souls still drop). Level 2 now needs the first kill of 3 different kinds of monster (was 1) | set need back to l=>l and remove the floor===1 line in build |
| 93 | Jan 1 | Ping wheel on the middle mouse button (hold, point, let go; tap for a plain ping): Fall back, Attack this, Go there, Stay here, Follow me, Spread out, Protect me, Drink up. AI teammates obey; friends online see the ping | git revert of this commit |
| 92 | Jan 1 | Teammates no longer get stuck: bumping into friends could pin someone against a wall, and crowds could push them back down a narrow hall | git revert of this commit |
| 91 | Jan 1 | Party circles, level gems, ground rings and map dots show the weapon: melee red, mages blue, rangers green. Low health flashes pale; the mana ring is pale cyan | git revert of this commit |
| 90 | Jan 1 | Teammates keep a perimeter: melee in front, bows and staves behind. They stay in a fight while you flank (until 330 away), hit and step back, and pick different targets | git revert of this commit |
| 89 | Jan 1 | 2D/3D version: every key can be changed in Settings, now also the menu, testing console, next look, 2D/3D switch; camera keys accept Shift, Alt and mouse buttons. Esc always closes an open window | git revert of this commit on branch 2d-3d |
| 88 | Jan 1 | 2D/3D version: every hero, monster and townsperson is a jointed 3D figure in the "Tall blocks" style (style 6): walking, all weapon attacks, blocking, crouching, climbing, sitting; all weapons, shields, Leather Armor, Iron Shield, Ghost Charm, Grappling Hook and tattoos show on the body. 2D sprites unchanged | git revert of this commit on branch 2d-3d |
| 87 | Jan 1 | 2D/3D version: townspeople and shopkeepers keep facing their own way; shop and quarter signs are fixed boards | part of the same commit as 88 |
| 86 | Jan 1 | 2D/3D version: Q and E turn the camera and can be changed in Settings; climb/talk moved to F, drink potion to X, locked spell 2 to H | git revert of this commit on branch 2d-3d |
| 85 | Jan 1 | 2D/3D version: heroes and monsters no longer float or slide when the camera turns; feet, ring and shadow share one spot, and the camera turns around your hero | git revert of this commit on branch 2d-3d |
| 84 | Jan 1 | 2D/3D version: flat props are now solid 3D models that turn with the camera (huts, watchtower, torch pillars, fences, forest trees and bushes, mushrooms, stalls, lamps, campfires, fountain, barrels, banners, chests, soul crystals, portal, mana orbs, camp rubble); pools reflect the world; light beams. Heroes and monsters keep their sprites | git revert of this commit on branch 2d-3d |
| 83 | Jan 1 | 2D/3D version: home screen, hero picking, castle gate, books and pause menu show and click again (the 3D canvas was covering them) | git revert of this commit on branch 2d-3d |
| 82 | Jan 1 | New 2D/3D version in its own file, index-3d.html (branch 2d-3d): real 3D walls, ground, houses, light and shadows with the original sprites; 3 looks to choose from. index.html is unchanged | delete index-3d.html and the 3d folder |
| 81 | Jan 1 | Eerie forest: watching crows, rustling bushes with eyes, low mist; one wolf pack now waits near the start | v140.html |
| 80 | Jan 1 | Book: the triangle notch at the foot of the spine is back | v139.html |
| 79 | Jan 1 | Book: stacked page edges now show along the top and sides as well as the bottom | v138.html |
| 78 | Jan 1 | Page flipping removed: no turn animation, no clicking beside the book to change pages | v137.html |
| 77 | Jan 1 | Menu book no longer turns pages from clicks on its leather edge or from dragging off it | v136.html |
| 76 | Jan 1 | Stalker lunge ends past you, leaves stealth faster, one attacks while the pack lurks; 2 blight wolves in only 8 of 18 packs | v135.html |
| 75 | Jan 1 | Floor 2 dire wolves in small packs: fading shadow stalkers with a lunging swipe, blight wolves that charge and throw zaps | v134.html |
| 74 | Jan 1 | Soak slow lowered from 15% to 5% (your wiki edit) | v133.html |
| 73 | Jan 1 | Water Bubble no longer heals; it hurts allies like other spells and soaks (3 stacks: 15% slower) | v132.html |
| 72 | Jan 1 | Forest floor: goblin huts and goblins removed, ready for its own monsters | v131.html |
| 71 | Jan 1 | Floor 2 is the glowing night forest: huge open wood, mostly bare trees that block movement and arrows, glowing mushrooms, trails, 5 goblin camps; trees fade over heroes | v130.html |
| 70 | Jan 1 | Mages get +25 max mana per floor down, with an in-game line; !bonus opens the saved floor 2 ruin maze | v129.html |
| 69 | Jan 1 | AI teammates: route round obstacles, stop standing over dead friends, dodge or block arrows and spells, back away from melee, drink potions (start with 1), pick priority targets, save element spells for groups, use race powers | v128.html |
| 68 | Jan 1 | Staff bolt and missiles: cast 0.5 to 0.7 s, damage up 50% (8 at level 1) | v127.html |
| 67 | Jan 1 | Level 1 mana 75 (3 element spells then empty); element spells burst in an area with team damage (water never harms); damage 32, water 27, one-shots every goblin | v126.html |
| 66 | Jan 1 | No mage cooldowns, mana only: staff left click casts a cheap bolt (1 mana, 0.5 s; replaces the jab), missiles also 0.5 s, element spell is instant (25 mana) | v125.html |
| 65 | Jan 1 | Element spell cast time cut from 1.5 to 0.8 seconds | v124.html |
| 64 | Jan 1 | Magic Missile: 3 missiles per cast sharing the same damage, longer range, routes around allies and no longer hangs behind them | v123.html |
| 63 | Jan 1 | Spell and ability icons moved to the bottom of the screen, each showing its key | v122.html |
| 62 | Jan 1 | Monster pathing: pack followers no longer loop around their leader; monsters snagged on corners or fences walk round them | v121.html |
| 61 | Jan 1 | Floor keeps the flagstones with sparse grass, dirt, sand, a few pools, mixed slab sizes, tufts, pebbles and bones | v120.html |
| 60 | Jan 1 | Dark ruin walls with varied stonework; green and sandstone walls around goblin camps; big camps get huts, watchtower, spiked fences and torch pillars; camp campfires and logs removed | v119.html |
| 59 | Jan 1 | Magic Missile is now a 5000-soul tome (tiny missile; staff only jabs without it); Lightning Bolt replaces Ice Shard; Wind is now Air with Cyclone | v118.html |
| 58 | Jan 1 | Wind spell now uses the Cyclone design from the samples (swirl textures from the Brackeys VFX bundle, CC0) | v117.html |
| 57 | Jan 1 | Redrew Wind Gust (pixel twister) and Water Bubble (sloshing water ball with splash) | v116.html |
| 56 | Jan 1 | New art for Fireball, Wind Gust and Water Bubble (was Tide): charge-up, flight and hit effects | v115.html |
| 55 | Jan 1 | Mana ring around a mage's party circle (replaces the bar under it); mana number and bar on the character sheet | v114.html |
| 54 | Jan 1 | Mana system: homing magic missile, element spell with cast time and mana cost, no more area blast; fixed online pots and shield sync broken in #53 | v113.html |
| 53 | Jan 1 | Mages wake with one element (fire, ice, wind, water) and one spell; Frost Nova and Blink locked | v112.html |
| 52 | Jan 1 | Console: !mage awakens your mana and gives you the staff (solo) | v111.html |
| 51 | Jan 1 | Awakened mages see the staff first in the gear list | v110.html |
| 50 | Jan 1 | Longbow (gear stall, 12000 souls): slow, long range, one shot on any floor 1 monster, goes through shields | v109.html |
| 49 | Jan 1 | Weight system: Strength, Endurance and Leg Power set how much gear you carry before slowing (replaces the flat tower shield slow) | v108.html |
| 48 | Jan 1 | Carrying a tower shield makes a hero 35% slower | v107.html |
| 47 | Jan 1 | Barbarians are born able to take tattoos (no sealing to learn); no mana orb for barbarians | v106.html |
| 46 | Jan 1 | Levels no longer give stat points (no allocating); stats will come from essences and gear. Levels still add an essence slot | v105.html |
| 45 | Jan 1 | Console: !swap and !swap N to control an AI party member (solo), plus a Swap button | v104.html |
| 44 | Jan 1 | No page flip on opening the book; turning page is solid; bag is slots on both pages, no text, soul count or Close button | v103.html |
| 43 | Jan 1 | Removed book tab buttons; click left or right of the book to turn the page (turns both ways) | v102.html |
| 42 | Jan 1 | Undid #41 (worn book and chunky font); smaller title plate that fits the name | v101.html |
| 41 | Jan 1 | Adventure book: ragged stacked pages, stains, tears, scuffed leather, wire loops, bigger chunky font | v100.html |
| 40 | Jan 1 | Book looks more like a book: stacked page edges, wire binding, stitched margins, metal corners | v99.html |
| 39 | Jan 1 | Inventory: no title, smaller slots, 36 of them. Hero pages fit without scrolling | v98.html |
| 38 | Jan 1 | Menus are an open book: two pages, bookmark tabs (Bag, Hero, Settings, Menu), page-turn animation, click an item to read about it | v97.html |
| 37 | Jan 1 | Menus and inventory use the UI pack (Crusenho, CC BY 4.0) recoloured brown; credit shown on the pause menu and in CREDITS.md | v96.html |
| 36 | Jan 1 | See-through inventory panel, opens and closes with I (or Esc); the game keeps running; key can be remapped | v95.html |
| 35 | Jan 1 | Shamans: 4-5 spread out, no area heal, cast every 6s (was 2.6). Archers: fewer (about 1 in 10), shoot every 3.5s (was 2.1), slower arrows | v94.html |
| 34 | Jan 1 | Floor 1 is all tier 1: shaman, ghoul and undead human weaker, 20 souls each | v93.html |
| 33 | Jan 1 | Rare zombie redrawn as an undead human: flesh, patchy hair, torn tunic, ribs (replaces the skeleton barbarian) | v92.html |
| 32 | Jan 1 | The rare zombie is now a skeleton barbarian ("Undead barbarian"), art only plus the name | v91.html |
| 31 | Jan 1 | Floor 1: 10 ghouls in the part of the maze farthest from the portal, 1 rare zombie at a random spot. Each gives 1 XP on first kill | v90.html |
| 30 | Jan 1 | Online world: pick a hero, then a world list (Frostgate, Aurora Reach, Deepwater). No AI teammates online; only real players | v89.html |
| 29 | Jan 1 | Grappling Hook is no longer a numbered item (number removed; sold as ordinary gear) | v88.html |
| 28 | Jan 1 | Nearest sailboat flies a small red shirt as its flag (its sail is now cream so the shirt stands out) | v87.html |
| 27 | Jan 1 | Castle window lights flicker much more gently | v86.html |
| 26 | Jan 1 | Teal number boxes; small boats sailing and bobbing on the water | v85.html |
| 25 | Jan 1 | Party is built by clicking heroes on the bridge (up to 5, number badges); ally slots and Play button removed; glowing door starts the game | v84.html |
| 24 | Jan 1 | "Online world" is now words carved into the rock; castle gate is clickable, opens and starts single player | v83.html |
| 23 | Jan 1 | Five ally slots (any mix of races) with Random and Clear, one Play button; Online button carved into the foreground rock | v82.html |
| 22 | Jan 1 | Male/Female buttons replaced by right-click (or press and hold) on a hero; AI party checkboxes and "Play with party" button | v81.html |
| 21 | Jan 1 | New pixel font and carved buttons on all menus; more detailed castle; flickering windows, pulsing aurora, moving water, waterfall, flags, ravens, smoke, shooting stars | v80.html |
| 20 | Jan 1 | Title screen: character boxes removed; small heroes stroll the bridge and are clicked to pick | v79.html |
| 19 | Jan 1 | Title screen: animated pixel painting of a frozen castle under the northern lights; menu moved left on wide screens (no more game HUD behind it) | v77.html |
| 18 | Jan 1 | Grappling hook icon removed from the screen (climbing still works with E) | v76.html |
| 17 | Jan 1 | Floor and time moved to top centre; party icons to top left; XP bar moved to the character sheet | v75.html |
| 16 | Jan 1 | Smaller diamond, no portrait glint, glowing pulsing health gems | v74.html |
| 15 | Dec 31 | Party icons smaller, thinner outer trim, animated | v73.html |
| 14 | Dec 31 | Level number on a diamond badge under each party icon (option 1 of 4) | v72.html |
| 13 | Dec 31 | Party icons redrawn as stone medallions with gem health segments | v71.html |
| 12 | Dec 31 | Party boxes replaced with round health-ring icons; numbers off by default (setting) | v70.html |
| 11 | Dec 31 | Only the soul count on the top right; key hints removed from the game screen (keys are in Esc > Settings) | v69.html |
| 10 | Dec 31 | Removed score from the screen and the weapon box | v68.html |
| 9 | Dec 31 | Combo layout is now the default; 1 to 4 closed-off areas in every layout; !layout is now 1-3 | v67.html |
| 8 | Dec 31 | Console: !layout 1-4 and !errors. Started this log | v66.html |
| 7 | Dec 31 | Console: !help command list | none (small text change) |
| 6 | Dec 31 | Testing console on the - key (god mode and other toggles) | v65.html |
| 5 | Dec 31 | More open fight spots | v64.html |
| 4 | Dec 31 | Fewer sealed caverns, more maze | v63.html |
| 3 | Dec 31 | Narrower paths, smaller camp clearings, fight rooms | v62.html |
| 2 | Dec 31 | Cave bats, full map with route, portal placed far from start | v61.html |
| 1 | Dec 31 | Permanent death; goblins give 1 XP once | v60.html |

## Errors and fixes

| Date | Problem | Fix |
|------|---------|-----|
| Dec 31 | Portal could appear right beside the start | Placed by real walking distance (change 2) |
| Dec 31 | Goblin tiers each gave XP, allowing level 3+ | All goblins count as one type (change 1) |

Errors that happen while you play can be seen with !errors in the console.

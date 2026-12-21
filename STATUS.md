# Goobble: status

## Standing rules (from the owner, every session)
- Phones sideways only (640x360 up); upright phones get the turn-sideways screen. Check 1100x720 first.
- Work on `main`, commit often, push, keep this file current.
- Send `dist/goobble.html` in the chat after every built and committed update.
- State assumptions and "done" before big tasks; say plainly what was and wasn't verified.
- Ask before anything that touches the owner's portal accounts.
- Project Gel's quality bar; no unnecessary GUI text; original work only.
- The gear system is **colour customization + blob upgrades only** (not cosmetics). See round 2.

## Round 7 (2026-12-21, done): the squeeze, a random start, slower growth, maps, the jungle, the farm

The owner's bug report and asks after playing round 6's file:
- "if you are too big, but aren't quite the size to eat apartments and buildings yet, you physically can't go
  through streets": fix it with goo physics, squeezing through.
- New maps: a jungle (eatable mountains, trees, landscape). At least three maps: the city, the jungle, a farm
  countryside (picked from my list). Kept for later maps: desert canyon, snowy mountains, beach resort.
- A random start every round.
- "15% harder to grow. Slower growth" (the base blob reached the biggest towers).
- Maps unlock with stars, "not too hard to unlock": quick hits, not a grind.

The order agreed: 1. the squeeze, random start and slower growth, in the city; 2. the map system with unlocks, and
the jungle; 3. the farm. Each committed, pushed and sent on its own. My assumptions, told to the owner: lifetime
stars, never lost; the jungle at 3, the farm at 7; hills, mountains and trees are eatable props, the ground stays
flat; each map has its own missions.

### Step 1 (done): the squeeze, the random start, slower growth

**The squeeze** (`07-game.js`: `collide`, `squeezeNeed`, `squeezeCheck`; `05-goo.js`: `gooDeform`):
- Pushing into a gap narrower than the goo, between things too big to eat, it squeezes: narrower across the gap
  (down to half its width, `SQ_MAX` 0.5), longer along it and taller (the same amount of goo), slower while
  squeezed (up to half speed). It springs back with a wobble when it's through. Stuck things squeeze with it.
- Its collision outline turns to an ellipse while squeezed. It only starts into a gap it can get on through: a
  point a little ahead has to fit, and one further in mustn't be too narrow or end in a wall. A wall on one side
  only is no gap (the goo slides along it as before). Too narrow a gap still blocks, with no half-squeeze.
- `test/squeeze.mjs` (squeeze on, then switched off):
  - a corridor of real flats: a 67 m goo through a 42 m gap came out the far end in 1.6 s, narrowest 67% of its
    width; without the squeeze it stuck 9 m in. A 27 m gap (too narrow) blocks either way, narrowest 100%;
  - the city, 10 streets from junctions in the flats and shops, pushed north 6 s, reaching the next junction:
    20 m wide 10 of 10 (off: 3), 28 m 10 (off: 1), 36 m 10 (off: 10), 44 m 10 (off: 9). No errors.
  - The shots (`SQ-*.png`) show a tall, narrow goo between the buildings.

**A random start** (`04b-city.js`):
- The start park is a new 2x2 site each round, in the ring of houses and shops round downtown (720-1150 m from
  it, inside the island, no landmark next to it), at one of six spots in the park. If none fits, the old site.
- Each start is topped up to at least 60 small things within 10 m (cans, cups, balls, books, plants...), up to 50
  added.
- Checked over 40 rounds (scratch `spawn.mjs`): 33-34 different sites, all six spots used, nothing blocking the
  start, 49-172 small things within 10 m (the thinnest starts had 13-28 before the top-up).

**Slower growth** (`07-game.js`, `growK`):
- From 4 m up the goo grows less for what it eats: 0.7 of it from 10 m on (`LATE_GROW`). The first minute is as
  before (cutting growth there made the bot stall in the first minute: at 0.87x overall, 4 of 24 rounds ended
  under 10 m).
- Measured with `pacing.mjs 8 3` (24 bot rounds of 180 s):

  | build | 3 stars | stuck < 10 m | median biggest | geometric mean (not stuck) | rounds >= 300 m | star times (median s) |
  | --- | --- | --- | --- | --- | --- | --- |
  | before (round 6) | 14 | 0 | 317 m | 259 m | 14 | 80 / 121 / 158 |
  | squeeze + start, old growth | 19 | 0 | 406 m | 310 m | 18 | 62 / 105 / 135 |
  | late growth 0.85 | 21 | 1 | 375 m | 320 m | 19 | 70 / 110 / 149 |
  | late growth 0.78 | 17 | 2 | 259 m | 259 m | 11 | 71 / 120 / 160 |
  | **late growth 0.7 (in)** | 14 | 0 | 231 m | 211 m | 5 | 68 / 121 / 163 |

- The squeeze alone made the game about 28% easier (the median biggest goo went from 317 to 406 m), so the
  slowdown had to take that back first.
- In: 0.7. Rounds end 18% smaller (geometric mean) to 27% smaller (median) than before; 5 of 24 rounds pass
  300 m (14 before). The stars come at about the same times as before, so unlocking maps stays as quick.
- "15% harder" read two ways: as growth for what it eats, from 10 m up it's 30% less, which compounds; as how
  big rounds end, 18-27% smaller. The bot is chaotic (one random draw can turn a 400 m round into a stuck one), so
  these numbers are a spread, not exact.

**Tests:** smoke, missions, gear, portal-crazy, portal-poki all ok; squeeze as above; no errors.
`TOOLS.md`: the squeeze row; `GAME_FILE=<path>` for the harness (play another build, for a before and after);
`cull.mjs`'s suburb is a fixed spot now; `art.mjs` and `preview.mjs` take `near: 'park'` (the start park, wherever
it is that round). Round 6's art settings with `near: [6,520]` (the old start plaza) would use `'park'` now.

**Not verified:** a real person playing it (does the squeeze feel right, is 0.7 too hard for a new player); a
real GPU; a phone. The early game is a little faster than before (star 1 at about 68 s, was 80 s): the start
top-up puts more small things in reach. I left it, as quick early growth suits the portals.

### Step 2 (done): the maps, unlocked with stars, and the jungle

"Done" for this step, set before it: a map picker on the home screen; stars added up over every round and saved,
an old save's stars from its best round; the jungle with its own ground, props from fruit up to the volcano,
animals, its own missions and a random camp start, the squeeze working there; the old tests passing and a new maps
test; jungle pacing near the city's; the home screen checked at 1100x720 and 640x360. All met; see below.

**The maps** (`04f-maps.js`, `09-ui.js` `uiMaps`/`pickMap`, `11-save.js`, `09c-missions.js`, `12-main.js`):
- `MAPS` (each map: the stars it opens at, its world, its small things), `MAP_ORDER`, `mapOpen(id)`, `curMap()`
  (the save's map if it's open, else the city), `MS(id)` (a map's best and missions: the city's are the save's own
  `best` and `missions`, as before; other maps' are in `save.maps[id]`).
- The save: `stars` (every round's stars added at the results, never lost), `map`, `seen` (maps picked at least
  once), `maps`. A save from before: its stars from its best (0 to 3 by the star sizes 12, 60, 220 m), so a
  player who once got 3 stars finds the jungle open. Anything broken is mended to the defaults.
- Home: a stars pill beside the coins; a tile for each map on the right (a picture, its name). A locked tile is
  grey with a lock and the stars it needs; pressing it shakes the tile and the stars pill (a "boing"). A newly
  opened map's tile pulses until picked. Picking a map makes it at once behind the home screen and plays there
  from then on (after a reload too).
- The jungle opens at 3 stars: in the city that's one good round (median 3rd star at about 160 s), or two or three
  ordinary ones. The farm will open at 7.
- Each map has its own missions (the same three kinds: eat N of a kind, a size in a time, landmarks), its own
  levels and its own best. Jungle kinds: monkeys, birds, trees, explorers, huts and tents, big animals, ruins; its
  landmarks: the stone head, the giant tree, the great temple, the mountain, the waterfall, the twin peaks, the
  volcano. Icons for each.

**The jungle** (`03e-jungle-props.js`, `04e-jungle.js`; ground in `06-shaders.js`, `06-render.js`):
- The same island and grid as the city. Its ground comes from a 512x512 map drawn at generation and read by the
  ground shader: trails (dirt), the river (moving water, muddy banks), rock (the highlands), clearings; the rest
  moss and leaf litter.
- Zones by distance from the north: highlands (hills, cliffs, giant kapok trees, the mountains), ruins (temples,
  pyramids, pillars, stone heads among giant trees), deep jungle, lowland jungle (palms, bamboo, banana plants,
  villages), the beach (palms leaning out to sea, canoes, driftwood).
- Seven landmarks, mirrored east-west half the time: the volcano by the north coast, the twin peaks, the mountain,
  the waterfall (its river winds down to the sea), the great temple, the giant tree, the stone head.
- An explorers' camp to start, somewhere new in the lowland ring each round: tents, a campfire with explorers on
  logs, a jeep, tables, crates, parrots and monkeys, and at least 80 small things within 10 m. Five villages of
  stilt huts, six ruins, glades, trails linking them (a tree of shortest links plus a few loops).
- About 78,000 things, about 2,300 animals (monkey troops, parrot and toucan flocks, snakes, jaguars, elephant
  herds, capybaras and crocodiles by the river, explorers on the trails). New sounds: ribbit, ook, squawk, hiss,
  roar, trumpet.
- 58 new props (fruit and frogs up to the volcano), far meshes for the commonest plants.

**Room to squeeze in the jungle** (`04e-jungle.js`: `gapFree`, `gapMark`): the first jungle had the city's street
problem in the forest. Tree trunks 3-4 m apart, and hills and cliffs packed 2-3 m apart, walled in any goo that
couldn't eat them yet. Pushed straight north for 6 s from ten forest spots, a 14 m goo got 38 m (182 m on cleared
ground); from ten highland spots a 60 m goo got 114 m, with or without the squeeze. Now any two things that block
leave a gap of 0.9 times the smaller one's size, so a goo too small to eat it can always squeeze through (it's
under 1.6 times that size wide; squeezed to half, under 0.8). Camps, villages, ruins and landmarks count; small
undergrowth fills the gaps.
- Forest, squeeze on (off), metres in 6 s: 8 m wide 84 (77), 14 m 102 (73), 22 m 179 (156), 36 m 271 (271); before
  the gaps 49 (33), 38 (23), 119 (97), 182 (177). Highlands (scratch test): 30 m wide 260 m (was 83), 60 m 251
  (114), 100 m 440 (265).
- It halved the hills, cliffs and pyramids, which left the highlands bare and took away the late game's food
  (the bot's rounds stalled at 180-210 m, no 3-star round in 24). Put back: more giant kapok trees in the
  highlands, a second pass at the gaps, fuller undergrowth there; and the big things feed more (growth value
  hill 32 to 45, giant hill 46 to 64, cliff 20 to 28, pyramid 26 to 36, kapok 14 to 16: about 0.6 of their size,
  the ratio every other prop has).

**Pacing** (`MAP=jungle pacing.mjs 8 3`, 24 rounds):

  | build | 3 stars | stuck < 10 m | median biggest | star times (median s) |
  | --- | --- | --- | --- | --- |
  | city (step 1) | 14 | 0 | 231 m | 68 / 121 / 163 |
  | jungle, first | 16 | 1 | 242 m | 74 / 109 / 144 |
  | jungle, gaps only | 0 | 2 | 180 m | 77 / 115 / - |
  | jungle, gaps + highlands filled | 0 | 0 | 193 m | 72 / 110 / - |
  | **jungle, + big things feed more (in)** | 19 | 1 | 230 m | 74 / 111 / 153 |

- The same median as the city; 3 stars a little more often (19 against 14, inside the spread runs show: 14 to 17
  for the city at nearby settings). Rounds end in a tight band (221-251 m in 18 of 24): the jungle's food runs out
  around there, where the city's skyscrapers let some rounds run on.

**Cost:** making the jungle takes 350-500 ms (the city 170 ms). Gathering what to draw (`MAP=jungle cull.mjs`,
warm): 0.1-0.2 ms at 6 m, 1.2-1.7 ms at 30 m, 1.7-3.4 ms at 100 m (the city: 0.07-0.34, 1.1-3.0, 3.4-5.3);
instances up to 27,000 (the city's suburb 31,000).

**Tests:** `maps.mjs` all ok at 1100x720 and 640x360 (21 checks); missions, portal-crazy, portal-poki all ok;
smoke, gear, layout 1100x720 and 640x360 touch without errors; squeeze as above (the city's parts unchanged).
Shots checked: home with the tiles (locked, new, the jungle picked) at both sizes; the camp start; the forest at
24 m; the highlands at 60 and 150 m. `TOOLS.md`: the maps row; `MAP=jungle` for pacing and cull; squeeze's part 3.

**Not verified:** a person playing the jungle; a real GPU or a phone (the jungle draws about as much as the city);
whether 3 stars is the right price for the jungle (it felt right on paper: one good city round).


### Step 3 (done): the farm
Opens at 7 stars (`04f-maps.js`: `farm`, `MAP_ORDER` city, jungle, farm). Made by `src/04g-farm.js` with the
jungle's tools (its ground map, taken ground, the goo's gaps); props in `src/03f-farm-props.js` (91, from round 7's
first farm commit).
- **The land:** straight country lanes on some of the grid's lines; fields a patchwork on the grid's squares (one or
  two to a square): ripe wheat (a wind wave runs over it), stubble with round bales, corn and sunflower rows, ploughed
  land with a tractor working it, vegetables with polytunnels, cows, horses and sheep behind fences, orchards, woods
  with deer, ponds with ducks and willows, meadows, and fields with a round grassy hill in them. Tree lines on the
  boundaries between fields (each with a gateway or two left open). The north: rolling hills, sheep behind stone
  walls, 30 wind turbines.
- **The village:** the church on its green, cottages along the lanes, closes of cottages and allotments (sheds,
  greenhouses, beehives, a scarecrow) on the squares round it.
- **13 farmsteads:** house, barn, silo, 2-4 sheds (machinery, poultry, hay, cattle), hens, pigs, a dog, the tractor.
  The start is one of them, somewhere new each round in the outer ring: a soft-edged earth yard with worn grass in it.
- **Seven landmarks**, mirrored east-west half the time: the hay-bale cow, the great barn, the water tower, the
  church, the windmill, the grain elevator, the chalk hill on the north coast.
- **The ground** (`06-shaders.js`, `u_map == 2`): meadow grass, the yards' earth, ploughed soil in ridges, stubble,
  wheat, lanes (tarmac) and tracks (dirt), ponds; crop stripes that match the crop rows. About 47,000 things, about
  2,200-2,800 animals and people.
- **Missions:** hens and ducks, cows, sheep, farmers, bales, tractors, barns and silos, the seven landmarks; the
  first two a fresh farm save gets: hens and ducks, cows. Icons for each. The home screen's farm tile (`MAP_ART.farm`).

**Pacing** (`MAP=farm pacing.mjs 8 3`, 24 rounds):

  | build | 3 stars | stuck < 10 m | median biggest | star times (median s) |
  | --- | --- | --- | --- | --- |
  | city (step 1) | 14 | 0 | 231 m | 68 / 121 / 163 |
  | jungle (step 2) | 19 | 1 | 230 m | 74 / 111 / 153 |
  | farm, first | 0 | 0 | 62 m | - |
  | farm, + hills, turbines, bigger oaks, sheds | 4 | 3 | 81 m | 80 / 150 / - |
  | farm, + tree lines, fuller wild ground | 8 | 0 | 191 m | 80 / 127 / 169 |
  | **farm, + gateways in the tree lines (in)** | 12 | 1 | 230 m | 75 / 117 / 163 |

- The first farm had almost nothing between 10 and 60 m to eat (the jungle 3.5M m3 of growth in that range, the
  farm 0.8M). Now 3.6M: hills in fields and on wild ground, bigger oaks, the turbines, the sheds, and the tree lines
  (about 4,000 trees and bushes, 5-9 m).
- The tree lines first made every field boundary a squeeze for a goo of 9-14 m (trunks 6-11 m apart, the trees not
  yet eatable). The bot can't squeeze on purpose and got stuck at 12-30 m in 7 rounds of 24. A gateway of about 17 m
  in each line fixed it. The one round stuck under 10 m: the start yard (a pitchfork wedged between the coop, a
  trailer and the well), the bot's weakness more than the yard's; the jungle has one too.

**Room to squeeze** (`squeeze.mjs` part 4, metres in 6 s, squeeze on (off)): 8 m wide 81 (79), 14 m 150 (150), 22 m
204 (197), 36 m 293 (293). Open country: the trees block only with their trunks.

**Cost:** making the farm takes about 100 ms. Gathering what to draw (`MAP=farm cull.mjs`, warm): at most 0.07 ms at
6 m, 0.55 ms at 30 m, 1.24 ms at 100 m (the city 3.4-5.3 at 100 m); instances up to 19,000.

**Tests:** `maps.mjs` all ok at 1100x720 and 640x360 (the farm locked at 6 stars, open and new at 7, made with its
landmarks, its own missions, counting hens, its best apart, a reload); smoke at both sizes (city) without errors; a
farm round played by the bot with rendering: no errors, the farm's sounds play (moo, cluck, oink), the size mission
done, the HUD chips counting. Shots checked: the home screen with three tiles at both sizes; the start yard; the
fields at 12 and 30 m (the tree lines); the village; the north at 60 and 150 m.

**Not verified:** a person playing the farm; a real GPU or a phone; whether 7 stars is the right price.

## Round 6 (2026-12-19, done): Poki and CrazyGames copies

The plan is `PORTALS.md`. The owner said "use your suggestions" to D1-D5 there:
- D1: Poki first. CrazyGames if Poki passes on it or offers the non-exclusive deal. Both copies are built.
- D2: phones sideways only. Tick "mobile" on either portal only after a real phone test.
- D3: yes to a rewarded "x2 coins" on results. It doubles the round's coins, not the mission coins.
- D4: web search done for "Goobble". No game with that name found. The nearest: "Goobbler" (a small game on
  itch.io), "Gobbler" (an old video game), "Gobblet" (a board game), "Bobble" (on Poki).
- D5: no control hint for now. It was only ever the fix if playtests show players don't get the controls.

**Checked against PORTALS.md's "done" (my part):** all of it, in parts 1-3 below. What's left needs the owner:
real devices (a Chromebook, a phone held sideways, Edge, an iPhone), Poki's Inspector, CrazyGames' QA preview and
the submissions. (The thumbnail is picked: 2, the tower.) Nothing was uploaded or submitted anywhere.

### Part 1 (done): the adapter, the x2 button, the copies

What's in:
- `src/11b-portal.js`: Project Gel's portal adapter, fitted to Goobble. One file for both SDKs, and silent with
  neither (the plain file, or a portal's copy behind an ad blocker). It covers:
  - start and stop signals around play;
  - midgame ads only on PLAY / PLAY AGAIN / Enter on home. None on CrazyGames before the session's first round,
    none straight after a rewarded ad;
  - while an ad shows: the game held, keys and touch let go, a cover over the page, sound suspended (on
    CrazyGames only once the ad has started);
  - CrazyGames: `happytime` at the third star, its mute setting over the game's sound switch, saves through its
    Data module (an existing localStorage save carried over once), touch layout from its device type, and its
    ad-blocker check;
  - Poki: an init that fails (an ad blocker) still loads the game, with no x2 offered.
- Hooks:
  - `12-main.js`: boot waits for init on CrazyGames only. The start/stop signals are sent at round start, pause,
    resume and home. A held frame is skipped while an ad shows.
  - `07-game.js`: stop at time's up, `happytime` at the third star.
  - `08-audio.js`: the portal's mute on the master gain.
  - `10-input.js`: keys ignored while an ad shows.
  - `11-save.js`: saves through `storeGet` / `storeSet`.
- The x2 button on results:
  - a pink pill with a camera icon beside the coins, never green;
  - it shows once the coin count is done, only when ads can play;
  - pressing it plays a rewarded ad, which adds the round's coins again (saved) and counts them up;
  - it pays nothing when the ad doesn't finish, and is offered once per results screen.
- Touch: the pause button is bigger on touch screens. An upright phone gets the turn-sideways screen when the
  touch layout is on.
- `build.mjs` also writes these (not in git):
  - `dist/poki/index.html` and `dist/goobble-poki.zip` (index.html at the top, for Poki's upload);
  - `dist/crazygames/index.html`.
  They are the same game with the portal's SDK script first.

Verified:
- `node test/portal-crazy.mjs`: 42 of 42 checks, no errors. It uses a stand-in SDK that follows CrazyGames'
  documented calls and covers:
  - boot order; no ad before the first round; pause / resume signals, and none for losing focus;
  - `happytime` once; the midgame ad holding the game and its sound;
  - x2 only once an ad has shown ads are on; the reward saved in the Data module; no midgame ad after it; an
    unfilled ad pays nothing;
  - reload from the Data module and the localStorage carry-over; the Data module off; mute at start and when it
    changes;
  - Basic Launch (no ads, no x2), an ad blocker, phone and desktop device types, another site, no SDK.
  Then CrazyGames' real SDK script (3.8.2) on localhost, in its 'local' mode: the save survives a reload, the
  first PLAY plays, a midgame shows its stand-in overlay and then play goes on, no page errors.
- `node test/portal-poki.mjs`: 22 of 22 checks, no errors. It uses a stand-in SDK that follows Poki's documented
  calls and covers:
  - the copy and the zip are there; init and loading finished at boot;
  - the commercial break on PLAY holding the game and its sound;
  - pause / resume and losing focus;
  - x2 paying and saving; no break after it, one again on the next PLAY; an unfinished reward paying nothing;
  - arrow keys, space and the wheel kept from scrolling the page;
  - init failing (plays, no x2); no SDK (plays, no x2).
- No change to play: `node test/pacing.mjs 6 2` gives the same 12 rounds as before (every star time and every
  size).
- `missions.mjs`, `smoke.mjs` and `gear.mjs` all ok.

Not verified:
- Real ads on either site, and Poki's real SDK. Its debug mode needs Poki's Inspector, which goes through the
  owner's account.
- How the x2 button looks and feels to a person.
- Anything on a real phone.

### Part 2 (done): the checks the rules call for

**Frame rate (CrazyGames asks for the same play at 144 and 165 Hz).** The game steps each frame by the real time
since the last, its physics in substeps of at most 1/120 s. `node test/hz.mjs` (new) runs the game's own update at
1/60, 1/144 and 1/165 s steps:
- Steering found one small difference: the quicker answer when the stick is pushed against the way the goo is
  going was chosen once a frame, so at 60 Hz it lasted up to 1/60 s past the turn (a full reversal 0.45 s at 60 Hz,
  0.47 s at 144/165). **Fixed** (`07-game.js`, `ballPhysics`): chosen each substep. Now the same at all three: top
  speed equal; reversal 0.47-0.48 s (the rest is how finely a 60 Hz frame can time it); lean peak 0.868 at all
  three; the path through the turn within 0.5%.
- A fixed route through the seeded city (held keys, 6 seeds, 90 s): averages at 90 s 0.8 m and 38 eaten at 60 Hz,
  0.9 m and 37 at 144, 0.9 m and 43 at 165, within the spread of single seeds (the movers' per-frame dice).
- Whole bot rounds (`pacing.mjs` has a new 4th argument, steps a second): 60 Hz gave 3 stars in 8 of 12, none
  stuck, median 331 m; 144 Hz 10 of 12, none stuck, median 405 m. No sign of a faster screen playing worse.
- The fix against the build without it (24 bot rounds each, at the tool's usual 30 steps a second): 3 stars in 13
  vs 12, median 260 vs 242 m, but 4 rounds stuck under 10 m vs 0. The stuck ones are the bot's known failure
  (it rocks against chairs or a wall; the build before had 2 in 12 in the morning's baseline), and one replayed
  alone grows fine, so I read it as the bot's chaos, not the steering. Kept the fix.

**Repeatable test rounds (found on the way).** The same seeded bot rounds gave different results from run to run
when the machine was busy, so before/after comparisons weren't trustworthy. Two causes, both fixed:
- Two shuffles were sorts with a random comparator (a park's quarters in `04d-scenes.js`; which stuck things a
  crash knocks off, in `07-game.js`). With the same random numbers, V8 asked the comparator a different number of
  times from run to run, so the same seed could build a different city. Both now use `shuffle()` (new, in
  `00-util.js`): a Fisher-Yates shuffle, the same draws every time, and fair (the sort trick isn't). Players see no
  difference; every city still comes from a random seed.
- Sounds draw random numbers too, and skip a repeat by the audio clock (real time). `pacing.mjs` and `hz.mjs`
  now turn sound off for their rounds.
Three runs of the same 6 rounds at once now give identical results. (A round still depends on the rounds before it
in the same page, through the movers' stepping counter, so only runs with the same arguments repeat.)

**Small frames at a pixel ratio of 1.** Every screen (home with its missions, gear, play with mission chips,
pause, results with three missions done and the x2 button) at 821x462 and 800x450, and with the touch layout at
800x450 and 640x360: everything on screen, nothing cut off, the text readable.

**Ads off, an ad blocker, another site:** the game plays like the plain file, with no x2 button (part 1's tests).

**`?fps` (new, promised in the plan for the device checks).** Add `?fps` to the address: a corner readout, once a
second, of frames a second, the average and slowest frame, the game's own JavaScript time a frame, and the drawing
scale (100% = every pixel of the window; it drops on slow machines). Without it, nothing changes. Checked: it shows and updates in a real frame loop.

**Size:** the game file is 397 KB (`dist/goobble.html`); Poki's zip 145 KB; one file, nothing else to load but
the portal's SDK.

### Part 3 (done): the listing art and the form answers

All rendered by the game itself (not painted, not AI-made), in `portal-art/`:
- **Poki thumbnails** (square 1080, no text, edge to edge, nothing near Poki's `#83FFE7`), four to pick from:
  1. `poki-thumb-1-plaza.jpg`: the small goo in the start plaza, a crowd with arms up, chairs and a pigeon flying in;
  2. `poki-thumb-2-tower.jpg`: the giant goo, the clock tower beside it and a tower tipping in;
  3. `poki-thumb-3-downtown.jpg`: downtown, cars flying in, towers behind;
  4. `poki-thumb-4-plaza-calm.jpg`: the plaza again, calmer, the face clearest.
  All read at 200 px. **The owner picked 2** (seeing the CrazyGames square cover, the same render with the name).
- **Poki screenshots:** `poki-screenshot-1..3.jpg`, real play with the HUD, 1920x1080: 4 m in the plaza, 47 m in
  the streets, 144 m by downtown.
- **CrazyGames covers** with the name and no other words, clear of the top-left label corner:
  `crazygames-cover-1920x1080.jpg`, `-800x1200.jpg`, `-800x800.jpg` (the giant goo and the clock tower).
- **CrazyGames preview videos:** `crazygames-preview-1920x1080.mp4` and `-1080x1620.mp4` (2:3), silent, opening on
  the cover then fading into play: the small goo in the plaza crowd, a 40 m goo eating houses, the giant eating the
  clock tower's block (6 s each, 30 fps, the game's own camera, the HUD hidden, the camera 80% and 70% as far as the
  game's own in the last two). 18.6 s each, about 15 MB (crf 28: the city's fine detail made 40 MB at crf 21, and
  28 is barely softer at full size).
- **Form answers:** drafted in PORTALS.md ("Form answers"): title, description, controls, category, tags, saves,
  mute, mobile, ads. Note there: the mouse can't steer.

How (new tools, commands in their headers): `test/art.mjs` stages a moment (the bot grows the goo to a size, the
goo is set down by a target and rolls at it; camera by angle and distance; stuck things in front of the face left
out; the goo's drops left out) and renders it at 2x; `test/artlogo.mjs` shrinks a render and puts GOOBBLE on it
in the game's own font; `test/preview.mjs` makes a video from staged clips, frames stepped by hand into ffmpeg.
The options used:
- thumbnails at 1080x1080, scale 2: plaza `{"size":2.5,"at":"person","near":[6,520],"caps":[0.5],"yaw":1.0,
  "pitch":0.18,"dist":5.0,"fov":0.8,"lift":0.3,"parts":0,"gap":0.8}` (calm: caps 1.1); tower
  `{"size":130,"at":"lm_clock","caps":[0.3],"yaw":1.6,"pitch":0.15,"dist":4.8,"fov":0.8,"lift":0.15,"side":0.4,
  "parts":0,"gap":0.5}`; downtown `{"size":24,"at":"bus","near":"lm_needle","caps":[0.5],"yaw":1.0,"pitch":0.15,
  "dist":4.8,"fov":0.8,"lift":0.3,"parts":0,"hide":0.3}`;
- covers: 1920x1080 scale 2, as the tower but caps 0.2, fov 0.7, lift 0.3, side -0.3, logo `1240 150 150`;
  800x1200 scale 2, caps 0.3, dist 5.2, fov 0.95, lift 0.05, side 0.25, logo `400 1085 105`; the square from the
  tower thumbnail's render, logo `400 715 95`;
- videos: `[{"size":2,"at":"person","near":[6,520],"sec":6},{"size":40,"at":"car","near":[6,330],"sec":6,
  "zoom":0.8},{"size":130,"at":"lm_clock","gap":0.5,"sec":6.4,"zoom":0.7}]` at 30 fps; the portrait's cover from
  the 800x1200 render at 1080x1620, logo `540 1465 142`.
A render depends on the window's pixel size (far movers step less often when they'd be tiny), so redo a shot at
its final size.

### Not verified (round 6)
- Real ads on either site, and Poki's real SDK (its debug mode is Poki's Inspector, on the owner's account).
- Anything on a real GPU, Chromebook or phone. The `?fps` readout is there for that.
- How the x2 button, the art and the videos land with people.

## Round 5 (2026-12-19, done): missions ("features")

The owner's answers: missions each round; three that stay until done; bonus coins; kinds "eat N of a thing", "reach a
size in time", "eat a landmark"; on the HUD small icons with counters.

"Done" stated first: three missions on the home screen, saved between visits; counters that match what was really
eaten; finishing one gives a pop and a sound in the round, its coins on the results screen and a harder replacement;
the HUD chips fit at 1100x720 and 640x360; no change to pacing; no errors at either size; a test tool that proves the
counts. Assumptions: "eat N" adds up over rounds; the size and landmark ones must happen in one round; a round left
from the pause menu keeps nothing (as with its coins); words only on home and results, the HUD has icons and numbers.

**Checked against "done"**: all of it, see below. Not done: nobody has played it, so whether the targets and coins
feel right to a person (not the bot) is a guess.

### What's in (`src/09c-missions.js`, hooks in `07-game.js`, `12-main.js`, `09-ui.js`, `11-save.js`, `index.html`)
- **Kinds**:
  - eat N people (people, cyclists), cars (cars, taxis, vans), trees, pigeons, dogs, buildings or buses; the count
    adds up over rounds;
  - reach a size within a time, in one round: 5 m in 1:30, 12 m in 1:30, 25 m in 1:50, 50 m in 2:10, 90 m in 2:30,
    150 m in 2:45, 220 m in 2:55, then 60 m more a level in 3:00;
  - eat a landmark, smallest first (clock tower, big wheel, saucer, twisted, lattice, crown, needle), then 3, 4 ...
    7 landmarks in one round.
- **Harder each time**: each kind of thing has its own level (eat targets grow 1.5-1.8x a level: cars 20, 35, 60,
  100 ...); coins grow 35% of the first level's a level (eat 40-55, size 60, landmark 100 to start).
- **Who gets what**: a fresh save starts with eat 25 people, reach 5 m in 1:30, eat 20 cars. A free slot gets a kind
  not already showing and not one just finished. Buildings wait until the best size is 8 m, buses 20 m, landmarks
  50 m, so a new player isn't handed three they can't do.
- **In the round**: every thing that goes in (swallowed or stuck) is counted (`missionEat`); the size ones are checked
  each frame (`missionsTick`). The HUD shows three chips under the meter: the icon and a count (`7/25`), the size
  target with a gold ring round the icon running down with its time, or just the landmark's icon. Done: the chip
  pops and goes green with a tick, and a chime plays (new sound `mission`). A size one out of time goes grey.
- **Results**: the round's coins count up, then each mission done pops in under them with its coins, added to the
  count. The done ones are replaced in the save at once; home shows the new ones outlined in gold the first time.
- **Home**: a card left of the goo with the three: icon, the words, a progress bar for the eat ones, the coins.
- **Save**: `save.missions = { list, lv: { eat: {cat: level}, size, mark }, n }`. A save from before missions, or
  one with anything wrong in it, gets a fresh set (`missionsFix`); every field is checked, so nothing odd reaches
  the page.
- 15 icons drawn for it (7 kinds of thing, size, 7 landmarks, "landmarks") in the gear screen's tile style.

### Verified
- `test/missions.mjs` (new) at 1100x720, 640x360 and 844x390, all checks ok each time:
  - the missions' counters equal an independent count of every thing that went in, by kind (e.g. 25 of 25 people
    while 2,230 went in; done exactly when the target was reached);
  - the size mission done or failed exactly by when the bot's goo really reached the size (one run reached 5 m at
    82.9 s against the then 1:15 and failed it; that's why the first one is now 1:30);
  - results: coins = round coins + the done missions' coins (+436 = 356 + 80; +508 = 368 + 140); the done ones
    replaced, a level harder, none alike; saved; the same after a reload;
  - landmarks: only the named one counts; "3 landmarks" counts each landmark once; a size mission past its time fails;
  - broken saves start afresh, good ones are kept.
- Pacing over the 12 repeatable rounds: **the same rounds as before missions**, round for round (9 of 12 three
  stars, none stuck, median 404 m); logic 1.73 ms a frame (1.66 before, within this machine's noise).
- Phases at 1100x720 (241 m) and 844x390 (337 m), smoke: no errors.
- Screenshots of home, HUD 40 s in, results and the replaced missions at 1100x720 and 640x360: the card, chips and
  rows fit and read.
- **Fixed at the owner's word** (found on the way, from before this round): the big wheel stood twice in every city,
  in the same spot (`genCity` places every landmark, and `genPark` placed the wheel's park landmark again): drawn
  twice, double growth when eaten. `genPark` no longer places it. After: `test/missions.mjs` finds each of the seven
  landmarks once (a check added) and passes; `test/landmarks.mjs` shows the one wheel in its park; smoke clean.
  Pacing, 24 rounds each (`pacing.mjs 6 4`) on the build before and after: three stars in 19 and 20, stuck under 10 m
  in 2 and 0, median 404 m and 398 m. (A first 12-round run after the fix had 2 stuck at about 5 m, long before the
  wheel matters; see the note on `pacing.mjs` in `test/TOOLS.md`: a round depends on the rounds before it in the same
  run, and removing an item shifts every later item's id, so the bot's rounds all change.)

### Not verified
- A real player: whether the targets, times and coins feel right. They're set from the bot (eats 20-35 people in a
  weak round, thousands in a strong one; reaches 5 m in about 50 s, 120 m in about 130 s).
- The chime and the results count-up on a real device (the tests hold the frame loop, so the count-up isn't seen).

## Round 4 (2026-12-19, done): people, traffic and animals that behave ("npc algorithms")

"Done" stated first: cars turn at junctions, stop at traffic lights that really change, queue, pull out round slow
cyclists and U-turn away from a goo that could eat them; people sit at café tables, on benches and round picnics,
cross at the zebras on the walk light, some walk in pairs, dogs follow their owners, panic spreads; seated and
waiting people get up and run; pigeons take off as a flock. Moving things must not cost more than before: movers in a
grid of their own, the ones off the screen stepping less often; game logic at 90 m lower than the 6.45 ms of round
3b. Bot pacing kept, no errors at both sizes, a commit and a game file after each part.

**Checked against "done"**: all of it is in (parts 2-4 below). Game logic over whole bot rounds is 1.5-1.7 ms a
frame, well under 6.45 ms. Pacing is kept or better (twelve rounds: three stars in 9, none stuck, median 404 m; 7 of
12 after part 1). No errors at either size; four commits, a game file sent after each. Not done: nobody has seen it
on a real GPU or played it, and the owner hasn't yet said whether this much life is fun or too busy. Still open from
the owner's request: what "features" means.

### Part 1: movers in a grid, and only the ones that matter step
- **A grid for movers** (`MGrid` in `src/04-world.js`, 32 m cells; `it.mk`, `it.mi`). Each mover changes cell as it
  goes. The magnet and collision query (`nearItems`), the drawing and the update now look only at the cells they
  need; before, all 8,300 movers were scanned for each of them every frame.
- **Who steps, how often** (`gatherMovers` in `src/04c-movers.js`): everything in the old square round the goo
  (`max(90, 26 x radius)`; traffic and walkers flowing in from off the screen are food arriving, so they keep
  moving), plus anything on the screen. Up close every frame; every 2nd, 4th or 8th frame once a person there would
  be a few pixels tall (a car then moves under a pixel a step); every 8th frame off the screen. Worked out from the
  camera the game step left, so it is the same whether a frame is drawn or not (the bot tests draw almost none).
- **Two bugs found on the way** (both from before this round):
  - A cup on a table could be tugged and knocked off in the same magnet pass (the table going first), ending up in
    two lists and crashing the frame (`updateTug`/`updateFly` reading a null). The magnet pass now skips anything no
    longer idle.
  - The goo bounced off picnic blankets and towels lying under it (a 3 cm blanket counted as a wall once the goo was
    over 1 m), knocking its own things loose; it was one of the ways a small goo got boxed in at the start. It now
    rolls over anything lower than 30% of its radius.
- **New test tool** `test/pacing.mjs`: many bot rounds, each repeatable (see TOOLS.md). Needed because one round
  says little: with the same code, shifting the random stream by one draw turned a 397 m round into a 36 m one.

#### Verified
- Cost of moving things (`updateMovers`, before / after): goo 1 m 1.0 / 0.04 ms, 6 m 0.57 / 0.07, 24 m 0.57 / 0.14,
  80 m 2.5 / 0.87, 240 m 3.1 / 0.91. `nearItems`' share: 0.27-0.5 ms / under 0.04 ms.
- Game logic a frame over whole bot rounds (`bot.mjs`, seeds 100-102): 1.3-1.6 ms (3.4-3.8 before). From a 200 m
  goo: the same growth as before (200 to 420-440 m in 39 s) at half the logic cost.
- Pacing: `bot.mjs` seeds 100-102 three stars each (54/82/105, 75/102/125, 70/121/146 s). Twelve repeatable rounds:
  three stars in 7, three stuck under 10 m in the café at the start (the old update, same test: 10 of 12 and 2 of
  30 stuck over 30 rounds; within the spread the bot shows, see above).
- `phases.mjs` 1100x720 (seed 101) and 844x390 (seed 102), smoke: no errors.

#### Not verified
- A real GPU or a real player. The bot still gets boxed in at the café now and then (tables, chairs and standing
  people it can't eat yet); part 3 changes that area.

### Part 2: traffic
- **Roads, junctions and lanes** (`genTraffic` in `src/04c-movers.js`): the city's roads as long segments
  (`CITY.roads`), a junction wherever two cross (`CITY.juncs`, with which of its four arms really go on), and per
  road two car lanes each way plus the cyclists' lane at the curb (`CITY.lanes`). Right-hand traffic.
- **Traffic lights that change**: one per approach at every junction, at the near-right corner. A 28 s cycle (10 s
  green, 2.5 s amber, 1.5 s all-red, then the other road), each junction offset its own way. The shader lights the
  lamps (anim kind 5, `u_sig`), so changing them costs nothing. The random lights on pavements are gone: lights
  stand only at junctions now.
- **Cars**:
  - keep their distance from the one ahead (brake hard, speed up gently);
  - stop at the line before the zebra on red, and on amber when they can; and wait while anything from the other
    road is still in the junction;
  - go straight, left or right where the roads go (mostly straight), getting into the lane in good time (left from
    the inner lane, right from the outer). They turn on a quarter circle, and a left turn waits for a gap in the
    oncoming traffic;
  - pull out round cyclists and buses; U-turn at a road's end;
  - turn round and honk to get away from a goo that could eat them.
- **Who drives**: buses and lorries on every third road, cyclists by the curb. There is more traffic: one car every
  70-110 m of lane (was 110-170).
- **Cost**:
  - things step less often when tiny or far off the screen: every 16th frame once a car would be a pixel or two, or
    150 m beyond the screen's edge;
  - in between steps they are drawn carried on along their velocity, so the slower stepping doesn't show as jerks;
  - a walker lists the buildings near it once per 20 m it walks, instead of searching for them every step;
  - the square round the goo where everything moves is now at least 200 m (was 90). The start view is only about
    10 m of ground, and the streets round it drained.
- **Three bugs found with the new test and fixed**:
  - left turns started even while oncoming cars were close;
  - a car changing lane vanished for the cars behind it in its old lane (it now counts in both until it is across);
  - cars could be placed in a junction or on top of each other when the city was made.
- **New test tool** `test/traffic.mjs` (see TOOLS.md).

#### Verified
- `traffic.mjs`, a minute at the four-way junction nearest the start, two runs after the last fix (random, so they
  differ):
  - 29 / 19 vehicles went through;
  - 31% / 42% of the time standing (queues at red);
  - turns left 4 / 0, right 2 / 7;
  - lane changes 11 / 19;
  - stops at red 12 / 8;
  - ran a red 0 / 0, overlapping cars 0 / 0.

  The close-ups show the light green, then red 14 s later; the overhead shots show queues at the line and a car
  turning. Two longer overlap logs at two junctions: no overlaps.
- Cost of moving things (`updateMovers`, several runs, noisy): goo 1 m 0.18-0.21 ms, 6 m 0.2, 24 m 0.27-0.41,
  80 m 1.4-1.9, 240 m 0.9-1.7. That is more than after part 1 (0.04 / 0.07 / 0.14 / 0.87 / 0.91): there are 9,400
  movers now, against 8,300, with the traffic logic and the bigger square on top.
- Game logic a frame over whole rounds: 1.49 ms on average (12 pacing rounds), 0.8-2.0 ms (`bot.mjs`). Well under
  the 6.45 ms of round 3b.
- Pacing: twelve repeatable rounds gave three stars in 9 (part 1: 7), none stuck under 10 m, median 361 m.
  `bot.mjs` seeds 101 and 102 got three stars (62/104/131 and 47/97/123 s). Seed 100 stayed stuck in the café for
  140 s: the known bot trap, which part 3 changes.
- `phases.mjs` 1100x720 (seed 101, 417 m) and 844x390 (seed 102, 267 m), smoke: no errors.

#### Not verified
- A real GPU or a real player. Traffic is seen only in stills and counts, never moving on a real screen; the same
  goes for the carried-on drawing between steps.
- T-junctions and the city's edges are tested less: the tool watches one four-way junction.
- People don't use the zebras yet (part 3).

### Part 3: people
- **Knees, and sitting**: the person mesh has shins now (parts 5 and 6, bending at the knee), so walkers bend their
  knees as each leg comes forward. Sitting is a new pose (anim kind 6): on a seat, thighs forward and shins down; on
  the ground, knees up a little and feet out. The far person mesh's legs (part 7) also swing forward when sitting.
- **Who sits where**:
  - at café tables, about half the chairs, plus now and then a waiter standing;
  - at garden tables, a third of the chairs;
  - about a third of all benches, with one person at an end and sometimes two (the pigeon feeder always);
  - round picnic blankets, on the ground facing the middle;
  - on beach towels, facing the sea.
- **Sitting and waiting people get up and run**: sitters stand up in under half a second, then run, once the goo
  could eat them and comes close; they also get up when their chair, bench or blanket goes. People standing in
  queues, at bus stops, behind market stalls and in playgrounds (still statues before) now wait in place, run when
  scared, and wander off afterwards.
- **Crossing at the zebras**: a walker going round a block now and then carries straight on at a corner across the
  road to the next block's pavement. They wait at the curb, spread out along it, for the first few seconds of red for
  that road, so they are across before it turns green. Cars wait for them: at the line, and before turning into a
  road whose zebra has someone on it (`J.walk`, one per arm).
- **Pairs and dogs**: about one walker in five has a friend walking beside them, and one in ten a dog on a lead,
  which keeps its place behind them and catches up when left behind. The park's dog walkers' dogs now follow them too
  (before, the dogs stayed near where they started).
- **Panic spreads**: when someone starts running from the goo, the people within 7 m run too, and then the people
  round them (two steps out). They run for 2 s and then calm down.
- **Numbers**: 14,200 movers, against 9,400. Of these: 3,200 sitting, 500 waiting, 900 walking beside a friend,
  420 dogs on leads, 3,900 walking round blocks.
- **New test tool** `test/people.mjs` (see TOOLS.md).

#### Verified
- `people.mjs`:
  - close-ups show someone sitting at a café table, on a bench and at a picnic, two walking together, and a dog on
    its lead 0.9 m behind its owner;
  - in a minute within 150 m of the start, 35 people started across a zebra and 30 got across (the rest were still
    crossing), up to 10 waited at once, and a moving car came within 1.6 m of someone on a zebra 0 times;
  - a goo able to eat people, 7 m from the start café: of 84 people within 25 m (31 sitting), 19 got up and 28 ran.
    The picture shows them running with their arms up and the chairs left empty.
- `traffic.mjs` with people crossing: 0 red runs and 0 overlapping cars.
- Cost: `updateMovers` at an 80 m goo is 1.8 ms (1.4-1.9 after part 2); at a small goo 0.3-0.45 ms (0.2). Triangles
  at 100 m: 1.71M (1.64M). Game logic over 12 pacing rounds: 1.53 ms.
- Pacing: twelve repeatable rounds gave three stars in 9 (part 2: 9), none stuck under 10 m, median 336 m (361).
- `phases.mjs` 1100x720 (seed 101, 425 m) and 844x390 (seed 102, 174 m; one chaotic run, 267 m after part 2),
  smoke: no errors. At 40 s in the 1100x720 run, people run across the plaza with their arms up.

#### Not verified
- A real GPU or a real player; nothing has been seen moving on a real screen.
- Whether this many people in a panic is fun or too busy: it is the owner's call.
- People don't use the zebras when they flee or wander, only when walking round blocks; cyclists don't stop for
  people crossing (they share the cars' lights).

### Part 4: pigeons take off as a flock
- **Wings**: the pigeon has spread wings now (parts 3 and 4, hidden on the ground) and its folded ones became parts 5
  and 6. On the ground it uses anim kind 7: walking as before, spread wings hidden. In flight it uses kind 8: wings
  out and flapping about the body's long axis (the shader gained a third rotation axis), flapping gently as it glides
  in to land; legs and folded wings tucked away.
- **The flock** (`flockUp`, `flyStep` in `src/04c-movers.js`): a goo 2.4 m across or more coming close startles a
  pigeon. The startle spreads bird to bird (each one that goes sets off those within 3.5 m of it, up to 12 m from
  the first), so a flock goes together, one after another within about half a second, with a flutter of wings.
  They fly 12-25 m away from the goo, high enough to clear any building on the way (and never landing in one or in
  the sea), rising fast and gliding down to land in the shape they left in. Then they peck about there.
- **Why only from 2.4 m**: the first try startled pigeons for any goo. A small goo then could never catch them, and
  they are much of the food round the start: 8 of 12 bot rounds stuck under 1 m. A smaller goo still sends them
  scuttling off on foot, catchable, as before.
- **A bug that try also found**: the magnet had been told to skip anything higher than the goo's top, so that
  flying birds weren't pulled out of the air. That also skipped cups on café tables (0.74 m) for a small goo. Now
  only a bird in flight is skipped, both by the magnet and by the bounce.
- **Traffic start fix**: cars placed between a stop line and the junction when the city is made drove straight
  through on red in the first second, which is where the last overlaps in `traffic.mjs` came from. Cars are now
  placed behind the line.

#### Verified
- `people.mjs` pigeons: a 2.6 m goo rolling up to the biggest flock near the start. The whole flock went together
  (11 of 11 in one run; 13 of 18 before the startle spread bird to bird). They flew up to 5.5 m high and landed
  16-25 m away, all down within 5 s. The close-up shows them in the air with wings spread, some still lifting off.
- `traffic.mjs` (three runs after the start fix): 0 overlapping cars, 0 red runs.
- Pacing: twelve repeatable rounds gave three stars in 9, none stuck under 10 m, median 404 m, logic 1.66 ms.
  Before the two fixes above: three stars in 4, stuck in 8.
- `phases.mjs` 1100x720 (seed 101, 424 m) and 844x390 (seed 102, 189 m), smoke, `people.mjs`: no errors.

#### Not verified
- A real GPU or a real player; nothing has been seen moving on a real screen.
- I didn't measure the 2.4 m threshold on its own: it went in together with the magnet fix. It is there because
  pigeons always flying off would also be no fun for a player with a small goo.

## Round 3c (2026-12-19): far meshes for the commonest props

"Done" stated first: the props that cost the most triangles far away get a cheap far mesh, swapped in when the thing
is small on screen; no swap you can see side by side; far fewer triangles at 30 m and up; no extra culling cost; no
errors at both sizes.

### What's in
- **Far meshes** (new `src/03d-far-props.js`) for car, taxi, van, both trees, both people, lamp, fence, blanket,
  flowers and stall: the same shape and colours in a few boxes (a car is a body, cabin, windows and two wheel bars;
  a tree a trunk and two rough balls; a person four boxes). `far(name, build)` makes `name_far` and points
  `PROPS[name].lod` at it, so more can be added with one line each.
- **The swap** (`src/06-render.js`): a thing is drawn with its far mesh when it would be under `LOD_PX` (20) pixels
  tall on screen. A cell wholly in view finds its cut with a second binary search on its size-sorted batch, so the
  swap costs nothing per thing; edge cells and movers test each thing.

### Verified
- Triangles drawn (`tris.mjs`, before / after): start at 6 m 0.08M / 0.06M, 30 m 1.18M / 0.34M, 100 m
  6.30M / 1.64M; downtown at 100 m 2.91M / 0.77M; a suburb at 100 m 4.36M / 1.12M (about -73% from 30 m up).
- Side-by-side screenshots with the far meshes off and on (start at 8 m, a suburb at 24 m, downtown at 60 m): no
  difference you can pick out.
- Collecting what to draw (`cull.mjs`, warm): within run-to-run noise of before (start at 100 m: 3.7 ms on, 4.1 ms
  off in back-to-back runs).
- `phases.mjs` 1100x720 (seed 101) and 844x390 (seed 102), smoke: no errors.

### Not verified
- Frame rate on a real GPU (the tests use a software GPU). Fewer triangles should help most on Chromebooks and
  phones, but that is not measured.

## Round 3b (2026-12-19): a full city, placed the way it would really be

"Done" stated first: streets with cars parked in marked bays; the start park, gardens, shops, parks, plazas and the
shore filled with scenes in place of random scatter; a few building sites; loading and frame costs measured before
and after; bot pacing re-checked; no errors at both sizes.

### What's in
- **Scenes** (new `src/04d-scenes.js`; 30 new props in `src/03c-scene-props.js`). A scene is a group placed
  together: a café terrace (tables in rows, a chair either side, cups on the tables), a picnic (blanket, basket,
  people round it), a market stall (crates and pallets behind, a seller, people browsing), a playground (sandbox,
  slide, swings, seesaw, parents' benches, children), a pigeon feeder on a bench, a food truck and its queue.
- **Parking**: the road is re-striped (lanes at 1.2 and 3.0 m from the middle, cyclists at 3.85, a parking line at
  4.1 and a tick every 6.2 m). Cars park in the bays facing the way that side's traffic goes; none near corners,
  driveways, hydrants or bus stops.
- **Houses**: each lot has a path and a drive (part of the house), a car in the drive, a fence or low hedge with
  gaps for both, flowers under the window, a shed and trees at the back, a trampoline, a table and chairs under an
  umbrella, or a sandbox; bins out at the kerb or by the house; a mailbox at the gate.
- **Shops**: each shop puts something out on its pavement (a café terrace, a grocer's crates, a florist's beds,
  bikes, a news box, an extinguisher by the door). Behind them, a service yard: dumpsters at the back walls, stacked
  pallets, a delivery, staff cars in a row. Bus stops have people waiting with their cases.
- **Offices and towers**: planters in rows with benches between, a food truck with a queue, bike racks; taxis at the
  kerb. **Flats**: a playground in the courtyard, trees round it, the residents' cars in a row.
- **Parks**: benches beside the paths facing them (bins by some), flower beds round the ring, a playground in one
  quarter, picnics in another, groves in the rest, nothing on the paths; dog walkers. **Landmark plazas**: an
  avenue of trees round the edge, benches facing the landmark.
- **Building sites** (about 6% of shop and office blocks): hoardings, a crane, a frame going up, containers (one
  stacked), a digger, pallets, cones at the gate, workers.
- **The beach**: twelve busy stretches round the island (two rows of umbrellas with towels and people, a lifeguard
  tower, an ice cream cart, boats moored off), quiet sand between. People can walk on the sand now (movers stopped
  at island distance 0.96 before; 0.995 now).
- **The start park**: the goo starts at the edge of a café terrace, an ice cream cart and a row of picnics beside
  it, a market round the east of the plaza, benches round the fountain (one with a pigeon feeder), vendors with their
  crates on the ring path, a playground on the west lawn, picnics on the lawns, a stretch of path being mended,
  teenagers with skateboards, a bus stop with travellers. Trees keep off the paths and the scenes.
- **Small things come from the scenes**: the lazy small-things pass (`genTiny`) now makes the cups on the tables,
  the things on the blankets and towels, litter round the bins, toys in the gardens, baskets at the grocer's and so
  on, plus a little litter along the kerbs; the random scatter of cans, cones and extinguishers is gone.
- **Things standing on things** (cups on tables, crates on pallets, a container on a container) tumble to the
  ground when the one under them is eaten or pulled (07-game.js `leaveWorld`).

### Verified
- Screenshots of the start (two sizes), houses (front and back gardens), flats, shops (front and yard), a park, a
  building site, a beach stretch: scenes read as placed, not scattered.
- Things on a table fall to the ground and go back in the world when the table is grabbed (scratch test).
- Pacing (`bot.mjs` 180 s): seed 100 stars at 51/98/120 s (before 67/106/141), seed 103 at 64/114/134 (before
  68/106/126). Near the start: 112 things a new goo can eat within 10 m (149 before).
- `phases.mjs` 1100x720 (seed 101) and 844x390 (seed 102), smoke: no errors. Game logic 1.4-6.5 ms a frame (was
  1.1-4), highest at about 90 m wide.
- Cost: 63k things in the city (34k before); making the city 153 ms (newRound 194 ms, was 140-170). Collecting
  what to draw (`cull.mjs`, warm): about the same up to 30 m, +10-25% beyond (start at 100 m: 3.9 ms, was 3.2).
  Drawn instances at 100 m: 38k (26k before), mostly parked cars.

### Not verified
- Frame rate on a real GPU with the extra instances (round 3c's far meshes cut the triangles to about a quarter).

## Round 3a (2026-12-19): the magnet and the steering

"Done" stated first: things visibly travel in from an outer zone with a strand on the leap; a full-speed reversal
in about 0.45 s (was 0.87) with the slosh kept; the bot's pacing about the same; no errors, frame cost the same.

### What's in
- **Two magnet zones** (07-game.js `magnet`, `updateTug`, `tugMovers`). Inside the reach, as before: grabbed and
  leaping in, or swallowed straight away if tiny. New: a ring outside it, out to about twice the reach. Static
  things there leave their grid cell for a list of up to 40 (`G.tug`, state `ST.tug`, drawn one by one). Small ones
  slide toward the goo, faster as they near, with a skittering hop; everything leans in and shivers. Buildings and
  landmarks only strain (a small lean, a shiver, dust). Roll away and they settle upright where they were left, back
  in the grid. People, animals and cars in the ring are dragged toward the goo as they run, leaning.
- **The strand**: a tendril of goo (prop `strand`: a tube, thick at both ends, coloured like the goo) shoots out to a
  grabbed thing in the first 15% of its flight, while it has hardly moved, then reels it in until it lands. (A
  version that snapped halfway was tried first: it lasted about 0.15 s and was barely visible.)
- **Steering** (07-game.js `ballPhysics`): it answers the stick at rate 6 (was 3.4), 8 when the stick is against the
  way it's going, and coasts at 1.8 (was 1.3). The lean's push (05-goo.js `gooStep`) is softly capped (tanh, 0.8)
  so the quicker turn sloshes about as far as before, only sooner; the lean is held under 1.1 radii.

### Verified
- `test/steer.mjs`: reversal to -90% in 0.47 s (was 0.87), lean peak 0.87 radii (was 0.93), sloshing until 1.34 s
  (was 1.37). `test/wobble.mjs` strip: the lean and slosh still read; the face shows.
- `test/pull.mjs` strip (a goo rolling at a row of things) and a close single grab: cones and a hydrant lean in, a
  bottle in the ring slides in, the tendril reaches out to and reels in a bottle. At 100 m (`phases.mjs` 140 s): a
  building reeled in on a tendril, others leaning, dust.
- Pacing (`bot.mjs`, seeds 100-104, 180 s): star 1 at 56-78 s (one run at 112), star 2 at 90-139 s, star 3 at
  118-165 s; round 1 was 66-77, 121-143, 143-170. The bots had to learn that a thing being tugged is still a target:
  they dropped it and turned away, so it settled back, over and over (no stars at all until fixed).
- `phases.mjs` 1100x720 (seed 101) and 844x390 (seed 102), smoke: no errors; game logic 1.1-4 ms a frame (was 1.3-4).

### Not verified
- How it feels in the hand (only measured and seen in frame strips).

## Round 3 (2026-12-19): culling and loading (part of "full maps, culling, loading, NPCs")

The owner asked for maps full of sensibly placed things, smart culling, much faster loading, "features" and smarter
NPCs. Plan given: (1) finish the magnet/steering tuning, (2) loading and culling, measured first, (3) a full city
with real scenes, (4) NPC behaviour; ask what "features" means once the clear parts are done. Part 2 is done first
because the denser city in part 3 needs the headroom. The magnet/steering tuning (round 3a) is still to do.

### Culling (06-render.js, 04-world.js)
- **Per-cell batches**: each grid cell keeps, for every mesh, one array of its static things' draw records, biggest
  thing first, with each record's size beside it, plus a box round the cell. Rebuilt only when something leaves or
  joins the cell (`Grid.add`/`remove` mark it).
- **Per frame**: a cell out of view is skipped whole. The box is stretched along the sun, so things just off screen
  still cast their shadows in. A cell wholly in view is copied in one go: for each mesh, the run of records still
  big enough on screen at the box's nearest point, found by halving. A cell across the view's edge is sorted thing
  by thing.
- **Build budget**: a frame builds at most about 2 ms of batches (a cell not built yet is sorted thing by thing). A
  new city's cells are all built ahead in spare time, at least 1 ms a frame: done within about 40 home-screen frames.
- **Fixed**: the per-building shadow test shifted its sphere toward the sun, not toward the shadow, so some tall
  buildings just off screen lost their shadows (seen downtown at 60 m: a tower's shadow on the street was missing).
- Movers stay one by one, with a cheap rectangle check first.

### Loading
- Measured (`test/loadtime.mjs`): the game's own JavaScript from script start to the home screen is about 230 ms
  (renderer 50, of which prop meshes 22; city 140-170; the rest small). Most of the 2.5 s headless navigation is the
  browser itself. The file is 272 KB.
- Shaders are now handed to the driver in `renderInit` and only collected (`renderReady`, link status and uniforms)
  after the city is built, so a real GPU compiles them while the city generates. `KHR_parallel_shader_compile` is
  turned on where offered.

### Verified (this machine's CPU; SwiftShader)
- `test/cull.mjs`, fixed views, old vs new code. Instances drawn match within about 1%. Collect time:

  | View | Old | New |
  | --- | --- | --- |
  | Start, goo 0.6 m | 1.97 ms | 1.32 ms |
  | Start, goo 60 m | 2.59 ms | 1.29 ms |
  | Start, goo 200 m | 8.08 ms | 2.97 ms |
  | Downtown, goo 300 m | 5.27 ms | 1.70 ms |
  | Suburb, goo 200 m | 6.80 ms | 3.00 ms |
  | Home screen | 3.6-4.8 ms | 2.6-2.9 ms |

- Old vs new renders of nine fixed views, diffed pixel by pixel: the same but for the shadow fix above, specks of a
  pixel or so at the size cut-off, and the HUD meter's fill animation.
- `phases.mjs` (1100x720 seed 101, 844x390 seed 102), smoke, layout and gear: no errors.

### Not verified
- Shader compile time on a real GPU (SwiftShader compiles fast and doesn't offer the parallel extension), and GPU
  frame time in general.
- `gear.mjs` timed out on its first screenshot twice in a row, run straight after other browser tests. It passed
  on the old code, then twice in a row on the new. The flaky screenshot from round 2; it doesn't happen when the
  frames are stepped by hand.

## Round 2 (2026-12-19): the gear system

The owner said "Build gear system". Assumptions stated before building: one goo that you colour and upgrade (no
roster of blobs); upgrades are start size, speed, magnet reach and round time, bought with coins; colours are free
(the owner said it isn't a cosmetic system); the gear screen opens from home with the real goo on screen.

### What's in
- **A gear button** (gold, a cog) beside PLAY on home, with a pulsing red "!" when an upgrade can be bought.
- **The gear screen**: back and coins on top; a panel on the right while the camera slides the goo to the left, so
  every change shows on the real 3D goo. Ten colour swatches (free, the goo blends to the new colour with a squish
  and a ripple). Four upgrade rows: icon tile, name, the value now and after the next level (60 cm > 65 cm,
  +5% > +10%, 3:00 > 3:10), level pips, and a gold buy button with the price (grey when you can't afford it, MAX at
  the top; a tap you can't afford shakes the coins). A buy: coin and gulp sounds, the row bumps, the new pip pops,
  the coins count down, the goo gulps with a squash, a ripple and a burst of drops, and grows for size.
- Levels and colour are saved; `blobStats()` gives the round its start size, speed, magnet reach, time and colour.
- Upgrades (11-save.js `UPGRADES`): size +8% a level (10 levels, 60 > 1.08 m), speed +5% (10), magnet +12% (10),
  time +10 s (6, to 4:00). Prices start at 50-120 coins and grow 1.4-1.6x a level; everything costs about 15,500
  coins (a round pays about 15 for nothing up to 350 for three stars at 300 m).
- **Fixed from round 1**: the goo's face never showed (its direction went to NaN on the first frame, before the
  camera had a position). It shows now: eyes, blinks, the gulping mouth, the squint.

### Verified
- `test/gear.mjs` at 1100x720 and 844x390 (touch): buying, the grey and MAX states, the colour pick, the save
  (levels, colour, coins match), and a round started after uses the new size, speed, magnet, time and colour. No
  console errors. The coin count-down checked with the real frame loop.
- The round phases again with the face fix (no errors).

### Not verified
- How the upgrade prices feel over many rounds (only worked out on paper, above).
- Sounds still unheard.

## Round 1 (2026-12-19): the first draft

The owner asked for: a rolling, uneven goo ball with very dynamic physics (most of all side to side); things pulled
in by a magnet and sticking into the goo; a city with skyscrapers and landmark towers (inspired by famous ones, not
copies); small things like rats, little low-poly people, fire extinguishers, cars and bikes; Project Gel's GUI with no
unneeded text; no gear system yet, but ready for one.

### What's in
- **One file**, `dist/goobble.html` (about 250 KB, font built in, no outside requests). Raw WebGL 2, synthesized
  sound, Project Gel's GUI style (Fredoka, outlined titles, jelly buttons, white cards).
- **The goo**: an icosphere (2562 points) reshaped every frame on the CPU: lumps that roll with it, a ripple wave
  over its surface (gulps and knocks send waves round it), squash and stretch on a spring (squashed along hard
  turns, a little longer along fast motion, a slow breath), a lean where the top lags behind, and a flattened
  bottom. Drawn see-through: the city behind is bent through it and tinted by how much goo you look through, with a
  sky reflection, highlights and a face (eyes that blink, squeeze shut after a knock, a mouth that opens to gulp).
- **The magnet**: things the goo can eat (up to 1.25x its radius) within reach get pulled in on a curve, stick in
  at its surface, roll round with it and sink in slowly (big ones stay half out); tiny things go straight in; things
  too big make it bounce off with a squash, a splat of drops and a "boing", and a hard knock throws off a few
  stuck things. At most 150 are shown stuck; the smallest melt away.
- **The city**: an island about 2 km across: houses, shops, blocks of flats, offices, skyscrapers in a downtown,
  parks, a beach and sea; 7 landmark towers (a lattice tower, a needle tower, a twisting tower, a saucer tower, a
  crown tower, a clock tower, a big wheel). About 35,000 things in all: cans, cups, bottles, books, balls, rats,
  pigeons, cats, dogs, fire extinguishers, cones, hydrants, bins, crates, suitcases, skateboards, people (walking,
  fleeing with arms up once the goo can eat them), bikes, cyclists, scooters, cars, taxis, vans, buses and trucks
  driving the roads, trees, lamps, benches, kiosks, fountains, statues...
- **The round**: 3 minutes. A clock, a size meter with three stars (12 m, 60 m, 220 m wide), "TIME!", then
  results: size, stars, coins (saved, with the best size). Start in the park plaza at 60 cm.
- **Controls**: WASD/arrows, a touch stick where the thumb lands, a gamepad stick. P or the pause button pauses
  (no Escape: CrazyGames asks for that). Blur, a hidden tab or a phone turned upright pauses.
- **Screens**: loading, home (goo idling up close, PLAY), HUD, pause, results, turn-sideways.

### Tuning (from `test/bot.mjs`, seeds 100-103)
A greedy bot gets star 1 at 66-77 s, star 2 at 121-143 s, star 3 at 143-170 s. A person will likely get two stars
at first and the third with upgrades. Knobs: `K_GROW` 3.0 (growth; 2.4x more for a goo under 6 m, `growK`),
building worth `e = s * 0.54` (04b-city `building()`), `GOALS` [12, 60, 220], zone radii in `genCity`.

### Verified
- Builds; runs with no console errors through whole rounds (home, play, end, results, again, home).
- Screenshots at 1100x720 and 844x390 (touch), and the upright-phone screen at 390x844.
- Growth pacing with the bot (above); the side-to-side wobble and the magnet pull in frame strips; the 7 landmark
  towers up close (`test/landmarks.mjs`).
- JavaScript per frame on this machine: 3 ms at the start, 5-11 ms late in a big round (13,000 instances).

### Not verified
- **Real GPU frame times** (only a software GPU here). The game drops its resolution by itself when frames run
  slow, but late rounds draw up to ~13,000 instances: check on a Chromebook.
- **Sound**: every sound plays without errors, but nobody has listened to them.
- A real phone's touch and feel, and a real gamepad.

### Known gaps / next
- Rival blobs and portal SDKs, in the order the owner picks (the gear system is round 2).
- The late game: once the goo is about 300 m most of the city is gone; the last 20 s can be thin.
- Frame cost late in a round: building instances could be cached instead of re-collected each frame.
- The magnet pull works but is quick: things snap in within a few frames. It could be made showier (a longer
  arc, the goo reaching out further) once the owner has felt it.
- The lattice tower's holes only show up close; from afar it reads as a solid tower.

## The gear system's parts
The colour picker and blob upgrades (round 2): the screen is `src/09b-gear.js`; the data is in `src/11-save.js`:
`BLOB_COLORS` (the colours), `save.blob.color`, `save.blob.levels` {size, speed, magnet, time}, `UPGRADES` (each
upgrade's top level, price growth and per-level effect), `upgradePrice()`, and `blobStats()`, the one place the
game reads the goo's start size, speed, magnet reach, round time and colour. Coins are already earned and saved.

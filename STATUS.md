# Goobble: status

## Standing rules (from the owner, every session)
- Phones sideways only (640x360 up); upright phones get the turn-sideways screen. Check 1100x720 first.
- Work on `main`, commit often, push, keep this file current.
- Send `dist/goobble.html` in the chat after every built and committed update.
- State assumptions and "done" before big tasks; say plainly what was and wasn't verified.
- Ask before anything that touches the owner's portal accounts.
- Project Gel's quality bar; no unnecessary GUI text; original work only.
- The gear system is **colour customization + blob upgrades only** (not cosmetics). See round 2.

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

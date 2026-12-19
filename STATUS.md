# Goobble: status

## Standing rules (from the owner, every session)
- Phones sideways only (640x360 up); upright phones get the turn-sideways screen. Check 1100x720 first.
- Work on `main`, commit often, push, keep this file current.
- Send `dist/goobble.html` in the chat after every built and committed update.
- State assumptions and "done" before big tasks; say plainly what was and wasn't verified.
- Ask before anything that touches the owner's portal accounts.
- Project Gel's quality bar; no unnecessary GUI text; original work only.
- The gear system is **colour customization + blob upgrades only** (not cosmetics). See round 2.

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

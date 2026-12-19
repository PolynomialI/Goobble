# Goobble: status

## Standing rules (from the owner, every session)
- Phones sideways only (640x360 up); upright phones get the turn-sideways screen. Check 1100x720 first.
- Work on `main`, commit often, push, keep this file current.
- Send `dist/goobble.html` in the chat after every built and committed update.
- State assumptions and "done" before big tasks; say plainly what was and wasn't verified.
- Ask before anything that touches the owner's portal accounts.
- Project Gel's quality bar; no unnecessary GUI text; original work only.
- Gear system next: **colour customization + blob upgrades only** (not cosmetics). See "Ready for the gear system".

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
- Gear system (below), then rival blobs and portal SDKs, in the order the owner picks.
- The late game: once the goo is about 300 m most of the city is gone; the last 20 s can be thin.
- Frame cost late in a round: building instances could be cached instead of re-collected each frame.
- The magnet pull works but is quick: things snap in within a few frames. It could be made showier (a longer
  arc, the goo reaching out further) once the owner has felt it.
- The lattice tower's holes only show up close; from afar it reads as a solid tower.

## Ready for the gear system
The gear system will be a colour picker and blob upgrades (not cosmetics). It plugs in at `src/11-save.js`:
`BLOB_COLORS` (the colours), `save.blob.color`, `save.blob.levels` {size, speed, magnet, time}, `UPGRADES` (each
upgrade's top level, price growth and per-level effect), `upgradePrice()`, and `blobStats()`, the one place the
game reads the goo's start size, speed, magnet reach, round time and colour. Coins are already earned and saved.

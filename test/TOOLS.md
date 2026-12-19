# Test tools

All run headless Chromium with SwiftShader (software GPU) on `dist/goobble.html`, so build first: `node build.mjs`.
Screenshots go to `test/shots/` (not committed). Frame times under SwiftShader say nothing about a real GPU; the
JavaScript costs `phases.mjs` prints are real CPU numbers for this machine.

| Tool | What it does |
| --- | --- |
| `test/harness.mjs` | `open()` loads the game with its frame loop held (`requestAnimationFrame` is captured), `step(page, n, dt, render)` runs frames by hand, `shot(page, name)` takes a screenshot. `?scale=1` turns off the automatic resolution drop. |
| `node test/smoke.mjs [w] [h]` | Boot, home, a round rolling about for 10 s; screenshots and any console errors. |
| `node test/bot.mjs [rounds] [secs] [seed]` | Growth sim: a greedy bot (line-of-sight, gives up on blocked targets) plays whole rounds without drawing. Prints the goo's width every 10 s, when each star came, stalls, and logic cost. With a seed the cities are the same each run (seed, seed+1, ...). |
| `node test/pacing.mjs [seeds] [shifts] [secs]` | Many bot rounds, each repeatable (`Math.random` seeded for the whole round): seeds 100 on, each played with its random stream shifted by 0, 1, ... draws. Stars and the biggest size each round, then how many got three stars, how many stuck under 10 m, the median size, the logic cost. One round says little (one changed random draw can turn 400 m into stuck at the start): compare the spread. |
| `node test/traffic.mjs [secs]` | A minute (or `secs`) of traffic at the four-way junction nearest the start, watched from above (the goo parked there, too small to scare anyone). Counts vehicles through it, % of the time standing, left and right turns, lane changes, U-turns, stops at red, red runs (front past the line on red, not amber) and overlapping cars. Saves four overhead shots and the light close up 14 s apart to `shots/traffic.png`. |
| `node test/people.mjs [secs]` | People. Counts movers by what they do (walking round a block, sitting, waiting, beside a friend, a dog on a lead). Takes close-ups near the start (café, bench, picnic, a pair, a dog), then a minute round the start: zebra crossings started and finished, the most waiting at once, and times a moving car came within 1.6 m of someone on a zebra; plus a picture of a corner. Then panic: a goo able to eat people next to a café, who got up and who ran. Then pigeons: a 2.6 m goo rolling up to a flock, how many took off together, how high, how far they landed, with a picture in the air. Montage in `shots/people.png`. |
| `node test/phases.mjs [w] [h] [seed]` | The bot plays a round; a screenshot at 3, 15, 40, 75, 110, 140, 165, 179.5 s and of the results, with the JavaScript cost of a frame at each point, and `cells` = cells looked at / copied whole / sorted thing by thing. |
| `node test/wobble.mjs [width m]` | The goo swung left and right; a 16-frame strip cropped round it (`shots/wobble-strip-*.png`). |
| `node test/magnet.mjs [secs] [seed]` | The bot plays for `secs`, then a 16-frame strip round the goo (things pulled in and sticking). |
| `node test/landmarks.mjs` | Each landmark tower up close (`shots/landmarks.png`). |
| `test/botlib.js` | The bot, loaded into the page by `phases.mjs` and `magnet.mjs`: `installBot(dt)`. (`bot.mjs` has its own copy with stall logging.) Both keep chasing a thing being tugged (`ST.tug`, in `G.tug`). |
| `node test/gear.mjs [w] [h] [touch]` | The gear screen with 900 coins: buys, a colour, the grey and MAX states, back to home, a round started; prints the saved levels and the round's stats. (The coins pill doesn't count down here: the held frame loop holds its animation too.) |
| `node test/layout.mjs [w] [h] [touch]` | Home, play (with the touch stick shown when `touch`), pause and results at one window size. |
| `node test/cull.mjs` | Fixed views (start, downtown, a suburb; goo 0.6 to 300 m), every cell batch built first: `collectScene` time (first call and averaged), instances, cells. Compare before and after a culling or city change. |
| `node test/tris.mjs [LOD_PX]` | Triangles drawn at fixed views (start at 6, 30 and 100 m, downtown and a suburb at 100 m) and the props that cost the most. `0` turns the far meshes off, for a before and after. |
| `node test/loadtime.mjs` | Loading costs: `genCity` and the prop meshes on their own, the navigation to the home screen, each boot step (`MAIN.boot`), the first frame; the city's item and mover counts. |
| `node test/pull.mjs [goo width m]` | The magnet up close: the goo rolls slowly at a row of small things on cleared ground; 16 frames 1/12 s apart at 2x pixels (`shots/pull-strip-*.png`): the lean, slide and hop in the outer ring, the tendril. |
| `node test/steer.mjs` | Steering: time for a full-speed reversal, the lean's peak and how long it sloshes, at three sizes. |

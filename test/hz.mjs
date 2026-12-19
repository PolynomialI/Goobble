// Frame rate: does the game play the same on a 60, 144 or 165 Hz screen? (CrazyGames asks for the same play at
// 144 and 165 Hz.) The game steps each frame by the real time since the last one, so this runs the game's own
// update at each step length and compares:
// 1. steering (collisions off): top speed, the time to reverse to -90%, the lean's peak and how long it sloshes,
//    at three sizes;
// 2. a fixed route through the real city (the same keys held for the same times, the city and its movers seeded):
//    the goo's width and the things eaten every 15 s, over several seeds. The movers draw random numbers per frame,
//    so each seed's round drifts apart at different steps: compare the averages, not one seed.
// usage: node test/hz.mjs [seeds] [secs]
import { open } from './harness.mjs';
const nSeeds = +process.argv[2] || 6, secs = +process.argv[3] || 60;
const HZ = [60, 144, 165];
const { browser, page, errors } = await open({ w: 800, h: 500 });

console.log('1. steering (collisions off)');
for (const r of [0.3, 3, 30]) {
  const rows = await page.evaluate(([r, HZ]) => HZ.map(hz => {
    goHome(); startRound();
    GOO.r = GOO.rv = r; GOO.rvv = 0; GOO.eatS = r * EAT_RATIO; GOO.vx = GOO.vz = 0; GOO.u.fill(0); GOO.uv.fill(0);
    const dt = 1 / hz, vmax = baseSpeed(r) * G.stats.speed;
    const col = collide; collide = () => {};
    let t = 0;
    for (; t < 3; t += dt) ballPhysics(dt, { x: 1, z: 0 });
    const top = GOO.vx / vmax;
    let tRev = -1, umax = 0, tSettle = 0, x0 = GOO.x;
    // (times are at the end of each step, when its state is reached)
    for (t = dt; t < 1.5 + 1e-9; t += dt) {
      ballPhysics(dt, { x: -1, z: 0 });
      if (tRev < 0 && GOO.vx <= -0.9 * vmax) tRev = t;
      umax = Math.max(umax, Math.abs(GOO.u[0]));
      if (Math.abs(GOO.u[0]) > 0.02) tSettle = t;
    }
    collide = col;
    return { hz, top, tRev, umax, tSettle, dx: (GOO.x - x0) / vmax };
  }), [r, HZ]);
  for (const o of rows) console.log(`  r=${r} ${o.hz} Hz: top ${o.top.toFixed(3)} of max, reverse in ${o.tRev.toFixed(3)} s, lean peak ${o.umax.toFixed(3)}, sloshes until ${o.tSettle.toFixed(2)} s, path in the turn ${o.dx.toFixed(3)} s of top speed`);
}

console.log(`2. a fixed route through the city, ${nSeeds} seeds, ${secs} s`);
const marks = [];
for (let t = 15; t <= secs; t += 15) marks.push(t);
const sum = {};
for (let s = 0; s < nSeeds; s++) {
  for (const hz of HZ) {
    const o = await page.evaluate(([seed, hz, secs, marks]) => {
      SFX.on = false;   // (as in pacing.mjs: sound draws random numbers by the real clock)
      const mr = Math.random; Math.random = mulberry32(seed); goHome(); Math.random = mulberry32(seed * 7 + 1);
      startRound(); G.round.T = secs + 5;
      // the route: a widening square spiral, each leg held a fixed time (keys as the player would press them)
      const legs = [['arrowup', 4], ['arrowright', 4], ['arrowdown', 6], ['arrowleft', 6], ['arrowup', 8], ['arrowright', 8], ['arrowdown', 10], ['arrowleft', 10], ['arrowup', 12], ['arrowright', 12]];
      const dt = 1 / hz, out = [];
      let t = 0, leg = 0, legT = 0, m = 0;
      INPUT.keys.clear(); INPUT.keys.add(legs[0][0]);
      while (t < secs - 1e-9 && G.state === 'play') {
        readInput(); updateGame(dt); t += dt; legT += dt;
        if (legT >= legs[leg % legs.length][1]) { legT = 0; leg++; INPUT.keys.clear(); INPUT.keys.add(legs[leg % legs.length][0]); }
        if (t >= marks[m] - 1e-9) { out.push({ w: GOO.r * 2, n: G.round.eaten }); m++; }
      }
      INPUT.keys.clear();
      Math.random = mr;
      return out;
    }, [100 + s, hz, secs, marks]);
    console.log(`  seed ${100 + s} ${hz} Hz: ${o.map((p, i) => `${marks[i]}s ${p.w.toFixed(1)} m (${p.n})`).join(', ')}`);
    (sum[hz] = sum[hz] || marks.map(() => ({ w: 0, n: 0, lw: 0 })));
    o.forEach((p, i) => { sum[hz][i].w += p.w; sum[hz][i].lw += Math.log(p.w); sum[hz][i].n += p.n; });
  }
}
console.log('  averages (width as a geometric mean, so one big seed does not swamp the rest):');
for (const hz of HZ) console.log(`  ${hz} Hz: ${sum[hz].map((p, i) => `${marks[i]}s ${Math.exp(p.lw / nSeeds).toFixed(1)} m (${(p.n / nSeeds).toFixed(0)} eaten)`).join(', ')}`);
console.log(errors.filter(e => !/GPU stall/.test(e)).slice(0, 5).join('\n') || 'no errors');
await browser.close();

// Screenshots through a round played by the bot: the goo at each size, the HUD, the results.
// usage: node test/phases.mjs [w] [h] [seed]
import { open, step, shot } from './harness.mjs';
const w = +process.argv[2] || 1100, h = +process.argv[3] || 720, seed = +process.argv[4] || 100;
const { browser, page, errors } = await open({ w, h });
await page.evaluate((seed) => {
  const mr = Math.random, f = mulberry32(seed); Math.random = f; goHome(); Math.random = mr;
  startRound();
  // the same bot as test/bot.mjs, simplified: line-of-sight greedy
  let target = null, pickT = 0, slowT = 0, escT = 0, esc = [0, 0]; const blocked = new Map();
  const think = () => {
    const r = GOO.r, rad = Math.max(8, r * 14), bands = r < 12 ? [0, 1, 2] : [1, 2];
    const list = nearItems(GOO.x, GOO.z, rad, bands, []), walls = list.filter(it => it.bld && it.s > GOO.eatS);
    const clear = it => { const dx = it.x - GOO.x, dz = it.z - GOO.z, L = Math.hypot(dx, dz), n = Math.ceil(L / Math.max(0.5, r * 0.5)); for (let k = 1; k < n; k++) { const x = GOO.x + dx * k / n, z = GOO.z + dz * k / n; for (const w of walls) if (Math.abs(x - w.x) < w.hx + r * 0.9 && Math.abs(z - w.z) < w.hz + r * 0.9) return false; } return true; };
    const sc = []; for (const it of list) { if (it.s > GOO.eatS || it.s < r * 0.04 || (blocked.get(it) || 0) > GOO.t) continue; const d = Math.hypot(it.x - GOO.x, it.z - GOO.z) + r; sc.push([Math.pow(it.e, 3) / (d * d), it]); }
    sc.sort((a, b) => b[0] - a[0]); target = null;
    for (let k = 0; k < Math.min(12, sc.length); k++) if (clear(sc[k][1])) { target = sc[k][1]; break; }
    if (!target) { let bd = 1e9; for (const it of nearItems(GOO.x, GOO.z, 2500, bands, [])) { if (it.s > GOO.eatS || it.s < r * 0.04) continue; const d = Math.hypot(it.x - GOO.x, it.z - GOO.z) / Math.sqrt(it.e); if (d < bd) { bd = d; target = it; } } }
  };
  window.__bot = () => {
    const vmax = baseSpeed(GOO.r) * G.stats.speed, sp = Math.hypot(GOO.vx, GOO.vz), dt = 1 / 60;
    if (escT > 0) { escT -= dt; G.input.x = esc[0]; G.input.z = esc[1]; return; }
    slowT = target && sp < vmax * 0.2 ? slowT + dt : 0;
    if (slowT > 0.6) { blocked.set(target, GOO.t + 8); slowT = 0; const a = Math.random() * TAU; esc = [Math.cos(a), Math.sin(a)]; escT = 0.5; target = null; return; }
    if ((pickT -= dt) < 0 || !target || target.st !== ST.idle) { think(); pickT = 0.5; }
    if (target) { const dx = target.x - GOO.x, dz = target.z - GOO.z, m = Math.hypot(dx, dz) || 1; G.input.x = dx / m; G.input.z = dz / m; }
  };
  readInput = window.__bot;
}, seed);
const marks = [3, 15, 40, 75, 110, 140, 165, 179.5];
let t = 0;
for (const m of marks) {
  const n = Math.round((m - t) * 60); t = m;
  // run fast (no drawing) up to a few frames before the mark, then draw a few so the picture is settled
  if (n > 6) await step(page, n - 6, 1 / 60, false);
  await step(page, Math.min(6, n));
  // the cost of a frame's JavaScript (the game, collecting what to draw, sending it): 20 frames, averaged
  const perf = await page.evaluate(() => {
    let a = 0, b = 0, c = 0; const n = 20;
    for (let i = 0; i < n; i++) {
      const t0 = performance.now(); readInput(); updateGame(1 / 60);
      const t1 = performance.now(); const D = Math.hypot(R.cam[0] - R.target[0], R.cam[1] - R.target[1], R.cam[2] - R.target[2]); shadowSetup([R.target[0], 0, R.target[2] - D * 0.3], D * 1.25 + 3); collectScene(collectGooThings);
      const t2 = performance.now(); uploadGoo(); renderFrame({ goo: true });
      const t3 = performance.now(); a += t1 - t0; b += t2 - t1; c += t3 - t2;
    }
    return `game ${(a / n).toFixed(2)}ms collect ${(b / n).toFixed(2)}ms draw-calls ${(c / n).toFixed(2)}ms inst ${R.stats.inst} draws ${R.stats.draws} parts ${PARTS.list.length} stuck ${G.stuck.length}`;
  });
  const D = await page.evaluate(() => (GOO.r * 2).toFixed(1));
  await shot(page, `phase-${m}s-${w}x${h}`);
  console.log(`t=${m} D=${D} ${perf}`);
}
// the end and the results
await step(page, 60 * 3, 1 / 60, false); await step(page, 30);
await shot(page, `results-${w}x${h}`);
console.log(await page.evaluate(() => ({ state: G.state, coins: G.save.coins, best: G.save.best })));
console.log(errors.filter(e => !/GPU stall/.test(e)).slice(0, 10).join('\n') || 'no errors');
await browser.close();

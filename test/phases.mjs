// Screenshots through a round played by the bot: the goo at each size, the HUD, the results.
// usage: node test/phases.mjs [w] [h] [seed]
import { open, step, shot } from './harness.mjs';
import fs from 'node:fs';
import path from 'node:path';
const w = +process.argv[2] || 1100, h = +process.argv[3] || 720, seed = +process.argv[4] || 100;
const { browser, page, errors } = await open({ w, h });
await page.addScriptTag({ content: fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), 'botlib.js'), 'utf8') });
await page.evaluate((seed) => { const mr = Math.random, f = mulberry32(seed); Math.random = f; goHome(); Math.random = mr; startRound(); installBot(1 / 60); }, seed);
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
    return `game ${(a / n).toFixed(2)}ms collect ${(b / n).toFixed(2)}ms draw-calls ${(c / n).toFixed(2)}ms inst ${R.stats.inst} cells ${R.stats.cells}/${R.stats.drawn}/${R.stats.split} draws ${R.stats.draws} parts ${PARTS.list.length} stuck ${G.stuck.length}`;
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

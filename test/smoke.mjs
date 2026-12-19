// Smoke test: boot, home, play for a while rolling about, screenshots, errors.
// usage: node test/smoke.mjs [w] [h]
import { open, step, shot } from './harness.mjs';
const w = +process.argv[2] || 1100, h = +process.argv[3] || 720;
const { browser, page, errors } = await open({ w, h });
const tag = `${w}x${h}`;
console.log('state', await page.evaluate(() => G.state));
await step(page, 30);
await shot(page, `home-${tag}`);
await page.evaluate(() => startRound());
await step(page, 90);
await shot(page, `play-start-${tag}`);
// roll about: up, then left/right swings
const dirs = [[0, -1], [1, -0.3], [-1, -0.3], [0.7, 0.7], [-0.6, -0.8]];
for (let k = 0; k < 10; k++) {
  const d = dirs[k % dirs.length];
  await page.evaluate(d => { readInput = () => { G.input.x = d[0]; G.input.z = d[1]; }; }, d);
  await step(page, 60, 1 / 60, false);
  await step(page, 1);
}
await shot(page, `play-roll-${tag}`);
console.log(await page.evaluate(() => ({ r: GOO.r, x: GOO.x, z: GOO.z, stuck: G.stuck.length, fly: G.fly.length, eaten: G.round.eaten, inst: R.stats.inst, draws: R.stats.draws })));
console.log(errors.slice(0, 20).join('\n') || 'no errors');
await browser.close();

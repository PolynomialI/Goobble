// The goo swung side to side: a strip of frames every 1/10 s (the jiggle the owner asked for).
// usage: node test/wobble.mjs [size m]
import { open, step, shot, SHOTS } from './harness.mjs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
const D = +process.argv[2] || 0.6;
const { browser, page } = await open({ w: 640, h: 420 });
await page.evaluate((D) => {
  startRound(); G.round.T = 999;
  GOO.r = GOO.rv = D / 2; GOO.eatS = 0;  // (eats nothing: only the wobble)
  readInput = () => { const t = G.round.t; G.input.x = t < 1 ? 0 : Math.sin((t - 1) * Math.PI * 1.6) > 0 ? 1 : -1; G.input.z = 0; };
}, D);
await step(page, 60, 1 / 60, false);
const files = [];
// each frame cropped round the goo (R.ballScr is its place on screen, y from the bottom)
for (let k = 0; k < 16; k++) {
  await step(page, 6);
  const [x, y, rr] = await page.evaluate(() => [R.ballScr[0], R.h - R.ballScr[1], R.ballScr[2]]);
  const half = Math.max(60, rr * 1.6), f = path.join(SHOTS, `wobble-${k}.png`);
  await page.screenshot({ path: f, clip: { x: Math.max(0, x - half), y: Math.max(0, y - half), width: half * 2, height: half * 2 } });
  files.push(f);
}
const out = path.join(SHOTS, `wobble-strip-${D}.png`);
execFileSync('montage', [...files, '-tile', '8x2', '-geometry', '160x160+2+2', out]);
console.log(out);
await browser.close();

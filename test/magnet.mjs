// The magnet pull: the bot plays to a size, then 16 frames 1/15 s apart cropped round the goo.
// usage: node test/magnet.mjs [seconds of play first] [seed]
import { open, step, SHOTS } from './harness.mjs';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const secs = +process.argv[2] || 25, seed = +process.argv[3] || 100;
const { browser, page } = await open({ w: 960, h: 640 });
await page.addScriptTag({ content: fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), 'botlib.js'), 'utf8') });
await page.evaluate((seed) => { const mr = Math.random, f = mulberry32(seed); Math.random = f; goHome(); Math.random = mr; startRound(); installBot(1 / 60); }, seed);
await step(page, secs * 60 - 10, 1 / 60, false); await step(page, 10);
const files = [];
for (let k = 0; k < 16; k++) {
  await step(page, 4);
  const [x, y, rr] = await page.evaluate(() => [R.ballScr[0], R.h - R.ballScr[1], R.ballScr[2]]);
  const half = Math.min(300, Math.max(90, rr * 3)), f = path.join(SHOTS, `mag-${k}.png`);
  await page.screenshot({ path: f, clip: { x: Math.max(0, x - half), y: Math.max(0, y - half), width: half * 2, height: half * 2 } });
  files.push(f);
}
const out = path.join(SHOTS, `magnet-strip-${secs}s.png`);
execFileSync('montage', [...files, '-tile', '8x2', '-geometry', '200x200+2+2', out]);
console.log(out, await page.evaluate(() => `D=${(GOO.r * 2).toFixed(2)} fly=${G.fly.length} stuck=${G.stuck.length}`));
await browser.close();

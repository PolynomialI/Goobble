// The magnet up close: the goo (1 m) rolls slowly at a row of small things on open ground; 16 frames 1/12 s apart,
// cropped round it: things in the outer ring slide, hop and lean in, then leap with a strand of goo that snaps.
// usage: node test/pull.mjs [goo width m]
import { open, step, SHOTS } from './harness.mjs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
const D = +process.argv[2] || 1;
const { browser, page, errors } = await open({ w: 960, h: 640, dpr: 2 });
await page.evaluate((D) => {
  const mr = Math.random; Math.random = mulberry32(5); goHome(); startRound(); Math.random = mr;
  G.round.T = 999; G.cam.intro = 0;
  // an open spot: the start park's middle, cleared round the goo
  const r = D / 2, x0 = GOO.x, z0 = GOO.z;
  for (const g of WORLD.grids) g.each(x0 - 12 * r, z0 - 30 * r, x0 + 12 * r, z0 + 6 * r, it => { if (it.st === ST.idle) { leaveWorld(it); it.st = ST.gone; } });
  for (const it of WORLD.movers) if (Math.abs(it.x - x0) < 12 * r && Math.abs(it.z - z0) < 30 * r) it.st = ST.gone;
  GOO.r = GOO.rv = r; GOO.eatS = r * EAT_RATIO; GOO.vx = GOO.vz = 0;
  // a row of things ahead (the goo rolls toward -z), staggered so some are in the ring before others
  const names = ['cone', 'can', 'bin', 'extinguisher', 'cup', 'cone', 'hydrant', 'bottle', 'crate', 'cone'];
  names.forEach((n, i) => addStatic(mkItem(PROPS[n], x0 + (i - 4.5) * r * 0.55, z0 - r * (3.3 + (i % 3) * 0.8), rand(0, TAU))));
  const rat = mkItem(PROPS.rat, x0 + r * 1.2, z0 - r * 4.4, 0); addMover(rat, newMover('scurry', rat, RNG(3), {}));
  readInput = () => { G.input.x = 0; G.input.z = -0.22; }; readInput();
  G.cam.x = GOO.x; G.cam.z = GOO.z; G.cam.dist = camDistFor(r);
}, D);
await step(page, 40, 1 / 60);
const files = [];
for (let k = 0; k < 16; k++) {
  await step(page, 5);
  const [x, y, rr] = await page.evaluate(() => { const k = innerWidth / R.w; return [R.ballScr[0] * k, (R.h - R.ballScr[1]) * k, R.ballScr[2] * k]; });
  const half = Math.max(80, rr * 2.6), f = path.join(SHOTS, `pull-${k}.png`);
  await page.screenshot({ path: f, clip: { x: Math.max(0, x - half), y: Math.max(0, y - half * 1.3), width: half * 2, height: half * 2 } });
  files.push(f);
}
const out = path.join(SHOTS, `pull-strip-${D}.png`);
execFileSync('montage', [...files, '-tile', '8x2', '-geometry', '300x300+2+2', out]);
console.log(out, await page.evaluate(() => `tug=${G.tug.length} fly=${G.fly.length} stuck=${G.stuck.length}`));
console.log(errors.filter(e => !/GPU stall/.test(e)).slice(0, 5).join('\n') || 'no errors');
await browser.close();

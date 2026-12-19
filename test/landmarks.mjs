// Each landmark tower up close, from the side, in the sun.
// usage: node test/landmarks.mjs
import { open, shot } from './harness.mjs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
const { browser, page, errors } = await open({ w: 640, h: 640 });
const names = await page.evaluate(() => { G.state = 'pause'; const L = []; WORLD.grids[2].each(-1e5, -1e5, 1e5, 1e5, it => { if (it.def.landmark) L.push(it.def.name); }); return L; });
const files = [];
for (const name of names) {
  await page.evaluate((name) => {
    let it = null; WORLD.grids[2].each(-1e5, -1e5, 1e5, 1e5, x => { if (x.def.name === name) it = x; });
    const H = it.h || it.s, d = H * 1.35 + 40, a = 0.6;
    const eye = [it.x + Math.sin(a) * d, H * 0.45 + d * 0.18, it.z + Math.cos(a) * d], tgt = [it.x, H * 0.45, it.z];
    GOO.x = it.x + 1e4; // (out of the way)
    setCamera(eye, tgt, 0.78);
    const D = Math.hypot(eye[0] - tgt[0], eye[2] - tgt[2]);
    shadowSetup([it.x, 0, it.z], D * 1.2 + 40);
    collectScene(); uploadGoo(); renderFrame({ goo: false });
  }, name);
  files.push(await shot(page, 'lm-' + name));
}
const out = path.join(path.dirname(files[0]), 'landmarks.png');
execFileSync('montage', [...files, '-tile', `${Math.min(4, files.length)}x`, '-geometry', '320x320+2+2', out]);
console.log(names.join(', '), '\n', out);
console.log(errors.filter(e => !/GPU stall/.test(e)).slice(0, 10).join('\n') || 'no errors');
await browser.close();

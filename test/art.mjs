// Listing art (portal thumbnails, covers), rendered by the game itself: not painted, not AI-made.
// A staged moment: the bot grows the goo to `size` m in a seeded round; the goo is then set down near a target (a
// landmark, or any prop by name, moving or not; `near`: first go to that landmark, `nearD` m off, to a point
// [x, z], or to the start park ('park'), to find the target there), `from` radians round it, `gap` goo radii from its edge, and rolls at it. Frames at the times in `caps`
// (seconds after the set-down), from a camera `yaw` radians round the goo from the target's direction, `pitch` up,
// `dist` goo radii away, `fov`, aimed `lift` radii above the goo's middle and `side` radii to one side. The face is
// turned to the camera; stuck things on the camera's side of the goo (within `hide`, a cosine) are left out of the
// picture so the face shows; `parts: 0` leaves out the goo's drops. The HUD is hidden.
// usage: node test/art.mjs <out prefix> <W> <H> <scale> '<json opts>'   (writes <out prefix>-0.png, -1.png, ...;
// the picture is W x H times scale pixels: render at scale 2 and shrink for smooth edges)
// The options used for the portal art are in STATUS.md (round 6).
import { open } from './harness.mjs';
import fs from 'node:fs';
import path from 'node:path';
const [prefix, W, H, SCALE, json] = process.argv.slice(2);
const O = Object.assign({ seed: 103, shift: 0, size: 10, at: 'lm_clock', from: 0, gap: 0.3, caps: [0.5, 1, 1.5], yaw: 1.2, pitch: 0.2, dist: 4, fov: 0.8, lift: 0.3, side: 0, hide: 0.55, still: 1, sec: 0, parts: 1, near: null, nearD: 80 }, JSON.parse(json || '{}'));
fs.mkdirSync(path.dirname(path.resolve(prefix)), { recursive: true });
const { browser, page, errors } = await open({ w: +W, h: +H, query: '?scale=' + (+SCALE || 1) });
await page.addScriptTag({ content: fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), 'botlib.js'), 'utf8') });
const info = await page.evaluate(O => {
  const mr = Math.random; Math.random = mulberry32(O.seed); goHome(); Math.random = mulberry32(O.seed * 7 + 1);
  startRound(); for (let q = 0; q < O.shift; q++) Math.random();
  G.round.T = 2000; installBot(1 / 30);
  while (G.state === 'play' && GOO.r * 2 < O.size && G.round.t < 1990) { readInput(); updateGame(1 / 30); }
  if (O.sec) for (let t = 0; t < O.sec; t += 1 / 30) { readInput(); updateGame(1 / 30); }
  // (first set down near another landmark, to find the target there: downtown, say)
  if (O.near === 'park') { GOO.x = CITY.parkC[0]; GOO.z = CITY.parkC[1] + 10; }   // (the start park, wherever it is this round)
  else if (Array.isArray(O.near)) { GOO.x = O.near[0]; GOO.z = O.near[1]; }
  else if (O.near) { let L = null; for (const g of WORLD.grids) for (const cell of g.cells) for (const it of cell) if (it.def === PROPS[O.near]) L = it; if (L) { GOO.x = L.x + O.nearD; GOO.z = L.z + O.nearD; } }
  let tgt = null, best = 1e18;
  for (const g of WORLD.grids) for (const cell of g.cells) for (const it of cell) if (it.def === PROPS[O.at] && it.st === ST.idle) { const d = Math.hypot(it.x - GOO.x, it.z - GOO.z); if (d < best) { best = d; tgt = it; } }
  WORLD.mgrid.each(-1e5, -1e5, 1e5, 1e5, it => { if (it.def === PROPS[O.at] && it.st === ST.idle) { const d = Math.hypot(it.x - GOO.x, it.z - GOO.z); if (d < best) { best = d; tgt = it; } } });
  if (!tgt) return { err: 'no ' + O.at };
  const fx = Math.sin(O.from), fz = Math.cos(O.from), off = tgt.br + GOO.r * (1 + O.gap);
  GOO.x = tgt.x + fx * off; GOO.z = tgt.z + fz * off;
  const dx = -fx, dz = -fz, vmax = baseSpeed(GOO.r) * G.stats.speed;
  GOO.vx = dx * vmax; GOO.vz = dz * vmax;
  readInput = () => { G.input.x = dx; G.input.z = dz; };
  G.cam.x = GOO.x; G.cam.z = GOO.z;
  window.__tgt = tgt; window.__a0 = Math.atan2(dx, dz);
  Math.random = mr;
  document.getElementById('ui').style.display = 'none'; document.getElementById('overlay').style.display = 'none';
  return { w: GOO.r * 2, t: G.round.t, stuck: G.stuck.length, tgt: O.at, tgtS: tgt.def.s, eatS: GOO.eatS, x: GOO.x, z: GOO.z };
}, O);
console.log(JSON.stringify(info));
if (info.err) process.exit(1);
let t = 0, k = 0;
for (const c of O.caps) {
  t = await page.evaluate(([t, c]) => { while (t < c - 1e-9) { readInput(); updateGame(1 / 60); t += 1 / 60; } return t; }, [t, c]);
  const url = await page.evaluate(O => {
    const a = __a0 + O.yaw, r = GOO.rv, D = O.dist * r;
    const fx = Math.sin(a), fz = Math.cos(a), px = fz, pz = -fx;
    const tx = GOO.x - px * O.side * r, ty = GOO.cy + O.lift * r, tz = GOO.z - pz * O.side * r;
    const eye = [tx + fx * Math.cos(O.pitch) * D, ty + Math.sin(O.pitch) * D, tz + fz * Math.cos(O.pitch) * D];
    G.cam.ex = eye[0]; G.cam.ey = eye[1]; G.cam.ez = eye[2];
    // the face toward the camera (as when the goo stops), then back to its real speed
    const vx = GOO.vx, vz = GOO.vz;
    if (O.still) { GOO.vx = GOO.vz = 0; }
    for (let i = 0; i < 30; i++) gooFace(0.1, camDirToBall());
    GOO.vx = vx; GOO.vz = vz;
    gooShape();
    setCamera(eye, [tx, ty, tz], O.fov);
    const cd = camDirToBall(), keep = G.stuck, o = [0, 0, 0];
    G.stuck = keep.filter(it => { stuckPose(it, o); const ex = o[0] - GOO.x, ey = o[1] - GOO.cy, ez = o[2] - GOO.z, l = Math.hypot(ex, ey, ez) || 1; return (ex * cd[0] + ey * cd[1] + ez * cd[2]) / l < O.hide; });
    // (the goo's drops: only those near it, or none)
    const pk = PARTS.list.slice(); if (O.parts < 1) PARTS.list.length = 0;
    const Dc = Math.hypot(eye[0] - tx, eye[1] - ty, eye[2] - tz);
    shadowSetup([tx, 0, tz], Dc * 1.25 + 3 + r * 2);
    collectScene(collectGooThings);
    G.stuck = keep;
    uploadGoo();
    renderFrame({ goo: true });
    PARTS.list.length = 0; for (const p of pk) PARTS.list.push(p);
    return document.getElementById('gl').toDataURL('image/png');
  }, O);
  const f = `${prefix}-${k++}.png`;
  fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));
  const st = await page.evaluate(() => ({ tgt: ['idle', 'tug', 'fly', 'stuck', 'gone'][__tgt.st], fly: G.fly.length, tug: G.tug.length, w: (GOO.r * 2).toFixed(1) }));
  console.log('wrote', f, 't', c, JSON.stringify(st));
}
console.log(errors.filter(e => !/GPU stall/.test(e)).slice(0, 5).join('\n') || 'no errors');
await browser.close();

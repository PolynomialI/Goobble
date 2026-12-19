// People: who is doing what, pictures of each, crossings at the zebras, and panic.
// 1. Counts the movers by what they do (walking round a block, sitting, waiting, beside a friend, a dog on a lead).
// 2. Close-ups near the start: someone at a café table, on a bench, at a picnic, two walking together, a dog on its lead
//    (`shots/people.png`).
// 3. A minute of the city round the start: walkers crossing at the zebras (started, across), and how often a car came
//    within 1.6 m of someone on a zebra; a picture of people waiting at a corner or crossing.
// 4. Panic: a goo big enough to eat people dropped by a café: who got up, who ran.
// 5. Pigeons: a 2.6 m goo rolling up to a flock: how many took off together, how high, how far they landed; a picture
//    of them in the air.
// usage: node test/people.mjs [secs]
import { open, shot } from './harness.mjs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
const secs = +process.argv[2] || 60;
const { browser, page, errors } = await open({ w: 900, h: 640 });
const census = await page.evaluate(() => {
  G.state = 'pause'; document.getElementById('ui').style.display = 'none';
  const c = {};
  for (const it of WORLD.movers) {
    const mv = it.mv, k = mv.k === 'wander' && mv.wait > 100 ? 'waiting' : mv.k === 'follow' ? (mv.pet ? 'dog on a lead' : 'beside a friend') : it.def.mover === 'walk' ? mv.k : null;
    if (k) c[k] = (c[k] || 0) + 1;
  }
  return c;
});
console.log('people:', JSON.stringify(census));

// close-ups: the nearest of each to the start
const views = [['cafe', 2.6, 1.7], ['bench', 3.0, 1.6], ['picnic', 3.4, 2.2], ['pair', 3.6, 2.0], ['dog', 3.2, 1.8]];
const files = [];
for (const [name, dist, h] of views) {
  const ok = await page.evaluate(([name, dist, h]) => {
    const seatIs = (it, n) => it.mv.k === 'sit' && it.mv.seat && it.mv.seat.def.name === n;
    const f = it => name === 'cafe' ? seatIs(it, 'chair') : name === 'bench' ? seatIs(it, 'bench') : name === 'picnic' ? seatIs(it, 'blanket')
      : it.mv.k === 'follow' && it.mv.pet === (name === 'dog');
    let best = null, bd = 1e9;
    for (const it of WORLD.movers) if (it.st === ST.idle && f(it)) { const d = Math.hypot(it.x - CITY.start[0], it.z - CITY.start[1]); if (d < bd) { bd = d; best = it; } }
    if (!best) return false;
    // (a walker: let them walk a few seconds first, so the pair or the dog is in place)
    if (best.mv.k === 'follow') for (let i = 0; i < 90; i++) { GOO.x = best.x + 60; GOO.z = best.z + 60; updateMovers(1 / 30, GOO); }
    const T = best.mv.k === 'follow' ? best.mv.L : best, yaw = T.yaw + 0.6, fx = Math.sin(yaw), fz = Math.cos(yaw);
    const tx = (T.x + best.x) / 2, tz = (T.z + best.z) / 2;
    GOO.x = tx + 200; GOO.z = tz + 200;
    setCamera([tx + fx * dist, h, tz + fz * dist], [tx, 0.7, tz], 0.9);
    shadowSetup([tx, 0, tz], 20); collectScene(); uploadGoo(); renderFrame({ goo: false });
    return true;
  }, [name, dist, h]);
  if (ok) files.push(await shot(page, 'people-' + name)); else console.log('none found:', name);
}

// a minute of walking: crossings at the zebras round the start
const X = await page.evaluate(([secs]) => {
  const S = CITY.start, C = { started: 0, across: 0, close: 0, waitMax: 0 }, seen = new Map();
  GOO.x = S[0]; GOO.z = S[1]; GOO.r = GOO.rv = 0.3; GOO.cy = 0.3; GOO.eatS = 0.01;
  let shotAt = null;
  for (let i = 0; i < secs * 30; i++) {
    setCamera([S[0] + 30, 60, S[1] + 40], [S[0], 0, S[1]], 0.8);
    updateMovers(1 / 30, GOO);
    if (i % 3) continue;
    const peds = [], cars = [];
    WORLD.mgrid.each(S[0] - 150, S[1] - 150, S[0] + 150, S[1] + 150, it => {
      if (it.st !== ST.idle || !it.mv) return;
      if (it.mv.k === 'loop' && it.mv.cross) peds.push(it); else if (it.mv.k === 'drive' && it.mv.sp > 0.5) cars.push(it);
    });
    let waiting = 0;
    for (const p of peds) {
      const X = p.mv.cross, was = seen.get(p);
      if (X.st === 1) waiting++;
      if (X.st === 2 && was !== X) { C.started++; seen.set(p, X); X.counted = true; }
      if (X.st === 2) for (const c of cars) if (Math.hypot(c.x - p.x, c.z - p.z) < 1.6) C.close++;
      if (!shotAt && X.st === 2) shotAt = { x: X.J.x, z: X.J.z, t: i };
    }
    for (const [p, X] of seen) if (p.mv.cross !== X) { C.across++; seen.delete(p); }
    C.waitMax = Math.max(C.waitMax, waiting);
  }
  window.__shotAt = shotAt;
  return C;
}, [secs]);
console.log(`in ${secs} s within 150 m of the start: ${X.started} started across a zebra, ${X.across} got across; up to ${X.waitMax} waiting at once; a moving car within 1.6 m of someone on a zebra: ${X.close} times`);
// people at a corner: waiting, or crossing
const sh = await page.evaluate(() => {
  // run on until someone is waiting or crossing near the start, then look at that corner from above
  for (let i = 0; i < 30 * 40; i++) {
    let p = null;
    WORLD.mgrid.each(CITY.start[0] - 150, CITY.start[1] - 150, CITY.start[0] + 150, CITY.start[1] + 150, it => { if (!p && it.st === ST.idle && it.mv && it.mv.k === 'loop' && it.mv.cross && it.mv.cross.st >= 1) p = it; });
    if (p) {
      const J = p.mv.cross.J;
      setCamera([p.x + 9, 8, p.z + 11], [p.x, 0, p.z], 0.8);
      shadowSetup([p.x, 0, p.z], 30); collectScene(); uploadGoo(); renderFrame({ goo: false });
      return true;
    }
    setCamera([CITY.start[0] + 30, 60, CITY.start[1] + 40], [CITY.start[0], 0, CITY.start[1]], 0.8);
    updateMovers(1 / 30, GOO);
  }
  return false;
});
if (sh) files.push(await shot(page, 'people-crossing')); else console.log('nobody at a corner to picture');

// panic by a café
const P = await page.evaluate(() => {
  let s = null, bd = 1e9;
  for (const it of WORLD.movers) if (it.st === ST.idle && it.mv.k === 'sit' && it.mv.seat && it.mv.seat.def.name === 'chair') { const d = Math.hypot(it.x - CITY.start[0], it.z - CITY.start[1]); if (d < bd) { bd = d; s = it; } }
  const r = 1.4; GOO.r = GOO.rv = r; GOO.cy = r; GOO.eatS = r * EAT_RATIO; GOO.x = s.x + 7; GOO.z = s.z;
  const near = [];
  WORLD.mgrid.each(s.x - 25, s.z - 25, s.x + 25, s.z + 25, it => { if (it.st === ST.idle && it.def.mover === 'walk') near.push({ it, k: it.mv.k }); });
  const scareR = GOO.r * 3.2 + 5;
  let ran = 0, gotUp = 0, fromOthers = 0, maxFar = 0;
  for (let i = 0; i < 60; i++) {
    setCamera([GOO.x + 10, 9, GOO.z + 12], [GOO.x, 0, GOO.z], 0.8);
    updateMovers(1 / 30, GOO);
  }
  for (const n of near) {
    const mv = n.it.mv;
    if (n.k === 'sit' && mv.k !== 'sit') gotUp++;
    if (mv.flee > 0 || (n.k === 'sit' && mv.k !== 'sit')) ran++;
  }
  setCamera([GOO.x + 10, 9, GOO.z + 12], [GOO.x - 3, 0, GOO.z], 0.8);
  shadowSetup([GOO.x, 0, GOO.z], 30); collectScene(); uploadGoo(); renderFrame({ goo: true });
  return { near: near.length, sitting: near.filter(n => n.k === 'sit').length, gotUp, ran, edible: GOO.eatS.toFixed(2), scareR: scareR.toFixed(1) };
});
console.log(`panic: a goo of ${1.4 * 2} m (eats up to ${P.edible} m) 7 m from a café: of ${P.near} people within 25 m (${P.sitting} sitting), ${P.gotUp} got up and ${P.ran} ran (the goo scares within ${P.scareR} m)`);
files.push(await shot(page, 'people-panic'));
// pigeons: a 2.6 m goo (big enough to startle them) rolling up to the biggest flock near the start
const B = await page.evaluate(() => {
  let best = null, bn = 0;
  for (const it of WORLD.movers) if (it.def.name === 'pigeon' && it.st === ST.idle && !it.mv.fl && Math.hypot(it.x - CITY.start[0], it.z - CITY.start[1]) < 80) {
    let n = 0; WORLD.mgrid.each(it.x - 6, it.z - 6, it.x + 6, it.z + 6, o => { if (o.def === it.def && (o.x - it.x) ** 2 + (o.z - it.z) ** 2 < 36) n++; }); if (n > bn) { bn = n; best = it; }
  }
  const fl = []; WORLD.mgrid.each(best.x - 6, best.z - 6, best.x + 6, best.z + 6, o => { if (o.def === best.def && (o.x - best.x) ** 2 + (o.z - best.z) ** 2 < 36) fl.push({ o, x: o.x, z: o.z }); });
  GOO.r = GOO.rv = 1.3; GOO.cy = 1.3; GOO.eatS = 0.05; GOO.x = best.x + 7; GOO.z = best.z;
  let maxY = 0, pic = false;
  for (let i = 0; i < 150; i++) {
    GOO.x -= 0.03; setCamera([GOO.x + 10, 9, GOO.z + 12], [GOO.x, 0, GOO.z], 0.8); updateMovers(1 / 30, GOO);
    for (const f of fl) maxY = Math.max(maxY, f.o.y);
    if (i === 30) {
      const fly = fl.filter(f => f.o.mv.fl && f.o.y > 0.5);
      if (fly.length) {
        let cx = 0, cy = 0, cz = 0; for (const f of fly) { cx += f.o.x / fly.length; cy += f.o.y / fly.length; cz += f.o.z / fly.length; }
        const F = fly[0].o.mv.fl, hx = F.x1 - F.x0, hz = F.z1 - F.z0, hl = Math.hypot(hx, hz) || 1;
        setCamera([cx + hz / hl * 4 + hx / hl * 2, cy + 0.6, cz - hx / hl * 4 + hz / hl * 2], [cx, cy, cz], 0.9);
        shadowSetup([cx, 0, cz], 30); collectScene(); uploadGoo(); renderFrame({ goo: true }); pic = true;
        break;
      }
    }
  }
  return { flock: fl.length, pic };
});
if (B.pic) files.push(await shot(page, 'people-pigeons'));
const B2 = await page.evaluate(() => {
  // (on until they have all landed)
  const fl = []; for (const it of WORLD.movers) if (it.def.name === 'pigeon' && it.mv.fl) fl.push({ o: it, x: it.mv.fl.x0, z: it.mv.fl.z0 });
  let maxY = 0;
  for (let i = 0; i < 150; i++) { updateMovers(1 / 30, GOO); for (const f of fl) maxY = Math.max(maxY, f.o.y); }
  const d = fl.map(f => Math.hypot(f.o.x - f.x, f.o.z - f.z)).sort((a, b) => a - b);
  return { up: fl.length, still: fl.filter(f => f.o.mv.fl).length, maxY: maxY.toFixed(1), d0: d.length ? d[0].toFixed(0) : '-', d1: d.length ? d[d.length - 1].toFixed(0) : '-' };
});
console.log(`pigeons: a flock of ${B.flock}; ${B2.up} took off together, up to ${B2.maxY} m high, and landed ${B2.d0}-${B2.d1} m away (${B2.still} still in the air)`);
const out = path.join(path.dirname(files[0]), 'people.png');
execFileSync('montage', [...files, '-tile', '2x4', '-geometry', '450x320+2+2', out]);
console.log(out);
console.log(errors.filter(e => !/GPU stall/.test(e)).slice(0, 10).join('\n') || 'no errors');
await browser.close();

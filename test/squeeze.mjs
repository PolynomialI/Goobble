// The squeeze: a goo wider than the gap between buildings it can't eat yet, pushed into it (07-game.js, collide and
// squeezeCheck). Each part runs with the squeeze and without it (squeezeCheck switched off), from the same start.
// 1. A corridor: everything round a spot cleared, two rows of a real flats building (a gap between them of 0.62 and
//    0.4 of the goo's width: the second too narrow, past SQ_MAX); the goo set down in the open south of it and pushed
//    north for 6 s. How far in it got, whether it came out the far end, its narrowest. Shots (`shots/SQ-*.png`).
// 2. The city: the goo, at widths of 20 to 44 m, set down at junctions in the flats and shops and pushed north along
//    the street for 6 s: how far it got on average, and how often it reached the next junction (84 m on).
// 3. The jungle: the goo, at widths of 8 to 36 m (the trees and kapoks still too big to eat), set down at ten spots in
//    the deep jungle and ruins and pushed north through the forest for 6 s: how far it got on average.
// 4. The farm: the same widths, set down at the south edge of ten woods, orchards and hill fields and pushed north for
//    6 s (through the trees, round the hill, over the tree line on the next boundary): how far on average.
// usage: node test/squeeze.mjs [seed]
import { open, step, shot } from './harness.mjs';
const seed = +process.argv[2] || 103;
const { browser, page, errors } = await open({ w: 1100, h: 720 });
await page.evaluate(seed => {
  SFX.on = false;
  window.__sq = squeezeCheck;
  readInput = function () { G.input = { x: 0, z: -1 }; };   // (the stick held north)
  window.__setup = map => { if (map) { G.save.stars = 99; G.save.map = map; } else G.save.map = 'city'; Math.random = mulberry32(seed); goHome(); Math.random = mulberry32(seed * 7 + 1); startRound(); G.round.T = 1e4; G.cam.intro = 0; };
  window.__squeeze = on => { squeezeCheck = on ? __sq : function () { GOO.sqT = 0; GOO.sq = 0; }; };
  window.__setGoo = (x, z, r) => { gooReset(x, z, r); GOO.rv = r; G.stuck = []; G.fly = []; G.tug = []; G.cam.x = x; G.cam.z = z; G.cam.dist = camDistFor(r); };
}, seed);

// ---------- 1. the corridor ----------
console.log('1. corridor (a row of the same flats each side, the goo pushed north into it for 6 s)');
for (const [rel, name] of [[0.62, 'fits'], [0.4, 'narrow']]) for (const on of [true, false]) {
  await page.evaluate(() => __setup());
  const info = await page.evaluate(([rel, on]) => {
    __squeeze(on);
    // a flats building to copy: the tallest building under 30 m
    let T = null;
    for (const g of WORLD.grids) for (const c of g.cells) for (const it of c) if (it.bld && it.st === ST.idle && it.h < 30 && (!T || it.h > T.h)) T = it;
    // cleared ground: a spot on the island away from downtown
    const X = CITY.start[0] + 300, Z = CITY.start[1] - 150, B = 260;
    for (const g of WORLD.grids) g.eachCell(X - B, Z - B, X + B, Z + B, k => { for (const it of g.cells[k].slice()) if (Math.abs(it.x - X) < B && Math.abs(it.z - Z) < B) { g.remove(it); it.st = ST.gone; } });
    for (const it of WORLD.movers) if (Math.abs(it.x - X) < B && Math.abs(it.z - Z) < B) { it.st = ST.gone; WORLD.mgrid.remove(it); }
    // the goo just too small to eat it; the gap a share of its width
    const r = T.s / EAT_RATIO * 0.9, gap = 2 * r * rel;
    const sw = Math.abs(Math.sin(T.yaw)) > 0.7, w = 2 * (sw ? T.hz : T.hx), d = 2 * (sw ? T.hx : T.hz);
    const n = 4, L = n * 2 * T.hz;
    for (const side of [-1, 1]) for (let k = 0; k < n; k++) building(X + side * (gap / 2 + T.hx), Z - L / 2 + T.hz + k * 2 * T.hz, T.yaw, T.parts, w, d, T.h);
    __setGoo(X, Z + L / 2 + r * 1.6, r);
    G.input = { x: 0, z: -1 };
    return { X, Z, L, r, gap, s: T.s, h: T.h };
  }, [rel, on]);
  let minF = 1, out = -1;
  for (let f = 0; f < 360; f++) {
    await step(page, 1, 1 / 60, f % 60 === 59 || f === 359);
    const g = await page.evaluate(() => ({ z: GOO.z, sq: GOO.sq }));
    minF = Math.min(minF, 1 - g.sq);
    if (out < 0 && g.z < info.Z - info.L / 2 - info.r) out = (f + 1) / 60;
    if (on && (f === 75 || f === 150)) await shot(page, `SQ-${name}-${f}`);
  }
  const z = await page.evaluate(() => GOO.z);
  const inside = (info.Z + info.L / 2) - (z - info.r * 0.94);   // (its front: north is -z)
  console.log(`  gap ${info.gap.toFixed(1)} m for a goo ${(info.r * 2).toFixed(1)} m wide (flats ${info.h.toFixed(0)} m tall, eaten from ${(info.s / 1.25 * 2).toFixed(1)} m), squeeze ${on ? 'on ' : 'off'}: front ${inside.toFixed(1)} m past the mouth (corridor ${info.L.toFixed(0)} m), ${out > 0 ? 'out the far end at ' + out.toFixed(1) + ' s' : 'not through'}, narrowest ${(minF * 100).toFixed(0)}% of its width`);
}

// ---------- 2. the city ----------
console.log('2. city (pushed north along a street from a junction in the flats or shops, 6 s)');
const sites = await page.evaluate(() => {
  __setup();
  const { P, ROAD, X0, Z0, NX } = CITY, at = (i, j) => CITY.blocks[i + j * NX], built = b => b && ((b.type === BT.house && b.apt) || b.type === BT.shop);
  const out = [];
  for (let j = 1; j < CITY.NZ - 1; j++) for (let i = 1; i < NX; i++) if (built(at(i - 1, j)) && built(at(i, j)) && built(at(i - 1, j + 1)) && built(at(i, j + 1))) out.push([X0 + i * P + ROAD / 2, Z0 + (j + 1) * P + ROAD / 2]);
  return out.filter((_, k) => k % Math.max(1, Math.floor(out.length / 10)) === 0).slice(0, 10);
});
for (const W of [20, 28, 36, 44]) {
  const res = {};
  for (const on of [true, false]) {
    let sum = 0, reach = 0;
    for (const [x, z] of sites) {
      await page.evaluate(() => __setup());
      sum += await page.evaluate(([x, z, r, on]) => {
        __squeeze(on); __setGoo(x, z, r);
        for (let t = 0; t < 6; t += 1 / 60) { G.input = { x: 0, z: -1 }; updateGame(1 / 60); }
        return z - GOO.z;
      }, [x, z, W / 2, on]).then(d => { if (d > 84) reach++; return d; });
    }
    res[on] = { avg: sum / sites.length, reach };
  }
  console.log(`  ${W} m wide, ${sites.length} streets: squeeze on ${res.true.avg.toFixed(0)} m on average, reached the next junction ${res.true.reach}; off ${res.false.avg.toFixed(0)} m, reached ${res.false.reach}`);
}

// ---------- 3. the jungle ----------
console.log('3. jungle (pushed north through the forest from a spot in the deep jungle or ruins, 6 s)');
const jsites = await page.evaluate(() => {
  __setup('jungle');
  const out = [];
  for (const b of CITY.blocks) if (b && (b.type === JZ.deep || b.type === JZ.ruins)) {
    const x = b.cx, z = b.cz;
    if (jAt(x, z, 1) < 0.1 && jAt(x, z, 3) < 0.2 && jAt(x, z, 0) < 0.2 && !JUNGLE.lms.some(l => Math.hypot(l.x - x, l.z - z) < l.r + 60)) out.push([x, z]);
  }
  return out.filter((_, k) => k % Math.max(1, Math.floor(out.length / 10)) === 0).slice(0, 10);
});
for (const W of [8, 14, 22, 36]) {
  const res = {};
  for (const on of [true, false]) {
    let sum = 0;
    for (const [x, z] of jsites) {
      await page.evaluate(() => __setup('jungle'));
      sum += await page.evaluate(([x, z, r, on]) => {
        __squeeze(on); __setGoo(x, z, r);
        for (let t = 0; t < 6; t += 1 / 60) { G.input = { x: 0, z: -1 }; updateGame(1 / 60); }
        return z - GOO.z;
      }, [x, z, W / 2, on]);
    }
    res[on] = sum / jsites.length;
  }
  console.log(`  ${W} m wide, ${jsites.length} spots: squeeze on ${res.true.toFixed(0)} m on average; off ${res.false.toFixed(0)} m`);
}

// ---------- 4. the farm ----------
console.log('4. farm (pushed north from the south edge of a wood, an orchard or a hill field, over the tree line, 6 s)');
const fsites = await page.evaluate(() => {
  __setup('farm');
  const out = FARM.fields.filter(f => ['wood', 'orchard', 'hill'].includes(f.kind) && f.z1 - f.z0 > 50).map(f => [(f.x0 + f.x1) / 2, f.z1 - 4]);
  return out.filter((_, k) => k % Math.max(1, Math.floor(out.length / 10)) === 0).slice(0, 10);
});
for (const W of [8, 14, 22, 36]) {
  const res = {};
  for (const on of [true, false]) {
    let sum = 0;
    for (const [x, z] of fsites) {
      await page.evaluate(() => __setup('farm'));
      sum += await page.evaluate(([x, z, r, on]) => {
        __squeeze(on); __setGoo(x, z, r);
        for (let t = 0; t < 6; t += 1 / 60) { G.input = { x: 0, z: -1 }; updateGame(1 / 60); }
        return z - GOO.z;
      }, [x, z, W / 2, on]);
    }
    res[on] = sum / fsites.length;
  }
  console.log(`  ${W} m wide, ${fsites.length} spots: squeeze on ${res.true.toFixed(0)} m on average; off ${res.false.toFixed(0)} m`);
}
console.log(errors.filter(e => !/GPU stall/.test(e)).slice(0, 5).join('\n') || 'no errors');
await browser.close();

// Traffic at a junction: a minute of driving near a busy four-way junction close to the start, watched from above.
// Counts how many went through, how much of the time they stood, turns, lane changes, U-turns, stops at red, cars running a red (front past the line on red, not amber),
// and cars overlapping; four pictures across the minute and one light close up at two moments (`shots/traffic.png`).
// usage: node test/traffic.mjs [secs]
import { open, shot } from './harness.mjs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
const secs = +process.argv[2] || 60;
const { browser, page, errors } = await open({ w: 900, h: 640 });
await page.evaluate(() => {
  G.state = 'pause'; document.getElementById('ui').style.display = 'none';
  // a four-way junction near the start
  let J = null, bd = 1e9;
  for (const j of CITY.juncs) { const d = Math.hypot(j.x - CITY.start[0], j.z - CITY.start[1]); if (j.arm[0][0] && j.arm[0][1] && j.arm[1][0] && j.arm[1][1] && d < bd) { bd = d; J = j; } }
  window.__J = J;
  GOO.x = J.x; GOO.z = J.z; GOO.r = GOO.rv = 0.3; GOO.cy = 0.3; GOO.eatS = 0.01;
  window.__cam = () => { setCamera([J.x + 26, 48, J.z + 34], [J.x, 0, J.z], 0.8); };
  const C = window.__C = { turns: { l: 0, r: 0 }, lane: 0, uturn: 0, redStops: 0, redRun: 0, overlap: 0, cars: 0, through: new Set(), slow: 0, samples: 0 };
  const sa = startArc; startArc = function (it, mv, J2, e) { if (J2 === J) C.turns[mv.plan]++; return sa(it, mv, J2, e); };
  window.__prev = new Map();
});
const files = [];
const marks = [secs * 0.1, secs * 0.35, secs * 0.6, secs * 0.9].map(Math.round);
let t = 0;
for (const m of marks) {
  await page.evaluate(([n]) => {
    const J = __J, C = __C, P = __prev;
    for (let i = 0; i < n; i++) {
      __cam(); updateMovers(1 / 30, GOO);
      // what the cars near it are doing
      const near = [];
      WORLD.mgrid.each(J.x - 70, J.z - 70, J.x + 70, J.z + 70, it => { if (it.st === ST.idle && it.mv && it.mv.k === 'drive') near.push(it); });
      for (const it of near) {
        const mv = it.mv, p = P.get(it);
        if (Math.abs(it.x - J.x) < JBOX && Math.abs(it.z - J.z) < JBOX) C.through.add(it.id);
        C.samples++; if (mv.sp < 0.3) C.slow++;
        if (p) {
          if (mv.li !== p.li && !mv.arc && !p.arc && mv.R === p.R) C.lane++;
          if (mv.turn >= 0 && p.turn < 0) C.uturn++;
          // at this junction, on its road, coming in
          if (!mv.arc && mv.R === J.r[mv.ax] && mv.turn < 0) {
            const uJ = mv.ax === 0 ? J.x : J.z, line = (uJ - mv.dir * (JBOX + 4.6) - mv.u) * mv.dir - mv.half, pl = p.line;
            const sg = sigState(J, mv.ax);
            if (pl !== undefined && pl > -0.3 && line <= -0.3 && sg === 2 && p.sg === 2) C.redRun++;
            if (mv.sp < 0.3 && p.sp >= 0.3 && sg === 2 && line > -0.5 && line < 3) C.redStops++;
            P.set(it, { li: mv.li, arc: mv.arc, R: mv.R, turn: mv.turn, sp: mv.sp, line, sg });
            continue;
          }
        }
        P.set(it, { li: mv.li, arc: mv.arc, R: mv.R, turn: mv.turn, sp: mv.sp });
      }
      // overlapping: two cars' middles closer than their widths
      for (let a = 0; a < near.length; a++) for (let b = a + 1; b < near.length; b++) {
        const A = near[a], B = near[b], d = Math.hypot(A.x - B.x, A.z - B.z);
        if (d < Math.min(A.def.col.hx, B.def.col.hx) * 1.6) C.overlap++;
      }
      C.cars = Math.max(C.cars, near.length);
    }
    __cam(); const D = Math.hypot(26, 48, 34); shadowSetup([J.x, 0, J.z], D * 1.2 + 20);
    collectScene(); uploadGoo(); renderFrame({ goo: false });
  }, [Math.round((m - t) * 30)]);
  t = m;
  files.push(await shot(page, `traffic-${m}s`));
}
// one of its lights up close, now and half a cycle on (red and green should swap)
for (const k of [0, 1]) {
  await page.evaluate(([k]) => {
    const J = __J; if (k) for (let i = 0; i < 14 * 30; i++) updateMovers(1 / 30, GOO);
    let L = null; WORLD.grids[1].each(J.x - 9, J.z - 9, J.x + 9, J.z + 9, it => { if (it.def.name === 'trafficlight') L = it; });
    const f = [Math.sin(L.yaw), Math.cos(L.yaw)];
    setCamera([L.x + f[0] * 3.2 + f[1] * 1.2, 3.9, L.z + f[1] * 3.2 - f[0] * 1.2], [L.x, 3.4, L.z], 0.7);
    shadowSetup([L.x, 0, L.z], 30); collectScene(); uploadGoo(); renderFrame({ goo: false });
  }, [k]);
  files.push(await shot(page, `traffic-light-${k}`));
}
const C = await page.evaluate(() => Object.assign({}, __C, { through: __C.through.size }));
console.log(`in ${secs} s near the junction (up to ${C.cars} vehicles, ${Math.round(100 * C.slow / C.samples)}% of the time standing): ${C.through} went through it; turns left ${C.turns.l}, right ${C.turns.r}; lane changes ${C.lane}; U-turns ${C.uturn}; stops at red ${C.redStops}; ran a red ${C.redRun}; overlapping (car-frames) ${C.overlap}`);
const out = path.join(path.dirname(files[0]), 'traffic.png');
execFileSync('montage', [...files, '-tile', '2x3', '-geometry', '450x320+2+2', out]);
console.log(out);
console.log(errors.filter(e => !/GPU stall/.test(e)).slice(0, 10).join('\n') || 'no errors');
await browser.close();

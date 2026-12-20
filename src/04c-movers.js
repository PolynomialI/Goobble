// ============================================================
// Things that move: people, animals, cars, bikes, buses
// ============================================================
// People walk round their block's sidewalk or wander a park; animals scurry about where they were put; cars,
// buses and bikes drive their road's lane end to end, U-turning at each end. Everything runs from the goo once
// the goo is big enough to eat it.
// People: walking round a block ('loop', crossing at the corners now and then), wandering near a spot, sitting
// (o.sit: on a seat or the ground, getting up and running once scared), standing and waiting (o.still: a queue, a bus
// stop; running once scared), or walking beside someone (o.follow, a friend or a dog on its lead).
function newMover(kind, it, rng, o) {
  if (o.follow) return { k: 'follow', L: o.follow, ox: o.ox, oz: o.oz, sp: kind === 'walk' ? 1.3 : it.def.s * 2.6, flee: 0, pet: kind !== 'walk' };
  if (kind === 'walk') {
    if (o.sit) { it.y = o.sit.y0; it.anim[0] = o.sit.pose; it.anim[1] = 6; it.anim[2] = 1; return { k: 'sit', seat: o.sit.seat || null, y0: o.sit.y0, sx: it.x, sz: it.z, up: 0, flee: 0 }; }
    if (o.loop) { const mv = { k: 'loop', r: o.loop, u: o.u || 0, dir: rng.chance(0.5) ? 1 : -1, sp: rng.r(1.1, 1.6), flee: 0, wait: 0, seg: 0, cross: null }; loopPos(it, mv); return mv; }
    return { k: 'wander', hx: it.x, hz: it.z, R: o.wander || (o.still ? 10 : 15), tx: it.x, tz: it.z, sp: rng.r(1.0, 1.5), flee: 0, wait: o.still ? 1e9 : rng.r(0, 3) };
  }
  // (a farm vehicle round a field or a lane: a loop like a walker's, without the crossings)
  if (kind === 'scurry' && o.loop) { const mv = { k: 'loop', r: o.loop, u: o.u || 0, dir: o.dir || (rng.chance(0.5) ? 1 : -1), sp: o.sp || rng.r(2.5, 4), flee: 0, wait: 0, seg: 0, cross: null, veh: true, pet: true }; loopPos(it, mv); return mv; }
  if (kind === 'scurry') return { k: 'wander', hx: it.x, hz: it.z, R: o.home || 3, tx: it.x, tz: it.z, sp: o.sp || it.def.s * rng.r(2.2, 3.2), flee: 0, wait: rng.r(0, 4), pet: true };
  return { k: 'idle' };
}
// a point on a rectangle's outline, u from 0 to 1 round it
function loopPos(it, mv) {
  const [x0, z0, x1, z1] = mv.r, w = x1 - x0, h = z1 - z0, per = 2 * (w + h);
  let d = ((mv.u % 1) + 1) % 1 * per;
  let x, z, yaw;
  let seg = 0;
  if (d < w) { x = x0 + d; z = z0; yaw = Math.PI / 2; }
  else if ((d -= w) < h) { x = x1; z = z0 + d; yaw = 0; seg = 1; }
  else if ((d -= h) < w) { x = x1 - d; z = z1; yaw = -Math.PI / 2; seg = 2; }
  else { d -= w; x = x0; z = z1 - d; yaw = Math.PI; seg = 3; }
  it.x = x; it.z = z; mv.seg = seg;
  if (mv.dir < 0) yaw += Math.PI;
  mv.yawT = yaw;
}

// ---------- crossing the road at a corner ----------
// The path round a block passes a corner 7.75 m from the junction's middle both ways: right beside the zebra. Now and
// then a walker carries straight on across the road to the next block's path (CITY.walks keeps each path by its
// corners), waiting at the curb for the walk light: the first few seconds of red for that road, so they are across
// before it goes green. While anyone is on a zebra, turning cars wait for it (J.walk, one per arm).
const _ck = (x, z) => Math.round(x) * 100003 + Math.round(z);
function juncAt(x, z) { const { X0, Z0, P, ROAD } = CITY; return CITY.jgrid.get(Math.round((x - X0 - ROAD / 2) / P) * 1000 + Math.round((z - Z0 - ROAD / 2) / P)) || null; }
const WALK_DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
function cornerCross(it, mv, s0) {
  const [x0, z0, x1, z1] = mv.r, C = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  // (the corner just passed, and the way it was going)
  const c = mv.dir > 0 ? C[(s0 + 1) % 4] : C[s0], h = mv.dir > 0 ? WALK_DIR[s0] : [-WALK_DIR[s0][0], -WALK_DIR[s0][1]];
  const W = CITY.ROAD + CITY.SIDE, ex = c[0] + h[0] * W, ez = c[1] + h[1] * W, r2 = CITY.walks.get(_ck(ex, ez));
  const J = r2 && juncAt(c[0] + h[0] * W / 2, c[1] + h[1] * W / 2);
  if (!J) return;
  const ax = h[0] !== 0 ? 1 : 0, side = ax === 1 ? c[1] > J.z : c[0] > J.x;   // (going along x crosses the road along z)
  if (!J.arm[ax][side ? 1 : 0] || Math.abs(Math.abs(c[0] - J.x) - W / 2) > 1 || Math.abs(Math.abs(c[1] - J.z) - W / 2) > 1) return;
  // (where it stands to wait: a little back from the curb, spread along it)
  const j = rand(-0.6, 0.6), wx = c[0] - h[0] * 0.3 + h[1] * j, wz = c[1] - h[1] * 0.3 + h[0] * j;
  const C2 = [[r2[0], r2[1]], [r2[2], r2[1]], [r2[2], r2[3]], [r2[0], r2[3]]], w2 = r2[2] - r2[0], h2 = r2[3] - r2[1];
  let k2 = 0; for (let k = 1; k < 4; k++) if (Math.abs(C2[k][0] - ex) + Math.abs(C2[k][1] - ez) < Math.abs(C2[k2][0] - ex) + Math.abs(C2[k2][1] - ez)) k2 = k;
  mv.cross = { J, ax, idx: ax * 2 + (side ? 1 : 0), wx, wz, ex, ez, yaw: Math.atan2(h[0], h[1]), st: 0, p: 0, r2, u2: [0, w2, w2 + h2, 2 * w2 + h2][k2] / (2 * (w2 + h2)) };
}
// to the curb, wait for the walk light, across
function crossStep(it, mv, dt) {
  const X = mv.cross, J = X.J;
  if (X.st === 0) {
    const ex = X.wx - it.x, ez = X.wz - it.z, el = Math.hypot(ex, ez);
    if (el < 0.05) X.st = 1;
    else { const st = Math.min(el, mv.sp * dt); it.x += ex / el * st; it.z += ez / el * st; it.yaw = angleTo(it.yaw, Math.atan2(ex, ez), 8 * dt); return mv.sp; }
  }
  if (X.st === 1) {
    it.yaw = angleTo(it.yaw, X.yaw, 6 * dt);
    const t = (WORLD.simT + J.off + (X.ax ? SIG.C / 2 : 0)) % SIG.C - SIG.G - SIG.A;   // (time into this road's red)
    if (t > 0.5 && t < 5.5) { X.st = 2; X.len = Math.hypot(X.ex - X.wx, X.ez - X.wz); }
    return 0;
  }
  const sp = 1.7;
  X.p = Math.min(1, X.p + sp * dt / X.len);
  it.x = X.wx + (X.ex - X.wx) * X.p; it.z = X.wz + (X.ez - X.wz) * X.p;
  it.yaw = angleTo(it.yaw, X.yaw, 8 * dt);
  J.walk[X.idx] = WORLD.simT;
  if (X.p >= 1) { mv.r = X.r2; mv.u = X.u2; mv.cross = null; loopPos(it, mv); }
  return sp;
}
// someone on the zebra across this arm (0/1 the road along x, its -x/+x arm; 2/3 the road along z)
const zebraBusy = (J, i) => WORLD.simT - J.walk[i] < 0.5;

// ---------- panic spreads ----------
// Someone who starts running sets off the people round them, and they the ones round them (two steps out)
function spreadPanic(it, g) {
  WORLD.mgrid.each(it.x - 7, it.z - 7, it.x + 7, it.z + 7, o => {
    if (o === it || o.st !== ST.idle || !o.mv || o.def.mover !== 'walk' || o.mv.flee > 0) return;
    if ((o.x - it.x) ** 2 + (o.z - it.z) ** 2 > 49) return;
    o.mv.flee = 2; if (g < 2) o.mv.fsp = g + 1;
  });
}

// ---------- pigeons take off as a flock ----------
// A goo 2.4 m across or more coming close startles a pigeon, and with it the flock round it (a smaller goo, still
// catching pigeons for food, only sends them scuttling off on foot): one by one, within half a
// second or so, they fly off together, away from the goo, 12-25 m, high enough to clear the buildings on the way, and glide
// down to land there in the same shape they left in.
function flockUp(it, ball) {
  let a = Math.atan2(it.x - ball.x, it.z - ball.z), lx = 0, lz = 0, top = 0;
  for (let k = 0; k < 6; k++, a += 1.1) {
    const R = rand(12, 25), aa = a + rand(-0.5, 0.5);
    lx = it.x + Math.sin(aa) * R; lz = it.z + Math.cos(aa) * R; top = 0;
    if (islandD(lx, lz) > 0.98) continue;
    let inside = false;
    WORLD.grids[2].each(Math.min(it.x, lx) - 80, Math.min(it.z, lz) - 80, Math.max(it.x, lx) + 80, Math.max(it.z, lz) + 80, b => {
      if (!(b.bld || b.def.heavy) || b.st !== ST.idle) return;
      for (let q = 0; q <= 6; q++) { const x = it.x + (lx - it.x) * q / 6, z = it.z + (lz - it.z) * q / 6; if (Math.abs(x - b.x) < b.hx + 1 && Math.abs(z - b.z) < b.hz + 1) { top = Math.max(top, b.h); if (q === 6) inside = true; } }
    });
    if (!inside) break;
  }
  // (the startle spreads bird to bird: each one going sets off those within 3.5 m of it, up to 12 m from the first)
  const q = [it];
  for (let i = 0; i < q.length && q.length < 40; i++) {
    const b = q[i];
    WORLD.mgrid.each(b.x - 3.5, b.z - 3.5, b.x + 3.5, b.z + 3.5, o => {
      if (o.def !== it.def || o.st !== ST.idle || o.mv.fl || (o.x - b.x) ** 2 + (o.z - b.z) ** 2 > 12.25 || (o.x - it.x) ** 2 + (o.z - it.z) ** 2 > 144) return;
      o.mv.fl = { t: -rand(0.05, 0.3) - i * 0.04, T: 0, x0: o.x, z0: o.z, x1: lx + (o.x - it.x) * 0.8 + rand(-0.6, 0.6), z1: lz + (o.z - it.z) * 0.8 + rand(-0.6, 0.6), h: Math.max(rand(3, 5.5), top + 2) };
      q.push(o);
    });
  }
  const n = q.length;
  if (!it.mv.fl) it.mv.fl = { t: -0.05, T: 0, x0: it.x, z0: it.z, x1: lx, z1: lz, h: Math.max(rand(3, 5.5), top + 2) };
  if (Math.hypot(it.x - ball.x, it.z - ball.z) < 40) SFX.play('flap', Math.min(2, 0.6 + n * 0.15));
}
function flyStep(it, mv, dt) {
  const F = mv.fl;
  F.t += dt;
  if (F.t < 0) return 0;   // (startled, about to go)
  if (!F.T) { F.T = Math.max(1.6, Math.hypot(F.x1 - F.x0, F.z1 - F.z0) / 6.5); it.anim[1] = 8; it.anim[2] = 1; }
  const p = Math.min(1, F.t / F.T), e = p * p * (3 - 2 * p);
  it.x = F.x0 + (F.x1 - F.x0) * e; it.z = F.z0 + (F.z1 - F.z0) * e;
  it.y = F.h * Math.sin(Math.PI * Math.pow(p, 0.65));   // (up fast, a long glide down)
  it.yaw = angleTo(it.yaw, Math.atan2(F.x1 - F.x0, F.z1 - F.z0), 10 * dt);
  it.anim[2] = p < 0.6 ? 1 : 0.3;
  if (p >= 1) { it.y = 0; mv.fl = null; mv.hx = mv.tx = it.x; mv.hz = mv.tz = it.z; mv.wait = rand(1, 3); mv.flee = 0; it.anim[1] = 7; it.anim[2] = 0; }
  return 0;
}

// ---------- roads, junctions, lanes and lights ----------
// From a road's centre line: two lanes each way (right-hand traffic), then the cyclists, then the parking bays at the
// curb. A junction is where a road along x meets one along z: a square 12 m across with a zebra just outside each
// side, and a traffic light at the near-right corner of each way in. Each road's light: green, amber, then red while
// the other road goes (1.5 s of red both ways between); the cycle is offset junction by junction. The lamps change in
// the prop shader from the same clock (WORLD.simT), so the lights cost nothing to run.
const LANES = [1.2, 3.0], BIKE_LANE = 3.85, PARK_OFF = 5.05, BAY = 6.2, JBOX = 6;
const SIG = { G: 10, A: 2.5, C: 28 };
// a road's light at a junction: 0 green, 1 amber, 2 red (the shader's kind 5 works it out the same way)
function sigState(J, ax) { const t = (WORLD.simT + J.off + (ax ? SIG.C / 2 : 0)) % SIG.C; return t < SIG.G ? 0 : t < SIG.G + SIG.A ? 1 : 2; }
function roadSegments(ax, c) {
  // the stretch of a road line inside the island, minus the merged blocks it would cross
  const { X0, Z0, P, NX, NZ, ROAD } = CITY, lo = ax === 0 ? X0 - 60 : Z0 - 60, hi = ax === 0 ? X0 + NX * P + 60 : Z0 + NZ * P + 60;
  let a = null, segs = [];
  for (let u = lo; u <= hi; u += 4) {
    const x = ax === 0 ? u : c, z = ax === 0 ? c : u;
    let ok = islandD(x, z) < 0.955;
    for (const r of CITY.noRoad) if (x > r.x0 - ROAD && x < r.x1 && z > r.z0 - ROAD && z < r.z1) { if (ax === 0 ? (z > r.z0 && z < r.z1 - 0) : (x > r.x0 && x < r.x1)) ok = false; }
    if (ok && a === null) a = u;
    if (!ok && a !== null) { if (u - a > 50) segs.push([a + 6, u - 10]); a = null; }
  }
  if (a !== null && hi - a > 50) segs.push([a + 6, hi - 10]);
  return segs;
}
function genTraffic(rng) {
  const { X0, Z0, P, NX, NZ, ROAD } = CITY;
  CITY.roads = []; CITY.juncs = [];
  for (let ax = 0; ax < 2; ax++) {
    const n = ax === 0 ? NZ : NX;
    for (let k = 0; k <= n; k++) { const c = (ax === 0 ? Z0 : X0) + k * P + ROAD / 2; for (const [a, b] of roadSegments(ax, c)) CITY.roads.push({ id: CITY.roads.length, ax, c, a, b, k, js: [] }); }
  }
  // junctions: a road along x crossing one along z, both there at the crossing; which ways out each has
  for (const r0 of CITY.roads) if (r0.ax === 0) for (const r1 of CITY.roads) {
    if (r1.ax !== 1 || r1.c < r0.a - 8 || r1.c > r0.b + 8 || r0.c < r1.a - 8 || r0.c > r1.b + 8) continue;
    const J = { id: CITY.juncs.length, x: r1.c, z: r0.c, r: [r0, r1], off: hash2(Math.round(r1.c), Math.round(r0.c)) * SIG.C,
      arm: [[r0.a < r1.c - 15, r0.b > r1.c + 15], [r1.a < r0.c - 15, r1.b > r0.c + 15]], walk: [-9, -9, -9, -9], occ: [-9, -9] };
    CITY.juncs.push(J); r0.js.push({ u: J.x, J }); r1.js.push({ u: J.z, J });
  }
  for (const r of CITY.roads) r.js.sort((p, q) => p.u - q.u);
  CITY.jgrid = new Map(); for (const J of CITY.juncs) CITY.jgrid.set(Math.round((J.x - X0 - ROAD / 2) / P) * 1000 + Math.round((J.z - Z0 - ROAD / 2) / P), J);
  // the lights: each way in, at the near-right corner, facing the traffic coming
  for (const J of CITY.juncs) for (let ax = 0; ax < 2; ax++) for (const dir of [1, -1]) {
    if (!J.arm[ax][dir > 0 ? 0 : 1]) continue;
    const hx = ax === 0 ? dir : 0, hz = ax === 0 ? 0 : dir, k = JBOX + 0.9;
    const it = scatter('trafficlight', J.x - hx * k - hz * k, J.z - hz * k + hx * k, rng, { yaw: Math.atan2(-hx, -hz) });
    it.anim[0] = J.off; it.anim[1] = 5; it.anim[2] = ax; bakeRec(it);
  }
  // each way of each road has three lanes (the two for cars, the cyclists'): who is in them, for keeping distance
  CITY.lanes = Array.from({ length: CITY.roads.length * 6 }, () => []);
  for (const R of CITY.roads) {
    const L = R.b - R.a;
    for (const dir of [1, -1]) for (let li = 0; li < 2; li++) {
      const cars = Math.floor(L / rng.r(70, 110));
      for (let q = 0; q < cars; q++) vehicle(PROPS[rng.chance(0.12) ? 'van' : rng.chance(0.14) ? 'taxi' : 'car'], R, dir, li, rng.r(R.a, R.b), li === 0 ? 11 : 8.5, rng);
    }
    // buses and lorries on every third road, cyclists by the curb
    if (R.k % 3 === 1) for (let q = 0; q < Math.floor(L / 480); q++) vehicle(PROPS[rng.chance(0.3) ? 'truck' : 'bus'], R, rng.chance(0.5) ? 1 : -1, 1, rng.r(R.a, R.b), 7.5, rng);
    for (let q = 0; q < Math.floor(L / 260); q++) vehicle(PROPS.cyclist, R, rng.chance(0.5) ? 1 : -1, 2, rng.r(R.a, R.b), 4.5, rng);
  }
}
function vehicle(def, R, dir, li, u, sp, rng) {
  for (const j of R.js) { const z = JBOX + 4.6 + def.col.hz + 2; if (Math.abs(u - j.u) < z) u = j.u - dir * (z + 3); }   // (not in a junction, nor past its stop line)
  for (const o of CITY.lanes[R.id * 6 + (dir > 0 ? 0 : 3) + li]) if (Math.abs(o.mv.u - u) < def.col.hz + o.mv.half + 3) return null;   // (nor on another)
  const it = mkItem(def, 0, 0, 0, 1, { seed: rng.i(0, 1e6) }), off = li === 2 ? BIKE_LANE : LANES[li];
  const mv = { k: 'drive', R, ax: R.ax, c: R.c, a: R.a, b: R.b, dir, li, off, offT: off, u, sp, base: sp, turn: -1, uEnd: 0, arc: null, plan: null, pj: null, lk: -1, lkOld: -1, flee: 0,
    half: def.col.hz, turns: def.name !== 'bus' && def.name !== 'truck' && def.name !== 'cyclist' };
  drivePos(it, mv, 0);
  addMover(it, mv); laneAdd(it);
  return it;
}
const laneKey = mv => mv.R.id * 6 + (mv.dir > 0 ? 0 : 3) + mv.li;
function laneAdd(it) { const k = laneKey(it.mv); it.mv.lk = k; it.mv.ldT = 0; CITY.lanes[k].push(it); }
function laneRemove(it, k) { const L = CITY.lanes[k], i = L.indexOf(it); if (i >= 0) { L[i] = L[L.length - 1]; L.pop(); } }
function laneDel(it) { const mv = it.mv; laneRemove(it, mv.lk); mv.lk = -1; if (mv.lkOld >= 0) { laneRemove(it, mv.lkOld); mv.lkOld = -1; } }
// (one changing lane is in both until it is across: the cars behind it in the old one still see it)
function laneSwap(it, li) { const mv = it.mv; mv.lkOld = mv.lk; mv.li = li; mv.offT = LANES[li]; laneAdd(it); }
// where a thing in lane k is along its road: its own u, or for one turning out of the lane, where it would be
// had it gone straight on (the cars behind follow it round, slowing as it turns)
function laneU(om, k) { return om.lk === k || om.lkOld === k ? om.u : om.arc && om.arc.lk0 === k ? om.arc.u0 + om.arc.dir0 * om.arc.p * om.arc.len : null; }
// the nearest thing ahead in lane k: the gap between bumpers and how fast it goes. The lane is looked through every
// 0.4 s (or after a lane change); in between, only the one found is checked (slot: 0 its own lane, 1 the cyclists')
const _lead = { g: 1e9, sp: 0 };
function leaderGap(it, mv, k, slot = 0) {
  const C = mv.ld || (mv.ld = [null, null, -1, -1]);
  if (mv.ldT > 0 && C[2 + slot] === k) {
    const o = C[slot];
    if (!o) { _lead.g = 1e9; _lead.sp = 0; return _lead; }
    const om = o.mv, ou = o.st === ST.idle && om && om.k === 'drive' && _mvFrame - (o.simF || -99) <= 9 ? laneU(om, k) : null;
    if (ou !== null) { const du = (ou - mv.u) * mv.dir; if (du > 0) { _lead.g = du - mv.half - om.half; _lead.sp = om.sp; return _lead; } }
  }
  const L = CITY.lanes[k];
  let bo = null;
  let best = 1e9, bsp = 0;
  for (let i = L.length - 1; i >= 0; i--) {
    const o = L[i];
    if (o === it) continue;
    const om = o.mv, ou = o.st === ST.idle && om && om.k === 'drive' ? laneU(om, k) : null;
    if (ou === null) { L[i] = L[L.length - 1]; L.pop(); continue; }   // gone (eaten, knocked over, moved on): tidy
    if (_mvFrame - (o.simF || -99) > 9) continue;   // (one standing still out of the sim isn't in the way)
    const du = (ou - mv.u) * mv.dir;
    if (du <= 0) continue;
    const g = du - mv.half - om.half;
    if (g < best) { best = g; bsp = om.sp; bo = o; }
  }
  C[slot] = bo; C[2 + slot] = k;
  _lead.g = best; _lead.sp = bsp;
  return _lead;
}
// room in lane k beside a car to pull into it
function laneFree(it, mv, k) {
  for (const o of CITY.lanes[k]) {
    if (o === it || o.st !== ST.idle || !o.mv || o.mv.k !== 'drive' || _mvFrame - (o.simF || -99) > 9) continue;
    const ou = laneU(o.mv, k);
    if (ou === null) continue;
    const du = (ou - mv.u) * mv.dir;
    if (du > -(8 + mv.sp * 0.8) && du < 10) return false;
  }
  return true;
}
// the way on at a junction: mostly straight, sometimes a turn, where the roads go
function planTurn(mv, J) {
  const ax2 = 1 - mv.ax, hx = mv.ax === 0 ? mv.dir : 0, hz = mv.ax === 0 ? 0 : mv.dir;
  const rDir = ax2 === 0 ? Math.sign(-hz) : Math.sign(hx);   // the crossing road's way, turning right
  const on = J.arm[mv.ax][mv.dir > 0 ? 1 : 0], right = mv.turns && J.arm[ax2][rDir > 0 ? 1 : 0], left = mv.turns && J.arm[ax2][rDir > 0 ? 0 : 1];
  const o = [];
  if (on) o.push('s', 's', 's');
  if (right) o.push('r');
  if (left) o.push('l');
  return o.length ? o[(Math.random() * o.length) | 0] : 'u';
}
// oncoming traffic coming through a junction (not stopped for the light): in the other way's lanes, from inside the
// square back to 40 m out
function oncoming(mv, J, uJ) {
  const base = mv.R.id * 6 + (mv.dir > 0 ? 3 : 0);
  for (let li = 0; li < 3; li++) for (const o of CITY.lanes[base + li]) {
    const om = o.mv;
    if (o.st !== ST.idle || !om || om.k !== 'drive' || om.lk !== base + li || om.turn >= 0 || _mvFrame - (o.simF || -99) > 9) continue;
    const d = (om.u - uJ) * mv.dir;   // (they come the other way: d > 0 is still on their way in)
    if (d > -JBOX && d < 40 && (om.sp > 1 || d < JBOX + om.half)) return true;
  }
  return false;
}
// the arm a car leaves a junction by (as J.walk counts them): straight on, or the crossing road's, turning
function exitArm(mv) {
  if (mv.plan !== 'l' && mv.plan !== 'r') return mv.ax * 2 + (mv.dir > 0 ? 1 : 0);
  const right = mv.plan === 'r', hx = mv.ax === 0 ? mv.dir : 0, hz = mv.ax === 0 ? 0 : mv.dir, ax2 = 1 - mv.ax;
  const d2 = ax2 === 0 ? (right ? -hz : hz) : (right ? hx : -hx);
  return ax2 * 2 + (d2 > 0 ? 1 : 0);
}
// into a junction: a quarter circle from the lane onto the crossing road's lane (the same one, counted from the
// middle), starting and ending at the square's edges
function startArc(it, mv, J, e) {
  const right = mv.plan === 'r', hx = mv.ax === 0 ? mv.dir : 0, hz = mv.ax === 0 ? 0 : mv.dir;
  const sx = right ? -hz : hz, sz = right ? hx : -hx, Rt = right ? JBOX - mv.off : JBOX + mv.off;
  const S = mv.ax === 0 ? [e, mv.c + mv.dir * mv.off] : [mv.c - mv.dir * mv.off, e];
  const A = { S, hx, hz, sx, sz, Rt, len: Rt * Math.PI / 2, p: 0, lk0: mv.lk, u0: e, dir0: mv.dir, u1: 0, J, ax0: mv.ax };
  const R2 = J.r[1 - mv.ax];
  mv.R = R2; mv.ax = R2.ax; mv.c = R2.c; mv.a = R2.a; mv.b = R2.b; mv.dir = R2.ax === 0 ? Math.sign(sx) : Math.sign(sz);
  A.u1 = R2.ax === 0 ? S[0] + hx * Rt + sx * Rt : S[1] + hz * Rt + sz * Rt;
  mv.u = A.u1 - mv.dir * A.len; mv.arc = A; mv.plan = null; mv.pj = J;
  laneAdd(it);   // (in the new lane now; the old one keeps it until it is round)
}
// a car's step along: keeping its distance, stopping for the lights, turning, overtaking, fleeing
function driveStep(it, mv, dt, panic, ball) {
  const top = mv.base * (panic ? 1.7 : 1);
  // a U-turn (the road's end, or away from the goo): half a circle from its lane to the same lane the other way
  if (mv.turn >= 0) {
    mv.sp = damp(mv.sp, Math.min(top, 6.5), 3, dt);
    mv.turn += mv.sp * dt / (Math.PI * mv.off);
    if (mv.turn >= 1) { laneDel(it); mv.turn = -1; mv.dir = -mv.dir; mv.u = mv.uEnd; mv.pj = null; laneAdd(it); }
    drivePos(it, mv, 0);
    return mv.sp;
  }
  let gap, gsp;
  if ((mv.ldT = (mv.ldT || 0) - dt) < -0.4) mv.ldT = 0;
  const lead = leaderGap(it, mv, mv.lk); gap = lead.g; gsp = lead.sp;
  // (the outer lane's edge is the cyclists': it waits behind them too, unless it pulls out)
  if (mv.li === 1) { const b = leaderGap(it, mv, mv.lk + 1, 1); if (b.g < gap) { gap = b.g; gsp = b.sp; } }
  if (mv.ldT <= 0) mv.ldT = 0.4;
  let A = mv.arc;
  if (!A) {
    // the goo coming at it, and able to eat it: turn round and get away
    if (panic && mv.turns && WORLD.simT > (mv.utT || 0) && (ball.x - it.x) * Math.sin(it.yaw) + (ball.z - it.z) * Math.cos(it.yaw) > 0) {
      mv.uEnd = mv.u; mv.turn = 0; mv.utT = WORLD.simT + 6; SFX.play('honk', it.def.s > 8 ? 0.7 : 1.1, 0.6);
      return mv.sp;
    }
    // the next junction ahead
    const js = mv.R.js;
    let J = null, uJ = 0;
    if (mv.dir > 0) { for (let i = 0; i < js.length; i++) if (js[i].u > mv.u) { J = js[i].J; uJ = js[i].u; break; } }
    else for (let i = js.length - 1; i >= 0; i--) if (js[i].u < mv.u) { J = js[i].J; uJ = js[i].u; break; }
    if (J) {
      const e = uJ - mv.dir * JBOX, toEdge = (e - mv.u) * mv.dir, front = toEdge - mv.half;
      if (mv.pj !== J) { mv.pj = J; mv.plan = planTurn(mv, J); }
      // turners get into their lane in good time (left from the inner, right from the outer); too late, straight on
      const want = mv.plan === 'l' ? 0 : mv.plan === 'r' ? 1 : -1;
      if (want >= 0 && mv.li !== 2 && mv.li !== want && mv.off === mv.offT) {
        if (front > 25 && laneFree(it, mv, mv.lk - mv.li + want)) laneSwap(it, want);
        else if (front <= 25 && J.arm[mv.ax][mv.dir > 0 ? 1 : 0]) mv.plan = 's';
      }
      // the light: stop at the line (just before the zebra) on red, and on amber when there's room to; and on green
      // too while anything from the other road is still in the square (one caught turning as the lights changed)
      const sg = sigState(J, mv.ax), line = front - 4.6;
      if (line > -0.5 && (sg === 2 || (sg === 1 && line > mv.sp * mv.sp / 9) || WORLD.simT - J.occ[1 - mv.ax] < 0.4 || zebraBusy(J, mv.ax * 2 + (mv.dir > 0 ? 0 : 1))) && line + 2 < gap) { gap = line + 2; gsp = 0; }
      // a left turn waits at the square's edge for a gap in the oncoming traffic; any car waits there while people
      // are on the zebra of the way it leaves by
      const wait = toEdge > -1 && toEdge < 12 && ((mv.plan === 'l' && oncoming(mv, J, uJ)) || zebraBusy(J, exitArm(mv)));
      if (wait && toEdge + 2 < gap) { gap = toEdge + 2; gsp = 0; }
      // (in the square: the other road waits)
      if (Math.abs(it.x - J.x) < JBOX && Math.abs(it.z - J.z) < JBOX) J.occ[mv.ax] = WORLD.simT;
      // a turner slows for the corner
      if (mv.plan === 'l' || mv.plan === 'r') { const cap = mv.plan === 'r' ? 4.5 : 6.5; if (toEdge < 25 && mv.sp > cap) { const g2 = toEdge + 2 + cap * cap / 12; if (g2 < gap) { gap = g2; gsp = cap; } } }
      // round the corner
      if ((mv.plan === 'l' || mv.plan === 'r') && !wait && toEdge <= 0.3 && toEdge > -2 && mv.off === mv.offT) { startArc(it, mv, J, e); A = mv.arc; const l2 = leaderGap(it, mv, mv.lk); gap = l2.g; gsp = l2.sp; }
    }
    // the road's end: slow for the U-turn
    if (!A) {
      const toEnd = ((mv.dir > 0 ? mv.b : mv.a) - mv.u) * mv.dir;
      if (toEnd + 2 + 6.5 * 6.5 / 12 < gap) { gap = toEnd + 2 + 6.5 * 6.5 / 12; gsp = 6.5; }
      // stuck behind a cyclist or a bus in the outer lane: pull out into the inner one
      if (mv.li === 1 && mv.turns && gap < 22 && gsp < top * 0.7 && mv.off === mv.offT && mv.plan !== 'r' && laneFree(it, mv, mv.lk - 1)) laneSwap(it, 0);
    }
  }
  // speed: as fast as it may, slow enough to stop short of what's ahead
  const vT = Math.min(top, gsp + Math.sqrt(12 * Math.max(0, gap - 2)));
  mv.sp = vT < mv.sp ? Math.max(vT, mv.sp - 14 * dt) : Math.min(vT, mv.sp + 3 * dt);
  let step = mv.sp * dt;
  if (gap < 1e8) step = Math.min(step, Math.max(0, gap - 2));
  if (A) {
    A.p += step / A.len;
    A.J.occ[A.ax0] = WORLD.simT;
    if (A.p >= 1) { laneRemove(it, A.lk0); mv.arc = null; mv.u = A.u1; drivePos(it, mv, 0); }
    else { mv.u = A.u1 - mv.dir * (1 - A.p) * A.len; arcPos(it, A); }
    return mv.sp;
  }
  mv.u += mv.dir * step;
  if (mv.dir > 0 ? mv.u >= mv.b : mv.u <= mv.a) { mv.u = mv.dir > 0 ? mv.b : mv.a; mv.uEnd = mv.u; mv.turn = 0; }
  // drifting across to another lane
  let lat = 0;
  if (mv.off !== mv.offT) { const d = mv.offT - mv.off, s = Math.min(Math.abs(d), 1.6 * dt); mv.off += Math.sign(d) * s; lat = Math.sign(d) * 1.6; if (Math.abs(mv.offT - mv.off) < 1e-3) { mv.off = mv.offT; if (mv.lkOld >= 0) { laneRemove(it, mv.lkOld); mv.lkOld = -1; } } }
  drivePos(it, mv, lat);
  return mv.sp;
}
function arcPos(it, A) {
  const th = A.p * Math.PI / 2, c = Math.cos(th), s = Math.sin(th);
  it.x = A.S[0] + A.hx * A.Rt * s + A.sx * A.Rt * (1 - c); it.z = A.S[1] + A.hz * A.Rt * s + A.sz * A.Rt * (1 - c);
  it.yaw = Math.atan2(A.hx * c + A.sx * s, A.hz * c + A.sz * s);
}
// on its lane (lat: how fast it is moving out from the middle, turning it a touch while it changes lane)
function drivePos(it, mv, lat) {
  if (mv.turn >= 0) {
    const a = uturnPoint(mv, mv.turn), b = uturnPoint(mv, Math.min(1, mv.turn + 0.02));
    it.x = a[0]; it.z = a[1];
    if (mv.turn < 0.99) it.yaw = Math.atan2(b[0] - a[0], b[1] - a[1]);
    return;
  }
  const v = Math.max(mv.sp, 2);
  if (mv.ax === 0) { it.x = mv.u; it.z = mv.c + mv.dir * mv.off; it.yaw = Math.atan2(mv.dir * v, mv.dir * lat); }
  else { it.z = mv.u; it.x = mv.c - mv.dir * mv.off; it.yaw = Math.atan2(-mv.dir * lat, mv.dir * v); }
}
function uturnPoint(mv, p) {
  const s = mv.dir, ang = Math.PI * p, side = mv.ax === 0 ? s : -s;
  const along = mv.uEnd + s * mv.off * Math.sin(ang), across = mv.c + side * mv.off * Math.cos(ang);
  return mv.ax === 0 ? [along, across] : [across, along];
}

// ---------- moving them ----------
// Things move within a wide square round the goo (at least 200 m: traffic and walkers keep flowing toward it from off
// the screen, food arriving, and the streets round it don't drain), and anywhere on the screen. How often a thing
// steps goes by how big it looks: every frame up close; every 2nd, 4th or 8th frame once a person there would be a
// few pixels tall (drawn carried on along its velocity in between), every 16th once a car there is a pixel or two;
// every 8th frame off the screen, every 16th well off it. A thing flees once the goo could eat it and comes close: people run
// with their arms up, animals dart off, cars speed up.
const _act = [], _actN = [], _mvr = [0, 0, 0, 0];
let _mvFrame = 0;
function gatherMovers(ball) {
  _act.length = 0; _actN.length = 0; _mvFrame++;
  // (the camera as the game left it last step: drawn or not, the same things move)
  const g = WORLD.mgrid, simR = Math.max(200, ball.r * 26), v = viewRect(3, R.far * 0.9);
  const vx0 = v[0] - 10, vz0 = v[1] - 10, vx1 = v[2] + 10, vz1 = v[3] + 10;
  const sx0 = ball.x - simR, sz0 = ball.z - simR, sx1 = ball.x + simR, sz1 = ball.z + simR;
  const r = g.range(Math.min(sx0, vx0), Math.min(sz0, vz0), Math.max(sx1, vx1), Math.max(sz1, vz1), _mvr), c = g.c, f = R.focal, cam = R.cam;
  for (let j = r[1]; j <= r[3]; j++) for (let i = r[0]; i <= r[2]; i++) {
    const a = g.cells[i + j * g.nx];
    if (!a.length) continue;
    const cx0 = g.x0 + i * c, cz0 = g.z0 + j * c, cx1 = cx0 + c, cz1 = cz0 + c;
    const inSim = cx1 > sx0 && cx0 < sx1 && cz1 > sz0 && cz0 < sz1, inView = cx1 > vx0 && cx0 < vx1 && cz1 > vz0 && cz0 < vz1;
    let n = 8;
    if (inView) {
      // (pixels a metre at the cell's nearest point)
      const dx = Math.max(cx0 - cam[0], 0, cam[0] - cx1), dz = Math.max(cz0 - cam[2], 0, cam[2] - cz1);
      const ppm = f / Math.max(1, Math.hypot(dx, cam[1], dz));
      if (ppm * 6 < 1 && !inSim) continue;     // even a van there would be under a pixel
      n = ppm < 0.5 ? 16 : ppm < 1 ? 8 : ppm < 2 ? 4 : ppm < 4 ? 2 : 1;
    } else if (!inSim) continue;
    else if (Math.max(vx0 - cx1, cx0 - vx1, vz0 - cz1, cz0 - vz1) > 150) n = 16;   // (well off the screen)
    if (n > 1 && (_mvFrame + i + j) % n) continue;
    for (let k = 0; k < a.length; k++) if (a[k].st === ST.idle) { _act.push(a[k]); _actN.push(n); a[k].simF = _mvFrame; }
  }
}
function updateMovers(dt0, ball) {
  WORLD.simT += dt0;
  gatherMovers(ball);
  const bx = ball.x, bz = ball.z;
  for (let ai = 0; ai < _act.length; ai++) {
    const it = _act[ai], dt = dt0 * _actN[ai], x0 = it.x, z0 = it.z;
    const dx = it.x - bx, dz = it.z - bz;
    const d = Math.hypot(dx, dz), mv = it.mv, edible = it.s <= ball.eatS;
    // fear: the goo near and big enough
    const scareR = ball.r * 3.2 + (mv.pet ? 1.5 : 5);
    if (edible && d < scareR && ball.r > it.s * 0.35) { if (mv.flee <= 0 && it.def.mover === 'walk') mv.fsp = 1; mv.flee = 2.2; }
    else if (mv.flee > 0) mv.flee -= dt;
    const panic = mv.flee > 0;
    if (mv.fsp) { if (panic) spreadPanic(it, mv.fsp); mv.fsp = 0; }
    if (mv.pet && !mv.fl && it.def.bird && ball.r >= 1.2 && d < ball.r * 2.5 + 2.5) flockUp(it, ball);
    let moved = 0;
    if (mv.k === 'idle') { /* parked where it fell */ }
    else if (mv.fl) moved = flyStep(it, mv, dt);
    else if (mv.k === 'drive') {
      moved = driveStep(it, mv, dt, panic, ball);
      if (panic && Math.random() < dt * 0.4 && d < 60) SFX.play('honk', it.def.s > 8 ? 0.7 : 1);
    } else if (mv.k === 'loop' && !panic) {
      if (mv.cross) moved = crossStep(it, mv, dt);
      else {
        if (mv.wait > 0) mv.wait -= dt;
        else {
          const s0 = mv.seg;
          mv.u += mv.dir * mv.sp * dt / (2 * ((mv.r[2] - mv.r[0]) + (mv.r[3] - mv.r[1]))); loopPos(it, mv); moved = mv.sp;
          if (!mv.veh && mv.seg !== s0 && Math.random() < 0.4) cornerCross(it, mv, s0);
          else if (Math.random() < dt * 0.04) mv.wait = rand(1, 4);
        }
        it.yaw = angleTo(it.yaw, mv.yawT, 8 * dt);
      }
    } else if (mv.k === 'sit') {
      // sitting: up and off once scared, once the seat goes, or once knocked off it
      const off = Math.abs(it.x - mv.sx) + Math.abs(it.z - mv.sz) > 0.3;
      if (mv.up > 0 || panic || off || (mv.seat && mv.seat.st !== ST.idle)) {
        mv.up = off ? 1 : Math.min(1, mv.up + dt / 0.45);
        it.anim[2] = 1 - mv.up; it.y = mv.y0 * (1 - mv.up);
        if (mv.up >= 1) { it.y = 0; it.anim[1] = 1; it.anim[2] = 0; Object.assign(mv, { k: 'wander', hx: it.x, hz: it.z, R: 12, tx: it.x, tz: it.z, sp: rand(1.0, 1.5), wait: rand(0.5, 2) }); }
      }
    } else if (mv.k === 'follow' && !panic) {
      // beside a friend, or a dog on its lead: keeping its place by them, catching up when left behind
      const L = mv.L;
      if (L.st !== ST.idle) Object.assign(mv, { k: 'wander', hx: it.x, hz: it.z, R: mv.pet ? 3 : 12, tx: it.x, tz: it.z, wait: 0 });
      else {
        const c = Math.cos(L.yaw), sn = Math.sin(L.yaw), tx = L.x + c * mv.ox + sn * mv.oz, tz = L.z - sn * mv.ox + c * mv.oz;
        const ex = tx - it.x, ez = tz - it.z, el = Math.hypot(ex, ez);
        if (el > 0.05) {
          const sp = Math.min(el * 2.5, mv.pet ? 4.5 : 2.8), st = Math.min(el, sp * dt);
          it.x += ex / el * st; it.z += ez / el * st; moved = sp;
          it.yaw = angleTo(it.yaw, el > 0.3 ? Math.atan2(ex, ez) : L.yaw, 8 * dt);
        } else it.yaw = angleTo(it.yaw, L.yaw, 4 * dt);
      }
    } else {
      // wandering (or running away, from any kind)
      let tx, tz, sp;
      if (panic) {
        const k = 1 / (d || 1); tx = it.x + dx * k * 10; tz = it.z + dz * k * 10; sp = (mv.pet ? mv.sp * 1.8 : 3.8);
        if (mv.k === 'loop') { mv.k = 'wander'; mv.R = 14; if (!mv.veh) mv.sp = 1.3; mv.cross = null; mv.tx = it.x; mv.tz = it.z; }
        if (mv.wait > 100) mv.wait = 0;   // (one who was waiting in a queue wanders off afterwards)
        if (mv.k !== 'follow') { mv.hx = it.x; mv.hz = it.z; }
      }
      else {
        if (mv.wait > 0) { mv.wait -= dt; tx = it.x; tz = it.z; sp = 0; }
        else {
          const ex = mv.tx - it.x, ez = mv.tz - it.z;
          if (ex * ex + ez * ez < 0.04 * (mv.pet ? it.def.s : 1)) { mv.wait = mv.pet ? rand(0.5, 3) : rand(1, 5); const a = rand(0, TAU), r = Math.sqrt(Math.random()) * mv.R; mv.tx = mv.hx + Math.cos(a) * r; mv.tz = mv.hz + Math.sin(a) * r; }
          tx = mv.tx; tz = mv.tz; sp = mv.sp;
        }
      }
      const ex = tx - it.x, ez = tz - it.z, el = Math.hypot(ex, ez);
      if (el > 0.01 && sp > 0) {
        const step = Math.min(el, sp * dt);
        it.x += ex / el * step; it.z += ez / el * step;
        // (out of the sea, and not through buildings)
        if (islandD(it.x, it.z) > 0.995) { it.x -= ex / el * step * 2; it.z -= ez / el * step * 2; mv.flee = 0; }
        pushOutOfBuildings(it);
        it.yaw = angleTo(it.yaw, Math.atan2(ex, ez), 10 * dt);
        moved = sp;
      }
    }
    // the walk cycle: legs swing with speed, arms go up in a panic
    const kind = mv.k === 'sit' || mv.fl ? 0 : (it.def.anim && it.def.anim.kind) || 0;
    if (kind === 1 || kind === 2 || kind === 7) { it.anim[0] += moved * dt * (kind !== 1 ? 26 / Math.max(0.2, it.def.s) : 5.2); it.anim[2] = damp(it.anim[2], Math.min(2, moved / 1.4), 8, dt); it.anim[1] = kind + (panic ? 10 : 0); }
    else if (kind === 3) { it.anim[0] += moved * dt / 0.34; it.anim[2] = 1; }
    if (it.yaw !== it.qYaw) { Q.yaw(it.q, it.yaw); it.qYaw = it.yaw; }
    WORLD.mgrid.move(it);
    // (its velocity: one stepping every few frames is drawn carried on along it in between)
    it.vx = (it.x - x0) / dt; it.vz = (it.z - z0) / dt; it.simT = WORLD.simT; it.simDt = dt;
    if (it.vx * it.vx + it.vz * it.vz > 900) it.vx = it.vz = 0;   // (moved elsewhere: not a velocity)
  }
}
function angleTo(a, b, k) { let d = ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI; return a + d * Math.min(1, k); }
// (the buildings within 90 m, listed when it has gone 20 m from where they were last listed)
function pushOutOfBuildings(it) {
  const mv = it.mv;
  if (!mv.bl || Math.abs(it.x - mv.blx) > 20 || Math.abs(it.z - mv.blz) > 20) {
    mv.bl = []; mv.blx = it.x; mv.blz = it.z;
    WORLD.grids[2].each(it.x - 110, it.z - 110, it.x + 110, it.z + 110, b => { if ((b.bld || b.def.heavy) && Math.abs(b.x - it.x) < b.hx + 21 && Math.abs(b.z - it.z) < b.hz + 21) mv.bl.push(b); });
  }
  for (const b of mv.bl) {
    if (b.st !== ST.idle) continue;
    const dx = it.x - b.x, dz = it.z - b.z, ox = b.hx + 0.3 - Math.abs(dx), oz = b.hz + 0.3 - Math.abs(dz);
    if (ox > 0 && oz > 0) { if (ox < oz) it.x += Math.sign(dx) * ox; else it.z += Math.sign(dz) * oz; }
  }
}

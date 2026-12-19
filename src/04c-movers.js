// ============================================================
// Things that move: people, animals, cars, bikes, buses
// ============================================================
// People walk round their block's sidewalk or wander a park; animals scurry about where they were put; cars,
// buses and bikes drive their road's lane end to end, U-turning at each end. Everything runs from the goo once
// the goo is big enough to eat it.
function newMover(kind, it, rng, o) {
  if (kind === 'walk') {
    if (o.loop) { const mv = { k: 'loop', r: o.loop, u: o.u || 0, dir: rng.chance(0.5) ? 1 : -1, sp: rng.r(1.1, 1.6), flee: 0, wait: 0 }; loopPos(it, mv); return mv; }
    return { k: 'wander', hx: it.x, hz: it.z, R: o.wander || 15, tx: it.x, tz: it.z, sp: rng.r(1.0, 1.5), flee: 0, wait: rng.r(0, 3) };
  }
  if (kind === 'scurry') return { k: 'wander', hx: it.x, hz: it.z, R: o.home || 3, tx: it.x, tz: it.z, sp: it.def.s * rng.r(2.2, 3.2), flee: 0, wait: rng.r(0, 4), pet: true };
  return { k: 'idle' };
}
// a point on a rectangle's outline, u from 0 to 1 round it
function loopPos(it, mv) {
  const [x0, z0, x1, z1] = mv.r, w = x1 - x0, h = z1 - z0, per = 2 * (w + h);
  let d = ((mv.u % 1) + 1) % 1 * per;
  let x, z, yaw;
  if (d < w) { x = x0 + d; z = z0; yaw = Math.PI / 2; }
  else if ((d -= w) < h) { x = x1; z = z0 + d; yaw = 0; }
  else if ((d -= h) < w) { x = x1 - d; z = z1; yaw = -Math.PI / 2; }
  else { d -= w; x = x0; z = z1 - d; yaw = Math.PI; }
  it.x = x; it.z = z;
  if (mv.dir < 0) yaw += Math.PI;
  mv.yawT = yaw;
}

// ---------- roads and traffic ----------
// lanes: two each way, right-hand traffic, at these distances from the road's centre line
// (from the road's centre line: two lanes each way, then the cyclists, then the parking bays at the curb)
const LANES = [1.2, 3.0], BIKE_LANE = 3.85, PARK_OFF = 5.05, BAY = 6.2;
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
  CITY.roads = [];
  for (let ax = 0; ax < 2; ax++) {
    const n = ax === 0 ? NZ : NX;
    for (let k = 0; k <= n; k++) {
      const c = (ax === 0 ? Z0 : X0) + k * P + ROAD / 2;
      for (const [a, b] of roadSegments(ax, c)) {
        CITY.roads.push({ ax, c, a, b });
        const L = b - a;
        for (const dir of [1, -1]) for (let li = 0; li < 2; li++) {
          const cars = Math.floor(L / rng.r(110, 170));
          for (let q = 0; q < cars; q++) {
            const def = PROPS[rng.chance(0.12) ? 'van' : rng.chance(0.14) ? 'taxi' : 'car'];
            vehicle(def, ax, c, a, b, dir, LANES[li], rng.r(a, b), li === 0 ? 11 : 8.5, rng);
          }
        }
        // buses on every third road, bikes by the curb
        if (k % 3 === 1) for (let q = 0; q < Math.floor(L / 480); q++) vehicle(PROPS[rng.chance(0.3) ? 'truck' : 'bus'], ax, c, a, b, rng.chance(0.5) ? 1 : -1, LANES[1], rng.r(a, b), 7.5, rng);
        for (let q = 0; q < Math.floor(L / 260); q++) vehicle(PROPS.cyclist, ax, c, a, b, rng.chance(0.5) ? 1 : -1, BIKE_LANE, rng.r(a, b), 4.5, rng);
      }
    }
  }
}
function vehicle(def, ax, c, a, b, dir, off, u, sp, rng) {
  const it = mkItem(def, 0, 0, 0, 1, { seed: rng.i(0, 1e6) });
  const mv = { k: 'drive', ax, c, a, b, dir, off, u, sp, base: sp, turn: -1, flee: 0 };
  drivePos(it, mv);
  return addMover(it, mv);
}
function drivePos(it, mv) {
  if (mv.turn >= 0) {
    // a U-turn: half a circle round the end of the road, from one side's lane to the other's
    const a = uturnPoint(mv, mv.turn), b = uturnPoint(mv, Math.min(1, mv.turn + 0.02));
    it.x = a[0]; it.z = a[1];
    if (mv.turn < 0.99) it.yaw = Math.atan2(b[0] - a[0], b[1] - a[1]);
  } else if (mv.ax === 0) { it.x = mv.u; it.z = mv.c + mv.dir * mv.off; it.yaw = mv.dir > 0 ? Math.PI / 2 : -Math.PI / 2; }
  else { it.z = mv.u; it.x = mv.c - mv.dir * mv.off; it.yaw = mv.dir > 0 ? 0 : Math.PI; }
}
function uturnPoint(mv, p) {
  const end = mv.dir > 0 ? mv.b : mv.a, s = mv.dir, ang = Math.PI * p, side = mv.ax === 0 ? s : -s;
  const along = end + s * mv.off * Math.sin(ang), across = mv.c + side * mv.off * Math.cos(ang);
  return mv.ax === 0 ? [along, across] : [across, along];
}

// ---------- moving them ----------
// Only things near the goo move (the rest wait where they are, too small or too far to see). A thing flees once the
// goo could eat it and comes close: people run with their arms up, animals dart off, cars speed up.
const _sim = { r: 120 };
function updateMovers(dt, ball) {
  const simR = Math.max(90, ball.r * 26), bx = ball.x, bz = ball.z;
  for (const it of WORLD.movers) {
    if (it.st !== ST.idle) continue;
    const dx = it.x - bx, dz = it.z - bz;
    if (Math.abs(dx) > simR || Math.abs(dz) > simR) continue;
    const d = Math.hypot(dx, dz), mv = it.mv, edible = it.s <= ball.eatS;
    // fear: the goo near and big enough
    const scareR = ball.r * 3.2 + (mv.pet ? 1.5 : 5);
    if (edible && d < scareR && ball.r > it.s * 0.35) mv.flee = 2.2;
    else if (mv.flee > 0) mv.flee -= dt;
    const panic = mv.flee > 0;
    let moved = 0;
    if (mv.k === 'idle') { /* parked where it fell */ }
    else if (mv.k === 'drive') {
      const sp = mv.base * (panic ? 1.7 : 1);
      mv.sp = damp(mv.sp, sp, 2, dt);
      if (mv.turn >= 0) {
        mv.turn += mv.sp * dt / (Math.PI * mv.off);
        if (mv.turn >= 1) { mv.turn = -1; mv.dir = -mv.dir; mv.u = mv.dir > 0 ? mv.a : mv.b; }
      } else {
        mv.u += mv.dir * mv.sp * dt;
        if (mv.dir > 0 ? mv.u >= mv.b : mv.u <= mv.a) { mv.u = mv.dir > 0 ? mv.b : mv.a; mv.turn = 0; }
      }
      drivePos(it, mv);
      moved = mv.sp;
      if (panic && Math.random() < dt * 0.4 && d < 60) SFX.play('honk', it.def.s > 8 ? 0.7 : 1);
    } else if (mv.k === 'loop' && !panic) {
      if (mv.wait > 0) mv.wait -= dt;
      else { mv.u += mv.dir * mv.sp * dt / (2 * ((mv.r[2] - mv.r[0]) + (mv.r[3] - mv.r[1]))); loopPos(it, mv); moved = mv.sp; if (Math.random() < dt * 0.04) mv.wait = rand(1, 4); }
      it.yaw = angleTo(it.yaw, mv.yawT, 8 * dt);
    } else {
      // wandering (or running away, from any kind)
      let tx, tz, sp;
      if (panic) { const k = 1 / (d || 1); tx = it.x + dx * k * 10; tz = it.z + dz * k * 10; sp = (mv.pet ? mv.sp * 1.8 : 3.8); if (mv.k === 'loop') { mv.k = 'wander'; mv.R = 14; mv.sp = 1.3; } mv.hx = it.x; mv.hz = it.z; }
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
    const kind = (it.def.anim && it.def.anim.kind) || 0;
    if (kind === 1 || kind === 2) { it.anim[0] += moved * dt * (kind === 2 ? 26 / Math.max(0.2, it.def.s) : 5.2); it.anim[2] = damp(it.anim[2], Math.min(2, moved / 1.4), 8, dt); it.anim[1] = kind + (panic ? 10 : 0); }
    else if (kind === 3) { it.anim[0] += moved * dt / 0.34; it.anim[2] = 1; }
    Q.yaw(it.q, it.yaw);
  }
}
function angleTo(a, b, k) { let d = ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI; return a + d * Math.min(1, k); }
function pushOutOfBuildings(it) {
  WORLD.grids[2].each(it.x - 90, it.z - 90, it.x + 90, it.z + 90, b => {
    if (!b.bld || b.st !== ST.idle) return;
    const dx = it.x - b.x, dz = it.z - b.z, ox = b.hx + 0.3 - Math.abs(dx), oz = b.hz + 0.3 - Math.abs(dz);
    if (ox > 0 && oz > 0) { if (ox < oz) it.x += Math.sign(dx) * ox; else it.z += Math.sign(dz) * oz; }
  });
}

// ============================================================
// The round: rolling, the magnet pull, sticking, growing, bouncing, the camera
// ============================================================
const EAT_RATIO = 1.25;   // the goo eats a thing up to this many times its radius
const K_GROW = 3.0;       // growth: the goo's volume (as a diameter cubed) grows by this times a thing's worth cubed
const MAX_STUCK = 150;    // things shown stuck in the goo at once
const SWALLOW = 0.085;    // things smaller than this many times the radius go straight in (no flight)
const MAX_TUG = 40;       // things being tugged toward the goo at once
const GOALS = [12, 60, 220];  // the three stars: the goo's width in metres
const G = {
  state: 'loading', t: 0, input: { x: 0, z: 0 }, save: null, stats: null,
  round: null, fly: [], stuck: [], debris: [], tug: [], tugMv: [], tinyT: 0,
  cam: { x: 0, y: 0, z: 0, ex: 0, ey: 5, ez: 5, dist: 6, pitch: 0.9, shake: 0, intro: 0, home: 1, fov: 0.78, gear: 0, gearShift: 0 },
};
function baseSpeed(r) { return 2.5 * Math.pow(r / 0.3, 0.8); }
function newRound() {
  G.stats = blobStats();
  MAPS[curMap()].gen(1 + Math.floor(Math.random() * 1000));
  renderCity();
  gooReset(CITY.start[0], CITY.start[1], G.stats.startR);
  GOO.color = G.stats.color.slice();
  G.fly = []; G.stuck = []; G.debris = []; G.tug = []; G.tugMv = []; PARTS.list.length = 0;
  G.round = { t: 0, T: G.stats.time, eaten: 0, stars: 0, maxD: GOO.r * 2, best: (MS().best || 0), biggest: null, over: false, endT: 0, lastGulp: 0 };
  G.cam.x = GOO.x; G.cam.z = GOO.z; G.cam.dist = camDistFor(GOO.r);
}
function camDistFor(rv) { return rv * 11.5 + 2.2; }

// ---------- the frame ----------
function updateGame(dt) {
  const play = G.state === 'play', R0 = G.round;
  GOO.t += dt;
  if (play) R0.t += dt;
  // time's up: slow everything down while the camera pulls back, then the results
  let sdt = dt;
  if (G.state === 'end') { R0.endT += dt; sdt = dt * Math.max(0, 1 - R0.endT / 1.6) * 0.6; if (R0.endT > 2.3) showResults(); }
  const inp = play ? G.input : { x: 0, z: 0 };
  ballPhysics(sdt, inp);
  if (play || G.state === 'end') { magnet(sdt); updateTug(sdt); updateFly(sdt); }
  updateStuck(sdt);
  updateDebris(sdt);
  updateMovers(sdt, GOO);
  if (play || G.state === 'end') tugMovers(sdt);
  updateParts(sdt);
  // the small things of nearby blocks, made as the goo comes near
  if ((G.tinyT -= dt) < 0 && GOO.r < 4) {
    G.tinyT = 0.25;
    const rad = 70 + GOO.r * 16;
    const tiny = MAPS[CITY.map].tiny;
    for (const b of CITY.blocks) if (!b.tiny && Math.abs(b.cx - GOO.x) < rad && Math.abs(b.cz - GOO.z) < rad) tiny(b);
  }
  gooFace(dt, camDirToBall());
  gooShape();
  updateCamera(dt);
  if (play) {
    const D = GOO.r * 2;
    R0.maxD = Math.max(R0.maxD, D);
    while (R0.stars < 3 && D >= GOALS[R0.stars]) { R0.stars++; onStar(R0.stars); }
    missionsTick();
    if (R0.t >= R0.T) { G.state = 'end'; R0.over = true; SFX.play('end'); uiEnd(); portalPlay(false); }
  }
  SFX.roll(Math.hypot(GOO.vx, GOO.vz) / Math.max(0.5, baseSpeed(GOO.r)), GOO.r, play || G.state === 'home');
}
// ---------- rolling ----------
function ballPhysics(dt, inp) {
  // (squeezed through a gap it goes a little slower)
  const r = GOO.r, vmax = baseSpeed(r) * G.stats.speed * (1 - 0.5 * GOO.sq);
  // (it answers the stick quickly, quicker still when the stick is against the way it's going; it coasts on its own)
  const tx = inp.x * vmax, tz = inp.z * vmax, drive = inp.x || inp.z;
  const n = Math.max(1, Math.ceil(dt / (1 / 120))), h = dt / n;
  for (let s = 0; s < n; s++) {
    // (chosen each substep, so the quicker answer ends as the way flips whatever the screen's refresh rate)
    const k = !drive ? 1.8 : (GOO.vx * tx + GOO.vz * tz < 0 ? 8 : 6);
    const nvx = damp(GOO.vx, tx, k, h), nvz = damp(GOO.vz, tz, k, h);
    const ax = (nvx - GOO.vx) / h, az = (nvz - GOO.vz) / h;
    GOO.vx = nvx; GOO.vz = nvz;
    GOO.x += GOO.vx * h; GOO.z += GOO.vz * h;
    collide(h, vmax, inp);
    gooStep(h, ax, az, vmax);
  }
  // roll: turn about the axis across the motion, as far as the ground went by
  const sp = Math.hypot(GOO.vx, GOO.vz);
  if (sp > 1e-4) {
    const ang = sp * dt / Math.max(GOO.rv, 0.05), dq = Q.axisAngle([0, 0, 0, 1], GOO.vz / sp, 0, -GOO.vx / sp, ang);
    Q.mul(GOO.q, dq, GOO.q); Q.norm(GOO.q, GOO.q);
  }
  GOO.y = GOO.cy;
}
const _cands = [];
function nearItems(x, z, rad, bands, out) {
  out.length = 0;
  for (const b of bands) { const m = WORLD.maxHalf[b] + rad; WORLD.grids[b].each(x - m, z - m, x + m, z + m, it => { if (it.st === ST.idle) out.push(it); }); }
  WORLD.mgrid.each(x - rad - 7, z - rad - 7, x + rad + 7, z + rad + 7, it => { if (it.st !== ST.idle) return; const m = rad + it.br; if (Math.abs(it.x - x) < m && Math.abs(it.z - z) < m) out.push(it); });
  return out;
}
// things too big to eat block the goo: it bounces off them, squashing, splatting and saying boing. Pushed into a gap
// narrower than itself (a street between buildings it can't eat yet) it squeezes through instead (squeezeCheck)
const SQ_MAX = 0.5;
const _blk = [], _gn = [0, 0];
// the distance from a point (at the goo's middle height) to a thing that blocks, and the way out from it in _gn
function blockGap(it, x, z, cy) {
  const c = Math.cos(it.yaw), s = Math.sin(it.yaw), wx = x - it.x, wz = z - it.z;
  if (it.round) {
    const d = Math.hypot(wx, wz), hd = Math.max(d - it.hx, 0), vd = cy - clamp(cy, 0, it.h);
    _gn[0] = wx / (d || 1); _gn[1] = wz / (d || 1);
    return Math.hypot(hd, vd);
  }
  const bld = it.bld, lx = bld ? wx : c * wx - s * wz, lz = bld ? wz : s * wx + c * wz;
  const hx = bld ? it.hx : (it.def.col.hx || it.hx) * it.sc, hz = bld ? it.hz : (it.def.col.hz || it.hz) * it.sc;
  const px = clamp(lx, -hx, hx), pz = clamp(lz, -hz, hz), py = clamp(cy, 0, it.h);
  let dx = lx - px, dz = lz - pz, dist = Math.hypot(dx, cy - py, dz);
  if (Math.abs(dx) + Math.abs(dz) < 1e-6) { const ox = hx - Math.abs(lx), oz = hz - Math.abs(lz); if (ox < oz) dx = Math.sign(lx) || 1; else dz = Math.sign(lz) || 1; dist = -Math.min(ox, oz); }
  const hl = Math.hypot(dx, dz) || 1; dx /= hl; dz /= hl;
  _gn[0] = bld ? dx : c * dx + s * dz; _gn[1] = bld ? dz : -s * dx + c * dz;
  return dist;
}
function collide(h, vmax, inp) {
  const rc = GOO.r * 0.94, cy = GOO.cy;
  const f = 1 - GOO.sq, ax = GOO.sqx, az = GOO.sqz, press = GOO.sqT > 0;
  const bands = GOO.r < 12 ? [0, 1, 2] : GOO.r < 200 ? [1, 2] : [2];
  nearItems(GOO.x, GOO.z, rc * 1.4 + 2, bands, _cands);
  _blk.length = 0;
  for (const it of _cands) {
    // (it rolls over anything flat under it: a blanket, a towel)
    if (it.s <= GOO.eatS || it.h < rc * 0.3 || (it.mv && it.mv.fl) || it.def.soft) continue;   // (crops: rolled through)
    _blk.push(it);
    const dist = blockGap(it, GOO.x, GOO.z, cy), nx = _gn[0], nz = _gn[1];
    // (squeezed, it reaches less far across the gap: its outline is an ellipse, narrow across, as long as ever along)
    const cp = nx * ax + nz * az, rn = rc * Math.sqrt(1 - (1 - f * f) * cp * cp);
    if (dist >= rn) continue;
    const push = rn - Math.max(dist, -rn);
    GOO.x += nx * push; GOO.z += nz * push;
    // a moving thing (a car) hits as hard as the two speeds together, and shoves
    let mvx = 0, mvz = 0;
    if (it.mv && it.mv.k === 'drive') { mvx = Math.sin(it.yaw) * it.mv.sp; mvz = Math.cos(it.yaw) * it.mv.sp; }
    const rvx = GOO.vx - mvx, rvz = GOO.vz - mvz, vn = rvx * nx + rvz * nz;
    if (vn < 0) {
      // (pressing into a gap to squeeze through, it doesn't bounce back out: it squishes in)
      const e = press ? 1 : 1.4;
      GOO.vx -= e * vn * nx; GOO.vz -= e * vn * nz;
      bump(-vn / Math.max(0.5, vmax) * (press ? 0.5 : 1), nx, nz, it);
    }
  }
  squeezeCheck(inp, h);
  // the coast
  const d = islandD(GOO.x, GOO.z), lim = 0.95;
  if (d > lim) {
    const k = lim / d, nx = -GOO.x, nz = -GOO.z, l = Math.hypot(nx, nz) || 1;
    GOO.x *= k; GOO.z *= k;
    const vn = (GOO.vx * nx + GOO.vz * nz) / l;
    if (vn < 0) { GOO.vx -= 1.3 * vn * nx / l; GOO.vz -= 1.3 * vn * nz / l; bump(-vn / Math.max(0.5, vmax), nx / l, nz / l, null); }
  }
}
// How narrow the goo has to be, across (ax, az), to sit at (x, z) among the things that block it: 0 if it fits as
// it is, -1 if no squeeze up to SQ_MAX would do (something in the way along it, or too close across). Its outline,
// squeezed, is an ellipse: narrow across, as long as ever along.
function squeezeNeed(x, z, ax, az) {
  // (with a little room to spare, so it slides through rather than sticking at exactly the gap's width)
  const rc = GOO.r * 0.94, cy = GOO.cy, tol = rc * 0.04;
  let a = rc, pos = false, neg = false;
  for (const it of _blk) {
    const dist = blockGap(it, x, z, cy) - tol;
    if (dist >= rc) continue;
    const cp = _gn[0] * ax + _gn[1] * az, c2 = cp * cp, along = rc * rc * (1 - c2);
    if (dist <= 0 || dist * dist <= along || c2 < 1e-4) return -1;
    a = Math.min(a, Math.sqrt((dist * dist - along) / c2));
    if (cp > 0) pos = true; else neg = true;
  }
  // (a wall on one side only is no gap: the goo slides along it, or off it, without squeezing)
  if (!pos || !neg) return 0;
  const need = 1 - a / rc;
  return need > SQ_MAX ? -1 : need;
}
// The squeeze. Pushing (the stick held), it looks a little ahead: if the goo would only fit there narrower across the
// way it's going, it heads for just that narrow. Whatever the stick, it stays as narrow as it must to fit where it
// is, across the way it's already squeezed (between two walls, held still or pushed sideways). It rounds out as soon
// as there's room, with a wobble.
function squeezeCheck(inp, h) {
  const rc = GOO.r * 0.94, il = Math.hypot(inp.x, inp.z);
  let T = GOO.sq > 0 ? Math.max(0, squeezeNeed(GOO.x, GOO.z, GOO.sqx, GOO.sqz)) : 0, turn = false, px = 0, pz = 0;
  if (il > 0.2) {
    const ux = inp.x / il, uz = inp.z / il, ahead = rc * 0.3;
    px = -uz; pz = ux;
    const nA = squeezeNeed(GOO.x + ux * ahead, GOO.z + uz * ahead, px, pz);
    // (it only starts into a gap it can get on through: a little further in has to fit too, not narrow past SQ_MAX
    // or end in a wall)
    if (nA > 0 && (GOO.sq > 0.05 || squeezeNeed(GOO.x + ux * rc * 0.8, GOO.z + uz * rc * 0.8, px, pz) >= 0)) { T = Math.max(T, nA); turn = true; }
  }
  if (turn) {
    if (GOO.sq < 0.05) { GOO.sqx = px; GOO.sqz = pz; }
    else {
      // (turning a corner while squeezed: the narrow way turns round to the new gap)
      if (px * GOO.sqx + pz * GOO.sqz < 0) { px = -px; pz = -pz; }
      const k = Math.min(1, 10 * h); const qx = GOO.sqx + (px - GOO.sqx) * k, qz = GOO.sqz + (pz - GOO.sqz) * k, ql = Math.hypot(qx, qz) || 1;
      GOO.sqx = qx / ql; GOO.sqz = qz / ql;
    }
  }
  if (T === 0 && GOO.sqT > 0 && GOO.sq > 0.12) { gooSquash(GOO.sqx, 0, GOO.sqz, GOO.sq * 2.2); gooRipple([GOO.sqx, 0, GOO.sqz], GOO.sq * 0.6, 1.2); gooRipple([-GOO.sqx, 0, -GOO.sqz], GOO.sq * 0.6, 1.2); }
  GOO.sqT = T;
  // squeezing in quickly, rounding out a little slower
  GOO.sq += (T - GOO.sq) * (1 - Math.exp(-(T > GOO.sq ? 11 : 5) * h));
  if (GOO.sq < 1e-4) GOO.sq = 0;
}
let _bumpT = 0;
function bump(imp, nx, nz, it) {
  if (imp < 0.12) return;
  const r = GOO.rv;
  gooSquash(nx, 0, nz, -Math.min(imp, 1.6) * 1.5);
  gooRipple([-nx, -0.15, -nz], -Math.min(imp, 1.4) * 2.6, 0.75);
  if (imp > 0.3) GOO.face.squint = Math.min(1, imp * 1.2);
  if (GOO.t - _bumpT > 0.12) {
    _bumpT = GOO.t;
    SFX.play('boing', clamp(1.25 - Math.log10(r + 0.5) * 0.28, 0.45, 1.5), Math.min(1, imp));
    G.cam.shake = Math.min(1, G.cam.shake + imp * 0.35);
    const n = Math.round(3 + imp * 8);
    for (let i = 0; i < n; i++) {
      const a = Math.atan2(nz, nx) + Math.PI + rand(-1.1, 1.1);
      spawnPart({ x: GOO.x - nx * r * 0.9, y: GOO.cy + rand(-0.3, 0.5) * r, z: GOO.z - nz * r * 0.9, vx: Math.cos(a) * r * rand(0.5, 2), vy: r * rand(1.5, 4), vz: Math.sin(a) * r * rand(0.5, 2), s: r * rand(0.05, 0.11), col: GOO.color, life: 2.5, g: 9.8 * Math.sqrt(r / 0.3) * 0.6, splat: true });
    }
  }
  if (imp > 0.55 && G.stuck.length) knockOff(Math.min(3, Math.floor(imp * 2.5)), nx, nz);
}
// ---------- the magnet ----------
// Two zones round the goo. Inside its reach a thing is grabbed and leaps in (a strand of goo stretching to it and
// snapping); a thing much smaller than the goo just goes straight in. In the ring outside that, out to about twice
// the reach, things feel the pull first: small ones slide and hop toward the goo, big ones shiver and lean in, and
// people and animals are dragged back as they run. Roll away and they settle where they were left.
function magnetReach(it) {
  const reach = GOO.r * 0.55 * G.stats.magnet + 0.12, re = reach * clamp(1.55 - it.s / GOO.eatS, 0.35, 1);
  return [re, re * 2.2 + GOO.r * 0.15];
}
function magnetGap(it) {
  const rad = it.round ? it.hx : Math.min(it.hx, it.hz) + (Math.max(it.hx, it.hz) - Math.min(it.hx, it.hz)) * 0.35;
  return Math.hypot(it.x - GOO.x, it.z - GOO.z) - GOO.r - rad;
}
function magnet(dt) {
  const r = GOO.r, reach = r * 0.55 * G.stats.magnet + 0.12, x = GOO.x, z = GOO.z;
  const bands = r < 12 ? [0, 1, 2] : r < 200 ? [1, 2] : [2];
  nearItems(x, z, r + reach * 2.2 + r * 0.15 + 1, bands, _cands);
  let grabs = 0;
  G.tugMv.length = 0;
  for (const it of _cands) {
    // (skip one already on its way: a cup knocked off its table by the table going first, this same pass)
    if (it.st !== ST.idle || it.s > GOO.eatS || (it.noGrab && GOO.t < it.noGrab) || (it.mv && it.mv.fl && it.y > GOO.cy + r)) continue;   // (and not a bird flying over)
    const gap = magnetGap(it), [re, zo] = magnetReach(it);
    if (gap > zo) continue;
    if (gap > re) {
      if (it.s < r * SWALLOW) continue;
      if (it.mv) G.tugMv.push(it);
      else if (G.tug.length < MAX_TUG) startTug(it);
      continue;
    }
    if (it.s < r * SWALLOW) { swallow(it); continue; }
    if (grabs++ > 10) continue;
    grab(it);
  }
}
// a thing starts to feel the pull: out of its grid cell (it's drawn on its own while it moves)
function startTug(it) {
  leaveWorld(it);
  it.st = ST.tug;
  it.tug = { t: 0, ph: rand(0, TAU), y0: it.y, q0: Q.copy([0, 0, 0, 1], it.q), hop: 0 };
  G.tug.push(it);
}
const _ta = [0, 0, 0, 1];
// lean a thing's rotation toward the goo by an angle (about its base)
function leanToward(out, q0, dx, dz, ang) {
  const l = Math.hypot(dx, dz) || 1;
  Q.axisAngle(_ta, dz / l, 0, -dx / l, ang);
  return Q.mul(out, _ta, q0);
}
function updateTug(dt) {
  const L = G.tug;
  for (let i = L.length - 1; i >= 0; i--) {
    const it = L[i], T = it.tug;
    T.t += dt;
    const gap = magnetGap(it), [re, zo] = magnetReach(it);
    if (it.s <= GOO.eatS && gap <= re) { L[i] = L[L.length - 1]; L.pop(); it.y = T.y0; it.tug = null; grab(it); continue; }
    if (it.s > GOO.eatS || gap > zo * 1.3) {
      // let go: it settles upright where it was left
      L[i] = L[L.length - 1]; L.pop();
      it.y = T.y0; Q.copy(it.q, T.q0); it.tug = null; it.st = ST.idle; addStatic(it);
      continue;
    }
    const p = clamp(1 - (gap - re) / (zo - re), 0, 1), big = it.s / GOO.eatS, light = 1 - smoothstep(0.3, 0.85, big);
    const dx = GOO.x - it.x, dz = GOO.z - it.z, dl = Math.hypot(dx, dz) || 1;
    // small things slide in, faster as they near; a skittering hop on top
    const v = light * (GOO.r + 0.5 * it.s) * (0.6 + 4 * p * p) * Math.sqrt(G.stats.magnet);
    it.x += dx / dl * v * dt; it.z += dz / dl * v * dt;
    const w = 13 / Math.sqrt(Math.max(it.s, 0.1) / 0.3);
    it.y = T.y0 + it.h * 0.12 * light * (0.4 + p) * Math.abs(Math.sin(T.ph + T.t * w));
    // everything leans in and shivers; a building strains at its roots
    const shiver = 0.05 * Math.sin(T.t * 37 + T.ph) * (0.3 + p);
    const ang = it.bld || it.def.landmark || it.def.heavy ? (0.03 + 0.12 * p) + shiver * 0.6 : (0.12 + 0.5 * p) * (0.5 + 0.5 * light) + shiver;
    leanToward(it.q, T.q0, dx, dz, ang);
    if ((it.bld || it.def.landmark || it.def.heavy) && Math.random() < dt * 3 * p) dust(it);
  }
}
// people and animals in the ring: dragged toward the goo as they run, leaning back against it
function tugMovers(dt) {
  for (const it of G.tugMv) {
    if (it.st !== ST.idle) continue;
    const gap = magnetGap(it), [re, zo] = magnetReach(it);
    if (gap > zo || gap <= re) continue;
    const p = clamp(1 - (gap - re) / (zo - re), 0, 1), dx = GOO.x - it.x, dz = GOO.z - it.z, dl = Math.hypot(dx, dz) || 1;
    const v = (GOO.r + 0.5 * it.s) * (0.4 + 3 * p * p) * Math.sqrt(G.stats.magnet) * (it.mv.k === 'drive' ? 0.5 : 1);
    it.x += dx / dl * v * dt; it.z += dz / dl * v * dt;
    WORLD.mgrid.move(it);
    leanToward(it.q, it.q, dx, dz, (0.1 + 0.35 * p) + 0.05 * Math.sin(GOO.t * 31 + it.id) * (0.3 + p));
  }
}
function leaveWorld(it) {
  if (it.gk >= 0) WORLD.grids[it.def.band].remove(it);
  if (it.mk >= 0) WORLD.mgrid.remove(it);
  // whatever stood on it (a cup on a table, a crate on a pallet) tumbles off
  if (it.kids) {
    for (const k of it.kids) if (k.st === ST.idle && k.gk >= 0) { leaveWorld(k); k.st = ST.fly; k.vel = [rand(-0.6, 0.6), rand(0.3, 1.2), rand(-0.6, 0.6)]; G.debris.push(k); }
    it.kids = null;
  }
}
// small things go straight in: a little growth and a fleck
function swallow(it) {
  leaveWorld(it);
  it.st = ST.gone;
  grow(it.e);
  G.round.eaten++;
  missionEat(it);
  if (Math.random() < 0.2) SFX.play('pop', clamp(1.6 - Math.log10(GOO.r + 1) * 0.3, 0.6, 1.6), 0.35);
}
const _w = [0, 0, 0];
function grab(it) {
  leaveWorld(it);
  it.st = ST.fly;
  const r = GOO.r, cx = it.x, cy = it.y + it.h / 2, cz = it.z;
  V3.set(_w, cx - GOO.x, (cy - GOO.cy) + r * 0.35, cz - GOO.z); V3.norm(_w, _w);
  const ql = Q.conj([0, 0, 0, 1], GOO.q), dl = Q.rot([0, 0, 0], ql, _w);
  const big = it.s / GOO.eatS;
  it.fly = {
    t: 0, T: 0.22 + 0.2 * Math.sqrt(Math.hypot(cx - GOO.x, cz - GOO.z) / (r + 0.1)) + 0.35 * big,
    x0: cx, y0: cy, z0: cz, q0: Q.copy([0, 0, 0, 1], it.q), ax: V3.norm([0, 0, 0], [rand(-1, 1), rand(-1, 1), rand(-1, 1)]), spin: rand(3, 8) * (1 - big * 0.65),
    dl, lift: it.h * 0.4 + r * 0.3, bump: { d: [_w[0], _w[1], _w[2]], a: 0, k: 2 / Math.pow(clamp(it.s / (2 * r), 0.16, 0.6), 2) },
    // the strand of goo that shoots out to it and reels it in: how thick
    sw: clamp(it.s * 0.24, r * 0.06, r * 0.22), u: 0,
  };
  GOO.reach.push(it.fly.bump);
  if (it.mv && it.mv.k !== 'drive' && it.def.anim && it.def.anim.kind === 1) it.anim[1] = 11;
  G.fly.push(it);
  SFX.play('slurp', clamp(1.3 - big * 0.5, 0.6, 1.4), 0.5 + big * 0.5);
  if (it.def.snd === 'eek' && Math.random() < 0.5) SFX.play('eek', rand(0.9, 1.3));
}
const _p = [0, 0, 0], _t = [0, 0, 0], _o = [0, 0, 0], _qi = [0, 0, 0, 1], _qa = [0, 0, 0, 1];
function updateFly(dt) {
  const L = G.fly;
  for (let i = L.length - 1; i >= 0; i--) {
    const it = L[i], f = it.fly;
    f.t += dt;
    const u = Math.min(1, f.t / f.T), e = u * u * (1.5 - 0.5 * u);
    // the target: a point on the surface that turns with the ball
    Q.rot(_t, GOO.q, f.dl); V3.scale(_t, _t, GOO.rv * 0.97); gooDeform(_t, _t[0], _t[1], _t[2]);
    _t[0] += GOO.x; _t[1] += GOO.cy; _t[2] += GOO.z;
    const cx = f.x0 + (_t[0] - f.x0) * 0.25, cyy = Math.max(f.y0, _t[1]) + f.lift, cz = f.z0 + (_t[2] - f.z0) * 0.25;
    const a = (1 - e) * (1 - e), b = 2 * (1 - e) * e, c = e * e;
    _p[0] = a * f.x0 + b * cx + c * _t[0]; _p[1] = a * f.y0 + b * cyy + c * _t[1]; _p[2] = a * f.z0 + b * cz + c * _t[2];
    Q.axisAngle(_qa, f.ax[0], f.ax[1], f.ax[2], f.spin * f.t * (0.3 + e));
    Q.mul(_qi, _qa, f.q0);
    Q.copy(it.q, _qi);
    it.x = _p[0]; it.y = _p[1]; it.z = _p[2];
    // the goo reaches for it, and lets go as it lands
    const bm = f.bump; V3.set(bm.d, _p[0] - GOO.x, _p[1] - GOO.cy, _p[2] - GOO.z); V3.norm(bm.d, bm.d);
    bm.a = (0.1 + 0.22 * Math.min(1, it.s / (2 * GOO.r))) * smoothstep(0, 0.25, u) * (1 - smoothstep(0.7, 1, u));
    f.u = u;
    if (u >= 1) { L[i] = L[L.length - 1]; L.pop(); attach(it); }
  }
}
// in it goes: it sticks where it landed, the goo grows and ripples, and says gulp
function attach(it) {
  const f = it.fly, r0 = GOO.r;
  const ri = GOO.reach.indexOf(f.bump); if (ri >= 0) GOO.reach.splice(ri, 1);
  it.st = ST.stuck;
  const ql = Q.conj([0, 0, 0, 1], GOO.q), rel = it.s / Math.max(GOO.rv, 0.01);
  it.stk = { dl: f.dl, depth: 1 + 0.26 * Math.min(rel, 1.5), target: clamp(rand(0.25, 0.7) + rel * 0.18, 0.25, 0.85), qL: Q.mul([0, 0, 0, 1], ql, it.q), fade: 1, k: 0.55 * clamp(GOO.rv / it.s, 0.25, 2.5) };
  it.fly = null;
  G.stuck.push(it);
  grow(it.e);
  G.round.eaten++;
  missionEat(it);
  const big = Math.min(1.3, it.s / GOO.eatS);
  if (!G.round.biggest || it.s > G.round.biggest.s) G.round.biggest = it;
  Q.rot(_w, GOO.q, it.stk.dl);
  gooRipple(_w, 0.9 + big * 1.8, 0.45 + big * 0.35);
  gooSquash(_w[0], _w[1], _w[2], -0.25 - big * 0.6);
  GOO.face.mouth = Math.min(1, 0.45 + big * 0.7);
  if (GOO.t - G.round.lastGulp > 0.05) { G.round.lastGulp = GOO.t; SFX.play('gulp', clamp(1.45 - Math.log10(it.s + 0.3) * 0.35, 0.4, 1.6), 0.4 + big * 0.6); }
  if (it.def.snd && it.def.snd !== 'eek' && Math.random() < 0.5) SFX.play(it.def.snd, rand(0.9, 1.15), 0.5);
  if (it.bld || it.def.landmark || it.def.heavy) { SFX.play('crumble', clamp(1.2 - big * 0.4, 0.5, 1.2), 0.8); G.cam.shake = Math.min(1, G.cam.shake + 0.25 * big); dust(it); }
  // a few drops fly off
  for (let i = 0; i < 2 + big * 5; i++) spawnPart({ x: GOO.x + _w[0] * GOO.rv, y: GOO.cy + _w[1] * GOO.rv, z: GOO.z + _w[2] * GOO.rv, vx: (_w[0] + rand(-0.6, 0.6)) * GOO.rv * 2.5, vy: GOO.rv * rand(1, 3), vz: (_w[2] + rand(-0.6, 0.6)) * GOO.rv * 2.5, s: GOO.rv * rand(0.03, 0.07), col: GOO.color, life: 2, g: 9.8 * Math.sqrt(GOO.rv / 0.3) * 0.6, splat: true });
  uiGulp(it, r0);
}
// (a small goo grows faster for what it eats, so the first minute isn't a crawl: 2.4x at the start, 1x from 6 m;
// from 4 m up it grows less for what it eats, LATE_GROW of it from 10 m, so the biggest towers take a good round)
const LATE_GROW = 0.7;
function growK(d) { return K_GROW * (1 + 1.4 * (1 - smoothstep(0.6, 6, d))) * (1 - (1 - LATE_GROW) * smoothstep(4, 10, d)); }
function grow(e) {
  const r0 = GOO.r, d = 2 * r0;
  GOO.r = Math.cbrt(d * d * d + growK(d) * e * e * e) / 2;
  GOO.rvv += (GOO.r - r0) * 7;
  GOO.eatS = GOO.r * EAT_RATIO;
}
function dust(it) {
  const s = it.s;
  for (let i = 0; i < 10; i++) spawnPart({ x: it.x + rand(-0.4, 0.4) * s, y: rand(0.1, 0.5) * s, z: it.z + rand(-0.4, 0.4) * s, vx: rand(-1, 1) * s * 0.2, vy: s * rand(0.05, 0.25), vz: rand(-1, 1) * s * 0.2, s: s * rand(0.12, 0.25), col: [0.86, 0.84, 0.8], a: 0.55, life: rand(1, 1.8), g: 0, ground: false, fade: true, grow: s * 0.25, drag: 1.5 });
}
// ---------- what's stuck ----------
function updateStuck(dt) {
  const L = G.stuck;
  // too many to show: the smallest melt away first, as many as it takes
  let live = 0; for (const s of L) if (!s.stk.melt) live++;
  if (live > MAX_STUCK) { const c = L.filter(s => !s.stk.melt).sort((a, b) => a.s - b.s); for (let i = 0; i < live - MAX_STUCK; i++) c[i].stk.melt = true; }
  for (let i = L.length - 1; i >= 0; i--) {
    const it = L[i], k = it.stk;
    k.depth = damp(k.depth, k.target, k.k, dt);
    if (k.melt || it.s < GOO.rv * 0.055) k.fade = damp(k.fade, 0, 2.5, dt);
    if (k.fade < 0.03) { it.st = ST.gone; L[i] = L[L.length - 1]; L.pop(); }
  }
}
function stuckPose(it, out) {
  const k = it.stk;
  Q.rot(_p, GOO.q, k.dl); V3.scale(_p, _p, k.depth * GOO.rv); gooDeform(_p, _p[0], _p[1], _p[2]);
  Q.mul(_qi, GOO.q, k.qL);
  // (its centre is where it sits; its origin is at its base)
  V3.set(_o, 0, it.h / 2 * k.fade, 0); Q.rot(_o, _qi, _o);
  out[0] = GOO.x + _p[0] - _o[0]; out[1] = GOO.cy + _p[1] - _o[1]; out[2] = GOO.z + _p[2] - _o[2];
  return _qi;
}
function collectGooThings() {
  const o = [0, 0, 0];
  for (const it of G.stuck) { const q = stuckPose(it, o); pushItemPose(it, o[0], o[1], o[2], q, it.sc * it.stk.fade, true); }
  for (const it of G.fly) { V3.set(_o, 0, it.h / 2, 0); Q.rot(_o, it.q, _o); pushItemPose(it, it.x - _o[0], it.y - _o[1], it.z - _o[2], it.q, it.sc, true); }
  for (const it of G.debris) pushItemPose(it, it.x, it.y, it.z, it.q, it.sc, false);
  for (const it of G.tug) pushItemPose(it, it.x, it.y, it.z, it.q, it.sc, false);
  // the strands: out from the goo's surface to the thing's middle in the first part of the flight (it has hardly
  // moved yet), then reeling it in, a little thinner the further it reaches
  const c = GOO.color, ch = k => Math.round(clamp(c[k] * 0.85, 0, 1) * 255), col = -(ch(0) * 65536 + ch(1) * 256 + ch(2) + 1);
  for (const it of G.fly) {
    const f = it.fly;
    if (f.u > 0.92) continue;
    const d = f.bump.d, sx = GOO.x + d[0] * GOO.rv * 0.9, sy = GOO.cy + d[1] * GOO.rv * 0.9, sz = GOO.z + d[2] * GOO.rv * 0.9;
    let vx = it.x - sx, vy = it.y - sy, vz = it.z - sz;
    const full = Math.hypot(vx, vy, vz), len = full * smoothstep(0, 0.15, f.u);
    if (len < GOO.rv * 0.05) continue;
    vx /= full; vy /= full; vz /= full;
    const w = f.sw * clamp(1.15 - 0.35 * full / GOO.rv, 0.55, 1);
    // (the turn that takes +y to the strand's direction)
    let qx = vz, qz = -vx, qw = 1 + vy; const ql = Math.hypot(qx, qz, qw);
    if (ql < 1e-4) { qx = 1; qz = 0; qw = 0; } else { qx /= ql; qz /= ql; qw /= ql; }
    _sr[0] = sx; _sr[1] = sy; _sr[2] = sz; _sr[3] = 1; _sr[4] = qx; _sr[5] = 0; _sr[6] = qz; _sr[7] = qw;
    _sr[8] = w; _sr[9] = len; _sr[10] = w; _sr[11] = col; _sr[12] = 0; _sr[13] = 0; _sr[14] = 0; _sr[15] = 10;
    pushRecs(PROPS.strand, _sr, 0, 1);
  }
}
const _sr = new Float32Array(16);
// ---------- knocked loose ----------
function knockOff(n, nx, nz) {
  const cand = shuffle(G.stuck.filter(it => it.s < GOO.eatS * 0.8 && it.stk.fade > 0.9), Math.random, n).slice(0, n);
  const o = [0, 0, 0];
  for (const it of cand) {
    const q = stuckPose(it, o);
    G.stuck.splice(G.stuck.indexOf(it), 1);
    it.x = o[0]; it.y = Math.max(0.05, o[1]); it.z = o[2]; it.q = Q.copy([0, 0, 0, 1], q);
    const r = GOO.rv;
    it.vel = [nx * r * rand(2, 4) + rand(-1, 1) * r, r * rand(2, 4), nz * r * rand(2, 4) + rand(-1, 1) * r];
    it.st = ST.fly; it.noGrab = GOO.t + 1.5;
    // its worth goes back out with it
    const d = 2 * GOO.r; GOO.r = Math.max(G.stats.startR, Math.cbrt(Math.max(0.001, d * d * d - growK(d) * it.e * it.e * it.e)) / 2); GOO.eatS = GOO.r * EAT_RATIO;
    G.debris.push(it);
  }
  if (cand.length) SFX.play('pop', 0.8);
}
function updateDebris(dt) {
  const L = G.debris, g = 9.8 * Math.sqrt(Math.max(1, GOO.r / 0.3)) * 0.5;
  for (let i = L.length - 1; i >= 0; i--) {
    const it = L[i];
    it.vel[1] -= g * dt;
    it.x += it.vel[0] * dt; it.y += it.vel[1] * dt; it.z += it.vel[2] * dt;
    if (it.y <= 0) {
      it.y = 0;
      // land upright, facing where it was turned
      const f = Q.rot([0, 0, 0], it.q, [0, 0, 1]);
      it.yaw = Math.atan2(f[0], f[2]); Q.yaw(it.q, it.yaw);
      it.st = ST.idle; it.cy = it.h / 2;
      if (it.mv) { if (it.mv.k === 'drive') it.mv = { k: 'idle', flee: 0 }; else Object.assign(it.mv, { k: 'wander', hx: it.x, hz: it.z, tx: it.x, tz: it.z, R: 8, wait: 1 }); WORLD.mgrid.move(it); }
      else addStatic(it);
      L[i] = L[L.length - 1]; L.pop();
    }
  }
}
// ---------- the camera ----------
function camDirToBall() { const d = [G.cam.ex - GOO.x, G.cam.ey - GOO.cy, G.cam.ez - GOO.z]; return V3.norm(d, d); }
function updateCamera(dt) {
  const C = G.cam;
  // home: close and low, the goo looking at you; in play: high and back, zooming out as the goo grows
  const homeDist = GOO.rv * 6.2 + 0.4, playDist = camDistFor(GOO.rv);
  C.dist = damp(C.dist, playDist, 2.5, dt);
  const h = C.home = damp(C.home, G.state === 'home' ? 1 : 0, G.state === 'home' ? 3 : 2.2, dt);
  const dist = lerp(C.dist, homeDist, h), pitch = lerp(0.72, 0.3, h), yawOff = lerp(0, -0.35, h);
  // the intro swoop: from high over the city down to the goo
  let iD = 1, iP = 0;
  if (C.intro > 0) { C.intro = Math.max(0, C.intro - dt / 2.0); const e = C.intro * C.intro * (3 - 2 * C.intro); iD = 1 + e * 9; iP = e * 0.25; }
  // (in play the view looks a little ahead of the goo, so it sits low on the screen with the way ahead in view)
  C.x = damp(C.x, GOO.x + GOO.vx * 0.1, 7, dt); C.z = damp(C.z, GOO.z + GOO.vz * 0.1 - C.dist * 0.1 * (1 - h), 7, dt);
  const ty = GOO.cy * lerp(0.4, 1.1, h);
  const D = dist * iD, P = pitch + iP;
  C.shake = Math.max(0, C.shake - dt * 2.5);
  const sk = C.shake * C.shake * D * 0.02;
  // the gear screen: the whole view slides right (along the screen) so the goo sits in the space left of the panel
  const gz = C.gear = damp(C.gear || 0, G.gearOpen ? 1 : 0, 6, dt);
  const so = gz * D * Math.tan(C.fov / 2) * (R.w / R.h) * (C.gearShift || 0), rx = Math.cos(yawOff) * so, rz = -Math.sin(yawOff) * so;
  C.ex = C.x + rx + Math.sin(yawOff) * Math.cos(P) * D + rand(-sk, sk); C.ey = ty + Math.sin(P) * D + rand(-sk, sk); C.ez = C.z + rz + Math.cos(yawOff) * Math.cos(P) * D;
  setCamera([C.ex, C.ey, C.ez], [C.x + rx, ty + lerp(0, GOO.rv * 0.25, h), C.z + rz], C.fov);
}
// ---------- stars and the end ----------
function onStar(n) {
  SFX.play('star', 1 + n * 0.12);
  GOO.face.mouth = 1;
  gooSquash(0, 1, 0, 0.8);
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; spawnPart({ x: GOO.x, y: GOO.cy + GOO.rv, z: GOO.z, vx: Math.cos(a) * GOO.rv * 3, vy: GOO.rv * rand(3, 6), vz: Math.sin(a) * GOO.rv * 3, s: GOO.rv * 0.07, col: [1, 0.85, 0.25], life: 1.6, g: 9.8 * Math.sqrt(GOO.rv / 0.3) * 0.6 }); }
  uiStar(n);
  if (n === 3) portalHappy();
}
function roundCoins() {
  const R0 = G.round, D = R0.maxD;
  return Math.round(10 + Math.pow(D, 0.62) * 7 + R0.stars * 30);
}

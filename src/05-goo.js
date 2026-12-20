// ============================================================
// The goo ball: a soft, lumpy, sloshing jelly that rolls
// ============================================================
// Its surface is an icosphere (2,562 points) shaped on the CPU each frame from:
//   lumps   fixed bumps in the ball's own frame, so they roll round with it (the uneven roll)
//   ripples a wave on the surface: gulps and knocks start waves that run round the ball
//   reach   bulges that stretch out toward things being pulled in
//   stretch a springy squash-and-stretch (a 3x3 tensor) driven by speeding up, turning and hits
//   lean    the top lags behind the bottom when the ball speeds up or swerves (a springy shear)
//   ground  the bottom flattens on the ground and spreads a little, like a jelly sitting down
//   squeeze narrower across a gap it's pushing through, longer along it and taller (07-game.js)
const GOO = {
  ico: null, n: 0, nbrStart: null, nbr: null, lump: null, h: null, hv: null, verts: null, faceN: null,
  x: 0, y: 0, z: 0, vx: 0, vz: 0, r: 0.3, rv: 0.3, rvv: 0, cy: 0.3, q: [0, 0, 0, 1],
  u: [0, 0, 0], uv: [0, 0, 0], S: [0, 0, 0, 0, 0, 0], Sv: [0, 0, 0, 0, 0, 0], pvx: 0, pvz: 0,
  reach: [], eatS: 0.4, color: [0.42, 0.95, 0.35], t: 0,
  // the squeeze through a gap narrower than the goo (07-game.js, squeezeCheck): how much narrower (0 to SQ_MAX),
  // the squeeze it is heading for, and the direction across the gap
  sq: 0, sqT: 0, sqx: 1, sqz: 0,
  face: { dir: [0, 0.4, 0.9], right: [1, 0, 0], up: [0, 1, 0], blink: 0, blinkT: 2, mouth: 0, squint: 0, look: [0, 0] },
};
function gooInit() {
  const ico = icosphere(4), n = ico.n;
  GOO.ico = ico; GOO.n = n;
  // neighbour lists (for the ripple wave)
  const sets = Array.from({ length: n }, () => new Set());
  for (let i = 0; i < ico.idx.length; i += 3) {
    const a = ico.idx[i], b = ico.idx[i + 1], c = ico.idx[i + 2];
    sets[a].add(b); sets[a].add(c); sets[b].add(a); sets[b].add(c); sets[c].add(a); sets[c].add(b);
  }
  GOO.nbrStart = new Uint32Array(n + 1);
  const flat = [];
  for (let i = 0; i < n; i++) { GOO.nbrStart[i] = flat.length; for (const j of sets[i]) flat.push(j); }
  GOO.nbrStart[n] = flat.length; GOO.nbr = new Uint32Array(flat);
  GOO.lump = new Float32Array(n); GOO.h = new Float32Array(n); GOO.hv = new Float32Array(n);
  GOO.verts = new Float32Array(n * 6); GOO.acc = new Float32Array(n * 3);
  gooLumps(1);
}
// the lumps: a few soft bumps, in the ball's own frame
function gooLumps(seed) {
  const P = GOO.ico.pos, o = seed * 13.7;
  for (let i = 0; i < GOO.n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    GOO.lump[i] = 0.07 * vnoise3(x * 1.6 + o, y * 1.6 + 3.1, z * 1.6 - o) + 0.03 * vnoise3(x * 3.4 - o, y * 3.4 + o, z * 3.4 + 7.7);
  }
}
function gooReset(x, z, r) {
  Object.assign(GOO, { x, z, vx: 0, vz: 0, r, rv: r, rvv: 0, cy: r * 0.92, pvx: 0, pvz: 0, t: 0, eatS: r * EAT_RATIO, sq: 0, sqT: 0, sqx: 1, sqz: 0 });
  GOO.q = [0, 0, 0, 1]; GOO.u = [0, 0, 0]; GOO.uv = [0, 0, 0]; GOO.S = [0, 0, 0, 0, 0, 0]; GOO.Sv = [0, 0, 0, 0, 0, 0];
  GOO.h.fill(0); GOO.hv.fill(0); GOO.reach.length = 0;
  GOO.y = GOO.cy;
}
// ---------- impulses ----------
// a ripple: push the surface out (a > 0) or in round a world direction, over an angle
const _ql = [0, 0, 0, 1], _dl = [0, 0, 0];
function gooRipple(dir, a, width = 0.5) {
  Q.conj(_ql, GOO.q); Q.rot(_dl, _ql, dir);
  const P = GOO.ico.pos, c0 = Math.cos(width);
  for (let i = 0; i < GOO.n; i++) {
    const d = P[i * 3] * _dl[0] + P[i * 3 + 1] * _dl[1] + P[i * 3 + 2] * _dl[2];
    if (d > c0) { const f = (d - c0) / (1 - c0); GOO.hv[i] += a * f * f; }
  }
}
// a squash along a world direction (j < 0) or a stretch along it (j > 0)
function gooSquash(nx, ny, nz, j) {
  const S = GOO.Sv;
  S[0] += j * (nx * nx - 1 / 3); S[1] += j * (ny * ny - 1 / 3); S[2] += j * (nz * nz - 1 / 3);
  S[3] += j * nx * ny; S[4] += j * nx * nz; S[5] += j * ny * nz;
}
// ---------- one step of the jelly's springs ----------
function gooStep(dt, ax, az, vmax) {
  // the lean: the top lags behind when the ball speeds up (acceleration measured against its top speed)
  // (the push is softly capped, so a hard turn sloshes about as far as before, only sooner)
  const an = 1 / Math.max(0.5, vmax * 3.2), kU = 150, cU = 5.0, gU = 0.42, Lu = 0.8;
  let fx = -ax * an * gU, fz = -az * an * gU;
  const fm = Math.hypot(fx, fz);
  if (fm > 1e-6) { const sc = Lu * Math.tanh(fm / Lu) / fm; fx *= sc; fz *= sc; }
  GOO.uv[0] += (-kU * GOO.u[0] - cU * GOO.uv[0] + fx * kU) * dt;
  GOO.uv[2] += (-kU * GOO.u[2] - cU * GOO.uv[2] + fz * kU) * dt;
  GOO.uv[1] += (-kU * GOO.u[1] - cU * GOO.uv[1]) * dt;
  for (let k = 0; k < 3; k++) GOO.u[k] += GOO.uv[k] * dt;
  const um = Math.hypot(GOO.u[0], GOO.u[2]);
  if (um > 1.1) { const sc = 1.1 / um; GOO.u[0] *= sc; GOO.u[2] *= sc; GOO.uv[0] *= sc; GOO.uv[2] *= sc; }
  // squash and stretch: squashed along hard acceleration, a touch stretched along fast motion, and a slow breath
  const am = Math.hypot(ax, az) * an, sp = Math.hypot(GOO.vx, GOO.vz) / Math.max(0.5, vmax);
  const T = [0, 0, 0, 0, 0, 0];
  if (am > 1e-4) { const nx = ax * an / am, nz = az * an / am, j = -0.15 * Math.min(am, 2.2); T[0] += j * (nx * nx - 1 / 3); T[1] += j * (-1 / 3); T[2] += j * (nz * nz - 1 / 3); T[4] += j * nx * nz; }
  if (sp > 0.05) { const vl = Math.hypot(GOO.vx, GOO.vz), nx = GOO.vx / vl, nz = GOO.vz / vl, j = 0.06 * Math.min(sp, 1.2); T[0] += j * (nx * nx - 1 / 3); T[1] += j * (-1 / 3); T[2] += j * (nz * nz - 1 / 3); T[4] += j * nx * nz; }
  T[1] += 0.012 * Math.sin(GOO.t * 2.3); T[0] -= 0.006 * Math.sin(GOO.t * 2.3); T[2] -= 0.006 * Math.sin(GOO.t * 2.3);
  const kS = 260, cS = 5.6;
  for (let k = 0; k < 6; k++) { GOO.Sv[k] += (-kS * (GOO.S[k] - T[k]) - cS * GOO.Sv[k]) * dt; GOO.S[k] += GOO.Sv[k] * dt; GOO.S[k] = clamp(GOO.S[k], -0.45, 0.45); }
  // the ripple wave
  const h = GOO.h, hv = GOO.hv, st = GOO.nbrStart, nb = GOO.nbr, c2 = 900, kH = 26, dH = 3.4;
  for (let i = 0; i < GOO.n; i++) {
    let s = 0; const a = st[i], b = st[i + 1];
    for (let k = a; k < b; k++) s += h[nb[k]];
    hv[i] += (c2 * (s / (b - a) - h[i]) - kH * h[i] - dH * hv[i]) * dt;
  }
  for (let i = 0; i < GOO.n; i++) { h[i] += hv[i] * dt; if (h[i] > 0.35) h[i] = 0.35; else if (h[i] < -0.3) h[i] = -0.3; }
  // the size swells toward the true size with a little overshoot
  GOO.rvv += (70 * (GOO.r - GOO.rv) - 10 * GOO.rvv) * dt;
  GOO.rv += GOO.rvv * dt;
  GOO.rv = Math.max(GOO.rv, GOO.r * 0.6);
}
// ---------- shaping the surface ----------
// a point of the ball (a direction from its centre times a radius) moved by the stretch and the lean, as the
// surface is: the things stuck in the goo move with it
function gooDeform(out, px, py, pz) {
  const S = GOO.S, rv = GOO.rv, sq = GOO.sq;
  // squeezed through a gap: narrower across it, longer along it and taller, the same amount of goo
  if (sq > 1e-4) {
    const f = 1 - sq, g = 1 / Math.sqrt(f), ax = GOO.sqx, az = GOO.sqz, a = px * ax + pz * az;
    px = (px - a * ax) * g + a * f * ax; pz = (pz - a * az) * g + a * f * az; py *= g;
  }
  const x = px + S[0] * px + S[3] * py + S[4] * pz, y = py + S[3] * px + S[1] * py + S[5] * pz, z = pz + S[4] * px + S[5] * py + S[2] * pz;
  const w = clamp((py / rv + 1) / 2, 0, 1.2), ww = w * w * rv;
  out[0] = x + GOO.u[0] * ww; out[1] = y + GOO.u[1] * ww; out[2] = z + GOO.u[2] * ww;
  return out;
}
const _pd = [0, 0, 0], _pw = [0, 0, 0];
function gooShape() {
  const P = GOO.ico.pos, n = GOO.n, V = GOO.verts, q = GOO.q, rv = GOO.rv, R = GOO.reach;
  let minY = 1e9;
  for (let i = 0; i < n; i++) {
    V3.set(_pw, P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); Q.rot(_pw, q, _pw);
    let rad = 1 + GOO.lump[i] + GOO.h[i];
    for (let k = 0; k < R.length; k++) { const e = R[k], d = _pw[0] * e.d[0] + _pw[1] * e.d[1] + _pw[2] * e.d[2]; if (d > 0.6) rad += e.a * Math.exp((d - 1) * e.k); }
    gooDeform(_pd, _pw[0] * rad * rv, _pw[1] * rad * rv, _pw[2] * rad * rv);
    V[i * 6] = _pd[0]; V[i * 6 + 1] = _pd[1]; V[i * 6 + 2] = _pd[2];
    if (_pd[1] < minY) minY = _pd[1];
  }
  // sit on the ground: the centre high enough that the lowest point just sinks in, the bottom spread flat
  const sag = rv * 0.07, cyT = -minY - sag;
  GOO.cy = GOO.cy + (cyT - GOO.cy) * 0.35;
  const cy = GOO.cy;
  for (let i = 0; i < n; i++) {
    const y = V[i * 6 + 1];
    if (y + cy < 0) { const pen = -(y + cy), k = 1 + pen / rv * 0.85; V[i * 6 + 1] = -cy + pen * 0.04; V[i * 6] *= k; V[i * 6 + 2] *= k; }
  }
  // normals: each face's area-weighted normal summed into its corners
  const A = GOO.acc, I = GOO.ico.idx;
  A.fill(0);
  for (let f = 0; f < I.length; f += 3) {
    const a = I[f] * 6, b = I[f + 1] * 6, c = I[f + 2] * 6;
    const ux = V[b] - V[a], uy = V[b + 1] - V[a + 1], uz = V[b + 2] - V[a + 2], vx = V[c] - V[a], vy = V[c + 1] - V[a + 1], vz = V[c + 2] - V[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const k of [I[f], I[f + 1], I[f + 2]]) { A[k * 3] += nx; A[k * 3 + 1] += ny; A[k * 3 + 2] += nz; }
  }
  for (let i = 0; i < n; i++) { const x = A[i * 3], y = A[i * 3 + 1], z = A[i * 3 + 2], l = Math.hypot(x, y, z) || 1; V[i * 6 + 3] = x / l; V[i * 6 + 4] = y / l; V[i * 6 + 5] = z / l; }
}
// ---------- the face ----------
// two big eyes and a mouth on the surface, turned between the camera and the way the ball is going
function gooFace(dt, camDir) {
  const F = GOO.face, sp = Math.hypot(GOO.vx, GOO.vz), vm = Math.max(0.01, sp);
  const mx = sp > 0.05 ? GOO.vx / vm : 0, mz = sp > 0.05 ? GOO.vz / vm : 0, k = Math.min(1, sp / (GOO.r * 2 + 0.5));
  const tx = camDir[0] * (1 - k * 0.55) + mx * k * 0.9, ty = camDir[1] * 0.55 + 0.25, tz = camDir[2] * (1 - k * 0.55) + mz * k * 0.9;
  const tl = Math.hypot(tx, ty, tz);
  for (let i = 0; i < 3; i++) F.dir[i] = damp(F.dir[i], [tx, ty, tz][i] / tl, 6, dt);
  // (never let a bad frame leave the face pointing nowhere)
  if (!(Math.abs(F.dir[0]) + Math.abs(F.dir[1]) + Math.abs(F.dir[2]) > 1e-3)) { F.dir[0] = 0; F.dir[1] = 0.3; F.dir[2] = 1; }
  V3.norm(F.dir, F.dir);
  V3.cross(F.right, [0, 1, 0], F.dir); V3.norm(F.right, F.right);
  V3.cross(F.up, F.dir, F.right);
  // blinks, the mouth closing after a gulp, the squint after a knock
  F.blinkT -= dt;
  if (F.blinkT < 0) { F.blink = 1; F.blinkT = rand(2, 5); }
  F.blink = Math.max(0, F.blink - dt * 7);
  F.mouth = damp(F.mouth, 0, 5, dt);
  F.squint = Math.max(0, F.squint - dt * 1.6);
}

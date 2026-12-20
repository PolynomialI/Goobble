// ============================================================
// The jungle: an island of forest, trails and a river, from an explorers' camp up to the volcano
// ============================================================
// The same island and grid as the city: CITY keeps the grid, and its cells make the small things near the goo as the
// city's blocks do (genJungleTiny). The ground is painted from a map drawn here (JUNGLE.tex, read by the ground
// shader): trails (red), the river (green), rock (blue), clearings (alpha).
// The biggest things are north: hills, cliffs and the mountains round the volcano by the north coast. Round them,
// ruins among giant trees; then deep jungle; then lowland jungle, villages and the beach. The start is an explorers'
// camp somewhere new each round in the lowland ring; the trails lead from it to the villages, the ruins and the
// landmarks.
const JUNGLE = { pk: [0, -540], N: 512, x0: -1100, z0: -1100, size: 2200, tex: null, occ: null, gap: null, gapStamp: 0, river: [], lms: [], sites: [] };
const JZ = { lowland: 1, deep: 2, ruins: 3, high: 4 };

// ---------- the ground map ----------
function jTexel(x, z) {
  const N = JUNGLE.N, i = Math.floor((x - JUNGLE.x0) / JUNGLE.size * N), j = Math.floor((z - JUNGLE.z0) / JUNGLE.size * N);
  return i < 0 || j < 0 || i >= N || j >= N ? -1 : (i + j * N) * 4;
}
// 0 to 1: ch 0 trail, 1 river, 2 rock, 3 clearing
function jAt(x, z, ch) { const k = jTexel(x, z); return k < 0 ? 0 : JUNGLE.tex[k + ch] / 255; }
// paint a channel along a polyline: full within w of it, fading out over the next fade metres (a disc: one point)
function jLine(pts, ch, w, fade, val = 1) {
  const T = JUNGLE.tex, N = JUNGLE.N, k = JUNGLE.size / N, X0 = JUNGLE.x0, Z0 = JUNGLE.z0, R = w + fade;
  for (let s = 0; s < Math.max(1, pts.length - 1); s++) {
    const [ax, az] = pts[s], [bx, bz] = pts[Math.min(s + 1, pts.length - 1)];
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - R - X0) / k)), i1 = Math.min(N - 1, Math.ceil((Math.max(ax, bx) + R - X0) / k));
    const j0 = Math.max(0, Math.floor((Math.min(az, bz) - R - Z0) / k)), j1 = Math.min(N - 1, Math.ceil((Math.max(az, bz) + R - Z0) / k));
    const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = X0 + (i + 0.5) * k, z = Z0 + (j + 0.5) * k, t = clamp(((x - ax) * dx + (z - az) * dz) / L2, 0, 1);
      const d = Math.hypot(x - ax - dx * t, z - az - dz * t);
      if (d > R) continue;
      const v = 255 * val * (1 - smoothstep(w, R, d)), o = (i + j * N) * 4 + ch;
      if (v > T[o]) T[o] = v;
    }
  }
}
function jDisc(x, z, r, fade, ch, val = 1) { jLine([[x, z]], ch, r, fade, val); }
// a winding line between two points (a trail), its ends exact
function jPath(ax, az, bx, bz, rng, wig = 0.14) {
  const L = Math.hypot(bx - ax, bz - az) || 1, n = Math.max(2, Math.round(L / 10)), nx = -(bz - az) / L, nz = (bx - ax) / L;
  const p1 = rng.r(0, TAU), p2 = rng.r(0, TAU), a1 = L * wig * rng.r(0.4, 1), a2 = L * wig * 0.3 * rng.r(0.4, 1), pts = [];
  for (let k = 0; k <= n; k++) {
    const t = k / n, off = Math.sin(Math.PI * t) * (a1 * Math.sin(TAU * t + p1) + a2 * Math.sin(3 * TAU * t + p2));
    pts.push([ax + (bx - ax) * t + nx * off, az + (bz - az) * t + nz * off]);
  }
  return pts;
}

// ---------- where things may go ----------
// (a coarse map of the ground taken, 2 m a square, so things don't stand in each other)
const OCC_M = 2, OCC_N = 1100;
function occRange(x, z, r, fn) {
  const i0 = Math.max(0, Math.floor((x - r - JUNGLE.x0) / OCC_M)), i1 = Math.min(OCC_N - 1, Math.floor((x + r - JUNGLE.x0) / OCC_M));
  const j0 = Math.max(0, Math.floor((z - r - JUNGLE.z0) / OCC_M)), j1 = Math.min(OCC_N - 1, Math.floor((z + r - JUNGLE.z0) / OCC_M));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const cx = JUNGLE.x0 + (i + 0.5) * OCC_M - x, cz = JUNGLE.z0 + (j + 0.5) * OCC_M - z;
    if (cx * cx + cz * cz <= (r + 1) * (r + 1) && fn(i + j * OCC_N)) return true;
  }
  return false;
}
function occFree(x, z, r) { const O = JUNGLE.occ; return !occRange(x, z, r, k => O[k] !== 0); }
function occMark(x, z, r) { const O = JUNGLE.occ; occRange(x, z, Math.max(0.5, r - 1), k => { O[k] = 1; return false; }); }
// free ground: on the island, off the river, the trails and the clearings (unless o says so), clear of the
// landmarks and of what is already down
function jFree(x, z, r, o = {}) {
  if (islandD(x, z) > (o.coast || 0.95)) return false;
  if (!o.water && jAt(x, z, 1) > 0.1) return false;
  if (!o.trail && jAt(x, z, 0) > 0.15) return false;
  if (!o.clear && jAt(x, z, 3) > 0.3) return false;
  for (const L of JUNGLE.lms) if ((x - L.x) ** 2 + (z - L.z) ** 2 < (L.r + r) ** 2) return false;
  return occFree(x, z, r);
}
function jRad(def, sc) { const c = PROPS[def].col; return (c.r !== undefined ? c.r : Math.max(c.hx, c.hz)) * sc; }
// (room for the goo between things it can't eat yet, as the city's streets give it: two things that block leave a gap
// between them of GAP_K times the smaller one's size. Too small to eat that one, the goo is under 1.6 times its size
// wide, and squeezed to half (SQ_MAX) it fits. A hash of 16 m squares: each blocker is in every square its reach
// touches, its reach its own outline plus GAP_K times its size.)
const GAP_K = 0.9, GAP_S = 2, GAP_M = 16, GAP_N = Math.ceil(2200 / GAP_M);
function gapRad(def, sc) { const c = PROPS[def].col; return (c.r !== undefined ? c.r : Math.hypot(c.hx, c.hz)) * sc; }
function gapCells(x, z, R, fn) {
  const i0 = Math.max(0, Math.floor((x - R - JUNGLE.x0) / GAP_M)), i1 = Math.min(GAP_N - 1, Math.floor((x + R - JUNGLE.x0) / GAP_M));
  const j0 = Math.max(0, Math.floor((z - R - JUNGLE.z0) / GAP_M)), j1 = Math.min(GAP_N - 1, Math.floor((z + R - JUNGLE.z0) / GAP_M));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (fn(i + j * GAP_N)) return true;
  return false;
}
function gapFree(x, z, r, s) {
  const H = JUNGLE.gap, st = ++JUNGLE.gapStamp;
  return !gapCells(x, z, r + GAP_K * s, k => {
    const c = H[k];
    if (c) for (const b of c) {
      if (b.st === st) continue;
      b.st = st;
      const need = r + b.r + GAP_K * Math.min(s, b.s);
      if ((b.x - x) ** 2 + (b.z - z) ** 2 < need * need) return true;
    }
    return false;
  });
}
function gapMark(x, z, r, s) { const b = { x, z, r, s, st: 0 }, H = JUNGLE.gap; gapCells(x, z, r + GAP_K * s, k => { (H[k] || (H[k] = [])).push(b); return false; }); }
// put a thing down if its ground is free (o: sc, yaw, pad, gap (keep the goo's gap to what blocks), and jFree's and
// scatter's options)
function jPut(def, x, z, rng, o = {}) {
  const sc = o.sc || 1, r = jRad(def, sc) + (o.pad || 0), D = PROPS[def], s = D.s * sc, blocks = s >= GAP_S && !D.mover;
  if (!o.force && !jFree(x, z, r, o)) return null;
  if (blocks && o.gap && !o.force && !gapFree(x, z, gapRad(def, sc), s)) return null;
  occMark(x, z, r);
  if (blocks) gapMark(x, z, gapRad(def, sc), s);
  return scatter(def, x, z, rng, o);
}
// a cell's small things to make later (genJungleTiny): fruit under a tree, mushrooms by a log ...
function jSpot(k, x, z) {
  const { P, NX, NZ, X0, Z0 } = CITY, i = clamp(Math.floor((x - X0) / P), 0, NX - 1), j = clamp(Math.floor((z - Z0) / P), 0, NZ - 1);
  CITY.blocks[i + j * NX].spots.push({ k, x, z });
}
function jZone(x, z) {
  const d = Math.hypot(x - JUNGLE.pk[0], (z - JUNGLE.pk[1]) * 0.95) + vnoise3(x * 0.006, z * 0.006, 3.7) * 70;
  return d < 260 ? JZ.high : d < 520 ? JZ.ruins : d < 760 ? JZ.deep : JZ.lowland;
}
// a weighted pick: [[name, weight, sc0, sc1], ...] (name null: nothing there)
function jPick(T, rng) {
  let sum = 0; for (const e of T) sum += e[1];
  let u = rng.r(0, sum);
  for (const e of T) { if ((u -= e[1]) <= 0) return e; }
  return T[T.length - 1];
}

function genJungle(seed = 1) {
  const { P, NX, NZ, X0, Z0 } = CITY, pk = JUNGLE.pk;
  CITY.seed = seed; CITY.map = 'jungle';
  worldReset(X0 - 400, Z0 - 400, NX * P + 800, NZ * P + 800);
  CITY.blocks = []; CITY.noRoad = []; CITY.walks = new Map(); CITY.typeTex = new Uint8Array(NX * NZ); CITY.roads = []; CITY.juncs = []; CITY.lanes = [];
  const R = RNG(seed * 7919 + 23); JUNGLE.N = 512; const N = JUNGLE.N;
  JUNGLE.tex = new Uint8Array(N * N * 4); JUNGLE.occ = new Uint8Array(OCC_N * OCC_N); JUNGLE.gap = new Array(GAP_N * GAP_N); JUNGLE.gapStamp = 0; JUNGLE.lms = []; JUNGLE.sites = [];
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const x0 = X0 + i * P, z0 = Z0 + j * P, cx = x0 + P / 2, cz = z0 + P / 2;
    CITY.blocks.push({ i, j, x0, z0, x1: x0 + P, z1: z0 + P, cx, cz, type: islandD(cx, cz) < 1.03 ? jZone(cx, cz) : -1, tiny: false, spots: [] });
  }

  // the landmarks: the volcano by the north coast, the mountains and the falls round it, the great temple among the
  // ruins, the giant tree and the stone head out in the jungle for the middle of a round (mirrored east-west half
  // the time, each a little off its place)
  const mx = R.chance(0.5) ? 1 : -1, jit = () => R.r(-30, 30);
  const LMS = [
    { def: 'lm_volcano', x: 0, z: -880, r: 150 }, { def: 'lm_mount2', x: -360 * mx, z: -700, r: 125 }, { def: 'lm_falls', x: 390 * mx, z: -650, r: 70 },
    { def: 'lm_mount', x: -110 * mx, z: -410, r: 85 }, { def: 'lm_temple', x: 290 * mx, z: -300, r: 52 },
    { def: 'lm_bigtree', x: -510 * mx, z: -110, r: 42 }, { def: 'lm_head', x: 470 * mx, z: 130, r: 22 },
  ];
  for (const L of LMS) if (L.def !== 'lm_volcano') { L.x += jit(); L.z += jit(); }
  JUNGLE.lms = LMS;
  const LM = n => LMS.find(L => L.def === n);

  // rock: the highlands, and round the mountains' feet
  const T = JUNGLE.tex, k = JUNGLE.size / N;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = JUNGLE.x0 + (i + 0.5) * k, z = JUNGLE.z0 + (j + 0.5) * k;
    const d = Math.hypot(x - pk[0], (z - pk[1]) * 0.95) + vnoise3(x * 0.012, z * 0.012, 1.3) * 60;
    T[(i + j * N) * 4 + 2] = 255 * (1 - smoothstep(170, 300, d));
  }
  for (const L of LMS) if (/mount|volcano|falls/.test(L.def)) jDisc(L.x, L.z, L.r * 1.05, 40, 2);

  // the river: from the pool under the falls, winding out to the sea
  const F = LM('lm_falls');
  let rx = F.x, rz = F.z + 60, ra = 0;
  const riv = [[rx, rz]];
  for (let s = 0; s < 260 && islandD(rx, rz) < 1.04; s++) {
    const away = Math.atan2(rx - pk[0], rz - pk[1]), da = ((away - ra + Math.PI) % TAU + TAU) % TAU - Math.PI;
    ra += da * 0.07 + R.r(-0.24, 0.24);
    rx += Math.sin(ra) * 12; rz += Math.cos(ra) * 12; riv.push([rx, rz]);
  }
  JUNGLE.river = riv;
  jLine(riv, 1, 9, 8);
  const riverD = (x, z) => { let m = 1e9; for (const p of riv) m = Math.min(m, (p[0] - x) ** 2 + (p[1] - z) ** 2); return Math.sqrt(m); };

  // the places: the camp (the start), villages, ruins, glades
  const dpk = (x, z) => Math.hypot(x - pk[0], z - pk[1]);
  const lmClear = (x, z, pad) => LMS.every(L => Math.hypot(x - L.x, z - L.z) > L.r + pad);
  const site = (d0, d1, sep, list, rivMin, coast = 0.84) => {
    for (let t = 0; t < 400; t++) {
      const x = R.r(-950, 950), z = R.r(-1050, 1050), d = dpk(x, z);
      if (d < d0 || d > d1 || islandD(x, z) > coast || !lmClear(x, z, 90) || riverD(x, z) < rivMin) continue;
      if (list.some(s => Math.hypot(s.x - x, s.z - z) < sep)) continue;
      return { x, z };
    }
    return null;
  };
  const camp = site(720, 1080, 0, [], 110) || { x: 0, z: 560 };
  const villages = [], ruins = [], glades = [];
  for (let n = 0; n < 5; n++) { const s = site(560, 1200, 240, [camp, ...villages], 40); if (s) villages.push(s); }
  for (let n = 0; n < 6; n++) { const s = site(280, 780, 190, [camp, ...villages, ...ruins], 35); if (s) ruins.push(s); }
  for (let n = 0; n < 14; n++) { const s = site(480, 1400, 120, [camp, ...villages, ...ruins, ...glades], 30, 0.9); if (s) glades.push(Object.assign(s, { r: R.r(12, 24) })); }
  JUNGLE.sites = { camp, villages, ruins, glades };

  // the trails: the places joined up (each to its nearest already joined, then a few more), and on to the ruins'
  // landmarks
  const nodes = [camp, ...villages, ...ruins, ...['lm_head', 'lm_bigtree', 'lm_temple', 'lm_mount'].map(LM)];
  const inT = [nodes[0]], out = nodes.slice(1), links = [];
  while (out.length) {
    let best = null, bd = 1e9;
    for (const a of inT) for (const b of out) { const d = Math.hypot(a.x - b.x, a.z - b.z); if (d < bd) { bd = d; best = [a, b]; } }
    links.push(best); inT.push(best[1]); out.splice(out.indexOf(best[1]), 1);
  }
  for (let n = 0; n < 4; n++) { const a = R.pick(nodes), b = R.pick(nodes); if (a !== b && Math.hypot(a.x - b.x, a.z - b.z) < 480 && !links.some(l => (l[0] === a && l[1] === b) || (l[0] === b && l[1] === a))) links.push([a, b]); }
  for (const [a, b] of links) jLine(jPath(a.x, a.z, b.x, b.z, R), 0, 2.2, 1.6);

  // clearings
  jDisc(camp.x, camp.z, 44, 14, 3);
  for (const v of villages) jDisc(v.x, v.z, 30, 10, 3);
  for (const r of ruins) { jDisc(r.x, r.z, 30, 10, 3); jDisc(r.x, r.z, 13, 6, 2, 0.8); }
  for (const g of glades) jDisc(g.x, g.z, g.r, 8, 3);
  for (const n of ['lm_head', 'lm_bigtree', 'lm_temple']) { const L = LM(n); jDisc(L.x, L.z, L.r + 16, 12, 3); }

  // ---------- the things ----------
  for (const L of LMS) { const it = addStatic(mkItem(PROPS[L.def], L.x, L.z, L.def === 'lm_falls' ? 0 : R.r(-0.4, 0.4), 1)); it.landmark = true; gapMark(L.x, L.z, gapRad(L.def, 1), PROPS[L.def].s); }
  jCamp(camp, R);
  for (const v of villages) jVillage(v, R, riverD(v.x, v.z) < 70);
  for (const r of ruins) jRuin(r, R);
  for (const g of glades) for (let n = 0; n < 5; n++) { const a = R.r(0, TAU), d = R.r(0, g.r * 0.8); jSpot('glade', g.x + Math.cos(a) * d, g.z + Math.sin(a) * d); }
  jLandmarkPlazas(LM, R);
  jWild(R);
  jShore(R);
  jRiverLife(riv, R);
  jAnimals(R);
}

// ---------- the explorers' camp: where the goo starts ----------
// Tents in an arc round a campfire, explorers sitting by it on logs, the jeep and its crates, fruit, parrots on the
// ground, monkeys at the edge of the trees. The goo starts at one of six spots in it.
function jCamp(c, rng) {
  const cx = c.x, cz = c.z, keep = [];
  const st = rng.pick([[0, 9], [-12, 5], [12, -5], [4, 20], [-17, -13], [16, 15]]), sx = cx + st[0], sz = cz + st[1];
  // (the goo's spot is kept clear)
  occMark(sx, sz, 2.5);
  const put = (def, x, z, o = {}) => jPut(def, x, z, rng, Object.assign({ clear: true, trail: true }, o));
  // the fire: logs round it to sit on, explorers on them
  scatter('campfire', cx, cz, rng, { yaw: 0 }); occMark(cx, cz, 1);
  for (let n = 0; n < 3; n++) {
    // (a log along the circle round the fire: its length is its own x; its z points in at the fire)
    const a = n / 3 * TAU + 0.5, lx = cx + Math.cos(a) * 3.1, lz = cz + Math.sin(a) * 3.1, yaw = -a - Math.PI / 2;
    put('log', lx, lz, { yaw, force: true });
    for (const off of [-0.6, 0.6]) if (rng.chance(0.7)) { const [px, pz] = toWorld(lx, lz, yaw, off, 0.12); place('explorer', px, pz, Math.atan2(cx - px, cz - pz), rng, { sit: { y0: -0.28, pose: 0, seat: null } }); }
  }
  // tents in an arc on the far side, each with its lantern and pack
  const t0 = rng.r(0, TAU);
  for (let n = 0; n < 5; n++) {
    const a = t0 + (n - 2) * 0.5, x = cx + Math.cos(a) * 16, z = cz + Math.sin(a) * 16, yaw = Math.atan2(cx - x, cz - z);
    if (!put('tent', x, z, { yaw, pad: 0.5 })) continue;
    jSpot('camp', x + Math.sin(yaw) * 2.4, z + Math.cos(yaw) * 2.4);
    put('barrel', ...toWorld(x, z, yaw, 1.8, 1.2), { yaw: rng.r(0, TAU) });
  }
  // the jeep across the clearing from the tents, crates and barrels by it
  { const a = t0 + Math.PI + rng.r(-0.4, 0.4), x = cx + Math.cos(a) * 22, z = cz + Math.sin(a) * 22, yaw = a + Math.PI / 2;
    put('jeep', x, z, { yaw, pad: 0.5 });
    for (let n = 0; n < 4; n++) { const cr = put('crate', ...toWorld(x, z, yaw, -2.2 + (n % 2) * 0.8, -2.6 - (n >> 1) * 0.8), { yaw }); if (cr && n < 2) onTop(cr, 'crate', 0, 0, 0.7, rng); }
    for (let n = 0; n < 3; n++) put('barrel', ...toWorld(x, z, yaw, 2.2 + n * 0.75, -2.4), {});
    jSpot('camp', x, z - 3); }
  // the map table and the cook's table, chairs round them, things on them; supplies on pallets
  for (const [lx, lz, things] of [[8, 6, ['book', 'lantern', 'cup']], [-9, -6, ['canteen', 'cup', 'claypot']]]) {
    const tb = put('table', cx + lx, cz + lz, { yaw: rng.r(0, TAU) });
    if (!tb) continue;
    things.forEach((t, i) => onTop(tb, t, -0.22 + i * 0.22, rng.r(-0.15, 0.15), 0.75, rng));
    for (let n = 0; n < 3; n++) { const a = n / 3 * TAU + rng.r(-0.3, 0.3); put('chair', ...toWorld(tb.x, tb.z, 0, Math.cos(a) * 0.85, Math.sin(a) * 0.85), { yaw: Math.atan2(-Math.cos(a), -Math.sin(a)) }); }
    jSpot('camp', tb.x, tb.z);
  }
  { const a = t0 + Math.PI * 0.5, x = cx + Math.cos(a) * 12, z = cz + Math.sin(a) * 12;
    for (let n = 0; n < 2; n++) { const pl = put('pallet', x + n * 1.5, z, { yaw: 0 }); if (pl) { onTop(pl, 'crate', -0.2, 0, 0.15, rng); onTop(pl, 'basket', 0.35, 0.1, 0.15, rng); } }
    jSpot('camp', x, z + 1.5); }
  // explorers about the camp, parrots and toucans on the ground, monkeys at the edge
  for (let n = 0; n < 7; n++) { const a = rng.r(0, TAU), d = rng.r(6, 26); place('explorer', cx + Math.cos(a) * d, cz + Math.sin(a) * d, rng.r(0, TAU), rng, { wander: 14 }); }
  for (let n = 0; n < 10; n++) place(rng.pick(['parrot', 'parrot', 'parrot2']), cx + rng.r(-6, 6) + 9, cz + rng.r(-5, 5) - 6, rng.r(0, TAU), rng, { home: 2 });
  for (let n = 0; n < 2; n++) place('toucan', cx - 10 + n, cz + 12, rng.r(0, TAU), rng, { home: 2 });
  for (let n = 0; n < 5; n++) { const a = rng.r(0, TAU), d = rng.r(30, 40); place('monkey', cx + Math.cos(a) * d, cz + Math.sin(a) * d, rng.r(0, TAU), rng, { home: 6 }); }
  // fruit in heaps, and the camp's small things round the fire and the tents
  for (let h = 0; h < 4; h++) {
    const a = rng.r(0, TAU), d = rng.r(6, 12), hx = cx + Math.cos(a) * d, hz = cz + Math.sin(a) * d, f = rng.pick(['banana', 'mango', 'coconut']);
    for (let n = 0; n < 6; n++) jTiny(f, hx + rng.r(-0.6, 0.6), hz + rng.r(-0.6, 0.6), rng);
  }
  for (let n = 0; n < 18; n++) { const a = rng.r(0, TAU), d = rng.r(4.2, 9); jTiny(rng.pick(['lantern', 'canteen', 'claypot', 'book', 'cup', 'can', 'mango', 'banana']), cx + Math.cos(a) * d, cz + Math.sin(a) * d, rng); }
  // the edge of the clearing: banana plants, palms, ferns
  for (let n = 0; n < 40; n++) {
    const a = rng.r(0, TAU), d = rng.r(34, 50), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
    const e = jPick([['bananaplant', 4, 0.9, 1.2], ['palm', 2, 0.8, 1.1], ['fern', 6, 0.8, 1.3], ['jbush', 3, 0.7, 1.1], ['bigleaf', 3, 0.8, 1.2]], rng);
    const it = jPut(e[0], x, z, rng, { sc: rng.r(e[2], e[3]), clear: true });
    if (it && e[0] === 'bananaplant') jSpot('banana', x, z);
  }
  // more small things right round the start, so every start has as much to eat in its first moments
  let have = 0;
  WORLD.grids[0].each(sx - 10, sz - 10, sx + 10, sz + 10, it => { if (it.s < 0.6 && Math.hypot(it.x - sx, it.z - sz) < 10) have++; });
  for (let n = 0; n < Math.min(70, 80 - have); n++) { const a = rng.r(0, TAU), d = rng.r(1.6, 10); jTiny(rng.pick(['banana', 'mango', 'coconut', 'mushroom', 'hibiscus', 'pebble', 'canteen', 'cup', 'can', 'book', 'lantern', 'claypot', 'basket', 'banana', 'mango']), sx + Math.cos(a) * d, sz + Math.sin(a) * d, rng); }
  CITY.parkC = [cx, cz];
  CITY.start = [sx, sz];
  CITY.startSpots = [];
  void keep;
}
function jTiny(def, x, z, rng) {
  if (jAt(x, z, 1) > 0.45 || islandD(x, z) > 0.985) return null;   // (not in the river or the sea)
  return scatter(def, x, z, rng, { home: 3 });
}

// ---------- a village: stilt huts round a fire, a totem, canoes if the river's near ----------
function jVillage(v, rng, nearRiver) {
  const put = (def, x, z, o = {}) => jPut(def, x, z, rng, Object.assign({ clear: true, trail: true }, o));
  scatter('campfire', v.x, v.z, rng, { yaw: 0 }); occMark(v.x, v.z, 1);
  put('totem', v.x + 6, v.z - 4, { yaw: rng.r(0, TAU), sc: rng.r(0.9, 1.3) });
  const n = rng.i(4, 7), a0 = rng.r(0, TAU);
  for (let h = 0; h < n; h++) {
    const a = a0 + h / n * TAU + rng.r(-0.15, 0.15), d = rng.r(17, 22), x = v.x + Math.cos(a) * d, z = v.z + Math.sin(a) * d, yaw = Math.atan2(v.x - x, v.z - z);
    if (put('hut', x, z, { yaw, sc: rng.r(0.9, 1.35), pad: 1 })) { jSpot('village', x + Math.sin(yaw) * 4, z + Math.cos(yaw) * 4); if (rng.chance(0.5)) put('barrel', ...toWorld(x, z, yaw, 2.6, 2.6)); }
  }
  for (let k = 0; k < 4; k++) { const a = rng.r(0, TAU), d = rng.r(4, 12); place('explorer', v.x + Math.cos(a) * d, v.z + Math.sin(a) * d, rng.r(0, TAU), rng, { wander: 12 }); }
  for (let k = 0; k < 6; k++) { const a = rng.r(0, TAU), d = rng.r(24, 34); const it = put('bananaplant', v.x + Math.cos(a) * d, v.z + Math.sin(a) * d, { sc: rng.r(0.9, 1.2) }); if (it) jSpot('banana', it.x, it.z); }
  if (nearRiver) {
    const riv = JUNGLE.river; let bp = riv[0], bd = 1e9;
    for (const p of riv) { const d = Math.hypot(p[0] - v.x, p[1] - v.z); if (d < bd) { bd = d; bp = p; } }
    for (let k = 0; k < 3; k++) { const x = bp[0] + rng.r(-14, 14), z = bp[1] + rng.r(-14, 14); if (jAt(x, z, 1) > 0.2 && jAt(x, z, 1) < 0.6) jPut('canoe', x, z, rng, { water: true, clear: true, trail: true, yaw: rng.r(0, TAU) }); }
  }
}

// ---------- ruins: a small temple or a ring of pillars, stone heads, explorers with lanterns ----------
function jRuin(r, rng) {
  const put = (def, x, z, o = {}) => jPut(def, x, z, rng, Object.assign({ clear: true, trail: true }, o));
  if (rng.chance(0.55)) { const it = put('temple', r.x, r.z, { yaw: rng.pick([0, Math.PI / 2, Math.PI, -Math.PI / 2]), sc: rng.r(0.55, 0.85) }); if (it) jSpot('ruin', r.x, r.z + 9); }
  else {
    const n = rng.i(6, 10);
    for (let k = 0; k < n; k++) { const a = k / n * TAU, x = r.x + Math.cos(a) * 10, z = r.z + Math.sin(a) * 10; if (put('pillar', x, z, { yaw: rng.r(0, TAU), sc: rng.r(0.7, 1.05) }) && rng.chance(0.4)) jSpot('ruin', x, z); }
    put('totem', r.x, r.z, { yaw: rng.r(0, TAU) });
  }
  for (let k = 0; k < rng.i(1, 3); k++) { const a = rng.r(0, TAU), d = rng.r(17, 24), x = r.x + Math.cos(a) * d, z = r.z + Math.sin(a) * d; if (put('stonehead', x, z, { yaw: Math.atan2(r.x - x, r.z - z) + rng.r(-0.3, 0.3), sc: rng.r(0.8, 1.5) })) jSpot('ruin', x, z); }
  for (let k = 0; k < rng.i(2, 4); k++) { const a = rng.r(0, TAU), d = rng.r(10, 22); place('explorer', r.x + Math.cos(a) * d, r.z + Math.sin(a) * d, rng.r(0, TAU), rng, { wander: 10 }); }
}
// round the stone head, the giant tree and the great temple: pillars and heads, explorers come to look
function jLandmarkPlazas(LM, rng) {
  for (const n of ['lm_head', 'lm_bigtree', 'lm_temple']) {
    const L = LM(n), R0 = L.r + 8;
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + 0.2, x = L.x + Math.cos(a) * R0, z = L.z + Math.sin(a) * R0; if (n !== 'lm_bigtree' && k % 2 === 0) jPut('pillar', x, z, rng, { clear: true, trail: true, sc: rng.r(0.8, 1.1), yaw: rng.r(0, TAU) }); }
    for (let k = 0; k < 6; k++) { const a = rng.r(0, TAU), d = R0 + rng.r(2, 10); place('explorer', L.x + Math.cos(a) * d, L.z + Math.sin(a) * d, rng.r(0, TAU), rng, { wander: 8 }); }
    for (let k = 0; k < 6; k++) { const a = rng.r(0, TAU); jSpot(n === 'lm_bigtree' ? 'fruit' : 'ruin', L.x + Math.cos(a) * (R0 + 4), L.z + Math.sin(a) * (R0 + 4)); }
  }
}

// ---------- the wild: big things, then trees, then the undergrowth, by zone ----------
// [name, weight, smallest scale, biggest]; null for bare ground
const JW_BIG = {
  [JZ.high]: [['hill', 4, 1.0, 1.7], ['hill2', 2, 0.9, 1.5], ['cliff', 4, 1.3, 2.3], ['kapok', 9, 1.2, 1.9], ['pyramid', 1.5, 1.1, 1.5], ['temple', 1.5, 1.0, 1.4], [null, 2]],
  [JZ.ruins]: [['kapok', 10, 1.0, 1.6], ['temple', 3, 0.8, 1.5], ['pyramid', 1.5, 0.7, 1.2], ['cliff', 3, 0.7, 1.3], ['hill', 2.5, 0.6, 1.0], ['boulder', 4, 1.6, 3.0], [null, 8]],
  [JZ.deep]: [['kapok', 4, 0.7, 1.2], ['temple', 0.6, 0.5, 0.8], ['boulder', 3, 1.0, 2.0], [null, 30]],
  [JZ.lowland]: [['kapok', 0.6, 0.6, 0.9], ['boulder', 1.5, 0.8, 1.4], [null, 40]],
};
const JW_TREE = {
  [JZ.high]: [['jtree2', 4, 1.0, 1.6], ['boulder', 3, 1.0, 2.2], ['rock', 4, 1.0, 2.0], ['jtree', 4, 1.0, 1.4], ['bamboo', 2, 0.9, 1.3], [null, 5]],
  [JZ.ruins]: [['jtree2', 14, 1.1, 1.8], ['jtree', 8, 1.0, 1.4], ['bamboo', 3, 1.0, 1.4], ['pillar', 1, 0.8, 1.2], ['stonehead', 1, 1.0, 2.2], ['boulder', 2, 1.0, 2.0], [null, 9]],
  [JZ.deep]: [['jtree2', 12, 0.9, 1.5], ['jtree', 14, 0.9, 1.3], ['bamboo', 5, 0.9, 1.3], ['palm', 3, 0.9, 1.2], ['pillar', 0.7, 0.7, 1.1], ['stonehead', 0.6, 0.8, 1.6], ['totem', 0.5, 0.8, 1.2], ['termite', 1.5, 0.9, 1.4], [null, 12]],
  [JZ.lowland]: [['jtree', 20, 0.7, 1.3], ['palm', 9, 0.8, 1.3], ['palm2', 5, 0.8, 1.2], ['bamboo', 6, 0.8, 1.2], ['bananaplant', 8, 0.8, 1.3], ['jtree2', 3, 0.8, 1.1], ['termite', 2, 0.8, 1.3], ['hut', 0.4, 0.9, 1.2], ['tent', 0.3, 1, 1], [null, 16]],
};
const JW_LOW = {
  [JZ.high]: [['rock', 4, 0.8, 1.6], ['fern', 6, 0.8, 1.3], ['jbush', 4, 0.8, 1.3], ['bigleaf', 2, 0.8, 1.2], [null, 5]],
  [JZ.ruins]: [['fern', 6, 0.9, 1.5], ['jbush', 5, 0.9, 1.5], ['bigleaf', 4, 1.0, 1.5], ['rock', 2, 0.8, 1.6], ['log', 1.5, 0.9, 1.4], [null, 10]],
  [JZ.deep]: [['fern', 8, 0.8, 1.4], ['jbush', 5, 0.8, 1.4], ['bigleaf', 6, 0.9, 1.4], ['rock', 2, 0.7, 1.4], ['log', 2, 0.8, 1.3], [null, 9]],
  [JZ.lowland]: [['fern', 8, 0.8, 1.4], ['jbush', 6, 0.8, 1.4], ['bigleaf', 6, 0.8, 1.4], ['rock', 2, 0.6, 1.3], ['log', 2, 0.8, 1.2], [null, 10]],
};
const J_SPOT = { jtree: 'fruit', jtree2: 'fruit', palm: 'coco', palm2: 'coco', bananaplant: 'banana', log: 'shroom', rock: 'pebble', boulder: 'pebble', pillar: 'ruin', stonehead: 'ruin', temple: 'ruin', hut: 'village', tent: 'camp' };
function jWild(rng) {
  const { P, NX, NZ, X0, Z0 } = CITY, x0 = X0 - 60, z0 = Z0 - 60, W = NX * P + 120, D = NZ * P + 120;
  const pass = (step, tables, pad) => {
    for (let z = z0; z < z0 + D; z += step) for (let x = x0; x < x0 + W; x += step) {
      const px = x + rng.r(0, step), pz = z + rng.r(0, step);
      if (islandD(px, pz) > 0.93) continue;
      const zn = jZone(px, pz), e = jPick(tables[zn], rng);
      if (!e[0]) continue;
      const sc = rng.r(e[2], e[3]), yaw = rng.r(0, TAU);
      const it = jPut(e[0], px, pz, rng, { sc, yaw, pad, gap: true });
      if (it && J_SPOT[e[0]] && rng.chance(0.6)) jSpot(J_SPOT[e[0]], px, pz);
    }
  };
  // (the biggest first, tried anywhere in the highlands and ruins, so they fill it before smaller things take the room)
  for (const [n, zones, T] of [[500, [JZ.high], [['hill2', 5, 1.0, 1.6], ['cliff', 3, 1.6, 2.4], ['hill', 3, 1.3, 1.8]]], [600, [JZ.high, JZ.ruins], [['hill', 4, 0.9, 1.4], ['pyramid', 2, 1.0, 1.4], ['cliff', 3, 1.0, 1.6], ['hill2', 1, 0.8, 1.1]]]]) {
    for (let t = 0; t < n; t++) {
      const px = x0 + rng.r(0, W), pz = z0 + rng.r(0, D);
      if (islandD(px, pz) > 0.9 || !zones.includes(jZone(px, pz))) continue;
      const e = jPick(T, rng); jPut(e[0], px, pz, rng, { sc: rng.r(e[2], e[3]), yaw: rng.r(0, TAU), pad: 2, gap: true });
    }
  }
  // (twice: a second go at the gaps the first left, the goo's gaps kept)
  pass(30, JW_BIG, 3); pass(30, JW_BIG, 3);
  pass(9, JW_TREE, 1.6);
  pass(5, JW_LOW, 0.6);
}
// the coast: palms leaning out to sea, rocks, a canoe pulled up on the sand, driftwood
function jShore(rng) {
  for (let n = 0; n < 1400; n++) {
    const th = rng.r(0, TAU), d = rng.r(0.9, 0.975), [x, z] = coastPt(th, d);
    const e = d > 0.955 ? jPick([['canoe', 1, 1, 1], ['log', 2, 0.8, 1.2], ['rock', 3, 0.8, 1.6], ['boulder', 0.6, 0.8, 1.5], [null, 6]], rng) : jPick([['palm', 6, 0.9, 1.4], ['palm2', 5, 0.9, 1.3], ['jbush', 2, 0.8, 1.2], ['fern', 2, 0.8, 1.2], [null, 2]], rng);
    if (!e[0]) continue;
    // (a palm's lean is along its own x: palm leans to +x, palm2 to -x; seaYaw points its z out to sea)
    const yaw = e[0] === 'palm' ? seaYaw(x, z) - Math.PI / 2 : e[0] === 'palm2' ? seaYaw(x, z) + Math.PI / 2 : rng.r(0, TAU);
    const it = jPut(e[0], x, z, rng, { sc: rng.r(e[2], e[3]), yaw, coast: 0.985, clear: true, pad: 0.8, gap: true });
    if (it && e[0].startsWith('palm')) jSpot('coco', x, z);
  }
}
// along the river: crocodiles on the banks, capybaras, a canoe or two, frogs (made later, by the cells)
function jRiverLife(riv, rng) {
  for (let s = 2; s < riv.length - 2; s += 3) {
    const [x, z] = riv[s], [x2, z2] = riv[s + 1], a = Math.atan2(x2 - x, z2 - z), side = rng.chance(0.5) ? 1 : -1;
    const bx = x + Math.cos(a) * 13 * side, bz = z - Math.sin(a) * 13 * side;
    if (rng.chance(0.25)) jPut('croc', bx, bz, rng, { water: true, yaw: a + rng.r(-0.5, 0.5), home: 8, sp: 1.1 });
    else if (rng.chance(0.2)) for (let k = 0; k < rng.i(2, 4); k++) jPut('capybara', bx + rng.r(-3, 3), bz + rng.r(-3, 3), rng, { water: true, home: 6, sp: 1.3 });
    else if (rng.chance(0.08)) jPut('canoe', x + rng.r(-3, 3), z + rng.r(-3, 3), rng, { water: true, yaw: a, clear: true, trail: true });
    if (rng.chance(0.6)) jSpot('river', bx, bz);
  }
}
// the animals of the forest: monkey troops, parrot flocks, toucans, snakes, jaguars, elephant herds, explorers on
// the trails
function jAnimals(rng) {
  const { P, NX, NZ, X0, Z0 } = CITY, here = () => [X0 + rng.r(0, NX * P), Z0 + rng.r(0, NZ * P)];
  const group = (def, n, spread, o, zones) => {
    for (let t = 0; t < 30; t++) {
      const [x, z] = here();
      if (islandD(x, z) > 0.9 || (zones && !zones.includes(jZone(x, z)))) continue;
      // (animals may stand in the undergrowth: only the sea, the river and the landmarks keep them off)
      for (let k = 0; k < n; k++) {
        const a = rng.r(0, TAU), d = rng.r(0, spread), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
        if (islandD(px, pz) > 0.93 || jAt(px, pz, 1) > 0.3 || !JUNGLE.lms.every(L => (px - L.x) ** 2 + (pz - L.z) ** 2 > L.r * L.r)) continue;
        scatter(def, px, pz, rng, Object.assign({ yaw: rng.r(0, TAU) }, o));
      }
      return;
    }
  };
  for (let n = 0; n < 190; n++) group('monkey', rng.i(3, 6), 8, { home: 10 }, [JZ.lowland, JZ.deep, JZ.ruins]);
  for (let n = 0; n < 120; n++) group(rng.pick(['parrot', 'parrot', 'parrot2']), rng.i(5, 10), 3, { home: 3 }, [JZ.lowland, JZ.deep]);
  for (let n = 0; n < 70; n++) group('toucan', 2, 2, { home: 3 }, [JZ.lowland, JZ.deep, JZ.ruins]);
  for (let n = 0; n < 90; n++) group('snake', 1, 0, { home: 5, sp: 1.0 }, [JZ.lowland, JZ.deep]);
  for (let n = 0; n < 30; n++) group('jaguar', 1, 0, { home: 18, sp: 2.6 }, [JZ.deep, JZ.ruins]);
  for (let n = 0; n < 26; n++) group('elephant', rng.i(3, 5), 12, { home: 26, sp: 1.3 }, [JZ.deep, JZ.ruins]);
  for (let n = 0; n < 45; n++) group('capybara', rng.i(2, 4), 4, { home: 6, sp: 1.3 }, [JZ.lowland]);
  // explorers along the trails
  for (let n = 0; n < 160; n++) for (let t = 0; t < 20; t++) {
    const [x, z] = here();
    if (jAt(x, z, 0) < 0.5 || islandD(x, z) > 0.9) continue;
    place('explorer', x, z, rng.r(0, TAU), rng, { wander: 20 });
    if (rng.chance(0.4)) place('explorer', x + 1, z + 0.6, rng.r(0, TAU), rng, { wander: 20 });
    break;
  }
}

// ---------- the small things of a cell, made when the goo first comes near it ----------
function genJungleTiny(b) {
  if (b.tiny || b.type < 0) return;
  b.tiny = true;
  const rng = RNG(CITY.seed * 17 + b.i * 313 + b.j * 7), ring = (x, z, r0, r1) => { const a = rng.r(0, TAU), d = rng.r(r0, r1); return [x + Math.cos(a) * d, z + Math.sin(a) * d]; };
  for (const s of b.spots) {
    const t = (def, r0, r1) => jTiny(def, ...ring(s.x, s.z, r0, r1), rng);
    switch (s.k) {
      case 'fruit': for (let n = rng.i(1, 3); n > 0; n--) t('mango', 1, 3.5); if (rng.chance(0.3)) t('mushroom', 0.8, 2.5); if (rng.chance(0.15)) t('parrot', 1, 3); break;
      case 'coco': for (let n = rng.i(1, 3); n > 0; n--) t('coconut', 0.6, 2.4); break;
      case 'banana': for (let n = rng.i(2, 4); n > 0; n--) t('banana', 0.4, 1.8); break;
      case 'shroom': for (let n = rng.i(2, 5); n > 0; n--) t('mushroom', 0.3, 1.5); if (rng.chance(0.3)) t('snail', 0.3, 1.5); break;
      case 'pebble': for (let n = rng.i(1, 3); n > 0; n--) t('pebble', 1, 2.5); if (rng.chance(0.25)) t('lizard', 1, 2); break;
      case 'camp': for (let n = rng.i(3, 6); n > 0; n--) t(rng.pick(['lantern', 'canteen', 'claypot', 'book', 'cup', 'can', 'basket']), 0.5, 2.5); break;
      case 'village': for (let n = rng.i(3, 6); n > 0; n--) t(rng.pick(['claypot', 'claypot', 'basket', 'banana', 'mango', 'coconut', 'lantern']), 0.5, 3); break;
      case 'ruin': for (let n = rng.i(2, 4); n > 0; n--) t(rng.pick(['pebble', 'pebble', 'claypot', 'lantern']), 0.5, 3); if (rng.chance(0.3)) t('idol', 0.5, 2); break;
      case 'river': for (let n = rng.i(1, 3); n > 0; n--) t('frog', 0, 3); if (rng.chance(0.4)) t('snail', 0, 3); break;
      case 'glade': for (let n = rng.i(2, 4); n > 0; n--) t('hibiscus', 0, 3); if (rng.chance(0.3)) t('frog', 0, 3); break;
    }
  }
  // and a scattering on the forest floor
  const n = { [JZ.lowland]: 16, [JZ.deep]: 12, [JZ.ruins]: 8, [JZ.high]: 4 }[b.type] || 0;
  for (let k = 0; k < n; k++) jTiny(rng.pick(['mushroom', 'hibiscus', 'pebble', 'snail', 'frog', 'lizard', 'mango', 'coconut']), rng.r(b.x0, b.x1), rng.r(b.z0, b.z1), rng);
}

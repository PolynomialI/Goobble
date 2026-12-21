// ============================================================
// The farm: a countryside of fields, farms and a village, from a farmyard up to the great chalk hill
// ============================================================
// The same island and grid as the city and the jungle, made with the jungle's tools (04e-jungle.js, shared): its
// ground map JUNGLE.tex (here twice as fine), what ground is taken (occFree, occMark), the goo's gaps (gapFree,
// gapMark), jPut and jSpot. The ground map's channels here: r the lanes (farm tracks half), g ponds, b soil
// (farmyards half, ploughed land full), a crops (stubble half, ripe wheat full). CITY.typeTex keeps each grid
// square's crop-row direction for the ground shader (1 along z, 2 along x).
// The fields are a patchwork on the grid's squares between straight lanes. North: rolling hills, sheep behind stone
// walls, wind turbines and the great hill by the coast. The village and its church in the middle; farms all round,
// one of them the start (somewhere new each round, in the outer ring).
const FARM = { lanes: [], fields: [], farms: [], ponds: [], village: null, loops: [] };
const ROW_W = 2.2;   // (the crop rows' spacing; the ground's stripes match it)
const F_LANE_I = [3, 7, 11, 15, 19], F_LANE_J = [3, 7, 11, 14, 17, 21];

// paint a channel over a rectangle (texel centres inside it)
function fRect(x0, z0, x1, z1, ch, val) {
  const T = JUNGLE.tex, N = JUNGLE.N, k = JUNGLE.size / N, v = 255 * val;
  const i0 = Math.max(0, Math.ceil((x0 - JUNGLE.x0) / k - 0.5)), i1 = Math.min(N - 1, Math.floor((x1 - JUNGLE.x0) / k - 0.5));
  const j0 = Math.max(0, Math.ceil((z0 - JUNGLE.z0) / k - 0.5)), j1 = Math.min(N - 1, Math.floor((z1 - JUNGLE.z0) / k - 0.5));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const o = (i + j * N) * 4 + ch; if (v > T[o]) T[o] = v; }
}
// mark a rectangle's ground taken
function occRect(x0, z0, x1, z1) {
  const O = JUNGLE.occ, i0 = Math.max(0, Math.floor((x0 - JUNGLE.x0) / OCC_M)), i1 = Math.min(OCC_N - 1, Math.floor((x1 - JUNGLE.x0) / OCC_M));
  const j0 = Math.max(0, Math.floor((z0 - JUNGLE.z0) / OCC_M)), j1 = Math.min(OCC_N - 1, Math.floor((z1 - JUNGLE.z0) / OCC_M));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) O[i + j * OCC_N] = 1;
}
// a rectangle given in a frame's local coordinates (a quarter-turn yaw), in world coordinates
function fLocRect(c, lx0, lz0, lx1, lz1) {
  const [ax, az] = toWorld(c.x, c.z, c.yaw, lx0, lz0), [bx, bz] = toWorld(c.x, c.z, c.yaw, lx1, lz1);
  return [Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz)];
}
const segD = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = clamp(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(px - ax - dx * t, pz - az - dz * t); };

function genFarm(seed = 1) {
  const { P, NX, NZ, X0, Z0 } = CITY;
  CITY.seed = seed; CITY.map = 'farm';
  worldReset(X0 - 400, Z0 - 400, NX * P + 800, NZ * P + 800);
  CITY.blocks = []; CITY.noRoad = []; CITY.walks = new Map(); CITY.typeTex = new Uint8Array(NX * NZ); CITY.roads = []; CITY.juncs = []; CITY.lanes = [];
  const R = RNG(seed * 6113 + 41);
  JUNGLE.N = 1024; const N = JUNGLE.N;
  JUNGLE.tex = new Uint8Array(N * N * 4); JUNGLE.occ = new Uint8Array(OCC_N * OCC_N); JUNGLE.gap = new Array(GAP_N * GAP_N); JUNGLE.gapStamp = 0; JUNGLE.lms = []; JUNGLE.sites = {}; JUNGLE.river = [];
  FARM.lanes = []; FARM.fields = []; FARM.farms = []; FARM.ponds = []; FARM.loops = [];
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const x0 = X0 + i * P, z0 = Z0 + j * P, cx = x0 + P / 2, cz = z0 + P / 2, land = islandD(cx, cz) < 1.03;
    CITY.blocks.push({ i, j, x0, z0, x1: x0 + P, z1: z0 + P, cx, cz, type: land ? 1 : -1, tiny: false, spots: [], kind: null });
    // (crop rows along x or z, a square at a time)
    if (land) CITY.typeTex[i + j * NX] = R.chance(0.5) ? 2 : 1;
  }
  const B = (i, j) => (i >= 0 && j >= 0 && i < NX && j < NZ) ? CITY.blocks[i + j * NX] : null;

  // the landmarks: the great hill by the north coast, the grain elevator and the windmill either side of it, the
  // church in the village, the water tower, the great barn and the hay-bale cow at the fair (mirrored east-west half
  // the time, each a little off its place)
  const mx = R.chance(0.5) ? 1 : -1, jit = () => R.r(-24, 24);
  const LMS = [
    { def: 'lm_bighill', x: 0, z: -790, r: 158 }, { def: 'lm_silo', x: -440 * mx, z: -560, r: 82 }, { def: 'lm_windmill', x: 430 * mx, z: -560, r: 48 },
    { def: 'lm_church', x: -70 * mx, z: -250, r: 52 }, { def: 'lm_wtower', x: 250 * mx, z: -190, r: 30 },
    { def: 'lm_barn', x: -480 * mx, z: 40, r: 56 }, { def: 'lm_haycow', x: 440 * mx, z: 260, r: 30 },
  ];
  for (const L of LMS) if (L.def !== 'lm_bighill') { L.x += jit(); L.z += jit(); }
  JUNGLE.lms = LMS;
  const LM = n => LMS.find(L => L.def === n);

  // ---------- the lanes: straight, along some of the grid's lines; the two through the middle all the way ----------
  const near = (ax, az, bx, bz, pad) => LMS.some(L => segD(L.x, L.z, ax, az, bx, bz) < L.r + pad);
  const laneV = new Set(), laneH = new Set();   // (an edge of the grid: 'i,j' for the line x = X0 + i P from row j to j + 1)
  for (const i of F_LANE_I) {
    let keep = true;
    for (let j = 0; j < NZ; j++) {
      if (F_LANE_J.includes(j)) keep = i === 11 || R.chance(0.78);
      const x = X0 + i * P, za = Z0 + j * P, zb = za + P;
      if (!keep || islandD(x, za) > 0.9 || islandD(x, zb) > 0.9 || near(x, za, x, zb, 10)) continue;
      laneV.add(i + ',' + j);
    }
  }
  for (const j of F_LANE_J) {
    let keep = true;
    for (let i = 0; i < NX; i++) {
      if (F_LANE_I.includes(i)) keep = j === 11 || R.chance(0.78);
      const z = Z0 + j * P, xa = X0 + i * P, xb = xa + P;
      if (!keep || islandD(xa, z) > 0.9 || islandD(xb, z) > 0.9 || near(xa, z, xb, z, 10)) continue;
      laneH.add(i + ',' + j);
    }
  }
  for (const k of laneV) { const [i, j] = k.split(',').map(Number), x = X0 + i * P; FARM.lanes.push([x, Z0 + j * P, x, Z0 + (j + 1) * P]); }
  for (const k of laneH) { const [i, j] = k.split(',').map(Number), z = Z0 + j * P; FARM.lanes.push([X0 + i * P, z, X0 + (i + 1) * P, z]); }
  for (const [ax, az, bx, bz] of FARM.lanes) jLine([[ax, az], [bx, bz]], 0, 2.6, 1.2);
  const hasV = (i, j) => laneV.has(i + ',' + j), hasH = (i, j) => laneH.has(i + ',' + j);
  // (rectangles all the way round by lane: loops for the pickups and the tractors on the road)
  for (let a = 0; a < F_LANE_I.length - 1; a++) for (let b = 0; b < F_LANE_J.length - 1; b++) {
    const i0 = F_LANE_I[a], i1 = F_LANE_I[a + 1], j0 = F_LANE_J[b], j1 = F_LANE_J[b + 1];
    let ok = true;
    for (let j = j0; j < j1 && ok; j++) ok = hasV(i0, j) && hasV(i1, j);
    for (let i = i0; i < i1 && ok; i++) ok = hasH(i, j0) && hasH(i, j1);
    if (ok) FARM.loops.push([X0 + i0 * P, Z0 + j0 * P, X0 + i1 * P, Z0 + j1 * P]);
  }

  // ---------- the north: rolling hills, then wind turbines along the high ground ----------
  for (const L of LMS) { const it = addStatic(mkItem(PROPS[L.def], L.x, L.z, L.def === 'lm_church' ? 0 : R.r(-0.4, 0.4), 1)); it.landmark = true; gapMark(L.x, L.z, gapRad(L.def, 1), PROPS[L.def].s); }
  const north = (x, z) => z < -430 + vnoise3(x * 0.004, 0, 5.1) * 90;
  const hills = [];
  for (let t = 0; t < 700; t++) {
    const x = R.r(-900, 900), z = R.r(-1000, -300);
    if (!north(x, z) || islandD(x, z) > 0.88) continue;
    const e = jPick([['hill2', 2, 0.6, 1.3], ['hill', 4, 0.8, 1.6], ['hill', 3, 0.35, 0.8]], R), sc = R.r(e[2], e[3]);
    if (jPut(e[0], x, z, R, { sc, yaw: R.r(0, TAU), pad: 3, gap: true })) hills.push({ x, z, r: jRad(e[0], sc) * 1.3 });
  }
  for (let t = 0, n = 0; t < 900 && n < 30; t++) {
    const x = R.r(-880, 880), z = R.r(-950, -200);
    if (!north(x, z - 60) || islandD(x, z) > 0.86) continue;
    if (jPut('turbine', x, z, R, { yaw: R.r(-0.3, 0.3) + Math.PI, pad: 4, gap: true, sc: R.r(0.85, 1.1) })) n++;
  }

  // ---------- what each grid square is: village, a farm, wild ground or fields ----------
  const ch = LM('lm_church'), V = { x: ch.x, z: ch.z + 120 };
  FARM.village = V;
  const lmIn = (b, pad) => LMS.some(L => L.x > b.x0 - L.r - pad && L.x < b.x1 + L.r + pad && L.z > b.z0 - L.r - pad && L.z < b.z1 + L.r + pad);
  const corners = b => Math.max(islandD(b.x0, b.z0), islandD(b.x1, b.z0), islandD(b.x0, b.z1), islandD(b.x1, b.z1));
  for (const b of CITY.blocks) {
    if (b.type < 0) continue;
    if (corners(b) > 0.9) b.kind = 'wild';
    else if (Math.hypot(b.cx - V.x, b.cz - V.z) < 200) b.kind = 'village';
    else if (lmIn(b, 6) || hills.some(h => h.x > b.x0 - h.r && h.x < b.x1 + h.r && h.z > b.z0 - h.r && h.z < b.z1 + h.r)) b.kind = 'wild';
  }
  // farms: a dozen squares, apart from each other; the start one in the outer ring
  const farmOk = b => b && b.type >= 0 && !b.kind && corners(b) < 0.86 && !north(b.cx, b.cz - 40);
  for (let t = 0; t < 600 && FARM.farms.length < 13; t++) {
    const b = B(R.i(0, NX), R.i(0, NZ));
    if (!farmOk(b) || FARM.farms.some(f => Math.abs(f.b.i - b.i) < 3 && Math.abs(f.b.j - b.j) < 3)) continue;
    b.kind = 'farm'; FARM.farms.push({ b });
  }
  const outer = FARM.farms.filter(f => Math.hypot(f.b.cx, f.b.cz) > 480 && f.b.cz > -320);
  const startF = R.pick(outer.length ? outer : FARM.farms);
  // the rest: fields (one or two to a square)
  const CROPS = [['wheat', 3], ['corn', 1.3], ['sun', 0.7], ['stubble', 2.2], ['plow', 1.4], ['cows', 2.6], ['horses', 0.8], ['sheep', 1], ['orchard', 1.2], ['veg', 0.6], ['wood', 1.6], ['pond', 0.6], ['meadow', 0.8], ['hill', 2.2]];
  const HILLY = [['sheep', 3], ['meadow', 1.5], ['wood', 1.8], ['cows', 1], ['pond', 0.3], ['hill', 3]];
  for (const b of CITY.blocks) {
    if (b.type < 0 || b.kind) continue;
    b.kind = 'fields';
    const m = (lane) => lane ? 6.5 : 2.5;
    const x0 = b.x0 + m(hasV(b.i, b.j)), x1 = b.x1 - m(hasV(b.i + 1, b.j)), z0 = b.z0 + m(hasH(b.i, b.j)), z1 = b.z1 - m(hasH(b.i, b.j + 1));
    const T = north(b.cx, b.cz) ? HILLY : CROPS, rowX = CITY.typeTex[b.i + b.j * NX] === 2;
    const pick = () => { let s = 0; for (const e of T) s += e[1]; let u = R.r(0, s); for (const e of T) if ((u -= e[1]) <= 0) return e[0]; return T[0][0]; };
    const lanes = { w: hasV(b.i, b.j), e: hasV(b.i + 1, b.j), n: hasH(b.i, b.j), s: hasH(b.i, b.j + 1) };
    if (R.chance(0.45)) {
      // (split across the rows, so each half keeps whole rows)
      const k1 = pick(); let k2 = pick(); if (k2 === k1) k2 = pick();
      if (rowX) { const xm = R.r(x0 + (x1 - x0) * 0.35, x0 + (x1 - x0) * 0.65); FARM.fields.push({ b, x0, z0, x1: xm - 1.5, z1, kind: k1, rowX, lanes: { ...lanes, e: false } }, { b, x0: xm + 1.5, z0, x1, z1, kind: k2, rowX, lanes: { ...lanes, w: false } }); }
      else { const zm = R.r(z0 + (z1 - z0) * 0.35, z0 + (z1 - z0) * 0.65); FARM.fields.push({ b, x0, z0, x1, z1: zm - 1.5, kind: k1, rowX, lanes: { ...lanes, s: false } }, { b, x0, z0: zm + 1.5, x1, z1, kind: k2, rowX, lanes: { ...lanes, n: false } }); }
    } else FARM.fields.push({ b, x0, z0, x1, z1, kind: pick(), rowX, lanes });
  }

  // ---------- the ground and the things ----------
  fVillage(V, R, { hasV, hasH });
  fVillageSquares(V, R);
  for (const f of FARM.farms) fFarmstead(f, R, f === startF, { hasV, hasH });
  for (const f of FARM.fields) fField(f, R);
  fTreeLines(R, { hasV, hasH });
  fWildSquares(R);
  fLandmarkScenes(LM, R);
  fRoadLife(R);
}

// ---------- a fence, a wall or a hedge along a line, with gaps (in metres along it) left open ----------
function fEdge(def, ax, az, bx, bz, rng, gaps = [], gate = -1) {
  const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 3)), st = L / n, ux = (bx - ax) / L, uz = (bz - az) / L, yaw = Math.atan2(-uz, ux);
  for (let k = 0; k < n; k++) {
    const t = (k + 0.5) * st, x = ax + ux * t, z = az + uz * t;
    if (gaps.some(g => Math.abs(t - g) < 3.2) || islandD(x, z) > 0.93 || jAt(x, z, 1) > 0.2 || jAt(x, z, 0) > 0.2) continue;
    const d = Math.abs(t - gate) < st / 2 && def !== 'hedge' ? 'gate' : def;
    scatter(d, x, z, rng, { yaw, sc: st / 3 * (d === 'hedge' ? rng.r(0.95, 1.08) : 1) });
    occMark(x, z, 1.5);
  }
}
// a field's edges: fenced all round (pastures; a gate, and two gaps for the goo), or a hedge along the lanes
function fFence(f, def, rng, all) {
  const { x0, z0, x1, z1 } = f, E = [['n', x0, z0, x1, z0], ['s', x0, z1, x1, z1], ['w', x0, z0, x0, z1], ['e', x1, z0, x1, z1]];
  const gapSides = [rng.i(0, 4), rng.i(0, 4)], gateSide = rng.i(0, 4);
  E.forEach(([s, ax, az, bx, bz], k) => {
    if (!all && !(f.lanes[s] && rng.chance(0.65))) return;
    const L = Math.hypot(bx - ax, bz - az), gaps = [];
    if (gapSides.includes(k) || !all) gaps.push(rng.r(6, L - 6));
    if (!all && L > 50 && rng.chance(0.6)) gaps.push(rng.r(6, L - 6));
    fEdge(def, ax, az, bx, bz, rng, gaps, all && k === gateSide ? rng.r(6, L - 6) : -1);
    // (an oak in the hedge now and then)
    if (def === 'hedge') for (let t = 10; t < L - 10; t += rng.r(22, 40)) if (rng.chance(0.5)) jPut('oak', ax + (bx - ax) * t / L, az + (bz - az) * t / L, rng, { sc: rng.r(0.9, 1.9), gap: true, clear: true, force: false });
  });
}

// ---------- tree lines on the field boundaries that aren't lanes: the patchwork's dark lines, and the goo's food
// between 5 and 15 m wide (trees and bushes on the 5 m strip between two squares, with the goo's gaps kept) ----------
const F_TLINE = [['tree', 3, 1.4, 2.4], ['tree2', 2, 1.5, 2.6], ['oak', 1.4, 0.5, 0.85], ['poplar', 0.5, 0.7, 1], ['bush', 2.5, 1.5, 2.5], [null, 1]];
function fTreeLines(rng, { hasV, hasH }) {
  const { P, NX, NZ, X0, Z0 } = CITY, kindAt = (i, j) => i >= 0 && j >= 0 && i < NX && j < NZ ? CITY.blocks[i + j * NX].kind : null;
  // (between two squares of fields, or fields and wild ground)
  const ok = (a, b) => (a === 'fields' || a === 'wild') && (b === 'fields' || b === 'wild') && (a === 'fields' || b === 'fields');
  const line = (ax, az, bx, bz) => {
    if (!rng.chance(0.8)) return;
    const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
    // (a gateway or two left open, wide enough for a goo that can't eat the trees yet to roll through unsqueezed)
    const open = [rng.r(12, L - 12)]; if (rng.chance(0.4)) open.push(rng.r(12, L - 12));
    for (let t = rng.r(4, 9); t < L - 4; t += rng.r(6, 11)) {
      if (open.some(o => Math.abs(t - o) < 9)) continue;
      const e = jPick(F_TLINE, rng), w = rng.r(-1.2, 1.2);
      if (e[0]) jPut(e[0], ax + ux * t - uz * w, az + uz * t + ux * w, rng, { sc: rng.r(e[2], e[3]), yaw: rng.r(0, TAU), gap: true, clear: true });
    }
  };
  for (let j = 0; j < NZ; j++) for (let i = 1; i < NX; i++) if (!hasV(i, j) && ok(kindAt(i - 1, j), kindAt(i, j))) line(X0 + i * P, Z0 + j * P, X0 + i * P, Z0 + (j + 1) * P);
  for (let j = 1; j < NZ; j++) for (let i = 0; i < NX; i++) if (!hasH(i, j) && ok(kindAt(i, j - 1), kindAt(i, j))) line(X0 + i * P, Z0 + j * P, X0 + (i + 1) * P, Z0 + j * P);
}

// ---------- a field ----------
function fField(f, rng) {
  const { x0, z0, x1, z1 } = f, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, W = x1 - x0, D = z1 - z0, half = Math.min(W, D) / 2;
  const put = (def, x, z, o = {}) => jPut(def, x, z, rng, Object.assign({ clear: true }, o));
  const inF = (m = 4) => [rng.r(x0 + m, x1 - m), rng.r(z0 + m, z1 - m)];
  const along = f.rowX ? 0 : Math.PI / 2;
  switch (f.kind) {
    case 'wheat': {
      fRect(x0, z0, x1, z1, 3, 1);
      fFence(f, 'hedge', rng, false);
      if (rng.chance(0.3)) scatter('combine', cx, cz, rng, { loop: [x0 + 6, z0 + 6, x1 - 6, z1 - 6], u: rng.r(0, 1), sp: 2.4 });
      if (rng.chance(0.4)) put('scarecrow', ...inF(10), { yaw: rng.r(0, TAU) });
      for (let n = rng.i(0, 3); n > 0; n--) put('haystack', ...inF(6), { sc: rng.r(0.8, 1.2), gap: true });
      for (let t = 4; t < W - 4; t += 9) { jSpot('wheat', x0 + t, z0 + 1.5); jSpot('wheat', x0 + t, z1 - 1.5); }
      occRect(x0 + 3, z0 + 3, x1 - 3, z1 - 3);
      break;
    }
    case 'stubble': {
      fRect(x0, z0, x1, z1, 3, 0.5);
      fFence(f, 'hedge', rng, false);
      // round bales in lines along the rows, where the baler dropped them; a stack or two; the tractor and trailer
      const wrap = rng.chance(0.35), n = rng.i(3, 6);
      for (let r = 0; r < n; r++) {
        const c = (f.rowX ? z0 : x0) + (r + 0.5) * (f.rowX ? D : W) / n, a0 = f.rowX ? x0 : z0, a1 = f.rowX ? x1 : z1;
        for (let a = a0 + rng.r(4, 10); a < a1 - 4; a += rng.r(7, 14)) { const x = f.rowX ? a : c, z = f.rowX ? c : a; put(wrap && rng.chance(0.8) ? 'balew' : 'bale', x + rng.r(-1, 1), z + rng.r(-1, 1), { yaw: along + rng.r(-0.4, 0.4) }); }
      }
      for (let k = rng.i(0, 3); k > 0; k--) put('balestack', ...inF(6), { yaw: rng.r(0, TAU), gap: true });
      if (rng.chance(0.45)) { const [x, z] = inF(10), y = rng.r(0, TAU), tr = put('tractor', x, z, { yaw: y, still: true }); if (tr) put('trailer', ...toWorld(x, z, y, 0, -4.4), { yaw: y }); }
      for (let k = rng.i(2, 5); k > 0; k--) jSpot('stubble', ...inF(3));
      break;
    }
    case 'corn': case 'sun': {
      fRect(x0, z0, x1, z1, 2, 1);
      fFence(f, 'hedge', rng, false);
      fRows(f, f.kind === 'corn' ? 'cornrow' : 'sunrow', rng);
      break;
    }
    case 'plow': {
      fRect(x0, z0, x1, z1, 2, 1);
      fFence(f, 'hedge', rng, false);
      if (rng.chance(0.65)) scatter(rng.pick(['tractor', 'tractor', 'tractor2', 'tractor3']), cx, cz, rng, { loop: [x0 + 5, z0 + 5, x1 - 5, z1 - 5], u: rng.r(0, 1), sp: rng.r(2.5, 3.5) });
      for (let k = rng.i(0, 4); k > 0; k--) put('rock', ...inF(4), { sc: rng.r(0.6, 1.1) });
      for (let k = rng.i(1, 3); k > 0; k--) jSpot('plow', ...inF(3));
      break;
    }
    case 'veg': {
      fRect(x0, z0, x1, z1, 2, 1);
      fFence(f, 'hedge', rng, false);
      for (let k = rng.i(1, 4); k > 0; k--) put(rng.chance(0.6) ? 'tunnel' : 'greenhouse', ...inF(10), { yaw: along, gap: true });
      if (rng.chance(0.6)) put('scarecrow', ...inF(6), { yaw: rng.r(0, TAU) });
      for (let k = rng.i(1, 3); k > 0; k--) { const [x, z] = inF(5); place(rng.pick(['farmer', 'farmer2']), x, z, rng.r(0, TAU), rng, { wander: 14 }); }
      for (let a = (f.rowX ? z0 : x0) + 4; a < (f.rowX ? z1 : x1) - 4; a += 6) for (let t = (f.rowX ? x0 : z0) + 4; t < (f.rowX ? x1 : z1) - 4; t += 7) if (rng.chance(0.55)) jSpot('veg', f.rowX ? t : a, f.rowX ? a : t);
      break;
    }
    case 'cows': case 'horses': case 'sheep': {
      const hilly = f.kind === 'sheep';
      fFence(f, hilly ? 'swall' : 'rail', rng, true);
      const T = f.kind === 'cows' ? [['cow', 5], ['cow2', 3], ['calf', 2]] : f.kind === 'horses' ? [['horse', 3], ['horse2', 3], ['pony', 2], ['donkey', 1.5]] : [['sheep', 7], ['sheep2', 1.5], ['lamb', 2.5]];
      const herds = f.kind === 'sheep' ? rng.i(2, 4) : 1, home = Math.max(6, half - 7);
      for (let h = 0; h < herds; h++) {
        const [hx, hz] = inF(half * 0.5), n = f.kind === 'cows' ? rng.i(5, 11) : f.kind === 'horses' ? rng.i(3, 6) : rng.i(6, 13);
        for (let k = 0; k < n; k++) { const e = jPick(T, rng); scatter(e[0], hx + rng.r(-6, 6), hz + rng.r(-6, 6), rng, { home, yaw: rng.r(0, TAU) }); }
      }
      if (!hilly) put('trough', ...inF(6), { yaw: rng.r(0, TAU) });
      for (let k = rng.i(0, 3); k > 0; k--) put('oak', ...inF(10), { sc: rng.r(1, 2), gap: true });
      if (rng.chance(0.25)) fPond(cx + rng.r(-10, 10), cz + rng.r(-10, 10), Math.min(16, half * 0.4), rng);
      for (let k = rng.i(1, 3); k > 0; k--) jSpot('pasture', ...inF(4));
      break;
    }
    case 'orchard': {
      fFence(f, 'hedge', rng, false);
      const sp = 7.5, def = rng.pick(['appletree', 'appletree', 'peartree', 'blossom']);
      for (let x = x0 + 5; x < x1 - 4; x += sp) for (let z = z0 + 5; z < z1 - 4; z += sp) {
        if (rng.chance(0.08)) continue;
        if (put(def, x + rng.r(-0.6, 0.6), z + rng.r(-0.6, 0.6), { sc: rng.r(0.85, 1.15) }) && rng.chance(0.55)) jSpot(def === 'blossom' ? 'flowers' : 'apple', x, z);
      }
      for (let k = rng.i(2, 6); k > 0; k--) { const [x, z] = inF(4); scatter('beehive', x, z, rng, { yaw: rng.r(0, TAU) }); }
      for (let k = rng.i(0, 3); k > 0; k--) { const [x, z] = inF(5); place(rng.pick(['farmer', 'farmer2']), x, z, rng.r(0, TAU), rng, { wander: 12 }); }
      break;
    }
    case 'wood': {
      fWild(x0, z0, x1, z1, F_WOOD, 6, 1.2, rng);
      fWild(x0, z0, x1, z1, F_UNDER, 4, 0.5, rng);
      for (let k = rng.i(0, 4); k > 0; k--) scatter('deer', ...inF(8), rng, { home: half, yaw: rng.r(0, TAU) });
      for (let k = rng.i(2, 5); k > 0; k--) jSpot('wood', ...inF(3));
      break;
    }
    case 'hill': {
      // a round grassy hill in the middle of the field, big oaks and bushes round its foot, sheep or cattle grazing
      const two = rng.chance(0.3), sc = Math.min(two ? 0.62 : 0.85, (half - 5) / (two ? 40 : 26)) * rng.r(0.7, 1);
      const hx = cx + rng.r(-4, 4), hz = cz + rng.r(-4, 4), hr = jRad(two ? 'hill2' : 'hill', sc);
      if (sc > 0.28) put(two ? 'hill2' : 'hill', hx, hz, { sc, yaw: rng.r(0, TAU), gap: true });
      if (rng.chance(0.5)) fFence(f, 'hedge', rng, false);
      for (let k = rng.i(2, 6); k > 0; k--) { const a = rng.r(0, TAU), d = hr + rng.r(3, 9); put(rng.chance(0.6) ? 'oak' : 'bush', hx + Math.cos(a) * d, hz + Math.sin(a) * d, { sc: rng.r(1, 1.9), gap: true }); }
      const T = rng.chance(0.6) ? [['sheep', 7], ['lamb', 2.5], ['sheep2', 1]] : [['cow', 5], ['cow2', 3], ['calf', 2]];
      for (let k = rng.i(4, 10), a0 = rng.r(0, TAU); k > 0; k--) { const a = a0 + rng.r(-0.8, 0.8), d = hr + rng.r(4, 10), e = jPick(T, rng); if (jFree(hx + Math.cos(a) * d, hz + Math.sin(a) * d, 1)) scatter(e[0], hx + Math.cos(a) * d, hz + Math.sin(a) * d, rng, { home: 6, yaw: rng.r(0, TAU) }); }
      for (let k = rng.i(1, 3); k > 0; k--) jSpot('pasture', ...inF(4));
      break;
    }
    case 'pond': {
      fPond(cx + rng.r(-6, 6), cz + rng.r(-6, 6), Math.min(24, half * 0.62), rng);
      fWild(x0, z0, x1, z1, F_MEADOW, 12, 1, rng);
      break;
    }
    default: {   // a meadow: a lone tree or two, bales now and then, bushes
      if (rng.chance(0.4)) fFence(f, 'hedge', rng, false);
      fWild(x0, z0, x1, z1, F_MEADOW, 12, 1, rng);
      if (rng.chance(0.3)) for (let k = rng.i(3, 8); k > 0; k--) put(rng.pick(['bale', 'balew']), ...inF(5), { yaw: rng.r(0, TAU) });
      for (let k = rng.i(1, 3); k > 0; k--) jSpot('meadow', ...inF(3));
    }
  }
}
// crop rows: along the field's row direction, ROW_W apart on the whole map's grid (so they sit on the ground's
// stripes), 3 m pieces, a tractor's track left every dozen rows or so
function fRows(f, def, rng) {
  const along = f.rowX, a0 = (along ? f.x0 : f.z0) + 2, a1 = (along ? f.x1 : f.z1) - 2, c0 = (along ? f.z0 : f.x0) + 2, c1 = (along ? f.z1 : f.x1) - 2;
  const tram = rng.i(9, 14), yaw = along ? 0 : Math.PI / 2;
  for (let n = Math.ceil(c0 / ROW_W - 0.5); (n + 0.5) * ROW_W < c1; n++) {
    if (((n % tram) + tram) % tram === 0) continue;
    const c = (n + 0.5) * ROW_W;
    for (let a = a0 + 1.5; a < a1 - 1.5; a += 3) {
      if (rng.chance(0.04)) continue;
      const x = along ? a : c, z = along ? c : a;
      if (islandD(x, z) > 0.93 || jAt(x, z, 1) > 0.1 || jAt(x, z, 0) > 0.15) continue;
      scatter(def, x, z, rng, { yaw: yaw + (rng.chance(0.5) ? Math.PI : 0) + rng.r(-0.03, 0.03) });
    }
  }
  occRect(f.x0 + 1, f.z0 + 1, f.x1 - 1, f.z1 - 1);
}
// a pond: water, reeds round it, a willow, ducks and geese on the bank
function fPond(x, z, r, rng) {
  jDisc(x, z, r, 6, 1);
  FARM.ponds.push({ x, z, r });
  occMark(x, z, r + 2);
  for (let k = 0; k < Math.round(r * 0.9); k++) { const a = rng.r(0, TAU), d = r + rng.r(1, 3); jPut('reeds', x + Math.cos(a) * d, z + Math.sin(a) * d, rng, { clear: true, water: true, sc: rng.r(0.8, 1.3) }); }
  for (let k = rng.i(1, 3); k > 0; k--) { const a = rng.r(0, TAU), d = r + rng.r(5, 9); jPut('willow', x + Math.cos(a) * d, z + Math.sin(a) * d, rng, { clear: true, gap: true, sc: rng.r(0.8, 1.2) }); }
  for (let k = rng.i(3, 8); k > 0; k--) { const a = rng.r(0, TAU), d = r + rng.r(2, 5); scatter(rng.pick(['duck', 'duck', 'mallard', 'goose']), x + Math.cos(a) * d, z + Math.sin(a) * d, rng, { home: 5 }); }
  for (let k = 0; k < 4; k++) { const a = rng.r(0, TAU); jSpot('pond', x + Math.cos(a) * (r + 3), z + Math.sin(a) * (r + 3)); }
}
// [name, weight, smallest scale, biggest]; null for bare ground
const F_WOOD = [['oak', 4, 1.2, 2.6], ['tree', 4, 1.6, 2.6], ['tree2', 3, 1.6, 2.6], ['pine', 2, 1.6, 2.8], ['poplar', 1, 1, 1.5], [null, 2]];
const F_UNDER = [['bush', 5, 0.9, 1.6], ['log', 1.5, 0.8, 1.2], ['rock', 1, 0.8, 1.4], [null, 5]];
const F_MEADOW = [['oak', 1.2, 1, 2.2], ['tree', 1, 1.4, 2.2], ['bush', 3, 0.9, 1.5], ['rock', 1, 0.7, 1.3], [null, 16]];
const F_WILD = [['oak', 2, 1, 2.3], ['tree', 3, 1.4, 2.4], ['tree2', 1.5, 1.5, 2.6], ['pine', 2, 1.4, 2.4], ['bush', 4, 0.9, 1.6], ['rock', 2, 0.8, 1.6], ['boulder', 0.6, 0.8, 1.4], [null, 6]];
const F_SPOT = { oak: 'wood', tree: 'wood', tree2: 'wood', pine: 'wood', log: 'wood', bush: 'meadow' };
function fWild(x0, z0, x1, z1, T, step, pad, rng) {
  for (let z = z0; z < z1; z += step) for (let x = x0; x < x1; x += step) {
    const px = x + rng.r(0, step), pz = z + rng.r(0, step), e = jPick(T, rng);
    if (!e[0] || px > x1 || pz > z1 || islandD(px, pz) > 0.93) continue;
    if (jPut(e[0], px, pz, rng, { sc: rng.r(e[2], e[3]), yaw: rng.r(0, TAU), pad, gap: true }) && F_SPOT[e[0]] && rng.chance(0.4)) jSpot(F_SPOT[e[0]], px, pz);
  }
}
// the squares left wild: by the coast, round the landmarks, among the hills; sheep graze there in the north
function fWildSquares(rng) {
  for (const b of CITY.blocks) {
    if (b.kind !== 'wild') continue;
    // a hill or two first (the coast's downs, the rough ground round the landmarks)
    for (let k = rng.i(0, 3); k > 0; k--) { const two = rng.chance(0.3); jPut(two ? 'hill2' : 'hill', rng.r(b.x0 + 18, b.x1 - 18), rng.r(b.z0 + 18, b.z1 - 18), rng, { sc: two ? rng.r(0.3, 0.55) : rng.r(0.35, 0.8), yaw: rng.r(0, TAU), pad: 4, gap: true, coast: 0.9 }); }
    fWild(b.x0, b.z0, b.x1, b.z1, F_WILD, 9, 1, rng);
    if (b.cz < -350 && rng.chance(0.5)) for (let k = rng.i(4, 10), hx = rng.r(b.x0 + 10, b.x1 - 10), hz = rng.r(b.z0 + 10, b.z1 - 10); k > 0; k--) if (islandD(hx, hz) < 0.9) scatter(rng.chance(0.8) ? 'sheep' : 'lamb', hx + rng.r(-6, 6), hz + rng.r(-6, 6), rng, { home: 18 });
    for (let k = rng.i(1, 3); k > 0; k--) jSpot('meadow', rng.r(b.x0, b.x1), rng.r(b.z0, b.z1));
  }
}

// ---------- a farmstead: house, barn, silo, sheds round a yard, hens, a dog, the tractor ----------
// Its frame: the middle of its square, +z towards the lane it's on (or the south when it has none).
function fFarmstead(F, rng, start, { hasV, hasH }) {
  const b = F.b, yaw = hasH(b.i, b.j + 1) ? 0 : hasV(b.i + 1, b.j) ? Math.PI / 2 : hasH(b.i, b.j) ? Math.PI : hasV(b.i, b.j) ? -Math.PI / 2 : 0;
  const c = { x: b.cx, z: b.cz, yaw }; F.c = c;
  const W = (lx, lz) => toWorld(c.x, c.z, yaw, lx, lz);
  const put = (def, lx, lz, ly = 0, o = {}) => jPut(def, ...W(lx, lz), rng, Object.assign({ clear: true, trail: true, yaw: yaw + ly }, o));
  // the yard, and the track out to the lane
  jLine([W(-12, -6), W(12, -6)], 2, 17, 8, 0.5);
  jLine([W(0, 20), W(0, 46)], 0, 1.4, 1, 0.5);
  // (the goo's spot, kept clear)
  const st = start ? rng.pick([[0, 4], [-4, -2], [6, 8], [8, -4], [-8, 6]]) : null;
  if (st) occMark(...W(st[0], st[1]), 2.5);
  // the farmhouse
  { const w = rng.r(9, 11), d = rng.r(7.5, 9), h = rng.chance(0.75) ? 6.2 : 3.4, rh = rng.r(2.8, 3.6), wall = rng.pick(F_WALL), roof = rng.pick(F_ROOF);
    const parts = [
      part('p_box', 0, 0, 0, w, h, d, wall, MAT.facade), part('p_gable', 0, h, 0, w + 0.7, rh, d + 0.8, roof),
      part('p_box', -w * 0.3, h + rh * 0.3, 0, 0.9, rh * 0.95, 0.9, '#a8604a'), part('p_box', w * 0.15, 0, d / 2 + 0.02, 1.1, 2.2, 0.12, '#6a4a32'),
      part('p_box', w * 0.15, 2.3, d / 2 + 0.5, 2.4, 0.15, 1.2, roof),
    ];
    fBuilding(...W(-14, 10), yaw, parts, w + 0.7, d + 0.8, h + rh, rng); }
  put('logpile', -21, 4, Math.PI / 2);
  // the barn, its doors to the yard; the silo, grain bins, the stable
  put(rng.chance(0.6) ? 'barn' : 'barn2', 16, -6, -Math.PI / 2, { gap: true });
  // the big sheds round the back of the yard: machinery, a poultry house, a hay barn, cattle
  F.sheds = 0;
  for (const [lx, lz, ly] of shuffle(F_SHED_AT.slice(), rng.f).slice(0, rng.i(2, 4))) if (fShed(...W(lx, lz), yaw + ly, rng)) F.sheds++;
  if (rng.chance(0.6)) put('silo', 25, -19, 0, { gap: true });
  for (let k = rng.i(0, 4), x = -2; k > 0; k--, x += 8) put('grainbin', x, -21, 0, { gap: true });
  if (rng.chance(0.35)) put('stable', -16, -16, 0, { gap: true });
  // hay by the barn, the coop and the hens, the dog's kennel, water, the tractor and the pickup
  for (let k = rng.i(1, 3); k > 0; k--) put(rng.chance(0.5) ? 'balestack' : 'haystack', 27 + rng.r(-2, 2), 4 + k * 6, rng.r(0, 1), { gap: true });
  if (put('coop', 4, 15, 0)) for (let k = rng.i(6, 11); k > 0; k--) scatter(rng.chance(0.5) ? 'hen' : 'hen2', ...W(4 + rng.r(-4, 4), 10 + rng.r(-3, 3)), rng, { home: 5 });
  scatter('rooster', ...W(6, 9), rng, { home: 5 });
  if (put('kennel', -5, 20, 0)) scatter('dog', ...W(-5, 18), rng, { home: 4 });
  put(rng.chance(0.5) ? 'well' : 'pump', -2, 2, rng.r(0, TAU));
  put('trough', -24, -4, Math.PI / 2);
  put(rng.pick(['tractor', 'tractor', 'tractor2', 'tractor3']), 6, -5, rng.r(-0.5, 0.5) + Math.PI / 2, { still: true });
  put('pickup', -26, 18, rng.r(-0.2, 0.2), { still: true });
  if (rng.chance(0.5)) put('trailer', 12, 8, rng.r(0, TAU));
  if (rng.chance(0.4)) put('quad', -10, -2, rng.r(0, TAU));
  // a pig pen
  if (rng.chance(0.45)) {
    const [px0, pz0, px1, pz1] = fLocRect(c, -30, -22, -21, -13);
    fEdge('rail', px0, pz0, px1, pz0, rng); fEdge('rail', px0, pz1, px1, pz1, rng); fEdge('rail', px0, pz0, px0, pz1, rng); fEdge('rail', px1, pz0, px1, pz1, rng, [4.5]);
    for (let k = rng.i(2, 4); k > 0; k--) scatter('pig', rng.r(px0 + 1.5, px1 - 1.5), rng.r(pz0 + 1.5, pz1 - 1.5), rng, { home: 2.5 });
    for (let k = rng.i(2, 5); k > 0; k--) scatter('piglet', rng.r(px0 + 1, px1 - 1), rng.r(pz0 + 1, pz1 - 1), rng, { home: 2 });
  }
  // the kitchen garden behind the house
  fRect(...fLocRect(c, -30, -8, -22, 2), 2, 1);
  for (let k = 0; k < 4; k++) jSpot('veg', ...W(-26 + rng.r(-2, 2), -6 + k * 2.4));
  // people, the cat; the yard's small things (made when the goo comes near)
  for (let k = rng.i(2, 4); k > 0; k--) place(rng.pick(['farmer', 'farmer', 'farmer2']), ...W(rng.r(-20, 20), rng.r(-12, 16)), rng.r(0, TAU), rng, { wander: 14 });
  scatter('cat', ...W(rng.r(-10, 10), rng.r(-4, 12)), rng, { home: 4 });
  for (const [lx, lz] of [[0, 8], [8, 2], [-8, 2], [10, -12], [-10, -8], [2, -12], [-18, 18], [16, 12]]) jSpot('yard', ...W(lx, lz));
  if (start) fStart(c, st, rng);
}
// (the sheds' places in a farmstead's frame, and their turn)
const F_SHED_AT = [[-15, -32, 0], [14, -33, 0], [33, 4, Math.PI / 2], [-33, -8, Math.PI / 2], [-31, 24, Math.PI / 2], [30, 28, 0]];
// a big farm shed: a machinery shed (green or grey steel), a long low poultry house, a tall hay barn, a cattle shed
function fShed(x, z, yaw, rng) {
  const k = rng.pick(['mach', 'mach', 'poultry', 'hay', 'cattle']);
  const [w, h, d] = k === 'poultry' ? [rng.r(28, 34), 3.2, rng.r(9, 10)] : k === 'hay' ? [rng.r(18, 24), rng.r(7.5, 9), rng.r(11, 13)] : k === 'cattle' ? [rng.r(22, 28), 5, rng.r(12, 14)] : [rng.r(16, 22), rng.r(6, 7.5), rng.r(11, 13)];
  const wall = k === 'poultry' ? rng.pick(['#e8e0cc', '#d8d4c4']) : k === 'cattle' ? rng.pick(['#a8a49a', '#8a8a82']) : rng.pick(['#5f7a5a', '#6a7e86', '#8a949a', '#4f6a7a', '#7a6a5a']);
  const roof = rng.pick(['#5a6062', '#6a7072', '#4a5a5a', '#7a8282']), rh = k === 'hay' ? 2.6 : k === 'poultry' ? 1.4 : 2;
  const parts = [part('p_box', 0, 0, 0, w, h, d, wall), part('p_gable', 0, h, 0, w + 0.6, rh, d + 0.8, roof)];
  if (k === 'mach') parts.push(part('p_box', -w * 0.18, 0, d / 2 + 0.03, w * 0.42, h * 0.78, 0.1, '#3a3e40'));
  else if (k === 'cattle') parts.push(part('p_box', 0, 1.2, d / 2 + 0.03, w * 0.86, 2.2, 0.1, '#3a3e40'));
  else if (k === 'hay') { parts.push(part('p_box', 0, 0, d / 2 + 0.03, w * 0.9, h * 0.62, 0.1, '#e0c060')); for (let i = 0; i < 4; i++) parts.push(part('p_box', -w / 2 + 0.4 + i * (w - 0.8) / 3, 0, d / 2 + 0.25, 0.4, h, 0.4, '#5a6062')); }
  else for (let i = 0; i < 6; i++) parts.push(part('p_box', -w / 2 + w * (i + 0.5) / 6, h * 0.55, d / 2 + 0.03, 1.4, 0.6, 0.08, '#3a3e40'));
  // (no gap kept to the barn and the other sheds: they stand round the back and sides of the yard, which is open to
  // its lane at the front and to the fields all round)
  return fBuilding(x, z, yaw, parts, w + 0.6, d + 0.8, h + rh, rng, { nogap: true });
}
const F_WALL = ['#f4ead8', '#efe4cc', '#e2d2b4', '#d8c8b0', '#f2e2c8', '#e8d8c0'];
const F_ROOF = ['#6a3a32', '#4a4a52', '#8a5a4a', '#5a4a42', '#7a4a3a'];
function fBuilding(x, z, yaw, parts, w, d, h, rng, o = {}) {
  const r = Math.hypot(w, d) / 2, s = Math.max(h, Math.max(w, d) * 1.15) * 0.78;
  if (!o.force && (!jFree(x, z, r * 0.8, { clear: true, trail: true }) || (!o.nogap && !gapFree(x, z, r, s)))) return null;
  occMark(x, z, r); gapMark(x, z, r, s);
  return building(x, z, yaw, parts, w, d, h);
}
// the start: the goo in a farmyard, and lots to eat round it
function fStart(c, st, rng) {
  const [sx, sz] = toWorld(c.x, c.z, c.yaw, st[0], st[1]);
  let have = 0;
  WORLD.grids[0].each(sx - 10, sz - 10, sx + 10, sz + 10, it => { if (it.s < 0.6 && Math.hypot(it.x - sx, it.z - sz) < 10) have++; });
  for (let n = 0; n < Math.min(70, 80 - have); n++) { const a = rng.r(0, TAU), d = rng.r(1.6, 10); fTiny(rng.pick(['egg', 'egg', 'apple', 'carrot', 'cabbage', 'lettuce', 'milkcan', 'wcan', 'boot', 'sacks', 'hay', 'chick', 'chick', 'pumpkin', 'apple', 'can', 'bottle', 'ball']), sx + Math.cos(a) * d, sz + Math.sin(a) * d, rng); }
  CITY.parkC = [c.x, c.z];
  CITY.start = [sx, sz];
  CITY.startSpots = [];
}
function fTiny(def, x, z, rng) {
  if (jAt(x, z, 1) > 0.45 || islandD(x, z) > 0.985) return null;   // (not in a pond or the sea)
  return scatter(def, x, z, rng, { home: 3 });
}

// ---------- the village: cottages along the lanes round the green, the pub and the shop, people ----------
function fVillage(V, rng, { hasV, hasH }) {
  const put = (def, x, z, o = {}) => jPut(def, x, z, rng, Object.assign({ clear: true, trail: true }, o));
  // the green: a duck pond, an oak, benches and lamps round it
  fPond(V.x, V.z, 13, rng);
  put('oak', V.x + 26, V.z - 8, { sc: 1.1, gap: true });
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.3, x = V.x + Math.cos(a) * 21, z = V.z + Math.sin(a) * 21; const bn = put('bench', x, z, { yaw: Math.atan2(V.x - x, V.z - z) }); if (bn && rng.chance(0.4)) sitOn(bn, 0.3, 0.1, 'bench', rng); }
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, x = V.x + Math.cos(a) * 29, z = V.z + Math.sin(a) * 29; put('lamp', x, z, { yaw: rng.r(0, TAU) }); }
  // cottages facing the lanes near the green; a few bigger: the pub, the shop, the hall
  for (const [ax, az, bx, bz] of FARM.lanes) {
    if (segD(V.x, V.z, ax, az, bx, bz) > 230) continue;
    const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
    for (let t = rng.r(4, 12); t < L - 4; t += rng.r(19, 24)) for (const side of [1, -1]) {
      const px = ax + ux * t, pz = az + uz * t, nx = -uz * side, nz = ux * side, x = px + nx * 11, z = pz + nz * 11;
      if (Math.hypot(x - V.x, z - V.z) > 240 || rng.chance(0.15)) continue;
      fCottage(x, z, Math.atan2(-nx, -nz), rng, rng.chance(0.12));
    }
  }
  for (let k = 0; k < 26; k++) { const a = rng.r(0, TAU), d = rng.r(18, 150); place(rng.pick(['person', 'person2', 'farmer', 'farmer2']), V.x + Math.cos(a) * d, V.z + Math.sin(a) * d, rng.r(0, TAU), rng, { wander: 16 }); }
  for (let k = 0; k < 5; k++) { const a = rng.r(0, TAU), d = rng.r(20, 120); scatter(rng.pick(['dog', 'cat']), V.x + Math.cos(a) * d, V.z + Math.sin(a) * d, rng, { home: 5 }); }
}

// a cottage facing +z of its yaw (big: the pub, the shop or the hall, with an awning): its front path and back garden's
// small things, now and then a car by it, a mailbox, a fruit tree in the garden
function fCottage(x, z, yaw, rng, big) {
  const put = (def, px, pz, o = {}) => jPut(def, px, pz, rng, Object.assign({ clear: true, trail: true }, o));
  const w = big ? rng.r(13, 16) : rng.r(7, 9), d = big ? rng.r(8, 10) : rng.r(6, 7.5), h = big || rng.chance(0.55) ? 6.2 : 3.4, rh = rng.r(2.6, 3.4);
  const wall = rng.pick(big ? ['#e8d8c0', '#d8c8b0', '#f4ead8'] : HOUSE_WALL.concat(F_WALL)), roof = rng.pick(F_ROOF.concat(HOUSE_ROOF));
  const parts = [part('p_box', 0, 0, 0, w, h, d, wall, MAT.facade), part('p_gable', 0, h, 0, w + 0.6, rh, d + 0.7, roof), part('p_box', w * 0.3, h + rh * 0.3, 0, 0.8, rh * 0.9, 0.8, '#a8604a'), part('p_box', 0, 0, d / 2 + 0.02, 1.1, 2.2, 0.12, rng.pick(['#3a5a8a', '#8a3a3a', '#3a6a4a', '#6a4a32']))];
  if (big) parts.push(part('p_box', 0, 2.6, d / 2 + 0.4, w * 0.8, 0.5, 0.6, rng.pick(AWNING)));
  if (!fBuilding(x, z, yaw, parts, w + 0.6, d + 0.7, h + rh, rng)) return false;
  jSpot('village', ...toWorld(x, z, yaw, rng.r(-3, 3), d / 2 + 2.5));
  jSpot('garden', ...toWorld(x, z, yaw, rng.r(-3, 3), -d / 2 - 3));
  if (rng.chance(0.35)) put(rng.pick(['car', 'van', 'pickup']), ...toWorld(x, z, yaw, w / 2 + 2.6, 1), { yaw: yaw + rng.r(-0.1, 0.1), still: true });
  if (rng.chance(0.3)) put('mailbox', ...toWorld(x, z, yaw, -w / 2 - 0.5, d / 2 + 3), { yaw });
  if (rng.chance(0.55)) put(rng.pick(['appletree', 'blossom', 'oak', 'peartree']), ...toWorld(x, z, yaw, rng.r(-w / 2, w / 2), -d / 2 - rng.r(5, 8)), { sc: rng.r(0.75, 1), gap: true });
  return true;
}
// the village's other squares: closes of cottages along a track through the middle, or allotments; trees and
// people in what's left (the green itself kept open)
const F_VGREEN = [['oak', 1, 0.7, 1.1], ['blossom', 1, 0.8, 1.1], ['appletree', 1, 0.8, 1.1], ['bush', 3, 0.8, 1.3], [null, 10]];
function fVillageSquares(V, rng) {
  occMark(V.x, V.z, 34);
  for (const b of CITY.blocks) {
    if (b.kind !== 'village') continue;
    const x0 = b.x0 + 8, x1 = b.x1 - 8, z0 = b.z0 + 8, z1 = b.z1 - 8;
    if (Math.hypot(b.cx - V.x, b.cz - V.z) > 90 && rng.chance(0.3)) fAllotments(x0, z0, x1, z1, rng);
    else {
      const alongX = rng.chance(0.5), c = (alongX ? (z0 + z1) : (x0 + x1)) / 2 + rng.r(-6, 6), a0 = alongX ? b.x0 : b.z0, a1 = alongX ? b.x1 : b.z1;
      jLine(alongX ? [[a0, c], [a1, c]] : [[c, a0], [c, a1]], 0, 1.5, 1, 0.5);
      for (let t = a0 + rng.r(10, 16); t < a1 - 10; t += rng.r(17, 22)) for (const side of [1, -1]) {
        if (rng.chance(0.12)) continue;
        const x = alongX ? t : c + side * 10, z = alongX ? c + side * 10 : t;
        fCottage(x, z, alongX ? (side > 0 ? Math.PI : 0) : (side > 0 ? -Math.PI / 2 : Math.PI / 2), rng, false);
      }
    }
    fWild(b.x0 + 3, b.z0 + 3, b.x1 - 3, b.z1 - 3, F_VGREEN, 9, 1, rng);
    for (let k = rng.i(3, 7); k > 0; k--) place(rng.pick(['person', 'person2', 'farmer']), rng.r(b.x0 + 8, b.x1 - 8), rng.r(b.z0 + 8, b.z1 - 8), rng.r(0, TAU), rng, { wander: 14 });
    if (rng.chance(0.6)) scatter(rng.pick(['dog', 'cat']), rng.r(b.x0 + 8, b.x1 - 8), rng.r(b.z0 + 8, b.z1 - 8), rng, { home: 6 });
  }
}
// allotments: plots of dug soil between grass paths, a shed on most, tunnels, bees, a scarecrow, people digging
function fAllotments(x0, z0, x1, z1, rng) {
  const put = (def, x, z, o = {}) => jPut(def, x, z, rng, Object.assign({ clear: true }, o));
  const pw = 10, pd = 14;
  for (let x = x0; x + pw <= x1; x += pw + 2.6) for (let z = z0; z + pd <= z1; z += pd + 2.6) {
    if (rng.chance(0.12)) continue;
    fRect(x + 0.5, z + 0.5, x + pw - 0.5, z + pd - 4, 2, 1);
    for (let k = 0; k < 3; k++) jSpot('veg', x + rng.r(2, pw - 2), z + rng.r(2, pd - 6));
    if (rng.chance(0.6)) {
      const sw = rng.r(2.2, 2.8), sd = rng.r(1.8, 2.4), col = rng.pick(['#6a8a5a', '#8a6a4a', '#5a7a9a', '#a87a5a', '#7a6a5a']);
      fBuilding(x + rng.r(2, pw - 2), z + pd - 2, rng.pick([0, Math.PI]), [part('p_box', 0, 0, 0, sw, 1.9, sd, col), part('p_gable', 0, 1.9, 0, sw + 0.3, 0.7, sd + 0.3, rng.pick(F_ROOF))], sw + 0.3, sd + 0.3, 2.6, rng);
    } else if (rng.chance(0.4)) put('greenhouse', x + pw / 2, z + pd - 3, { yaw: Math.PI / 2 });
    if (rng.chance(0.25)) put('beehive', x + rng.r(1, pw - 1), z + pd - 1.2, { yaw: rng.r(0, TAU) });
    if (rng.chance(0.15)) put('scarecrow', x + pw / 2, z + pd / 2 - 2, { yaw: rng.r(0, TAU) });
    if (rng.chance(0.3)) place(rng.pick(['farmer', 'farmer2', 'person']), x + pw / 2, z + pd - 5, rng.r(0, TAU), rng, { wander: 5 });
  }
}

// ---------- round the landmarks ----------
function fLandmarkScenes(LM, rng) {
  const ring = (L, d0, d1, fn, n) => { for (let k = 0; k < n; k++) { const a = rng.r(0, TAU), d = rng.r(d0, d1); fn(L.x + Math.cos(a) * d, L.z + Math.sin(a) * d, a); } };
  const put = (def, x, z, o = {}) => jPut(def, x, z, rng, Object.assign({ clear: true, trail: true }, o));
  // the fair round the hay-bale cow: bales, people come to look, a tractor and trailer, stalls
  { const L = LM('lm_haycow'); jDisc(L.x, L.z, L.r + 20, 6, 3, 0.5);
    ring(L, L.r + 4, L.r + 16, (x, z) => put(rng.pick(['bale', 'balew', 'balestack']), x, z, { yaw: rng.r(0, TAU) }), 16);
    ring(L, L.r + 6, L.r + 26, (x, z) => place(rng.pick(['person', 'person2', 'farmer', 'farmer2']), x, z, rng.r(0, TAU), rng, { wander: 10 }), 22);
    ring(L, L.r + 20, L.r + 30, (x, z) => put(rng.pick(['hotdog', 'kiosk', 'umbrella', 'picnic']), x, z, { yaw: rng.r(0, TAU) }), 6);
    ring(L, L.r + 6, L.r + 24, (x, z) => jSpot('fair', x, z), 8); }
  // the great barn's own farmyard: hens, tractors, bales
  { const L = LM('lm_barn'); jDisc(L.x, L.z, L.r + 16, 6, 2, 0.5);
    ring(L, L.r + 4, L.r + 14, (x, z) => put(rng.pick(['bale', 'balestack', 'trailer', 'haystack']), x, z, { yaw: rng.r(0, TAU), gap: true }), 10);
    ring(L, L.r + 4, L.r + 14, (x, z) => scatter(rng.pick(['hen', 'hen2', 'hen', 'rooster']), x, z, rng, { home: 6 }), 14);
    ring(L, L.r + 6, L.r + 16, (x, z) => place(rng.pick(['farmer', 'farmer2']), x, z, rng.r(0, TAU), rng, { wander: 10 }), 5);
    ring(L, L.r + 4, L.r + 12, (x, z) => jSpot('yard', x, z), 8); }
  // the grain elevator: grain bins and trucks round it
  { const L = LM('lm_silo'); jDisc(L.x, L.z, L.r + 14, 6, 2, 0.5);
    ring(L, L.r + 6, L.r + 18, (x, z) => put(rng.pick(['grainbin', 'grainbin', 'truck', 'tractor']), x, z, { yaw: rng.r(0, TAU), gap: true, still: true }), 14); }
  // the windmill and the water tower: sheep and walkers; the church: people
  for (const [n, who] of [['lm_windmill', ['sheep', 'sheep', 'lamb']], ['lm_wtower', ['person', 'farmer']], ['lm_church', ['person', 'person2', 'person']], ['lm_bighill', ['sheep', 'sheep', 'lamb', 'sheep2']]]) {
    const L = LM(n);
    ring(L, L.r + 4, L.r + 30, (x, z) => { if (islandD(x, z) < 0.92 && jAt(x, z, 1) < 0.1) scatter(rng.pick(who), x, z, rng, { home: 10, wander: 10, yaw: rng.r(0, TAU) }); }, n === 'lm_bighill' ? 26 : 10);
  }
}

// ---------- on the lanes: pickups and tractors going round, a cyclist ----------
function fRoadLife(rng) {
  for (const L of FARM.loops) {
    const [x0, z0, x1, z1] = L, r = [x0 + 1.5, z0 + 1.5, x1 - 1.5, z1 - 1.5];
    for (let k = rng.i(1, 3); k > 0; k--) scatter(rng.pick(['pickup', 'pickup', 'tractor', 'tractor2', 'tractor3']), x0, z0, rng, { loop: r, u: rng.r(0, 1), dir: 1, sp: rng.r(3.5, 6) });
  }
}

// ---------- the small things of a square, made when the goo first comes near it ----------
function genFarmTiny(b) {
  if (b.tiny || b.type < 0) return;
  b.tiny = true;
  const rng = RNG(CITY.seed * 19 + b.i * 331 + b.j * 7), ring = (x, z, r0, r1) => { const a = rng.r(0, TAU), d = rng.r(r0, r1); return [x + Math.cos(a) * d, z + Math.sin(a) * d]; };
  for (const s of b.spots) {
    const t = (def, r0, r1) => fTiny(def, ...ring(s.x, s.z, r0, r1), rng);
    switch (s.k) {
      case 'yard': for (let n = rng.i(2, 5); n > 0; n--) t(rng.pick(['egg', 'egg', 'milkcan', 'wcan', 'boot', 'sacks', 'hay', 'pitchfork', 'barrow', 'chick', 'chick', 'can']), 0.4, 3); break;
      case 'veg': for (let n = rng.i(2, 5); n > 0; n--) t(rng.pick(['cabbage', 'lettuce', 'carrot', 'carrot', 'pumpkin']), 0, 2.2); if (rng.chance(0.15)) t('bigpumpkin', 0, 2); break;
      case 'apple': for (let n = rng.i(1, 4); n > 0; n--) t('apple', 0.4, 2.4); break;
      case 'flowers': for (let n = rng.i(1, 3); n > 0; n--) t('hibiscus', 0.4, 2.4); break;
      case 'pond': for (let n = rng.i(1, 3); n > 0; n--) t(rng.pick(['duckling', 'duckling', 'frog']), 0, 2.5); break;
      case 'wood': for (let n = rng.i(1, 3); n > 0; n--) t(rng.pick(['mushroom', 'mushroom', 'bunny', 'hedgehog', 'fox', 'pebble']), 0.5, 3); break;
      case 'meadow': case 'pasture': for (let n = rng.i(1, 3); n > 0; n--) t(rng.pick(['bunny', 'hibiscus', 'pebble', 'hedgehog', 'mushroom']), 0, 3); break;
      case 'wheat': for (let n = rng.i(2, 5); n > 0; n--) t('wheat', 0, 2.5); if (rng.chance(0.2)) t('bunny', 0, 2); break;
      case 'stubble': for (let n = rng.i(2, 4); n > 0; n--) t(rng.pick(['hay', 'hay', 'wheat', 'bunny']), 0, 3); break;
      case 'plow': for (let n = rng.i(1, 3); n > 0; n--) t(rng.pick(['pebble', 'carrot', 'boot']), 0, 3); break;
      case 'village': for (let n = rng.i(2, 4); n > 0; n--) t(rng.pick(['gnome', 'wcan', 'ball', 'bottle', 'cup', 'cat', 'boot', 'milkcan']), 0, 2.5); break;
      case 'garden': for (let n = rng.i(2, 5); n > 0; n--) t(rng.pick(['gnome', 'cabbage', 'lettuce', 'carrot', 'wcan', 'pumpkin', 'barrow', 'hibiscus']), 0, 3); break;
      case 'fair': for (let n = rng.i(2, 5); n > 0; n--) t(rng.pick(['pumpkin', 'apple', 'hay', 'ball', 'cup', 'bottle', 'can']), 0, 3); break;
    }
  }
  // and a scattering everywhere
  for (let k = 0; k < 6; k++) fTiny(rng.pick(['pebble', 'bunny', 'hibiscus', 'mushroom', 'apple', 'egg', 'hedgehog']), rng.r(b.x0, b.x1), rng.r(b.z0, b.z1), rng);
}

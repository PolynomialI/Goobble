// ============================================================
// The city: an island of blocks, from a park full of small things to a downtown of towers
// ============================================================
// x runs east, z south; the camera looks north (toward -z). Streets run on a grid: the road of each cell is along
// its west and north edges, then the block. The start park is in the south; downtown, with the landmarks, north.
const CITY = {
  P: 84, ROAD: 12, SIDE: 3.5, NX: 22, NZ: 24, X0: 0, Z0: 0,
  dt: [6, -498], start: [6, 538],
  blocks: [], noRoad: [], roads: [], typeTex: null, seed: 1,
};
const BT = { shore: 0, house: 1, shop: 2, office: 3, tower: 4, park: 5, plaza: 6, start: 7 };
CITY.X0 = -CITY.NX * CITY.P / 2; CITY.Z0 = -CITY.NZ * CITY.P / 2;
// the island: a rounded square (superellipse) a little bigger than the grid, its coast wobbling
const ISLAND = { a: CITY.NX * CITY.P / 2 + 70, b: CITY.NZ * CITY.P / 2 + 70 };
function islandD(x, z) {
  const ang = Math.atan2(z, x);
  return Math.pow(Math.pow(Math.abs(x) / ISLAND.a, 4) + Math.pow(Math.abs(z) / ISLAND.b, 4), 0.25) + 0.012 * Math.sin(ang * 7 + 1) + 0.008 * Math.sin(ang * 13 + 2);
}
// a block's rectangle (its sidewalk included) from its grid cell
function blockRect(i, j) { const { P, ROAD, X0, Z0 } = CITY; return { x0: X0 + i * P + ROAD, z0: Z0 + j * P + ROAD, x1: X0 + (i + 1) * P, z1: Z0 + (j + 1) * P }; }
// merged blocks (no road between them): the start park and the bigger landmarks
function mergedRect(i0, j0, i1, j1) { const a = blockRect(i0, j0), b = blockRect(i1, j1); return { x0: a.x0, z0: a.z0, x1: b.x1, z1: b.z1 }; }

function genCity(seed = 1) {
  const { P, NX, NZ, X0, Z0 } = CITY;
  CITY.seed = seed;
  worldReset(X0 - 400, Z0 - 400, NX * P + 800, NZ * P + 800);
  CITY.blocks = []; CITY.noRoad = []; CITY.typeTex = new Uint8Array(NX * NZ);
  const R = RNG(seed * 7919 + 17);
  // landmarks, by block (their own block, or 2x2 merged): placed round downtown, the clock tower and the wheel
  // further out for the middle of a round
  const LMS = [
    { def: 'lm_needle', i: 10, j: 5, w: 2 }, { def: 'lm_lattice', i: 10, j: 2, w: 2 }, { def: 'lm_twist', i: 7, j: 6, w: 1 },
    { def: 'lm_saucer', i: 14, j: 5, w: 1 }, { def: 'lm_crown', i: 12, j: 8, w: 1 }, { def: 'lm_clock', i: 6, j: 12, w: 1 }, { def: 'lm_wheel', i: 15, j: 13, w: 1 },
  ];
  const START = { i: 10, j: 17, w: 2 };
  const taken = new Map();
  for (const L of LMS) for (let a = 0; a < L.w; a++) for (let b = 0; b < L.w; b++) taken.set((L.i + a) + (L.j + b) * NX, L);
  for (let a = 0; a < START.w; a++) for (let b = 0; b < START.w; b++) taken.set((START.i + a) + (START.j + b) * NX, START);

  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const r = blockRect(i, j), cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
    const inside = [[r.x0, r.z0], [r.x1, r.z0], [r.x0, r.z1], [r.x1, r.z1]].every(([x, z]) => islandD(x, z) < 0.975);
    const b = { i, j, ...r, cx, cz, type: BT.shore, tiny: false, lm: null };
    const L = taken.get(i + j * NX);
    if (L === START) b.type = BT.start;
    else if (L) { b.type = BT.plaza; b.lm = L; }
    else if (!inside) b.type = islandD(cx, cz) < 1 ? BT.shore : -1;
    else {
      const d = Math.hypot(cx - CITY.dt[0], (cz - CITY.dt[1]) * 0.9) + (hash2(i * 3, j * 5) - 0.5) * 120;
      b.type = d < 250 ? BT.tower : d < 520 ? BT.office : d < 760 ? BT.shop : BT.house;
      // (inner houses give way to blocks of flats now and then: the mid-size buildings between shops and offices)
      b.apt = b.type === BT.house && d < 1050 && hash2(i * 5 + 2, j * 3 + 7) < 0.4;
      if (b.type !== BT.tower && hash2(i * 11 + 3, j * 7 + 1) < 0.09) b.type = BT.park;
    }
    // the wheel stands in a park
    if (L && L.def === 'lm_wheel') b.type = BT.park;
    CITY.typeTex[i + j * NX] = Math.max(0, b.type);
    CITY.blocks.push(b);
  }
  CITY.noRoad.push(mergedRect(START.i, START.j, START.i + 1, START.j + 1));
  for (const L of LMS) if (L.w > 1) CITY.noRoad.push(mergedRect(L.i, L.j, L.i + L.w - 1, L.j + L.w - 1));
  // the start park's centre and the goo's start just south of the fountain
  const sp = CITY.noRoad[0];
  CITY.parkC = [(sp.x0 + sp.x1) / 2, (sp.z0 + sp.z1) / 2];
  CITY.start = [CITY.parkC[0], CITY.parkC[1] + 16];

  // fill the blocks
  for (const b of CITY.blocks) {
    const rng = RNG(seed * 131 + b.i * 977 + b.j * 31);
    if (b.type === BT.house) { if (b.apt) genFlats(b, rng); else genHouses(b, rng); }
    else if (b.type === BT.shop) genShops(b, rng);
    else if (b.type === BT.office) genOffices(b, rng);
    else if (b.type === BT.tower) genTowers(b, rng);
    else if (b.type === BT.park) genPark(b, rng);
    else if (b.type === BT.shore) genShore(b, rng);
  }
  for (const L of LMS) {
    const r = mergedRect(L.i, L.j, L.i + L.w - 1, L.j + L.w - 1), cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
    const it = addStatic(mkItem(PROPS[L.def], cx, cz, 0, 1));
    it.landmark = true;
    if (L.def !== 'lm_wheel') genPlaza(r, RNG(seed + L.i * 7 + L.j), it);
  }
  genStartPark(sp, RNG(seed * 3 + 5));
  genTraffic(RNG(seed * 5 + 3));
}

// ---------- helpers ----------
const HOUSE_WALL = ['#f4ead8', '#f2d7b4', '#e8c4a6', '#dfe8ef', '#f5e6a8', '#cfe3d2', '#f0d2d6', '#e2d6f0'];
const HOUSE_ROOF = ['#d0543e', '#8a5a4a', '#4a6a8a', '#5a7a5a', '#b8643c', '#6a5a7a', '#c4703c'];
const SHOP_WALL = ['#f2e6d0', '#e8c8a0', '#d98a6a', '#c46a4f', '#e8e8e2', '#a8b8c8', '#f0d090', '#b8d0b0', '#e0a8a0'];
const AWNING = ['#ff4d5a', '#2f8bff', '#3fe0a0', '#ffc21f', '#ff8f1f', '#7b55f5', '#ff4fa8', '#18a8d0'];
const OFFICE_WALL = ['#e8e4dc', '#d0d6de', '#c8b8a0', '#b0bcc8', '#e0d0b8', '#9aa8b8'];
const GLASS = ['#7fb8e0', '#5a9ad0', '#7fd0c8', '#8aa8c8', '#a8c8e8', '#6a8aa8', '#88c0d8'];
const ROOFTOP = ['#8a929e', '#a8b0b8', '#70788a'];
// a building item from parts (in its own frame, before its yaw); its eat size from its height and width
function building(x, z, yaw, parts, w, d, h, opts = {}) {
  const s = opts.s || Math.max(h, Math.max(w, d) * 1.15) * 0.78;
  const it = mkItem(PROPS.p_box, x, z, yaw, 1, { parts, s, e: opts.e || s * 0.54, colShape: { hx: w / 2, hz: d / 2, h } });
  it.bld = true;
  return addStatic(it);
}
function scatter(def, x, z, rng, opts = {}) {
  const d = PROPS[def], sc = opts.sc || 1, yaw = opts.yaw !== undefined ? opts.yaw : rng.r(0, TAU);
  const it = mkItem(d, x, z, yaw, sc, { seed: rng.i(0, 1e6) });
  if (d.mover && !opts.still) return addMover(it, newMover(d.mover, it, rng, opts));
  return addStatic(it);
}

function genHouses(b, rng) {
  const { SIDE } = CITY, x0 = b.x0 + SIDE, x1 = b.x1 - SIDE, z0 = b.z0 + SIDE, z1 = b.z1 - SIDE, W = x1 - x0, D = z1 - z0;
  const lots = 4, lw = W / lots;
  for (let row = 0; row < 2; row++) for (let k = 0; k < lots; k++) {
    const lx = x0 + lw * (k + 0.5), north = row === 0, yaw = north ? Math.PI : 0, front = north ? z0 : z1, dir = north ? 1 : -1;
    if (rng.chance(0.08)) { for (let t = 0; t < 3; t++) scatter(pick(['tree', 'tree2', 'pine']), lx + rng.r(-5, 5), front + dir * rng.r(6, 26), rng, { sc: rng.r(0.8, 1.4) }); continue; }
    const w = rng.r(7.5, 11), d = rng.r(7.5, 9.5), floors = rng.chance(0.6) ? 2 : 1, h = floors * 3 + 0.4, rh = rng.r(2.6, 3.8);
    const hz = front + dir * (6 + d / 2), hx = lx + rng.r(-1, 1);
    const wall = rng.pick(HOUSE_WALL), roof = rng.pick(HOUSE_ROOF);
    const parts = [
      part('p_box', 0, 0, 0, w, h, d, wall, MAT.facade),
      part('p_gable', 0, h, 0, w + 0.7, rh, d + 0.8, roof),
      part('p_box', w * 0.27, h + rh * 0.35, -d * 0.18, 0.8, rh * 0.85, 0.8, '#a8604a'),
      part('p_box', -w * 0.2, 0, d / 2 + 0.02, 1.1, 2.2, 0.12, '#7a4a2e'),
    ];
    if (rng.chance(0.4)) parts.push(part('p_box', w * 0.25, 0, d / 2 + 0.9, 2.4, 0.25, 1.8, '#d8d2c4'));
    building(hx, hz, yaw, parts, w + 0.7, d + 0.8, h + rh);
    // the yard: a car in the drive, trees out back, bushes, a mailbox, bins
    const side = rng.chance(0.5) ? 1 : -1;
    if (rng.chance(0.65)) scatter(pick(['car', 'car', 'van', 'taxi']), hx + side * (w / 2 + 2.4), front + dir * rng.r(3.5, 5.5), rng, { yaw: north ? 0 : Math.PI, still: true });
    else if (rng.chance(0.5)) scatter('bike', hx + side * (w / 2 + 1.6), front + dir * 4, rng, { yaw: rng.r(0, TAU) });
    for (let t = 0, n = rng.i(1, 2); t < n; t++) scatter(pick(['tree', 'tree2', 'pine']), hx + rng.r(-lw / 2 + 2, lw / 2 - 2), front + dir * rng.r(6 + d + 3, D / 2 - 2), rng, { sc: rng.r(0.75, 1.3) });
    for (let t = 0, n = rng.i(0, 2); t < n; t++) scatter('bush', hx + rng.r(-w / 2, w / 2), front + dir * rng.r(3.5, 5), rng, { sc: rng.r(0.7, 1.1) });
    if (rng.chance(0.55)) scatter('mailbox', hx - side * (w / 2 - 0.5), front + dir * 0.9, rng, { yaw });
    if (rng.chance(0.4)) scatter('bin', hx + side * (w / 2 + 0.8), front + dir * (6 + d * 0.8), rng);
    if (rng.chance(0.25)) scatter(pick(['dog', 'cat']), hx + rng.r(-4, 4), front + dir * rng.r(3, 6), rng);
    if (rng.chance(0.2)) scatter('umbrella', hx + rng.r(-3, 3), front + dir * (6 + d + 4), rng);
  }
  sidewalkLife(b, rng, { people: 5, lamps: 16, trees: 0 });
}

function genShops(b, rng) {
  const { SIDE } = CITY, x0 = b.x0 + SIDE, x1 = b.x1 - SIDE, z0 = b.z0 + SIDE, z1 = b.z1 - SIDE, W = x1 - x0;
  // rows along the north and south edges, facing out, then one or two on the east and west sides
  for (let row = 0; row < 2; row++) {
    const north = row === 0, yaw = north ? Math.PI : 0;
    let x = x0;
    while (x < x1 - 6) {
      const w = Math.min(x1 - x, rng.r(11, 20)), d = rng.r(13, 19), floors = rng.i(2, 6), h = floors * 3.4 + 1;
      const cz = north ? z0 + d / 2 : z1 - d / 2;
      shopBuilding(x + w / 2, cz, yaw, w - 0.4, d, h, rng);
      x += w;
    }
  }
  for (let side = 0; side < 2; side++) {
    const east = side === 1, yaw = east ? Math.PI / 2 : -Math.PI / 2, gap0 = z0 + 21, gap1 = z1 - 21, len = gap1 - gap0;
    if (len < 10) continue;
    const w = len, d = rng.r(11, 15), floors = rng.i(2, 5), h = floors * 3.4 + 1;
    shopBuilding(east ? x1 - d / 2 : x0 + d / 2, (gap0 + gap1) / 2, yaw, w - 0.5, d, h, rng);
  }
  // the yard inside: parked cars round a tree
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  for (let k = 0; k < rng.i(3, 7); k++) scatter(pick(['car', 'car', 'van', 'taxi']), cx + rng.r(-14, 14), cz + rng.r(-6, 6), rng, { yaw: rng.chance(0.5) ? Math.PI / 2 : -Math.PI / 2, still: true });
  if (rng.chance(0.6)) scatter('truck', cx + rng.r(-8, 8), cz + rng.r(-3, 3), rng, { yaw: Math.PI / 2, still: true });
  sidewalkLife(b, rng, { people: 13, lamps: 18, trees: 14, shop: true });
}
function shopBuilding(x, z, yaw, w, d, h, rng) {
  const wall = rng.pick(SHOP_WALL), awn = rng.pick(AWNING), parts = [part('p_box', 0, 0, 0, w, h, d, wall, MAT.facade)];
  // the ground floor: a glass shopfront and an awning over it
  parts.push(part('p_box', 0, 0.2, d / 2 - 0.25, w * 0.92, 3.0, 0.6, '#cfe6f4', MAT.glass));
  parts.push(part('p_box', 0, 3.3, d / 2 + 0.7, w * 0.94, 0.25, 1.6, awn));
  parts.push(part('p_box', 0, 3.6, d / 2 + 0.05, w * 0.94, 0.6, 0.15, awn));
  parts.push(part('p_box', 0, h, 0, w, 0.7, d, wall));
  if (rng.chance(0.7)) parts.push(part('p_box', rng.r(-w / 4, w / 4), h, rng.r(-d / 4, 0), rng.r(2, 4), rng.r(1.2, 2.2), rng.r(2, 3.5), rng.pick(ROOFTOP)));
  if (rng.chance(0.3)) parts.push(part('p_cyl', rng.r(-w / 4, w / 4), h, rng.r(0, d / 4), 3, 3.2, 3, '#a8764a'));
  building(x, z, yaw, parts, w, d + 2.2, h + 1.5);
}

function genOffices(b, rng) {
  const { SIDE } = CITY, x0 = b.x0 + SIDE + 2, x1 = b.x1 - SIDE - 2, z0 = b.z0 + SIDE + 2, z1 = b.z1 - SIDE - 2, W = x1 - x0, D = z1 - z0;
  const split = rng.chance(0.15) ? 1 : rng.chance(0.35) ? 2 : 3;
  const cells = split === 1 ? [[0, 0, 1, 1]] : split === 2 ? (rng.chance(0.5) ? [[0, 0, 0.5, 1], [0.5, 0, 1, 1]] : [[0, 0, 1, 0.5], [0, 0.5, 1, 1]]) : [[0, 0, 0.5, 0.5], [0.5, 0, 1, 0.5], [0, 0.5, 0.5, 1], [0.5, 0.5, 1, 1]];
  for (const [a0, b0, a1, b1] of cells) {
    const cw = (a1 - a0) * W, cd = (b1 - b0) * D, w = Math.max(14, cw - rng.r(4, 12)), d = Math.max(14, cd - rng.r(4, 12));
    const cx = x0 + (a0 + a1) / 2 * W, cz = z0 + (b0 + b1) / 2 * D, floors = Math.round(rng.r(5, 18) * (split === 1 ? 1.4 : 1)), h = floors * 3.8;
    const glass = rng.chance(0.5), wall = glass ? rng.pick(GLASS) : rng.pick(OFFICE_WALL), parts = [];
    parts.push(part('p_box', 0, 0, 0, w, h, d, wall, glass ? MAT.glass : MAT.facade));
    let top = h;
    if (rng.chance(0.55)) { const sh = rng.r(2, 5) * 3.8; parts.push(part('p_box', 0, h, 0, w * 0.7, sh, d * 0.7, wall, glass ? MAT.glass : MAT.facade)); top += sh; }
    parts.push(part('p_box', rng.r(-w / 6, w / 6), top, rng.r(-d / 6, d / 6), w * 0.3, 3.5, d * 0.3, rng.pick(ROOFTOP)));
    if (rng.chance(0.3)) parts.push(part('p_cone', 0, top + 3.5, 0, 0.8, rng.r(8, 16), 0.8, '#c8d0d8'));
    building(cx, cz, 0, parts, w, d, top + 3.5);
  }
  plazaLife(b, rng, 6);
  sidewalkLife(b, rng, { people: 11, lamps: 20, trees: 16 });
}

// blocks of flats: two to four slabs of five to nine floors round a green courtyard
const FLAT_WALL = ['#f2e2c8', '#e8c8a8', '#d8b8a0', '#c8d4dc', '#e8d8b0', '#d4c4d8', '#f0d4bc', '#bcd0c0'];
function genFlats(b, rng) {
  const { SIDE } = CITY, x0 = b.x0 + SIDE + 3, x1 = b.x1 - SIDE - 3, z0 = b.z0 + SIDE + 3, z1 = b.z1 - SIDE - 3, W = x1 - x0, D = z1 - z0;
  const deep = rng.r(11, 15), along = rng.chance(0.5);
  const slabs = along ? [[(x0 + x1) / 2, z0 + deep / 2, W - rng.r(2, 10), deep, 0], [(x0 + x1) / 2, z1 - deep / 2, W - rng.r(2, 10), deep, Math.PI]]
    : [[x0 + deep / 2, (z0 + z1) / 2, D - rng.r(2, 10), deep, Math.PI / 2], [x1 - deep / 2, (z0 + z1) / 2, D - rng.r(2, 10), deep, -Math.PI / 2]];
  // sometimes each long slab is two
  const list = [];
  for (const sl of slabs) {
    if (rng.chance(0.5)) { const half = sl[2] / 2 - 2; for (const k of [-1, 1]) { const o = k * (half / 2 + 2); list.push([sl[0] + (along ? o : 0), sl[1] + (along ? 0 : o), half, sl[3], sl[4]]); } }
    else list.push(sl);
  }
  for (const [cx, cz, len, dep, yaw] of list) {
    const floors = rng.i(5, 9), h = floors * 3.2, wall = rng.pick(FLAT_WALL), parts = [];
    const w = Math.abs(Math.sin(yaw)) > 0.5 ? dep : len, d = Math.abs(Math.sin(yaw)) > 0.5 ? len : dep;
    parts.push(part('p_box', 0, 0, 0, w, h, d, wall, MAT.facade));
    parts.push(part('p_box', 0, h, 0, w + 0.6, 0.6, d + 0.6, '#e8e4dc'));
    parts.push(part('p_box', rng.r(-w / 5, w / 5), h + 0.6, rng.r(-d / 5, d / 5), Math.min(w, d) * 0.4, 2.6, Math.min(w, d) * 0.4, rng.pick(ROOFTOP)));
    // a ground floor of a different colour (the shops and the entrance)
    parts.push(part('p_box', 0, 0, 0, w + 0.3, 3.4, d + 0.3, rng.pick(SHOP_WALL), MAT.facade));
    building(cx, cz, 0, parts, w + 0.6, d + 0.6, h + 3.2);
  }
  // the courtyard: trees, benches, a playground of bits
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const yard = (def, n, k, o) => { for (let t = 0; t < n; t++) { const x = cx + rng.r(-W, W) * k, z = cz + rng.r(-D, D) * k; if (!blockedByBuilding(x, z, 2.5)) scatter(rng.pick(def), x, z, rng, o()); } };
  yard(['tree', 'tree2', 'pine'], 7, 0.3, () => ({ sc: rng.r(0.8, 1.3) }));
  yard(['bench'], 3, 0.25, () => ({}));
  yard(['car', 'van', 'taxi', 'car'], 4, 0.35, () => ({ still: true }));
  plazaLife(b, rng, 5);
  sidewalkLife(b, rng, { people: 8, lamps: 16, trees: 12 });
}

function genTowers(b, rng) {
  const { SIDE } = CITY, x0 = b.x0 + SIDE + 3, x1 = b.x1 - SIDE - 3, z0 = b.z0 + SIDE + 3, z1 = b.z1 - SIDE - 3, W = x1 - x0, D = z1 - z0;
  const two = rng.chance(0.45);
  const spots = two ? (rng.chance(0.5) ? [[x0 + W * 0.27, (z0 + z1) / 2, W * 0.46], [x0 + W * 0.73, (z0 + z1) / 2, W * 0.46]] : [[(x0 + x1) / 2, z0 + D * 0.27, D * 0.46], [(x0 + x1) / 2, z0 + D * 0.73, D * 0.46]]) : [[(x0 + x1) / 2, (z0 + z1) / 2, Math.min(W, D) * 0.66]];
  for (const [cx, cz, room] of spots) tower(cx, cz, Math.min(room, rng.r(24, 40)), rng, two);
  plazaLife(b, rng, 4);
  sidewalkLife(b, rng, { people: 10, lamps: 22, trees: 18 });
}
function tower(cx, cz, w, rng, slim) {
  const floors = Math.round(rng.r(30, 58) * (slim ? 0.85 : 1)), fh = 3.8, H = floors * fh, glassCol = rng.pick(GLASS), parts = [];
  const pod = rng.r(10, 18), podCol = rng.pick(OFFICE_WALL);
  parts.push(part('p_box', 0, 0, 0, w * 1.25, pod, w * 1.25, podCol, MAT.facade));
  const shape = rng.i(0, 3);
  const prim = shape === 1 ? 'p_cyl' : shape === 2 ? 'p_oct' : 'p_box';
  let y = pod, sw = w;
  const steps = rng.i(1, 3);
  for (let s = 0; s < steps; s++) {
    const h = (H - pod) * (s === 0 ? rng.r(0.55, 0.7) : (1 - 0.62) / (steps - 1));
    parts.push(part(prim, 0, y, 0, sw, h, sw, glassCol, MAT.glass));
    parts.push(part(prim, 0, y + h, 0, sw * 1.02, 0.8, sw * 1.02, '#e8eef4'));
    y += h; sw *= rng.r(0.72, 0.85);
  }
  const crown = rng.i(0, 3);
  if (crown === 0) { parts.push(part('p_pyr', 0, y, 0, sw, sw * 0.9, sw, glassCol, MAT.glass)); y += sw * 0.9; }
  else if (crown === 1) { parts.push(part('p_box', 0, y, 0, sw * 0.5, 6, sw * 0.5, '#a8b0b8')); y += 6; }
  else if (crown === 2) { parts.push(part('p_taper', 0, y, 0, sw, 10, sw, '#e8eef4')); y += 10; }
  else { parts.push(part('p_dome', 0, y, 0, sw, sw * 0.45, sw, glassCol, MAT.glass)); y += sw * 0.45; }
  if (rng.chance(0.6)) { const sp = rng.r(14, 34); parts.push(part('p_cone', 0, y, 0, 1.4, sp, 1.4, '#dfe6ee')); y += sp * 0.6; }
  building(cx, cz, 0, parts, w * 1.25, w * 1.25, y);
}

function genPark(b, rng) {
  const cx = b.cx, cz = b.cz, R = (b.x1 - b.x0) / 2 - 5;
  if (b.lm) {
    const it = addStatic(mkItem(PROPS[b.lm.def], cx, cz, 0, 1));
    it.landmark = true;
  }
  for (let k = 0; k < rng.i(14, 22); k++) {
    const a = rng.r(0, TAU), r = rng.r(R * 0.45, R);
    scatter(pick(['tree', 'tree2', 'pine', 'tree']), cx + Math.cos(a) * r, cz + Math.sin(a) * r, rng, { sc: rng.r(0.8, 1.5) });
  }
  for (let k = 0; k < rng.i(4, 8); k++) { const a = rng.r(0, TAU), r = rng.r(R * 0.3, R * 0.9); scatter('bush', cx + Math.cos(a) * r, cz + Math.sin(a) * r, rng, { sc: rng.r(0.7, 1.3) }); }
  if (!b.lm) {
    scatter(rng.chance(0.5) ? 'fountain' : 'statue', cx, cz, rng, { yaw: 0, sc: rng.r(0.8, 1.1) });
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; scatter('bench', cx + Math.cos(a) * 11, cz + Math.sin(a) * 11, rng, { yaw: -a + Math.PI / 2 + Math.PI }); }
    for (let k = 0; k < rng.i(1, 3); k++) { const a = rng.r(0, TAU); scatter('picnic', cx + Math.cos(a) * 19, cz + Math.sin(a) * 19, rng); }
    if (rng.chance(0.6)) scatter(pick(['kiosk', 'hotdog']), cx + rng.r(-15, 15), cz + rng.r(-15, 15), rng, { yaw: rng.pick([0, Math.PI / 2, Math.PI, -Math.PI / 2]) });
  }
  for (let k = 0; k < rng.i(6, 11); k++) { const a = rng.r(0, TAU), r = rng.r(4, R); scatter(pick(['person', 'person2']), cx + Math.cos(a) * r, cz + Math.sin(a) * r, rng, { wander: 18 }); }
  for (let k = 0; k < rng.i(1, 3); k++) scatter(pick(['dog', 'pigeon', 'pigeon']), cx + rng.r(-R, R), cz + rng.r(-R, R), rng);
  sidewalkLife(b, rng, { people: 4, lamps: 20, trees: 0 });
}
function genShore(b, rng) {
  // grass by the sea: trees and the odd bench
  const R = (b.x1 - b.x0) / 2;
  for (let k = 0; k < rng.i(3, 9); k++) {
    const x = b.cx + rng.r(-R, R), z = b.cz + rng.r(-R, R);
    if (islandD(x, z) > 0.955) continue;
    scatter(pick(['pine', 'tree', 'tree2']), x, z, rng, { sc: rng.r(0.8, 1.5) });
  }
}
function genPlaza(r, rng, lm) {
  const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, hw = (r.x1 - r.x0) / 2 - 6, hd = (r.z1 - r.z0) / 2 - 6;
  for (let k = 0; k < 14; k++) {
    const x = cx + rng.r(-hw, hw), z = cz + rng.r(-hd, hd);
    if (Math.abs(x - cx) < lm.hx + 4 && Math.abs(z - cz) < lm.hz + 4) continue;
    scatter(rng.chance(0.6) ? 'tree' : 'bench', x, z, rng);
  }
  for (let k = 0; k < 12; k++) { const x = cx + rng.r(-hw, hw), z = cz + rng.r(-hd, hd); if (Math.abs(x - cx) < lm.hx + 2 && Math.abs(z - cz) < lm.hz + 2) continue; scatter(pick(['person', 'person2']), x, z, rng, { wander: 16 }); }
}
// a plaza between towers: trees in rows, benches, a statue or fountain
function plazaLife(b, rng, n) {
  for (let k = 0; k < n; k++) {
    const x = rng.r(b.x0 + 6, b.x1 - 6), z = rng.r(b.z0 + 6, b.z1 - 6);
    if (blockedByBuilding(x, z, 3)) continue;
    scatter(pick(['tree', 'tree2', 'bench', 'bench', 'statue', 'vending']), x, z, rng, { yaw: rng.pick([0, Math.PI / 2, Math.PI, -Math.PI / 2]) });
  }
}
function blockedByBuilding(x, z, pad) {
  let hit = false;
  WORLD.grids[2].each(x - 80, z - 80, x + 80, z + 80, it => { if (it.bld && Math.abs(x - it.x) < it.hx + pad && Math.abs(z - it.z) < it.hz + pad) hit = true; });
  return hit;
}
// the sidewalk round a block: lamps, street trees, benches, hydrants, bus stops, kiosks, and people walking round it
function sidewalkLife(b, rng, o) {
  const { SIDE } = CITY, inset = SIDE / 2, x0 = b.x0 + inset, x1 = b.x1 - inset, z0 = b.z0 + inset, z1 = b.z1 - inset;
  const edges = [[x0, z0, x1, z0, Math.PI], [x1, z0, x1, z1, Math.PI / 2], [x1, z1, x0, z1, 0], [x0, z1, x0, z0, -Math.PI / 2]];
  for (const [ax, az, bx, bz, faceOut] of edges) {
    const len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len;
    // (the curb side of the sidewalk: furniture stands there, people walk on the inner side)
    const ox = Math.sin(faceOut) * 0.9, oz = Math.cos(faceOut) * 0.9;
    for (let t = 6; t < len - 4; t += o.lamps) scatter('lamp', ax + ux * t + ox, az + uz * t + oz, rng, { yaw: faceOut + Math.PI });
    if (o.trees) for (let t = 12; t < len - 6; t += o.trees) scatter(pick(['tree', 'tree2']), ax + ux * t + ox, az + uz * t + oz, rng, { sc: rng.r(0.65, 0.9) });
    if (rng.chance(0.5)) scatter('hydrant', ax + ux * rng.r(4, len - 4) + ox, az + uz * rng.r(4, len - 4) + oz, rng);
    if (rng.chance(0.45)) scatter('bench', ax + ux * rng.r(8, len - 8) + ox * 0.5, az + uz * rng.r(8, len - 8) + oz * 0.5, rng, { yaw: faceOut + Math.PI });
    if (rng.chance(0.4)) scatter('bin', ax + ux * rng.r(4, len - 4) + ox, az + uz * rng.r(4, len - 4) + oz, rng);
    if (o.shop) {
      if (rng.chance(0.22)) scatter('busstop', ax + ux * len / 2 + ox * 0.4, az + uz * len / 2 + oz * 0.4, rng, { yaw: faceOut + Math.PI });
      if (rng.chance(0.25)) scatter(pick(['kiosk', 'hotdog', 'booth', 'vending']), ax + ux * rng.r(10, len - 10) + ox * 0.3, az + uz * rng.r(10, len - 10) + oz * 0.3, rng, { yaw: faceOut });
      if (rng.chance(0.4)) scatter(pick(['bike', 'scooter']), ax + ux * rng.r(5, len - 5) + ox, az + uz * rng.r(5, len - 5) + oz, rng, { yaw: faceOut + Math.PI / 2 });
    }
    if (rng.chance(0.15)) scatter('trafficlight', ax + ox * 1.2, az + oz * 1.2, rng, { yaw: faceOut });
  }
  for (let k = 0; k < o.people; k++) scatter(pick(['person', 'person2', 'person']), 0, 0, rng, { loop: [x0, z0, x1, z1], u: rng.r(0, 1) });
}

// ---------- the start park: a fountain plaza and everything small ----------
function genStartPark(r, rng) {
  const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, hw = (r.x1 - r.x0) / 2;
  scatter('fountain', cx, cz - 2, rng, { yaw: 0, sc: 0.9 });
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + 0.2; scatter('bench', cx + Math.cos(a) * 13, cz - 2 + Math.sin(a) * 13, rng, { yaw: -a + Math.PI / 2 + Math.PI }); }
  // rings of trees, then the far corners
  for (let k = 0; k < 18; k++) { const a = k / 18 * TAU + rng.r(-0.1, 0.1), rr = rng.r(34, 44); scatter(pick(['tree', 'tree2']), cx + Math.cos(a) * rr, cz + Math.sin(a) * rr, rng, { sc: rng.r(0.85, 1.35) }); }
  for (let k = 0; k < 26; k++) { const x = cx + rng.r(-hw + 6, hw - 6), z = cz + rng.r(-hw + 6, hw - 6); if (Math.hypot(x - cx, z - cz) < 50) continue; scatter(pick(['tree', 'pine', 'tree2', 'bush']), x, z, rng, { sc: rng.r(0.8, 1.5) }); }
  for (const [dx, dz, d] of [[22, 18, 'kiosk'], [-24, 14, 'hotdog'], [26, -22, 'booth'], [-20, -26, 'vending'], [30, 4, 'statue'], [-34, -6, 'kiosk']]) scatter(d, cx + dx, cz + dz, rng, { yaw: Math.atan2(-dx, -dz) });
  for (let k = 0; k < 5; k++) { const a = rng.r(0, TAU), rr = rng.r(22, 30); scatter('picnic', cx + Math.cos(a) * rr, cz + Math.sin(a) * rr, rng); scatter('umbrella', cx + Math.cos(a) * rr + 1.5, cz + Math.sin(a) * rr, rng); }
  for (let k = 0; k < 7; k++) scatter('bike', cx + 18 + k * 0.9, cz + 28, rng, { yaw: 0.2 });
  for (let k = 0; k < 6; k++) scatter('bush', cx + rng.r(-30, 30), cz + rng.r(-30, 30), rng, { sc: rng.r(0.6, 1) });
  for (let k = 0; k < 34; k++) { const a = rng.r(0, TAU), rr = rng.r(9, 60); scatter(pick(['person', 'person2']), cx + Math.cos(a) * rr, cz + Math.sin(a) * rr, rng, { wander: 22 }); }
  for (let k = 0; k < 6; k++) scatter('dog', cx + rng.r(-40, 40), cz + rng.r(-40, 40), rng);
  for (let k = 0; k < 8; k++) scatter('cat', cx + rng.r(-50, 50), cz + rng.r(-50, 50), rng);
  sidewalkLife({ x0: r.x0, z0: r.z0, x1: r.x1, z1: r.z1 }, rng, { people: 10, lamps: 18, trees: 0 });
  // its tiny things are made now (the goo starts among them)
  for (const b of CITY.blocks) if (b.type === BT.start) b.tiny = true;
  genTinyStart(cx, cz, rng);
}
// the start: a thick carpet of the smallest things round the goo, then bigger ones further out
const TINY_NEAR = ['can', 'cup', 'can', 'cup', 'book', 'bottle', 'ball', 'pigeon', 'rat'];
const TINY_MID = ['ball', 'book', 'bottle', 'rat', 'pigeon', 'cone', 'extinguisher', 'plant', 'trashbag', 'cat', 'suitcase'];
const TINY_FAR = ['cone', 'extinguisher', 'hydrant', 'crate', 'skateboard', 'bin', 'trashbag', 'suitcase', 'plant', 'dog', 'mailbox', 'barrier'];
function genTinyStart(cx, cz, rng) {
  const sx = CITY.start[0], sz = CITY.start[1];
  for (let k = 0; k < 140; k++) { const a = rng.r(0, TAU), rr = 1.2 + Math.pow(rng.f(), 0.8) * 9; tiny(rng.pick(TINY_NEAR), sx + Math.cos(a) * rr, sz + Math.sin(a) * rr, rng); }
  for (let k = 0; k < 170; k++) { const a = rng.r(0, TAU), rr = rng.r(7, 26); tiny(rng.pick(TINY_MID), sx + Math.cos(a) * rr, sz + Math.sin(a) * rr, rng); }
  for (let k = 0; k < 200; k++) { const a = rng.r(0, TAU), rr = rng.r(16, 70); tiny(rng.pick(TINY_FAR), cx + Math.cos(a) * rr, cz + Math.sin(a) * rr, rng); }
  for (let k = 0; k < 90; k++) { const a = rng.r(0, TAU), rr = rng.r(20, 72); tiny(rng.pick(TINY_MID), cx + Math.cos(a) * rr, cz + Math.sin(a) * rr, rng); }
}
function tiny(def, x, z, rng) {
  // (nothing inside the fountain's basin)
  if (Math.hypot(x - CITY.parkC[0], z - CITY.parkC[1] + 2) < 3.6) return;
  scatter(def, x, z, rng, { home: 3 });
}
// the small things of a block, made when the goo first comes near it (16-world.js updateTiny)
function genTiny(b) {
  if (b.tiny || b.type < 0) return;
  b.tiny = true;
  const rng = RNG(CITY.seed * 17 + b.i * 313 + b.j * 7);
  const n = { [BT.house]: 26, [BT.shop]: 46, [BT.office]: 30, [BT.tower]: 24, [BT.park]: 50, [BT.plaza]: 24, [BT.shore]: 10 }[b.type] || 0;
  const { SIDE } = CITY;
  for (let k = 0; k < n; k++) {
    let x, z;
    // mostly on the sidewalk, some inside the block
    if (rng.chance(0.65)) {
      const e = rng.i(0, 3), t = rng.r(0, 1), inset = rng.r(0.4, SIDE - 0.4);
      x = e === 0 ? lerp(b.x0, b.x1, t) : e === 1 ? b.x1 - inset : e === 2 ? lerp(b.x0, b.x1, t) : b.x0 + inset;
      z = e === 0 ? b.z0 + inset : e === 1 ? lerp(b.z0, b.z1, t) : e === 2 ? b.z1 - inset : lerp(b.z0, b.z1, t);
    } else { x = rng.r(b.x0 + 4, b.x1 - 4); z = rng.r(b.z0 + 4, b.z1 - 4); if (blockedByBuilding(x, z, 0.5)) continue; }
    scatter(rng.pick(rng.chance(0.5) ? TINY_MID : TINY_FAR), x, z, rng, { home: 2 });
  }
}

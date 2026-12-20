// ============================================================
// The city: an island of blocks, from a park full of small things to a downtown of towers
// ============================================================
// x runs east, z south; the camera looks north (toward -z). Streets run on a grid: the road of each cell is along
// its west and north edges, then the block. Downtown, with the landmarks, is north; the start park is somewhere new
// each round in the ring of houses and shops round it.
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
  CITY.seed = seed; CITY.map = 'city';
  worldReset(X0 - 400, Z0 - 400, NX * P + 800, NZ * P + 800);
  CITY.blocks = []; CITY.noRoad = []; CITY.walks = new Map(); CITY.typeTex = new Uint8Array(NX * NZ);
  const R = RNG(seed * 7919 + 17);
  // landmarks, by block (their own block, or 2x2 merged): placed round downtown, the clock tower and the wheel
  // further out for the middle of a round
  const LMS = [
    { def: 'lm_needle', i: 10, j: 5, w: 2 }, { def: 'lm_lattice', i: 10, j: 2, w: 2 }, { def: 'lm_twist', i: 7, j: 6, w: 1 },
    { def: 'lm_saucer', i: 14, j: 5, w: 1 }, { def: 'lm_crown', i: 12, j: 8, w: 1 }, { def: 'lm_clock', i: 6, j: 12, w: 1 }, { def: 'lm_wheel', i: 15, j: 13, w: 1 },
  ];
  const taken = new Map();
  for (const L of LMS) for (let a = 0; a < L.w; a++) for (let b = 0; b < L.w; b++) taken.set((L.i + a) + (L.j + b) * NX, L);
  // the start park: 2x2 blocks somewhere new each round, in the ring of houses and shops round the middle (on the
  // island with room to its coast, a block clear of any landmark, 720 to 1150 m from downtown's middle)
  const sites = [];
  for (let j = 1; j < NZ - 2; j++) for (let i = 1; i < NX - 2; i++) {
    const r = mergedRect(i, j, i + 1, j + 1), cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
    if (![[r.x0, r.z0], [r.x1, r.z0], [r.x0, r.z1], [r.x1, r.z1]].every(([x, z]) => islandD(x, z) < 0.9)) continue;
    let near = false;
    for (let a = -1; a <= 2; a++) for (let b = -1; b <= 2; b++) if (taken.has((i + a) + (j + b) * NX)) near = true;
    const d = Math.hypot(cx - CITY.dt[0], (cz - CITY.dt[1]) * 0.9);
    if (!near && d > 720 && d < 1150) sites.push([i, j]);
  }
  const site = sites.length ? R.pick(sites) : [10, 17];
  const START = { i: site[0], j: site[1], w: 2 };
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
  // the start park's centre (the goo's start in it is picked in genStartPark)
  const sp = CITY.noRoad[0];
  CITY.parkC = [(sp.x0 + sp.x1) / 2, (sp.z0 + sp.z1) / 2];

  // fill the blocks
  for (const b of CITY.blocks) {
    const rng = RNG(seed * 131 + b.i * 977 + b.j * 31);
    if (b.type === BT.house) { if (b.apt) genFlats(b, rng); else genHouses(b, rng); }
    else if ((b.type === BT.shop || b.type === BT.office) && hash2(b.i * 13 + 5, b.j * 17 + 3) < 0.06) buildingSite(b, rng);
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
    if (L.def !== 'lm_wheel') genPlaza(r, RNG(seed + L.i * 7 + L.j), it, L);
  }
  genStartPark(sp, RNG(seed * 3 + 5));
  genBeach(RNG(seed * 11 + 7));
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
  // (people standing still wait there, and run once scared; parked cars stay put)
  if (d.mover && (!opts.still || d.mover === 'walk')) return addMover(it, newMover(d.mover, it, rng, opts));
  addStatic(it);
  if (def === 'bench' && !opts.empty) benchSitters(it, rng);
  return it;
}

function genHouses(b, rng) {
  const { SIDE } = CITY, x0 = b.x0 + SIDE, x1 = b.x1 - SIDE, z0 = b.z0 + SIDE, z1 = b.z1 - SIDE, W = x1 - x0, D = z1 - z0;
  const lots = 4, lw = W / lots;
  for (let row = 0; row < 2; row++) for (let k = 0; k < lots; k++) {
    // the lot's frame: the middle of its front edge, +z out to the street (so the house faces the street)
    const north = row === 0, yaw = north ? Math.PI : 0, cx = x0 + lw * (k + 0.5), cz = north ? z0 : z1;
    if (rng.chance(0.06)) { for (let t = 0; t < 3; t++) placeL(rng.pick(['tree', 'tree2', 'pine']), cx, cz, yaw, rng.r(-5, 5), -rng.r(6, 26), 0, rng, { sc: rng.r(0.8, 1.4) }); continue; }
    const w = rng.r(7.5, 9.5), d = rng.r(7.5, 9.5), floors = rng.chance(0.6) ? 2 : 1, h = floors * 3 + 0.4, rh = rng.r(2.6, 3.8);
    // the house and its drive side by side, the pair in the middle of the lot
    const side = rng.chance(0.5) ? 1 : -1, jx = -side * 1.65 + rng.r(-0.3, 0.3), drive = jx + side * (w / 2 + 1.9), door = jx - w * 0.2;
    const [hx, hz] = toWorld(cx, cz, yaw, jx, -(6 + d / 2));
    const wall = rng.pick(HOUSE_WALL), roof = rng.pick(HOUSE_ROOF);
    const parts = [
      part('p_box', 0, 0, 0, w, h, d, wall, MAT.facade),
      part('p_gable', 0, h, 0, w + 0.7, rh, d + 0.8, roof),
      part('p_box', w * 0.27, h + rh * 0.35, -d * 0.18, 0.8, rh * 0.85, 0.8, '#a8604a'),
      part('p_box', -w * 0.2, 0, d / 2 + 0.02, 1.1, 2.2, 0.12, '#7a4a2e'),
      // the path from the door and the drive, out to the pavement
      part('p_box', -w * 0.2, 0, d / 2 + 3, 1.2, 0.03, 6, '#d8d2c4'),
      part('p_box', side * (w / 2 + 1.9), 0, d / 2 + 3, 2.8, 0.03, 6, '#bcb8b0'),
    ];
    if (rng.chance(0.4)) parts.push(part('p_box', w * 0.25, 0, d / 2 + 0.9, 2.4, 0.25, 1.8, '#d8d2c4'));
    const house = building(hx, hz, yaw, parts, w + 0.7, d + 0.8, h + rh);
    house.br = Math.max(house.br, Math.hypot(w / 2 + 3.5, d / 2 + 6));
    // a car in the drive, nose to the house, or a bike by it; no parking across the drive at the kerb
    if (rng.chance(0.65)) placeL(rng.pick(['car', 'car', 'van', 'taxi']), cx, cz, yaw, drive, -3.1, Math.PI, rng, { still: true });
    else if (rng.chance(0.5)) placeL('bike', cx, cz, yaw, drive + side * 0.9, -4.5, 0, rng);
    noPark(b, ...toWorld(cx, cz, yaw, drive, SIDE + 1), 4.4);
    houseYard(b, { cx, cz, yaw, lw, depth: D / 2, w, d, jx, door, drive }, rng);
    if (rng.chance(0.2)) placeL(rng.pick(['dog', 'cat']), cx, cz, yaw, rng.r(-4, 4), -rng.r(2, 5), rng.r(0, TAU), rng);
  }
  sidewalkLife(b, rng, { people: 5, lamps: 16, trees: 0 });
  curbParking(b, [0, 2], 0.5, rng);
  curbParking(b, [1, 3], 0.3, rng);
}
function genShops(b, rng) {
  const { SIDE } = CITY, x0 = b.x0 + SIDE, x1 = b.x1 - SIDE, z0 = b.z0 + SIDE, z1 = b.z1 - SIDE, W = x1 - x0;
  // rows along the north and south edges, facing out, then one or two on the east and west sides; each shop's
  // pavement (1.75 m out from its window) gets what it puts out front
  const deep = [0, 0, 0, 0];
  for (let row = 0; row < 2; row++) {
    const north = row === 0, yaw = north ? Math.PI : 0;
    let x = x0;
    while (x < x1 - 6) {
      const w = Math.min(x1 - x, rng.r(11, 20)), d = rng.r(13, 19), floors = rng.i(2, 6), h = floors * 3.4 + 1;
      const cz = north ? z0 + d / 2 : z1 - d / 2;
      shopBuilding(x + w / 2, cz, yaw, w - 0.4, d, h, rng);
      if (w > 6) shopFront(b, x + w / 2, north ? z0 - 1.75 : z1 + 1.75, yaw, w - 0.4, rng);
      deep[north ? 0 : 2] = Math.max(deep[north ? 0 : 2], d);
      x += w;
    }
  }
  for (let side = 0; side < 2; side++) {
    const east = side === 1, yaw = east ? Math.PI / 2 : -Math.PI / 2, gap0 = z0 + 21, gap1 = z1 - 21, len = gap1 - gap0;
    if (len < 10) continue;
    const w = len, d = rng.r(11, 15), floors = rng.i(2, 5), h = floors * 3.4 + 1;
    shopBuilding(east ? x1 - d / 2 : x0 + d / 2, (gap0 + gap1) / 2, yaw, w - 0.5, d, h, rng);
    shopFront(b, east ? x1 + 1.75 : x0 - 1.75, (gap0 + gap1) / 2, yaw, Math.min(w - 0.5, 12), rng);
    deep[east ? 1 : 3] = d;
  }
  // the yard inside, behind the shops
  serviceYard(b, x0 + deep[3] + 1, z0 + deep[0] + 1, x1 - deep[1] - 1, z1 - deep[2] - 1, rng);
  sidewalkLife(b, rng, { people: 13, lamps: 18, trees: 14, shop: true });
  curbParking(b, [0, 1, 2, 3], 0.7, rng);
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
  plazaScenes(b, rng, 3);
  sidewalkLife(b, rng, { people: 11, lamps: 20, trees: 16 });
  curbParking(b, [0, 1, 2, 3], 0.35, rng, ['car', 'taxi', 'taxi', 'car', 'van']);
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
  // the courtyard: a playground in the middle, trees round it, the residents' cars in a row along an open side
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  if (!blockedByBuilding(cx, cz, 8)) playground(b, cx, cz, along ? 0 : Math.PI / 2, rng);
  for (let t = 0; t < 9; t++) {
    const x = cx + rng.r(-W, W) * 0.38, z = cz + rng.r(-D, D) * 0.38;
    if (Math.abs(x - cx) < 9 && Math.abs(z - cz) < 9) continue;
    if (!blockedByBuilding(x, z, 2.5)) scatter(rng.pick(['tree', 'tree2', 'pine']), x, z, rng, { sc: rng.r(0.8, 1.3) });
  }
  for (let t = -4; t <= 4; t++) {
    const x = along ? x0 + 2.4 : cx + t * 2.6, z = along ? cz + t * 2.6 : z0 + 2.4;
    if (rng.chance(0.65) && !blockedByBuilding(x, z, 2.4)) scatter(rng.pick(['car', 'van', 'taxi', 'car']), x, z, rng, { yaw: along ? Math.PI / 2 : 0, still: true });
  }
  for (const s of [-1, 1]) if (!blockedByBuilding(cx + s * 10, cz + s * 6, 1.5)) spot(b, 'bin', scatter('bin', cx + s * 10, cz + s * 6, rng));
  sidewalkLife(b, rng, { people: 8, lamps: 16, trees: 12 });
  curbParking(b, [0, 1, 2, 3], 0.45, rng);
}

function genTowers(b, rng) {
  const { SIDE } = CITY, x0 = b.x0 + SIDE + 3, x1 = b.x1 - SIDE - 3, z0 = b.z0 + SIDE + 3, z1 = b.z1 - SIDE - 3, W = x1 - x0, D = z1 - z0;
  const two = rng.chance(0.45);
  const spots = two ? (rng.chance(0.5) ? [[x0 + W * 0.27, (z0 + z1) / 2, W * 0.46], [x0 + W * 0.73, (z0 + z1) / 2, W * 0.46]] : [[(x0 + x1) / 2, z0 + D * 0.27, D * 0.46], [(x0 + x1) / 2, z0 + D * 0.73, D * 0.46]]) : [[(x0 + x1) / 2, (z0 + z1) / 2, Math.min(W, D) * 0.66]];
  for (const [cx, cz, room] of spots) tower(cx, cz, Math.min(room, rng.r(24, 40)), rng, two);
  plazaScenes(b, rng, 2);
  sidewalkLife(b, rng, { people: 10, lamps: 22, trees: 18 });
  curbParking(b, [0, 1, 2, 3], 0.3, rng, ['taxi', 'taxi', 'car', 'car']);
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
  // (a park with a landmark, the big wheel: genCity places the wheel itself, with the other landmarks)
  if (!b.lm) {
    scatter(rng.chance(0.5) ? 'fountain' : 'statue', cx, cz, rng, { yaw: 0, sc: rng.r(0.8, 1.1) });
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; spot(b, 'bench', scatter('bench', cx + Math.cos(a) * 11, cz + Math.sin(a) * 11, rng, { yaw: -a + Math.PI / 2 + Math.PI })); }
    if (rng.chance(0.6)) { const a = rng.r(0, TAU); scatter(rng.pick(['kiosk', 'hotdog', 'icecream']), cx + Math.cos(a) * 17, cz + Math.sin(a) * 17, rng, { yaw: Math.atan2(-Math.cos(a), -Math.sin(a)) }); }
    parkScenes(b, rng, R);
  }
  // trees: a loose ring round the edge and groves in the quarters the scenes left, none on the paths
  const grove = q => !b.groves || b.groves.some(g => g[0] === Math.sign(q[0]) && g[1] === Math.sign(q[1]));
  for (let k = 0, n = rng.i(26, 36); k < n; k++) {
    const a = rng.r(0, TAU), r = rng.r(R * 0.45, R), qx = Math.cos(a) * r, qz = Math.sin(a) * r;
    if (parkPaths(qx, qz) < 3.5 || (r < R * 0.8 && !grove([qx, qz]))) continue;
    scatter(rng.pick(['tree', 'tree2', 'pine', 'tree']), cx + qx, cz + qz, rng, { sc: rng.r(0.8, 1.5) });
  }
  for (let k = 0; k < rng.i(4, 8); k++) { const a = rng.r(0, TAU), r = rng.r(R * 0.3, R * 0.9), qx = Math.cos(a) * r, qz = Math.sin(a) * r; if (parkPaths(qx, qz) > 2.8) scatter('bush', cx + qx, cz + qz, rng, { sc: rng.r(0.7, 1.3) }); }
  for (let k = 0; k < rng.i(5, 9); k++) { const qx = rng.r(-R, R), qz = Math.sin(qx * 0.05) * 9; scatter(rng.pick(['person', 'person2']), cx + qx, cz + qz, rng, { wander: 14 }); }
  sidewalkLife(b, rng, { people: 4, lamps: 20, trees: 0 });
  curbParking(b, [0, 1, 2, 3], 0.25, rng);
}
// grass by the sea: pines, benches looking out to sea, a picnic or two
function genShore(b, rng) {
  const R = (b.x1 - b.x0) / 2;
  for (let k = 0; k < rng.i(3, 9); k++) {
    const x = b.cx + rng.r(-R, R), z = b.cz + rng.r(-R, R);
    if (islandD(x, z) > 0.955) continue;
    scatter(rng.pick(['pine', 'tree', 'tree2']), x, z, rng, { sc: rng.r(0.8, 1.5) });
  }
  for (let k = 0; k < 3; k++) {
    const x = b.cx + rng.r(-R, R), z = b.cz + rng.r(-R, R), d = islandD(x, z);
    if (d < 0.945 || d > 0.96) continue;
    spot(b, 'bench', scatter('bench', x, z, rng, { yaw: seaYaw(x, z) }));
  }
  for (let k = 0, n = rng.i(0, 2); k < n; k++) { const x = b.cx + rng.r(-R, R), z = b.cz + rng.r(-R, R); if (islandD(x, z) < 0.95) picnic(b, x, z, rng); }
}
function genPlaza(r, rng, lm, L) {
  const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, hw = (r.x1 - r.x0) / 2 - 6, hd = (r.z1 - r.z0) / 2 - 6;
  const clear = (x, z, pad) => !(Math.abs(x - cx) < lm.hx + pad && Math.abs(z - cz) < lm.hz + pad);
  // trees every 9 m round the edge
  for (let t = -hw; t <= hw; t += 9) for (const z of [cz - hd, cz + hd]) if (clear(cx + t, z, 3)) scatter('tree', cx + t, z, rng, { sc: rng.r(0.8, 1.0) });
  for (let t = -hd + 9; t <= hd - 9; t += 9) for (const x of [cx - hw, cx + hw]) if (clear(x, cz + t, 3)) scatter('tree', x, cz + t, rng, { sc: rng.r(0.8, 1.0) });
  // benches facing the landmark, a bin by each pair, tourists looking up at it
  for (let k = 0; k < 8; k++) {
    const a = k / 8 * TAU + 0.39, rx = Math.max(lm.hx + 6, Math.min(hw - 4, lm.hx + 12)), rz = Math.max(lm.hz + 6, Math.min(hd - 4, lm.hz + 12));
    const x = cx + Math.cos(a) * rx, z = cz + Math.sin(a) * rz;
    if (!clear(x, z, 2)) continue;
    spot(L, 'bench', scatter('bench', x, z, rng, { yaw: Math.atan2(cx - x, cz - z) }));
    if (k % 2) spot(L, 'bin', scatter('bin', x + Math.sin(a) * 1.6, z - Math.cos(a) * 1.6, rng));
  }
  for (let k = 0; k < 14; k++) { const x = cx + rng.r(-hw, hw), z = cz + rng.r(-hd, hd); if (!clear(x, z, 2)) continue; scatter(rng.pick(['person', 'person2']), x, z, rng, { wander: 12 }); }
  if (rng.chance(0.7)) { const a = rng.r(0, TAU), x = cx + Math.cos(a) * (hw - 8), z = cz + Math.sin(a) * (hd - 8); if (clear(x, z, 3)) scatter(rng.pick(['icecream', 'hotdog', 'kiosk']), x, z, rng, { yaw: Math.atan2(cx - x, cz - z) }); }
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
    if (rng.chance(0.5)) { const t = rng.r(4, len - 4), h = scatter('hydrant', ax + ux * t + ox, az + uz * t + oz, rng); noPark(b, h.x, h.z, 3.6); }
    if (rng.chance(0.45)) { const t = rng.r(8, len - 8); spot(b, 'bench', scatter('bench', ax + ux * t + ox * 0.5, az + uz * t + oz * 0.5, rng, { yaw: faceOut + Math.PI })); }
    if (rng.chance(0.4)) { const t = rng.r(4, len - 4); spot(b, 'bin', scatter('bin', ax + ux * t + ox, az + uz * t + oz, rng)); }
    if (o.shop) {
      if (rng.chance(0.22)) {
        const st = scatter('busstop', ax + ux * len / 2 + ox * 0.4, az + uz * len / 2 + oz * 0.4, rng, { yaw: faceOut + Math.PI });
        noPark(b, st.x, st.z, 9);
        // people waiting, a bag or a case at their feet
        for (let k = 0, n = rng.i(0, 3); k < n; k++) { const p = scatter(rng.pick(['person', 'person2']), st.x + ux * rng.r(-2.5, 2.5) - ox * 0.6, st.z + uz * rng.r(-2.5, 2.5) - oz * 0.6, rng, { yaw: faceOut, still: true }); if (rng.chance(0.4)) spot(b, 'luggage', p); }
      }
      if (rng.chance(0.25)) scatter(pick(['kiosk', 'hotdog', 'booth', 'vending']), ax + ux * rng.r(10, len - 10) + ox * 0.3, az + uz * rng.r(10, len - 10) + oz * 0.3, rng, { yaw: faceOut });
      if (rng.chance(0.4)) scatter(pick(['bike', 'scooter']), ax + ux * rng.r(5, len - 5) + ox, az + uz * rng.r(5, len - 5) + oz, rng, { yaw: faceOut + Math.PI / 2 });
    }
  }
  // people walking round it (crossing to the next block at a corner now and then: CITY.walks finds its path), some
  // with a friend beside them, some with a dog
  const loop = [x0, z0, x1, z1];
  for (const [cx, cz] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) CITY.walks.set(_ck(cx, cz), loop);
  for (let k = 0; k < o.people; k++) {
    const p = scatter(pick(['person', 'person2', 'person']), 0, 0, rng, { loop, u: rng.r(0, 1) });
    if (rng.chance(0.22)) scatter(rng.pick(['person', 'person2']), p.x, p.z, rng, { follow: p, ox: 0.62, oz: 0 });
    else if (rng.chance(0.12)) scatter('dog', p.x, p.z, rng, { follow: p, ox: -0.55, oz: -0.7 });
  }
}

// ---------- the start park: a fountain plaza and its lawns, busy with people and their things ----------
// A café terrace, an ice cream cart and a row of picnics on the plaza's south edge; a market round the east of the
// plaza, a playground on the west lawn, picnics on the south lawn. The goo starts at one of six spots in it.
function genStartPark(r, rng) {
  // (where the goo starts, one of six: the café's edge, by the playground, by the market, among the picnics on the
  // south lawn and the north-west one, by the skaters; its small things are thickest round it)
  const st = rng.pick([[0, 16], [-26, 9], [25, -3], [2, 31], [-23, -29], [28, -24]]);
  const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, hw = (r.x1 - r.x0) / 2, fz = cz - 2, sx = cx + st[0], sz = cz + st[1];
  const B = { x0: r.x0, z0: r.z0, x1: r.x1, z1: r.z1, spots: [] };
  // ground the scenes stand on, kept clear of trees; the paths (the ground shader's, 3.2 m wide here)
  const keep = [];
  const clear = (x, z, pad = 0) => !keep.some(([a, b, c, d]) => x > cx + a - pad && x < cx + c + pad && z > cz + b - pad && z < cz + d + pad);
  const onPath = (x, z, w = 4.6) => { const qx = x - cx, qz = z - cz; return Math.min(Math.abs(qz - Math.sin(qx * 0.05) * 9), Math.abs(qx + Math.sin(qz * 0.06 + 1) * 8), Math.abs(Math.hypot(qx, qz) - 26)) < w; };
  const kid = () => ({ wander: 4, sc: rng.r(0.55, 0.68) });
  scatter('fountain', cx, fz, rng, { yaw: 0, sc: 0.9 });

  // the café, just ahead of the goo: a kiosk for its counter, three rows of tables, pigeons under them
  keep.push([-9, 8, 5, 15]);
  place('kiosk', cx - 7, cz + 11.4, Math.PI / 2, rng);
  for (let row = 0; row < 3; row++) cafe(B, cx, cz + 9.3 + row * 2.1, 0, rng, 4);
  place('aboard', cx + 4.6, cz + 14.6, 0.3, rng);
  for (let k = 0; k < 8; k++) place('pigeon', cx + rng.r(-3.5, 3.5), cz + rng.r(8.6, 14), rng.r(0, TAU), rng, { home: 1.5 });
  if (rng.chance(0.7)) place('cat', cx - 5.5, cz + rng.r(9, 13), rng.r(0, TAU), rng, { home: 1.5 });
  // the ice cream cart west of the start, a queue of children
  keep.push([-12, 13.5, -8, 19]);
  const ic = place('icecream', cx - 10, cz + 15, 0, rng);
  for (let k = 0, n = rng.i(2, 4); k < n; k++) placeL(rng.pick(PEOPLE), ic.x, ic.z, 0, rng.r(-0.2, 0.2), 1.4 + k * 0.75, Math.PI, rng, Object.assign({ sc: rng.r(0.58, 0.7) }, STILL));
  spot(B, 'icecream', ic);
  spot(B, 'bin', place('bin', cx - 5, cz + 15.3, 0, rng));
  spot(B, 'bin', place('bin', cx + 6.5, cz + 14, 0, rng));
  // picnics in a row on the grass just south of the plaza, children with balls
  keep.push([-10.5, 18, 10.5, 22.5]);
  for (let k = 0; k < 5; k++) picnic(B, cx - 8.4 + k * 4.2, cz + 20 + rng.r(-0.3, 0.3), rng, { yaw: rng.r(-0.3, 0.3), umb: 0.2 });
  for (let k = 0; k < 3; k++) place(rng.pick(PEOPLE), cx + rng.r(-8, 8), cz + rng.r(17.5, 19), 0, rng, kid());

  // benches round the fountain facing it (one with a pigeon feeder), a bin by two; a flock on the plaza
  for (const a of [0.95, 2.6, 3.4, 4.2, 5.0]) {
    const x = cx + Math.cos(a) * 13, z = fz + Math.sin(a) * 13, yaw = Math.atan2(cx - x, fz - z);
    if (a === 0.95) pigeonFeeder(B, x, z, yaw, rng, 10);
    else spot(B, 'bench', place('bench', x, z, yaw, rng));
    if (a === 2.6 || a === 4.2) spot(B, 'bin', placeL('bin', x, z, yaw, 1.6, 0, 0, rng));
  }
  for (let k = 0; k < 10; k++) place('pigeon', cx - 12 + rng.r(-2.5, 2.5), cz + 9 + rng.r(-2, 2), rng.r(0, TAU), rng, { home: 2 });
  // the market: four stalls in an arc round the east of the plaza, facing the fountain
  keep.push([10, -15, 20, 11]);
  for (const a of [-0.6, -0.2, 0.2, 0.6]) { const x = cx + Math.cos(a) * 16, z = fz + Math.sin(a) * 16; market(B, x, z, Math.atan2(cx - x, fz - z), rng, 1); }
  for (let k = 0; k < 3; k++) place('flowers', cx + 13.5 + k * 1.7, fz - 13.6, 0.5, rng);

  // the food vans and kiosks round the ring path: crates stacked by each, a bin, someone buying
  for (const [dx, dz, d] of [[22, 18, 'kiosk'], [-24, 14, 'hotdog'], [26, -22, 'booth'], [-20, -26, 'vending'], [-34, -6, 'kiosk']]) {
    const yaw = Math.atan2(-dx, -dz), v = place(d, cx + dx, cz + dz, yaw, rng);
    keep.push([dx - 3, dz - 3, dx + 3, dz + 3]);
    if (d !== 'vending') { placeL('crate', v.x, v.z, yaw, 1.9, -0.6, 0.2, rng); const c = placeL('crate', v.x, v.z, yaw, 1.95, -1.4, -0.1, rng); onTop(c, 'crate', 0, 0, 0.7, rng); spot(B, 'door', mark(...toWorld(v.x, v.z, yaw, -1.7, -0.6), yaw)); }
    spot(B, 'bin', placeL('bin', v.x, v.z, yaw, -1.9, 1.2, 0, rng));
    if (rng.chance(0.7)) placeL(rng.pick(PEOPLE), v.x, v.z, yaw, rng.r(-0.6, 0.6), 1.8, Math.PI, rng, STILL);
  }
  place('statue', cx + 30, cz + 4, Math.atan2(-30, -4), rng);
  // the playground on the west lawn
  keep.push([-44, 1, -30, 19]);
  playground(B, cx - 37, cz + 10, Math.PI / 2, rng);
  // picnics on the south lawn and the north-west one
  keep.push([-22, 29.5, 22, 47], [-34, -44, -12, -31]);
  for (let k = 0; k < 8; k++) { const x = cx + rng.r(-19, 19), z = cz + rng.r(32, 45); if (!onPath(x, z, 5)) picnic(B, x, z, rng); }
  for (let k = 0; k < 5; k++) picnic(B, cx + rng.r(-32, -14), cz + rng.r(-42, -33), rng);
  // a stretch of path being mended: barriers round it, cones, a worker, pallets of slabs
  keep.push([35, 4, 45, 12.5]);
  const wz = cz + Math.sin(2) * 9;
  for (const [bx, bz, by] of [[37.6, 0, Math.PI / 2], [42.4, 0, Math.PI / 2], [40, -2, 0], [40, 2, 0]]) place('barrier', cx + bx, wz + bz, by, rng);
  for (let k = 0; k < 6; k++) place('cone', cx + 36.5 + k * 1.4, wz + 3.3, 0, rng);
  const pl = place('pallet', cx + 40.5, wz - 0.4, 0.3, rng); onTop(pl, 'pallet', 0, 0, 0.12, rng);
  place('person2', cx + 39.4, wz + 0.6, 0.5, rng, { wander: 1.5 });
  // teenagers by a hoop with their skateboards
  keep.push([25, -38, 38, -25]);
  place('hoop', cx + 34, cz - 34, Math.atan2(-1, 1), rng);
  for (let k = 0; k < 4; k++) place(rng.pick(PEOPLE), cx + 30 + rng.r(-3, 3), cz - 30 + rng.r(-3, 3), rng.r(0, TAU), rng, { wander: 5, sc: rng.r(0.82, 0.92) });
  spot(B, 'skate', mark(cx + 30, cz - 30, 0));
  // bikes in a rack by the south path, a bus stop on the south pavement with people and their cases
  for (let k = 0; k < 7; k++) scatter('bike', cx + 18 + k * 0.9, cz + 28, rng, { yaw: 0.2 });
  const bus = scatter('busstop', cx + 14, r.z1 - 1.4, rng, { yaw: Math.PI });
  noPark(B, bus.x, bus.z, 9);
  for (let k = 0; k < 3; k++) spot(B, 'luggage', scatter(rng.pick(PEOPLE), bus.x - 2 + k * 1.6, bus.z - 0.9, rng, { yaw: 0, still: true }));

  // trees: a ring round the outside of the ring path, then the far corners, never on a path or a scene
  for (let k = 0; k < 22; k++) { const a = k / 22 * TAU + rng.r(-0.1, 0.1), rr = rng.r(34, 44), x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr; if (clear(x, z, 3) && !onPath(x, z)) scatter(rng.pick(['tree', 'tree2']), x, z, rng, { sc: rng.r(0.85, 1.35) }); }
  for (let k = 0; k < 30; k++) { const x = cx + rng.r(-hw + 6, hw - 6), z = cz + rng.r(-hw + 6, hw - 6); if (Math.hypot(x - cx, z - cz) < 50 || !clear(x, z, 3) || onPath(x, z)) continue; scatter(rng.pick(['tree', 'pine', 'tree2', 'bush']), x, z, rng, { sc: rng.r(0.8, 1.5) }); }
  // people: strolling the paths and the plaza, walking their dogs
  for (let k = 0; k < 22; k++) { const a = rng.r(0, TAU), rr = rng.r(9, 30); scatter(rng.pick(PEOPLE), cx + Math.cos(a) * rr, fz + Math.sin(a) * rr, rng, { wander: 16 }); }
  for (let k = 0; k < 5; k++) { const qx = rng.r(-50, 50), qz = Math.sin(qx * 0.05) * 9; scatter(rng.pick(PEOPLE), cx + qx, cz + qz, rng, { wander: 12 }); place('dog', cx + qx + 0.9, cz + qz + 0.4, 0, rng, { home: 2 }); }
  sidewalkLife(B, rng, { people: 10, lamps: 18, trees: 0 });
  curbParking(B, [0, 1, 2, 3], 0.35, rng);
  // its small things are made now (the goo starts among them), more of them right round the start
  for (const b of CITY.blocks) if (b.type === BT.start) b.tiny = true;
  blockSmalls(B, rng);
  for (const s of B.spots) {
    if (Math.hypot(s.x - sx, s.z - sz) > 16) continue;
    if (s.k === 'table') tableSmalls(s.it, rng, 2);
    else if (s.k === 'blanket') blanketSmalls(s.it, rng, rng.i(3, 5));
    else if (s.k === 'bin') binSmalls(s.it, rng, 3);
  }
  // and more right round the start where its spot has few (by the skaters or the playground), so every start has
  // about as much to eat in its first moments
  let have = 0;
  WORLD.grids[0].each(sx - 10, sz - 10, sx + 10, sz + 10, it => { if (it.s < 0.6 && Math.hypot(it.x - sx, it.z - sz) < 10) have++; });
  for (let k = 0; k < Math.min(50, 60 - have); k++) { const a = rng.r(0, TAU), d = rng.r(2, 10); tiny(rng.pick(['can', 'cup', 'bottle', 'ball', 'book', 'basket', 'plant', 'skateboard', 'can', 'cup']), sx + Math.cos(a) * d, sz + Math.sin(a) * d, rng); }
  CITY.startSpots = B.spots;
  CITY.start = [sx, sz];
}
function tiny(def, x, z, rng) {
  // (nothing inside the fountain's basin)
  if (Math.hypot(x - CITY.parkC[0], z - CITY.parkC[1] + 2) < 3.6) return;
  return scatter(def, x, z, rng, { home: 3 });
}
// the small things of a block, made when the goo first comes near it (07-game.js): those of its scenes, and a little
// litter along its kerbs
function genTiny(b) {
  if (b.tiny || b.type < 0) return;
  b.tiny = true;
  const rng = RNG(CITY.seed * 17 + b.i * 313 + b.j * 7);
  // (a landmark's plaza covers several blocks: its scenes' things are made once)
  const src = b.type === BT.plaza && b.lm ? b.lm : b;
  if (!src.smallsDone) { src.smallsDone = true; blockSmalls(src, rng); }
  const n = { [BT.house]: 5, [BT.shop]: 12, [BT.office]: 8, [BT.tower]: 8, [BT.park]: 5, [BT.plaza]: 6, [BT.shore]: 2 }[b.type] || 0;
  kerbLitter(b, rng, n);
}

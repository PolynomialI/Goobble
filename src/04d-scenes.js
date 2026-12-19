// ============================================================
// The city's scenes: things placed together the way they would really be
// ============================================================
// A scene is placed at an anchor (x, z) and a yaw: its local +z (its front) turned by the yaw, as items are turned.
// The bigger things of a scene go in when the city is made. The small loose things (cups, cans, books, balls) come
// when the goo first comes near the block (genTiny), from what the block keeps in b.spots: where its tables,
// blankets, benches, bins and gardens are.

// a local point (lx right, lz forward) of a frame at (cx, cz) turned by yaw, in world x, z
function toWorld(cx, cz, yaw, lx, lz) { const c = Math.cos(yaw), s = Math.sin(yaw); return [cx + lx * c + lz * s, cz - lx * s + lz * c]; }
function place(def, x, z, yaw, rng, o = {}) { return scatter(def, x, z, rng, Object.assign({ yaw }, o)); }
function placeL(def, cx, cz, yaw, lx, lz, lyaw, rng, o) { const [x, z] = toWorld(cx, cz, yaw, lx, lz); return place(def, x, z, yaw + lyaw, rng, o); }
// a small thing standing on another (a cup on a table): it falls to the ground if the one under it goes first
function onTop(base, def, lx, lz, h, rng) {
  const [x, z] = toWorld(base.x, base.z, base.yaw, lx, lz);
  const it = addStatic(mkItem(PROPS[def], x, z, rng.r(0, TAU), 1, { y: base.y + h, seed: rng.i(0, 1e6) }));
  (base.kids || (base.kids = [])).push(it);
  return it;
}
// a place in a scene, kept on its block for the small things that come later
function spot(b, k, it, o) { (b.spots || (b.spots = [])).push(Object.assign({ k, it, x: it.x, z: it.z, yaw: it.yaw }, o || {})); return it; }
function mark(x, z, yaw) { return { x, z, yaw, st: ST.idle }; }
const STILL = { still: true };
const PEOPLE = ['person', 'person2'];
// someone sitting: on a seat (a chair's top is at 0.50 m, a bench's at 0.47: hips just above it) or on the ground. They
// get up and run once scared, and get up when the seat goes
const SIT_Y = { chair: -0.335, bench: -0.365, ground: -0.8 };
function sitPerson(x, z, yaw, rng, how, seat) { return place(rng.pick(PEOPLE), x, z, yaw, rng, { sit: { y0: SIT_Y[how], pose: how === 'ground' ? 1 : 0, seat } }); }
function sitOn(seat, lx, lz, how, rng) { const [x, z] = toWorld(seat.x, seat.z, seat.yaw, lx, lz); return sitPerson(x, z, seat.yaw, rng, how, seat); }
// a bench now and then has someone on it, at one end; sometimes two
function benchSitters(bn, rng) {
  if (!rng.chance(0.3)) return;
  const s = rng.chance(0.5) ? 1 : -1;
  sitOn(bn, s * 0.45, -0.05, 'bench', rng);
  if (rng.chance(0.3)) sitOn(bn, -s * 0.45, -0.05, 'bench', rng);
}

// ---------- café terrace: a row of tables, a chair either side of each, people at some, now and then a waiter ----------
function cafe(b, cx, cz, yaw, rng, n) {
  for (let i = 0; i < n; i++) {
    const lx = (i - (n - 1) / 2) * 1.9;
    spot(b, 'table', placeL('table', cx, cz, yaw, lx, 0, 0, rng));
    const c1 = placeL('chair', cx, cz, yaw, lx - 0.62, rng.r(-0.1, 0.1), Math.PI / 2 + rng.r(-0.3, 0.3), rng);
    if (rng.chance(0.45)) sitOn(c1, 0, -0.06, 'chair', rng);
    if (rng.chance(0.8)) { const c2 = placeL('chair', cx, cz, yaw, lx + 0.62, rng.r(-0.1, 0.1), -Math.PI / 2 + rng.r(-0.3, 0.3), rng); if (rng.chance(0.45)) sitOn(c2, 0, -0.06, 'chair', rng); }
    if (rng.chance(0.1)) placeL(rng.pick(PEOPLE), cx, cz, yaw, lx + rng.r(-0.9, 0.9), 0.75, Math.PI + rng.r(-0.5, 0.5), rng, STILL);
  }
}
function tableSmalls(t, rng, n) {
  if (t.st !== ST.idle) return;
  for (let k = 0, m = n || rng.i(1, 3); k < m; k++) onTop(t, rng.pick(['cup', 'cup', 'cup', 'can', 'bottle', 'book']), rng.r(-0.22, 0.22), rng.r(-0.22, 0.22), 0.74, rng);
}

// ---------- a shop's pavement: what it puts out front (frame on the pavement, +z out to the street) ----------
function shopFront(b, cx, cz, yaw, w, rng) {
  const r = rng.f();
  if (r < 0.3 && w > 7) {
    cafe(b, cx, cz, yaw, rng, Math.min(5, Math.floor((w - 3) / 1.9)));
    placeL('aboard', cx, cz, yaw, (w / 2 - 0.6) * (rng.chance(0.5) ? 1 : -1), 0.9, rng.r(-0.4, 0.4), rng);
  } else if (r < 0.45) {
    // a grocer: crates of produce along the window, baskets, a board
    for (let i = 0; i < 3; i++) placeL('crate', cx, cz, yaw, -1.6 + i * 0.85, -0.3, rng.r(-0.1, 0.1), rng);
    spot(b, 'grocer', placeL('aboard', cx, cz, yaw, 1.6, 0.6, 0.3, rng));
  } else if (r < 0.55) {
    // a florist: beds of flowers along the window, pots by the door
    placeL('flowers', cx, cz, yaw, -1, -0.4, 0, rng); placeL('flowers', cx, cz, yaw, 0.8, -0.4, 0, rng);
    spot(b, 'pots', mark(...toWorld(cx, cz, yaw, 2.4, -0.4), yaw));
  } else if (r < 0.63) {
    for (let i = 0; i < 4; i++) placeL('bike', cx, cz, yaw, -1.5 + i * 1.0, -0.2, Math.PI / 2, rng);
  } else if (r < 0.7) {
    spot(b, 'news', placeL('newsbox', cx, cz, yaw, rng.r(-2, 2), -0.4, 0, rng));
  } else if (r < 0.8) {
    spot(b, 'door', mark(...toWorld(cx, cz, yaw, rng.r(-2, 2), -0.5), yaw));
  }
}

// ---------- picnic: a blanket, people round it ----------
function picnic(b, x, z, rng, o = {}) {
  const yaw = o.yaw !== undefined ? o.yaw : rng.r(0, TAU), bl = spot(b, 'blanket', place('blanket', x, z, yaw, rng));
  if (o.people !== false) for (let k = 0, n = rng.i(1, 3); k < n; k++) {
    const a = rng.r(0, TAU), px = x + Math.cos(a) * 1.3, pz = z + Math.sin(a) * 1.3;
    sitPerson(px, pz, Math.atan2(x - px, z - pz), rng, 'ground', bl);
  }
  if (rng.chance(o.umb !== undefined ? o.umb : 0.25)) place('umbrella', x + rng.r(-1, 1), z + rng.r(-1, 1), 0, rng);
  return bl;
}
function blanketSmalls(bl, rng, n) {
  if (bl.st !== ST.idle) return;
  onTop(bl, 'basket', rng.r(-0.5, 0.5), rng.r(-0.35, 0.35), 0.03, rng);
  for (let k = 0, m = n || rng.i(3, 6); k < m; k++) onTop(bl, rng.pick(['cup', 'cup', 'bottle', 'can', 'book', 'ball', 'can']), rng.r(-0.75, 0.75), rng.r(-0.55, 0.55), 0.03, rng);
}

// ---------- a market: stalls in a row, crates and pallets behind, people browsing in front ----------
function market(b, cx, cz, yaw, rng, n, gap = 3.6) {
  for (let i = 0; i < n; i++) {
    const lx = (i - (n - 1) / 2) * gap;
    spot(b, 'stall', placeL('stall', cx, cz, yaw, lx, 0, 0, rng));
    placeL('crate', cx, cz, yaw, lx + rng.r(-1, 1), -1.4, rng.r(-0.3, 0.3), rng);
    if (rng.chance(0.5)) { const p = placeL('pallet', cx, cz, yaw, lx + rng.r(-1, 1), -2.3, rng.r(-0.3, 0.3), rng); if (rng.chance(0.6)) onTop(p, 'crate', 0, 0, 0.12, rng); }
    placeL(rng.pick(PEOPLE), cx, cz, yaw, lx + rng.r(-0.5, 0.5), -0.8, 0, rng, STILL);
    for (let k = 0, m = rng.i(1, 2); k < m; k++) placeL(rng.pick(PEOPLE), cx, cz, yaw, lx + rng.r(-1.5, 1.5), rng.r(2.2, 4.5), 0, rng, { wander: 5 });
  }
}

// ---------- a playground: sandbox, slide, swings, seesaw, benches for the parents, children ----------
function playground(b, cx, cz, yaw, rng) {
  spot(b, 'sandbox', placeL('sandbox', cx, cz, yaw, -3.5, -2.5, 0, rng));
  placeL('slide', cx, cz, yaw, 3.5, -2.5, rng.r(-0.3, 0.3), rng);
  placeL('swing', cx, cz, yaw, 0, 3.2, 0, rng);
  placeL('seesaw', cx, cz, yaw, -4.4, 3, Math.PI / 2, rng);
  for (const lx of [-2.5, 2.5]) spot(b, 'bench', placeL('bench', cx, cz, yaw, lx, -6.5, 0, rng));
  for (let k = 0, n = rng.i(3, 6); k < n; k++) placeL(rng.pick(PEOPLE), cx, cz, yaw, rng.r(-5, 5), rng.r(-4, 4), rng.r(0, TAU), rng, { wander: 5, sc: rng.r(0.55, 0.68) });
  placeL(rng.pick(PEOPLE), cx, cz, yaw, rng.r(-3, 3), -5.6, 0, rng, STILL);
  spot(b, 'toys', mark(cx, cz, yaw));
}
function sandboxSmalls(sb, rng) {
  if (sb.st !== ST.idle) return;
  for (let k = 0, n = rng.i(2, 4); k < n; k++) onTop(sb, rng.pick(['bucket', 'bucket', 'ball']), rng.r(-0.9, 0.9), rng.r(-0.9, 0.9), 0.2, rng);
}

// ---------- litter where litter would be: round a bin, by a bench ----------
function binSmalls(it, rng, n) {
  if (it.st !== ST.idle) return;
  for (let k = 0, m = n || rng.i(1, 3); k < m; k++) { const a = rng.r(0, TAU), r = rng.r(0.5, 1.0) * (it.hx > 0.5 ? 1.8 : 1); tiny(rng.pick(['trashbag', 'trashbag', 'can', 'cup', 'bottle', 'can']), it.x + Math.cos(a) * r, it.z + Math.sin(a) * r, rng); }
  if (rng.chance(0.25)) tiny('rat', it.x + rng.r(-1.2, 1.2), it.z + rng.r(-1.2, 1.2), rng);
}
function benchSmalls(it, rng) {
  if (it.st !== ST.idle) return;
  if (rng.chance(0.6)) onTop(it, rng.pick(['cup', 'book', 'can', 'bottle']), rng.r(-0.6, 0.6), rng.r(-0.05, 0.1), 0.47, rng);
  if (rng.chance(0.5)) { const [x, z] = toWorld(it.x, it.z, it.yaw, rng.r(-0.8, 0.8), rng.r(0.5, 1.0)); tiny(rng.pick(['can', 'cup', 'pigeon', 'pigeon']), x, z, rng); }
}
// a person on a bench feeding the pigeons
function pigeonFeeder(b, x, z, yaw, rng, n) {
  const bn = spot(b, 'bench', place('bench', x, z, yaw, rng, { empty: true }));
  sitOn(bn, rng.r(-0.4, 0.4), -0.05, 'bench', rng);
  for (let k = 0, m = n || rng.i(6, 11); k < m; k++) { const a = rng.r(-1.2, 1.2), r = rng.r(1.0, 2.8); placeL('pigeon', x, z, yaw, Math.sin(a) * r, Math.cos(a) * r, rng.r(0, TAU), rng, { home: 1.2 }); }
  return bn;
}

// ---------- parked cars in the bays along a block's kerbs ----------
// edges: 0 north, 1 east, 2 south, 3 west. A bay's middle is (k + 0.5) * BAY along the road, PARK_OFF from its centre
// line on this block's side, the car facing the way that side's traffic goes. None near the corners (the crossings),
// none where b.noPark says (driveways, bus stops, hydrants).
function curbParking(b, edges, fill, rng, kinds = ['car', 'car', 'car', 'van', 'car', 'taxi']) {
  const half = CITY.ROAD / 2;
  for (const e of edges) {
    const hor = e === 0 || e === 2, lo = (hor ? b.x0 : b.z0) + 9, hi = (hor ? b.x1 : b.z1) - 9;
    const c = e === 0 ? b.z0 - half + PARK_OFF : e === 2 ? b.z1 + half - PARK_OFF : e === 3 ? b.x0 - half + PARK_OFF : b.x1 + half - PARK_OFF;
    const yaw = e === 0 ? Math.PI / 2 : e === 2 ? -Math.PI / 2 : e === 3 ? Math.PI : 0;
    for (let k = Math.ceil(lo / BAY - 0.5); (k + 0.5) * BAY < hi; k++) {
      const u = (k + 0.5) * BAY, x = hor ? u : c, z = hor ? c : u;
      if (!rng.chance(fill) || islandD(x, z) > 0.94) continue;
      if (b.noPark && b.noPark.some(([px, pz, r]) => Math.abs(px - x) < r && Math.abs(pz - z) < r)) continue;
      const j = rng.r(-0.25, 0.25);
      place(rng.pick(kinds), x + (hor ? j : 0), z + (hor ? 0 : j), yaw + rng.r(-0.025, 0.025), rng, STILL);
    }
  }
}
function noPark(b, x, z, r) { (b.noPark || (b.noPark = [])).push([x, z, r]); }

// ---------- a house's garden ----------
// lot: its frame at the middle of its front edge (the inner edge of the pavement), +z out to the street; lw wide,
// depth deep. The house (w x d) stands 6 m back, its middle at local x = jx, its door at x = door, the drive at x = drive.
function houseYard(b, lot, rng) {
  const { cx, cz, yaw, lw, depth, w, d, jx, door, drive } = lot;
  // the front: a picket fence or a low hedge with gaps for the path and the drive, or open lawn
  const front = rng.f();
  if (front < 0.7) {
    const def = front < 0.45 ? 'fence' : 'hedge', segs = Math.floor(lw / 3);
    for (let i = 0; i < segs; i++) {
      const lx = -lw / 2 + 1.5 + i * 3 + (lw - segs * 3) / 2;
      if (Math.abs(lx - door) < 2.3 || Math.abs(lx - drive) < 2.9) continue;
      placeL(def, cx, cz, yaw, lx, def === 'hedge' ? -0.55 : -0.25, 0, rng);
    }
  }
  // flowers under the window beside the door, a bush at the other corner (the patio side)
  if (rng.chance(0.6)) placeL('flowers', cx, cz, yaw, door - 1.7, -5.3, 0, rng);
  if (rng.chance(0.5) && Math.abs(jx + w / 2 - 0.6 - drive) > 2.5) placeL('bush', cx, cz, yaw, jx + w / 2 - 0.6, -5.0, 0, rng, { sc: rng.r(0.6, 0.9) });
  // the back garden: a shed in a back corner, trees along the back, a hedge down one side, then a trampoline,
  // a table and chairs or a sandbox
  const back = -6 - d - 1.5, shedS = rng.chance(0.5) ? 1 : -1, shed = rng.chance(0.6);
  if (shed) placeL('shed', cx, cz, yaw, shedS * (lw / 2 - 2), -depth + 1.8, Math.PI, rng);
  for (let t = 0, n = rng.i(1, 3); t < n; t++) placeL(rng.pick(['tree', 'tree2', 'pine']), cx, cz, yaw, -shedS * rng.r(0, lw / 2 - 2), -depth + rng.r(2.5, 6), 0, rng, { sc: rng.r(0.75, 1.3) });
  if (rng.chance(0.3)) { const s = rng.chance(0.5) ? 1 : -1, end = shed && s === shedS ? -depth + 4 : -depth + 1.5; for (let lz = -7.5; lz > end; lz -= 3.05) placeL('hedge', cx, cz, yaw, s * (lw / 2 - 0.45), lz, Math.PI / 2, rng); }
  const r = rng.f(), gx = rng.r(-lw / 4, lw / 4), gz = back - rng.r(3, 6);
  if (r < 0.28) spot(b, 'toys', placeL('trampoline', cx, cz, yaw, gx, gz, 0, rng));
  else if (r < 0.65) {
    const [tx, tz] = toWorld(cx, cz, yaw, gx, gz);
    spot(b, 'table', place('table', tx, tz, 0, rng));
    for (let k = 0, n = rng.i(2, 4); k < n; k++) { const a = k / n * TAU + 0.4, ch = place('chair', tx + Math.sin(a) * 0.68, tz + Math.cos(a) * 0.68, a + Math.PI, rng); if (rng.chance(0.3)) sitOn(ch, 0, -0.06, 'chair', rng); }
    if (rng.chance(0.7)) place('umbrella', tx, tz, 0, rng);
  } else if (r < 0.8) spot(b, 'sandbox', placeL('sandbox', cx, cz, yaw, gx, gz, 0, rng));
  if (rng.chance(0.25)) placeL('hoop', cx, cz, yaw, drive, -5.7, 0, rng);
  // the bins: out at the kerb for collection, or by the side of the house
  const bs = drive > door ? 1 : -1;
  if (rng.chance(0.4)) { placeL('bin', cx, cz, yaw, drive + bs * 1.9, 2.9, 0, rng); placeL('bin', cx, cz, yaw, drive + bs * 2.6, 2.9, 0, rng); }
  else placeL('bin', cx, cz, yaw, drive + bs * 1.7, -5.8, 0, rng);
  if (rng.chance(0.55)) placeL('mailbox', cx, cz, yaw, door + 1.1, -0.5, 0, rng);
  spot(b, 'lot', mark(cx, cz, yaw), { lot });
}
// a garden's small things: the paper on the path, pots by the door, toys on the lawn, a cat
function lotSmalls(s, rng) {
  const { cx, cz, yaw, door, lw } = s.lot, at = (lx, lz) => toWorld(cx, cz, yaw, lx, lz);
  if (rng.chance(0.4)) tiny('book', ...at(door + rng.r(-0.4, 0.4), -rng.r(1, 4)), rng);
  for (let k = 0, n = rng.i(0, 2); k < n; k++) tiny('plant', ...at(door + (k ? 0.9 : -0.9), -5.3), rng);
  for (let k = 0, n = rng.i(0, 3); k < n; k++) tiny(rng.pick(['ball', 'skateboard', 'bucket', 'ball']), ...at(rng.r(-lw / 2 + 1.5, lw / 2 - 1.5), -rng.r(1.5, 4.5)), rng);
  if (rng.chance(0.25)) tiny(rng.pick(['cat', 'dog']), ...at(rng.r(-4, 4), -rng.r(1, 5)), rng);
}

// ---------- a service yard behind shops: dumpsters by the back walls, pallets, crates, a delivery, staff cars ----------
function serviceYard(b, x0, z0, x1, z1, rng) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, W = x1 - x0, D = z1 - z0;
  if (W < 14 || D < 14) return;
  for (const north of [true, false]) {
    const z = north ? z0 + 0.8 : z1 - 0.8;
    for (let i = 0, n = rng.i(1, 3); i < n; i++) spot(b, 'bin', place('dumpster', cx + rng.r(-W / 2 + 3, W / 2 - 3), z, north ? 0 : Math.PI, rng));
  }
  for (let i = 0, n = rng.i(2, 4); i < n; i++) {
    const x = rng.chance(0.5) ? x0 + 1.5 : x1 - 1.5, z = cz + rng.r(-D / 2 + 3, D / 2 - 3);
    let top = place('pallet', x, z, Math.PI / 2 + rng.r(-0.2, 0.2), rng);
    for (let h = 0, m = rng.i(0, 3); h < m; h++) top = onTop(top, 'pallet', rng.r(-0.04, 0.04), rng.r(-0.04, 0.04), 0.12, rng);
    if (rng.chance(0.6)) onTop(top, 'crate', 0, 0, 0.12, rng);
  }
  if (rng.chance(0.7)) place(rng.chance(0.5) ? 'truck' : 'van', cx + rng.r(-W / 4, W / 4), cz + (rng.chance(0.5) ? -1 : 1) * (D / 2 - 4), Math.PI / 2 * (rng.chance(0.5) ? 1 : -1), rng, STILL);
  for (let i = 0, n = Math.floor((W - 8) / 2.6); i < n; i++) if (rng.chance(0.55)) place(rng.pick(['car', 'car', 'van', 'taxi']), x0 + 4 + i * 2.6, cz + rng.r(-0.2, 0.2), rng.chance(0.5) ? 0 : Math.PI, rng, STILL);
}

// ---------- a building site: hoardings round it, a crane, containers, a digger, a frame going up ----------
const HOARD = ['#2f6b4a', '#24324a', '#e8e4dc'];
function buildingSite(b, rng) {
  const { SIDE } = CITY, x0 = b.x0 + SIDE, x1 = b.x1 - SIDE, z0 = b.z0 + SIDE, z1 = b.z1 - SIDE, W = x1 - x0, D = z1 - z0;
  const col = rng.pick(HOARD), mx = (x0 + x1) / 2;
  const panel = (x, z, yaw) => building(x, z, yaw, [part('p_box', 0, 0, 0, 6, 2.4, 0.15, col), part('p_box', 0, 1.95, 0.08, 6, 0.3, 0.02, '#ffc21f')], 6, 0.3, 2.4, { s: 4.8 });
  for (let x = x0 + 3; x < x1 - 2; x += 6) { panel(x, z0 + 0.2, Math.PI); if (Math.abs(x - mx) > 6) panel(x, z1 - 0.2, 0); }
  for (let z = z0 + 3; z < z1 - 2; z += 6) { panel(x0 + 0.2, z, -Math.PI / 2); panel(x1 - 0.2, z, Math.PI / 2); }
  // the frame going up: floor slabs on columns
  const fx = x0 + W * 0.64, fz = z0 + D * 0.42, fw = W * 0.46, fd = D * 0.46, floors = rng.i(3, 7), parts = [];
  for (let f = 0; f <= floors; f++) parts.push(part('p_box', 0, f * 3.6, 0, fw, 0.35, fd, '#c8c4bc'));
  for (let f = 0; f < floors; f++) for (const ax of [-0.45, 0, 0.45]) for (const az of [-0.45, 0.45]) parts.push(part('p_box', ax * fw, f * 3.6 + 0.35, az * fd, 0.6, 3.25, 0.6, '#b8b4ac'));
  building(fx, fz, 0, parts, fw, fd, floors * 3.6 + 0.4);
  place('crane', x0 + W * 0.24, z0 + D * 0.3, rng.r(0, TAU), rng);
  // containers along the west side (one stacked), the digger at the dig, pallets, cones at the gate, workers
  for (let i = 0, n = rng.i(2, 4); i < n; i++) { const c = place('container', x0 + 3.5, z0 + D * 0.5 + i * 2.9, Math.PI / 2, rng); if (i === 0 && rng.chance(0.7)) onTop(c, 'container', 0, 0, 2.6, rng); }
  place('digger', x0 + W * 0.35, z1 - 10, rng.r(0, TAU), rng);
  for (let i = 0, n = rng.i(4, 7); i < n; i++) { const p = place('pallet', x0 + W * rng.r(0.15, 0.45), z0 + D * rng.r(0.55, 0.8), rng.r(0, TAU), rng); if (rng.chance(0.5)) onTop(p, 'crate', 0, 0, 0.12, rng); }
  for (let i = 0; i < 6; i++) place('cone', mx - 4 + i * 1.6, z1 + 1.2, 0, rng);
  for (let i = 0, n = rng.i(4, 7); i < n; i++) place('person2', x0 + W * rng.r(0.2, 0.8), z0 + D * rng.r(0.2, 0.8), rng.r(0, TAU), rng, { wander: 8 });
  spot(b, 'site', mark(mx, (z0 + z1) / 2, 0), { W, D });
}

// ---------- a plaza between offices or towers: planters in rows with benches, a food truck and its queue ----------
function freeSpot(b, rng, pad, tries = 12) {
  for (let t = 0; t < tries; t++) {
    const x = rng.r(b.x0 + 6, b.x1 - 6), z = rng.r(b.z0 + 6, b.z1 - 6);
    if (!blockedByBuilding(x, z, pad)) return [x, z];
  }
  return null;
}
function plazaScenes(b, rng, n) {
  if (rng.chance(0.6)) {
    const p = freeSpot(b, rng, 4.5);
    if (p) {
      const yaw = rng.pick([0, Math.PI / 2, Math.PI, -Math.PI / 2]), t = place('foodtruck', p[0], p[1], yaw, rng);
      // the queue at the hatch, on the truck's right side
      for (let k = 0, m = rng.i(2, 5); k < m; k++) placeL(rng.pick(PEOPLE), t.x, t.z, yaw, 2.0 + k * 0.75, -0.5 + rng.r(-0.2, 0.2), -Math.PI / 2, rng, STILL);
      spot(b, 'bin', placeL('bin', t.x, t.z, yaw, 1.8, 3.6, 0, rng));
    }
  }
  // rows of planters with benches between them
  for (let k = 0; k < n; k++) {
    const p = freeSpot(b, rng, 5);
    if (!p) continue;
    const yaw = rng.pick([0, Math.PI / 2]), m = rng.i(2, 3);
    for (let i = 0; i < m; i++) {
      placeL('planter', p[0], p[1], yaw, (i - (m - 1) / 2) * 4.4, 0, 0, rng);
      if (i < m - 1) spot(b, 'bench', placeL('bench', p[0], p[1], yaw, (i - (m - 1) / 2) * 4.4 + 2.2, 0.15, rng.chance(0.5) ? 0 : Math.PI, rng));
    }
    if (rng.chance(0.4)) for (let i = 0, q = rng.i(2, 4); i < q; i++) placeL(rng.pick(PEOPLE), p[0], p[1], yaw, rng.r(-4, 4), rng.r(1.2, 2.5), Math.PI, rng, { wander: 3 });
  }
  if (rng.chance(0.5)) { const p = freeSpot(b, rng, 3); if (p) for (let i = 0; i < 5; i++) place('bike', p[0] + i * 0.9, p[1], 0.1, rng); }
  if (rng.chance(0.4)) { const p = freeSpot(b, rng, 3); if (p) place(rng.pick(['statue', 'vending', 'vending']), p[0], p[1], rng.pick([0, Math.PI / 2, Math.PI, -Math.PI / 2]), rng); }
}

// ---------- the beach: a ring of sand round the island, between the grass and the sea ----------
// (islandD grows in a straight line along each ray from the middle, so the point at an island distance is one step)
function coastPt(th, d) {
  const c = Math.cos(th), s = Math.sin(th), k1 = islandD(c * 500, s * 500), k2 = islandD(c * 1000, s * 1000);
  const S = (k2 - k1) / 500, r = (d - (k1 - S * 500)) / S;
  return [c * r, s * r];
}
// the yaw that faces out to sea from a point
function seaYaw(x, z) { return Math.atan2(islandD(x + 1, z) - islandD(x - 1, z), islandD(x, z + 1) - islandD(x, z - 1)); }
function genBeach(rng) {
  const B = { spots: [] };
  // an umbrella, towels under it facing the sea, people on them; sometimes a family's blanket beside
  const pitch = (x, z, yaw) => {
    place('umbrella', x, z, 0, rng);
    for (let k = 0, n = rng.i(1, 3); k < n; k++) {
      const tw = spot(B, 'towel', place('towel', ...toWorld(x, z, yaw, (k - (n - 1) / 2) * 1.15, rng.r(-0.5, 0.3)), yaw + rng.r(-0.15, 0.15), rng));
      if (rng.chance(0.55)) sitOn(tw, rng.r(-0.1, 0.1), -0.45, 'ground', rng);
    }
    if (rng.chance(0.2)) picnic(B, ...toWorld(x, z, yaw, rng.r(-2.5, 2.5), rng.r(-3, -2)), rng, { yaw, umb: 0 });
  };
  // busy stretches round the island, each with two rows of umbrellas, a lifeguard, an ice cream cart, boats
  // off shore and people walking the waterline; quiet sand between, an umbrella now and then
  const N = 12, L = 150, busy = [];
  for (let k = 0; k < N; k++) busy.push((k + rng.r(0.25, 0.75)) / N * TAU);
  let th = 0;
  while (th < TAU) {
    const [mx, mz] = coastPt(th, 0.983), R = Math.hypot(mx, mz), c = busy.find(b => Math.abs(((th - b + Math.PI) % TAU + TAU) % TAU - Math.PI) * R < L / 2);
    if (c === undefined) {
      if (rng.chance(0.12)) pitch(mx, mz, seaYaw(mx, mz));
      else if (rng.chance(0.15)) place(rng.pick(PEOPLE), ...coastPt(th, 0.996), rng.r(0, TAU), rng, { wander: 12 });
      th += rng.r(10, 16) / R;
      continue;
    }
    for (const d of [0.977, 0.987]) { const [x, z] = coastPt(th + rng.r(-1.5, 1.5) / R, d + rng.r(-0.002, 0.002)); if (rng.chance(0.88)) pitch(x, z, seaYaw(x, z)); }
    if (rng.chance(0.25)) place(rng.pick(PEOPLE), ...coastPt(th, rng.r(0.993, 0.998)), rng.r(0, TAU), rng, { wander: 8 });
    th += rng.r(6, 9) / R;
  }
  for (const c of busy) {
    const [lx, lz] = coastPt(c, 0.994), yaw = seaYaw(lx, lz);
    place('lifeguard', lx, lz, yaw, rng);
    const [ix, iz] = coastPt(c + 30 / Math.hypot(lx, lz), 0.971), ic = place('icecream', ix, iz, yaw + Math.PI, rng);
    for (let k = 0, n = rng.i(1, 3); k < n; k++) placeL(rng.pick(PEOPLE), ic.x, ic.z, ic.yaw, 0, 1.3 + k * 0.8, Math.PI, rng, STILL);
    spot(B, 'icecream', ic);
    for (let k = 0, n = rng.i(1, 3); k < n; k++) place('boat', ...coastPt(c + rng.r(-60, 60) / Math.hypot(lx, lz), rng.r(1.02, 1.045)), yaw + Math.PI / 2 + rng.r(-0.5, 0.5), rng);
  }
  // (the beach is a thin ring: its small things are made now)
  blockSmalls(B, rng);
}
function towelSmalls(tw, rng) {
  if (tw.st !== ST.idle) return;
  for (let k = 0, n = rng.i(0, 3); k < n; k++) onTop(tw, rng.pick(['bucket', 'ball', 'book', 'bottle', 'cup']), rng.r(-0.3, 0.3), rng.r(-0.7, 0.7), 0.02, rng);
}

// ---------- a park: benches along the paths, a playground, picnics on the lawn, flower beds round the ring ----------
// (the ground shader draws its paths: two winding ones across the block and a ring of 12 m round the middle)
function parkPaths(qx, qz) { return Math.min(Math.abs(qz - Math.sin(qx * 0.05) * 9), Math.abs(qx + Math.sin(qz * 0.06 + 1) * 8), Math.abs(Math.hypot(qx, qz) - 12)); }
function parkScenes(b, rng, R) {
  const cx = b.cx, cz = b.cz;
  // benches beside the east-west path, facing it, a bin by some
  for (let qx = -R + 6; qx < R - 6; qx += rng.r(10, 15)) {
    if (Math.abs(qx) < 16) continue;
    const s = rng.chance(0.5) ? 1 : -1, qz = Math.sin(qx * 0.05) * 9 + s * 3.2;
    spot(b, 'bench', place('bench', cx + qx, cz + qz, s > 0 ? Math.PI : 0, rng));
    if (rng.chance(0.4)) spot(b, 'bin', place('bin', cx + qx + 1.6, cz + qz, 0, rng));
  }
  // flower beds round the ring, outside it
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.5; place('flowers', cx + Math.cos(a) * 15.2, cz + Math.sin(a) * 15.2, -a + Math.PI / 2, rng); }
  // a playground in one quarter, picnics in another
  const quarters = [[1, 1], [-1, 1], [1, -1], [-1, -1]].sort(() => rng.f() - 0.5);
  const qp = (q, k) => { for (let t = 0; t < 20; t++) { const x = q[0] * rng.r(18, R - 6), z = q[1] * rng.r(18, R - 6); if (parkPaths(x, z) > k) return [x, z]; } return null; };
  const pg = qp(quarters[0], 9);
  if (pg) playground(b, cx + pg[0], cz + pg[1], rng.pick([0, Math.PI / 2, Math.PI, -Math.PI / 2]), rng);
  for (let k = 0, n = rng.i(2, 4); k < n; k++) { const p = qp(quarters[1], 3); if (p) picnic(b, cx + p[0], cz + p[1], rng); }
  b.groves = [quarters[2], quarters[3]];
  // dog walkers on the paths, a pigeon feeder by the middle
  for (let k = 0, n = rng.i(1, 3); k < n; k++) { const qx = rng.r(-R + 8, R - 8), qz = Math.sin(qx * 0.05) * 9; const w = place(rng.pick(PEOPLE), cx + qx, cz + qz, 0, rng, { wander: 10 }); place('dog', cx + qx + 0.8, cz + qz + 0.5, 0, rng, { follow: w, ox: -0.55, oz: -0.7 }); }
  if (rng.chance(0.6)) { const a = (rng.i(0, 5) + 0.5) / 6 * TAU; pigeonFeeder(b, cx + Math.cos(a) * 8.4, cz + Math.sin(a) * 8.4, Math.atan2(Math.cos(a), Math.sin(a)), rng); }
}

// ---------- a block's small things, made when the goo first comes near ----------
function blockSmalls(b, rng) {
  if (!b.spots) return;
  for (const s of b.spots) {
    const k = s.k;
    if (k === 'table') tableSmalls(s.it, rng);
    else if (k === 'blanket') blanketSmalls(s.it, rng);
    else if (k === 'towel') towelSmalls(s.it, rng);
    else if (k === 'sandbox') sandboxSmalls(s.it, rng);
    else if (k === 'bin') binSmalls(s.it, rng);
    else if (k === 'bench') benchSmalls(s.it, rng);
    else if (k === 'lot') lotSmalls(s, rng);
    else if (k === 'toys') { for (let i = 0, n = rng.i(1, 3); i < n; i++) tiny(rng.pick(['ball', 'ball', 'skateboard']), s.x + rng.r(-2.5, 2.5), s.z + rng.r(-2.5, 2.5), rng); }
    else if (k === 'grocer') { for (let i = 0; i < 2; i++) tiny('basket', s.x + rng.r(-0.8, 0.8), s.z + rng.r(-0.4, 0.4), rng); }
    else if (k === 'pots') { for (let i = 0; i < 3; i++) tiny('plant', s.x + rng.r(-0.9, 0.9), s.z + rng.r(-0.3, 0.3), rng); }
    else if (k === 'news') { for (let i = 0, n = rng.i(1, 3); i < n; i++) tiny('book', s.x + rng.r(-0.7, 0.7), s.z + rng.r(-0.7, 0.7), rng); }
    else if (k === 'door') tiny('extinguisher', s.x, s.z, rng);
    else if (k === 'stall') { for (let i = 0, n = rng.i(1, 3); i < n; i++) tiny(rng.pick(['basket', 'ball', 'cup', 'bottle']), ...toWorld(s.x, s.z, s.yaw, rng.r(-1.4, 1.4), rng.r(1.2, 2.0)), rng); }
    else if (k === 'luggage') { if (s.it.st === ST.idle) tiny(rng.chance(0.7) ? 'suitcase' : 'trashbag', ...toWorld(s.it.x, s.it.z, s.it.yaw, rng.chance(0.5) ? 0.45 : -0.45, 0.1), rng); }
    else if (k === 'skate') { for (let i = 0, n = rng.i(3, 5); i < n; i++) tiny('skateboard', s.x + rng.r(-3, 3), s.z + rng.r(-3, 3), rng); }
    else if (k === 'icecream') { for (let i = 0, n = rng.i(2, 4); i < n; i++) tiny('cup', ...toWorld(s.x, s.z, s.yaw, rng.r(-2, 2), rng.r(1, 3.5)), rng); }
    else if (k === 'site') { for (let i = 0, n = rng.i(6, 12); i < n; i++) tiny(rng.pick(['cone', 'cone', 'barrier', 'extinguisher', 'trashbag']), s.x + rng.r(-s.W / 2 + 4, s.W / 2 - 4), s.z + rng.r(-s.D / 2 + 4, s.D / 2 - 4), rng); }
  }
}
// litter along a block's kerbs, where it would blow: a few, not a carpet
function kerbLitter(b, rng, n) {
  for (let k = 0; k < n; k++) {
    const e = rng.i(0, 3), t = rng.r(0.05, 0.95), inset = rng.r(0.3, 0.6);
    const x = e === 0 || e === 2 ? lerp(b.x0, b.x1, t) : e === 1 ? b.x1 - inset : b.x0 + inset;
    const z = e === 1 || e === 3 ? lerp(b.z0, b.z1, t) : e === 0 ? b.z0 + inset : b.z1 - inset;
    tiny(rng.pick(['can', 'cup', 'bottle', 'can', 'pigeon', 'trashbag']), x, z, rng);
  }
}

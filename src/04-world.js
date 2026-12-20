// ============================================================
// The world's things: items, their spatial grids, their draw records
// ============================================================
// An item is one thing the goo can eat. Most are one prop mesh; a building is several parts (a body, a roof, a
// crown...) that move as one. Each part has a draw record of 16 floats, the instance layout of every prop mesh:
//   [x, y, z, scale]  [quat x, y, z, w]  [sx, sy, sz, color]  [anim phase, anim kind, anim amount, material]
// color >= 0 picks the mesh's palette colors by that seed; color < 0 is an exact color, -(0xRRGGBB + 1).
// material < 0 keeps each vertex's own material.
const REC = 16;
const ST = { idle: 0, tug: 1, fly: 2, stuck: 3, gone: 4 };
const packCol = hex => -(parseInt(hex.replace('#', ''), 16) + 1);

class Grid {
  constructor(cell, x0, z0, w, h) {
    this.c = cell; this.x0 = x0; this.z0 = z0; this.nx = Math.ceil(w / cell); this.nz = Math.ceil(h / cell);
    this.cells = Array.from({ length: this.nx * this.nz }, () => []);
    // each cell's draw batch (built by the renderer, rebuilt only when the cell's things change)
    this.meta = Array.from({ length: this.nx * this.nz }, () => ({ dirty: true, items: null, list: null, x0: 0, z0: 0, x1: 0, z1: 0, y1: 0 }));
  }
  key(x, z) { return clamp(Math.floor((x - this.x0) / this.c), 0, this.nx - 1) + clamp(Math.floor((z - this.z0) / this.c), 0, this.nz - 1) * this.nx; }
  add(it) { const k = this.key(it.x, it.z), a = this.cells[k]; it.gk = k; it.gi = a.length; a.push(it); this.meta[k].dirty = true; }
  remove(it) {
    if (it.gk < 0) return;
    this.meta[it.gk].dirty = true;
    const a = this.cells[it.gk], last = a.pop();
    if (last !== it) { a[it.gi] = last; last.gi = it.gi; }
    it.gk = -1;
  }
  // the index of every cell overlapping a rectangle
  eachCell(x0, z0, x1, z1, fn) {
    const i0 = clamp(Math.floor((x0 - this.x0) / this.c), 0, this.nx - 1), i1 = clamp(Math.floor((x1 - this.x0) / this.c), 0, this.nx - 1);
    const j0 = clamp(Math.floor((z0 - this.z0) / this.c), 0, this.nz - 1), j1 = clamp(Math.floor((z1 - this.z0) / this.c), 0, this.nz - 1);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) fn(i + j * this.nx);
  }
  // every item in the cells overlapping a rectangle
  each(x0, z0, x1, z1, fn) {
    const i0 = clamp(Math.floor((x0 - this.x0) / this.c), 0, this.nx - 1), i1 = clamp(Math.floor((x1 - this.x0) / this.c), 0, this.nx - 1);
    const j0 = clamp(Math.floor((z0 - this.z0) / this.c), 0, this.nz - 1), j1 = clamp(Math.floor((z1 - this.z0) / this.c), 0, this.nz - 1);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const a = this.cells[i + j * this.nx]; for (let k = a.length - 1; k >= 0; k--) fn(a[k]); }
  }
}

// things that move, in a coarse grid of their own: they change cell as they go (it.mk, it.mi; -1 when out of it)
class MGrid {
  constructor(cell, x0, z0, w, h) { this.c = cell; this.x0 = x0; this.z0 = z0; this.nx = Math.ceil(w / cell); this.nz = Math.ceil(h / cell); this.cells = Array.from({ length: this.nx * this.nz }, () => []); }
  key(x, z) { return clamp(Math.floor((x - this.x0) / this.c), 0, this.nx - 1) + clamp(Math.floor((z - this.z0) / this.c), 0, this.nz - 1) * this.nx; }
  add(it) { const k = this.key(it.x, it.z), a = this.cells[k]; it.mk = k; it.mi = a.length; a.push(it); }
  remove(it) {
    if (it.mk < 0) return;
    const a = this.cells[it.mk], last = a.pop();
    if (last !== it) { a[it.mi] = last; last.mi = it.mi; }
    it.mk = -1;
  }
  // after it moves (or comes back into the world)
  move(it) { if (it.mk < 0) this.add(it); else if (this.key(it.x, it.z) !== it.mk) { this.remove(it); this.add(it); } }
  // the cells overlapping a rectangle, as i0, j0, i1, j1
  range(x0, z0, x1, z1, out) {
    out[0] = clamp(Math.floor((x0 - this.x0) / this.c), 0, this.nx - 1); out[2] = clamp(Math.floor((x1 - this.x0) / this.c), 0, this.nx - 1);
    out[1] = clamp(Math.floor((z0 - this.z0) / this.c), 0, this.nz - 1); out[3] = clamp(Math.floor((z1 - this.z0) / this.c), 0, this.nz - 1);
    return out;
  }
  each(x0, z0, x1, z1, fn) {
    const r = this.range(x0, z0, x1, z1, _mr);
    for (let j = r[1]; j <= r[3]; j++) for (let i = r[0]; i <= r[2]; i++) { const a = this.cells[i + j * this.nx]; for (let k = a.length - 1; k >= 0; k--) fn(a[k]); }
  }
}
const _mr = [0, 0, 0, 0];

const WORLD = { items: [], grids: [], movers: [], mgrid: null, nextId: 1, maxHalf: [1.5, 6, 80], simT: 0 };
function worldReset(x0, z0, w, h) {
  WORLD.items = []; WORLD.movers = []; WORLD.nextId = 1;
  WORLD.grids = [new Grid(10, x0, z0, w, h), new Grid(36, x0, z0, w, h), new Grid(140, x0, z0, w, h)];
  WORLD.mgrid = new MGrid(32, x0, z0, w, h); WORLD.simT = 0; WORLD.maxHalf = [1.5, 6, 80];
}
// a new item from a prop def: position on the ground, facing yaw, at a uniform scale
function mkItem(def, x, z, yaw = 0, sc = 1, opts = {}) {
  const it = {
    id: WORLD.nextId++, def, x, y: opts.y || 0, z, yaw, sc, parts: opts.parts || null,
    s: (opts.s || def.s) * (opts.parts ? 1 : sc), e: (opts.e || def.e) * (opts.parts ? 1 : sc),
    st: ST.idle, gk: -1, gi: -1, mk: -1, mi: -1, mv: null, seed: opts.seed !== undefined ? opts.seed : Math.floor(Math.random() * 1e6),
    col: opts.col !== undefined ? opts.col : null, mat: opts.mat !== undefined ? opts.mat : -1,
    q: Q.yaw([0, 0, 0, 1], yaw), anim: [Math.random() * TAU, (def.anim && def.anim.kind) || 0, 0, -1], rec: null,
  };
  // the collision shape (a box hx x hz x h, or a cylinder r x h), turned with the item
  const c = opts.colShape || def.col || { r: 0.3 * sc, h: sc };
  const k = opts.parts ? 1 : sc;
  if (c.r !== undefined) { it.hx = it.hz = c.r * k; it.round = true; } else {
    const sw = Math.abs(Math.sin(yaw)) > 0.7;
    it.hx = (sw ? c.hz : c.hx) * k; it.hz = (sw ? c.hx : c.hz) * k; it.round = false;
  }
  it.h = c.h * k;
  it.br = Math.hypot(it.hx, it.hz, it.h / 2);
  it.cy = it.y + it.h / 2;
  WORLD.items.push(it);
  return it;
}
function bandOf(it) { return it.mv ? -1 : it.def.band; }
// (a band's biggest half-size keeps the searches round a point wide enough to find it: the jungle's mountains are
// wider than any building)
function addStatic(it) { const b = it.def.band; WORLD.grids[b].add(it); if (Math.max(it.hx, it.hz) > WORLD.maxHalf[b]) WORLD.maxHalf[b] = Math.max(it.hx, it.hz); bakeRec(it); return it; }
function addMover(it, mv) { it.mv = mv; WORLD.movers.push(it); WORLD.mgrid.add(it); return it; }

// the draw records of an idle item (parts turned with the item)
function bakeRec(it) {
  const n = it.parts ? it.parts.length : 1, r = it.rec && it.rec.length === n * REC ? it.rec : new Float32Array(n * REC);
  writeRecs(r, 0, it, it.x, it.y, it.z, it.q, it.sc);
  it.rec = r;
}
const _q = [0, 0, 0, 1], _v = [0, 0, 0], _pq = [0, 0, 0, 1];
// write an item's records at offset o (in floats) for a pose: position, rotation, scale
function writeRecs(out, o, it, x, y, z, q, sc) {
  if (!it.parts) {
    out[o] = x; out[o + 1] = y; out[o + 2] = z; out[o + 3] = sc;
    out[o + 4] = q[0]; out[o + 5] = q[1]; out[o + 6] = q[2]; out[o + 7] = q[3];
    out[o + 8] = 1; out[o + 9] = 1; out[o + 10] = 1; out[o + 11] = it.col !== null ? it.col : it.seed;
    out[o + 12] = it.anim[0]; out[o + 13] = it.anim[1]; out[o + 14] = it.anim[2]; out[o + 15] = it.mat;
    return 1;
  }
  for (let i = 0; i < it.parts.length; i++) {
    const p = it.parts[i], k = o + i * REC;
    V3.set(_v, p.x * sc, p.y * sc, p.z * sc); Q.rot(_v, q, _v);
    out[k] = x + _v[0]; out[k + 1] = y + _v[1]; out[k + 2] = z + _v[2]; out[k + 3] = sc;
    if (p.yaw) { Q.yaw(_pq, p.yaw); Q.mul(_q, q, _pq); } else Q.copy(_q, q);
    out[k + 4] = _q[0]; out[k + 5] = _q[1]; out[k + 6] = _q[2]; out[k + 7] = _q[3];
    out[k + 8] = p.sx; out[k + 9] = p.sy; out[k + 10] = p.sz; out[k + 11] = p.col;
    out[k + 12] = 0; out[k + 13] = 0; out[k + 14] = 0; out[k + 15] = p.mat !== undefined ? p.mat : -1;
  }
  return it.parts.length;
}
// a building part: a primitive mesh at an offset, sized sx x sy x sz, with an exact color and a material
function part(prim, x, y, z, sx, sy, sz, col, mat = -1, yaw = 0) { return { d: PROPS[prim], x, y, z, sx, sy, sz, col: packCol(col), mat, yaw }; }

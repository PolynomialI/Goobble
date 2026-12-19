// ============================================================
// Low-poly mesh builder: flat-shaded triangles with vertex colors
// ============================================================
// A vertex is 12 floats: position, normal, color (r, g, b, slot) and extra (part, material).
// slot: 0 the color as given; 1-6 the color times one of the shader's palettes, picked per instance
//   (1 paint, 2 cloth, 3 skin, 4 hair, 5 facade, 6 roof)
// part: which animated part the vertex belongs to (0 none; the pivots are set per prop type)
// material: 0 plain, 1 facade with windows, 2 glass curtain wall, 3 lattice (holes), 4 lit (no shading),
//   5 leaves (sway), 6 shiny paint
const MAT = { plain: 0, facade: 1, glass: 2, lattice: 3, lit: 4, leaves: 5, shiny: 6 };
class MB {
  constructor() { this.v = []; this.m = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]; this.stack = []; this.c = [1, 1, 1]; this.slot = 0; this.part = 0; this.mat = 0; }
  push() { this.stack.push(this.m.slice()); return this; }
  pop() { this.m = this.stack.pop(); return this; }
  // m is a 3x4 affine matrix, columns x, y, z, then translation
  _mulM(n) {
    const a = this.m, o = new Array(12);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 3; r++) o[c * 3 + r] = a[r] * n[c * 3] + a[3 + r] * n[c * 3 + 1] + a[6 + r] * n[c * 3 + 2] + (c === 3 ? a[9 + r] : 0);
    this.m = o; return this;
  }
  translate(x, y, z) { return this._mulM([1, 0, 0, 0, 1, 0, 0, 0, 1, x, y, z]); }
  scale(x, y, z) { return this._mulM([x, 0, 0, 0, y, 0, 0, 0, z, 0, 0, 0]); }
  rotY(a) { const c = Math.cos(a), s = Math.sin(a); return this._mulM([c, 0, -s, 0, 1, 0, s, 0, c, 0, 0, 0]); }
  rotX(a) { const c = Math.cos(a), s = Math.sin(a); return this._mulM([1, 0, 0, 0, c, s, 0, -s, c, 0, 0, 0]); }
  rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return this._mulM([c, s, 0, -s, c, 0, 0, 0, 1, 0, 0, 0]); }
  color(c, slot = 0) { this.c = typeof c === 'string' ? hexToRgb(c) : c; this.slot = slot; return this; }
  P(p) { const m = this.m; return [m[0] * p[0] + m[3] * p[1] + m[6] * p[2] + m[9], m[1] * p[0] + m[4] * p[1] + m[7] * p[2] + m[10], m[2] * p[0] + m[5] * p[1] + m[8] * p[2] + m[11]]; }
  tri(a, b, c) {
    a = this.P(a); b = this.P(b); c = this.P(c);
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz);
    if (l < 1e-12) return this;
    nx /= l; ny /= l; nz /= l;
    for (const p of [a, b, c]) this.v.push(p[0], p[1], p[2], nx, ny, nz, this.c[0], this.c[1], this.c[2], this.slot, this.part, this.mat);
    return this;
  }
  quad(a, b, c, d) { return this.tri(a, b, c).tri(a, c, d); }
  // an axis-aligned box from its center and full size
  box(cx, cy, cz, sx, sy, sz) {
    const x0 = cx - sx / 2, x1 = cx + sx / 2, y0 = cy - sy / 2, y1 = cy + sy / 2, z0 = cz - sz / 2, z1 = cz + sz / 2;
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]); // top
    this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]); // bottom
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); // front (+z)
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]); // back
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]); // right
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]); // left
    return this;
  }
  // a box standing on y0 (so props are built from the ground up)
  boxB(cx, y0, cz, sx, sy, sz) { return this.box(cx, y0 + sy / 2, cz, sx, sy, sz); }
  // a tapered box (frustum): bottom sx0 x sz0 at y0, top sx1 x sz1 at y0 + h
  taper(cx, y0, cz, sx0, sz0, sx1, sz1, h, top = true, bottom = false) {
    const y1 = y0 + h, a = [[-sx0 / 2, -sz0 / 2], [sx0 / 2, -sz0 / 2], [sx0 / 2, sz0 / 2], [-sx0 / 2, sz0 / 2]], b = [[-sx1 / 2, -sz1 / 2], [sx1 / 2, -sz1 / 2], [sx1 / 2, sz1 / 2], [-sx1 / 2, sz1 / 2]];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      this.quad([cx + a[j][0], y0, cz + a[j][1]], [cx + a[i][0], y0, cz + a[i][1]], [cx + b[i][0], y1, cz + b[i][1]], [cx + b[j][0], y1, cz + b[j][1]]);
    }
    if (top && sx1 > 0) this.quad([cx + b[0][0], y1, cz + b[0][1]], [cx + b[3][0], y1, cz + b[3][1]], [cx + b[2][0], y1, cz + b[2][1]], [cx + b[1][0], y1, cz + b[1][1]]);
    if (bottom) this.quad([cx + a[0][0], y0, cz + a[0][1]], [cx + a[1][0], y0, cz + a[1][1]], [cx + a[2][0], y0, cz + a[2][1]], [cx + a[3][0], y0, cz + a[3][1]]);
    return this;
  }
  // a cylinder or cone along y from y0, radius r0 at the bottom and r1 at the top
  cyl(cx, y0, cz, r0, r1, h, n = 8, caps = true, rot = 0) {
    const y1 = y0 + h;
    for (let i = 0; i < n; i++) {
      const a0 = rot + i / n * TAU, a1 = rot + (i + 1) / n * TAU, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      if (r1 > 0) this.quad([cx + c0 * r0, y0, cz + s0 * r0], [cx + c0 * r1, y1, cz + s0 * r1], [cx + c1 * r1, y1, cz + s1 * r1], [cx + c1 * r0, y0, cz + s1 * r0]);
      else this.tri([cx + c0 * r0, y0, cz + s0 * r0], [cx, y1, cz], [cx + c1 * r0, y0, cz + s1 * r0]);
      if (caps && r1 > 0) this.tri([cx, y1, cz], [cx + c1 * r1, y1, cz + s1 * r1], [cx + c0 * r1, y1, cz + s0 * r1]);
      if (caps === 'both') this.tri([cx, y0, cz], [cx + c0 * r0, y0, cz + s0 * r0], [cx + c1 * r0, y0, cz + s1 * r0]);
    }
    return this;
  }
  // a cylinder lying along x (wheels, logs): center, radius, length
  cylX(cx, cy, cz, r, len, n = 8) {
    this.push().translate(cx, cy, cz).rotZ(Math.PI / 2).translate(0, -len / 2, 0);
    this.cyl(0, 0, 0, r, r, len, n, 'both');
    return this.pop();
  }
  cylZ(cx, cy, cz, r, len, n = 8) {
    this.push().translate(cx, cy, cz).rotX(Math.PI / 2).translate(0, -len / 2, 0);
    this.cyl(0, 0, 0, r, r, len, n, 'both');
    return this.pop();
  }
  // a low-poly ball (an icosphere: detail 0 is 20 faces, 1 is 80)
  ball(cx, cy, cz, r, detail = 1, sy = 1) {
    const { pos, idx } = icosphere(detail);
    for (let i = 0; i < idx.length; i += 3) {
      const p = k => [cx + pos[idx[i + k] * 3] * r, cy + pos[idx[i + k] * 3 + 1] * r * sy, cz + pos[idx[i + k] * 3 + 2] * r];
      this.tri(p(0), p(1), p(2));
    }
    return this;
  }
  // a gable roof (a triangular prism) over a w x d footprint at y0, ridge along x
  gable(cx, y0, cz, w, d, h) {
    const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2, y1 = y0 + h;
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, cz], [x0, y1, cz]);
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, cz], [x1, y1, cz]);
    this.tri([x1, y0, z1], [x1, y0, z0], [x1, y1, cz]);
    this.tri([x0, y0, z0], [x0, y0, z1], [x0, y1, cz]);
    return this;
  }
  build() { return new Float32Array(this.v); }
}
// icosphere positions (unit) and indices, cached per detail
const ICO = {};
function icosphere(detail) {
  if (ICO[detail]) return ICO[detail];
  const t = (1 + Math.sqrt(5)) / 2;
  let pos = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(p => { const l = Math.hypot(...p); return p.map(v => v / l); });
  let faces = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let d = 0; d < detail; d++) {
    const cache = new Map(), nf = [];
    const mid = (a, b) => {
      const k = a < b ? a * 100000 + b : b * 100000 + a;
      if (cache.has(k)) return cache.get(k);
      const p = [(pos[a][0] + pos[b][0]) / 2, (pos[a][1] + pos[b][1]) / 2, (pos[a][2] + pos[b][2]) / 2], l = Math.hypot(...p);
      pos.push(p.map(v => v / l)); cache.set(k, pos.length - 1); return pos.length - 1;
    };
    for (const [a, b, c] of faces) { const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); nf.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); }
    faces = nf;
  }
  // (faces wound so their normals point out)
  const out = { pos: new Float32Array(pos.flat()), idx: new Uint32Array(faces.flat()), n: pos.length };
  ICO[detail] = out;
  return out;
}

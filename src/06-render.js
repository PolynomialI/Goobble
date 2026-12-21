// ============================================================
// The renderer: shadows, the city, the props, the goo, particles
// ============================================================
// Each frame: a shadow map round the view; the sky, the ground and every visible prop into a multisampled target;
// a copy of that (color and depth) for the goo to look through; the goo; see-through particles; a last pass to the
// screen. Props are drawn instanced, one draw per mesh, from the records collected for this frame.
const R = {
  canvas: null, w: 1, h: 1, cssW: 1, cssH: 1, scale: 1, msaa: true, shadowSize: 2048,
  progs: {}, meshes: [], scene: null, copy: null, shadow: null, groundVao: null, gooVao: null, gooBuf: null, partVao: null,
  vp: M4.create(), view: M4.create(), proj: M4.create(), ivp: M4.create(), shadowM: M4.create(), planes: null,
  cam: [0, 10, 10], target: [0, 0, 0], fov: 0.8, near: 0.1, far: 1000, camFwd: [0, 0, -1], focal: 1,
  sun: V3.norm([0, 0, 0], [0.42, 0.8, 0.43]), sunCol: [1.15, 1.05, 0.92], skyCol: [0.52, 0.66, 0.86], gndCol: [0.42, 0.42, 0.38],
  fogCol: [0.74, 0.86, 0.98], fogK: 0.001, time: 0, typesTex: null, ballScr: [0, 0, 0, 0], seeThru: true,
  stats: { draws: 0, inst: 0, cells: 0, drawn: 0, split: 0, built: 0, buildEnd: 0 },
  ahead: { grids: null, g: 0, k: 0 },
};
const PALETTES = [
  ['#ff4d5a', '#ffc21f', '#2f8bff', '#3fe0a0', '#ff8f1f', '#7b55f5', '#ff4fa8', '#18d2ff'],
  ['#2b3a67', '#3d3d4a', '#5a4636', '#1f5f8b', '#6b2d5c', '#2f4f3a', '#8a8f99', '#c4b59a'],
  ['#f7d1b5', '#e8b48f', '#c98c63', '#a26a45', '#7a4a2e', '#f2c7a0', '#d9a07a', '#5e3a24'],
  ['#2a1c14', '#5a3a22', '#8c5a2b', '#d8b35a', '#1a1a1a', '#b04a2a', '#e8e0d0', '#6b4a3a'],
  ['#f2e6d0', '#e8c8a0', '#d9a88a', '#c46a4f', '#bfc7d1', '#f0f0ea', '#a3b8c9', '#e6d3a3'],
  ['#c4503c', '#6b5b53', '#3f5a7a', '#8a4a3a', '#5b6b4a', '#a8624a', '#4a4f5a', '#d07a50'],
];
// the shaders handed over in renderInit, ready to use (false if one failed)
function renderReady() {
  try { for (const k in R.progs) GLX.ready(R.progs[k]); return true; } catch (e) { console.error(e); return false; }
}
function renderInit(canvas) {
  R.canvas = canvas;
  if (!GLX.init(canvas)) return false;
  R.progs.prop = GLX.program(PROP_VS(false), PROP_FS, 'prop');
  R.progs.propShadow = GLX.program(PROP_VS(true), SHADOW_FS, 'propShadow');
  R.progs.ground = GLX.program(GROUND_VS, GROUND_FS, 'ground');
  R.progs.sky = GLX.program(SKY_VS, SKY_FS, 'sky');
  R.progs.goo = GLX.program(GOO_VS, GOO_FS, 'goo');
  R.progs.gooShadow = GLX.program(GOO_VS, GOO_SHADOW_FS, 'gooShadow');
  R.progs.part = GLX.program(PART_VS, PART_FS, 'part');
  R.progs.post = GLX.program(SKY_VS, POST_FS, 'post');
  // the prop meshes, one instanced mesh each
  for (const d of PROP_LIST) {
    const m = new MB();
    d.build(m);
    d.mesh = GLX.meshVao(m.build(), true);
    d.buf = new Float32Array(REC * 64); d.n = 0;
    // the animation pivots, 10 slots
    const piv = new Float32Array(40);
    if (d.anim && d.anim.piv) for (const k in d.anim.piv) { piv.set(d.anim.piv[k], k * 4); }
    d.piv = piv;
  }
  // the ground: one big quad over the island and the sea round it
  const G = 9000, gd = new Float32Array([-G, 0, -G, G, 0, G, G, 0, -G, -G, 0, -G, -G, 0, G, G, 0, G]);  // (wound to face up)
  R.groundVao = gl.createVertexArray(); gl.bindVertexArray(R.groundVao);
  const gb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, gb); gl.bufferData(gl.ARRAY_BUFFER, gd, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0);
  // the goo: positions and normals streamed each frame, indices fixed
  R.gooVao = gl.createVertexArray(); gl.bindVertexArray(R.gooVao);
  R.gooBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, R.gooBuf); gl.bufferData(gl.ARRAY_BUFFER, GOO.verts.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, GOO.ico.idx, gl.STATIC_DRAW);
  R.gooCount = GOO.ico.idx.length;
  // particles: a small ball, instanced (pos+scale, scale3, color+alpha)
  const pm = new MB(); pm.ball(0, 0, 0, 1, 1);
  const pd = pm.build();
  R.partVao = gl.createVertexArray(); gl.bindVertexArray(R.partVao);
  const pb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, pd, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 48, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 48, 12);
  R.partIb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, R.partIb); gl.bufferData(gl.ARRAY_BUFFER, 48 * 1024, gl.DYNAMIC_DRAW);
  for (let k = 0; k < 3; k++) { gl.enableVertexAttribArray(4 + k); gl.vertexAttribPointer(4 + k, 4, gl.FLOAT, false, 48, k * 16); gl.vertexAttribDivisor(4 + k, 1); }
  R.partCount = pd.length / 12;
  gl.bindVertexArray(null);
  R.palette = new Float32Array(PALETTES.flat().flatMap(hexToRgb));
  R.shadow = GLX.target(R.shadowSize, R.shadowSize, { color: false, depth: true, shadow: true });
  return true;
}
// the block-type texture for the ground (one texel a block)
// and the jungle's painted ground map (a pixel of it elsewhere)
function renderCity() {
  if (R.typesTex) gl.deleteTexture(R.typesTex);
  if (R.mapTex) gl.deleteTexture(R.mapTex);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  R.typesTex = GLX.tex(CITY.NX, CITY.NZ, gl.R8, gl.RED, gl.UNSIGNED_BYTE, gl.NEAREST, CITY.typeTex);
  // (the jungle's and the farm's: any map but the city's)
  const jg = CITY.map !== 'city';
  R.mapTex = jg ? GLX.tex(JUNGLE.N, JUNGLE.N, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR, JUNGLE.tex) : GLX.tex(1, 1, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.NEAREST, new Uint8Array(4));
}
function renderResize() {
  const dpr = window.devicePixelRatio || 1;
  R.cssW = window.innerWidth; R.cssH = window.innerHeight;
  const w = Math.max(1, Math.round(R.cssW * dpr * R.scale)), h = Math.max(1, Math.round(R.cssH * dpr * R.scale));
  if (w === R.w && h === R.h && R.scene) return;
  R.w = w; R.h = h; R.canvas.width = w; R.canvas.height = h;
  GLX.freeTarget(R.scene); GLX.freeTarget(R.copy);
  R.scene = GLX.target(w, h, R.msaa && GLCAPS.samples ? { samples: GLCAPS.samples } : { depth: true });
  R.copy = GLX.target(w, h, { depth: true });
}
function setCamera(eye, target, fov) {
  V3.copy(R.cam, eye); V3.copy(R.target, target); R.fov = fov;
  const dist = Math.hypot(eye[0] - target[0], eye[1] - target[1], eye[2] - target[2]);
  R.near = Math.max(0.05, dist * 0.04); R.far = Math.max(400, dist * 9 + 2500);
  M4.lookAt(R.view, eye, target, [0, 1, 0]);
  M4.perspective(R.proj, fov, R.w / R.h, R.near, R.far);
  M4.mul(R.vp, R.proj, R.view);
  M4.invert(R.ivp, R.vp);
  V3.norm(R.camFwd, V3.sub([0, 0, 0], target, eye));
  R.planes = frustumPlanes(R.vp, R.planes);
  R.focal = 0.5 * R.h / Math.tan(fov / 2);
  // fog thins out as the view grows, so the far city fades into haze at every size
  R.fogK = 1 / (dist * 7 + 260);
}

// ---------- collecting what to draw ----------
// Static things are drawn from per-cell batches. Each grid cell keeps, for every mesh, one array of the draw records
// of its things, biggest thing first, with each record's size beside it, plus a box round the cell. A frame skips a
// cell out of view and copies a cell wholly in view in one go: for each mesh, the run of records still big enough on
// screen at the box's nearest point (found by halving). A cell across the view's edge is sorted thing by thing.
// A cell is rebuilt only when something leaves or joins it; a frame builds only a couple of milliseconds' worth (a
// cell not built yet is sorted thing by thing), and spare time builds ahead, so cells are ready before they're seen.
const BATCH_MS = 2;
// a thing smaller than this on screen (its size, in pixels) is drawn with its prop's far mesh, if it has one
let LOD_PX = 20;
let _px = 1e9;
function cellBatch(grid, k) {
  const m = grid.meta[k];
  m.dirty = false;
  const a = m.items = grid.cells[k].slice().sort((p, q) => q.s - p.s);
  let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9, y1 = 0;
  const count = new Map();
  for (const it of a) {
    const e = Math.max(it.br, it.s * 0.75);
    x0 = Math.min(x0, it.x - e); x1 = Math.max(x1, it.x + e); z0 = Math.min(z0, it.z - e); z1 = Math.max(z1, it.z + e);
    y1 = Math.max(y1, it.y + Math.max(it.h, it.s));
    if (!it.parts) count.set(it.def, (count.get(it.def) || 0) + 1);
    else for (const p of it.parts) count.set(p.d, (count.get(p.d) || 0) + 1);
  }
  const bufs = new Map(); m.list = [];
  for (const [d, c] of count) { const e = { d, buf: new Float32Array(c * REC), sz: new Float32Array(c), n: 0 }; bufs.set(d, e); m.list.push(e); }
  const put = (d, rec, s) => { const e = bufs.get(d); e.buf.set(rec, e.n * REC); e.sz[e.n++] = s; };
  for (const it of a) {
    if (!it.parts) put(it.def, it.rec, it.s);
    else for (let j = 0; j < it.parts.length; j++) put(it.parts[j].d, it.rec.subarray(j * REC, j * REC + REC), it.s);
  }
  Object.assign(m, { x0, z0, x1, z1, y1 });
  return m;
}
// spare time at the end of a frame (at least a millisecond): one pass over a new city's grids, building the cells not built yet (a cell
// changed after that is near the goo, and rebuilt when it's next seen)
function buildAhead(st) {
  const B = R.ahead;
  if (B.grids !== WORLD.grids) { B.grids = WORLD.grids; B.g = 0; B.k = 0; }
  if (B.g >= B.grids.length) return;
  const end = Math.max(st.buildEnd, performance.now() + 1);
  while (B.g < B.grids.length && performance.now() < end) {
    const grid = B.grids[B.g];
    for (let n = 0; n < 64 && B.k < grid.cells.length; n++) {
      const k = B.k++;
      if (grid.meta[k].dirty && grid.cells[k].length) { cellBatch(grid, k); break; }
    }
    if (B.k >= grid.cells.length) { B.g++; B.k = 0; }
  }
}
function pushBlock(d, buf, n) {
  if ((d.n + n) * REC > d.buf.length) { const nb = new Float32Array(Math.max(d.buf.length * 2, (d.n + n) * REC)); nb.set(d.buf.subarray(0, d.n * REC)); d.buf = nb; }
  d.buf.set(buf, d.n * REC);
  d.n += n;
}
// a box against the view: 0 outside (all its corners behind one plane), 2 wholly inside, 1 across an edge
function boxInFrustum(P, x0, y0, z0, x1, y1, z1) {
  let inside = 2;
  for (let i = 0; i < 6; i++) {
    const p = P[i];
    if (p[0] * (p[0] > 0 ? x1 : x0) + p[1] * (p[1] > 0 ? y1 : y0) + p[2] * (p[2] > 0 ? z1 : z0) + p[3] < 0) return 0;
    if (p[0] * (p[0] > 0 ? x0 : x1) + p[1] * (p[1] > 0 ? y0 : y1) + p[2] * (p[2] > 0 ? z0 : z1) + p[3] < 0) inside = 1;
  }
  return inside;
}
// the visible cells of a grid within a ground rectangle: out of view (the box stretched along the sun, so things just
// off screen still cast their shadows in) is skipped whole; `vis` sorts a thing on its own
function collectCells(grid, rx0, rz0, rx1, rz1, minPx, vis, st) {
  const P = R.planes, f = R.focal, cam = R.cam, L = R.sun, sx = L[0] / L[1], sz = L[2] / L[1];
  grid.eachCell(rx0, rz0, rx1, rz1, k => {
    const a = grid.cells[k];
    if (!a.length) return;
    let m = grid.meta[k];
    st.cells++;
    if (m.dirty) {
      if (performance.now() > st.buildEnd) { st.split++; for (const it of a) if (vis(it)) pushItem(it); return; }
      m = cellBatch(grid, k); st.built++;
    }
    const nx = Math.max(m.x0 - cam[0], 0, cam[0] - m.x1), ny = Math.max(0, cam[1] - m.y1), nz = Math.max(m.z0 - cam[2], 0, cam[2] - m.z1);
    const sCut = minPx * Math.hypot(nx, ny, nz) / f;
    if (m.items[0].s < sCut) return;
    const inView = boxInFrustum(P, m.x0 - Math.max(0, sx) * m.y1, 0, m.z0 - Math.max(0, sz) * m.y1, m.x1 - Math.min(0, sx) * m.y1, m.y1, m.z1 - Math.min(0, sz) * m.y1);
    if (!inView) return;
    if (inView === 2) {
      st.drawn++;
      const lodCut = sCut * LOD_PX / minPx;
      for (const e of m.list) {
        const n = sizeRun(e, sCut);
        if (!n) continue;
        // (the ones small on screen even at the box's nearest point go to the far mesh)
        const near = e.d.lod ? sizeRun(e, lodCut) : n;
        if (near) pushBlock(e.d, near === e.n ? e.buf : e.buf.subarray(0, near * REC), near);
        if (n > near) pushBlock(e.d.lod, e.buf.subarray(near * REC, n * REC), n - near);
      }
      return;
    }
    st.split++;
    for (const it of m.items) { if (it.s < sCut) break; if (vis(it)) pushItem(it); }
  });
}
// how many of a batch's records (biggest first) are at least a size
function sizeRun(e, cut) {
  let lo = 0, hi = e.n;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (e.sz[mid] >= cut) lo = mid + 1; else hi = mid; }
  return lo;
}
function pushRecs(d, src, off, n) {
  if ((d.n + n) * REC > d.buf.length) { const nb = new Float32Array(Math.max(d.buf.length * 2, (d.n + n) * REC)); nb.set(d.buf); d.buf = nb; }
  for (let i = 0; i < n * REC; i++) d.buf[d.n * REC + i] = src[off + i];
  d.n += n;
}
// (_px: its size on screen, left by the visibility test just before)
function pushItem(it) {
  if (!it.parts) { pushRecs(it.def.lod && _px < LOD_PX ? it.def.lod : it.def, it.rec, 0, 1); return; }
  for (let i = 0; i < it.parts.length; i++) pushRecs(it.parts[i].d, it.rec, i * REC, 1);
}
const _tmp = new Float32Array(REC * 24);
// an item drawn at a pose other than its baked one (moving, flying, stuck)
function pushItemPose(it, x, y, z, q, sc, matFlag, farD) {
  const n = it.parts ? it.parts.length : 1;
  const buf = n * REC <= _tmp.length ? _tmp : new Float32Array(n * REC);
  writeRecs(buf, 0, it, x, y, z, q, sc);
  if (matFlag) for (let i = 0; i < n; i++) buf[i * REC + 15] += 11;
  if (!it.parts) pushRecs(farD || it.def, buf, 0, 1);
  else for (let i = 0; i < n; i++) pushRecs(it.parts[i].d, buf, i * REC, 1);
}
// the ground area the camera sees, at a height: the four corner rays cut with that plane
function viewRect(h, far) {
  let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
  const P = [0, 0, 0, 0];
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    M4.project(P, R.ivp, sx, sy, 1);
    const fx = P[0] / P[3], fy = P[1] / P[3], fz = P[2] / P[3];
    let dx = fx - R.cam[0], dy = fy - R.cam[1], dz = fz - R.cam[2];
    const l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l;
    let t = dy < -1e-3 ? (h - R.cam[1]) / dy : far;
    if (t < 0 || t > far) t = far;
    const x = R.cam[0] + dx * t, z = R.cam[2] + dz * t;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z);
  }
  x0 = Math.min(x0, R.cam[0]); x1 = Math.max(x1, R.cam[0]); z0 = Math.min(z0, R.cam[2]); z1 = Math.max(z1, R.cam[2]);
  return [x0, z0, x1, z1];
}
function collectScene(extra) {
  for (const d of PROP_LIST) d.n = 0;
  const P = R.planes, f = R.focal, cam = R.cam, far = R.far * 0.9, st = R.stats;
  st.cells = 0; st.drawn = 0; st.split = 0; st.built = 0; st.buildEnd = performance.now() + BATCH_MS;
  const vis = minPx => it => {
    const dist = Math.hypot(it.x - cam[0], it.cy - cam[1], it.z - cam[2]);
    _px = it.s * f / Math.max(dist, 0.01);
    return _px >= minPx && sphereInFrustum(P, it.x, it.cy, it.z, it.br);
  };
  // buildings and landmarks: the ground the camera sees, widened toward the sun for their shadows
  const L = R.sun, sx = L[0] / L[1], sz = L[2] / L[1], sl = Math.hypot(sx, sz);
  const r2 = viewRect(0, far), r2h = viewRect(460, far);
  collectCells(WORLD.grids[2], Math.min(r2[0], r2h[0]) - 80, Math.min(r2[1], r2h[1]) - 80, Math.max(r2[2], r2h[2]) + 80 + 300 * sx, Math.max(r2[3], r2h[3]) + 80 + 300 * sz, 0.5, it => {
    const dist = Math.hypot(it.x - cam[0], it.cy - cam[1], it.z - cam[2]);
    _px = it.s * f / dist;
    if (_px < 0.5) return false;
    const hh = it.h / 2;
    return sphereInFrustum(P, it.x - sx * hh * 0.5, it.cy, it.z - sz * hh * 0.5, it.br + hh * sl);
  }, st);
  const ball = GOO.r;
  if (ball < 160) { const r1 = viewRect(3, far); collectCells(WORLD.grids[1], r1[0] - 8, r1[1] - 8, r1[2] + 8, r1[3] + 8, 1.2, vis(1.2), st); }
  if (ball < 10) { const r0 = viewRect(0.5, far); collectCells(WORLD.grids[0], r0[0] - 2, r0[1] - 2, r0[2] + 2, r0[3] + 2, 1.0, vis(1.0), st); }
  // things that move: one by one (a cheap distance check first)
  const r1 = viewRect(3, far), mx0 = r1[0] - 10, mz0 = r1[1] - 10, mx1 = r1[2] + 10, mz1 = r1[3] + 10;
  WORLD.mgrid.each(mx0, mz0, mx1, mz1, it => {
    if (it.st !== ST.idle) return;
    it.cy = it.y + it.h / 2;
    const dist = Math.hypot(it.x - cam[0], it.cy - cam[1], it.z - cam[2]);
    const px = it.s * f / Math.max(dist, 0.01);
    if (px < 1.2 || !sphereInFrustum(P, it.x, it.cy, it.z, it.br)) return;
    // (one that steps every few frames: carried on along its velocity until its next step is due)
    let age = WORLD.simT - it.simT; if (!(age > 0 && age < it.simDt * 1.5)) age = 0;
    pushItemPose(it, it.x + (it.vx || 0) * age, it.y, it.z + (it.vz || 0) * age, it.q, it.sc, false, px < LOD_PX ? it.def.lod : null);
  });
  if (extra) extra();
  let inst = 0; for (const d of PROP_LIST) inst += d.n;
  st.inst = inst;
  buildAhead(st);
}

// ---------- drawing ----------
function setCommon(pr) {
  const u = pr.u;
  if (u.u_cam) gl.uniform3fv(u.u_cam, R.cam);
  if (u.u_sun) gl.uniform3fv(u.u_sun, R.sun);
  if (u.u_sunCol) gl.uniform3fv(u.u_sunCol, R.sunCol);
  if (u.u_skyCol) gl.uniform3fv(u.u_skyCol, R.skyCol);
  if (u.u_gndCol) gl.uniform3fv(u.u_gndCol, R.gndCol);
  if (u.u_fogCol) gl.uniform3fv(u.u_fogCol, R.fogCol);
  if (u.u_fogK) gl.uniform1f(u.u_fogK, R.fogK);
  if (u.u_time) gl.uniform1f(u.u_time, R.time);
  if (u.u_sig) gl.uniform1f(u.u_sig, WORLD.simT % 2800);
  if (u.u_shadowM) gl.uniformMatrix4fv(u.u_shadowM, false, R.shadowM);
  if (u.u_shadowTexel) gl.uniform2f(u.u_shadowTexel, R.shadowTexel, R.shadowBias);
  if (u.u_shadow) { gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, R.shadow.depth); gl.uniform1i(u.u_shadow, 3); }
  if (u.u_ball) gl.uniform4f(u.u_ball, GOO.x, GOO.cy, GOO.z, GOO.rv);
  if (u.u_ballScr) gl.uniform4fv(u.u_ballScr, R.ballScr);
  if (u.u_camFwd) gl.uniform3fv(u.u_camFwd, R.camFwd);
  if (u.u_vp) gl.uniformMatrix4fv(u.u_vp, false, R.vp);
}
function drawProps(pr, shadow) {
  gl.useProgram(pr.p);
  setCommon(pr);
  if (shadow) gl.uniformMatrix4fv(pr.u.u_vp, false, R.shadowVP);
  if (pr.u.u_pal) gl.uniform3fv(pr.u.u_pal, R.palette);
  if (pr.u.u_seeThru !== undefined) gl.uniform1f(pr.u.u_seeThru, R.seeThru ? 1 : 0);
  for (const d of PROP_LIST) {
    if (!d.n) continue;
    const m = d.mesh;
    gl.bindVertexArray(m.vao);
    gl.uniform4fv(pr.u.u_piv, d.piv);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, m.count, d.n);
    R.stats.draws++;
  }
  gl.bindVertexArray(null);
}
// the shadow map follows the view: centred a little ahead of the goo, sized to the view, snapped to its texels
function shadowSetup(center, ext) {
  const L = R.sun, S = R.shadowSize;
  // (a tight depth range, so the bias can be a couple of texels in world terms and small things still cast)
  const E = 700 + ext, far = E + ext + 80;
  const view = M4.lookAt(M4.create(), [center[0] + L[0] * E, center[1] + L[1] * E, center[2] + L[2] * E], center, [0, 1, 0]);
  const tex = ext * 2 / S;
  // (snap the centre to whole texels so the shadows don't crawl as the view moves)
  const c = [0, 0, 0, 0]; M4.project(c, view, center[0], center[1], center[2]);
  const ox = Math.round(c[0] / tex) * tex - c[0], oy = Math.round(c[1] / tex) * tex - c[1];
  const proj = M4.ortho(M4.create(), -ext + c[0] + ox, ext + c[0] + ox, -ext + c[1] + oy, ext + c[1] + oy, 1, far);
  R.shadowVP = M4.mul(M4.create(), proj, view);
  R.shadowM = R.shadowVP;
  R.shadowTexel = tex;
  R.shadowBias = tex * 1.5 / far;
}
function renderFrame(opts) {
  R.stats.draws = 0;
  // the ball on screen (for the see-through dither and the goo's refraction)
  const c = [0, 0, 0, 0]; M4.project(c, R.vp, GOO.x, GOO.cy, GOO.z);
  const depth = c[3];
  R.ballScr[0] = (c[0] / c[3] * 0.5 + 0.5) * R.w; R.ballScr[1] = (c[1] / c[3] * 0.5 + 0.5) * R.h;
  R.ballScr[2] = GOO.rv * 1.5 * R.focal / Math.max(depth, 0.01); R.ballScr[3] = depth - GOO.rv * 1.1;
  // 1. shadows
  gl.bindFramebuffer(gl.FRAMEBUFFER, R.shadow.fb);
  gl.viewport(0, 0, R.shadowSize, R.shadowSize);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true);
  gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
  gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
  // (the instance data goes up once, in the colour pass; upload it here first)
  uploadInstances();
  drawProps(R.progs.propShadow, true);
  if (opts.goo) { gl.useProgram(R.progs.gooShadow.p); gl.uniformMatrix4fv(R.progs.gooShadow.u.u_vp, false, R.shadowVP); gl.uniform3f(R.progs.gooShadow.u.u_center, GOO.x, GOO.cy, GOO.z); gl.bindVertexArray(R.gooVao); gl.drawElements(gl.TRIANGLES, R.gooCount, gl.UNSIGNED_INT, 0); }
  gl.disable(gl.POLYGON_OFFSET_FILL);
  // 2. the scene
  gl.bindFramebuffer(gl.FRAMEBUFFER, R.scene.fb);
  gl.viewport(0, 0, R.w, R.h);
  gl.clearColor(R.fogCol[0], R.fogCol[1], R.fogCol[2], 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  let pr = R.progs.ground; gl.useProgram(pr.p); setCommon(pr);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, R.typesTex); gl.uniform1i(pr.u.u_types, 0);
  gl.uniform4f(pr.u.u_grid, CITY.X0, CITY.Z0, 0, 0); gl.uniform2f(pr.u.u_gridN, CITY.NX, CITY.NZ);
  gl.uniform3f(pr.u.u_road, CITY.P, CITY.ROAD, CITY.SIDE); gl.uniform2f(pr.u.u_isl, ISLAND.a, ISLAND.b);
  const nr = new Float32Array(32); CITY.noRoad.slice(0, 8).forEach((r, i) => nr.set([r.x0, r.z0, r.x1, r.z1], i * 4));
  gl.uniform4fv(pr.u.u_noRoad, nr); gl.uniform1i(pr.u.u_noRoadN, Math.min(8, CITY.noRoad.length));
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, R.mapTex); gl.uniform1i(pr.u.u_mapTex, 1); gl.activeTexture(gl.TEXTURE0);
  gl.uniform1i(pr.u.u_map, CITY.map === 'jungle' ? 1 : CITY.map === 'farm' ? 2 : 0); gl.uniform4f(pr.u.u_mapRect, JUNGLE.x0, JUNGLE.z0, JUNGLE.size, JUNGLE.size);
  gl.bindVertexArray(R.groundVao); gl.drawArrays(gl.TRIANGLES, 0, 6);
  drawProps(R.progs.prop, false);
  drawParticles(false);
  // the sky last, behind everything
  gl.depthFunc(gl.LEQUAL); gl.depthMask(false);
  pr = R.progs.sky; gl.useProgram(pr.p); setCommon(pr); gl.uniformMatrix4fv(pr.u.u_ivp, false, R.ivp);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.depthMask(true);
  // 3. the goo, looking through a copy of the scene
  if (opts.goo) {
    GLX.blit(R.scene, R.copy, R.w, R.h, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, R.scene.fb);
    pr = R.progs.goo; gl.useProgram(pr.p); setCommon(pr);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, R.copy.color); gl.uniform1i(pr.u.u_scene, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, R.copy.depth); gl.uniform1i(pr.u.u_depth, 1);
    gl.uniform2f(pr.u.u_res, R.w, R.h); gl.uniform2f(pr.u.u_nf, R.near, R.far);
    gl.uniform3f(pr.u.u_center, GOO.x, GOO.cy, GOO.z); gl.uniform1f(pr.u.u_rad, GOO.rv * 1.02);
    gl.uniform3fv(pr.u.u_goo, GOO.color); gl.uniformMatrix4fv(pr.u.u_view, false, R.view);
    const F = GOO.face;
    gl.uniform3fv(pr.u.u_faceDir, F.dir); gl.uniform3fv(pr.u.u_faceRight, F.right); gl.uniform3fv(pr.u.u_faceUp, F.up);
    gl.uniform4f(pr.u.u_faceState, F.blink, F.mouth, F.squint, 0);
    gl.bindVertexArray(R.gooVao); gl.drawElements(gl.TRIANGLES, R.gooCount, gl.UNSIGNED_INT, 0);
  }
  drawParticles(true);
  // 4. to the screen
  GLX.blit(R.scene, R.copy, R.w, R.h, gl.COLOR_BUFFER_BIT);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, R.w, R.h);
  gl.disable(gl.DEPTH_TEST);
  pr = R.progs.post; gl.useProgram(pr.p);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, R.copy.color); gl.uniform1i(pr.u.u_img, 0); gl.uniform1f(pr.u.u_vig, 0.55);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindVertexArray(null);
}
function uploadInstances() {
  for (const d of PROP_LIST) {
    if (!d.n) continue;
    const m = d.mesh;
    gl.bindBuffer(gl.ARRAY_BUFFER, m.ib);
    if (d.n > m.ibCap) { m.ibCap = Math.max(d.n, m.ibCap * 2); gl.bufferData(gl.ARRAY_BUFFER, m.ibCap * 64, gl.DYNAMIC_DRAW); }
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, d.buf, 0, d.n * REC);
  }
}
function uploadGoo() { gl.bindBuffer(gl.ARRAY_BUFFER, R.gooBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, GOO.verts); }

// ---------- particles ----------
// each: position, velocity, size (and its squash), color, alpha, life; opaque goo drops and see-through dust
const PARTS = { list: [], buf: new Float32Array(12 * 1024) };
function spawnPart(o) { if (PARTS.list.length > 900) return; PARTS.list.push(Object.assign({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0.1, sy: 1, col: [1, 1, 1], a: 1, t: 0, life: 1, g: 9.8, ground: true, fade: false, grow: 0 }, o)); }
function updateParts(dt) {
  const L = PARTS.list;
  for (let i = L.length - 1; i >= 0; i--) {
    const p = L[i];
    p.t += dt;
    if (p.t >= p.life) { L[i] = L[L.length - 1]; L.pop(); continue; }
    p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (p.drag) { const k = Math.exp(-p.drag * dt); p.vx *= k; p.vz *= k; p.vy *= k; }
    if (p.ground && p.y < p.s * p.sy) {
      // a drop hits the ground and becomes a splat
      if (p.splat) { p.y = 0.01; p.vx = p.vy = p.vz = 0; p.g = 0; p.sy = 0.12; p.s *= 1.7; p.ground = false; p.life = p.t + rand(1.5, 3); p.splat = false; p.shrink = true; }
      else { p.y = p.s * p.sy; p.vy = -p.vy * 0.3; p.vx *= 0.6; p.vz *= 0.6; }
    }
    if (p.grow) p.s += p.grow * dt;
  }
}
function drawParticles(transparent) {
  const L = PARTS.list, B = PARTS.buf;
  let n = 0;
  for (const p of L) {
    if (!!p.fade !== transparent) continue;
    if (n >= 1024) break;
    const u = p.t / p.life, k = n * 12;
    const sc = p.shrink ? p.s * (1 - u * u) : p.fade ? p.s : p.s * (u > 0.8 ? (1 - u) / 0.2 : 1);
    B[k] = p.x; B[k + 1] = p.y; B[k + 2] = p.z; B[k + 3] = sc;
    B[k + 4] = 1; B[k + 5] = p.sy; B[k + 6] = 1; B[k + 7] = 0;
    B[k + 8] = p.col[0]; B[k + 9] = p.col[1]; B[k + 10] = p.col[2]; B[k + 11] = p.fade ? p.a * (1 - u) : 1;
    n++;
  }
  if (!n) return;
  const pr = R.progs.part; gl.useProgram(pr.p); setCommon(pr);
  gl.bindVertexArray(R.partVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, R.partIb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, B, 0, n * 12);
  if (transparent) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); }
  gl.drawArraysInstanced(gl.TRIANGLES, 0, R.partCount, n);
  if (transparent) { gl.disable(gl.BLEND); gl.depthMask(true); }
  gl.bindVertexArray(null);
}

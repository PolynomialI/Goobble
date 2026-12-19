// ============================================================
// Landmarks: one-off towers, original designs in the spirit of famous ones
// ============================================================
// Each is built at full size in metres (so the lattice and window patterns land right) and stands on y = 0.
const LM_STEEL = '#b0764a';
// a frustum whose top square (centre x1, z1, side w1) is shifted from its bottom one (x0, z0, w0): a leaning leg
function skewTaper(m, x0, z0, w0, y0, x1, z1, w1, y1) {
  const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4, a = c[i], b = c[j];
    m.quad([x0 + b[0] * w0 / 2, y0, z0 + b[1] * w0 / 2], [x0 + a[0] * w0 / 2, y0, z0 + a[1] * w0 / 2], [x1 + a[0] * w1 / 2, y1, z1 + a[1] * w1 / 2], [x1 + b[0] * w1 / 2, y1, z1 + b[1] * w1 / 2]);
  }
}

// the lattice tower: four curved iron legs that meet in a tapering shaft, two decks, a beacon on top (300 m)
prop('lm_lattice', { s: 210, e: 120, band: 2, landmark: true, col: { hx: 42, hz: 42, h: 300 }, snd: 'crumble', build(m) {
  m.mat = MAT.lattice; m.color(LM_STEEL);
  // the legs: from four corners 50 m out, curving in to the first deck at 58 m
  const legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]], seg = 6;
  for (const [sx, sz] of legs) {
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg, t1 = (i + 1) / seg, f = t => 50 - 33 * Math.pow(t, 0.75);
      skewTaper(m, sx * f(t0), sz * f(t0), 15 - t0 * 6, t0 * 58, sx * f(t1), sz * f(t1), 15 - t1 * 6, t1 * 58);
    }
  }
  // the arches between the legs (solid, steel coloured)
  m.mat = 0; m.color('#9a6440');
  for (let k = 0; k < 4; k++) {
    m.push().rotY(k * Math.PI / 2);
    for (let i = 0; i < 10; i++) { const a0 = i / 10 * Math.PI, a1 = (i + 1) / 10 * Math.PI, x0 = Math.cos(a0) * 22, x1 = Math.cos(a1) * 22, y0 = 36 + Math.sin(a0) * 14, y1 = 36 + Math.sin(a1) * 14; m.quad([x0, y0, 30], [x1, y1, 30], [x1, y1 + 3, 30], [x0, y0 + 3, 30]); m.quad([x1, y1, 30], [x0, y0, 30], [x0, y0 + 3, 30], [x1, y1 + 3, 30]); }
    m.pop();
  }
  // first deck, the middle shaft, second deck, the upper shaft
  m.color('#8a5a3a').boxB(0, 56, 0, 52, 5, 52);
  m.mat = MAT.lattice; m.color(LM_STEEL).taper(0, 61, 0, 38, 38, 20, 20, 55, false, false);
  m.mat = 0; m.color('#8a5a3a').boxB(0, 114, 0, 26, 4, 26);
  m.mat = MAT.lattice; m.color(LM_STEEL).taper(0, 118, 0, 18, 18, 5, 5, 150, false, false);
  m.mat = 0; m.color('#8a5a3a').boxB(0, 266, 0, 9, 6, 9);
  m.color('#d8d2c4').boxB(0, 272, 0, 6, 8, 6);
  m.color('#9a6440').cyl(0, 280, 0, 0.8, 0.3, 20, 6, true);
  m.mat = MAT.lit; m.color('#ffe27a').ball(0, 300, 0, 1.6, 0); m.mat = 0;
} });

// the needle: a tall stepped tower of three wings round a core, each step a little narrower, then a long spire (450 m)
prop('lm_needle', { s: 300, e: 170, band: 2, landmark: true, col: { hx: 30, hz: 30, h: 450 }, snd: 'crumble', build(m) {
  m.mat = MAT.glass; m.color('#c4d8e8');
  const tiers = 9;
  let y = 0;
  for (let i = 0; i < tiers; i++) {
    const h = 44 - i * 2.2, k = 1 - i / tiers;
    // the core
    m.cyl(0, y, 0, 12 * (0.55 + 0.45 * k), 11.5 * (0.55 + 0.45 * k), h, 12, true);
    // three wings at 120 degrees, each stepping back a different amount (the spiral of setbacks)
    for (let wgi = 0; wgi < 3; wgi++) {
      const reach = (34 - i * 3.4) * (1 - ((i + wgi) % 3) * 0.12);
      if (reach < 6) continue;
      m.push().rotY(wgi * TAU / 3 + Math.PI / 2).boxB(reach / 2, y, 0, reach, h * (1 - (wgi === (i % 3) ? 0.25 : 0)), 14 * (0.6 + 0.4 * k)).pop();
    }
    y += h;
  }
  m.mat = 0; m.color('#dfe6ee').cyl(0, y, 0, 5, 3.5, 30, 10, true);
  m.color('#e8eef4').cyl(0, y + 30, 0, 3.5, 0.4, 450 - y - 30, 8, true);
  m.mat = MAT.lit; m.color('#ff5a5a').ball(0, 450, 0, 1.2, 0); m.mat = 0;
} });

// the twisted tower: glass floors each turned a little more than the one below (262 m)
prop('lm_twist', { s: 200, e: 125, band: 2, landmark: true, col: { hx: 22, hz: 22, h: 262 }, snd: 'crumble', build(m) {
  const n = 42, fh = 6;
  for (let i = 0; i < n; i++) {
    const w = 38 - Math.pow(i / n, 2) * 10;
    m.push().rotY(i * 0.045);
    m.mat = MAT.glass; m.color('#7fd0c8').boxB(0, i * fh, 0, w, fh - 0.6, w);
    m.mat = 0; m.color('#e8eef0').boxB(0, i * fh + fh - 0.6, 0, w + 1, 0.6, w + 1);
    m.pop();
  }
  m.push().rotY(n * 0.045);
  m.color('#e8eef0').taper(0, n * fh, 0, 28, 28, 8, 8, 8, true);
  m.color('#c8d0d8').cyl(0, n * fh + 8, 0, 1.2, 0.3, 12, 6, true);
  m.pop();
} });

// the saucer: a slim three-legged shaft carrying a disc of restaurants with a halo of lights (220 m)
prop('lm_saucer', { s: 165, e: 95, band: 2, landmark: true, col: { hx: 26, hz: 26, h: 220 }, snd: 'crumble', build(m) {
  m.color('#f2f2ee');
  for (let k = 0; k < 3; k++) {
    const a = k * TAU / 3;
    m.push().rotY(a);
    m.push().translate(16, 0, 0).rotZ(0.075).cyl(0, 0, 0, 2.6, 2.0, 170, 8, true).pop();
    m.pop();
  }
  m.color('#e0e4e8').cyl(0, 0, 0, 4, 3, 175, 10, true);
  m.color('#f2f2ee').boxB(0, 60, 0, 34, 2, 6).boxB(0, 60, 0, 6, 2, 34);
  // the saucer
  m.color('#ffffff').cyl(0, 165, 0, 8, 30, 8, 20, false);
  m.mat = MAT.glass; m.color('#ffb84a').cyl(0, 173, 0, 30, 30, 7, 20, false); m.mat = 0;
  m.color('#ffffff').cyl(0, 180, 0, 30, 20, 6, 20, true);
  m.mat = MAT.lit; m.color('#ffe27a').cyl(0, 179.6, 0, 30.4, 30.4, 0.8, 20, false); m.mat = 0;
  m.color('#e0e4e8').cyl(0, 186, 0, 6, 4, 10, 10, true).cyl(0, 196, 0, 1.5, 0.3, 24, 6, true);
} });

// the crown: a stepped tower in cream and silver with a crown of stacked arches and a needle (282 m)
prop('lm_crown', { s: 215, e: 128, band: 2, landmark: true, col: { hx: 26, hz: 26, h: 282 }, snd: 'crumble', build(m) {
  m.mat = MAT.facade; m.color('#efe2c4');
  m.boxB(0, 0, 0, 52, 40, 52).boxB(0, 40, 0, 42, 120, 42).boxB(0, 160, 0, 34, 30, 34);
  m.mat = 0; m.color('#d8c8a0').boxB(0, 159, 0, 44, 2, 44).boxB(0, 39, 0, 54, 2, 54);
  m.color('#cfd6de');
  // the crown: shrinking rings of arch-topped faces
  for (let i = 0; i < 5; i++) {
    const w = 32 - i * 6, y0 = 190 + i * 10;
    for (let k = 0; k < 4; k++) {
      m.push().rotY(k * Math.PI / 2);
      for (let j = 0; j < 8; j++) {
        const a0 = j / 8 * Math.PI, a1 = (j + 1) / 8 * Math.PI, x0 = -Math.cos(a0) * w / 2, x1 = -Math.cos(a1) * w / 2, h0 = Math.sin(a0) * 7, h1 = Math.sin(a1) * 7;
        m.quad([x0, y0, w / 2], [x1, y0, w / 2], [x1, y0 + 3 + h1, w / 2], [x0, y0 + 3 + h0, w / 2]);
      }
      m.pop();
    }
    m.boxB(0, y0, 0, w - 0.5, 10, w - 0.5);
  }
  m.mat = MAT.lit; m.color('#fff0b0').boxB(0, 236, 0, 4, 4, 4); m.mat = 0;
  m.color('#e8eef4').cyl(0, 240, 0, 2, 0.2, 42, 6, true);
} });

// the clock tower: a stone tower with four lit clock faces and a pointed roof (98 m)
prop('lm_clock', { s: 78, e: 50, band: 2, landmark: true, col: { hx: 9, hz: 9, h: 98 }, snd: 'crumble', build(m) {
  m.mat = MAT.facade; m.color('#d9c49a').boxB(0, 0, 0, 16, 60, 16); m.mat = 0;
  m.color('#c4ad80').boxB(0, 0, 0, 18, 4, 18).boxB(0, 59, 0, 17, 2, 17);
  m.color('#d9c49a').boxB(0, 61, 0, 15, 14, 15);
  m.mat = MAT.lit; m.color('#fff8e0');
  for (let k = 0; k < 4; k++) { m.push().rotY(k * Math.PI / 2).translate(0, 68, 7.55).rotX(Math.PI / 2).cyl(0, 0, 0, 5, 5, 0.3, 16, true).pop(); }
  m.mat = 0; m.color('#2a2d36');
  for (let k = 0; k < 4; k++) { m.push().rotY(k * Math.PI / 2).translate(0, 68, 7.9).boxB(0, 0, 0, 0.5, 3.6, 0.2).rotZ(1.1).boxB(0, 0, 0, 0.5, 2.6, 0.2).pop(); }
  m.color('#c4ad80').boxB(0, 75, 0, 16, 1.5, 16);
  m.color('#3f6a5a').taper(0, 76.5, 0, 14, 14, 0, 0, 20, false);
  m.color('#ffc21f').cyl(0, 95, 0, 0.4, 0.1, 4, 5, true);
} });

// the big wheel: a ferris wheel on two A-frames with coloured cabins (118 m)
prop('lm_wheel', { s: 92, e: 46, band: 2, landmark: true, col: { hx: 18, hz: 8, h: 118 }, snd: 'crumble', anim: { kind: 0 }, build(m) {
  const R = 52, cy = 62;
  m.color('#e8eef4');
  for (const z of [-6, 6]) {
    m.push().translate(0, 0, z);
    m.push().translate(-18, 0, 0).rotZ(-0.32).boxB(0, 0, 0, 2.4, 66, 2.4).pop();
    m.push().translate(18, 0, 0).rotZ(0.32).boxB(0, 0, 0, 2.4, 66, 2.4).pop();
    m.pop();
  }
  m.color('#cfd6de').cylZ(0, cy, 0, 3, 16, 10);
  const n = 24;
  for (const z of [-4.5, 4.5]) {
    for (let i = 0; i < n; i++) {
      const a0 = i / n * TAU, a1 = (i + 1) / n * TAU;
      m.color('#ffffff');
      m.push().translate(0, cy, z);
      const p0 = [Math.cos(a0) * R, Math.sin(a0) * R], p1 = [Math.cos(a1) * R, Math.sin(a1) * R];
      m.quad([p0[0], p0[1], -0.8], [p1[0], p1[1], -0.8], [p1[0], p1[1], 0.8], [p0[0], p0[1], 0.8]);
      m.quad([p0[0] * 0.97, p0[1] * 0.97, 0.8], [p1[0] * 0.97, p1[1] * 0.97, 0.8], [p1[0] * 0.97, p1[1] * 0.97, -0.8], [p0[0] * 0.97, p0[1] * 0.97, -0.8]);
      m.quad([p0[0], p0[1], 0.8], [p1[0], p1[1], 0.8], [p1[0] * 0.97, p1[1] * 0.97, 0.8], [p0[0] * 0.97, p0[1] * 0.97, 0.8]);
      m.quad([p1[0], p1[1], -0.8], [p0[0], p0[1], -0.8], [p0[0] * 0.97, p0[1] * 0.97, -0.8], [p1[0] * 0.97, p1[1] * 0.97, -0.8]);
      if (i % 2 === 0) { m.color('#dfe6ee').push().rotZ(a0 - Math.PI / 2).boxB(0, 0, 0, 0.8, R, 0.8).pop(); }
      m.pop();
    }
  }
  const cols = ['#ff4d5a', '#ffc21f', '#2f8bff', '#3fe0a0', '#ff8f1f', '#7b55f5', '#ff4fa8', '#18d2ff'];
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * TAU, x = Math.cos(a) * R, y = cy + Math.sin(a) * R;
    m.color(cols[i % 8]).boxB(x, y - 7, 0, 5, 5, 6).color('#ffffff').boxB(x, y - 2.2, 0, 5.4, 0.6, 6.4);
    m.mat = MAT.glass; m.color('#cfeaff').boxB(x, y - 5.6, 0, 5.1, 2.2, 6.1); m.mat = 0;
    m.color('#cfd6de').boxB(x, y - 2, 0, 0.5, 2, 0.5);
  }
} });

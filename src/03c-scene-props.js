// ============================================================
// Props for the city's scenes: café terraces, picnics, markets, playgrounds, gardens, service yards, building
// sites, the beach. Same rules as 03-props.js: built at the origin standing on y = 0, the front facing +z;
// color slot 1 takes a bright colour from the palette by the item's seed (5 a light wall colour, 6 an earthy one).
// ============================================================

// ---------- café, picnic, market: small things (band 0) ----------
prop('chair', { s: 0.95, e: 0.6, band: 0, col: { hx: 0.22, hz: 0.22, h: 0.85 }, snd: 'clank', build(m) {
  m.color('#3a3f4c');
  for (const [x, z] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) m.boxB(x, 0, z, 0.035, 0.45, 0.035);
  m.boxB(-0.18, 0.45, -0.19, 0.035, 0.42, 0.035).boxB(0.18, 0.45, -0.19, 0.035, 0.42, 0.035);
  m.color(WHITE, 1).boxB(0, 0.45, 0, 0.44, 0.05, 0.42).boxB(0, 0.62, -0.2, 0.42, 0.2, 0.04);
} });
prop('table', { s: 1.0, e: 0.7, band: 0, col: { r: 0.4, h: 0.75 }, snd: 'clank', build(m) {
  m.color('#3a3f4c').cyl(0, 0, 0, 0.24, 0.2, 0.04, 8, true).cyl(0, 0.04, 0, 0.035, 0.035, 0.66, 6, false);
  m.color('#f4f1ea').cyl(0, 0.7, 0, 0.4, 0.4, 0.04, 12, true);
  m.color('#d8d2c4').cyl(0, 0.68, 0, 0.4, 0.4, 0.02, 12, false);
} });
prop('blanket', { s: 1.1, e: 0.5, band: 0, col: { hx: 0.9, hz: 0.7, h: 0.04 }, snd: 'flap', build(m) {
  // a checked picnic blanket, a little rumpled at one corner
  for (let i = 0; i < 6; i++) for (let k = 0; k < 5; k++) {
    m.color((i + k) % 2 ? '#fbf6ec' : WHITE, (i + k) % 2 ? 0 : 1).boxB(-0.75 + i * 0.3, (i === 5 && k === 0) ? 0.02 : 0, -0.56 + k * 0.28, 0.3, 0.025, 0.28);
  }
} });
prop('basket', { s: 0.45, e: 0.3, band: 0, col: { hx: 0.2, hz: 0.14, h: 0.32 }, snd: 'crunch', build(m) {
  m.color('#c99a5a').boxB(0, 0, 0, 0.4, 0.2, 0.28);
  m.color('#a87a3e').boxB(0, 0.2, 0, 0.42, 0.03, 0.3);
  m.color('#ff4d5a').boxB(0, 0.21, 0, 0.36, 0.02, 0.24);
  m.color('#a87a3e').boxB(-0.17, 0.2, 0, 0.025, 0.12, 0.025).boxB(0.17, 0.2, 0, 0.025, 0.12, 0.025).boxB(0, 0.31, 0, 0.36, 0.025, 0.025);
} });
prop('bucket', { s: 0.3, e: 0.2, band: 0, col: { r: 0.1, h: 0.2 }, snd: 'tink', build(m) {
  m.color(WHITE, 1).cyl(0, 0, 0, 0.08, 0.1, 0.17, 8, false).color('#f4f1ea').cyl(0, 0, 0, 0.078, 0.078, 0.01, 8, true);
  m.color('#3a3f4c').push().translate(0, 0.17, 0).rotZ(0.3).boxB(0, 0, 0, 0.18, 0.012, 0.012).pop();
} });
prop('aboard', { s: 1.0, e: 0.55, band: 0, col: { hx: 0.3, hz: 0.3, h: 0.95 }, snd: 'clank', build(m) {
  // a café's chalk board, standing open on the pavement
  for (const s of [1, -1]) {
    m.push().translate(0, 0, s * 0.02).rotX(s * 0.2);
    m.color(WHITE, 1).boxB(0, 0, s * 0.02, 0.56, 0.92, 0.04);
    m.color('#2a2f2c').boxB(0, 0.1, s * 0.045, 0.46, 0.66, 0.01);
    m.color('#f4f1ea').boxB(0, 0.56, s * 0.05, 0.3, 0.04, 0.005).boxB(0.02, 0.44, s * 0.05, 0.34, 0.03, 0.005).boxB(-0.04, 0.34, s * 0.05, 0.26, 0.03, 0.005);
    m.pop();
  }
} });
prop('pallet', { s: 1.2, e: 0.7, band: 0, col: { hx: 0.6, hz: 0.5, h: 0.15 }, snd: 'crunch', build(m) {
  m.color('#b88a52');
  for (const z of [-0.42, 0, 0.42]) m.boxB(0, 0, z, 1.2, 0.09, 0.12);
  m.color('#c99a5e');
  for (let i = 0; i < 6; i++) m.boxB(-0.5 + i * 0.2, 0.09, 0, 0.15, 0.03, 1.0);
} });
prop('newsbox', { s: 1.1, e: 0.7, band: 0, col: { hx: 0.25, hz: 0.22, h: 1.05 }, snd: 'clank', build(m) {
  m.color('#3a3f4c').boxB(-0.15, 0, 0, 0.04, 0.35, 0.04).boxB(0.15, 0, 0, 0.04, 0.35, 0.04);
  m.color(WHITE, 1).boxB(0, 0.35, 0, 0.48, 0.66, 0.42);
  m.color('#cfe6f4').boxB(0, 0.6, 0.212, 0.36, 0.3, 0.01);
  m.color('#f4f1ea').boxB(0, 0.62, 0.205, 0.3, 0.22, 0.01);
} });
prop('flowers', { s: 0.9, e: 0.6, band: 0, col: { hx: 0.8, hz: 0.35, h: 0.45 }, snd: 'crunch', build(m) {
  // a bed of flowers in a low timber edge
  m.color('#9a6a3e').boxB(0, 0, 0, 1.6, 0.14, 0.7);
  m.color('#6a4a2e').boxB(0, 0.02, 0, 1.5, 0.13, 0.6);
  m.mat = MAT.leaves; m.color('#3fa850');
  for (let i = 0; i < 6; i++) m.ball(-0.62 + i * 0.25, 0.22, (i % 2 ? 0.1 : -0.12), 0.14, 0, 0.8);
  m.mat = 0;
  const cols = ['#ff4d5a', '#ffc21f', '#ff6cc4', '#f4f1ea', '#9a6cff', '#ff8f1f'];
  for (let i = 0; i < 12; i++) m.color(cols[i % cols.length]).ball(-0.68 + i * 0.125, 0.34 + (i % 3) * 0.03, ((i * 37) % 5 - 2) * 0.07, 0.05, 0);
} });
prop('towel', { s: 1.0, e: 0.4, band: 0, col: { hx: 0.45, hz: 0.9, h: 0.03 }, snd: 'flap', build(m) {
  for (let i = 0; i < 6; i++) m.color(i % 2 ? '#fbf6ec' : WHITE, i % 2 ? 0 : 1).boxB(0, 0, -0.75 + i * 0.3, 0.9, 0.02, 0.3);
} });

// ---------- bigger street and park things (band 1) ----------
prop('icecream', { s: 2.3, e: 1.6, band: 1, col: { hx: 0.9, hz: 0.5, h: 2.3 }, snd: 'boop', build(m) {
  m.color('#f4f1ea').boxB(0, 0.3, 0, 1.5, 0.75, 0.8);
  m.color('#ff9ac4').boxB(0, 0.35, 0.405, 1.4, 0.5, 0.01);
  m.color('#3a3f4c').cylX(-0.5, 0.2, 0, 0.2, 0.9, 10).cylX(0.5, 0.2, 0, 0.2, 0.9, 10).boxB(0.95, 0.75, 0, 0.5, 0.04, 0.04);
  m.color('#e8e2d6').cyl(0, 1.05, 0, 0.03, 0.03, 1.05, 5, false);
  for (let i = 0; i < 8; i++) { m.color(i % 2 ? '#ffffff' : '#ff9ac4'); const a0 = i / 8 * TAU, a1 = (i + 1) / 8 * TAU; m.tri([0, 2.25, 0], [Math.cos(a1) * 1.0, 1.85, Math.sin(a1) * 1.0], [Math.cos(a0) * 1.0, 1.85, Math.sin(a0) * 1.0]); }
  m.color('#ffc21f').cyl(-0.4, 1.05, 0.1, 0.06, 0.0, 0.18, 6, false).color('#ff6cc4').ball(-0.4, 1.25, 0.1, 0.08, 0);
} });
prop('stall', { s: 3.4, e: 2.4, band: 1, col: { hx: 1.6, hz: 1.1, h: 2.7 }, snd: 'crunch', build(m) {
  // a market stall: a counter of produce in crates under a striped awning
  m.color('#c98a4b').boxB(0, 0, 0.3, 3.0, 0.85, 1.0);
  m.color('#a8733a').boxB(0, 0.85, 0.3, 3.1, 0.06, 1.1);
  const prod = ['#ff4d5a', '#ffc21f', '#3fbf6a', '#ff8f1f', '#9a6cff', '#7fd04a'];
  for (let i = 0; i < 5; i++) {
    m.color('#d8b07a').boxB(-1.2 + i * 0.6, 0.91, 0.3, 0.52, 0.16, 0.8);
    m.color(prod[i]);
    for (let k = 0; k < 6; k++) m.ball(-1.36 + i * 0.6 + (k % 3) * 0.16, 1.08, 0.08 + Math.floor(k / 3) * 0.3 + (k % 2) * 0.08, 0.085, 0);
  }
  m.color('#3a4252');
  for (const x of [-1.5, 1.5]) m.boxB(x, 0, -0.35, 0.07, 2.5, 0.07).boxB(x, 0, 0.85, 0.07, 2.25, 0.07);
  for (let i = 0; i < 7; i++) { m.color(i % 2 ? '#ffffff' : WHITE, i % 2 ? 0 : 1); m.push().translate(-1.55 + i * 0.443 + 0.221, 2.42, 0.2).rotX(0.22).boxB(0, 0, 0, 0.443, 0.06, 1.6).pop(); }
} });
prop('slide', { s: 3.2, e: 2.0, band: 1, col: { hx: 0.5, hz: 1.7, h: 2.3 }, snd: 'clank', build(m) {
  m.color('#3a4252');
  for (const x of [-0.35, 0.35]) for (const z of [-1.0, -0.3]) m.boxB(x, 0, z, 0.06, 1.55, 0.06);
  m.color('#ffc21f').boxB(0, 1.5, -0.65, 0.82, 0.08, 0.82);
  for (const x of [-0.38, 0.38]) m.boxB(x, 1.58, -0.65, 0.05, 0.6, 0.8);
  m.color('#3a4252');
  for (let i = 0; i < 5; i++) m.boxB(0, 0.28 + i * 0.28, -1.12, 0.6, 0.04, 0.06);
  m.color(WHITE, 1).push().translate(0, 1.5, -0.25).rotX(0.62).boxB(0, 0, 0.9, 0.62, 0.05, 1.9).boxB(-0.31, 0, 0.9, 0.05, 0.16, 1.9).boxB(0.31, 0, 0.9, 0.05, 0.16, 1.9).pop();
} });
prop('swing', { s: 3.4, e: 2.0, band: 1, col: { hx: 1.6, hz: 0.8, h: 2.4 }, snd: 'clank', build(m) {
  m.color('#ff4d5a');
  for (const x of [-1.5, 1.5]) { m.push().translate(x, 0, 0).rotX(0.32).boxB(0, 0, 0, 0.08, 2.4, 0.08).pop().push().translate(x, 0, 0).rotX(-0.32).boxB(0, 0, 0, 0.08, 2.4, 0.08).pop(); }
  m.boxB(0, 2.24, 0, 3.1, 0.09, 0.09);
  for (const x of [-0.65, 0.65]) {
    m.color('#8a8f99').boxB(x - 0.2, 0.5, 0, 0.02, 1.74, 0.02).boxB(x + 0.2, 0.5, 0, 0.02, 1.74, 0.02);
    m.color(WHITE, 1).boxB(x, 0.45, 0, 0.5, 0.05, 0.22);
  }
} });
prop('sandbox', { s: 2.6, e: 1.2, band: 1, col: { hx: 1.3, hz: 1.3, h: 0.3 }, snd: 'crunch', build(m) {
  m.color('#e8d29a').boxB(0, 0, 0, 2.5, 0.2, 2.5);
  m.color('#c98a4b').boxB(0, 0, 1.2, 2.6, 0.3, 0.12).boxB(0, 0, -1.2, 2.6, 0.3, 0.12).boxB(1.2, 0, 0, 0.12, 0.3, 2.4).boxB(-1.2, 0, 0, 0.12, 0.3, 2.4);
  m.color('#dcc488').ball(0.4, 0.15, -0.3, 0.35, 1, 0.4).ball(-0.5, 0.15, 0.4, 0.28, 1, 0.45);
} });
prop('seesaw', { s: 3.0, e: 1.4, band: 1, col: { hx: 0.2, hz: 1.5, h: 0.9 }, snd: 'clank', build(m) {
  m.color('#3a4252').taper(0, 0, 0, 0.3, 0.4, 0.12, 0.2, 0.42, true, false);
  m.color(WHITE, 1).push().translate(0, 0.45, 0).rotX(0.18).boxB(0, 0, 0, 0.3, 0.06, 2.9).pop();
  m.color('#3a4252').push().translate(0, 0.45, 0).rotX(0.18).boxB(0, 0.06, 1.25, 0.32, 0.25, 0.04).boxB(0, 0.06, -1.25, 0.32, 0.25, 0.04).pop();
} });
prop('fence', { s: 1.6, e: 0.7, band: 1, col: { hx: 1.5, hz: 0.06, h: 0.95 }, snd: 'crunch', build(m) {
  // three metres of white picket fence
  m.color('#f4f1ea');
  m.boxB(-1.46, 0, 0, 0.08, 0.95, 0.08).boxB(1.46, 0, 0, 0.08, 0.95, 0.08);
  m.boxB(0, 0.25, -0.04, 3.0, 0.07, 0.03).boxB(0, 0.62, -0.04, 3.0, 0.07, 0.03);
  for (let i = 0; i < 12; i++) { const x = -1.33 + i * 0.242; m.boxB(x, 0.05, 0, 0.09, 0.78, 0.025); m.push().translate(x, 0.83, 0).rotZ(Math.PI / 4).box(0, 0, 0, 0.064, 0.064, 0.025).pop(); }
} });
prop('hedge', { s: 2.0, e: 1.2, band: 1, col: { hx: 1.5, hz: 0.4, h: 1.15 }, snd: 'crunch', build(m) {
  m.mat = MAT.leaves;
  m.color('#3a9a4e').boxB(0, 0, 0, 3.0, 1.05, 0.8);
  m.color('#45ad58').box(-0.7, 1.05, 0, 1.2, 0.18, 0.7).box(0.6, 1.06, 0.05, 1.4, 0.16, 0.66);
  m.mat = 0;
} });
prop('shed', { s: 3.0, e: 2.0, band: 1, col: { hx: 1.25, hz: 1.0, h: 2.5 }, snd: 'crunch', build(m) {
  m.color(WHITE, 5).boxB(0, 0, 0, 2.4, 1.9, 1.9);
  m.color('#5a4636').gable(0, 1.9, 0, 2.6, 2.1, 0.6);
  m.color('#8a5a36').boxB(0.4, 0, 0.955, 0.8, 1.6, 0.03);
  m.color('#cfe6f4').boxB(-0.6, 0.95, 0.955, 0.5, 0.45, 0.02);
  for (let i = 0; i < 5; i++) m.color('#a89a88').boxB(0, 0.35 * i + 0.1, -0.96, 2.4, 0.015, 0.01);
} });
prop('trampoline', { s: 3.2, e: 1.6, band: 1, col: { r: 1.6, h: 0.9 }, snd: 'boop', build(m) {
  m.color('#3a4252');
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; m.boxB(Math.cos(a) * 1.45, 0, Math.sin(a) * 1.45, 0.06, 0.75, 0.06); }
  m.color(WHITE, 1).cyl(0, 0.72, 0, 1.6, 1.6, 0.08, 16, false);
  m.color('#22252e').cyl(0, 0.74, 0, 1.4, 1.4, 0.02, 16, true);
} });
prop('hoop', { s: 3.6, e: 1.6, band: 1, col: { r: 0.3, h: 3.5 }, snd: 'clank', build(m) {
  m.color('#3a4252').cyl(0, 0, 0, 0.1, 0.08, 3.05, 6, true).boxB(0, 2.9, 0.25, 0.08, 0.08, 0.5);
  m.color('#f4f1ea').boxB(0, 2.75, 0.5, 1.4, 0.9, 0.05);
  m.color('#ff4d5a').boxB(0, 2.95, 0.53, 0.5, 0.4, 0.01);
  m.color('#ff8f1f').cyl(0, 3.05, 0.78, 0.24, 0.24, 0.03, 10, false);
} });
prop('planter', { s: 1.8, e: 1.1, band: 1, col: { hx: 0.9, hz: 0.5, h: 1.1 }, snd: 'crumble', build(m) {
  m.color('#bfc2c6').boxB(0, 0, 0, 1.8, 0.55, 0.9);
  m.color('#5a4030').boxB(0, 0.5, 0, 1.66, 0.04, 0.76);
  m.mat = MAT.leaves; m.color('#3fa850').ball(-0.4, 0.72, 0, 0.36, 1, 0.8).ball(0.35, 0.74, 0.05, 0.4, 1, 0.8); m.mat = 0;
} });
prop('dumpster', { s: 2.3, e: 1.6, band: 1, col: { hx: 1.0, hz: 0.6, h: 1.35 }, snd: 'clank', build(m) {
  m.color(WHITE, 6).taper(0, 0.15, 0, 1.8, 1.0, 1.95, 1.15, 1.05, false, true);
  m.color('#2a2d36').push().translate(0, 1.2, -0.55).rotX(-0.12).boxB(0, 0, 0.55, 1.98, 0.06, 1.15).pop();
  m.color('#22252e').cylX(-0.7, 0.08, 0.35, 0.08, 0.1, 6).cylX(0.7, 0.08, 0.35, 0.08, 0.1, 6).cylX(-0.7, 0.08, -0.35, 0.08, 0.1, 6).cylX(0.7, 0.08, -0.35, 0.08, 0.1, 6);
} });
prop('foodtruck', { s: 6.0, e: 4.0, band: 1, col: { hx: 1.1, hz: 3.0, h: 2.9 }, snd: 'honk', build(m) {
  m.mat = MAT.shiny; m.color(WHITE, 1).boxB(0, 0.35, -0.4, 2.1, 2.3, 4.4); m.boxB(0, 0.35, 2.25, 2.0, 1.2, 1.3);
  m.mat = 0; m.color('#24324a').boxB(0, 1.15, 2.85, 1.8, 0.5, 0.05);
  // the serving hatch on the right side, its awning propped up, the menu
  m.color('#3a3f4c').boxB(1.06, 1.1, -0.5, 0.02, 1.0, 2.6);
  m.color('#f4f1ea').push().translate(1.06, 2.15, -0.5).rotZ(-0.9).boxB(0, 0, 0, 0.05, 0.9, 2.7).pop();
  m.color('#f4f1ea').boxB(1.25, 1.05, -0.5, 0.4, 0.05, 2.6);
  m.color('#ffc21f').boxB(1.065, 2.0, 0.9, 0.01, 0.5, 0.9);
  m.color('#22252e').cylX(-0.95, 0.35, 1.8, 0.35, 0.22, 10).cylX(0.95, 0.35, 1.8, 0.35, 0.22, 10).cylX(-0.95, 0.35, -1.7, 0.35, 0.22, 10).cylX(0.95, 0.35, -1.7, 0.35, 0.22, 10);
} });

// ---------- the building site ----------
prop('container', { s: 6.2, e: 4.2, band: 1, col: { hx: 3.05, hz: 1.22, h: 2.6 }, snd: 'clank', build(m) {
  m.color(WHITE, 6).boxB(0, 0, 0, 6.1, 2.6, 2.44);
  for (let i = 0; i < 15; i++) m.boxB(-2.8 + i * 0.4, 0.08, 0, 0.12, 2.44, 2.5);
  m.color('#3a3f4c').boxB(3.06, 0.1, 0, 0.04, 2.4, 2.3);
} });
prop('digger', { s: 6.0, e: 4.0, band: 1, col: { hx: 1.4, hz: 2.4, h: 3.0 }, snd: 'honk', build(m) {
  m.color('#2a2d36').boxB(-0.95, 0, 0, 0.55, 0.7, 3.4).boxB(0.95, 0, 0, 0.55, 0.7, 3.4);
  m.color('#3a3f4c').cyl(0, 0.7, 0, 0.6, 0.6, 0.25, 10, true);
  m.color('#ffc21f').boxB(0, 0.95, -0.4, 2.3, 0.9, 2.4).boxB(-0.45, 1.85, 0.1, 1.2, 1.25, 1.2);
  m.color('#24324a').boxB(-0.45, 2.15, 0.71, 1.1, 0.8, 0.02).boxB(0.16, 2.15, 0.1, 0.02, 0.8, 1.1);
  m.color('#ffc21f').push().translate(0.55, 1.5, 0.8).rotX(-0.75).boxB(0, 0, 0, 0.35, 2.6, 0.4).pop();
  m.push().translate(0.55, 3.35, 2.45).rotX(-2.3).boxB(0, 0, 0, 0.3, 2.0, 0.32).pop();
  m.color('#3a3f4c').push().translate(0.55, 2.05, 3.8).rotX(0.4).boxB(0, -0.5, 0, 0.9, 0.6, 0.5).pop();
} });
prop('crane', { s: 34, e: 18, band: 2, col: { hx: 1.4, hz: 1.4, h: 44 }, snd: 'clank', build(m) {
  // a tower crane: a lattice mast, the jib and its counterweight, the cab
  const H = 38, Y = '#ffc21f';
  m.color('#9a9ea6').boxB(0, 0, 0, 3.2, 0.8, 3.2);
  m.color(Y);
  for (const [x, z] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) m.boxB(x, 0.8, z, 0.18, H, 0.18);
  for (let y = 2.5; y < H; y += 2.6) { m.boxB(0, y, -0.8, 1.6, 0.1, 0.1).boxB(0, y, 0.8, 1.6, 0.1, 0.1).boxB(-0.8, y, 0, 0.1, 0.1, 1.6).boxB(0.8, y, 0, 0.1, 0.1, 1.6); }
  m.boxB(0, H + 0.8, 4, 1.2, 1.0, 30).boxB(0, H + 1.8, 0, 0.3, 4.5, 0.3);
  m.color('#9a9ea6').boxB(0, H, -10, 2.0, 1.8, 3);
  m.color(Y).boxB(0.9, H - 1.6, 0.6, 1.4, 1.6, 1.6);
  m.color('#24324a').boxB(0.9, H - 1.2, 1.41, 1.2, 0.9, 0.02);
  m.color('#3a3f4c').boxB(0, H - 7, 14, 0.05, 7.8, 0.05).boxB(0, H - 7.6, 14, 0.8, 0.6, 0.8);
} });

// ---------- the beach ----------
prop('lifeguard', { s: 4.0, e: 2.4, band: 1, col: { hx: 1.0, hz: 1.0, h: 3.6 }, snd: 'crunch', build(m) {
  m.color('#f4f1ea');
  for (const [x, z] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) m.boxB(x, 0, z, 0.12, 1.8, 0.12);
  m.color('#c98a4b').boxB(0, 1.8, 0, 2.0, 0.12, 2.0);
  m.color('#ff4d5a').boxB(0, 1.92, -0.3, 1.6, 1.2, 1.2);
  m.color('#f4f1ea').boxB(0, 2.2, 0.31, 1.0, 0.5, 0.02).boxB(0, 3.1, -0.3, 1.9, 0.12, 1.6);
  m.color('#c98a4b'); for (let i = 0; i < 6; i++) m.boxB(0, 0.25 + i * 0.28, 1.25 + i * 0.08, 0.7, 0.05, 0.14);
} });
prop('boat', { s: 5.0, e: 3.0, band: 1, col: { hx: 1.0, hz: 2.5, h: 1.8 }, snd: 'splash', build(m) {
  m.mat = MAT.shiny; m.color(WHITE, 1).taper(0, -0.3, 0, 1.0, 3.6, 1.9, 4.6, 0.9, false, true);
  m.color('#f4f1ea').taper(0, 0.6, 0.1, 1.86, 4.5, 1.9, 4.6, 0.12, true, false); m.mat = 0;
  m.color('#f4f1ea').boxB(0, 0.72, -0.5, 1.3, 0.8, 1.5);
  m.color('#24324a').boxB(0, 1.12, 0.26, 1.2, 0.32, 0.02);
  m.color('#c98a4b').boxB(0, 0.72, 1.3, 1.5, 0.04, 1.4);
} });

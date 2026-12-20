// ============================================================
// The jungle's props: everything on the jungle island the goo can eat
// ============================================================
// Built like the city's (03-props.js): low-poly, in metres, standing on y = 0 and facing +z. From fruit and frogs on
// the forest floor, through monkeys, explorers' camps and stilt huts, trees and ruined temples, to hills and the
// mountains and the volcano at the end of a round.

// ---------- tiny things ----------
prop('banana', { s: 0.24, band: 0, col: { r: 0.09, h: 0.1 }, snd: 'squish', build(m) {
  m.color('#ffd84a');
  for (let i = 0; i < 4; i++) m.push().translate(0, 0.035, -0.07).rotY(-0.45 + i * 0.3).rotX(-0.25).cylZ(0, 0, 0.09, 0.021, 0.17, 6).pop();
  m.color('#6b8a2a').boxB(0, 0.015, -0.075, 0.05, 0.04, 0.04);
} });
prop('coconut', { s: 0.22, band: 0, col: { r: 0.1, h: 0.19 }, snd: 'boop', build(m) {
  m.color('#6b4424').ball(0, 0.095, 0, 0.1, 1, 0.95);
  m.color('#3a2412').ball(-0.03, 0.17, 0.05, 0.016, 0).ball(0.03, 0.17, 0.05, 0.016, 0).ball(0, 0.18, 0.015, 0.016, 0);
} });
prop('mango', { s: 0.14, band: 0, col: { r: 0.06, h: 0.1 }, snd: 'squish', build(m) {
  m.color('#ff8a2a').ball(0, 0.05, 0, 0.06, 1, 0.85); m.color('#ffc23a').ball(0.02, 0.07, 0.03, 0.03, 0);
  m.color('#3fa04a').push().translate(0, 0.1, 0).rotZ(0.6).boxB(0, 0, 0, 0.012, 0.06, 0.03).pop();
} });
prop('mushroom', { s: 0.18, band: 0, col: { r: 0.07, h: 0.16 }, snd: 'squish', build(m) {
  m.color('#f4efe0').cyl(0, 0, 0, 0.025, 0.02, 0.09, 6, false);
  m.color('#ff4d4a').ball(0, 0.1, 0, 0.075, 1, 0.55);
  m.color('#ffffff').ball(0.03, 0.135, 0.03, 0.014, 0).ball(-0.035, 0.13, 0.01, 0.012, 0).ball(0.005, 0.14, -0.035, 0.013, 0);
} });
prop('hibiscus', { s: 0.28, band: 0, col: { r: 0.08, h: 0.26 }, snd: 'flap', build(m) {
  m.color('#3fa04a').cyl(0, 0, 0, 0.01, 0.008, 0.2, 5, false).boxB(0.04, 0.08, 0, 0.07, 0.01, 0.035);
  m.color(WHITE, 1);
  for (let i = 0; i < 5; i++) m.push().translate(0, 0.21, 0).rotY(i / 5 * TAU).rotX(-0.5).boxB(0, 0, 0.045, 0.05, 0.008, 0.07).pop();
  m.color('#ffd23a').cyl(0, 0.2, 0, 0.008, 0.006, 0.06, 5, true);
} });
prop('snail', { s: 0.14, band: 0, mover: 'scurry', col: { r: 0.05, h: 0.08 }, snd: 'squish', build(m) {
  m.color('#e8c88a').boxB(0, 0, 0.01, 0.035, 0.022, 0.12); m.ball(0, 0.03, 0.06, 0.018, 0);
  m.color('#c0703a').ball(0, 0.055, -0.01, 0.042, 1); m.color('#8a4a2a').ball(0.012, 0.06, -0.01, 0.026, 0);
  m.color('#e8c88a').cyl(-0.008, 0.04, 0.065, 0.004, 0.003, 0.04, 4, false).cyl(0.008, 0.04, 0.065, 0.004, 0.003, 0.04, 4, false);
} });
prop('frog', { s: 0.16, band: 0, mover: 'scurry', col: { r: 0.06, h: 0.08 }, snd: 'ribbit', anim: { kind: 2, piv: { 1: [0, 0.03, 0.03], 2: [0, 0.03, -0.03] } }, build(m) {
  m.color('#4ad04a').ball(0, 0.04, 0, 0.045, 1, 0.7).ball(0, 0.055, 0.03, 0.032, 1, 0.75);
  m.color('#ffffff').ball(-0.02, 0.075, 0.035, 0.013, 0).ball(0.02, 0.075, 0.035, 0.013, 0);
  m.color('#1b1f2e').ball(-0.02, 0.078, 0.045, 0.007, 0).ball(0.02, 0.078, 0.045, 0.007, 0);
  m.color('#ff8a2a').ball(0, 0.03, 0.005, 0.02, 0);
  m.color('#3ab03a'); m.part = 1; m.boxB(-0.04, 0, 0.03, 0.02, 0.02, 0.03).boxB(0.045, 0, -0.03, 0.03, 0.02, 0.04);
  m.part = 2; m.boxB(0.04, 0, 0.03, 0.02, 0.02, 0.03).boxB(-0.045, 0, -0.03, 0.03, 0.02, 0.04); m.part = 0;
} });
prop('lizard', { s: 0.35, band: 0, mover: 'scurry', col: { r: 0.06, h: 0.06 }, snd: 'squeak', anim: { kind: 2, piv: { 1: [0, 0.02, 0.05], 2: [0, 0.02, -0.05], 8: [0, 0.03, -0.08] } }, build(m) {
  const c = '#3fd0a0';
  m.color(c).boxB(0, 0.01, 0, 0.045, 0.035, 0.16).boxB(0, 0.015, 0.1, 0.035, 0.03, 0.06);
  m.color('#1b1f2e').ball(-0.017, 0.035, 0.11, 0.006, 0).ball(0.017, 0.035, 0.11, 0.006, 0);
  m.part = 8; m.color(c).push().translate(0, 0.025, -0.08).rotX(-Math.PI / 2 + 0.1).cyl(0, 0, 0, 0.015, 0.003, 0.16, 5, false).pop();
  m.color('#2fa080'); m.part = 1; m.boxB(-0.035, 0, 0.05, 0.03, 0.015, 0.015).boxB(0.035, 0, -0.05, 0.03, 0.015, 0.015);
  m.part = 2; m.boxB(0.035, 0, 0.05, 0.03, 0.015, 0.015).boxB(-0.035, 0, -0.05, 0.03, 0.015, 0.015); m.part = 0;
} });
prop('lantern', { s: 0.32, band: 0, col: { r: 0.07, h: 0.3 }, snd: 'clank', build(m) {
  m.color('#3a3f4c').cyl(0, 0, 0, 0.07, 0.07, 0.03, 8, true).cyl(0, 0.2, 0, 0.07, 0.03, 0.05, 8, true);
  m.mat = MAT.lit; m.color('#ffd870').cyl(0, 0.03, 0, 0.055, 0.055, 0.17, 8, false); m.mat = 0;
  m.color('#3a3f4c'); for (const a of [0, 1.57, 3.14, 4.71]) m.boxB(Math.cos(a) * 0.06, 0.03, Math.sin(a) * 0.06, 0.01, 0.17, 0.01);
  m.push().translate(0, 0.25, 0).rotZ(Math.PI / 2).cyl(0, -0.04, 0, 0.006, 0.006, 0.08, 4, false).pop();
} });
prop('canteen', { s: 0.25, band: 0, col: { r: 0.08, h: 0.2 }, snd: 'clank', build(m) {
  m.color('#6a7a4a').push().translate(0, 0.09, 0).scale(1, 1, 0.45).cyl(0, -0.09, 0, 0.08, 0.08, 0.17, 10, 'both').pop();
  m.color('#c9ced8').cyl(0, 0.17, 0, 0.018, 0.018, 0.03, 6, true);
  m.color('#5a3a22').boxB(-0.08, 0.02, 0, 0.012, 0.16, 0.02).boxB(0.08, 0.02, 0, 0.012, 0.16, 0.02);
} });
prop('claypot', { s: 0.42, band: 0, col: { r: 0.14, h: 0.36 }, snd: 'crunch', build(m) {
  m.color('#c8643a').cyl(0, 0, 0, 0.09, 0.16, 0.15, 9, false).cyl(0, 0.15, 0, 0.16, 0.1, 0.14, 9, false).cyl(0, 0.29, 0, 0.08, 0.1, 0.06, 9, false);
  m.color('#f0d8a0').cyl(0, 0.14, 0, 0.161, 0.161, 0.025, 9, false);
} });
prop('idol', { s: 0.3, band: 0, col: { r: 0.07, h: 0.28 }, snd: 'tink', build(m) {
  m.mat = MAT.shiny; m.color('#ffc21f');
  m.boxB(0, 0, 0, 0.1, 0.03, 0.08).taper(0, 0.03, 0, 0.08, 0.06, 0.06, 0.05, 0.12, true, false).ball(0, 0.2, 0, 0.055, 1);
  m.color('#e08e0b').boxB(0, 0.24, 0, 0.12, 0.02, 0.02); m.mat = 0;
  m.color('#ff4d5a').ball(-0.02, 0.21, 0.048, 0.01, 0).ball(0.02, 0.21, 0.048, 0.01, 0);
} });
prop('pebble', { s: 0.3, band: 0, col: { r: 0.12, h: 0.14 }, snd: 'clank', build(m) {
  m.color('#9a948a').ball(0, 0.06, 0, 0.13, 0, 0.5); m.color('#b0aa9e').ball(0.06, 0.08, 0.02, 0.05, 0, 0.6);
} });
// birds of the forest: on the ground, then up and away in a flock when the goo comes (like the city's pigeons)
function buildBird(m, body, wing, beak, big) {
  const k = big ? 1.35 : 1;
  m.color(body).ball(0, 0.14 * k, 0, 0.075 * k, 1, 0.9).ball(0, 0.21 * k, 0.05 * k, 0.045 * k, 1);
  m.color(beak); if (big) m.push().translate(0, 0.21 * k, 0.085 * k).rotX(Math.PI / 2 + 0.15).cyl(0, 0, 0, 0.03, 0.008, 0.11, 5, false).pop();
  else m.push().translate(0, 0.205, 0.09).rotX(Math.PI / 2 + 0.6).cyl(0, 0, 0, 0.016, 0, 0.035, 4, false).pop();
  m.color('#ffffff').ball(-0.024 * k, 0.225 * k, 0.07 * k, 0.012, 0).ball(0.024 * k, 0.225 * k, 0.07 * k, 0.012, 0);
  m.color('#1b1f2e').ball(-0.027 * k, 0.227 * k, 0.078 * k, 0.006, 0).ball(0.027 * k, 0.227 * k, 0.078 * k, 0.006, 0);
  m.part = 8; m.color(wing).taper(0, 0.1 * k, -0.12 * k, 0.06, 0.06, 0.04, 0.16 * k, 0.02); m.part = 0;
  m.color(wing); m.part = 5; m.taper(-0.07 * k, 0.1 * k, -0.01, 0.025, 0.13 * k, 0.012, 0.11 * k, 0.08 * k); m.part = 6; m.taper(0.07 * k, 0.1 * k, -0.01, 0.025, 0.13 * k, 0.012, 0.11 * k, 0.08 * k);
  m.part = 3; m.boxB(-0.15 * k, 0.15 * k, -0.02, 0.22 * k, 0.012, 0.12 * k); m.part = 4; m.boxB(0.15 * k, 0.15 * k, -0.02, 0.22 * k, 0.012, 0.12 * k);
  m.part = 1; m.color('#3a3f4c').boxB(-0.02, 0, 0, 0.012, 0.07 * k, 0.012); m.part = 2; m.boxB(0.02, 0, 0, 0.012, 0.07 * k, 0.012); m.part = 0;
}
const BIRD_PIV = { 1: [0, 0.06, 0], 2: [0, 0.06, 0], 8: [0, 0.12, -0.08], 3: [-0.04, 0.15, 0], 4: [0.04, 0.15, 0], 5: [-0.05, 0.12, 0], 6: [0.05, 0.12, 0] };
prop('parrot', { s: 0.34, band: 0, mover: 'scurry', bird: true, col: { r: 0.08, h: 0.26 }, snd: 'squawk', anim: { kind: 7, piv: BIRD_PIV }, build: m => buildBird(m, '#ff3a3a', '#2f6bff', '#f4e8c8', false) });
prop('parrot2', { s: 0.34, band: 0, mover: 'scurry', bird: true, col: { r: 0.08, h: 0.26 }, snd: 'squawk', anim: { kind: 7, piv: BIRD_PIV }, build: m => buildBird(m, '#3fd05a', '#ffd23a', '#f4e8c8', false) });
prop('toucan', { s: 0.48, band: 0, mover: 'scurry', bird: true, col: { r: 0.1, h: 0.34 }, snd: 'squawk', anim: { kind: 7, piv: { 1: [0, 0.08, 0], 2: [0, 0.08, 0], 8: [0, 0.16, -0.1], 3: [-0.05, 0.2, 0], 4: [0.05, 0.2, 0], 5: [-0.07, 0.16, 0], 6: [0.07, 0.16, 0] } }, build: m => buildBird(m, '#2a2d36', '#2a2d36', '#ff9a2a', true) });

// ---------- plants and the forest floor ----------
prop('fern', { s: 1.1, e: 0.8, band: 1, col: { r: 0.4, h: 0.8 }, snd: 'crunch', anim: { kind: 4 }, build(m) {
  m.mat = MAT.leaves;
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + (i % 2) * 0.2; m.color(i % 2 ? '#3fb04a' : '#2f9a44').push().rotY(a).rotX(-0.9 - (i % 3) * 0.15).taper(0, 0, 0.0, 0.05, 0.02, 0.22, 0.02, 0.85, true, false).pop(); }
  m.mat = 0;
} });
prop('jbush', { s: 1.6, e: 1.2, band: 1, col: { r: 0.65, h: 1.2 }, snd: 'crunch', build(m) {
  m.mat = MAT.leaves; m.color('#2fa050').ball(0, 0.55, 0, 0.72, 1, 0.8).ball(0.5, 0.45, 0.25, 0.45, 1); m.color('#3fc060').ball(-0.45, 0.5, -0.15, 0.5, 1).ball(0.1, 0.9, -0.2, 0.45, 1); m.mat = 0;
  m.color('#ff8a2a').ball(0.35, 0.95, 0.35, 0.08, 0).ball(-0.3, 0.9, 0.4, 0.08, 0); m.color('#ff4da0').ball(0.05, 1.12, 0.1, 0.08, 0).ball(-0.5, 0.75, -0.3, 0.07, 0);
} });
prop('bigleaf', { s: 1.9, e: 1.3, band: 1, col: { r: 0.5, h: 1.6 }, snd: 'crunch', anim: { kind: 4 }, build(m) {
  m.color('#3f8a3a');
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3, h = 0.9 + (i % 3) * 0.3; m.push().rotY(a).rotX(-0.35).cyl(0, 0, 0, 0.025, 0.018, h, 5, false).pop(); }
  m.mat = MAT.leaves;
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3, h = 0.9 + (i % 3) * 0.3; m.color(i % 2 ? '#2f9a3a' : '#3fb04a').push().rotY(a).translate(0, h * 0.94, h * 0.34).rotX(0.5).scale(1, 0.12, 1.4).ball(0, 0, 0.2, 0.3, 1).pop(); }
  m.mat = 0;
} });
prop('log', { s: 2.6, e: 1.6, band: 1, col: { hx: 1.3, hz: 0.3, h: 0.55 }, snd: 'crunch', build(m) {
  m.color('#7a5232').cylX(0, 0.28, 0, 0.28, 2.6, 9);
  m.color('#c8a070').cylX(1.301, 0.28, 0, 0.22, 0.01, 9).cylX(-1.301, 0.28, 0, 0.22, 0.01, 9);
  m.color('#5fb04a').ball(0.3, 0.52, 0.05, 0.2, 0, 0.4).ball(-0.6, 0.5, -0.05, 0.16, 0, 0.4);
  m.color('#f4efe0').ball(-0.2, 0.15, 0.27, 0.05, 0, 0.5).ball(0.8, 0.3, 0.26, 0.04, 0, 0.5);
} });
prop('rock', { s: 1.6, e: 1.0, band: 1, col: { r: 0.6, h: 0.9 }, snd: 'clank', build(m) {
  m.color('#8a847a').ball(0, 0.4, 0, 0.7, 0, 0.65).ball(0.45, 0.3, 0.2, 0.4, 0, 0.7); m.color('#5fa04a').ball(-0.15, 0.78, -0.1, 0.3, 0, 0.3);
} });
prop('boulder', { s: 4.5, e: 2.6, band: 1, col: { r: 1.7, h: 2.6 }, snd: 'clank', build(m) {
  m.color('#7a766e').ball(0, 1.2, 0, 1.9, 1, 0.68).ball(1.2, 0.8, 0.8, 1.0, 0, 0.8); m.color('#8e887e').ball(-1.0, 0.9, -0.6, 1.1, 0, 0.75);
  m.color('#4fa04a').ball(0, 2.35, 0, 0.9, 0, 0.3).ball(0.8, 1.9, 0.6, 0.5, 0, 0.35);
} });
prop('termite', { s: 2.4, e: 1.5, band: 1, col: { r: 0.6, h: 2.2 }, snd: 'crumble', build(m) {
  m.color('#b07a48').cyl(0, 0, 0, 0.75, 0.45, 1.0, 8, false).cyl(0, 1.0, 0, 0.45, 0.12, 1.2, 8, true).cyl(0.4, 0, 0.2, 0.35, 0.05, 1.5, 6, false);
  m.color('#9a6a3e').cyl(-0.35, 0, -0.2, 0.3, 0.06, 1.2, 6, false);
} });
prop('bananaplant', { s: 3.2, e: 2.0, band: 1, col: { r: 0.25, h: 3.2 }, snd: 'crunch', anim: { kind: 4 }, build(m) {
  m.color('#6a8a3a').cyl(0, 0, 0, 0.18, 0.12, 2.2, 7, true);
  m.mat = MAT.leaves;
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; m.color(i % 2 ? '#3fb04a' : '#56c050').push().translate(0, 2.2, 0).rotY(a).rotX(0.55 + (i % 2) * 0.25).boxB(0, 0, 0.05, 0.5, 0.03, 1.5).pop(); }
  m.mat = 0;
  m.color('#9ad040'); for (let i = 0; i < 4; i++) m.ball(0.2 + (i % 2) * 0.08, 1.55 - i * 0.12, 0.08 + (i >> 1) * 0.08, 0.1, 0, 1.4);
} });
function buildPalm(m, h, lean) {
  m.color('#9a7a52');
  const n = 7;
  for (let i = 0; i < n; i++) { const t = i / n, x = lean * t * t * h, y = t * h; m.cyl(x, y, 0, 0.22 - t * 0.08, 0.2 - t * 0.08, h / n + 0.02, 7, false, i * 0.5); m.color(i % 2 ? '#8a6a46' : '#9a7a52'); }
  const tx = lean * h;
  m.mat = MAT.leaves;
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2; m.color(i % 2 ? '#2fa044' : '#3fbf4a').push().translate(tx, h, 0).rotY(a).rotX(1.15 + (i % 3) * 0.15).taper(0, 0, 0, 0.1, 0.05, 0.7, 0.05, 2.6, true, false).pop(); }
  m.mat = 0;
  m.color('#6b4424').ball(tx + 0.18, h - 0.2, 0.1, 0.16, 0).ball(tx - 0.12, h - 0.22, 0.15, 0.16, 0).ball(tx, h - 0.25, -0.17, 0.16, 0);
}
prop('palm', { s: 7.0, e: 3.6, band: 1, col: { r: 0.3, h: 8 }, snd: 'crunch', anim: { kind: 4 }, build: m => buildPalm(m, 7.5, 0.12) });
prop('palm2', { s: 6.0, e: 3.2, band: 1, col: { r: 0.3, h: 6.5 }, snd: 'crunch', anim: { kind: 4 }, build: m => buildPalm(m, 6.2, -0.2) });
prop('bamboo', { s: 5.5, e: 3.0, band: 1, col: { r: 0.7, h: 6 }, snd: 'crunch', anim: { kind: 4 }, build(m) {
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, r = 0.15 + (i % 3) * 0.22, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 4.2 + (i % 4) * 0.6;
    for (let k = 0; k < 5; k++) { m.color(k % 2 ? '#8ac040' : '#7ab038').cyl(x, k * h / 5, z, 0.07, 0.065, h / 5 - 0.03, 6, false); m.color('#5a8a2a').cyl(x, (k + 1) * h / 5 - 0.03, z, 0.08, 0.08, 0.03, 6, false); }
    m.mat = MAT.leaves; m.color('#4fb040').push().translate(x, h, z).rotY(a).rotX(0.9).taper(0, 0, 0, 0.05, 0.02, 0.25, 0.02, 0.8, true, false).pop().push().translate(x, h - 0.4, z).rotY(a + 2).rotX(1.0).taper(0, 0, 0, 0.05, 0.02, 0.22, 0.02, 0.7, true, false).pop(); m.mat = 0;
  }
} });
// a broad tree of the forest: a straight trunk, its canopy in flat layers
function buildJTree(m, h, r, col) {
  m.color('#7a5a3a').cyl(0, 0, 0, r * 0.12, r * 0.08, h * 0.75, 7, true);
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4; m.push().translate(0, 0, 0).rotY(a).taper(0, 0, r * 0.12, 0.08, r * 0.3, 0.05, 0.05, h * 0.18, true, false).pop(); }
  m.mat = MAT.leaves;
  const c = hexToRgb(col);
  m.color(c).ball(0, h * 0.78, 0, r, 1, 0.42);
  m.color(c.map(v => v * 1.12)).ball(r * 0.35, h * 0.9, r * 0.2, r * 0.7, 1, 0.45).ball(-r * 0.45, h * 0.86, -r * 0.2, r * 0.65, 1, 0.45);
  m.color(c.map(v => v * 0.88)).ball(0, h * 0.97, -r * 0.05, r * 0.55, 1, 0.5);
  m.mat = 0;
  m.color('#3f7a2a'); for (let i = 0; i < 3; i++) { const a = i * 2.1; m.cyl(Math.cos(a) * r * 0.6, h * 0.25, Math.sin(a) * r * 0.6, 0.04, 0.04, h * 0.5, 4, false); }
}
prop('jtree', { s: 9, e: 5, band: 1, col: { r: 0.5, h: 10 }, snd: 'crunch', build: m => buildJTree(m, 9.5, 3.6, '#3fa84a') });
prop('jtree2', { s: 12, e: 6.5, band: 2, col: { r: 0.7, h: 13 }, snd: 'crunch', build: m => buildJTree(m, 13, 4.6, '#2f9a50') });

// ---------- animals ----------
const QUAD_PIV = (h, l) => ({ 1: [0, h, l], 2: [0, h, -l], 8: [0, h * 1.3, -l * 1.6] });
prop('monkey', { s: 0.9, e: 0.7, band: 1, mover: 'scurry', col: { r: 0.2, h: 0.6 }, snd: 'ook', anim: { kind: 2, piv: QUAD_PIV(0.22, 0.1) }, build(m) {
  const fur = '#8a5a32', face = '#f0c890';
  m.color(fur).ball(0, 0.32, 0, 0.17, 1, 0.9).ball(0, 0.5, 0.12, 0.13, 1);
  m.color(face).ball(0, 0.48, 0.21, 0.085, 1, 0.9).ball(-0.13, 0.52, 0.12, 0.05, 0).ball(0.13, 0.52, 0.12, 0.05, 0);
  m.color('#1b1f2e').ball(-0.035, 0.52, 0.27, 0.016, 0).ball(0.035, 0.52, 0.27, 0.016, 0);
  m.part = 8; m.color(fur).push().translate(0, 0.32, -0.15).rotX(-0.4).cyl(0, 0, 0, 0.025, 0.018, 0.45, 5, true).pop();
  m.part = 1; m.color(fur).boxB(-0.09, 0, 0.1, 0.06, 0.24, 0.06).boxB(0.09, 0, -0.1, 0.06, 0.24, 0.06);
  m.part = 2; m.boxB(0.09, 0, 0.1, 0.06, 0.24, 0.06).boxB(-0.09, 0, -0.1, 0.06, 0.24, 0.06); m.part = 0;
} });
prop('capybara', { s: 1.1, e: 0.8, band: 1, mover: 'scurry', col: { r: 0.25, h: 0.55 }, snd: 'squeak', anim: { kind: 2, piv: QUAD_PIV(0.15, 0.16) }, build(m) {
  const c = '#a8784a';
  m.color(c).ball(0, 0.32, 0, 0.24, 1, 0.75).push().translate(0, 0.32, 0).scale(1, 1, 1.5).ball(0, 0, 0, 0.2, 1, 0.9).pop();
  m.color(c).boxB(0, 0.3, 0.3, 0.18, 0.2, 0.2);
  m.color('#5a3a22').boxB(0, 0.36, 0.41, 0.12, 0.08, 0.02).ball(-0.08, 0.5, 0.28, 0.035, 0).ball(0.08, 0.5, 0.28, 0.035, 0);
  m.color('#1b1f2e').ball(-0.08, 0.44, 0.36, 0.016, 0).ball(0.08, 0.44, 0.36, 0.016, 0);
  m.part = 1; m.color(c).boxB(-0.12, 0, 0.16, 0.07, 0.17, 0.07).boxB(0.12, 0, -0.16, 0.07, 0.17, 0.07);
  m.part = 2; m.boxB(0.12, 0, 0.16, 0.07, 0.17, 0.07).boxB(-0.12, 0, -0.16, 0.07, 0.17, 0.07); m.part = 0;
} });
prop('snake', { s: 1.4, e: 0.9, band: 1, mover: 'scurry', col: { r: 0.3, h: 0.15 }, snd: 'hiss', build(m) {
  for (let i = 0; i < 12; i++) { const t = i / 11, x = Math.sin(t * 9) * 0.22, z = 0.6 - t * 1.2; m.color(i % 3 === 1 ? '#ffd23a' : '#3fa040').ball(x, 0.05, z, 0.06 - t * 0.025, 0, 0.8); }
  m.color('#3fa040').ball(0, 0.07, 0.68, 0.075, 1, 0.7);
  m.color('#ffd23a').ball(-0.04, 0.11, 0.72, 0.016, 0).ball(0.04, 0.11, 0.72, 0.016, 0);
  m.color('#ff4d5a').boxB(0, 0.05, 0.77, 0.01, 0.01, 0.06);
} });
prop('jaguar', { s: 1.9, e: 1.2, band: 1, mover: 'scurry', col: { r: 0.35, h: 0.8 }, snd: 'roar', anim: { kind: 2, piv: QUAD_PIV(0.35, 0.3) }, build(m) {
  const c = '#f0b040', sp = '#5a3a1a';
  m.color(c).taper(0, 0.36, 0, 0.36, 0.95, 0.32, 0.85, 0.34, true, true);
  m.color(c).boxB(0, 0.5, 0.52, 0.3, 0.28, 0.3).boxB(0, 0.5, 0.7, 0.18, 0.14, 0.12);
  m.color(sp); for (let i = 0; i < 9; i++) m.ball(((i * 37) % 5 - 2) * 0.07, 0.71, ((i * 53) % 9 - 4) * 0.09, 0.035, 0, 0.4);
  m.color(c).cyl(-0.1, 0.78, 0.5, 0.05, 0.02, 0.07, 4, false).cyl(0.1, 0.78, 0.5, 0.05, 0.02, 0.07, 4, false);
  m.color('#ffe070').ball(-0.07, 0.6, 0.67, 0.022, 0).ball(0.07, 0.6, 0.67, 0.022, 0); m.color('#1b1f2e').boxB(0, 0.56, 0.765, 0.06, 0.04, 0.02);
  m.part = 8; m.color(c).push().translate(0, 0.6, -0.45).rotX(-1.2).cyl(0, 0, 0, 0.04, 0.03, 0.65, 5, true).pop();
  m.part = 1; m.color(c).boxB(-0.12, 0, 0.32, 0.08, 0.38, 0.08).boxB(0.12, 0, -0.32, 0.08, 0.38, 0.08);
  m.part = 2; m.boxB(0.12, 0, 0.32, 0.08, 0.38, 0.08).boxB(-0.12, 0, -0.32, 0.08, 0.38, 0.08); m.part = 0;
} });
prop('croc', { s: 3.0, e: 1.8, band: 1, mover: 'scurry', col: { hx: 0.4, hz: 1.4, h: 0.45 }, snd: 'splash', anim: { kind: 2, piv: { 1: [0, 0.15, 0.5], 2: [0, 0.15, -0.5], 8: [0, 0.2, -0.9] } }, build(m) {
  const c = '#4a7a3a';
  m.color(c).taper(0, 0.12, 0.1, 0.55, 1.5, 0.45, 1.3, 0.26, true, true).taper(0, 0.14, 1.15, 0.36, 0.6, 0.22, 0.6, 0.16, true, true);
  m.color('#3a6a2a'); for (let i = 0; i < 7; i++) m.boxB(0, 0.38, -0.55 + i * 0.18, 0.08, 0.06, 0.06);
  m.color('#ffe070').ball(-0.12, 0.34, 0.85, 0.035, 0).ball(0.12, 0.34, 0.85, 0.035, 0); m.color('#f4f0e0'); for (let i = 0; i < 5; i++) m.boxB(-0.13, 0.12, 1.0 + i * 0.1, 0.02, 0.04, 0.02).boxB(0.13, 0.12, 1.0 + i * 0.1, 0.02, 0.04, 0.02);
  m.part = 8; m.color(c).taper(0, 0.12, -1.25, 0.3, 0.9, 0.04, 0.9, 0.2, true, true);
  m.part = 1; m.color(c).boxB(-0.32, 0, 0.5, 0.14, 0.15, 0.12).boxB(0.32, 0, -0.5, 0.14, 0.15, 0.12);
  m.part = 2; m.boxB(0.32, 0, 0.5, 0.14, 0.15, 0.12).boxB(-0.32, 0, -0.5, 0.14, 0.15, 0.12); m.part = 0;
} });
prop('elephant', { s: 4.4, e: 2.7, band: 1, mover: 'scurry', col: { r: 1.0, h: 3.0 }, snd: 'trumpet', anim: { kind: 2, piv: { 1: [0, 1.2, 0.6], 2: [0, 1.2, -0.6], 8: [0, 2.2, 1.3] } }, build(m) {
  const c = '#9aa0aa';
  m.color(c).ball(0, 1.85, 0, 1.05, 1, 0.85).push().translate(0, 1.85, 0).scale(1, 1, 1.35).ball(0, 0, 0, 0.95, 1, 0.9).pop();
  m.color(c).ball(0, 2.25, 1.15, 0.62, 1);
  m.color('#b4bac4').push().translate(-0.55, 2.3, 1.0).rotY(-0.5).scale(0.12, 1, 1).ball(0, 0, 0, 0.6, 1).pop().push().translate(0.55, 2.3, 1.0).rotY(0.5).scale(0.12, 1, 1).ball(0, 0, 0, 0.6, 1).pop();
  m.color('#1b1f2e').ball(-0.25, 2.4, 1.62, 0.06, 0).ball(0.25, 2.4, 1.62, 0.06, 0);
  m.color('#f4f0e0').push().translate(-0.25, 1.95, 1.55).rotX(1.9).cyl(0, 0, 0, 0.07, 0.02, 0.5, 5, false).pop().push().translate(0.25, 1.95, 1.55).rotX(1.9).cyl(0, 0, 0, 0.07, 0.02, 0.5, 5, false).pop();
  m.part = 8; m.color(c).push().translate(0, 2.1, 1.65).rotX(2.85).cyl(0, 0, 0, 0.22, 0.1, 1.5, 7, true).pop();
  m.part = 1; m.color(c).cyl(-0.5, 0, 0.6, 0.28, 0.28, 1.3, 7, false).cyl(0.5, 0, -0.6, 0.28, 0.28, 1.3, 7, false);
  m.part = 2; m.cyl(0.5, 0, 0.6, 0.28, 0.28, 1.3, 7, false).cyl(-0.5, 0, -0.6, 0.28, 0.28, 1.3, 7, false); m.part = 0;
} });

// ---------- people and their camps ----------
prop('explorer', { s: 1.8, e: 1.05, band: 1, mover: 'walk', col: { r: 0.25, h: 1.8 }, snd: 'eek', anim: { kind: 1, piv: PERSON_PIV }, build(m) {
  buildPerson(m, { shirt: '#d8c48e', legs: '#7a6a48', helmet: true });
} });
prop('tent', { s: 3.0, e: 1.9, band: 1, col: { hx: 1.1, hz: 1.4, h: 1.7 }, snd: 'flap', build(m) {
  m.color(WHITE, 1).push().rotY(Math.PI / 2).gable(0, 0, 0, 2.8, 2.2, 1.65).pop();
  m.color('#2a2d36').push().translate(0, 0, 1.401).scale(1, 1, 0.01).gable(0, 0, 0, 0.8, 1.0, 1.1).pop();
  m.color('#8a6a46').cyl(0, 0, 1.45, 0.03, 0.03, 1.75, 4, true).cyl(0, 0, -1.45, 0.03, 0.03, 1.75, 4, true);
} });
prop('campfire', { s: 1.0, e: 0.7, band: 1, col: { r: 0.45, h: 0.4 }, snd: 'crunch', build(m) {
  m.color('#8a847a'); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; m.ball(Math.cos(a) * 0.4, 0.06, Math.sin(a) * 0.4, 0.1, 0, 0.7); }
  m.color('#6a4a2a'); for (let i = 0; i < 3; i++) m.push().rotY(i * 1.05).translate(0, 0.12, 0).rotZ(0.25).cylX(0, 0, 0, 0.05, 0.7, 6).pop();
  m.mat = MAT.lit; m.color('#ff8a2a').cyl(0, 0.1, 0, 0.2, 0, 0.45, 6, false); m.color('#ffd23a').cyl(0.03, 0.12, 0.02, 0.11, 0, 0.32, 5, false); m.mat = 0;
} });
prop('barrel', { s: 1.1, e: 0.75, band: 1, col: { r: 0.32, h: 0.95 }, snd: 'clank', build(m) {
  m.color('#9a6a3e').cyl(0, 0, 0, 0.3, 0.34, 0.47, 10, false).cyl(0, 0.47, 0, 0.34, 0.3, 0.47, 10, true);
  m.color('#3a3f4c').cyl(0, 0.12, 0, 0.32, 0.32, 0.05, 10, false).cyl(0, 0.78, 0, 0.32, 0.32, 0.05, 10, false);
} });
prop('jeep', { s: 4.4, e: 2.6, band: 1, col: { hx: 0.95, hz: 2.0, h: 1.9 }, snd: 'honk', anim: { kind: 3, piv: { 6: [0, 0.38, 1.25], 7: [0, 0.38, -1.25] } }, build(m) {
  const k = '#8a9a5a';
  m.mat = MAT.shiny; m.color(k).boxB(0, 0.4, 0, 1.8, 0.62, 3.8).boxB(0, 1.02, 1.0, 1.8, 0.1, 1.6); m.mat = 0;
  m.color('#7a8a4a').boxB(0, 1.02, 0.7, 1.78, 0.35, 0.06);
  m.color('#bfe0f0').boxB(0, 1.1, 0.72, 1.6, 0.5, 0.04);
  m.color('#3a3f4c'); for (const x of [-0.82, 0.82]) for (const z of [0.7, -1.5]) m.boxB(x, 1.02, z, 0.06, 0.8, 0.06);
  m.boxB(0, 1.8, -0.4, 1.8, 0.05, 2.3);
  m.color('#5a3a22').boxB(-0.45, 1.02, -0.5, 0.5, 0.45, 0.5).boxB(0.45, 1.02, -0.5, 0.5, 0.45, 0.5);
  m.color('#2a2d36').cylZ(0, 0.95, -2.05, 0.36, 0.22, 10);
  m.color('#ffe070').boxB(-0.6, 0.75, 1.9, 0.25, 0.2, 0.04).boxB(0.6, 0.75, 1.9, 0.25, 0.2, 0.04);
  m.color('#2a2d36'); m.part = 6; m.cylX(-0.9, 0.38, 1.25, 0.38, 0.28, 12).cylX(0.9, 0.38, 1.25, 0.38, 0.28, 12);
  m.part = 7; m.cylX(-0.9, 0.38, -1.25, 0.38, 0.28, 12).cylX(0.9, 0.38, -1.25, 0.38, 0.28, 12); m.part = 0;
} });
prop('canoe', { s: 4.0, e: 2.2, band: 1, col: { hx: 0.45, hz: 1.9, h: 0.5 }, snd: 'splash', build(m) {
  m.color('#c0703a').taper(0, 0, 0, 0.5, 3.4, 0.85, 3.9, 0.42, false, true);
  m.color('#e0a060').taper(0, 0.42, 0, 0.84, 3.88, 0.84, 3.88, 0.04, false, false);
  m.color('#8a5a32').boxB(0, 0.2, 0.7, 0.8, 0.05, 0.2).boxB(0, 0.2, -0.7, 0.8, 0.05, 0.2);
  m.color('#9a7a52').push().translate(0.3, 0.45, 0).rotY(0.3).boxB(0, 0, 0, 0.06, 0.04, 1.6).boxB(0, 0, 0.85, 0.16, 0.03, 0.35).pop();
} });
prop('hut', { s: 6.5, e: 3.8, band: 1, col: { hx: 1.9, hz: 1.9, h: 5.2 }, snd: 'crumble', build(m) {
  m.color('#7a5a3a'); for (const x of [-1.6, 1.6]) for (const z of [-1.6, 1.6]) m.cyl(x, 0, z, 0.1, 0.1, 1.5, 5, false);
  m.color('#a8804a').boxB(0, 1.4, 0, 3.8, 0.15, 3.8);
  m.color('#c8a46a').boxB(0, 1.55, 0, 3.2, 1.7, 3.2);
  m.color('#9a7040'); for (let i = 0; i < 8; i++) m.boxB(-1.4 + i * 0.4, 1.55, 1.605, 0.05, 1.7, 0.02);
  m.color('#3a2a1a').boxB(0, 1.55, 1.61, 0.8, 1.2, 0.02);
  m.color('#d8b060').cyl(0, 3.2, 0, 2.6, 0, 2.0, 9, false); m.color('#c49a50').cyl(0, 3.15, 0, 2.62, 2.5, 0.12, 9, false);
  m.color('#7a5a3a'); for (let i = 0; i < 6; i++) m.boxB(0, 0.2 + i * 0.23, 2.2 + i * 0.05, 0.7, 0.05, 0.08);
  m.boxB(-0.35, 0, 2.3, 0.06, 1.5, 0.06).boxB(0.35, 0, 2.3, 0.06, 1.5, 0.06);
} });
prop('totem', { s: 4.5, e: 2.6, band: 1, col: { r: 0.5, h: 4.4 }, snd: 'crunch', build(m) {
  const cols = ['#c8643a', '#3f8ad0', '#3fb04a', '#ffc21f'];
  for (let i = 0; i < 4; i++) {
    const y = i * 1.0;
    m.color('#9a6a3e').cyl(0, y, 0, 0.45, 0.45, 1.0, 8, false);
    m.color(cols[i]).boxB(-0.18, y + 0.55, 0.38, 0.18, 0.14, 0.12).boxB(0.18, y + 0.55, 0.38, 0.18, 0.14, 0.12).boxB(0, y + 0.2, 0.4, 0.4, 0.12, 0.1);
    m.color('#2a2d36').ball(-0.18, y + 0.56, 0.45, 0.05, 0).ball(0.18, y + 0.56, 0.45, 0.05, 0);
  }
  m.color('#ff4d5a').boxB(-0.9, 3.2, 0, 0.9, 0.12, 0.35).boxB(0.9, 3.2, 0, 0.9, 0.12, 0.35);
  m.color('#ffc21f').cyl(0, 4.0, 0, 0.5, 0.1, 0.4, 8, true);
} });
function buildStoneHead(m) {
  m.color('#8e887e').taper(0, 0, 0, 2.2, 1.9, 1.9, 1.7, 0.6, true, false).taper(0, 0.6, 0, 1.6, 1.5, 1.4, 1.3, 3.2, true, false);
  m.color('#7a766e').boxB(0, 2.3, 0.6, 1.5, 0.35, 0.3).boxB(0, 1.3, 0.62, 0.4, 0.9, 0.35);
  m.color('#5a564e').boxB(-0.35, 2.0, 0.66, 0.35, 0.2, 0.1).boxB(0.35, 2.0, 0.66, 0.35, 0.2, 0.1).boxB(0, 0.95, 0.67, 0.9, 0.12, 0.1);
  m.color('#5fa04a').ball(-0.5, 3.85, 0.1, 0.45, 0, 0.35).ball(0.4, 3.82, -0.3, 0.4, 0, 0.35).ball(-0.8, 1.0, 0.5, 0.25, 0, 0.5);
}
prop('stonehead', { s: 5.5, e: 3.2, band: 1, col: { r: 1.3, h: 4.6 }, snd: 'crumble', build: buildStoneHead });
prop('pillar', { s: 6, e: 3.2, band: 1, col: { r: 0.8, h: 5.4 }, snd: 'crumble', build(m) {
  m.color('#b8ae98').boxB(0, 0, 0, 1.7, 0.45, 1.7).cyl(0, 0.45, 0, 0.6, 0.55, 4.2, 10, true).boxB(0, 4.65, 0, 1.4, 0.4, 1.4);
  m.color('#a49a84'); for (let i = 0; i < 4; i++) m.cyl(0, 0.9 + i * 0.9, 0, 0.62, 0.62, 0.06, 10, false);
  m.color('#4fa04a').ball(0.3, 5.1, 0.2, 0.45, 0, 0.35).ball(-0.5, 0.5, 0.5, 0.35, 0, 0.6);
  m.color('#3f8a3a'); for (let i = 0; i < 3; i++) { const a = i * 2; m.cyl(Math.cos(a) * 0.6, 1.0, Math.sin(a) * 0.6, 0.04, 0.04, 3.6, 4, false); }
} });

// ---------- big things: giant trees, ruins, rocks and hills ----------
prop('kapok', { s: 28, e: 16, band: 2, col: { r: 2.2, h: 40 }, snd: 'crunch', build(m) {
  m.color('#9a8a6a').cyl(0, 0, 0, 2.1, 1.4, 30, 10, true);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; m.color(i % 2 ? '#8a7a5a' : '#9a8a6a').push().rotY(a).taper(0, 0, 2.6, 0.5, 4.0, 0.3, 0.3, 7, true, false).pop(); }
  m.color('#8a7a5a'); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.8; m.push().translate(0, 24, 0).rotY(a).rotX(0.9).cyl(0, 0, 0, 0.6, 0.3, 9, 6, true).pop(); }
  m.mat = MAT.leaves;
  m.color('#3fa04a').ball(0, 32, 0, 13, 1, 0.38); m.color('#4ab454').ball(6, 35, 3, 8, 1, 0.42).ball(-7, 34, -3, 8.5, 1, 0.42); m.color('#2f904a').ball(0, 38, -1, 7, 1, 0.45);
  m.mat = 0;
  m.color('#3f7a2a'); for (let i = 0; i < 6; i++) { const a = i * 1.1; m.cyl(Math.cos(a) * 7, 8, Math.sin(a) * 7, 0.12, 0.12, 22, 4, false); }
} });
// stepped stone, mossy: a ruined temple (or, bigger, a pyramid) with a stair up its front and a shrine on top
function buildTemple(m, w, levels, lh, shrine) {
  const stone = ['#b8ae98', '#a8a08a', '#c0b6a0'];
  for (let i = 0; i < levels; i++) { const s = w * (1 - i / (levels + 1.2)); m.color(stone[i % 3]).boxB(0, i * lh, 0, s, lh, s); m.color('#5fa04a').boxB(s * 0.3, (i + 1) * lh, s * 0.3, s * 0.25, lh * 0.06, s * 0.2); }
  const top = w * (1 - levels / (levels + 1.2));
  m.color('#9a927e').push().translate(0, 0, w / 2).rotX(-Math.atan2(levels * lh, w / 2 - top / 2)).boxB(0, 0, -0.5, w * 0.2, 0.3, Math.hypot(levels * lh, w / 2 - top / 2) + 0.5).pop();
  if (shrine) {
    const y = levels * lh;
    m.color('#a49a84').boxB(0, y, 0, top * 0.7, lh * 1.6, top * 0.7); m.color('#3a2a1a').boxB(0, y, top * 0.351, top * 0.25, lh * 1.1, 0.05);
    m.color('#8e887e').taper(0, y + lh * 1.6, 0, top * 0.8, top * 0.8, top * 0.3, top * 0.3, lh * 1.2, true, false);
  }
  m.color('#3f8a3a'); for (let i = 0; i < 8; i++) { const a = i * 0.8, r = w * 0.45; m.cyl(Math.cos(a) * r, 0, Math.sin(a) * r, w * 0.008, w * 0.008, levels * lh * 0.7, 4, false); }
}
prop('temple', { heavy: true, s: 30, e: 15, band: 2, col: { hx: 9, hz: 9, h: 16 }, snd: 'crumble', build: m => buildTemple(m, 18, 5, 2.4, true) });
prop('pyramid', { heavy: true, s: 55, e: 36, band: 2, col: { hx: 17, hz: 17, h: 36 }, snd: 'crumble', build: m => buildTemple(m, 34, 8, 3.6, true) });
prop('cliff', { heavy: true, s: 40, e: 28, band: 2, col: { hx: 12, hz: 9, h: 26 }, snd: 'crumble', build(m) {
  m.color('#8e7a62').taper(0, 0, 0, 24, 18, 18, 13, 14, true, false); m.color('#a08a70').taper(-2, 14, 1, 16, 12, 9, 8, 8, true, false); m.color('#7a6a56').taper(4, 10, -3, 10, 8, 6, 5, 16, true, false);
  m.color('#9a8268').taper(-7, 0, 6, 9, 7, 6, 5, 9, true, false);
  m.color('#4fa04a').boxB(-2, 22, 1, 9, 0.6, 8).boxB(4, 26, -3, 6, 0.5, 5).boxB(0, 14, 0, 18.5, 0.5, 13.5);
  m.mat = MAT.leaves; m.color('#3f9a44').ball(-4, 23.5, 3, 2.6, 0).ball(2, 23, -1, 2.2, 0).ball(5, 27.5, -2, 2, 0); m.mat = 0;
} });
// a green hill to eat: a mound, rocks breaking through, trees on its sides
function buildHill(m, r, h) {
  m.color('#5ab048').ball(0, 0, 0, r, 2, h / r); m.color('#6ac050').ball(r * 0.35, h * 0.1, r * 0.25, r * 0.55, 1, h / r * 1.1);
  m.color('#8a847a').ball(-r * 0.3, h * 0.75, r * 0.1, r * 0.14, 0, 0.7).ball(r * 0.2, h * 0.85, -r * 0.2, r * 0.1, 0, 0.8);
  m.mat = MAT.leaves;
  for (let i = 0; i < 9; i++) { const a = i * 2.39, d = r * (0.45 + (i % 3) * 0.15), y = h * Math.sqrt(Math.max(0, 1 - (d / r) * (d / r))) - r * 0.02; m.color(i % 2 ? '#2f9a44' : '#3fae4a').ball(Math.cos(a) * d, y + r * 0.08, Math.sin(a) * d, r * 0.08, 0, 1.3); }
  m.mat = 0;
}
prop('hill', { heavy: true, s: 70, e: 45, band: 2, col: { r: 26, h: 22 }, snd: 'crumble', build: m => buildHill(m, 34, 24) });
prop('hill2', { heavy: true, s: 105, e: 64, band: 2, col: { r: 40, h: 34 }, snd: 'crumble', build: m => buildHill(m, 52, 36) });

// ---------- the landmarks: the mountains, the falls, the great temple and tree, the volcano ----------
// a mountain: rock in stacked, tilted layers, green slopes low down, trees round its foot, snow or a crater on top
function buildMountain(m, r, h, opts = {}) {
  const lay = 6, rock = ['#8a8274', '#7a7468', '#958c7c', '#6e685e'];
  for (let i = 0; i < lay; i++) {
    const t0 = i / lay, t1 = (i + 1) / lay, r0 = r * (1 - t0 * 0.86), r1 = r * (1 - t1 * 0.86);
    m.color(i < 2 ? (i ? '#5aa048' : '#4f9a44') : rock[i % 4]).cyl((i % 2 ? 1 : -1) * r * 0.03, t0 * h, (i % 3 - 1) * r * 0.03, r0, r1, h / lay + 0.5, 9, i === lay - 1, i * 0.7);
  }
  if (opts.snow) { m.color('#f4f6fa').cyl(0, h * 0.82, 0, r * 0.25, 0, h * 0.2, 9, false, 0.3); }
  if (opts.crater) {
    m.color('#3a3432').cyl(0, h, 0, r * 0.15, r * 0.11, h * 0.02, 9, false);
    m.mat = MAT.lit; m.color('#ff6a1a').cyl(0, h + h * 0.012, 0, r * 0.11, r * 0.11, 0.6, 9, true); m.color('#ffc23a').cyl(0, h + h * 0.016, 0, r * 0.06, r * 0.06, 0.6, 7, true);
    for (let i = 0; i < 3; i++) { const a = i * 2.2 + 0.5; m.push().rotY(a).translate(0, h * 0.62, r * 0.33).rotX(0.62).boxB(0, 0, 0, r * 0.03, h * 0.38, 0.4).pop(); }
    m.mat = 0;
  }
  m.mat = MAT.leaves;
  for (let i = 0; i < 22; i++) { const a = i * 2.39 + 0.3, d = r * (0.8 + (i % 4) * 0.06); m.color(i % 2 ? '#2f9a44' : '#3fae4a').ball(Math.cos(a) * d, r * 0.05, Math.sin(a) * d, r * 0.07, 0, 1.4); }
  m.mat = 0;
}
prop('lm_mount', { s: 150, e: 88, band: 2, landmark: true, col: { r: 55, h: 170 }, snd: 'crumble', build: m => buildMountain(m, 80, 175, { snow: true }) });
prop('lm_mount2', { s: 210, e: 125, band: 2, landmark: true, col: { r: 75, h: 230 }, snd: 'crumble', build(m) {
  buildMountain(m, 95, 240, { snow: true });
  m.push().translate(70, 0, -30); buildMountain(m, 60, 160, { snow: true }); m.pop();
} });
prop('lm_volcano', { s: 300, e: 170, band: 2, landmark: true, col: { r: 100, h: 300 }, snd: 'crumble', build: m => buildMountain(m, 150, 300, { crater: true }) });
prop('lm_falls', { s: 170, e: 100, band: 2, landmark: true, col: { hx: 55, hz: 40, h: 160 }, snd: 'crumble', build(m) {
  const rock = ['#8a8274', '#7a7468', '#958c7c'];
  for (let i = 0; i < 5; i++) m.color(rock[i % 3]).taper((i % 2 ? 4 : -4), i * 32, 0, 120 - i * 16, 90 - i * 12, 110 - i * 16, 80 - i * 12, 33, i === 4, false);
  m.color('#4fa04a').boxB(0, 160, 0, 40, 2, 30);
  m.mat = MAT.leaves; for (let i = 0; i < 10; i++) m.color(i % 2 ? '#2f9a44' : '#3fae4a').ball(-15 + (i % 5) * 8, 165, -8 + (i >> 1) % 3 * 8, 5, 0, 1.2); m.mat = 0;
  // the falls: a sheet of water down the front into a pool, foam at the foot
  m.mat = MAT.lit; m.color('#bfe8ff').boxB(0, 0, 46.5, 18, 160, 1.2); m.color('#e8f8ff').boxB(-5, 0, 47.2, 3, 160, 0.4).boxB(6, 0, 47.2, 2.5, 160, 0.4); m.mat = 0;
  m.color('#4fb4e8').cyl(0, 0, 58, 22, 22, 0.4, 12, true); m.color('#f4fbff').ball(0, 1, 49, 9, 1, 0.35);
} });
prop('lm_temple', { s: 120, e: 70, band: 2, landmark: true, col: { hx: 36, hz: 36, h: 90 }, snd: 'crumble', build(m) {
  buildTemple(m, 72, 9, 8.5, true);
  m.mat = MAT.shiny; m.color('#ffc21f').cyl(0, 9 * 8.5 + 8.5 * 2.8, 0, 3, 0, 9, 8, false); m.mat = 0;
} });
prop('lm_bigtree', { s: 95, e: 55, band: 2, landmark: true, col: { r: 9, h: 125 }, snd: 'crunch', build(m) {
  m.color('#8a7a5a').cyl(0, 0, 0, 9, 6, 90, 12, true);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; m.color(i % 2 ? '#7a6a4a' : '#8a7a5a').push().rotY(a).taper(0, 0, 10, 2, 16, 1, 1, 24, true, false).pop(); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.4; m.color('#7a6a4a').push().translate(0, 70, 0).rotY(a).rotX(1.0).cyl(0, 0, 0, 2.4, 1.0, 34, 7, true).pop(); }
  m.mat = MAT.leaves;
  m.color('#3fa04a').ball(0, 100, 0, 50, 1, 0.4); m.color('#4ab454').ball(25, 110, 12, 30, 1, 0.45).ball(-28, 108, -10, 32, 1, 0.45); m.color('#2f904a').ball(0, 120, -4, 26, 1, 0.5);
  m.mat = 0;
  m.color('#3f7a2a'); for (let i = 0; i < 10; i++) { const a = i * 0.63; m.cyl(Math.cos(a) * 28, 20, Math.sin(a) * 28, 0.5, 0.5, 70, 4, false); }
} });
prop('lm_head', { s: 78, e: 45, band: 2, landmark: true, col: { r: 17, h: 62 }, snd: 'crumble', build(m) {
  m.push().scale(13.5, 13.5, 13.5); buildStoneHead(m); m.pop();
  // the jungle has grown up round it: a ring of ferns and vines at its foot
  m.mat = MAT.leaves; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; m.color(i % 2 ? '#2f9a44' : '#3fae4a').ball(Math.cos(a) * 15, 1.5, Math.sin(a) * 13, 3.2, 0, 0.9); } m.mat = 0;
} });

// ---------- far versions of the commonest (06-render.js draws these when one is small on screen) ----------
function buildJTreeFar(m, h, r, col) {
  m.color('#7a5a3a').cyl(0, 0, 0, r * 0.12, r * 0.08, h * 0.75, 5, false);
  m.mat = MAT.leaves; const c = hexToRgb(col);
  m.color(c).ball(0, h * 0.8, 0, r * 1.05, 0, 0.5); m.color(c.map(v => v * 0.9)).ball(0, h * 0.97, 0, r * 0.6, 0, 0.55);
  m.mat = 0;
}
far('jtree', m => buildJTreeFar(m, 9.5, 3.6, '#3fa84a'));
far('jtree2', m => buildJTreeFar(m, 13, 4.6, '#2f9a50'));
function buildPalmFar(m, h, lean) {
  m.color('#9a7a52').cyl(0, 0, 0, 0.2, 0.13, h, 5, false);
  m.mat = MAT.leaves; m.color('#36a848');
  for (let i = 0; i < 5; i++) m.push().translate(lean * h, h, 0).rotY(i / 5 * TAU).rotX(1.25).taper(0, 0, 0, 0.12, 0.05, 0.8, 0.05, 2.5, true, false).pop();
  m.mat = 0;
}
far('palm', m => buildPalmFar(m, 7.5, 0.12));
far('palm2', m => buildPalmFar(m, 6.2, -0.2));
far('bamboo', m => { for (let i = 0; i < 4; i++) { const a = i * 2.4, r = 0.2 + (i % 2) * 0.3; m.color('#7ab038').cyl(Math.cos(a) * r, 0, Math.sin(a) * r, 0.08, 0.07, 4.6 + i * 0.4, 4, false); } m.mat = MAT.leaves; m.color('#4fb040').ball(0, 4.9, 0, 0.9, 0, 0.8); m.mat = 0; });
far('bananaplant', m => { m.color('#6a8a3a').cyl(0, 0, 0, 0.16, 0.12, 2.2, 5, false); m.mat = MAT.leaves; m.color('#46b84c').ball(0, 2.5, 0, 1.3, 0, 0.5); m.mat = 0; });
far('fern', m => { m.mat = MAT.leaves; m.color('#36a548').ball(0, 0.3, 0, 0.7, 0, 0.55); m.mat = 0; });
far('jbush', m => { m.mat = MAT.leaves; m.color('#2fa050').ball(0, 0.55, 0, 0.8, 0, 0.8); m.mat = 0; });
far('bigleaf', m => { m.mat = MAT.leaves; m.color('#36a040').ball(0, 0.9, 0, 0.8, 0, 0.7); m.mat = 0; });

// ============================================================
// The farm's props: everything in the countryside the goo can eat
// ============================================================
// Built like the city's (03-props.js) and the jungle's: low-poly, in metres, standing on y = 0 and facing +z. From
// eggs, chicks and carrots in a farmyard, through hens, sheep, cows, farmers, tractors, hay bales, orchards, barns
// and silos, to wind turbines on the hills and the landmarks at the end of a round.
//   soft   a crop the goo rolls through while it's too small to eat it (corn, sunflowers, wheat): it never blocks
// The four-legged animals swing each leg from its own hip (kind 2 with the back legs as parts 5 and 6: 1 and 5 one
// diagonal pair, 2 and 6 the other).

// ---------- the farmyard's small things ----------
prop('egg', { s: 0.12, band: 0, col: { r: 0.04, h: 0.07 }, snd: 'pop', build(m) { m.color('#f6ecd8').ball(0, 0.035, 0, 0.035, 1, 1.3); } });
prop('apple', { s: 0.12, band: 0, col: { r: 0.05, h: 0.09 }, snd: 'squish', build(m) {
  m.color('#e8383a').ball(0, 0.045, 0, 0.048, 1, 0.92); m.color('#5a3a22').cyl(0, 0.085, 0, 0.006, 0.005, 0.03, 4, false);
  m.color('#4fb040').push().translate(0.012, 0.105, 0).rotZ(-0.9).scale(1, 0.25, 0.6).ball(0, 0, 0, 0.02, 0).pop();
} });
prop('carrot', { s: 0.26, band: 0, col: { r: 0.05, h: 0.06 }, snd: 'crunch', build(m) {
  m.color('#ff8a2a').push().translate(0, 0.04, -0.06).rotX(Math.PI / 2).cyl(0, 0, 0, 0.035, 0.004, 0.16, 6, false).pop();
  m.color('#4fb040'); for (let i = 0; i < 3; i++) m.push().translate(0, 0.04, -0.06).rotX(-1.9 - i * 0.2).rotZ((i - 1) * 0.4).cyl(0, 0, 0, 0.01, 0.004, 0.1, 4, false).pop();
} });
prop('cabbage', { s: 0.36, band: 0, col: { r: 0.15, h: 0.24 }, snd: 'crunch', build(m) {
  m.color('#8fd068').ball(0, 0.11, 0, 0.12, 1, 0.9); m.color('#6abf50');
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; m.push().translate(Math.cos(a) * 0.1, 0.07, Math.sin(a) * 0.1).rotY(-a).rotZ(0.6).scale(0.35, 1, 1).ball(0, 0, 0, 0.1, 0, 0.8).pop(); }
} });
prop('lettuce', { s: 0.3, band: 0, col: { r: 0.12, h: 0.16 }, snd: 'crunch', build(m) {
  m.color('#b4e070').ball(0, 0.07, 0, 0.09, 1, 0.8); m.color('#8ccc52');
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; m.push().translate(Math.cos(a) * 0.07, 0.06, Math.sin(a) * 0.07).rotY(-a).rotZ(0.9).scale(0.3, 1, 0.9).ball(0, 0, 0, 0.08, 0, 0.7).pop(); }
} });
function buildPumpkin(m, r) {
  m.color('#ff8a1a'); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; m.ball(Math.cos(a) * r * 0.42, r * 0.78, Math.sin(a) * r * 0.42, r * 0.62, 1, 0.82); }
  m.color('#ff9a2a').ball(0, r * 0.8, 0, r * 0.7, 1, 0.85);
  m.color('#5a7a2a').cyl(0, r * 1.35, 0, r * 0.09, r * 0.06, r * 0.32, 5, true); m.color('#4fa040').push().translate(r * 0.2, r * 1.42, 0).scale(1, 0.25, 0.7).ball(0, 0, 0, r * 0.22, 0).pop();
}
prop('pumpkin', { s: 0.6, band: 0, col: { r: 0.26, h: 0.45 }, snd: 'boop', build: m => buildPumpkin(m, 0.28) });
prop('bigpumpkin', { s: 1.7, band: 1, col: { r: 0.75, h: 1.3 }, snd: 'boop', build: m => buildPumpkin(m, 0.8) });
prop('milkcan', { s: 0.6, band: 0, col: { r: 0.17, h: 0.58 }, snd: 'clank', build(m) {
  m.mat = MAT.shiny; m.color('#c8d0d8').cyl(0, 0, 0, 0.17, 0.17, 0.36, 10, false).cyl(0, 0.36, 0, 0.17, 0.08, 0.12, 10, false).cyl(0, 0.48, 0, 0.08, 0.08, 0.06, 10, false).cyl(0, 0.54, 0, 0.1, 0.1, 0.04, 10, true); m.mat = 0;
  m.color('#9aa4b0').cyl(0, 0.3, 0, 0.175, 0.175, 0.03, 10, false); m.boxB(-0.19, 0.38, 0, 0.03, 0.08, 0.1).boxB(0.19, 0.38, 0, 0.03, 0.08, 0.1);
} });
prop('wcan', { s: 0.45, band: 0, col: { r: 0.14, h: 0.3 }, snd: 'clank', build(m) {
  m.color('#3fb060').cyl(0, 0, 0, 0.13, 0.12, 0.24, 9, true);
  m.push().translate(0, 0.06, 0.1).rotX(0.9).cyl(0, 0, 0, 0.03, 0.02, 0.28, 5, false).pop(); m.color('#2f9050').cyl(0, 0.06, 0.32, 0.04, 0.05, 0.03, 6, true);
  m.color('#2f9050').push().translate(0, 0.3, -0.02).rotX(Math.PI / 2).cyl(0, 0, -0.1, 0.015, 0.015, 0.2, 4, false).pop();
} });
prop('boot', { s: 0.36, band: 0, col: { r: 0.1, h: 0.33 }, snd: 'squish', build(m) {
  m.color('#3fa050').boxB(0, 0, 0.05, 0.11, 0.07, 0.25).cyl(0, 0, -0.02, 0.065, 0.06, 0.32, 8, true); m.color('#2a2d36').boxB(0, 0, 0.05, 0.115, 0.025, 0.26);
} });
prop('gnome', { s: 0.42, band: 0, col: { r: 0.1, h: 0.4 }, snd: 'tink', build(m) {
  m.color('#3f6ad0').cyl(0, 0, 0, 0.1, 0.07, 0.18, 8, true); m.color('#f0c8a0').ball(0, 0.22, 0.01, 0.06, 1); m.color('#ffffff').ball(0, 0.18, 0.04, 0.06, 1, 1.1);
  m.color('#ff4d5a').cyl(0, 0.25, 0, 0.07, 0, 0.16, 8, false); m.color('#3a2a1a').boxB(-0.05, 0, 0.03, 0.04, 0.03, 0.06).boxB(0.05, 0, 0.03, 0.04, 0.03, 0.06);
  m.color('#ff9a9a').ball(0, 0.22, 0.065, 0.014, 0);
} });
prop('sacks', { s: 0.62, band: 0, col: { hx: 0.25, hz: 0.18, h: 0.5 }, snd: 'squish', build(m) {
  m.color('#d8c49a').ball(0, 0.2, 0, 0.22, 1, 1.0); m.color('#c8b48a').ball(0, 0.42, 0, 0.1, 0, 0.7); m.color('#8a6a3a').cyl(0, 0.36, 0, 0.11, 0.11, 0.03, 8, false);
  m.color('#3f8a3a').push().translate(0, 0.2, 0.215).scale(1, 1, 0.05).ball(0, 0, 0, 0.08, 0).pop();
} });
prop('pitchfork', { s: 1.5, band: 0, col: { hx: 0.07, hz: 0.7, h: 0.08 }, snd: 'clank', build(m) {
  m.color('#b48a5a').push().translate(0, 0.04, 0).rotX(Math.PI / 2).cyl(0, -0.75, 0, 0.022, 0.022, 1.1, 5, false).pop();
  m.color('#8a8e96').boxB(0, 0.03, 0.38, 0.22, 0.02, 0.03); for (let i = 0; i < 3; i++) m.boxB(-0.09 + i * 0.09, 0.03, 0.52, 0.015, 0.015, 0.28);
} });
prop('hay', { s: 1.1, band: 0, col: { hx: 0.5, hz: 0.24, h: 0.45 }, snd: 'crunch', build(m) {
  m.color('#e8c868').boxB(0, 0, 0, 1.0, 0.45, 0.48); m.color('#d8b450').boxB(0, 0.449, 0, 0.98, 0.02, 0.46);
  m.color('#9a6a3a').boxB(-0.25, 0, 0, 0.03, 0.46, 0.49).boxB(0.25, 0, 0, 0.03, 0.46, 0.49);
} });
prop('wheat', { s: 0.9, band: 0, soft: true, col: { r: 0.15, h: 0.85 }, snd: 'crunch', anim: { kind: 4 }, build(m) {
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, r = 0.05 + (i % 3) * 0.05, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 0.65 + (i % 4) * 0.06;
    m.color('#d8b45a').cyl(x, 0, z, 0.008, 0.006, h, 3, false); m.color('#f0cc60').cyl(x, h, z, 0.022, 0.006, 0.14, 5, false);
  }
} });

// ---------- birds and small animals ----------
function buildHen(m, body, comb, k = 1) {
  m.color(body).ball(0, 0.2 * k, 0, 0.12 * k, 1, 0.85).ball(0, 0.32 * k, 0.08 * k, 0.065 * k, 1);
  m.color(comb).boxB(0, 0.38 * k, 0.08 * k, 0.015 * k, 0.05 * k, 0.07 * k).ball(0, 0.27 * k, 0.13 * k, 0.018 * k, 0, 1.4);
  m.color('#ffb020').push().translate(0, 0.32 * k, 0.14 * k).rotX(Math.PI / 2).cyl(0, 0, 0, 0.02 * k, 0, 0.04 * k, 4, false).pop();
  m.color('#1b1f2e').ball(-0.04 * k, 0.34 * k, 0.12 * k, 0.01 * k, 0).ball(0.04 * k, 0.34 * k, 0.12 * k, 0.01 * k, 0);
  m.part = 8; m.color(body).push().translate(0, 0.24 * k, -0.12 * k).rotX(-0.6).taper(0, 0, 0, 0.12 * k, 0.04 * k, 0.1 * k, 0.03 * k, 0.12 * k, true, false).pop(); m.part = 0;
  m.color(body); m.part = 5; m.push().translate(-0.105 * k, 0.2 * k, 0).scale(0.4, 0.7, 1).ball(0, 0, 0, 0.09 * k, 0).pop(); m.part = 6; m.push().translate(0.105 * k, 0.2 * k, 0).scale(0.4, 0.7, 1).ball(0, 0, 0, 0.09 * k, 0).pop();
  m.part = 3; m.boxB(-0.17 * k, 0.22 * k, -0.02, 0.22 * k, 0.015, 0.14 * k); m.part = 4; m.boxB(0.17 * k, 0.22 * k, -0.02, 0.22 * k, 0.015, 0.14 * k);
  m.part = 1; m.color('#ffb020').boxB(-0.04 * k, 0, 0, 0.018 * k, 0.11 * k, 0.018 * k); m.part = 2; m.boxB(0.04 * k, 0, 0, 0.018 * k, 0.11 * k, 0.018 * k); m.part = 0;
}
const HEN_PIV = k => ({ 1: [0, 0.1 * k, 0], 2: [0, 0.1 * k, 0], 8: [0, 0.25 * k, -0.1 * k], 3: [-0.06 * k, 0.23 * k, 0], 4: [0.06 * k, 0.23 * k, 0], 5: [-0.1 * k, 0.2 * k, 0], 6: [0.1 * k, 0.2 * k, 0] });
prop('hen', { s: 0.45, band: 0, mover: 'scurry', col: { r: 0.1, h: 0.38 }, snd: 'cluck', anim: { kind: 7, piv: HEN_PIV(1) }, build: m => buildHen(m, '#f8f4ea', '#ff3a3a') });
prop('hen2', { s: 0.45, band: 0, mover: 'scurry', col: { r: 0.1, h: 0.38 }, snd: 'cluck', anim: { kind: 7, piv: HEN_PIV(1) }, build: m => buildHen(m, '#c8743a', '#ff3a3a') });
prop('rooster', { s: 0.55, band: 0, mover: 'scurry', col: { r: 0.12, h: 0.46 }, snd: 'cluck', anim: { kind: 7, piv: HEN_PIV(1.2) }, build(m) {
  buildHen(m, '#e8a040', '#ff2a2a', 1.2);
  m.color('#2a6a3a').push().translate(0, 0.32, -0.16).rotX(-0.9).taper(0, 0, 0, 0.06, 0.04, 0.16, 0.03, 0.26, true, false).pop();
  m.color('#3a3fa0').push().translate(0, 0.3, -0.18).rotX(-0.4).taper(0, 0, 0, 0.05, 0.03, 0.12, 0.02, 0.2, true, false).pop();
} });
prop('chick', { s: 0.18, band: 0, mover: 'scurry', col: { r: 0.04, h: 0.1 }, snd: 'squeak', anim: { kind: 2, piv: { 1: [0, 0.03, 0], 2: [0, 0.03, 0] } }, build(m) {
  m.color('#ffe050').ball(0, 0.055, 0, 0.04, 1, 0.9).ball(0, 0.095, 0.025, 0.028, 1);
  m.color('#ff9a20').push().translate(0, 0.095, 0.05).rotX(Math.PI / 2).cyl(0, 0, 0, 0.009, 0, 0.015, 4, false).pop();
  m.color('#1b1f2e').ball(-0.013, 0.103, 0.045, 0.005, 0).ball(0.013, 0.103, 0.045, 0.005, 0);
  m.part = 1; m.color('#ff9a20').boxB(-0.012, 0, 0, 0.006, 0.03, 0.006); m.part = 2; m.boxB(0.012, 0, 0, 0.006, 0.03, 0.006); m.part = 0;
} });
// a duck or goose: flat beak, long neck for a goose; they fly off as a flock (like the pigeons)
function buildDuck(m, body, head, beak, k, neck) {
  m.color(body).push().translate(0, 0.14 * k, 0).scale(1, 0.8, 1.35).ball(0, 0, 0, 0.1 * k, 1).pop();
  m.color(head); if (neck) m.push().translate(0, 0.2 * k, 0.1 * k).rotX(0.25).cyl(0, 0, 0, 0.03 * k, 0.025 * k, 0.16 * k, 6, false).pop();
  const hy = (neck ? 0.37 : 0.25) * k, hz = (neck ? 0.15 : 0.12) * k;
  m.ball(0, hy, hz, 0.055 * k, 1); m.color(beak).boxB(0, hy - 0.02 * k, hz + 0.05 * k, 0.04 * k, 0.018 * k, 0.06 * k);
  m.color('#1b1f2e').ball(-0.03 * k, hy + 0.012 * k, hz + 0.03 * k, 0.008 * k, 0).ball(0.03 * k, hy + 0.012 * k, hz + 0.03 * k, 0.008 * k, 0);
  m.part = 8; m.color(body).push().translate(0, 0.16 * k, -0.13 * k).rotX(-0.7).taper(0, 0, 0, 0.08 * k, 0.04 * k, 0.04 * k, 0.02 * k, 0.07 * k, true, false).pop(); m.part = 0;
  m.color(body); m.part = 5; m.push().translate(-0.09 * k, 0.15 * k, 0).scale(0.35, 0.6, 1.2).ball(0, 0, 0, 0.09 * k, 0).pop(); m.part = 6; m.push().translate(0.09 * k, 0.15 * k, 0).scale(0.35, 0.6, 1.2).ball(0, 0, 0, 0.09 * k, 0).pop();
  m.part = 3; m.boxB(-0.17 * k, 0.17 * k, -0.02, 0.26 * k, 0.015, 0.13 * k); m.part = 4; m.boxB(0.17 * k, 0.17 * k, -0.02, 0.26 * k, 0.015, 0.13 * k);
  m.part = 1; m.color(beak).boxB(-0.035 * k, 0, 0.01, 0.04 * k, 0.07 * k, 0.04 * k); m.part = 2; m.boxB(0.035 * k, 0, 0.01, 0.04 * k, 0.07 * k, 0.04 * k); m.part = 0;
}
const DUCK_PIV = k => ({ 1: [0, 0.07 * k, 0], 2: [0, 0.07 * k, 0], 8: [0, 0.16 * k, -0.12 * k], 3: [-0.05 * k, 0.18 * k, 0], 4: [0.05 * k, 0.18 * k, 0], 5: [-0.09 * k, 0.15 * k, 0], 6: [0.09 * k, 0.15 * k, 0] });
prop('duck', { s: 0.45, band: 0, mover: 'scurry', bird: true, col: { r: 0.1, h: 0.3 }, snd: 'quack', anim: { kind: 7, piv: DUCK_PIV(1) }, build: m => buildDuck(m, '#f8f4ea', '#f8f4ea', '#ffa020', 1, false) });
prop('mallard', { s: 0.45, band: 0, mover: 'scurry', bird: true, col: { r: 0.1, h: 0.3 }, snd: 'quack', anim: { kind: 7, piv: DUCK_PIV(1) }, build: m => buildDuck(m, '#a08a6a', '#2f8a4a', '#ffc020', 1, false) });
prop('goose', { s: 0.8, band: 0, mover: 'scurry', bird: true, col: { r: 0.14, h: 0.55 }, snd: 'honk', anim: { kind: 7, piv: DUCK_PIV(1.4) }, build: m => buildDuck(m, '#f4f2ec', '#f4f2ec', '#ff8a20', 1.4, true) });
prop('duckling', { s: 0.16, band: 0, mover: 'scurry', col: { r: 0.04, h: 0.1 }, snd: 'squeak', anim: { kind: 2, piv: { 1: [0, 0.025, 0], 2: [0, 0.025, 0] } }, build(m) {
  m.color('#ffe050').push().translate(0, 0.05, 0).scale(1, 0.8, 1.3).ball(0, 0, 0, 0.035, 1).pop().ball(0, 0.09, 0.03, 0.025, 1);
  m.color('#ffa020').boxB(0, 0.082, 0.055, 0.018, 0.008, 0.025); m.color('#1b1f2e').ball(-0.012, 0.097, 0.048, 0.004, 0).ball(0.012, 0.097, 0.048, 0.004, 0);
  m.part = 1; m.color('#ffa020').boxB(-0.012, 0, 0, 0.012, 0.025, 0.012); m.part = 2; m.boxB(0.012, 0, 0, 0.012, 0.025, 0.012); m.part = 0;
} });
prop('bunny', { s: 0.36, band: 0, mover: 'scurry', col: { r: 0.08, h: 0.25 }, snd: 'squeak', anim: { kind: 2, piv: { 1: [0, 0.06, 0.06], 2: [0, 0.06, -0.06] } }, build(m) {
  const c = '#c8b4a0';
  m.color(c).ball(0, 0.1, -0.02, 0.08, 1, 0.9).ball(0, 0.17, 0.07, 0.05, 1);
  m.push().translate(-0.02, 0.24, 0.05).rotX(-0.2).scale(0.3, 1, 0.5).ball(0, 0, 0, 0.06, 0).pop().push().translate(0.02, 0.24, 0.05).rotX(-0.2).scale(0.3, 1, 0.5).ball(0, 0, 0, 0.06, 0).pop();
  m.color('#ffffff').ball(0, 0.11, -0.1, 0.03, 0); m.color('#1b1f2e').ball(-0.025, 0.185, 0.105, 0.008, 0).ball(0.025, 0.185, 0.105, 0.008, 0); m.color('#ff9aaa').ball(0, 0.17, 0.12, 0.008, 0);
  m.part = 1; m.color(c).boxB(-0.03, 0, 0.05, 0.025, 0.06, 0.03).boxB(0.03, 0, -0.06, 0.03, 0.05, 0.06); m.part = 2; m.boxB(0.03, 0, 0.05, 0.025, 0.06, 0.03).boxB(-0.03, 0, -0.06, 0.03, 0.05, 0.06); m.part = 0;
} });
prop('hedgehog', { s: 0.3, band: 0, mover: 'scurry', col: { r: 0.08, h: 0.14 }, snd: 'squeak', build(m) {
  m.color('#7a5a3a').ball(0, 0.07, -0.01, 0.08, 1, 0.8); m.color('#5a4028'); for (let i = 0; i < 10; i++) { const a = i * 2.4, y = 0.08 + (i % 3) * 0.02; m.push().translate(Math.cos(a) * 0.05, y, -0.01 + Math.sin(a) * 0.05).rotX(-0.5 + (i % 3) * 0.3).rotZ(Math.cos(a) * 0.6).cyl(0, 0, 0, 0.015, 0, 0.07, 3, false).pop(); }
  m.color('#e0c8a0').ball(0, 0.05, 0.07, 0.035, 1); m.color('#1b1f2e').ball(0, 0.05, 0.105, 0.01, 0).ball(-0.017, 0.065, 0.09, 0.006, 0).ball(0.017, 0.065, 0.09, 0.006, 0);
} });

// ---------- four legs: cows, sheep, pigs, goats, horses ----------
// each leg from its own hip: 1 front left, 2 front right, 5 back right (in step with 1), 6 back left; 8 the tail
const LEG4 = (h, zf, zb, tail) => ({ 1: [0, h, zf], 2: [0, h, zf], 5: [0, h, zb], 6: [0, h, zb], 8: tail });
function legs4(m, col, x, zf, zb, h, w, hoof) {
  for (const [p, lx, lz] of [[1, -x, zf], [2, x, zf], [5, x, zb], [6, -x, zb]]) {
    m.part = p; m.color(col).boxB(lx, 0, lz, w, h, w);
    if (hoof) m.color(hoof).boxB(lx, 0, lz, w * 1.08, h * 0.13, w * 1.08);
  }
  m.part = 0;
}
// a flat patch on the body's side or back (a cow's black patches)
const patch = (m, x, y, z, r, ax) => m.push().translate(x, y, z).scale(ax === 0 ? 0.12 : 1, ax === 1 ? 0.12 : 1, 1).ball(0, 0, 0, r, 1, ax === 1 ? 1 : 0.8).pop();
function buildCow(m, o) {
  const b = o.body, dk = o.patch || '#3a3432';
  legs4(m, b, 0.27, 0.62, -0.62, 0.8, 0.17, '#3a3432');
  m.color(b).taper(0, 0.74, 0, 0.8, 1.9, 0.74, 1.8, 0.72, true, true);
  if (o.patch) { m.color(o.patch); patch(m, -0.39, 1.12, 0.3, 0.26, 0); patch(m, 0.38, 1.02, -0.4, 0.3, 0); patch(m, 0.1, 1.46, -0.15, 0.3, 1); patch(m, -0.39, 1.0, -0.55, 0.18, 0); }
  m.color('#ffb0b8').ball(0, 0.72, -0.42, 0.19, 1, 0.6);
  m.color(b).boxB(0, 1.0, 1.0, 0.46, 0.5, 0.56);
  if (o.patch) m.color(o.patch).boxB(0.12, 1.25, 1.05, 0.24, 0.26, 0.48);
  m.color(o.nose || '#ffb0b8').boxB(0, 0.98, 1.3, 0.42, 0.28, 0.14); m.color('#5a3a3a').boxB(-0.09, 1.1, 1.371, 0.06, 0.05, 0.01).boxB(0.09, 1.1, 1.371, 0.06, 0.05, 0.01);
  m.color('#ffffff').ball(-0.2, 1.36, 1.16, 0.05, 0).ball(0.2, 1.36, 1.16, 0.05, 0); m.color('#1b1f2e').ball(-0.21, 1.36, 1.2, 0.025, 0).ball(0.21, 1.36, 1.2, 0.025, 0);
  m.color(b).boxB(-0.32, 1.38, 0.95, 0.2, 0.08, 0.1).boxB(0.32, 1.38, 0.95, 0.2, 0.08, 0.1);
  m.color('#efe2c0').push().translate(-0.17, 1.5, 0.98).rotZ(0.5).cyl(0, 0, 0, 0.04, 0.015, 0.16, 5, false).pop().push().translate(0.17, 1.5, 0.98).rotZ(-0.5).cyl(0, 0, 0, 0.04, 0.015, 0.16, 5, false).pop();
  m.part = 8; m.color(b).push().translate(0, 1.4, -0.9).rotX(Math.PI - 0.35).cyl(0, 0, 0, 0.03, 0.025, 0.7, 4, false).pop(); m.color(dk).ball(0, 0.76, -1.13, 0.07, 0, 1.4); m.part = 0;
}
const COW_PIV = k => LEG4(0.8 * k, 0.62 * k, -0.62 * k, [0, 1.4 * k, -0.9 * k]);
prop('cow', { s: 2.6, e: 1.7, band: 1, mover: 'scurry', col: { hx: 0.4, hz: 1.0, h: 1.55 }, snd: 'moo', anim: { kind: 2, piv: COW_PIV(1) }, build: m => buildCow(m, { body: '#f8f6f0', patch: '#2a2a2e' }) });
prop('cow2', { s: 2.6, e: 1.7, band: 1, mover: 'scurry', col: { hx: 0.4, hz: 1.0, h: 1.55 }, snd: 'moo', anim: { kind: 2, piv: COW_PIV(1) }, build: m => buildCow(m, { body: '#c08048', nose: '#f0d8c0' }) });
prop('calf', { s: 1.6, e: 1.0, band: 1, mover: 'scurry', col: { hx: 0.25, hz: 0.6, h: 0.95 }, snd: 'moo', anim: { kind: 2, piv: COW_PIV(0.6) }, build(m) { m.push().scale(0.6, 0.6, 0.6); buildCow(m, { body: '#f8f6f0', patch: '#a0603a' }); m.pop(); } });
function buildSheep(m, wool, face) {
  legs4(m, face, 0.16, 0.3, -0.3, 0.42, 0.08);
  m.color(wool).ball(0, 0.75, 0, 0.42, 1, 0.82);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; m.ball(Math.cos(a) * 0.3, 0.78 + (i % 2) * 0.08, Math.sin(a) * 0.36, 0.2, 0); }
  m.ball(0, 1.05, -0.05, 0.22, 0).ball(0, 0.7, -0.38, 0.2, 0);
  m.color(face).push().translate(0, 0.78, 0.48).rotX(0.35).boxB(0, -0.16, 0, 0.22, 0.32, 0.26).pop();
  m.color(face).boxB(-0.17, 0.85, 0.4, 0.16, 0.06, 0.08).boxB(0.17, 0.85, 0.4, 0.16, 0.06, 0.08);
  m.color(wool).ball(0, 0.92, 0.42, 0.1, 0); m.color('#ffffff').ball(-0.07, 0.8, 0.62, 0.028, 0).ball(0.07, 0.8, 0.62, 0.028, 0); m.color('#1b1f2e').ball(-0.07, 0.8, 0.645, 0.014, 0).ball(0.07, 0.8, 0.645, 0.014, 0);
  m.part = 8; m.color(wool).ball(0, 0.78, -0.45, 0.08, 0); m.part = 0;
}
const SHEEP_PIV = k => LEG4(0.42 * k, 0.3 * k, -0.3 * k, [0, 0.8 * k, -0.42 * k]);
prop('sheep', { s: 1.4, e: 1.0, band: 1, mover: 'scurry', col: { r: 0.4, h: 1.1 }, snd: 'baa', anim: { kind: 2, piv: SHEEP_PIV(1) }, build: m => buildSheep(m, '#f6f2e8', '#2a2d36') });
prop('sheep2', { s: 1.4, e: 1.0, band: 1, mover: 'scurry', col: { r: 0.4, h: 1.1 }, snd: 'baa', anim: { kind: 2, piv: SHEEP_PIV(1) }, build: m => buildSheep(m, '#3a3638', '#2a2d36') });
prop('lamb', { s: 0.8, band: 0, mover: 'scurry', col: { r: 0.22, h: 0.6 }, snd: 'baa', anim: { kind: 2, piv: SHEEP_PIV(0.55) }, build(m) { m.push().scale(0.55, 0.55, 0.55); buildSheep(m, '#fbf8f0', '#f0d0c0'); m.pop(); } });
function buildPig(m, k) {
  const c = '#ffa8b4';
  legs4(m, c, 0.2 * k, 0.4 * k, -0.4 * k, 0.32 * k, 0.12 * k, '#c87884');
  m.color(c).push().translate(0, 0.62 * k, 0).rotX(Math.PI / 2).translate(0, -0.6 * k, 0).cyl(0, 0, 0, 0.36 * k, 0.36 * k, 1.2 * k, 10, 'both').pop();
  m.ball(0, 0.62 * k, 0.55 * k, 0.33 * k, 1, 0.95).ball(0, 0.62 * k, -0.55 * k, 0.33 * k, 1, 0.95);
  m.color('#ff8a9a').cylZ(0, 0.58 * k, 0.9 * k, 0.13 * k, 0.12 * k, 8); m.color('#c85a6a').ball(-0.05 * k, 0.6 * k, 0.965 * k, 0.025 * k, 0).ball(0.05 * k, 0.6 * k, 0.965 * k, 0.025 * k, 0);
  m.color('#1b1f2e').ball(-0.14 * k, 0.76 * k, 0.8 * k, 0.03 * k, 0).ball(0.14 * k, 0.76 * k, 0.8 * k, 0.03 * k, 0);
  m.color(c).push().translate(-0.2 * k, 0.92 * k, 0.6 * k).rotX(0.5).rotZ(0.3).cyl(0, 0, 0, 0.1 * k, 0, 0.18 * k, 4, false).pop().push().translate(0.2 * k, 0.92 * k, 0.6 * k).rotX(0.5).rotZ(-0.3).cyl(0, 0, 0, 0.1 * k, 0, 0.18 * k, 4, false).pop();
  m.part = 8; m.color(c); for (let i = 0; i < 5; i++) { const a = i * 1.4; m.ball(Math.cos(a) * 0.05 * k, 0.7 * k + Math.sin(a) * 0.05 * k, -0.9 * k - i * 0.015 * k, 0.025 * k, 0); } m.part = 0;
}
const PIG_PIV = k => LEG4(0.32 * k, 0.4 * k, -0.4 * k, [0, 0.7 * k, -0.88 * k]);
prop('pig', { s: 1.5, e: 1.1, band: 1, mover: 'scurry', col: { hx: 0.36, hz: 0.85, h: 1.0 }, snd: 'oink', anim: { kind: 2, piv: PIG_PIV(1) }, build: m => buildPig(m, 1) });
prop('piglet', { s: 0.6, band: 0, mover: 'scurry', col: { r: 0.15, h: 0.42 }, snd: 'oink', anim: { kind: 2, piv: PIG_PIV(0.42) }, build: m => buildPig(m, 0.42) });
prop('goat', { s: 1.3, e: 0.9, band: 1, mover: 'scurry', col: { r: 0.3, h: 1.1 }, snd: 'baa', anim: { kind: 2, piv: LEG4(0.5, 0.32, -0.32, [0, 0.92, -0.42]) }, build(m) {
  const c = '#ece4d6';
  legs4(m, c, 0.13, 0.32, -0.32, 0.5, 0.08, '#5a4a3a');
  m.color(c).taper(0, 0.48, 0, 0.36, 0.95, 0.34, 0.9, 0.42, true, true);
  m.color(c).push().translate(0, 0.86, 0.48).rotX(-0.5).boxB(0, 0, 0, 0.16, 0.34, 0.18).pop().boxB(0, 1.06, 0.62, 0.2, 0.2, 0.3);
  m.color('#8a7a6a').push().translate(-0.06, 1.24, 0.56).rotX(-0.8).cyl(0, 0, 0, 0.03, 0.008, 0.22, 4, false).pop().push().translate(0.06, 1.24, 0.56).rotX(-0.8).cyl(0, 0, 0, 0.03, 0.008, 0.22, 4, false).pop();
  m.color('#c8bca8').boxB(0, 0.88, 0.72, 0.06, 0.14, 0.05); m.color('#1b1f2e').ball(-0.1, 1.14, 0.7, 0.018, 0).ball(0.1, 1.14, 0.7, 0.018, 0);
  m.color(c).boxB(-0.15, 1.12, 0.58, 0.12, 0.04, 0.06).boxB(0.15, 1.12, 0.58, 0.12, 0.04, 0.06);
  m.part = 8; m.color(c).push().translate(0, 0.9, -0.45).rotX(-0.8).cyl(0, 0, 0, 0.03, 0.01, 0.14, 4, false).pop(); m.part = 0;
} });
function buildHorse(m, c, mane, k) {
  legs4(m, c, 0.22 * k, 0.6 * k, -0.6 * k, 1.0 * k, 0.15 * k, '#3a3432');
  m.color(c).taper(0, 0.95 * k, 0, 0.6 * k, 1.75 * k, 0.56 * k, 1.65 * k, 0.6 * k, true, true);
  m.color(c).push().translate(0, 1.35 * k, 0.78 * k).rotX(0.55).boxB(0, 0, 0, 0.32 * k, 0.75 * k, 0.4 * k).pop();
  m.color(c).push().translate(0, 1.95 * k, 1.1 * k).rotX(1.15).boxB(0, 0, 0, 0.28 * k, 0.62 * k, 0.3 * k).pop();
  m.color(mane).push().translate(0, 1.5 * k, 0.64 * k).rotX(0.55).boxB(0, 0, -0.1 * k, 0.08 * k, 0.85 * k, 0.12 * k).pop();
  m.color('#1b1f2e').ball(-0.15 * k, 2.0 * k, 1.2 * k, 0.03 * k, 0).ball(0.15 * k, 2.0 * k, 1.2 * k, 0.03 * k, 0);
  m.color(c).cyl(-0.09 * k, 2.08 * k, 1.05 * k, 0.05 * k, 0, 0.18 * k, 4, false).cyl(0.09 * k, 2.08 * k, 1.05 * k, 0.05 * k, 0, 0.18 * k, 4, false);
  m.part = 8; m.color(mane).push().translate(0, 1.45 * k, -0.85 * k).rotX(Math.PI - 0.45).cyl(0, 0, 0, 0.09 * k, 0.04 * k, 0.85 * k, 5, false).pop(); m.part = 0;
}
const HORSE_PIV = k => LEG4(1.0 * k, 0.6 * k, -0.6 * k, [0, 1.45 * k, -0.85 * k]);
prop('horse', { s: 2.8, e: 1.9, band: 1, mover: 'scurry', col: { hx: 0.32, hz: 1.0, h: 2.2 }, snd: 'neigh', anim: { kind: 2, piv: HORSE_PIV(1) }, build: m => buildHorse(m, '#8a5a32', '#2a1f1a', 1) });
prop('horse2', { s: 2.8, e: 1.9, band: 1, mover: 'scurry', col: { hx: 0.32, hz: 1.0, h: 2.2 }, snd: 'neigh', anim: { kind: 2, piv: HORSE_PIV(1) }, build: m => buildHorse(m, '#f0ece4', '#c8c0b4', 1) });
prop('pony', { s: 1.9, e: 1.3, band: 1, mover: 'scurry', col: { hx: 0.22, hz: 0.7, h: 1.5 }, snd: 'neigh', anim: { kind: 2, piv: HORSE_PIV(0.68) }, build: m => buildHorse(m, '#d8a868', '#f4ecd8', 0.68) });
prop('donkey', { s: 2.0, e: 1.3, band: 1, mover: 'scurry', col: { hx: 0.24, hz: 0.72, h: 1.6 }, snd: 'neigh', anim: { kind: 2, piv: HORSE_PIV(0.72) }, build(m) {
  buildHorse(m, '#9a948c', '#4a4440', 0.72);
  m.color('#9a948c').push().translate(-0.09, 1.55, 0.7).rotX(-0.3).rotZ(0.25).scale(0.4, 1, 0.5).ball(0, 0, 0, 0.18, 0).pop().push().translate(0.09, 1.55, 0.7).rotX(-0.3).rotZ(-0.25).scale(0.4, 1, 0.5).ball(0, 0, 0, 0.18, 0).pop();
  m.color('#e8e4dc').push().translate(0, 1.4, 0.98).rotX(1.15).boxB(0, 0, 0, 0.21, 0.12, 0.22).pop();
} });
prop('deer', { s: 2.0, e: 1.3, band: 1, mover: 'scurry', col: { r: 0.3, h: 1.6 }, snd: 'squeak', anim: { kind: 2, piv: LEG4(0.75, 0.45, -0.45, [0, 1.1, -0.6]) }, build(m) {
  const c = '#b0784a';
  legs4(m, c, 0.15, 0.45, -0.45, 0.75, 0.08, '#3a3432');
  m.color(c).taper(0, 0.72, 0, 0.4, 1.3, 0.38, 1.2, 0.42, true, true);
  m.color(c).push().translate(0, 1.0, 0.55).rotX(0.45).boxB(0, 0, 0, 0.2, 0.55, 0.22).pop().boxB(0, 1.42, 0.78, 0.2, 0.22, 0.34);
  m.color('#ffffff').ball(0, 0.95, -0.62, 0.08, 0); for (let i = 0; i < 6; i++) m.ball(((i * 37) % 3 - 1) * 0.12, 1.15, -0.4 + i * 0.13, 0.03, 0);
  m.color('#1b1f2e').ball(-0.1, 1.5, 0.82, 0.02, 0).ball(0.1, 1.5, 0.82, 0.02, 0).ball(0, 1.44, 0.96, 0.03, 0);
  m.color('#8a6a4a'); for (const s of [-1, 1]) { m.push().translate(s * 0.07, 1.62, 0.7).rotZ(-s * 0.35).cyl(0, 0, 0, 0.02, 0.015, 0.42, 4, false).translate(0, 0.25, 0).rotZ(-s * 0.9).cyl(0, 0, 0, 0.015, 0.01, 0.18, 4, false).pop(); }
  m.part = 8; m.color(c).ball(0, 1.05, -0.65, 0.06, 0); m.part = 0;
} });
prop('fox', { s: 0.9, band: 0, mover: 'scurry', col: { r: 0.15, h: 0.4 }, snd: 'squeak', anim: { kind: 2, piv: LEG4(0.2, 0.18, -0.18, [0, 0.3, -0.25]) }, build(m) {
  const c = '#e87a30';
  legs4(m, '#2a2d36', 0.07, 0.18, -0.18, 0.2, 0.04);
  m.color(c).taper(0, 0.18, 0, 0.16, 0.5, 0.14, 0.44, 0.16, true, true);
  m.color(c).boxB(0, 0.26, 0.3, 0.16, 0.14, 0.16); m.color('#ffffff').boxB(0, 0.24, 0.41, 0.1, 0.06, 0.08); m.color('#1b1f2e').ball(0, 0.27, 0.455, 0.015, 0);
  m.color(c).cyl(-0.05, 0.33, 0.28, 0.035, 0, 0.09, 4, false).cyl(0.05, 0.33, 0.28, 0.035, 0, 0.09, 4, false);
  m.part = 8; m.color(c).push().translate(0, 0.28, -0.24).rotX(-2.0).cyl(0, 0, 0, 0.06, 0.04, 0.3, 6, false).pop(); m.color('#ffffff').ball(0, 0.18, -0.5, 0.045, 0); m.part = 0;
} });

// ---------- farmers ----------
prop('farmer', { s: 1.8, e: 1.05, band: 1, mover: 'walk', col: { r: 0.25, h: 1.8 }, snd: 'eek', anim: { kind: 1, piv: PERSON_PIV }, build: m => buildPerson(m, { shirt: '#d84a3a', legs: '#3a5a9a', straw: true }) });
prop('farmer2', { s: 1.8, e: 1.05, band: 1, mover: 'walk', col: { r: 0.25, h: 1.8 }, snd: 'eek', anim: { kind: 1, piv: PERSON_PIV }, build: m => buildPerson(m, { shirt: '#4a9a4a', legs: '#6a4a2a', cap: true }) });

// ---------- tractors and the like ----------
// (kind 3: part 6 the front wheels, part 7 the back ones, each turning on its own axle)
function buildTractor(m, body, o = {}) {
  m.mat = MAT.shiny; m.color(body).boxB(0, 0.75, 0.75, 0.9, 0.8, 1.6).boxB(0, 0.6, -0.4, 1.3, 0.6, 1.2); m.mat = 0;
  m.color('#2a2d36').boxB(0, 0.75, 1.56, 0.7, 0.55, 0.04);
  m.color('#ffe070').boxB(-0.3, 1.2, 1.56, 0.18, 0.12, 0.03).boxB(0.3, 1.2, 1.56, 0.18, 0.12, 0.03);
  m.color('#3a3f4c').cyl(0.32, 1.55, 1.1, 0.06, 0.06, 0.75, 6, false); m.color('#2a2d36').cyl(0.32, 2.3, 1.1, 0.07, 0.07, 0.06, 6, true);
  m.color(o.cab || body); for (const x of [-0.6, 0.6]) for (const z of [0.15, -0.95]) m.boxB(x, 1.2, z, 0.08, 1.3, 0.08);
  m.mat = MAT.shiny; m.color(o.cab || body).boxB(0, 2.5, -0.4, 1.4, 0.1, 1.35); m.mat = 0;
  m.color('#bfe0f0').boxB(0, 1.25, 0.16, 1.1, 1.1, 0.03).boxB(-0.61, 1.45, -0.4, 0.02, 0.8, 0.95).boxB(0.61, 1.45, -0.4, 0.02, 0.8, 0.95);
  m.color('#3a3f4c').boxB(0, 1.2, -0.45, 0.45, 0.5, 0.45); m.color('#2a2d36').boxB(0, 1.6, -0.1, 0.3, 0.05, 0.05);
  m.color(body).boxB(-0.82, 1.35, -0.85, 0.34, 0.08, 1.05).boxB(0.82, 1.35, -0.85, 0.34, 0.08, 1.05);
  m.part = 6; m.color('#2a2d36').cylX(-0.58, 0.42, 1.15, 0.42, 0.28, 12).cylX(0.58, 0.42, 1.15, 0.42, 0.28, 12); m.color(o.hub || '#ffd23a').cylX(-0.73, 0.42, 1.15, 0.2, 0.02, 8).cylX(0.73, 0.42, 1.15, 0.2, 0.02, 8);
  m.part = 7; m.color('#2a2d36').cylX(-0.82, 0.78, -0.85, 0.78, 0.42, 14).cylX(0.82, 0.78, -0.85, 0.78, 0.42, 14); m.color(o.hub || '#ffd23a').cylX(-1.04, 0.78, -0.85, 0.38, 0.02, 10).cylX(1.04, 0.78, -0.85, 0.38, 0.02, 10);
  m.color('#3a3f4c'); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; m.boxB(-0.82, 0.78 + Math.sin(a) * 0.76, -0.85 + Math.cos(a) * 0.76, 0.44, 0.08, 0.1).boxB(0.82, 0.78 + Math.sin(a) * 0.76, -0.85 + Math.cos(a) * 0.76, 0.44, 0.08, 0.1); }
  m.part = 0;
}
const TRACTOR_PIV = { 6: [0, 0.42, 1.15], 7: [0, 0.78, -0.85] };
prop('tractor', { s: 4.6, e: 3.0, band: 1, mover: 'scurry', col: { hx: 1.0, hz: 1.6, h: 2.6 }, snd: 'putt', anim: { kind: 3, piv: TRACTOR_PIV }, build: m => buildTractor(m, '#e8382f') });
prop('tractor2', { s: 4.6, e: 3.0, band: 1, mover: 'scurry', col: { hx: 1.0, hz: 1.6, h: 2.6 }, snd: 'putt', anim: { kind: 3, piv: TRACTOR_PIV }, build: m => buildTractor(m, '#3fa84a', { hub: '#ffd23a' }) });
prop('tractor3', { s: 4.6, e: 3.0, band: 1, mover: 'scurry', col: { hx: 1.0, hz: 1.6, h: 2.6 }, snd: 'putt', anim: { kind: 3, piv: TRACTOR_PIV }, build: m => buildTractor(m, '#3f7ad0', { hub: '#e8e8e8', cab: '#e8e8e8' }) });
// a combine harvester: the reel at the front turns (part 7), the big front wheels too (part 6)
prop('combine', { s: 10, e: 6.5, band: 2, mover: 'scurry', col: { hx: 2.4, hz: 3.6, h: 4.2 }, snd: 'putt', anim: { kind: 3, piv: { 6: [0, 0.85, 1.0], 7: [0, 1.2, 3.6] } }, build(m) {
  const g = '#3fa84a', y = '#ffd23a';
  m.mat = MAT.shiny; m.color(g).boxB(0, 0.9, -0.6, 2.6, 2.2, 4.4).boxB(0, 3.1, -1.2, 2.2, 0.9, 2.8); m.mat = 0;
  m.color(y).boxB(0, 0.9, -0.6, 2.62, 0.25, 4.42);
  m.color(g).boxB(0, 3.1, 1.0, 1.4, 0.1, 1.4); for (const x of [-0.65, 0.65]) for (const z of [0.4, 1.6]) m.boxB(x, 2.1, z, 0.08, 1.0, 0.08);
  m.color('#bfe0f0').boxB(0, 2.15, 1.65, 1.25, 0.9, 0.03).boxB(-0.66, 2.15, 1.0, 0.02, 0.9, 1.2).boxB(0.66, 2.15, 1.0, 0.02, 0.9, 1.2);
  m.color(g).boxB(0, 1.0, 1.2, 1.2, 1.1, 1.6);
  m.color(y).boxB(0, 0.3, 3.0, 5.6, 0.5, 1.2).boxB(-2.8, 0.3, 3.2, 0.1, 1.4, 1.6).boxB(2.8, 0.3, 3.2, 0.1, 1.4, 1.6);
  m.color('#9aa0aa'); for (let i = 0; i < 14; i++) m.boxB(-2.6 + i * 0.4, 0.3, 3.65, 0.06, 0.12, 0.3);
  m.color(g).push().translate(1.2, 3.4, -1.5).rotZ(-1.2).cyl(0, 0, 0, 0.18, 0.18, 2.6, 6, true).pop();
  m.part = 6; m.color('#2a2d36').cylX(-1.4, 0.85, 1.0, 0.85, 0.5, 14).cylX(1.4, 0.85, 1.0, 0.85, 0.5, 14); m.color(y).cylX(-1.66, 0.85, 1.0, 0.4, 0.02, 10).cylX(1.66, 0.85, 1.0, 0.4, 0.02, 10);
  m.part = 7; m.color(y); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; m.boxB(0, 1.2 + Math.sin(a) * 0.55, 3.6 + Math.cos(a) * 0.55, 5.2, 0.08, 0.08); } m.color('#9aa0aa').cylX(0, 1.2, 3.6, 0.1, 5.4, 6);
  m.part = 0; m.color('#2a2d36').cylX(-1.2, 0.55, -2.4, 0.55, 0.4, 12).cylX(1.2, 0.55, -2.4, 0.55, 0.4, 12);
} });
prop('pickup', { s: 4.8, e: 3.2, band: 1, mover: 'scurry', col: { hx: 0.95, hz: 2.4, h: 1.9 }, snd: 'honk', anim: { kind: 3, piv: { 6: [0, 0.36, 1.55], 7: [0, 0.36, -1.55] } }, build(m) {
  m.mat = MAT.shiny; m.color(WHITE, 1).boxB(0, 0.35, 0, 1.85, 0.6, 4.8).boxB(0, 0.95, 0.55, 1.8, 0.75, 1.6); m.mat = 0;
  m.color('#24324a').boxB(0, 1.05, 1.36, 1.6, 0.55, 0.03).boxB(-0.91, 1.1, 0.55, 0.02, 0.45, 1.3).boxB(0.91, 1.1, 0.55, 0.02, 0.45, 1.3).boxB(0, 1.1, -0.26, 1.6, 0.45, 0.02);
  m.color(WHITE, 1).boxB(-0.9, 0.95, -1.45, 0.06, 0.45, 1.9).boxB(0.9, 0.95, -1.45, 0.06, 0.45, 1.9).boxB(0, 0.95, -2.37, 1.8, 0.45, 0.06);
  m.color('#3a3f4c').boxB(0, 0.94, -1.45, 1.74, 0.03, 1.86); m.color('#e8c868').boxB(-0.35, 0.97, -1.7, 0.9, 0.4, 0.45); m.color('#9a6a3e').boxB(0.4, 0.97, -1.2, 0.5, 0.5, 0.5);
  m.color('#ffe070').boxB(-0.62, 0.62, 2.4, 0.3, 0.16, 0.02).boxB(0.62, 0.62, 2.4, 0.3, 0.16, 0.02); m.color('#ff4d5a').boxB(-0.75, 0.75, -2.41, 0.16, 0.2, 0.02).boxB(0.75, 0.75, -2.41, 0.16, 0.2, 0.02);
  m.color('#2a2d36'); m.part = 6; m.cylX(-0.86, 0.36, 1.55, 0.36, 0.26, 12).cylX(0.86, 0.36, 1.55, 0.36, 0.26, 12); m.part = 7; m.cylX(-0.86, 0.36, -1.55, 0.36, 0.26, 12).cylX(0.86, 0.36, -1.55, 0.36, 0.26, 12); m.part = 0;
} });
prop('quad', { s: 2.2, e: 1.4, band: 1, col: { hx: 0.55, hz: 0.95, h: 1.1 }, snd: 'putt', build(m) {
  m.mat = MAT.shiny; m.color('#e8382f').boxB(0, 0.45, 0, 0.8, 0.35, 1.5); m.mat = 0;
  m.color('#2a2d36').boxB(0, 0.8, -0.15, 0.4, 0.12, 0.6).boxB(0, 0.8, 0.5, 0.06, 0.4, 0.06).boxB(0, 1.15, 0.45, 0.7, 0.05, 0.05);
  m.color('#3a3f4c').boxB(0, 0.85, 0.75, 0.9, 0.05, 0.4).boxB(0, 0.85, -0.7, 0.9, 0.05, 0.4);
  m.color('#2a2d36'); for (const x of [-0.5, 0.5]) for (const z of [0.55, -0.55]) m.cylX(x, 0.3, z, 0.3, 0.25, 10);
} });
prop('trailer', { s: 4.6, e: 3.0, band: 1, col: { hx: 1.1, hz: 1.9, h: 2.2 }, snd: 'crunch', build(m) {
  m.color('#9a6a3e').boxB(0, 0.7, 0, 2.1, 0.12, 3.6); m.color('#8a5a32').boxB(-1.0, 0.82, 0, 0.1, 0.5, 3.6).boxB(1.0, 0.82, 0, 0.1, 0.5, 3.6).boxB(0, 0.82, -1.78, 2.1, 0.5, 0.1);
  m.color('#3a3f4c').boxB(0, 0.5, 2.2, 0.12, 0.12, 1.0);
  m.color('#e8c868'); for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) m.boxB(-0.5 + k * 1.0, 0.82 + i * 0.45, -1.2 + (i % 2) * 0.3, 0.95, 0.44, 1.0).boxB(-0.5 + k * 1.0, 0.82 + i * 0.45, 0.4 - (i % 2) * 0.3, 0.95, 0.44, 1.0);
  m.color('#2a2d36').cylX(-1.12, 0.45, 0, 0.45, 0.3, 12).cylX(1.12, 0.45, 0, 0.45, 0.3, 12);
} });

// ---------- hay, fences and farm things ----------
function buildBale(m, wrap) {
  m.color(wrap || '#e8c060').cylX(0, 0.75, 0, 0.75, 1.2, 12);
  if (!wrap) { m.color('#c89a40'); for (const x of [-0.601, 0.601]) for (const r of [0.25, 0.5]) m.push().translate(x, 0.75, 0).rotZ(Math.PI / 2).cyl(0, -0.01, 0, r, r, 0.02, 12, false).pop(); m.color('#d8ac48').cylX(0, 0.75, 0, 0.76, 0.12, 12); }
  else m.color('#ffffff').cylX(0, 0.75, 0, 0.76, 0.1, 12);
}
prop('bale', { s: 1.8, e: 1.3, band: 1, col: { hx: 0.6, hz: 0.75, h: 1.5 }, snd: 'crunch', build: m => buildBale(m) });
prop('balew', { s: 1.8, e: 1.3, band: 1, col: { hx: 0.6, hz: 0.75, h: 1.5 }, snd: 'squish', build: m => buildBale(m, '#e8ece4') });
prop('balestack', { s: 3.4, e: 2.4, band: 1, col: { hx: 1.5, hz: 0.5, h: 1.4 }, snd: 'crunch', build(m) {
  const rows = [[-1, 0, 1], [-0.5, 0.5], [0]];
  rows.forEach((r, i) => r.forEach(x => { m.color(i % 2 ? '#e0bc58' : '#e8c868').boxB(x, i * 0.46, 0, 0.98, 0.45, 0.95); m.color('#9a6a3a').boxB(x - 0.25, i * 0.46, 0, 0.03, 0.46, 0.96).boxB(x + 0.25, i * 0.46, 0, 0.03, 0.46, 0.96); }));
} });
prop('haystack', { s: 4.2, e: 3.0, band: 1, col: { r: 1.6, h: 3.4 }, snd: 'crunch', build(m) {
  m.color('#e0b850').cyl(0, 0, 0, 1.9, 1.7, 1.6, 10, false).ball(0, 1.6, 0, 1.7, 1, 1.05); m.color('#c89a40').cyl(0, 1.0, 0, 1.78, 1.76, 0.08, 10, false);
  m.color('#8a6a3a').cyl(0, 3.3, 0, 0.05, 0.05, 0.6, 4, false);
} });
prop('rail', { s: 1.4, e: 0.6, band: 1, col: { hx: 1.5, hz: 0.06, h: 1.1 }, snd: 'crunch', build(m) {
  m.color('#9a6a3e').boxB(-1.45, 0, 0, 0.12, 1.15, 0.12).boxB(1.45, 0, 0, 0.12, 1.15, 0.12).boxB(0, 0, 0, 0.1, 1.05, 0.1);
  m.color('#b4844e').boxB(0, 0.45, 0.06, 3.0, 0.1, 0.05).boxB(0, 0.85, 0.06, 3.0, 0.1, 0.05);
} });
prop('swall', { s: 1.3, e: 0.8, band: 1, col: { hx: 1.5, hz: 0.3, h: 0.85 }, snd: 'clank', build(m) {
  const g = ['#a8a296', '#9a9488', '#b4aea0', '#8e887c'];
  for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) { const w = 0.62 + ((k + r) % 3) * 0.05, x = -1.5 + (k + (r % 2) * 0.5) * 0.6 + w / 2 - 0.3; if (x > 1.25) continue; m.color(g[(k + r * 2) % 4]).boxB(Math.max(-1.2, x), r * 0.27, ((k + r) % 2) * 0.03, w, 0.28, 0.56 - r * 0.06); }
  m.color('#9a9488').boxB(0, 0.8, 0, 3.0, 0.08, 0.36); m.color('#6fb050').boxB(0.6, 0.86, 0.05, 0.5, 0.05, 0.2);
} });
prop('gate', { s: 1.5, e: 0.7, band: 1, col: { hx: 1.6, hz: 0.06, h: 1.15 }, snd: 'clank', build(m) {
  m.color('#9a6a3e').boxB(-1.65, 0, 0, 0.16, 1.3, 0.16).boxB(1.65, 0, 0, 0.16, 1.3, 0.16);
  m.color('#e8e2d4'); for (let i = 0; i < 5; i++) m.boxB(0, 0.2 + i * 0.22, 0, 3.1, 0.07, 0.05); m.push().translate(0, 0.2, 0).rotZ(0.3).boxB(0, 0, 0, 0.07, 1.0, 0.05).pop().boxB(-1.5, 0.15, 0, 0.08, 1.0, 0.05).boxB(1.5, 0.15, 0, 0.08, 1.0, 0.05);
} });
prop('trough', { s: 1.6, e: 1.0, band: 1, col: { hx: 0.8, hz: 0.3, h: 0.6 }, snd: 'clank', build(m) {
  m.mat = MAT.shiny; m.color('#9aa4b0').boxB(0, 0.1, 0, 1.6, 0.5, 0.6); m.mat = 0; m.color('#4f9ad8').boxB(0, 0.55, 0, 1.5, 0.02, 0.5); m.color('#6a727e').boxB(-0.7, 0, 0, 0.1, 0.12, 0.62).boxB(0.7, 0, 0, 0.1, 0.12, 0.62);
} });
prop('pump', { s: 1.3, e: 0.8, band: 1, col: { r: 0.15, h: 1.3 }, snd: 'clank', build(m) {
  m.color('#3f6a9a').cyl(0, 0, 0, 0.14, 0.12, 1.0, 8, true).cyl(0, 1.0, 0, 0.15, 0.1, 0.18, 8, true);
  m.push().translate(0, 0.75, 0.1).rotX(1.4).cyl(0, 0, 0, 0.04, 0.03, 0.3, 5, false).pop(); m.push().translate(0, 1.05, -0.05).rotX(-0.6).cyl(0, 0, 0, 0.025, 0.025, 0.55, 4, false).pop();
  m.color('#8a8a8a').cyl(0, 0, 0.35, 0.18, 0.15, 0.2, 8, true);
} });
prop('barrow', { s: 1.2, band: 0, col: { hx: 0.3, hz: 0.6, h: 0.65 }, snd: 'clank', build(m) {
  m.mat = MAT.shiny; m.color('#3fa050').taper(0, 0.3, 0.05, 0.4, 0.6, 0.62, 0.9, 0.3, false, true); m.mat = 0; m.color('#6a4a2a').boxB(0, 0.58, 0.05, 0.58, 0.02, 0.86);
  m.color('#3a3f4c').boxB(-0.22, 0.25, -0.45, 0.04, 0.04, 0.8).boxB(0.22, 0.25, -0.45, 0.04, 0.04, 0.8).boxB(-0.2, 0, -0.1, 0.04, 0.3, 0.04).boxB(0.2, 0, -0.1, 0.04, 0.3, 0.04);
  m.color('#2a2d36').cylX(0, 0.17, 0.45, 0.17, 0.08, 10);
} });
prop('scarecrow', { s: 2.4, e: 1.5, band: 1, col: { r: 0.2, h: 2.2 }, snd: 'flap', anim: { kind: 4 }, build(m) {
  m.color('#8a6a46').cyl(0, 0, 0, 0.05, 0.05, 2.1, 5, false).boxB(0, 1.45, 0, 1.6, 0.07, 0.07);
  m.color('#5a7ab0').taper(0, 1.0, 0, 0.5, 0.25, 0.6, 0.28, 0.55, true, true); m.color('#c84a3a').boxB(0, 1.38, 0, 1.3, 0.14, 0.2);
  for (const s of [-1, 1]) { m.color('#e8c060').push().translate(s * 0.68, 1.4, 0).rotZ(s * 0.5).cyl(0, 0, 0, 0.06, 0, 0.18, 4, false).pop(); }
  m.color('#e8d8a8').ball(0, 1.8, 0, 0.2, 1, 1.05); m.color('#2a2d36').boxB(-0.07, 1.84, 0.185, 0.05, 0.05, 0.02).boxB(0.07, 1.84, 0.185, 0.05, 0.05, 0.02).boxB(0, 1.72, 0.19, 0.14, 0.02, 0.02);
  m.color('#d8b060').cyl(0, 1.96, 0, 0.38, 0.38, 0.03, 10, true).cyl(0, 1.98, 0, 0.18, 0.15, 0.18, 8, true); m.color('#c84a3a').cyl(0, 2.0, 0, 0.185, 0.185, 0.04, 8, false);
  m.color('#e8c060').cyl(0, 0.95, 0, 0.12, 0, 0.2, 5, false);
  m.color('#2a2d36').push().translate(0.62, 1.62, 0.05).scale(1, 0.6, 0.8).ball(0, 0, 0, 0.1, 0).pop();
} });
prop('beehive', { s: 0.9, band: 0, col: { hx: 0.25, hz: 0.25, h: 0.8 }, snd: 'tink', build(m) {
  m.color('#8a6a46').boxB(0, 0, 0, 0.5, 0.15, 0.5); m.color('#f4f0e4').boxB(0, 0.15, 0, 0.46, 0.22, 0.46).boxB(0, 0.38, 0, 0.46, 0.22, 0.46); m.color('#e8e2d0').boxB(0, 0.37, 0, 0.48, 0.02, 0.48);
  m.color('#c8c0b0').push().translate(0, 0.6, 0).rotY(Math.PI / 4).cyl(0, 0, 0, 0.38, 0.05, 0.18, 4, true).pop(); m.color('#2a2d36').boxB(0, 0.17, 0.231, 0.14, 0.03, 0.01);
  m.color('#ffd23a').ball(0.15, 0.55, 0.3, 0.025, 0).ball(-0.2, 0.68, 0.18, 0.025, 0);
} });
prop('coop', { s: 2.6, e: 1.8, band: 1, col: { hx: 0.9, hz: 0.7, h: 1.9 }, snd: 'crunch', build(m) {
  m.color('#8a6a46'); for (const x of [-0.75, 0.75]) for (const z of [-0.55, 0.55]) m.boxB(x, 0, z, 0.08, 0.5, 0.08);
  m.color('#e8d8b8').boxB(0, 0.5, 0, 1.6, 0.85, 1.2); m.color('#c84a3a').push().translate(0, 1.35, 0).gable(0, 0, 0, 1.8, 1.45, 0.55).pop();
  m.color('#5a3a22').boxB(0.35, 0.55, 0.61, 0.32, 0.4, 0.02); m.color('#ffe0a0').boxB(-0.35, 0.8, 0.61, 0.3, 0.25, 0.02);
  m.color('#9a7a52').push().translate(0.35, 0, 1.1).rotX(-0.55).boxB(0, 0, -0.5, 0.34, 0.04, 1.0).pop();
} });
prop('kennel', { s: 1.4, e: 0.9, band: 1, col: { hx: 0.5, hz: 0.6, h: 1.1 }, snd: 'crunch', build(m) {
  m.color('#c84a3a').boxB(0, 0, 0, 0.95, 0.7, 1.1); m.color('#5a4a3a').push().translate(0, 0.7, 0).rotY(Math.PI / 2).gable(0, 0, 0, 1.25, 1.1, 0.42).pop();
  m.color('#2a2d36').boxB(0, 0, 0.551, 0.42, 0.5, 0.02); m.color('#ffffff').boxB(0, 0.6, 0.56, 0.3, 0.08, 0.01);
} });
prop('well', { s: 2.4, e: 1.6, band: 1, col: { r: 0.85, h: 2.4 }, snd: 'clank', build(m) {
  m.color('#a8a296').cyl(0, 0, 0, 0.85, 0.85, 0.8, 10, false); m.color('#3a4a5a').cyl(0, 0.79, 0, 0.7, 0.7, 0.02, 10, true);
  m.color('#9a948a'); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; m.boxB(Math.cos(a) * 0.82, 0.25 + (i % 2) * 0.3, Math.sin(a) * 0.82, 0.3, 0.12, 0.08); }
  m.color('#8a6a46').boxB(-0.8, 0.8, 0, 0.1, 1.3, 0.1).boxB(0.8, 0.8, 0, 0.1, 1.3, 0.1).cylX(0, 1.7, 0, 0.06, 1.7, 6); m.color('#5a4a3a').push().translate(0, 2.05, 0).rotY(Math.PI / 2).gable(0, 0, 0, 1.4, 2.0, 0.55).pop();
  m.color('#8a8e96').cyl(0, 1.0, 0, 0.12, 0.14, 0.2, 7, false);
} });
prop('logpile', { s: 1.7, e: 1.1, band: 1, col: { hx: 0.8, hz: 0.45, h: 0.9 }, snd: 'crunch', build(m) {
  [[-0.5, 0], [0, 0], [0.5, 0], [-0.25, 1], [0.25, 1], [0, 2]].forEach(([x, r]) => { m.color('#8a5a32').cylZ(x, 0.2 + r * 0.33, 0, 0.19, 0.9, 7); m.color('#e0c08a').cylZ(x, 0.2 + r * 0.33, 0.451, 0.15, 0.01, 7); });
} });
prop('signpost', { s: 2.4, e: 1.2, band: 1, col: { r: 0.08, h: 2.3 }, snd: 'crunch', build(m) {
  m.color('#e8e2d4').boxB(0, 0, 0, 0.1, 2.3, 0.1);
  for (const [y, a] of [[1.95, 0.3], [1.65, -1.2], [1.35, 2.4]]) m.push().translate(0, y, 0).rotY(a).color('#f4f0e4').boxB(0.42, 0, 0, 0.8, 0.18, 0.04).color('#3a3f4c').boxB(0.42, 0.07, 0.025, 0.6, 0.03, 0.01).pop();
} });
prop('reeds', { s: 1.3, e: 0.8, band: 1, soft: true, col: { r: 0.4, h: 1.3 }, snd: 'crunch', anim: { kind: 4 }, build(m) {
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.1 + (i % 3) * 0.13, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 0.9 + (i % 4) * 0.12; m.color('#5a9a40').cyl(x, 0, z, 0.02, 0.008, h, 3, false); if (i % 2) m.color('#7a4a2a').cyl(x, h * 0.75, z, 0.035, 0.035, 0.18, 5, true); }
} });
prop('greenhouse', { s: 6, e: 3.8, band: 1, col: { hx: 1.8, hz: 3.0, h: 2.8 }, snd: 'clank', build(m) {
  m.color('#e8ece8'); for (let i = 0; i < 6; i++) { const z = -2.9 + i * 1.16; m.boxB(-1.8, 0, z, 0.06, 1.8, 0.06).boxB(1.8, 0, z, 0.06, 1.8, 0.06); }
  m.mat = MAT.shiny; m.color('#c8e4ee').boxB(0, 0, 0, 3.55, 1.8, 5.8); m.push().translate(0, 1.8, 0).rotY(Math.PI / 2).gable(0, 0, 0, 5.9, 3.7, 1.0).pop(); m.mat = 0;
  m.color('#4fb040'); for (let i = 0; i < 5; i++) m.boxB(-1.2, 0.45, -2.3 + i * 1.15, 0.6, 0.5, 0.8).boxB(1.2, 0.45, -2.3 + i * 1.15, 0.6, 0.5, 0.8);
  m.color('#8a6a46').boxB(-1.2, 0, 0, 0.8, 0.45, 5.4).boxB(1.2, 0, 0, 0.8, 0.45, 5.4);
} });
prop('tunnel', { s: 12, e: 7, band: 2, col: { hx: 2.8, hz: 7.5, h: 3.0 }, snd: 'squish', build(m) {
  const n = 8, R = 2.9, L = 15;
  m.color('#eef2ee'); for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI, a1 = (i + 1) / n * Math.PI, p = a => [Math.cos(a) * R, Math.sin(a) * R]; const [x0, y0] = p(a0), [x1, y1] = p(a1); m.quad([x1, y1, L / 2], [x0, y0, L / 2], [x0, y0, -L / 2], [x1, y1, -L / 2]); }
  m.color('#d8e0d8'); for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI, a1 = (i + 1) / n * Math.PI; m.tri([0, 0, L / 2], [Math.cos(a0) * R, Math.sin(a0) * R, L / 2], [Math.cos(a1) * R, Math.sin(a1) * R, L / 2]); m.tri([0, 0, -L / 2], [Math.cos(a1) * R, Math.sin(a1) * R, -L / 2], [Math.cos(a0) * R, Math.sin(a0) * R, -L / 2]); }
  m.color('#3a4a3a').boxB(0, 0, L / 2 + 0.01, 1.2, 2.0, 0.02);
  m.color('#b4bcb4'); for (let i = 0; i < 6; i++) { const z = -L / 2 + i * L / 5; for (let k = 0; k < n; k++) { const a = (k + 0.5) / n * Math.PI; m.boxB(Math.cos(a) * R * 1.005, Math.sin(a) * R * 1.005 - 0.03, z, 0.08, 0.08, 0.1); } }
} });
// a farm windpump: its fan turns (kind 9, part 1)
prop('windpump', { s: 9, e: 4.5, band: 1, col: { r: 0.9, h: 9 }, snd: 'clank', anim: { kind: 9, piv: { 1: [0, 8.6, 0.55] } }, build(m) {
  m.color('#9aa0aa'); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m.push().translate(x * 1.1, 0, z * 1.1).rotX(-z * 0.12).rotZ(x * 0.12).cyl(0, 0, 0, 0.06, 0.05, 8.4, 4, false).pop();
  for (let i = 0; i < 4; i++) { const y = 1.5 + i * 1.8, w = 2.2 * (1 - y / 9.5); m.boxB(0, y, w / 2, w, 0.05, 0.05).boxB(0, y, -w / 2, w, 0.05, 0.05).boxB(w / 2, y, 0, 0.05, 0.05, w).boxB(-w / 2, y, 0, 0.05, 0.05, w); }
  m.color('#8a8e96').boxB(0, 8.4, -0.2, 0.3, 0.35, 1.0); m.color('#c84a3a').push().translate(0, 8.6, -1.6).boxB(0, -0.6, 0, 0.04, 1.2, 1.6).pop().boxB(0, 8.55, -0.9, 0.05, 0.05, 1.3);
  m.part = 1; m.color('#e8e2d4'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; m.push().translate(0, 8.6, 0.55).rotZ(a).boxB(0.85, -0.12, 0, 1.4, 0.24, 0.03).pop(); } m.color('#8a8e96').cylZ(0, 8.6, 0.55, 0.15, 0.2, 8); m.part = 0;
} });
// a wind turbine on the hills: blades turning (kind 9, part 1)
prop('turbine', { s: 46, e: 26, band: 2, col: { r: 1.8, h: 52 }, snd: 'crumble', anim: { kind: 9, piv: { 1: [0, 50, 2.6] } }, build(m) {
  m.mat = MAT.shiny; m.color('#f4f6f8').cyl(0, 0, 0, 1.7, 0.95, 49, 10, false); m.boxB(0, 48.6, -0.5, 2.0, 2.2, 5.6); m.mat = 0;
  m.color('#dfe4ea').cyl(0, 0, 0, 2.2, 2.2, 1.0, 10, true);
  m.part = 1; m.mat = MAT.shiny; m.color('#f4f6f8').push().translate(0, 50, 2.6).rotX(Math.PI / 2).cyl(0, -0.5, 0, 0.9, 0.2, 1.6, 8, true).pop();
  for (let i = 0; i < 3; i++) m.push().translate(0, 50, 2.7).rotZ(i / 3 * TAU).taper(0, 0.6, 0, 1.3, 0.35, 0.4, 0.12, 23, true, false).pop();
  m.mat = 0; m.part = 0;
} });

// ---------- crops in rows: the goo rolls through them until it can eat them ----------
// a leaf blade, two-sided (back faces are culled): up and out from its stalk, then drooping to the tip
function blade(m, x, y, z, yaw, w, l1, l2, pitch, droop) {
  m.push().translate(x, y, z).rotY(yaw).rotX(pitch);
  const a = [-w / 2, 0, 0], b = [w / 2, 0, 0], c = [w * 0.4, l1, 0], d = [-w * 0.4, l1, 0];
  m.quad(a, b, c, d).quad(d, c, b, a);
  m.translate(0, l1, 0).rotX(droop);
  const e = [-w * 0.4, 0, 0], f = [w * 0.4, 0, 0], t = [0, l2, 0];
  m.tri(e, f, t).tri(t, f, e);
  m.pop();
}
// (a field is many of these, so they stay light: about 350 triangles a row)
prop('cornrow', { s: 2.4, e: 1.4, band: 1, soft: true, col: { hx: 1.5, hz: 0.2, h: 2.2 }, snd: 'crunch', anim: { kind: 4 }, build(m) {
  for (let i = 0; i < 7; i++) {
    const x = -1.3 + i * 0.43 + ((i * 7) % 3 - 1) * 0.04, z = ((i * 5) % 3 - 1) * 0.06, h = 2.0 + (i % 3) * 0.12;
    m.color('#6ab040').cyl(x, 0, z, 0.035, 0.022, h, 4, false);
    m.color(i % 2 ? '#5aa838' : '#4f9e34');
    for (let k = 0; k < 5; k++) blade(m, x, 0.3 + k * 0.3, z, k * 2.4 + i * 0.9, 0.16, 0.52 - k * 0.05, 0.5 - k * 0.05, 0.6, 1.0);
    m.color('#ffd84a').push().translate(x + 0.05, 1.0, z).rotZ(-0.35).cyl(0, 0, 0, 0.045, 0.03, 0.22, 5, true).pop();
    m.color('#8ac860'); blade(m, x + 0.04, 0.98, z, 1.57, 0.1, 0.2, 0.1, 0.35, 0.3);
    m.color('#e8c868').cyl(x, h, z, 0.04, 0, 0.28, 4, false);
  }
} });
prop('sunrow', { s: 2.2, e: 1.3, band: 1, soft: true, col: { hx: 1.5, hz: 0.25, h: 2.0 }, snd: 'crunch', anim: { kind: 4 }, build(m) {
  for (let i = 0; i < 4; i++) {
    const x = -1.1 + i * 0.73, h = 1.7 + (i % 2) * 0.2;
    m.color('#5aa838').cyl(x, 0, 0, 0.035, 0.025, h, 4, false);
    for (let k = 0; k < 2; k++) m.push().translate(x, 0.6 + k * 0.5, 0).rotY(k * 3.1).rotX(1.1).scale(1, 1, 0.3).ball(0, 0.12, 0, 0.13, 0).pop();
    m.push().translate(x, h, 0.04).rotX(1.25);
    m.color('#ffd21f'); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; m.push().rotY(a).boxB(0, -0.01, 0.2, 0.08, 0.02, 0.16).pop(); }
    m.color('#6a3a1a').cyl(0, 0, 0, 0.14, 0.14, 0.05, 9, true);
    m.pop();
  }
} });

// ---------- trees of the farm: orchards, oaks in the hedgerows, poplars down the lanes, willows by the ponds ----------
function buildFruitTree(m, leaf, fruit) {
  m.color('#7a5a3a').cyl(0, 0, 0, 0.18, 0.13, 1.6, 6, false);
  for (let i = 0; i < 3; i++) m.push().translate(0, 1.4, 0).rotY(i * 2.1).rotX(0.6).cyl(0, 0, 0, 0.09, 0.06, 1.1, 5, false).pop();
  m.mat = MAT.leaves; m.color(leaf).ball(0, 2.5, 0, 1.6, 1, 0.82); m.color(leaf.map(v => v * 1.08)).ball(0.6, 2.9, 0.3, 0.95, 1).ball(-0.6, 2.8, -0.3, 1.0, 1); m.mat = 0;
  if (fruit) { m.color(fruit); for (let i = 0; i < 14; i++) { const a = i * 2.39, y = 2.0 + (i % 5) * 0.3, r = 1.45 * Math.sqrt(Math.max(0.2, 1 - ((y - 2.5) / 1.4) ** 2)); m.ball(Math.cos(a) * r, y, Math.sin(a) * r, 0.1, 0); } }
}
prop('appletree', { s: 4.6, e: 3.0, band: 1, col: { r: 0.2, h: 4.0 }, snd: 'crunch', anim: { kind: 4 }, build: m => buildFruitTree(m, hexToRgb('#4cb84a'), '#ff3a3a') });
prop('peartree', { s: 4.6, e: 3.0, band: 1, col: { r: 0.2, h: 4.0 }, snd: 'crunch', anim: { kind: 4 }, build: m => buildFruitTree(m, hexToRgb('#5ac050'), '#e8e050') });
prop('blossom', { s: 4.6, e: 3.0, band: 1, col: { r: 0.2, h: 4.0 }, snd: 'crunch', anim: { kind: 4 }, build: m => buildFruitTree(m, hexToRgb('#ffb4d0'), '#ffffff') });
function buildOak(m) {
  m.color('#7a5a3a').cyl(0, 0, 0, 0.75, 0.5, 5.5, 8, false);
  for (let i = 0; i < 5; i++) m.push().translate(0, 4.5, 0).rotY(i * 1.26).rotX(0.85).cyl(0, 0, 0, 0.35, 0.18, 4.2, 6, false).pop();
  m.mat = MAT.leaves; m.color('#3fa045').ball(0, 8.5, 0, 5.2, 1, 0.75); m.color('#4ab04e').ball(3.0, 9.6, 1.4, 3.4, 1).ball(-3.2, 9.2, -1.2, 3.6, 1).ball(0.4, 10.8, -0.8, 3.0, 1); m.mat = 0;
}
prop('oak', { s: 11, e: 6.5, band: 2, col: { r: 0.7, h: 12 }, snd: 'crunch', build: buildOak });
prop('poplar', { s: 9, e: 4.5, band: 1, col: { r: 0.3, h: 10 }, snd: 'crunch', anim: { kind: 4 }, build(m) {
  m.color('#7a6a4a').cyl(0, 0, 0, 0.28, 0.12, 2.5, 6, false); m.mat = MAT.leaves; m.color('#4ab04a').ball(0, 5.6, 0, 1.4, 1, 3.1); m.color('#58bc52').ball(0.3, 6.4, 0.2, 0.9, 1, 2.8); m.mat = 0;
} });
prop('willow', { s: 8, e: 4.6, band: 1, col: { r: 0.45, h: 7 }, snd: 'crunch', anim: { kind: 4 }, build(m) {
  m.color('#7a6a4a').cyl(0, 0, 0, 0.45, 0.32, 3.2, 7, false); m.mat = MAT.leaves; m.color('#8ac850').ball(0, 5.0, 0, 3.2, 1, 0.6);
  m.color('#7abf48'); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; m.push().translate(Math.cos(a) * 2.9, 1.5, Math.sin(a) * 2.9).cyl(0, 0, 0, 0.35, 0.55, 3.6, 5, false).pop(); } m.mat = 0;
} });

// a hedge, 3 m of it: lumpy, leafy, a little uneven along its top
prop('hedge', { s: 1.8, e: 1.2, band: 1, col: { hx: 1.5, hz: 0.45, h: 1.5 }, snd: 'crunch', build(m) {
  m.mat = MAT.leaves; m.color('#3f9a3e').boxB(0, 0, 0, 3.0, 1.25, 0.85);
  for (let i = 0; i < 4; i++) m.color(i % 2 ? '#47a845' : '#3a923a').ball(-1.15 + i * 0.77, 1.2 + (i % 3) * 0.06, (i % 2 - 0.5) * 0.12, 0.5, 0, 0.7);
  m.mat = 0;
} });
far('hedge', m => { m.mat = MAT.leaves; m.color('#3f9a3e').boxB(0, 0, 0, 3.0, 1.45, 0.85); m.mat = 0; });

// ---------- farm buildings ----------
// a barn: walls, a gambrel roof (steep low, shallow high), white trim, big doors in the front gable and a hayloft door
function buildBarn(m, w, d, h, rh, wall, roof) {
  m.color(wall).boxB(0, 0, 0, w, h, d);
  const ov = 0.05 * w, z0 = -d / 2 - ov, z1 = d / 2 + ov, t = 0.025 * w;
  const pr = [[-w / 2 - ov, h - 0.05 * h], [-w * 0.36, h + rh * 0.62], [0, h + rh], [w * 0.36, h + rh * 0.62], [w / 2 + ov, h - 0.05 * h]];
  m.color(roof); for (let i = 0; i < 4; i++) { const a = pr[i], b = pr[i + 1]; m.quad([a[0], a[1], z1], [b[0], b[1], z1], [b[0], b[1], z0], [a[0], a[1], z0]); }
  m.color('#4a4448'); for (let i = 0; i < 4; i++) { const a = pr[i], b = pr[i + 1], dy = rh * 0.03; m.quad([b[0], b[1] - dy, z1], [a[0], a[1] - dy, z1], [a[0], a[1] - dy, z0], [b[0], b[1] - dy, z0]); }
  const g = [[-w / 2, h], [-w * 0.345, h + rh * 0.6], [0, h + rh * 0.96], [w * 0.345, h + rh * 0.6], [w / 2, h]];
  m.color(wall);
  for (let i = 1; i < 4; i++) { m.tri([g[0][0], g[0][1], d / 2], [g[i + 1][0], g[i + 1][1], d / 2], [g[i][0], g[i][1], d / 2]); m.tri([g[0][0], g[0][1], -d / 2], [g[i][0], g[i][1], -d / 2], [g[i + 1][0], g[i + 1][1], -d / 2]); }
  m.color('#ffffff');
  for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) m.boxB(x, 0, z, t, h, t);
  for (const zs of [1, -1]) for (let i = 0; i < 4; i++) { const a = g[i], b = g[i + 1], cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, L = Math.hypot(b[0] - a[0], b[1] - a[1]); m.push().translate(cx, cy, zs * (d / 2 + t / 2)).rotZ(Math.atan2(b[1] - a[1], b[0] - a[0])).box(0, 0, 0, L + t, t, t).pop(); }
  // the doors: a pair, white-framed with white crosses
  const dw = w * 0.42, dh = h * 0.74, fz = d / 2 + 0.02;
  m.color('#8a2a22').boxB(0, 0, fz, dw, dh, 0.04);
  m.color('#ffffff').boxB(0, dh, fz + 0.03, dw + t, t, 0.04).boxB(-dw / 2, 0, fz + 0.03, t, dh, 0.04).boxB(dw / 2, 0, fz + 0.03, t, dh, 0.04).boxB(0, 0, fz + 0.03, t * 0.6, dh, 0.04);
  for (const s of [-1, 1]) { const cx = s * dw / 4, L = Math.hypot(dw / 2, dh); for (const k of [1, -1]) m.push().translate(cx, dh / 2, fz + 0.04).rotZ(k * Math.atan2(dh, dw / 2)).box(0, 0, 0, L * 0.98, t * 0.6, 0.03).pop(); }
  m.color('#8a2a22').boxB(0, h * 0.88, fz, w * 0.17, rh * 0.42, 0.04); m.color('#ffffff').boxB(0, h * 0.88 + rh * 0.42, fz + 0.03, w * 0.17 + t, t, 0.04).boxB(-w * 0.085, h * 0.88, fz + 0.03, t, rh * 0.42, 0.04).boxB(w * 0.085, h * 0.88, fz + 0.03, t, rh * 0.42, 0.04);
  // windows down the sides
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const z = -d * 0.3 + i * d * 0.3; m.color('#ffffff').boxB(s * (w / 2 + 0.02), h * 0.45, z, 0.04, h * 0.3, w * 0.12); m.color('#3a3438').boxB(s * (w / 2 + 0.04), h * 0.48, z, 0.03, h * 0.24, w * 0.09); }
}
prop('barn', { heavy: true, s: 14, e: 9, band: 2, col: { hx: 5, hz: 7, h: 9.4 }, snd: 'crumble', build: m => buildBarn(m, 10, 14, 5.6, 3.8, '#c8382f', '#4a4a52') });
prop('barn2', { heavy: true, s: 12, e: 7.5, band: 2, col: { hx: 4.2, hz: 6, h: 8 }, snd: 'crumble', build: m => buildBarn(m, 8.4, 12, 4.8, 3.2, '#9a7a5a', '#6a3a32') });
prop('stable', { heavy: true, s: 11, e: 7, band: 2, col: { hx: 7, hz: 2.5, h: 4.4 }, snd: 'crumble', build(m) {
  m.color('#b48a5a').boxB(0, 0, 0, 14, 3.0, 5); m.color('#6a3a32').gable(0, 3.0, 0, 14.6, 5.8, 1.5);
  for (let i = 0; i < 5; i++) { const x = -5.6 + i * 2.8; m.color('#7a4a2a').boxB(x, 0, 2.52, 1.3, 1.2, 0.04); m.color('#2a2420').boxB(x, 1.2, 2.51, 1.3, 1.1, 0.03); m.color('#ffffff').boxB(x, 2.3, 2.53, 1.42, 0.1, 0.04).boxB(x - 0.68, 0, 2.53, 0.1, 2.4, 0.04).boxB(x + 0.68, 0, 2.53, 0.1, 2.4, 0.04); }
  m.color('#5a4a3a').boxB(0, 4.4, 0, 1.2, 0.8, 1.2); m.color('#6a3a32').push().translate(0, 5.2, 0).gable(0, 0, 0, 1.5, 1.5, 0.6).pop();
} });
prop('silo', { heavy: true, s: 16, e: 9, band: 2, col: { r: 2.6, h: 17 }, snd: 'crumble', build(m) {
  m.mat = MAT.shiny; m.color('#cfd6de').cyl(0, 0, 0, 2.6, 2.6, 14.5, 12, false); m.color('#3f7ad0').ball(0, 14.5, 0, 2.62, 1, 0.75); m.mat = 0;
  m.color('#aab2bc'); for (let i = 1; i < 6; i++) m.cyl(0, i * 2.4, 0, 2.63, 2.63, 0.15, 12, false);
  m.color('#8a929c'); m.boxB(-0.35, 0, 2.66, 0.06, 15, 0.06).boxB(0.35, 0, 2.66, 0.06, 15, 0.06); for (let i = 0; i < 30; i++) m.boxB(0, 0.3 + i * 0.5, 2.66, 0.7, 0.04, 0.04);
} });
prop('grainbin', { heavy: true, s: 8.5, e: 5, band: 1, col: { r: 3.0, h: 7.2 }, snd: 'clank', build(m) {
  m.mat = MAT.shiny; m.color('#d8dee4').cyl(0, 0, 0, 3.0, 3.0, 4.8, 14, false); m.color('#c4ccd4').cyl(0, 4.8, 0, 3.15, 0.4, 2.0, 14, true); m.mat = 0;
  m.color('#b4bcc4'); for (let i = 0; i < 7; i++) m.cyl(0, 0.35 + i * 0.65, 0, 3.02, 3.02, 0.08, 14, false);
  m.color('#9aa2ac').cyl(0, 6.8, 0, 0.45, 0.45, 0.5, 8, true); m.color('#3a3f4c').boxB(0, 0, 3.02, 1.2, 1.6, 0.04);
} });

// ---------- the landmarks: from a hay-bale cow at the harvest fair to the great chalk hill ----------
prop('lm_haycow', { s: 70, e: 42, band: 2, landmark: true, col: { hx: 11, hz: 24, h: 30 }, snd: 'crunch', build(m) {
  const st = '#e8c060', dk = '#c89a40';
  m.color('#d8b458').cyl(0, 0, 0, 22, 22, 0.3, 12, true);
  for (const x of [-6, 6]) for (const z of [-11, 11]) for (let i = 0; i < 3; i++) { m.color(i % 2 ? '#e0b850' : st).boxB(x, i * 3.4, z, 6, 3.4, 6); m.color('#9a6a3a').boxB(x, i * 3.4 + 1.6, z, 6.05, 0.25, 6.05); }
  m.color(st).cylZ(0, 20, 0, 11, 30, 14); m.color(dk); for (const z of [-15.01, 15.01]) for (const r of [3.5, 7]) m.push().translate(0, 20, z).rotX(Math.PI / 2).cyl(0, -0.1, 0, r, r, 0.2, 14, false).pop();
  m.color('#2a2a2e'); patch(m, -10.4, 23, 4, 4.5, 0); patch(m, 10.4, 19, -6, 5, 0); patch(m, 2, 30.6, -2, 5, 1); patch(m, -10.6, 17, -9, 3, 0);
  m.color(st).boxB(0, 15, 19, 10, 10, 9); m.color('#9a6a3a').boxB(0, 19.5, 19, 10.05, 0.3, 9.05);
  m.color('#ffb0b8').boxB(0, 14.5, 24, 9.5, 5.5, 1.6); m.color('#5a3a3a').boxB(-2.2, 17, 24.85, 1.5, 1.2, 0.1).boxB(2.2, 17, 24.85, 1.5, 1.2, 0.1);
  m.push().translate(0, 22, 23.5).rotX(Math.PI / 2); m.color('#ffffff').cyl(-3, 0, 0, 1.5, 1.5, 0.15, 10, true).cyl(3, 0, 0, 1.5, 1.5, 0.15, 10, true); m.color('#1b1f2e').cyl(-3, 0.15, 0.2, 0.8, 0.8, 0.12, 8, true).cyl(3, 0.15, 0.2, 0.8, 0.8, 0.12, 8, true); m.pop();
  m.color(st).boxB(-6.5, 22, 18, 3, 1.6, 2.5).boxB(6.5, 22, 18, 3, 1.6, 2.5);
  m.color('#f4ead0').push().translate(-3.5, 25, 17).rotZ(0.6).cyl(0, 0, 0, 0.9, 0.2, 4, 6, false).pop().push().translate(3.5, 25, 17).rotZ(-0.6).cyl(0, 0, 0, 0.9, 0.2, 4, 6, false).pop();
  m.color('#e8383a').push().translate(0, 13.5, 17).rotX(0.4).boxB(0, -2.5, 0, 9, 2.5, 7).pop();
  m.color(dk).push().translate(0, 26, -15).rotX(Math.PI - 0.35).cyl(0, 0, 0, 0.6, 0.5, 13, 6, false).pop(); m.color(st).ball(0, 13.6, -19.6, 1.8, 1, 1.4);
} });
prop('lm_barn', { heavy: true, s: 90, e: 54, band: 2, landmark: true, col: { hx: 30, hz: 42, h: 62 }, snd: 'crumble', build(m) {
  buildBarn(m, 60, 84, 34, 26, '#d0382f', '#4a4a52');
  m.color('#ffffff').boxB(0, 59.5, 0, 7, 6, 7); m.color('#4a4a52').push().translate(0, 65.5, 0).rotY(Math.PI / 4).cyl(0, 0, 0, 6, 0, 4.5, 4, false).pop();
  m.color('#3a3438').boxB(0, 61, 3.51, 3, 3, 0.1).boxB(3.51, 61, 0, 0.1, 3, 3);
  m.mat = MAT.shiny; m.color('#ffc21f').cyl(0, 70, 0, 0.25, 0.25, 5, 5, false); m.push().translate(0, 75.5, 0).scale(5, 5, 5); buildHen(m, '#ffc21f', '#ffc21f', 3); m.pop(); m.mat = 0;
} });
prop('lm_wtower', { s: 110, e: 64, band: 2, landmark: true, col: { r: 24, h: 104 }, snd: 'clank', build(m) {
  const leg = '#9aa4b0', R = 16;
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; m.color(leg).push().translate(Math.cos(a) * R, 0, Math.sin(a) * R).rotZ(Math.cos(a) * 0.06).rotX(-Math.sin(a) * 0.06).cyl(0, 0, 0, 1.4, 1.1, 72, 8, false).pop(); }
  for (let k = 0; k < 3; k++) { const y = 16 + k * 18, r = R - y * 0.06; m.color('#8a949e'); for (let i = 0; i < 6; i++) { const a0 = i / 6 * TAU, a1 = (i + 1) / 6 * TAU, x0 = Math.cos(a0) * r, z0 = Math.sin(a0) * r, x1 = Math.cos(a1) * r, z1 = Math.sin(a1) * r, L = Math.hypot(x1 - x0, z1 - z0); m.push().translate((x0 + x1) / 2, y, (z0 + z1) / 2).rotY(-Math.atan2(z1 - z0, x1 - x0)).box(0, 0, 0, L, 0.8, 0.8).pop(); } }
  m.color('#3f7ad0').cyl(0, 0, 0, 1.3, 1.3, 74, 8, false);
  m.color('#f8f6f0').cyl(0, 72, 0, 24, 24, 18, 18, false).ball(0, 90, 0, 24, 2, 0.32); m.push().translate(0, 72, 0).scale(1, -1, 1); m.color('#f8f6f0').ball(0, 0, 0, 24, 2, 0.3); m.pop();
  m.color('#e8e4d8').ball(0, 72.2, 0, 23.9, 2, -0.3);
  m.color('#2a2a2e'); for (let i = 0; i < 9; i++) { const a = i * 2.39 + 0.2, y = 76 + (i % 3) * 5; m.push().translate(Math.cos(a) * 24, y, Math.sin(a) * 24).rotY(-a).scale(0.1, 1, 1).ball(0, 0, 0, 4 + (i % 3), 1, 0.8).pop(); }
  m.color('#8a949e').cyl(0, 71.5, 0, 26, 26, 0.8, 18, true); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; m.cyl(Math.cos(a) * 25.6, 72.3, Math.sin(a) * 25.6, 0.2, 0.2, 2.2, 4, false); }
  m.color('#e8383a').cyl(0, 97.6, 0, 3.5, 0.4, 5, 10, true); m.ball(0, 103, 0, 1.2, 1);
} });
prop('lm_church', { s: 130, e: 76, band: 2, landmark: true, col: { hx: 16, hz: 46, h: 118 }, snd: 'crumble', build(m) {
  const st = '#e4dccc', rf = '#5a6274', dk = '#2a3040';
  m.color(st).boxB(0, 0, -12, 28, 26, 62); m.color(rf).push().translate(0, 26, -12).rotY(Math.PI / 2).gable(0, 0, 0, 64, 31, 14).pop();
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const z = -36 + i * 12; m.color(dk).boxB(s * 14.05, 7, z, 0.2, 12, 4); m.ball(s * 14.05, 19, z, 2, 0, 1); m.color('#c8bca8').boxB(s * 14.1, 6.5, z, 0.25, 0.6, 5); }
  m.color(st).boxB(0, 0, 27, 18, 64, 18); m.color('#d4ccbc'); for (let i = 1; i < 4; i++) m.boxB(0, i * 16, 27, 18.4, 0.8, 18.4);
  m.color(dk).boxB(0, 0, 36.05, 5, 9, 0.2); m.ball(0, 9, 36.05, 2.5, 0, 1); m.color('#8a5a32').boxB(0, 0, 36.1, 4.4, 8.5, 0.2);
  for (const [x, z, ry] of [[0, 36.1, 0], [0, 17.9, Math.PI], [9.1, 27, Math.PI / 2], [-9.1, 27, -Math.PI / 2]]) {
    m.push().translate(x, 0, z).rotY(ry);
    m.color(dk).boxB(-3, 50, 0, 2.4, 8, 0.3).boxB(3, 50, 0, 2.4, 8, 0.3);
    m.color('#ffffff').push().translate(0, 40, 0.05).rotX(Math.PI / 2).cyl(0, 0, 0, 4.2, 4.2, 0.4, 14, true).pop(); m.color('#c8a040').push().translate(0, 40, 0.3).rotX(Math.PI / 2).cyl(0, 0, 0, 4.5, 4.5, 0.15, 14, false).pop();
    m.color(dk).push().translate(0, 40, 0.5).boxB(0, 0, 0, 0.5, 3.2, 0.2).rotZ(-1.0).boxB(0, 0, 0, 0.4, 2.4, 0.2).pop();
    m.pop();
  }
  m.color(st); for (const x of [-8.5, 8.5]) for (const z of [18.5, 35.5]) m.boxB(x, 64, z, 2, 3, 2);
  m.color(rf).push().translate(0, 64, 27).rotY(Math.PI / 8).cyl(0, 0, 0, 9.5, 0, 46, 8, false).pop();
  m.mat = MAT.shiny; m.color('#ffc21f').cyl(0, 109, 27, 0.4, 0.4, 7, 5, false).boxB(0, 113, 27, 3.5, 0.5, 0.5); m.mat = 0;
} });
prop('lm_windmill', { s: 160, e: 94, band: 2, landmark: true, col: { r: 22, h: 100 }, snd: 'crumble', anim: { kind: 9, piv: { 1: [0, 90, 17] } }, build(m) {
  m.color('#5ab048').ball(0, 0, 0, 42, 1, 0.22);
  m.color('#f2ebdc').cyl(0, 5, 0, 20, 13, 80, 8, false, Math.PI / 8);
  m.color('#e0d8c6'); for (let i = 1; i < 4; i++) m.cyl(0, 5 + i * 20, 0, 20 - i * 1.75 + 0.3, 20 - i * 1.75 + 0.3, 0.8, 8, false, Math.PI / 8);
  m.color('#6a4a32').cyl(0, 32, 0, 24, 24, 0.8, 16, true); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; m.cyl(Math.cos(a) * 23.6, 32.8, Math.sin(a) * 23.6, 0.25, 0.25, 2.6, 4, false); } m.cyl(0, 35.2, 0, 24, 24, 0.3, 16, false);
  m.color('#3a3438').boxB(0, 5, 19.6, 5, 9, 0.3); m.color('#4a6a8a'); for (let i = 0; i < 4; i++) { const y = 20 + i * 15, r = 20 - (y - 5) * 0.0875; m.boxB(0, y, r + 0.1, 3, 4.5, 0.3); }
  m.color('#5a4a3a').push().translate(0, 85, 0).boxB(0, 0, 0, 24, 6, 28).translate(0, 6, 0).gable(0, 0, -0, 26, 30, 9).pop();
  m.part = 1; m.color('#4a3a2a').cylZ(0, 90, 15, 2.4, 6, 8);
  for (let i = 0; i < 4; i++) {
    m.push().translate(0, 90, 17.5).rotZ(i / 4 * TAU + 0.3);
    m.color('#6a4a32').boxB(0, 2, 0, 2, 66, 1);
    m.color('#f8f4ec').boxB(5.5, 14, 0.6, 9, 52, 0.4);
    m.color('#8a6a4a'); for (let k = 0; k < 6; k++) m.boxB(5.5, 14 + k * 10, 0.9, 9.4, 0.5, 0.3); m.boxB(1.2, 14, 0.9, 0.5, 52, 0.3).boxB(10, 14, 0.9, 0.5, 52, 0.3);
    m.pop();
  }
  m.part = 0;
} });
prop('lm_silo', { heavy: true, s: 210, e: 122, band: 2, landmark: true, col: { hx: 70, hz: 14, h: 170 }, snd: 'crumble', build(m) {
  const cn = '#e6e1d4';
  for (let i = 0; i < 4; i++) { const x = -48 + i * 24; m.color(cn).cyl(x, 0, 0, 12.2, 12.2, 122, 14, true); m.color('#d4cfc2'); for (let k = 1; k < 8; k++) m.cyl(x, k * 15, 0, 12.3, 12.3, 0.5, 14, false); }
  m.color('#d8d2c4').boxB(-12, 122, 0, 82, 7, 8); m.color('#3a3f4c'); for (let i = 0; i < 12; i++) m.boxB(-50 + i * 7, 124, 4.05, 3, 2, 0.2);
  m.color(cn).boxB(48, 0, 0, 26, 160, 26); m.color('#d8382f').boxB(48, 138, 0, 26.4, 10, 26.4); m.color('#ffffff').boxB(48, 142, 0, 26.6, 2, 26.6);
  m.color('#3a3f4c'); for (let k = 0; k < 9; k++) for (const x of [42, 54]) m.boxB(x, 16 + k * 14, 13.05, 4, 6, 0.2).boxB(x, 16 + k * 14, -13.05, 4, 6, 0.2);
  m.color('#c8c2b4').boxB(48, 160, 0, 18, 8, 18); m.color('#d8382f').push().translate(48, 168, 0).rotY(Math.PI / 4).cyl(0, 0, 0, 12, 2, 4, 4, true).pop();
  m.color('#b4aea0').boxB(-12, 0, 18, 60, 8, 10); m.color('#3a3f4c'); for (let i = 0; i < 5; i++) m.boxB(-36 + i * 12, 0, 23.05, 6, 6, 0.2);
} });
// the great hill: an eight-sided green mound with a chalk cow cut into its south face, standing stones and an oak on top
prop('lm_bighill', { heavy: true, s: 300, e: 170, band: 2, landmark: true, col: { r: 105, h: 108 }, snd: 'crumble', build(m) {
  const H = 90, r0 = 150, r1 = 55, n = 8;
  m.color('#5ab048').cyl(0, 0, 0, r0, r1, H, n, false, Math.PI * 3 / 8); m.color('#64b84e').ball(0, H - 2, 0, r1 + 3, 1, 0.34);
  // (the south face: its middle, how far it leans back, and the chalk cow in its plane)
  const ap = (r0 + r1) / 2 * Math.cos(Math.PI / n), tilt = Math.atan2((r0 - r1) * Math.cos(Math.PI / n), H);
  m.push().translate(0, H / 2, ap + 0.4).rotX(-tilt); m.color('#f4f2ea');
  m.boxB(0, -8, 0, 42, 16, 0.6); for (const x of [-16, -9, 9, 16]) m.boxB(x, -22, 0, 4, 14, 0.6);
  m.boxB(25, 2, 0, 12, 10, 0.6).boxB(23, 10, 0, 2.5, 6, 0.6).boxB(29, 10, 0, 2.5, 6, 0.6);
  m.push().translate(-21, 4, 0).rotZ(0.7).boxB(0, 0, 0, 2.2, 14, 0.6).pop();
  m.color('#4aa040').boxB(-6, -4, 0.2, 8, 5, 0.6).boxB(8, -9, 0.2, 7, 4, 0.6); m.color('#1b1f2e').boxB(27, 4, 0.2, 2, 2, 0.6);
  m.pop();
  m.color('#9a9488'); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; m.push().translate(Math.cos(a) * 32, H + 5, Math.sin(a) * 32).rotY(-a).boxB(0, 0, 0, 2.8, 9 - (i % 3), 4.5).pop(); }
  m.push().translate(0, H + 14, 0).scale(2.4, 2.4, 2.4); buildOak(m); m.pop();
  m.mat = MAT.leaves; for (let i = 0; i < 26; i++) { const a = i * 2.39 + 0.4, d = r0 * (0.95 + (i % 3) * 0.04); if (Math.sin(a) > 0.85 && Math.abs(Math.cos(a)) < 0.35) continue; m.color(i % 2 ? '#2f9a44' : '#3fae4a').ball(Math.cos(a) * d, 6, Math.sin(a) * d, 9, 0, 1.3); } m.mat = 0;
} });

// ---------- far versions of the commonest (06-render.js draws these when one is small on screen) ----------
far('cornrow', m => { m.mat = MAT.leaves; m.color('#5aa838').boxB(0, 0, 0, 3.0, 1.9, 0.4); m.mat = 0; m.color('#e8c868').boxB(0, 1.9, 0, 2.9, 0.25, 0.2); });
far('sunrow', m => { m.mat = MAT.leaves; m.color('#5aa838').boxB(0, 0, 0, 3.0, 1.6, 0.35); m.mat = 0; m.color('#ffd21f').boxB(0, 1.6, 0.15, 3.0, 0.4, 0.15); });
function buildFruitTreeFar(m, leaf) { m.color('#7a5a3a').cyl(0, 0, 0, 0.18, 0.12, 1.6, 5, false); m.mat = MAT.leaves; m.color(leaf).ball(0, 2.55, 0, 1.75, 0, 0.85); m.mat = 0; }
far('appletree', m => buildFruitTreeFar(m, '#4cb84a'));
far('peartree', m => buildFruitTreeFar(m, '#5ac050'));
far('blossom', m => buildFruitTreeFar(m, '#ffb4d0'));
far('oak', m => { m.color('#7a5a3a').cyl(0, 0, 0, 0.7, 0.45, 6, 5, false); m.mat = MAT.leaves; m.color('#3fa045').ball(0, 9, 0, 5.8, 0, 0.8); m.mat = 0; });
far('poplar', m => { m.color('#7a6a4a').cyl(0, 0, 0, 0.25, 0.12, 2.5, 4, false); m.mat = MAT.leaves; m.color('#4ab04a').ball(0, 5.8, 0, 1.4, 0, 3.0); m.mat = 0; });
far('bale', m => m.color('#e8c060').cylX(0, 0.75, 0, 0.75, 1.2, 6));
far('balew', m => m.color('#e8ece4').cylX(0, 0.75, 0, 0.75, 1.2, 6));
far('rail', m => m.color('#a87a48').boxB(0, 0.4, 0, 3.0, 0.55, 0.08));
far('swall', m => m.color('#a8a296').boxB(0, 0, 0, 3.0, 0.85, 0.45));
far('sheep', m => { m.color('#f6f2e8').ball(0, 0.75, 0, 0.45, 0, 0.85); m.color('#2a2d36').boxB(0, 0, 0, 0.3, 0.45, 0.6).boxB(0, 0.6, 0.48, 0.22, 0.3, 0.26); });
far('cow', m => { m.color('#f8f6f0').boxB(0, 0.72, 0, 0.78, 0.74, 1.85).boxB(0, 1.0, 1.0, 0.46, 0.5, 0.56); m.color('#2a2a2e').boxB(0, 0, 0, 0.6, 0.75, 1.3).boxB(0.1, 1.44, -0.15, 0.5, 0.04, 0.6); });
far('cow2', m => { m.color('#c08048').boxB(0, 0.72, 0, 0.78, 0.74, 1.85).boxB(0, 1.0, 1.0, 0.46, 0.5, 0.56).boxB(0, 0, 0, 0.6, 0.75, 1.3); });

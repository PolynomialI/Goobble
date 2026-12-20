// ============================================================
// The props: every thing in the city the goo can eat
// ============================================================
// Each prop is a low-poly mesh in metres, standing on y = 0 and facing +z. Its def says:
//   s     its size for eating (the goo eats a thing when s <= EAT_RATIO x its radius)
//   e     its worth in growth, as a diameter (the goo's volume grows by K_GROW x e^3)
//   band  0 tiny (made near the goo only), 1 street size, 2 buildings and up
//   col   how it blocks the goo while too big: { r, h } a cylinder or { hx, hz, h } a box
//   anim  the animation kind (1 walk, 2 four legs, 3 wheels, 4 sway, 5 traffic light, 6 sitting) and the pivots of
//         its parts
//   snd   the sound it makes going in
//   heavy a big solid thing that isn't a building (a hill, a temple): it shakes, crumbles and keeps walkers out like one
//   bird  takes off with its flock when a goo comes (04c-movers.js, flockUp)
const PROPS = {}, PROP_LIST = [];
function prop(name, def) { def.name = name; def.e = def.e || def.s * 0.6; def.id = PROP_LIST.length; PROPS[name] = def; PROP_LIST.push(def); }
const WHITE = [1, 1, 1];

// ---------- the goo's strand (not in the city) ----------
// a string of goo from the ball to a thing it has grabbed: along +y from 0 to 1, thick at both ends and thin in the
// middle, unit radius at the ends; stretched and coloured per draw
prop('strand', { s: 1, band: -1, build(m) {
  m.mat = MAT.shiny; m.color(WHITE, 1);
  const N = 10, rad = t => 0.28 + 0.72 * Math.pow(Math.abs(2 * t - 1), 2.2);
  for (let i = 0; i < N; i++) m.cyl(0, i / N, 0, rad(i / N), rad((i + 1) / N), 1 / N, 8, false);
  m.mat = 0;
} });

// ---------- tiny things ----------
prop('can', { s: 0.13, band: 0, col: { r: 0.035, h: 0.12 }, snd: 'tink', build(m) {
  m.color(WHITE, 1).cyl(0, 0.008, 0, 0.033, 0.033, 0.104, 8, false);
  m.color('#cfd6de').cyl(0, 0, 0, 0.03, 0.033, 0.008, 8, false).cyl(0, 0.112, 0, 0.033, 0.028, 0.008, 8, true);
} });
prop('bottle', { s: 0.26, band: 0, col: { r: 0.04, h: 0.26 }, snd: 'tink', build(m) {
  m.color('#3fbf6a').cyl(0, 0, 0, 0.038, 0.038, 0.15, 7, false).cyl(0, 0.15, 0, 0.038, 0.015, 0.06, 7, false).cyl(0, 0.21, 0, 0.015, 0.015, 0.035, 7, false);
  m.color('#ffc21f').cyl(0, 0.245, 0, 0.017, 0.017, 0.015, 7, true);
  m.color('#f4f0e0').cyl(0, 0.05, 0, 0.039, 0.039, 0.05, 7, false);
} });
prop('cup', { s: 0.13, band: 0, col: { r: 0.045, h: 0.12 }, snd: 'tink', build(m) {
  m.color('#ffffff').cyl(0, 0, 0, 0.034, 0.045, 0.1, 8, false);
  m.color('#b06a3a').cyl(0, 0.035, 0, 0.039, 0.041, 0.03, 8, false);
  m.color('#e8e2d6').cyl(0, 0.1, 0, 0.047, 0.04, 0.018, 8, true);
} });
prop('ball', { s: 0.24, band: 0, col: { r: 0.11, h: 0.22 }, snd: 'boop', build(m) {
  m.color(WHITE, 1).ball(0, 0.11, 0, 0.11, 1);
  m.color('#ffffff').ball(0.06, 0.18, 0.05, 0.035, 0);
} });
prop('book', { s: 0.26, band: 0, col: { hx: 0.09, hz: 0.12, h: 0.04 }, snd: 'flap', build(m) {
  m.color(WHITE, 1).boxB(0, 0, 0, 0.18, 0.045, 0.25);
  m.color('#fbf6e8').boxB(0.006, 0.006, 0, 0.17, 0.033, 0.235);
} });
prop('rat', { s: 0.3, band: 0, mover: 'scurry', col: { r: 0.08, h: 0.12 }, snd: 'squeak', anim: { kind: 2, piv: { 1: [0, 0.05, 0.05], 2: [0, 0.05, -0.05], 8: [0, 0.07, -0.1] } }, build(m) {
  const fur = '#8c8f9c', pink = '#ffb3c4';
  m.color(fur).ball(0, 0.07, -0.01, 0.065, 1, 0.75).ball(0, 0.075, 0.07, 0.042, 1);
  m.color(fur).push().translate(0, 0.075, 0.1).rotX(Math.PI / 2).cyl(0, 0, 0, 0.032, 0.006, 0.07, 6, false).pop();
  m.color(pink).ball(0, 0.075, 0.172, 0.01, 0).ball(-0.03, 0.11, 0.065, 0.02, 0).ball(0.03, 0.11, 0.065, 0.02, 0);
  m.color('#1b1f2e').ball(-0.022, 0.09, 0.105, 0.008, 0).ball(0.022, 0.09, 0.105, 0.008, 0);
  m.part = 8; m.color(pink).push().translate(0, 0.06, -0.06).rotX(-Math.PI / 2 + 0.25).cyl(0, 0, 0, 0.008, 0.003, 0.17, 5, false).pop();
  m.part = 1; m.color(pink).boxB(-0.035, 0, 0.05, 0.02, 0.04, 0.025).boxB(0.035, 0, -0.04, 0.02, 0.04, 0.025);
  m.part = 2; m.color(pink).boxB(0.035, 0, 0.05, 0.02, 0.04, 0.025).boxB(-0.035, 0, -0.04, 0.02, 0.04, 0.025);
  m.part = 0;
} });
// a pigeon: on the ground (anim kind 7) its wings lie folded (parts 5, 6); in flight (kind 8) they are spread (3, 4)
// and flap, the folded ones and the legs (1, 2) tucked away
prop('pigeon', { s: 0.3, band: 0, mover: 'scurry', bird: true, col: { r: 0.08, h: 0.25 }, snd: 'coo', anim: { kind: 7, piv: { 1: [0, 0.06, 0], 2: [0, 0.06, 0], 8: [0, 0.12, -0.08], 3: [-0.04, 0.15, 0], 4: [0.04, 0.15, 0], 5: [-0.05, 0.12, 0], 6: [0.05, 0.12, 0] } }, build(m) {
  m.color('#9aa5b8').ball(0, 0.13, 0, 0.075, 1, 0.85);
  m.color('#7d6e9e').ball(0, 0.2, 0.06, 0.042, 1);
  m.color('#ffb020').push().translate(0, 0.2, 0.1).rotX(Math.PI / 2).cyl(0, 0, 0, 0.012, 0, 0.03, 4, false).pop();
  m.color('#ff8a3d').ball(-0.022, 0.215, 0.085, 0.009, 0).ball(0.022, 0.215, 0.085, 0.009, 0);
  m.color('#6b7486').part = 8; m.taper(0, 0.1, -0.1, 0.07, 0.04, 0.1, 0.06, 0.02); m.part = 0;
  m.color('#5e6a82'); m.part = 5; m.taper(-0.07, 0.09, -0.01, 0.025, 0.12, 0.012, 0.1, 0.07); m.part = 6; m.taper(0.07, 0.09, -0.01, 0.025, 0.12, 0.012, 0.1, 0.07);
  m.part = 3; m.boxB(-0.14, 0.145, -0.02, 0.2, 0.012, 0.11).color('#3f4a5e').boxB(-0.2, 0.144, -0.03, 0.08, 0.014, 0.1).color('#5e6a82');
  m.part = 4; m.boxB(0.14, 0.145, -0.02, 0.2, 0.012, 0.11).color('#3f4a5e').boxB(0.2, 0.144, -0.03, 0.08, 0.014, 0.1); m.part = 0;
  m.part = 1; m.color('#e86a5a').boxB(-0.02, 0, 0, 0.012, 0.07, 0.012); m.part = 2; m.boxB(0.02, 0, 0, 0.012, 0.07, 0.012); m.part = 0;
} });
prop('extinguisher', { s: 0.52, band: 0, col: { r: 0.09, h: 0.5 }, snd: 'tink', build(m) {
  m.color('#ee2b36').cyl(0, 0, 0, 0.08, 0.08, 0.38, 10, false).cyl(0, 0.38, 0, 0.08, 0.045, 0.05, 10, true);
  m.color('#2a2d36').cyl(0, 0.43, 0, 0.025, 0.025, 0.04, 6, true).boxB(0, 0.46, 0.02, 0.03, 0.025, 0.11).boxB(0, 0.44, -0.04, 0.025, 0.03, 0.08);
  m.color('#2a2d36').push().translate(0, 0.44, 0.07).rotX(2.7).cyl(0, 0, 0, 0.014, 0.014, 0.3, 5, true).pop();
  m.color('#ffffff').cyl(0, 0.16, 0, 0.081, 0.081, 0.08, 10, false);
} });
prop('cone', { s: 0.6, band: 0, col: { r: 0.15, h: 0.6 }, snd: 'boop', build(m) {
  m.color('#1d1f27').boxB(0, 0, 0, 0.36, 0.035, 0.36);
  m.color('#ff7a1a').cyl(0, 0.035, 0, 0.14, 0.02, 0.53, 10, true);
  m.color('#ffffff').cyl(0, 0.24, 0, 0.096, 0.07, 0.1, 10, false);
} });
prop('hydrant', { s: 0.78, band: 0, col: { r: 0.16, h: 0.75 }, snd: 'clank', build(m) {
  const c = '#ee3340';
  m.color(c).cyl(0, 0, 0, 0.17, 0.17, 0.06, 10, true).cyl(0, 0.06, 0, 0.12, 0.12, 0.5, 10, false).cyl(0, 0.56, 0, 0.14, 0.14, 0.05, 10, true);
  m.color(c).ball(0, 0.61, 0, 0.11, 1, 0.8).cyl(0, 0.68, 0, 0.03, 0.03, 0.06, 6, true);
  m.color('#ffd23a').cylX(0, 0.38, 0, 0.05, 0.36, 8).cylZ(0, 0.38, 0.12, 0.06, 0.12, 8);
} });
prop('bin', { s: 1.0, band: 0, col: { r: 0.3, h: 0.95 }, snd: 'clank', build(m) {
  m.color('#2fa35a').cyl(0, 0, 0, 0.26, 0.3, 0.86, 12, false);
  m.color('#22803f').cyl(0, 0.86, 0, 0.32, 0.3, 0.06, 12, true).boxB(0, 0.92, 0, 0.16, 0.05, 0.05);
  m.color('#ffffff').cyl(0, 0.5, 0, 0.283, 0.29, 0.06, 12, false);
} });
prop('trashbag', { s: 0.62, band: 0, col: { r: 0.25, h: 0.5 }, snd: 'squish', build(m) {
  m.color('#2b2f3a').ball(0, 0.25, 0, 0.27, 1, 0.9);
  m.color('#3a3f4c').cyl(0, 0.46, 0, 0.06, 0.03, 0.1, 6, false).ball(0.03, 0.57, 0, 0.04, 0);
} });
prop('plant', { s: 0.62, band: 0, col: { r: 0.18, h: 0.6 }, snd: 'crunch', build(m) {
  m.color('#d8743e').cyl(0, 0, 0, 0.13, 0.17, 0.28, 8, false);
  m.color('#b85a2c').cyl(0, 0.26, 0, 0.18, 0.18, 0.04, 8, true);
  m.mat = MAT.leaves; m.color('#44c35a').ball(0, 0.42, 0, 0.17, 1).ball(0.09, 0.5, 0.04, 0.11, 0).ball(-0.08, 0.52, -0.03, 0.12, 0); m.mat = 0;
} });
prop('crate', { s: 0.82, band: 0, col: { hx: 0.35, hz: 0.35, h: 0.7 }, snd: 'crunch', build(m) {
  m.color('#d9a35c').boxB(0, 0, 0, 0.66, 0.66, 0.66);
  m.color('#a8733a');
  for (const y of [0.02, 0.62]) { m.boxB(0, y, 0.33, 0.7, 0.06, 0.04).boxB(0, y, -0.33, 0.7, 0.06, 0.04).boxB(0.33, y, 0, 0.04, 0.06, 0.7).boxB(-0.33, y, 0, 0.04, 0.06, 0.7); }
  m.boxB(0.33, 0, 0.33, 0.06, 0.7, 0.06).boxB(-0.33, 0, 0.33, 0.06, 0.7, 0.06).boxB(0.33, 0, -0.33, 0.06, 0.7, 0.06).boxB(-0.33, 0, -0.33, 0.06, 0.7, 0.06);
} });
prop('suitcase', { s: 0.7, band: 0, col: { hx: 0.24, hz: 0.12, h: 0.65 }, snd: 'clank', build(m) {
  m.color(WHITE, 1).boxB(0, 0.04, 0, 0.46, 0.56, 0.22);
  m.color('#2a2d36').boxB(-0.12, 0.6, 0, 0.03, 0.12, 0.03).boxB(0.12, 0.6, 0, 0.03, 0.12, 0.03).boxB(0, 0.7, 0, 0.27, 0.03, 0.03);
  m.color('#2a2d36').cyl(-0.18, 0, 0.07, 0.03, 0.03, 0.04, 6).cyl(0.18, 0, 0.07, 0.03, 0.03, 0.04, 6).cyl(-0.18, 0, -0.07, 0.03, 0.03, 0.04, 6).cyl(0.18, 0, -0.07, 0.03, 0.03, 0.04, 6);
} });
prop('skateboard', { s: 0.82, band: 0, col: { hx: 0.12, hz: 0.4, h: 0.12 }, snd: 'clank', build(m) {
  m.color(WHITE, 1).boxB(0, 0.07, 0, 0.21, 0.025, 0.72);
  m.color('#2a2d36').boxB(0, 0.075, 0.37, 0.2, 0.02, 0.06).boxB(0, 0.075, -0.37, 0.2, 0.02, 0.06);
  m.color('#ffd23a').cylX(0, 0.035, 0.24, 0.035, 0.22, 6).cylX(0, 0.035, -0.24, 0.035, 0.22, 6);
} });
prop('cat', { s: 0.5, band: 0, mover: 'scurry', col: { r: 0.12, h: 0.3 }, snd: 'meow', anim: { kind: 2, piv: { 1: [0, 0.14, 0.09], 2: [0, 0.14, -0.09], 8: [0, 0.2, -0.16] } }, build(m) {
  m.color(WHITE, 4).ball(0, 0.2, 0, 0.1, 1).ball(0, 0.2, -0.08, 0.09, 1).ball(0, 0.3, 0.12, 0.085, 1);
  m.color(WHITE, 4).push().translate(-0.045, 0.37, 0.12).rotZ(0.25).cyl(0, 0, 0, 0.03, 0, 0.06, 4, false).pop().push().translate(0.045, 0.37, 0.12).rotZ(-0.25).cyl(0, 0, 0, 0.03, 0, 0.06, 4, false).pop();
  m.color('#ffd23a').ball(-0.035, 0.315, 0.195, 0.017, 0).ball(0.035, 0.315, 0.195, 0.017, 0);
  m.color('#ff8fa6').ball(0, 0.29, 0.205, 0.01, 0);
  m.part = 8; m.color(WHITE, 4).push().translate(0, 0.22, -0.15).rotX(-0.6).cyl(0, 0, 0, 0.022, 0.016, 0.25, 5, true).pop();
  m.part = 1; m.color(WHITE, 4).boxB(-0.05, 0, 0.09, 0.04, 0.16, 0.04).boxB(0.05, 0, -0.1, 0.04, 0.16, 0.04);
  m.part = 2; m.boxB(0.05, 0, 0.09, 0.04, 0.16, 0.04).boxB(-0.05, 0, -0.1, 0.04, 0.16, 0.04); m.part = 0;
} });
prop('dog', { s: 0.78, band: 0, mover: 'scurry', col: { r: 0.2, h: 0.55 }, snd: 'woof', anim: { kind: 2, piv: { 1: [0, 0.26, 0.15], 2: [0, 0.26, -0.15], 8: [0, 0.38, -0.25] } }, build(m) {
  m.color(WHITE, 4).taper(0, 0.24, 0, 0.2, 0.46, 0.18, 0.42, 0.18, true, true);
  m.color(WHITE, 4).boxB(0, 0.36, 0.26, 0.17, 0.18, 0.17).boxB(0, 0.37, 0.38, 0.11, 0.09, 0.12);
  m.color('#1b1f2e').boxB(0, 0.42, 0.44, 0.05, 0.04, 0.03).ball(-0.05, 0.48, 0.34, 0.016, 0).ball(0.05, 0.48, 0.34, 0.016, 0);
  m.color('#5a3a22').boxB(-0.1, 0.4, 0.25, 0.04, 0.14, 0.08).boxB(0.1, 0.4, 0.25, 0.04, 0.14, 0.08);
  m.color('#ff4d5a').boxB(0, 0.34, 0.2, 0.18, 0.03, 0.04);
  m.part = 8; m.color(WHITE, 4).push().translate(0, 0.38, -0.22).rotX(-0.9).cyl(0, 0, 0, 0.025, 0.015, 0.18, 5, true).pop();
  m.part = 1; m.color(WHITE, 4).boxB(-0.07, 0, 0.16, 0.06, 0.26, 0.06).boxB(0.07, 0, -0.16, 0.06, 0.26, 0.06);
  m.part = 2; m.boxB(0.07, 0, 0.16, 0.06, 0.26, 0.06).boxB(-0.07, 0, -0.16, 0.06, 0.26, 0.06); m.part = 0;
} });
prop('mailbox', { s: 1.25, band: 1, col: { hx: 0.25, hz: 0.25, h: 1.2 }, snd: 'clank', build(m) {
  m.color('#2a5fd0').boxB(0, 0, 0, 0.12, 0.7, 0.12).boxB(0, 0.7, 0, 0.42, 0.42, 0.5).cylX(0, 1.12, 0, 0.21, 0.42, 10);
  m.color('#1a3f99').boxB(0, 0.95, 0.255, 0.3, 0.05, 0.02);
  m.color('#ffffff').boxB(0, 0.78, 0.252, 0.22, 0.1, 0.01);
} });
prop('barrier', { s: 1.3, band: 1, col: { hx: 0.6, hz: 0.25, h: 1.0 }, snd: 'crunch', build(m) {
  m.color('#ffffff');
  for (const x of [-0.5, 0.5]) { m.push().translate(x, 0, 0).rotX(0.28).boxB(0, 0, 0.1, 0.05, 1, 0.05).pop().push().translate(x, 0, 0).rotX(-0.28).boxB(0, 0, -0.1, 0.05, 1, 0.05).pop(); }
  for (let i = 0; i < 6; i++) { m.color(i % 2 ? '#ffffff' : '#ff5a2a').boxB(-0.55 + i * 0.183 + 0.0915, 0.72, 0, 0.183, 0.18, 0.04); }
} });

// ---------- people and street things ----------
// a person: thighs (parts 1 and 2) swing from the hips, shins (5 and 6) bend at the knees, arms (3 and 4) swing from
// the shoulders. Sitting bends them all (anim kind 6)
const PERSON_PIV = { 1: [0, 0.92, 0], 2: [0, 0.92, 0], 3: [0, 1.42, 0], 4: [0, 1.42, 0], 5: [0, 0.49, 0], 6: [0, 0.49, 0] };
// (opts: cap; shirt and legs, fixed colours in place of the palette's; helmet, an explorer's sun helmet)
function buildPerson(m, opts = {}) {
  const legs = () => opts.legs ? m.color(opts.legs) : m.color(WHITE, 2), shirt = () => opts.shirt ? m.color(opts.shirt) : m.color(WHITE, 1);
  m.part = 1; legs().boxB(-0.1, 0.47, 0, 0.15, 0.47, 0.17);
  m.part = 5; legs().boxB(-0.1, 0.06, 0, 0.14, 0.45, 0.16); m.color('#2a2d36').boxB(-0.1, 0, 0.03, 0.15, 0.08, 0.24);
  m.part = 2; legs().boxB(0.1, 0.47, 0, 0.15, 0.47, 0.17);
  m.part = 6; legs().boxB(0.1, 0.06, 0, 0.14, 0.45, 0.16); m.color('#2a2d36').boxB(0.1, 0, 0.03, 0.15, 0.08, 0.24);
  m.part = 0; shirt().taper(0, 0.88, 0, 0.38, 0.22, 0.44, 0.24, 0.58, true, true);
  m.color(WHITE, 3).cyl(0, 1.46, 0, 0.06, 0.06, 0.06, 6, false);
  m.color(WHITE, 3).ball(0, 1.62, 0.01, 0.16, 1, 1.1);
  m.color('#1b1f2e').ball(-0.055, 1.65, 0.15, 0.022, 0).ball(0.055, 1.65, 0.15, 0.022, 0);
  m.color(WHITE, 4).ball(0, 1.7, -0.02, 0.165, 1, 0.75);
  if (opts.cap) m.color(WHITE, 1).cyl(0, 1.74, 0, 0.17, 0.16, 0.08, 8, true).boxB(0, 1.74, 0.16, 0.24, 0.025, 0.14);
  if (opts.straw) m.color('#e8c868').cyl(0, 1.73, 0, 0.34, 0.34, 0.02, 12, true).cyl(0, 1.75, 0, 0.17, 0.15, 0.13, 8, true).color('#c84a3a').cyl(0, 1.76, 0, 0.172, 0.165, 0.035, 8, false);
  if (opts.helmet) m.color('#efe2b8').ball(0, 1.73, 0, 0.19, 1, 0.62).cyl(0, 1.71, 0, 0.29, 0.29, 0.025, 10, true).color('#7a5a3a').cyl(0, 1.75, 0, 0.193, 0.193, 0.03, 10, false);
  m.part = 3; shirt().boxB(-0.27, 0.95, 0, 0.11, 0.5, 0.12); m.color(WHITE, 3).ball(-0.27, 0.92, 0, 0.065, 0);
  m.part = 4; shirt().boxB(0.27, 0.95, 0, 0.11, 0.5, 0.12); m.color(WHITE, 3).ball(0.27, 0.92, 0, 0.065, 0);
  m.part = 0;
}
prop('person', { s: 1.8, e: 1.05, band: 1, mover: 'walk', col: { r: 0.25, h: 1.8 }, snd: 'eek', anim: { kind: 1, piv: PERSON_PIV }, build: m => buildPerson(m) });
prop('person2', { s: 1.8, e: 1.05, band: 1, mover: 'walk', col: { r: 0.25, h: 1.8 }, snd: 'eek', anim: { kind: 1, piv: PERSON_PIV }, build: m => buildPerson(m, { cap: true }) });
prop('bench', { s: 1.7, e: 1.1, band: 1, col: { hx: 0.85, hz: 0.3, h: 0.85 }, snd: 'crunch', build(m) {
  m.color('#3a3f4c');
  for (const x of [-0.7, 0.7]) m.boxB(x, 0, 0.05, 0.07, 0.42, 0.42).boxB(x, 0.42, -0.17, 0.07, 0.45, 0.06);
  m.color('#c98a4b');
  for (let i = 0; i < 3; i++) m.boxB(0, 0.42, -0.1 + i * 0.13, 1.7, 0.05, 0.11);
  for (let i = 0; i < 2; i++) m.boxB(0, 0.6 + i * 0.16, -0.2, 1.7, 0.11, 0.04);
} });
function buildBike(m, frameSlot = true) {
  m.part = 6; m.color('#22252e').cylX(0, 0.34, 0.52, 0.34, 0.05, 12); m.color('#c9ced8').cylX(0, 0.34, 0.52, 0.08, 0.06, 6);
  m.part = 7; m.color('#22252e').cylX(0, 0.34, -0.52, 0.34, 0.05, 12); m.color('#c9ced8').cylX(0, 0.34, -0.52, 0.08, 0.06, 6);
  m.part = 0; m.color(WHITE, frameSlot ? 1 : 0);
  m.push().translate(0, 0.34, -0.52).rotX(-0.9).boxB(0, 0, 0, 0.05, 0.62, 0.05).pop();
  m.push().translate(0, 0.34, 0.0).rotX(0.95).boxB(0, 0, 0, 0.05, 0.75, 0.05).pop();
  m.boxB(0, 0.76, 0.06, 0.05, 0.05, 0.5);
  m.push().translate(0, 0.34, 0.52).rotX(-0.32).boxB(0, 0, 0, 0.05, 0.62, 0.05).pop();
  m.push().translate(0, 0.34, 0).rotX(-0.25).boxB(0, 0, 0, 0.05, 0.5, 0.05).pop();
  m.color('#22252e').boxB(0, 0.84, -0.18, 0.12, 0.05, 0.22).boxB(0, 0.92, 0.38, 0.5, 0.04, 0.04);
}
prop('bike', { s: 1.8, e: 1.0, band: 1, col: { hx: 0.25, hz: 0.85, h: 1.0 }, snd: 'clank', anim: { kind: 3, piv: { 6: [0, 0.34, 0.52], 7: [0, 0.34, -0.52] } }, build: m => buildBike(m) });
prop('cyclist', { s: 2.0, e: 1.2, band: 1, mover: 'ride', col: { hx: 0.3, hz: 0.85, h: 1.8 }, snd: 'eek', anim: { kind: 3, piv: { 6: [0, 0.34, 0.52], 7: [0, 0.34, -0.52] } }, build(m) {
  buildBike(m);
  m.push().translate(0, -0.05, -0.12);
  m.color(WHITE, 2).push().translate(-0.1, 0.9, 0).rotX(1.1).boxB(0, -0.45, 0, 0.14, 0.45, 0.15).pop().push().translate(0.1, 0.9, 0).rotX(0.5).boxB(0, -0.45, 0, 0.14, 0.45, 0.15).pop();
  m.color(WHITE, 1).push().translate(0, 0.9, 0).rotX(0.45).taper(0, 0, 0, 0.36, 0.2, 0.4, 0.22, 0.55, true, true).pop();
  m.color(WHITE, 1).push().translate(-0.22, 1.38, 0.18).rotX(1.1).boxB(0, -0.45, 0, 0.1, 0.45, 0.11).pop().push().translate(0.22, 1.38, 0.18).rotX(1.1).boxB(0, -0.45, 0, 0.1, 0.45, 0.11).pop();
  m.color(WHITE, 3).ball(0, 1.58, 0.32, 0.15, 1, 1.1);
  m.color('#ffc21f').ball(0, 1.66, 0.3, 0.165, 1, 0.7);
  m.pop();
} });
prop('scooter', { s: 2.0, e: 1.3, band: 1, col: { hx: 0.35, hz: 0.95, h: 1.2 }, snd: 'clank', anim: { kind: 3, piv: { 6: [0, 0.25, 0.65], 7: [0, 0.25, -0.62] } }, build(m) {
  m.part = 6; m.color('#22252e').cylX(0, 0.25, 0.65, 0.25, 0.12, 10);
  m.part = 7; m.color('#22252e').cylX(0, 0.25, -0.62, 0.25, 0.12, 10);
  m.part = 0; m.color(WHITE, 1).shine = 1;
  m.mat = MAT.shiny; m.color(WHITE, 1).taper(0, 0.3, -0.35, 0.4, 0.75, 0.36, 0.6, 0.38, true, true).boxB(0, 0.25, 0.25, 0.3, 0.16, 0.5);
  m.push().translate(0, 0.3, 0.6).rotX(-0.35).boxB(0, 0, 0, 0.36, 0.75, 0.12).pop();
  m.mat = 0; m.color('#22252e').boxB(0, 0.7, -0.35, 0.34, 0.1, 0.62).boxB(0, 1.0, 0.74, 0.62, 0.05, 0.05);
  m.color('#fff6c8').mat = MAT.lit; m.boxB(0, 0.85, 0.77, 0.14, 0.1, 0.04); m.mat = 0;
} });
prop('lamp', { s: 2.6, e: 1.0, band: 1, col: { r: 0.12, h: 5 }, snd: 'clank', build(m) {
  m.color('#3a4252').cyl(0, 0, 0, 0.14, 0.14, 0.3, 8, true).cyl(0, 0.3, 0, 0.075, 0.06, 4.6, 6, true);
  m.color('#3a4252').boxB(0, 4.7, 0.4, 0.08, 0.08, 0.95).taper(0, 4.55, 0.85, 0.5, 0.3, 0.2, 0.15, 0.22, true, true);
  m.mat = MAT.lit; m.color('#fff3b0').boxB(0, 4.5, 0.85, 0.36, 0.06, 0.22); m.mat = 0;
} });
// a traffic light: its lamps are parts 1-3 (red, amber, green); the shader (anim kind 5) shows the one lit for its
// road's phase and shrinks the others into their dark sockets (anim: [junction offset, 5, which road])
const TL_PIV = { 1: [0, 3.83, 0.17], 2: [0, 3.52, 0.17], 3: [0, 3.21, 0.17] };
prop('trafficlight', { s: 2.6, e: 1.0, band: 1, col: { r: 0.12, h: 4.2 }, snd: 'clank', anim: { kind: 5, piv: TL_PIV }, build(m) {
  m.color('#3a4252').cyl(0, 0, 0, 0.08, 0.07, 3.0, 6, true);
  m.color('#2a2d36').boxB(0, 3.0, 0, 0.36, 1.05, 0.3);
  for (const y of [3.83, 3.52, 3.21]) { m.color('#14161c').ball(0, y, 0.15, 0.095, 0); m.color('#2a2d36').boxB(0, y + 0.1, 0.22, 0.28, 0.03, 0.14); }
  m.mat = MAT.lit;
  m.part = 1; m.color('#ff4040').ball(0, 3.83, 0.17, 0.1, 0);
  m.part = 2; m.color('#ffc21f').ball(0, 3.52, 0.17, 0.1, 0);
  m.part = 3; m.color('#3fe07a').ball(0, 3.21, 0.17, 0.1, 0);
  m.part = 0; m.mat = 0;
} });
function buildTree(m, h, r, col) {
  m.color('#8a5a36').cyl(0, 0, 0, r * 0.14, r * 0.09, h * 0.55, 6, true);
  m.mat = MAT.leaves;
  const c = hexToRgb(col);
  m.color(c).ball(0, h * 0.62, 0, r, 1);
  m.color(c.map(v => v * 1.12)).ball(r * 0.45, h * 0.72, r * 0.3, r * 0.68, 1).ball(-r * 0.5, h * 0.7, -r * 0.2, r * 0.62, 1);
  m.color(c.map(v => v * 0.9)).ball(r * 0.1, h * 0.88, -r * 0.15, r * 0.6, 1);
  m.mat = 0;
}
prop('tree', { s: 3.6, e: 2.4, band: 1, col: { r: 0.3, h: 5.5 }, snd: 'crunch', anim: { kind: 4 }, build: m => buildTree(m, 5.2, 1.6, '#4cc25a') });
prop('tree2', { s: 3.2, e: 2.1, band: 1, col: { r: 0.25, h: 4.5 }, snd: 'crunch', anim: { kind: 4 }, build: m => buildTree(m, 4.2, 1.35, '#7fd04a') });
prop('pine', { s: 3.4, e: 2.0, band: 1, col: { r: 0.25, h: 6 }, snd: 'crunch', anim: { kind: 4 }, build(m) {
  m.color('#8a5a36').cyl(0, 0, 0, 0.22, 0.15, 1.2, 6, true);
  m.mat = MAT.leaves;
  for (let i = 0; i < 3; i++) m.color(i % 2 ? '#2fa060' : '#278a52').cyl(0, 1 + i * 1.4, 0, 1.6 - i * 0.4, 0, 2.4 - i * 0.3, 8, false, i * 0.4);
  m.mat = 0;
} });
prop('bush', { s: 1.4, e: 1.1, band: 1, col: { r: 0.55, h: 1.0 }, snd: 'crunch', build(m) {
  m.mat = MAT.leaves; m.color('#3fb45a').ball(0, 0.45, 0, 0.6, 1, 0.8).ball(0.4, 0.4, 0.2, 0.4, 1).ball(-0.4, 0.38, -0.1, 0.42, 1); m.mat = 0;
  m.color('#ff6b8a').ball(0.3, 0.8, 0.3, 0.07, 0).ball(-0.2, 0.85, 0.35, 0.07, 0).ball(0.05, 0.9, -0.3, 0.07, 0);
} });
function buildCar(m, opts = {}) {
  const L = opts.L || 4.3, W = 1.8, slot = opts.color ? 0 : 1;
  m.part = 0; m.mat = MAT.shiny; m.color(opts.color || WHITE, slot);
  m.boxB(0, 0.32, 0, W, 0.5, L);
  m.taper(0, 0.82, opts.van ? -0.1 : -0.25, W * 0.92, opts.van ? L * 0.8 : L * 0.55, W * 0.78, opts.van ? L * 0.76 : L * 0.42, opts.van ? 1.0 : 0.55, true, false);
  m.mat = 0; m.color('#24324a');
  const cl = opts.van ? L * 0.8 : L * 0.55, ch = opts.van ? 1.0 : 0.55, cz = opts.van ? -0.1 : -0.25;
  m.taper(0, 0.86, cz, W * 0.93, cl * 0.98, W * 0.8, cl * 0.98 - (L * 0.13), ch * 0.78, false, false);
  m.color('#2a2d36').boxB(0, 0.22, L / 2 - 0.05, W * 1.02, 0.22, 0.14).boxB(0, 0.22, -L / 2 + 0.05, W * 1.02, 0.22, 0.14);
  m.mat = MAT.lit; m.color('#fff6c8').boxB(-0.6, 0.6, L / 2 + 0.005, 0.32, 0.12, 0.02).boxB(0.6, 0.6, L / 2 + 0.005, 0.32, 0.12, 0.02);
  m.color('#ff3a3a').boxB(-0.65, 0.62, -L / 2 - 0.005, 0.28, 0.1, 0.02).boxB(0.65, 0.62, -L / 2 - 0.005, 0.28, 0.1, 0.02); m.mat = 0;
  if (opts.taxi) { m.color('#2a2d36').boxB(0, 0.6, 0, W * 1.005, 0.08, L * 0.6); m.mat = MAT.lit; m.color('#fff0a0').boxB(0, 1.37, -0.25, 0.5, 0.16, 0.22); m.mat = 0; }
  const wz = L / 2 - 0.85;
  m.part = 6; m.color('#1d1f27').cylX(-0.82, 0.34, wz, 0.34, 0.24, 10).cylX(0.82, 0.34, wz, 0.34, 0.24, 10); m.color('#c9ced8').cylX(-0.83, 0.34, wz, 0.16, 0.25, 6).cylX(0.83, 0.34, wz, 0.16, 0.25, 6);
  m.part = 7; m.color('#1d1f27').cylX(-0.82, 0.34, -wz, 0.34, 0.24, 10).cylX(0.82, 0.34, -wz, 0.34, 0.24, 10); m.color('#c9ced8').cylX(-0.83, 0.34, -wz, 0.16, 0.25, 6).cylX(0.83, 0.34, -wz, 0.16, 0.25, 6);
  m.part = 0;
  return wz;
}
prop('car', { s: 4.4, e: 3.0, band: 1, mover: 'drive', col: { hx: 0.9, hz: 2.15, h: 1.45 }, snd: 'honk', anim: { kind: 3, piv: { 6: [0, 0.34, 1.3], 7: [0, 0.34, -1.3] } }, build: m => buildCar(m) });
prop('taxi', { s: 4.4, e: 3.0, band: 1, mover: 'drive', col: { hx: 0.9, hz: 2.15, h: 1.45 }, snd: 'honk', anim: { kind: 3, piv: { 6: [0, 0.34, 1.3], 7: [0, 0.34, -1.3] } }, build: m => buildCar(m, { color: '#ffc21f', taxi: true }) });
prop('van', { s: 5.2, e: 3.6, band: 1, mover: 'drive', col: { hx: 0.95, hz: 2.55, h: 2.0 }, snd: 'honk', anim: { kind: 3, piv: { 6: [0, 0.34, 1.75], 7: [0, 0.34, -1.75] } }, build: m => buildCar(m, { L: 5.1, van: true }) });
prop('kiosk', { s: 3.2, e: 2.4, band: 1, col: { hx: 1.3, hz: 1.0, h: 2.8 }, snd: 'crunch', build(m) {
  m.color('#f4efe4').boxB(0, 0, 0, 2.4, 1.1, 1.8);
  m.color('#c98a4b').boxB(0, 1.1, 0.75, 2.5, 0.08, 0.5);
  m.color('#f4efe4').boxB(-1.15, 1.1, 0, 0.1, 1.2, 1.8).boxB(1.15, 1.1, 0, 0.1, 1.2, 1.8).boxB(0, 1.1, -0.85, 2.4, 1.2, 0.1);
  for (let i = 0; i < 6; i++) { m.color(i % 2 ? '#ffffff' : WHITE, i % 2 ? 0 : 1); m.push().translate(-1.25 + i * 0.4167 + 0.208, 2.3, 0.35).rotX(0.35).boxB(0, 0, 0, 0.4167, 0.08, 1.6).pop(); }
  m.color('#ffc21f').ball(-0.6, 1.3, 0.75, 0.15, 0).color('#ff4d5a').ball(-0.2, 1.3, 0.75, 0.15, 0).color('#3fe0a0').ball(0.2, 1.3, 0.75, 0.15, 0);
} });
prop('booth', { s: 2.6, e: 1.6, band: 1, col: { hx: 0.5, hz: 0.5, h: 2.5 }, snd: 'clank', build(m) {
  m.color('#e8303a').boxB(0, 0, 0, 0.95, 0.15, 0.95).boxB(0, 2.2, 0, 1.0, 0.3, 1.0);
  for (const [x, z] of [[-0.44, -0.44], [0.44, -0.44], [-0.44, 0.44], [0.44, 0.44]]) m.boxB(x, 0.15, z, 0.08, 2.05, 0.08);
  m.color('#bfe6ff').boxB(0, 0.15, 0, 0.84, 2.05, 0.84);
  m.mat = MAT.lit; m.color('#ffffff').boxB(0, 2.24, 0.505, 0.6, 0.18, 0.02); m.mat = 0;
} });
prop('busstop', { s: 3.6, e: 2.2, band: 1, col: { hx: 1.7, hz: 0.7, h: 2.6 }, snd: 'clank', build(m) {
  m.color('#3a4252').boxB(-1.6, 0, -0.5, 0.1, 2.5, 0.1).boxB(1.6, 0, -0.5, 0.1, 2.5, 0.1).boxB(-1.6, 0, 0.5, 0.1, 2.4, 0.1).boxB(1.6, 0, 0.5, 0.1, 2.4, 0.1);
  m.color('#2f8bff').push().translate(0, 2.45, 0).rotX(0.08).boxB(0, 0, 0, 3.5, 0.1, 1.5).pop();
  m.color('#cfeaff').boxB(0, 0.15, -0.52, 3.1, 2.2, 0.05);
  m.color('#c98a4b').boxB(0, 0.45, -0.3, 2.6, 0.06, 0.4);
  m.mat = MAT.lit; m.color('#fff6c8').boxB(1.4, 0.4, -0.45, 0.05, 1.5, 0.5); m.mat = 0;
} });
prop('vending', { s: 2.0, e: 1.5, band: 1, col: { hx: 0.5, hz: 0.4, h: 1.9 }, snd: 'clank', build(m) {
  m.color(WHITE, 1).boxB(0, 0, 0, 1.0, 1.9, 0.75);
  m.mat = MAT.lit; m.color('#e8f6ff').boxB(-0.12, 0.7, 0.38, 0.62, 1.05, 0.02); m.mat = 0;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) m.color(['#ff4d5a', '#ffc21f', '#3fe0a0', '#2f8bff'][(r + c) % 4]).boxB(-0.37 + c * 0.17, 0.78 + r * 0.25, 0.39, 0.1, 0.16, 0.02);
  m.color('#2a2d36').boxB(-0.12, 0.25, 0.38, 0.6, 0.2, 0.03).boxB(0.33, 0.9, 0.38, 0.14, 0.5, 0.03);
} });
prop('picnic', { s: 2.0, e: 1.4, band: 1, col: { hx: 0.9, hz: 0.8, h: 0.8 }, snd: 'crunch', build(m) {
  m.color('#c98a4b').boxB(0, 0.72, 0, 1.8, 0.06, 0.8).boxB(0, 0.42, 0.62, 1.8, 0.05, 0.3).boxB(0, 0.42, -0.62, 1.8, 0.05, 0.3);
  m.color('#a8733a');
  for (const x of [-0.7, 0.7]) { m.push().translate(x, 0, 0).rotX(0.55).boxB(0, 0, 0, 0.08, 0.86, 0.08).pop().push().translate(x, 0, 0).rotX(-0.55).boxB(0, 0, 0, 0.08, 0.86, 0.08).pop(); }
} });
prop('umbrella', { s: 2.4, e: 1.4, band: 1, col: { r: 0.1, h: 2.4 }, snd: 'flap', build(m) {
  m.color('#e8e2d6').cyl(0, 0, 0, 0.04, 0.04, 2.3, 5, true);
  for (let i = 0; i < 8; i++) { m.color(i % 2 ? '#ffffff' : WHITE, i % 2 ? 0 : 1); const a0 = i / 8 * TAU, a1 = (i + 1) / 8 * TAU; m.tri([0, 2.45, 0], [Math.cos(a1) * 1.3, 2.0, Math.sin(a1) * 1.3], [Math.cos(a0) * 1.3, 2.0, Math.sin(a0) * 1.3]); }
} });
prop('statue', { s: 4.2, e: 3.0, band: 1, col: { hx: 1.0, hz: 1.0, h: 4.4 }, snd: 'crumble', build(m) {
  m.color('#d8d2c4').boxB(0, 0, 0, 2.0, 0.4, 2.0).boxB(0, 0.4, 0, 1.4, 1.4, 1.4).boxB(0, 1.8, 0, 1.6, 0.2, 1.6);
  m.color('#4fb89a').push().translate(0, 2.0, 0);
  m.boxB(-0.2, 0, 0, 0.3, 1.0, 0.35).boxB(0.2, 0, 0, 0.3, 1.0, 0.35).taper(0, 1.0, 0, 0.75, 0.42, 0.9, 0.45, 0.9, true, true).ball(0, 2.15, 0, 0.3, 1);
  m.push().translate(0.55, 1.8, 0).rotZ(-2.6).boxB(0, 0, 0, 0.2, 0.9, 0.22).pop().push().translate(-0.55, 1.8, 0).rotZ(0.5).boxB(0, -0.8, 0, 0.2, 0.8, 0.22).pop();
  m.ball(0.95, 2.55, 0, 0.18, 0).pop();
} });
prop('fountain', { s: 7.0, e: 4.6, band: 1, col: { r: 3.6, h: 3.4 }, snd: 'splash', build(m) {
  m.color('#e3ddd0').cyl(0, 0, 0, 3.6, 3.6, 0.55, 16, false).cyl(0, 0.55, 0, 3.6, 3.3, 0.1, 16, false);
  m.mat = MAT.lit; m.color('#6fd3ff').cyl(0, 0.3, 0, 3.32, 3.32, 0.25, 16, true); m.mat = 0;
  m.color('#e3ddd0').cyl(0, 0, 0, 0.45, 0.35, 1.9, 8, true).cyl(0, 1.9, 0, 1.4, 1.5, 0.3, 12, true).cyl(0, 2.2, 0, 0.25, 0.2, 0.9, 8, true).cyl(0, 3.1, 0, 0.6, 0.65, 0.2, 10, true);
  m.mat = MAT.lit; m.color('#a8ecff').cyl(0, 2.05, 0, 1.3, 1.3, 0.2, 12, true).cyl(0, 3.3, 0, 0.12, 0.02, 0.6, 6, false);
  m.color('#c8f4ff').cyl(0, 2.3, 0, 1.6, 0.4, 0.9, 12, false); m.mat = 0;
} });
prop('hotdog', { s: 3.0, e: 2.0, band: 1, col: { hx: 1.0, hz: 0.6, h: 2.6 }, snd: 'clank', anim: { kind: 0 }, build(m) {
  m.color('#e8e2d6').boxB(0, 0.4, 0, 1.8, 0.9, 1.0);
  m.color('#ff4d5a').boxB(0, 0.85, 0.505, 1.8, 0.25, 0.02);
  m.color('#2a2d36').cylX(-0.5, 0.25, 0.4, 0.25, 0.1, 8).cylX(-0.5, 0.25, -0.4, 0.25, 0.1, 8);
  m.color('#3a4252').cyl(0.7, 1.3, 0, 0.04, 0.04, 1.2, 5, true);
  for (let i = 0; i < 8; i++) { m.color(i % 2 ? '#ffffff' : '#ff8f1f'); const a0 = i / 8 * TAU, a1 = (i + 1) / 8 * TAU; m.tri([0.7, 2.7, 0], [0.7 + Math.cos(a1) * 1.2, 2.25, Math.sin(a1) * 1.2], [0.7 + Math.cos(a0) * 1.2, 2.25, Math.sin(a0) * 1.2]); }
  m.color('#ffc21f').push().translate(-0.3, 1.45, 0).rotZ(Math.PI / 2).cyl(0, -0.45, 0, 0.18, 0.18, 0.9, 8, 'both').pop();
  m.color('#c0392b').push().translate(-0.3, 1.62, 0).rotZ(Math.PI / 2).cyl(0, -0.5, 0, 0.09, 0.09, 1.0, 6, 'both').pop();
} });

// ---------- big things on wheels ----------
prop('bus', { s: 11.5, e: 7.0, band: 2, mover: 'drive', col: { hx: 1.3, hz: 6.0, h: 3.2 }, snd: 'honk', anim: { kind: 3, piv: { 6: [0, 0.5, 4.2], 7: [0, 0.5, -3.8] } }, build(m) {
  m.mat = MAT.shiny; m.color(WHITE, 1).boxB(0, 0.35, 0, 2.55, 2.75, 12); m.mat = 0;
  m.color('#ffffff').boxB(0, 2.6, 0, 2.5, 0.5, 11.8);
  m.color('#24324a').boxB(0, 1.5, 0.3, 2.58, 0.95, 10.4).boxB(0, 1.0, 5.98, 2.3, 1.6, 0.08);
  m.color('#2a2d36').boxB(1.29, 0.45, 4.6, 0.03, 1.9, 1.0);
  m.mat = MAT.lit; m.color('#fff6c8').boxB(-0.9, 0.7, 6.0, 0.4, 0.2, 0.04).boxB(0.9, 0.7, 6.0, 0.4, 0.2, 0.04); m.color('#ffc21f').boxB(0, 2.75, 6.0, 1.6, 0.3, 0.04); m.mat = 0;
  m.part = 6; m.color('#1d1f27').cylX(-1.15, 0.5, 4.2, 0.5, 0.36, 10).cylX(1.15, 0.5, 4.2, 0.5, 0.36, 10);
  m.part = 7; m.color('#1d1f27').cylX(-1.15, 0.5, -3.8, 0.5, 0.36, 10).cylX(1.15, 0.5, -3.8, 0.5, 0.36, 10);
  m.part = 0;
} });
prop('truck', { s: 10, e: 6.5, band: 2, mover: 'drive', col: { hx: 1.3, hz: 5.0, h: 3.6 }, snd: 'honk', anim: { kind: 3, piv: { 6: [0, 0.5, 3.4], 7: [0, 0.5, -3.0] } }, build(m) {
  m.mat = MAT.shiny; m.color(WHITE, 1).boxB(0, 0.4, 3.5, 2.5, 2.4, 2.6); m.mat = 0;
  m.color('#24324a').boxB(0, 1.7, 4.81, 2.2, 0.9, 0.04);
  m.color('#f2f2f2').boxB(0, 0.6, -1.3, 2.55, 3.0, 7.2);
  m.color(WHITE, 1).boxB(0, 1.6, -1.3, 2.57, 0.6, 7.1);
  m.color('#2a2d36').boxB(0, 0.3, 0.5, 2.0, 0.35, 10);
  m.mat = MAT.lit; m.color('#fff6c8').boxB(-0.9, 0.9, 4.82, 0.4, 0.22, 0.04).boxB(0.9, 0.9, 4.82, 0.4, 0.22, 0.04); m.mat = 0;
  m.part = 6; m.color('#1d1f27').cylX(-1.1, 0.5, 3.4, 0.5, 0.4, 10).cylX(1.1, 0.5, 3.4, 0.5, 0.4, 10);
  m.part = 7; m.color('#1d1f27').cylX(-1.1, 0.5, -3.0, 0.5, 0.4, 10).cylX(1.1, 0.5, -3.0, 0.5, 0.4, 10).cylX(-1.1, 0.5, -4.2, 0.5, 0.4, 10).cylX(1.1, 0.5, -4.2, 0.5, 0.4, 10);
  m.part = 0;
} });

// ---------- building parts (unit primitives, scaled per building) ----------
// a building is a list of these with its own size and color per part (04-city.js)
prop('p_box', { s: 1, band: 2, prim: true, build(m) { m.color(WHITE, 1).boxB(0, 0, 0, 1, 1, 1); } });
prop('p_cyl', { s: 1, band: 2, prim: true, build(m) { m.color(WHITE, 1).cyl(0, 0, 0, 0.5, 0.5, 1, 16, true); } });
prop('p_oct', { s: 1, band: 2, prim: true, build(m) { m.color(WHITE, 1).cyl(0, 0, 0, 0.5, 0.5, 1, 8, true, Math.PI / 8); } });
prop('p_gable', { s: 1, band: 2, prim: true, build(m) { m.color(WHITE, 1).gable(0, 0, 0, 1, 1, 1); } });
prop('p_pyr', { s: 1, band: 2, prim: true, build(m) { m.color(WHITE, 1).taper(0, 0, 0, 1, 1, 0, 0, 1, false); } });
prop('p_cone', { s: 1, band: 2, prim: true, build(m) { m.color(WHITE, 1).cyl(0, 0, 0, 0.5, 0, 1, 12, false); } });
prop('p_taper', { s: 1, band: 2, prim: true, build(m) { m.color(WHITE, 1).taper(0, 0, 0, 1, 1, 0.62, 0.62, 1, true); } });
prop('p_dome', { s: 1, band: 2, prim: true, build(m) {
  m.color(WHITE, 1);
  const n = 12, rings = 4;
  for (let j = 0; j < rings; j++) {
    const a0 = j / rings * Math.PI / 2, a1 = (j + 1) / rings * Math.PI / 2, r0 = Math.cos(a0) * 0.5, r1 = Math.cos(a1) * 0.5, y0 = Math.sin(a0), y1 = Math.sin(a1);
    m.cyl(0, y0, 0, r0, j === rings - 1 ? 0 : r1, y1 - y0, n, false);
  }
} });

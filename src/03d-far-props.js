// ============================================================
// Far versions of the commonest props: the same shape and colours in a few boxes, drawn in place of the full mesh
// when the thing is small on screen (06-render.js, LOD_PX). Same frame and colour slots as the full ones, so a
// thing's record draws either; no animated parts (a far car's wheels don't turn, a far walker's legs don't swing),
// except a far person's legs, which go forward when they sit.
// ============================================================
function far(name, build, anim) { prop(name + '_far', { s: PROPS[name].s, band: -1, anim, build }); PROPS[name].lod = PROPS[name + '_far']; }

function buildCarFar(m, o = {}) {
  const L = o.L || 4.3, W = 1.8, slot = o.color ? 0 : 1, cl = o.van ? L * 0.8 : L * 0.55, ch = o.van ? 1.0 : 0.55, cz = o.van ? -0.1 : -0.25, wz = L / 2 - 0.85;
  m.mat = MAT.shiny; m.color(o.color || WHITE, slot);
  m.boxB(0, 0.32, 0, W, 0.5, L);
  m.taper(0, 0.82, cz, W * 0.92, cl, W * 0.78, o.van ? L * 0.76 : L * 0.42, ch, true, false);
  m.mat = 0; m.color('#24324a').taper(0, 0.86, cz, W * 0.93, cl * 0.98, W * 0.8, cl * 0.98 - L * 0.13, ch * 0.78, false, false);
  m.color('#1d1f27').boxB(0, 0, wz, W * 1.02, 0.62, 0.66).boxB(0, 0, -wz, W * 1.02, 0.62, 0.66);
  if (o.taxi) { m.mat = MAT.lit; m.color('#fff0a0').boxB(0, 1.37, -0.25, 0.5, 0.16, 0.22); m.mat = 0; }
}
far('car', m => buildCarFar(m));
far('taxi', m => buildCarFar(m, { color: '#ffc21f', taxi: true }));
far('van', m => buildCarFar(m, { L: 5.1, van: true }));

function buildTreeFar(m, h, r, col) {
  m.color('#8a5a36').cyl(0, 0, 0, r * 0.14, r * 0.09, h * 0.55, 5, false);
  m.mat = MAT.leaves;
  const c = hexToRgb(col);
  m.color(c).ball(0, h * 0.64, 0, r * 1.08, 0);
  m.color(c.map(v => v * 1.06)).ball(0, h * 0.84, 0, r * 0.72, 0);
  m.mat = 0;
}
far('tree', m => buildTreeFar(m, 5.2, 1.6, '#4cc25a'));
far('tree2', m => buildTreeFar(m, 4.2, 1.35, '#7fd04a'));

// (the legs are part 7: walking leaves them still, sitting turns them forward from the hips)
function buildPersonFar(m, cap) {
  m.part = 7; m.color(WHITE, 2).boxB(0, 0, 0, 0.36, 0.94, 0.18); m.part = 0;
  m.color(WHITE, 1).boxB(0, 0.88, 0, 0.62, 0.58, 0.24);
  m.color(WHITE, 3).boxB(0, 1.46, 0.01, 0.3, 0.3, 0.3);
  m.color(WHITE, cap ? 1 : 4).boxB(0, 1.7, -0.02, 0.33, 0.12, 0.33);
}
far('person', m => buildPersonFar(m, false), { kind: 1, piv: { 7: [0, 0.92, 0] } });
far('person2', m => buildPersonFar(m, true), { kind: 1, piv: { 7: [0, 0.92, 0] } });

far('lamp', m => {
  m.color('#3a4252').boxB(0, 0, 0, 0.16, 4.75, 0.16).boxB(0, 4.7, 0.4, 0.08, 0.08, 0.95).boxB(0, 4.5, 0.85, 0.42, 0.22, 0.26);
  m.mat = MAT.lit; m.color('#fff3b0').boxB(0, 4.48, 0.85, 0.36, 0.03, 0.22); m.mat = 0;
});
far('fence', m => {
  m.color('#f4f1ea').boxB(-1.46, 0, 0, 0.08, 0.95, 0.08).boxB(1.46, 0, 0, 0.08, 0.95, 0.08).boxB(0, 0.05, 0, 2.84, 0.82, 0.025);
});
far('blanket', m => { m.color(WHITE, 1).boxB(0, 0, 0, 1.8, 0.025, 1.4); });
far('flowers', m => {
  m.color('#9a6a3e').boxB(0, 0, 0, 1.6, 0.14, 0.7);
  m.mat = MAT.leaves; m.color('#3fa850').boxB(0, 0.14, 0, 1.45, 0.18, 0.5); m.mat = 0;
  m.color('#ff6cc4').boxB(0, 0.32, 0, 1.3, 0.04, 0.36);
});
far('stall', m => {
  m.color('#c98a4b').boxB(0, 0, 0.3, 3.0, 0.85, 1.0);
  m.color('#ff8f1f').boxB(0, 0.85, 0.3, 3.0, 0.24, 0.85);
  m.color('#3a4252').boxB(-1.5, 0, -0.35, 0.07, 2.5, 0.07).boxB(1.5, 0, -0.35, 0.07, 2.5, 0.07);
  m.color(WHITE, 1).push().translate(0, 2.42, 0.2).rotX(0.22).boxB(0, 0, 0, 3.1, 0.06, 1.6).pop();
});
far('trafficlight', m => { m.color('#3a4252').cyl(0, 0, 0, 0.08, 0.07, 3.0, 4, false); m.color('#2a2d36').boxB(0, 3.0, 0, 0.36, 1.05, 0.3); });

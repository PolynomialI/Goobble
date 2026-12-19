// The test bot, loaded into the page: installBot(dt) makes readInput steer the goo to the best thing it can eat
// that it has a clear line to; it gives up on a target it is stuck against and backs off sideways.
function installBot(dt) {
  let target = null, pickT = 0, slowT = 0, escT = 0, esc = [0, 0]; const blocked = new Map();
  const think = () => {
    const r = GOO.r, rad = Math.max(8, r * 14), bands = r < 12 ? [0, 1, 2] : [1, 2];
    const list = nearItems(GOO.x, GOO.z, rad, bands, []), walls = list.filter(it => it.bld && it.s > GOO.eatS);
    const clear = it => { const dx = it.x - GOO.x, dz = it.z - GOO.z, L = Math.hypot(dx, dz), n = Math.ceil(L / Math.max(0.5, r * 0.5)); for (let k = 1; k < n; k++) { const x = GOO.x + dx * k / n, z = GOO.z + dz * k / n; for (const w of walls) if (Math.abs(x - w.x) < w.hx + r * 0.9 && Math.abs(z - w.z) < w.hz + r * 0.9) return false; } return true; };
    const sc = []; for (const it of list) { if (it.s > GOO.eatS || it.s < r * 0.04 || (blocked.get(it) || 0) > GOO.t) continue; const d = Math.hypot(it.x - GOO.x, it.z - GOO.z) + r; sc.push([Math.pow(it.e, 3) / (d * d), it]); }
    sc.sort((a, b) => b[0] - a[0]); target = null;
    for (let k = 0; k < Math.min(12, sc.length); k++) if (clear(sc[k][1])) { target = sc[k][1]; break; }
    if (!target) { let bd = 1e9; for (const it of nearItems(GOO.x, GOO.z, 2500, bands, [])) { if (it.s > GOO.eatS || it.s < r * 0.04) continue; const d = Math.hypot(it.x - GOO.x, it.z - GOO.z) / Math.sqrt(it.e); if (d < bd) { bd = d; target = it; } } }
  };
  window.__bot = () => {
    const vmax = baseSpeed(GOO.r) * G.stats.speed, sp = Math.hypot(GOO.vx, GOO.vz);
    if (escT > 0) { escT -= dt; G.input.x = esc[0]; G.input.z = esc[1]; return; }
    slowT = target && sp < vmax * 0.2 ? slowT + dt : 0;
    if (slowT > 0.6) { blocked.set(target, GOO.t + 8); slowT = 0; const a = Math.random() * TAU; esc = [Math.cos(a), Math.sin(a)]; escT = 0.5; target = null; return; }
    if ((pickT -= dt) < 0 || !target || (target.st !== ST.idle && target.st !== ST.tug)) { think(); pickT = 0.5; }
    if (target) { const dx = target.x - GOO.x, dz = target.z - GOO.z, m = Math.hypot(dx, dz) || 1; G.input.x = dx / m; G.input.z = dz / m; }
  };
  readInput = window.__bot;
}

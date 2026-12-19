// Growth sim: a bot plays a whole round (no drawing) heading for the best thing it can eat nearby.
// Prints the goo's width every 10 s, when each star came, and frame-logic cost.
// usage: node test/bot.mjs [rounds] [seconds]
import { open, step, shot } from './harness.mjs';
const rounds = +process.argv[2] || 1, secs = +process.argv[3] || 0, seed0 = +process.argv[4] || 0;
const { browser, page, errors } = await open({ w: 800, h: 500 });
for (let k = 0; k < rounds; k++) {
  const res = await page.evaluate(async ([secs, seed]) => {
    // (a seeded city when asked: Math.random is held to a seeded stream while the round is made)
    if (seed) { const mr = Math.random, f = mulberry32(seed); Math.random = f; goHome(); Math.random = mr; }
    else if (G.state !== 'home') goHome();
    startRound();
    if (secs) G.round.T = secs;
    // the bot: score things it can eat by worth over distance; steer to the best, re-picking now and then
    // (it gives up on a thing it can't get to: pressed against a wall, it backs off sideways and picks another)
    let target = null, pickT = 0, slowT = 0, escT = 0, esc = [0, 0];
    const blocked = new Map();
    const think = () => {
      const r = GOO.r, rad = Math.max(8, r * 14);
      const bands = r < 12 ? [0, 1, 2] : [1, 2];
      const list = nearItems(GOO.x, GOO.z, rad, bands, []).concat(G.tug || []);  // (things being tugged in count too)
      // the buildings it can't eat stand in the way: a target is only taken if the straight line to it is clear
      const walls = list.filter(it => it.bld && it.s > GOO.eatS);
      const clear = it => {
        const dx = it.x - GOO.x, dz = it.z - GOO.z, L = Math.hypot(dx, dz), n = Math.ceil(L / Math.max(0.5, r * 0.5));
        for (let k = 1; k < n; k++) { const x = GOO.x + dx * k / n, z = GOO.z + dz * k / n; for (const w of walls) if (Math.abs(x - w.x) < w.hx + r * 0.9 && Math.abs(z - w.z) < w.hz + r * 0.9) return false; }
        return true;
      };
      const sc = [];
      for (const it of list) {
        if (it.s > GOO.eatS || it.s < r * 0.04 || (blocked.get(it) || 0) > GOO.t) continue;
        const d = Math.hypot(it.x - GOO.x, it.z - GOO.z) + r;
        sc.push([Math.pow(it.e, 3) / (d * d), it]);
      }
      sc.sort((a, b) => b[0] - a[0]);
      let best = null;
      for (let k = 0; k < Math.min(12, sc.length); k++) if (clear(sc[k][1])) { best = sc[k][1]; break; }
      target = best;
      // nothing near: look over the whole city for the nearest thing it can eat
      if (!best) {
        let bd = 1e9;
        for (const it of nearItems(GOO.x, GOO.z, 2500, bands, [])) { if (it.s > GOO.eatS || it.s < r * 0.04 || (blocked.get(it) || 0) > GOO.t) continue; const d = Math.hypot(it.x - GOO.x, it.z - GOO.z) / Math.pow(it.e, 0.5); if (d < bd) { bd = d; target = it; } }
      }
    };
    readInput = () => {
      const vmax = baseSpeed(GOO.r) * G.stats.speed, sp = Math.hypot(GOO.vx, GOO.vz);
      if (escT > 0) { escT -= 1 / 30; G.input.x = esc[0]; G.input.z = esc[1]; return; }
      slowT = target && sp < vmax * 0.2 ? slowT + 1 / 30 : 0;
      if (slowT > 0.6) { blocked.set(target, GOO.t + 8); slowT = 0; const a = Math.random() * TAU; esc = [Math.cos(a), Math.sin(a)]; escT = 0.5; target = null; return; }
      if ((pickT -= 1 / 30) < 0 || !target || (target.st !== ST.idle && target.st !== ST.tug)) { think(); pickT = 0.5; }
      if (target) { const dx = target.x - GOO.x, dz = target.z - GOO.z, m = Math.hypot(dx, dz) || 1; G.input.x = dx / m; G.input.z = dz / m; }
      else { const a = GOO.t * 0.3; G.input.x = Math.cos(a); G.input.z = Math.sin(a); }
    };
    const log = [], stars = [], stalls = []; let lastS = 0, t0 = performance.now(), frames = 0, refD = GOO.r, refT = 0;
    while (G.state === 'play') {
      readInput(); updateGame(1 / 30); frames++;
      if (G.round.stars > lastS) { lastS = G.round.stars; stars.push(G.round.t.toFixed(0)); }
      if (frames % 300 === 0) log.push(`${G.round.t.toFixed(0)}s:${fmtSize(GOO.r * 2)}`);
      // a stall: no growth in 15 s
      if (GOO.r > refD * 1.03) { refD = GOO.r; refT = G.round.t; }
      else if (G.round.t - refT > 15) { refT = G.round.t; stalls.push(`t${G.round.t.toFixed(0)} D${(GOO.r * 2).toFixed(0)} isl${islandD(GOO.x, GOO.z).toFixed(2)} v${Math.hypot(GOO.vx, GOO.vz).toFixed(0)} tgt:${target ? target.def.name + ' s' + target.s.toFixed(0) + ' d' + Math.hypot(target.x - GOO.x, target.z - GOO.z).toFixed(0) : '-'} blocked:${blocked.size}`); }
      if (frames % 60 === 0) await new Promise(r => setTimeout(r, 0));
    }
    return { log: log.join(' '), stars, stalls, maxD: fmtSize(G.round.maxD), eaten: G.round.eaten, ms: ((performance.now() - t0) / frames).toFixed(2), movers: WORLD.movers.length, items: WORLD.items ? WORLD.items.length : -1 };
  }, [secs, seed0 ? seed0 + k : 0]);
  console.log((seed0 ? `seed ${seed0 + k} ` : '') + JSON.stringify(res));
}
console.log(errors.filter(e => !/GPU stall/.test(e)).slice(0, 10).join('\n') || 'no errors');
await browser.close();

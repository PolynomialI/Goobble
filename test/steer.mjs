// Steering: full speed one way, then full stick the other (collisions off). Prints the time to -90% speed, the
// lean's peak (1 = the top shifted one radius) and how long it sloshes after. usage: node test/steer.mjs
import { open } from './harness.mjs';
const { browser, page } = await open({ w: 1100, h: 720 });
console.log(await page.evaluate(() => {
  goHome(); startRound(); G.cam.intro = 0;
  const out = [];
  for (const r of [0.3, 3, 30]) {
    GOO.r = GOO.rv = r; GOO.eatS = r * EAT_RATIO; GOO.vx = GOO.vz = 0; GOO.u.fill(0); GOO.uv.fill(0);
    const dt = 1 / 120, vmax = baseSpeed(r) * G.stats.speed;
    const run = (x, secs, f) => { for (let t = 0; t < secs; t += dt) { ballPhysics(dt, { x, z: 0 }); if (f) f(t); } };
    // (no collisions: lift the goo off the city)
    const col = collide; collide = () => {};
    run(1, 3);
    let tRev = -1, umax = 0, tSettle = 0;
    run(-1, 1.5, t => { if (tRev < 0 && GOO.vx <= -0.9 * vmax) tRev = t; umax = Math.max(umax, Math.abs(GOO.u[0])); if (Math.abs(GOO.u[0]) > 0.02) tSettle = t; });
    collide = col;
    out.push(`r=${r}: reverse to -90% in ${tRev.toFixed(2)}s, lean peak ${umax.toFixed(3)}, lean above 0.02 until ${tSettle.toFixed(2)}s`);
  }
  return out.join('\n');
}));
await browser.close();

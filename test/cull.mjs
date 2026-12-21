// Fixed views: the goo at set places (start, downtown, a suburb) and sizes, camera snapped, every cell batch built
// first (as the home screen does). Prints collectScene time (first call, then averaged) and what was drawn.
// usage: [MAP=jungle|farm] node test/cull.mjs   (in the jungle: the start, the highlands, the deep jungle; on the farm:
// the start, the village, the north between the windmill and the elevator, fields in the south-west)
import { open } from './harness.mjs';
const { browser, page, errors } = await open({ w: 1100, h: 720 });
const out = await page.evaluate(map => {
  if (map) { G.save.stars = 99; G.save.map = map; }
  goHome(); for (const g of WORLD.grids) for (let k = 0; k < g.cells.length; k++) if (g.meta[k].dirty && g.cells[k].length) cellBatch(g, k); startRound(); for (const g of WORLD.grids) for (let k = 0; k < g.cells.length; k++) if (g.meta[k].dirty && g.cells[k].length) cellBatch(g, k);
  const sp = [GOO.x, GOO.z];
  const places = map === 'jungle' ? { start: sp, highland: [JUNGLE.pk[0], JUNGLE.pk[1] + 120], deep: [JUNGLE.pk[0] - 450, JUNGLE.pk[1] + 420] }
    : map === 'farm' ? { start: sp, village: [FARM.village.x, FARM.village.z], north: [0, -560], fields: [-560, 520] }
    : { start: sp, downtown: [6, -498], suburb: [606, 826] };   // (the suburb: a fixed spot, the start moves each round)
  const rows = [];
  for (const [name, p] of Object.entries(places)) for (const r of [0.3, 1.5, 6, 30, 100, 150]) {
    GOO.x = p[0]; GOO.z = p[1]; GOO.r = GOO.rv = r; GOO.cy = r; GOO.eatS = r * EAT_RATIO; GOO.vx = GOO.vz = 0;
    const C = G.cam; C.dist = camDistFor(r); C.x = GOO.x; C.z = GOO.z - C.dist * 0.1; C.home = 0; C.intro = 0; C.shake = 0;
    updateCamera(0);
    const D = Math.hypot(R.cam[0] - R.target[0], R.cam[1] - R.target[1], R.cam[2] - R.target[2]);
    shadowSetup([R.target[0], 0, R.target[2] - D * 0.3], D * 1.25 + 3);
    let t0 = performance.now(); collectScene(null); const cold = performance.now() - t0;
    const n = 30; t0 = performance.now(); for (let i = 0; i < n; i++) collectScene(null); const warm = (performance.now() - t0) / n;
    const s = R.stats;
    rows.push(`${name.padEnd(8)} r=${String(r).padEnd(4)} cold ${cold.toFixed(2).padStart(6)}ms warm ${warm.toFixed(2).padStart(5)}ms inst ${String(s.inst).padStart(6)}` + (s.cells !== undefined ? ` cells ${s.cells} whole ${s.drawn} edge ${s.split} built ${s.built}` : ''));
  }
  return rows.join('\n');
}, process.env.MAP || '');
console.log(out);
console.log(errors.filter(e => !/GPU stall/.test(e)).slice(0, 5).join('\n') || 'no errors');
await browser.close();

// Triangles drawn at fixed views, with the props that cost the most. `node test/tris.mjs [LOD_PX]`
// (0 turns the far meshes off, for a before/after).
import { open } from './harness.mjs';
const lod = process.argv[2] !== undefined ? +process.argv[2] : null;
const { browser, page } = await open({ w: 1100, h: 720 });
const out = await page.evaluate((lod) => {
  if (lod !== null) LOD_PX = lod;
  goHome(); startRound(); for (const g of WORLD.grids) for (let k = 0; k < g.cells.length; k++) if (g.meta[k].dirty && g.cells[k].length) cellBatch(g, k);
  const sp = [GOO.x, GOO.z], rows = [];
  for (const [name, p, r] of [['start', sp, 6], ['start', sp, 30], ['start', sp, 100], ['downtown', [6, -498], 100], ['suburb', [sp[0] + 600, sp[1] + 300], 100]]) {
    GOO.x = p[0]; GOO.z = p[1]; GOO.r = GOO.rv = r; GOO.cy = r; GOO.eatS = r * EAT_RATIO;
    const C = G.cam; C.dist = camDistFor(r); C.x = GOO.x; C.z = GOO.z - C.dist * 0.1; C.home = 0; C.intro = 0; C.shake = 0;
    updateCamera(0); collectScene(null);
    let tris = 0; const top = PROP_LIST.filter(d => d.n).map(d => { const t = d.n * d.mesh.count / 3; tris += t; return [d.name, d.n, t]; }).sort((a, b) => b[2] - a[2]).slice(0, 12);
    rows.push(`${name} r=${r} inst ${R.stats.inst} tris ${(tris / 1e6).toFixed(2)}M: ` + top.map(([a, n, t]) => `${a} ${n}/${(t / 1e3).toFixed(0)}k`).join(', '));
  }
  return rows.join('\n');
}, lod);
console.log(out);
await browser.close();

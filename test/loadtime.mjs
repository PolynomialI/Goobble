// What loading costs: renderer setup (shaders, meshes), the city, the first frames; and the city's size.
// usage: node test/loadtime.mjs
import { open } from './harness.mjs';
const { browser, page, errors } = await open({ w: 1100, h: 720, query: '?scale=1' });
const r = await page.evaluate(() => {
  const nav = performance.getEntriesByType('navigation')[0];
  const t = {};
  let a = performance.now(); genCity(1 + Math.floor(Math.random() * 1000)); t.genCity = performance.now() - a;
  a = performance.now(); renderCity(); t.renderCity = performance.now() - a;
  // the renderer's meshes again (shaders are compiled once; this is the mesh building)
  a = performance.now(); for (const d of PROP_LIST) { const m = new MB(); d.build(m); m.build(); } t.meshes = performance.now() - a;
  let parts = 0; for (const it of WORLD.items || []) parts += it.parts ? it.parts.length : 1;
  return { ...Object.fromEntries(Object.entries(t).map(([k, v]) => [k, v.toFixed(0) + 'ms'])), domLoaded: nav.domContentLoadedEventEnd.toFixed(0) + 'ms', items: (WORLD.items || []).length, movers: WORLD.movers.length, props: PROP_LIST.length };
});
console.log(JSON.stringify(r));
// boot to the home screen, timed from navigation
const p2 = await browser.newPage();
const t0 = Date.now();
await p2.goto((await page.url()));
await p2.waitForFunction(() => typeof G !== 'undefined' && G.state === 'home', null, { timeout: 60000 });
console.log('navigation to home screen:', Date.now() - t0, 'ms', 'boot steps:', JSON.stringify(await p2.evaluate(() => MAIN.boot)));
// the first drawn frame
const f1 = await p2.evaluate(() => { const a = performance.now(); step(1 / 60); gl.finish(); return Math.round(performance.now() - a); });
console.log('first frame (with gl.finish):', f1, 'ms');
console.log(errors.filter(e => !/GPU stall/.test(e)).slice(0, 5).join('\n') || 'no errors');
await browser.close();

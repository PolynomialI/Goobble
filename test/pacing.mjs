// Pacing over many bot rounds, each repeatable (Math.random seeded for the whole round, not only the city).
// The bot is chaotic: one changed random draw can turn a 400 m round into one stuck at the start, so judge a change
// by the spread of many rounds, not by one.
// usage: node test/pacing.mjs [seeds] [shifts] [secs]   (seeds 100.., each played with its random stream shifted 0..)
import { open } from './harness.mjs';
import fs from 'node:fs';
import path from 'node:path';
const nSeeds = +process.argv[2] || 6, nShifts = +process.argv[3] || 2, secs = +process.argv[4] || 180;
const { browser, page, errors } = await open({ w: 800, h: 500 });
await page.addScriptTag({ content: fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), 'botlib.js'), 'utf8') });
const rows = [];
for (let s = 0; s < nSeeds; s++) for (let sh = 0; sh < nShifts; sh++) {
  rows.push(await page.evaluate(([seed, shift, secs]) => {
    const mr = Math.random; Math.random = mulberry32(seed); goHome(); Math.random = mulberry32(seed * 7 + 1);
    startRound(); for (let q = 0; q < shift; q++) Math.random();
    G.round.T = secs; installBot(1 / 30);
    const stars = []; let n = 0, fr = 0; const t0 = performance.now();
    while (G.state === 'play') { readInput(); updateGame(1 / 30); fr++; if (G.round.stars > n) { n = G.round.stars; stars.push(Math.round(G.round.t)); } }
    Math.random = mr;
    return { seed, shift, stars, maxD: G.round.maxD, ms: (performance.now() - t0) / fr };
  }, [100 + s, sh, secs]));
  const r = rows[rows.length - 1];
  console.log(`seed ${r.seed} shift ${r.shift}: stars [${r.stars}] max ${r.maxD.toFixed(1)} m, logic ${r.ms.toFixed(2)} ms`);
}
const D = rows.map(r => r.maxD).sort((a, b) => a - b);
console.log(`${rows.length} rounds: 3 stars in ${rows.filter(r => r.stars.length === 3).length}, stuck under 10 m in ${rows.filter(r => r.maxD < 10).length}, median max ${D[D.length >> 1].toFixed(0)} m, logic ${(rows.reduce((a, r) => a + r.ms, 0) / rows.length).toFixed(2)} ms`);
console.log(errors.filter(e => !/GPU stall/.test(e)).slice(0, 5).join('\n') || 'no errors');
await browser.close();

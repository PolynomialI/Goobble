// Every screen at one window size: home, play HUD, pause, results (and a portrait phone's turn-sideways screen).
// usage: node test/layout.mjs [w] [h] [touch]
import { open, step, shot } from './harness.mjs';
const w = +process.argv[2] || 844, h = +process.argv[3] || 390, touch = process.argv[4] === 'touch';
const { browser, page, errors } = await open({ w, h, touch });
const tag = `${w}x${h}`;
await step(page, 20); await shot(page, `L-home-${tag}`);
await page.evaluate(() => startRound()); await step(page, 120);
if (touch) { await page.evaluate(() => { Object.assign(INPUT.stick, { active: true, id: 1, ox: 140, oy: R.cssH - 110, x: 180, y: R.cssH - 140 }); }); await step(page, 2); }
await shot(page, `L-play-${tag}`);
await page.evaluate(() => { touchRelease(); pauseGame(); }); await step(page, 2); await shot(page, `L-pause-${tag}`);
await page.evaluate(() => { resumeGame(); G.round.t = G.round.T - 0.1; }); await step(page, 60 * 3, 1 / 60, false); await step(page, 40);
await shot(page, `L-results-${tag}`);
console.log(errors.filter(e => !/GPU stall/.test(e)).slice(0, 10).join('\n') || 'no errors');
await browser.close();

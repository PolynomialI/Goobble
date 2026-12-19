// The gear screen: open it with coins to spend, buy upgrades, pick a colour, check the round uses them.
// usage: node test/gear.mjs [w] [h] [touch]
import { open, step, shot } from './harness.mjs';
const w = +process.argv[2] || 1100, h = +process.argv[3] || 720, touch = process.argv[4] === 'touch';
const { browser, page, errors } = await open({ w, h, touch });
const tag = `${w}x${h}`;
await page.evaluate(() => { G.save.coins = 900; saveGame(); uiHome(); });
await step(page, 20); await shot(page, `G-home-${tag}`);
await page.click('#btnGear'); await step(page, 50); await shot(page, `G-open-${tag}`);
// buy: size twice, magnet once, time once; then a colour
for (const k of ['size', 'size', 'magnet', 'time']) { await page.click(`#up-${k} .buy`); await step(page, 8); }
await page.click('.swatch[data-k="bubblegum"]'); await step(page, 40);
await shot(page, `G-bought-${tag}`);
const st = await page.evaluate(() => ({ coins: G.save.coins, levels: G.save.blob.levels, color: G.save.blob.color, startR: G.stats.startR, gooR: GOO.r, T: G.round.T, saved: JSON.parse(localStorage.getItem(SAVE_KEY)).blob }));
console.log(JSON.stringify(st));
// spend the rest until it can't: the price buttons go grey
for (let i = 0; i < 12; i++) await page.click('#up-speed .buy');
await step(page, 30); await shot(page, `G-poor-${tag}`);
await page.click('#btnGearBack'); await step(page, 40); await shot(page, `G-back-${tag}`);
await page.click('#btnPlay', { force: true });  // (PLAY breathes: never "stable" for Playwright) await step(page, 60);
console.log(JSON.stringify(await page.evaluate(() => ({ state: G.state, T: G.round.T, r: GOO.r, speed: G.stats.speed, magnet: G.stats.magnet, color: GOO.color.map(c => c.toFixed(2)) }))));
console.log(errors.filter(e => !/GPU stall/.test(e)).slice(0, 10).join('\n') || 'no errors');
await browser.close();

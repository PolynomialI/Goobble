// Poki: the SDK v2 calls, ads and the x2 reward (src/11b-portal.js), with a stand-in SDK that follows the documented
// calls (developers.poki.com) and logs them, its ads taking 300 ms. Its mode comes in the address (?poki=...): init
// failing (Poki's sign of an ad blocker), rewarded ads that don't finish, or no SDK at all.
// usage: node test/portal-poki.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const GAME = 'file://' + path.join(root, 'dist', 'goobble.html');
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
let fails = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const errors = [];
const FAKE = () => {
  window.__raf = []; window.requestAnimationFrame = f => { window.__raf.push(f); return 1; };
  const cfg = JSON.parse(new URLSearchParams(location.search).get('poki') || '{}');
  if (cfg.none) return;
  const P = window.__poki = { log: [], audio: [], reward: cfg.reward !== false };
  const note = n => P.log.push(n);
  const ad = () => { P.audio.push('asked:' + (SFX.ctx ? SFX.ctx.state : 'none')); };
  window.PokiSDK = {
    init: () => { note('init'); return cfg.initFail ? Promise.reject(new Error('adblock')) : Promise.resolve(); },
    gameLoadingFinished: () => note('loaded'),
    gameplayStart: () => note('start'), gameplayStop: () => note('stop'),
    commercialBreak: before => { note('commercialBreak'); return new Promise(r => setTimeout(() => { if (before) before(); ad(); }, 40) && setTimeout(r, 300)); },
    rewardedBreak: before => { note('rewardedBreak'); return new Promise(r => setTimeout(() => { if (before) before(); ad(); }, 40) && setTimeout(() => r(P.reward), 300)); },
  };
};
const page = await (await browser.newContext({ viewport: { width: 1100, height: 720 } })).newPage();
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
await page.addInitScript(FAKE);
const ev = (f, a) => page.evaluate(f, a);
const load = async cfg => {
  await page.goto(GAME + '?scale=1&poki=' + encodeURIComponent(JSON.stringify(cfg)));
  await page.waitForFunction(() => typeof G !== 'undefined' && G.state === 'home', null, { timeout: 60000, polling: 200 });
  await page.waitForTimeout(150);
};
const log = () => ev(() => window.__poki ? __poki.log.join(' ') : '');
const clear = () => ev(() => { if (window.__poki) __poki.log.length = 0; });
const frames = (n = 10) => ev(n => { for (let i = 0; i < n; i++) step(1 / 60); }, n);
const finish = () => ev(() => { G.round.T = G.round.t; for (let i = 0; i < 200 && G.state !== 'results'; i++) { readInput(); updateGame(1 / 30); } });
const x2Shown = async () => { await page.waitForTimeout(2200); return ev(() => !$('btnX2').hidden); };
const coins = () => ev(() => G.save.coins);

ok(fs.readFileSync(path.join(root, 'dist', 'poki', 'index.html'), 'utf8').includes('<script src="https://game-cdn.poki.com/scripts/v2/poki-sdk.js"></script>'), "Poki's copy loads its SDK in its head");
ok(fs.existsSync(path.join(root, 'dist', 'goobble-poki.zip')), "Poki's zip is built");
// 1. boot, and the first PLAY: a commercial break (Poki decides whether an ad shows), held and silent, then play
await load({});
ok((await log()) === 'init loaded', 'boot: init, gameLoadingFinished once home is up: ' + await log());
ok(await ev(() => PORTAL.data === null), 'saves in localStorage');
await clear();
await page.click('#btnPlay', { force: true });
await page.waitForTimeout(100);
const during = await ev(() => ({ ad: PORTAL.ad, cls: document.body.classList.contains('portal-ad'), state: G.state }));
await page.keyboard.press('Enter'); await page.keyboard.press('KeyP');
await page.waitForTimeout(400); await frames(3);
ok(during.ad && during.cls && during.state === 'home', 'PLAY: the break holds the game (catcher on, keys ignored, still on home)');
ok((await log()) === 'commercialBreak start' && await ev(() => G.state) === 'play', 'commercialBreak, then gameplayStart: ' + await log());
ok(/^asked:(suspended|none)$/.test(await ev(() => __poki.audio.join(' '))), 'sound off during the break: ' + await ev(() => __poki.audio.join(' ')));
ok(await ev(() => SFX.ctx ? SFX.ctx.state !== 'suspended' : true), 'sound back after it');
// 2. pause, Resume (no break), a pause from losing focus (on Poki a stop too), time's up
await clear();
await ev(() => pauseGame()); await ev(() => resumeGame());
await ev(() => window.dispatchEvent(new Event('blur'))); await ev(() => resumeGame());
ok((await log()) === 'stop start stop start', 'pause/Resume twice (once from lost focus): stop start stop start, no break: ' + await log());
await clear(); await finish();
ok((await log()) === 'stop', "time's up: stop");
// 3. x2 on results: a rewarded break; the round's coins again; then PLAY with no break straight after it
ok(await x2Shown(), 'results: x2 offered');
let c0 = await coins(); const rc = await ev(() => G.round.coins);
await clear(); await page.click('#btnX2'); await page.waitForTimeout(450);
ok((await log()) === 'rewardedBreak' && (await coins()) === c0 + rc && await ev(() => $('btnX2').hidden), `x2: rewardedBreak, +${rc} coins, button gone`);
ok(await ev(() => JSON.parse(localStorage.getItem(SAVE_KEY)).coins) === c0 + rc, 'saved');
await clear(); await page.click('#btnAgain', { force: true }); await page.waitForTimeout(100); await frames(3);
ok((await log()) === 'start', 'PLAY straight after a rewarded break: no commercial break: ' + await log());
// 4. the next PLAY has its break again; a rewarded break that doesn't finish pays nothing
await finish(); await x2Shown(); await clear();
await page.click('#btnAgain', { force: true }); await page.waitForTimeout(400); await frames(3);
ok((await log()) === 'commercialBreak start', 'the next PLAY: commercial break again: ' + await log());
await finish(); await x2Shown();
await ev(() => { __poki.reward = false; });
c0 = await coins(); await page.click('#btnX2'); await page.waitForTimeout(450);
ok((await coins()) === c0 && await ev(() => $('btnX2').hidden), 'rewarded break not finished: no coins, button gone');
await ev(() => goHome());
// 5. the page doesn't scroll: arrow keys, space, the wheel
const prevented = await ev(() => {
  const k = new KeyboardEvent('keydown', { key: 'ArrowDown', cancelable: true, bubbles: true }); window.dispatchEvent(k);
  const s = new KeyboardEvent('keydown', { key: ' ', cancelable: true, bubbles: true }); window.dispatchEvent(s);
  const w = new WheelEvent('wheel', { deltaY: 100, cancelable: true, bubbles: true }); window.dispatchEvent(w);
  return [k.defaultPrevented, s.defaultPrevented, w.defaultPrevented];
});
ok(prevented.every(Boolean), 'arrow keys, space and the wheel kept from scrolling the page: ' + prevented);
// 6. init failing (an ad blocker): the game loads and plays, no x2
await load({ initFail: true });
ok((await log()) === 'init loaded', 'init failing: the game loads all the same: ' + await log());
await page.click('#btnPlay', { force: true }); await page.waitForTimeout(400); await frames(3);
ok(await ev(() => G.state) === 'play', 'init failing: plays');
await finish();
ok(!(await x2Shown()), 'init failing: no x2');
await ev(() => goHome());
// 7. no SDK (the plain file)
await load({ none: true });
await page.click('#btnPlay', { force: true }); await page.waitForTimeout(100); await frames(3);
ok(await ev(() => G.state === 'play' && PORTAL.kind === null), 'no SDK: plays at once');
await finish();
ok(!(await x2Shown()), 'no SDK: no x2');
console.log(fails ? `${fails} FAILED` : 'all ok');
console.log(errors.slice(0, 5).join('\n') || 'no errors');
await browser.close();

// CrazyGames: the SDK v3 calls, ads, mute, saves and device type (src/11b-portal.js), with a stand-in SDK that
// follows the documented calls (docs.crazygames.com/sdk) and logs them, its ads taking 300 ms. The stand-in's mode
// comes in the page's address (?cg=...), so each load can change it: ads on (Full Launch), ads off (Basic Launch), an
// ad blocker, the Data module off, muteAudio on, a phone, and another site ('disabled').
// Then (REAL=1, the default) CrazyGames' copy served on localhost with CrazyGames' real SDK script, in its 'local'
// mode (no real ads: its own stand-in overlay). The browser here can't reach the web, so the script is fetched with
// curl into test/shots/ (CG_SDK=path to use another copy) and handed to the page in its place.
// usage: node test/portal-crazy.mjs   (REAL=0 skips the real-SDK part)
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const GAME = 'file://' + path.join(root, 'dist', 'goobble.html');
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
let fails = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const errors = [];
// the stand-in SDK: its Data module kept in localStorage under its own key, apart from the game's
const FAKE = () => {
  window.__raf = []; window.requestAnimationFrame = f => { window.__raf.push(f); return 1; };
  Document.prototype.hasFocus = function () { return window.__focus !== false; };
  const cfg = JSON.parse(new URLSearchParams(location.search).get('cg') || '{}');
  if (cfg.none) return;
  const C = window.__cg = { log: [], ms: 300, audio: [], listeners: [], ads: cfg.ads || 'on', adblock: !!cfg.adblock, dataOn: cfg.dataOn !== false, env: cfg.env || 'crazygames', mute: !!cfg.mute, device: cfg.device || 'desktop', fail: false };
  const note = n => C.log.push(n);
  const store = () => JSON.parse(localStorage.getItem('__cgdata') || '{}');
  const keep = d => localStorage.setItem('__cgdata', JSON.stringify(d));
  const guard = () => { if (C.dataOn) return; const e = new Error('dataModuleDisabled'); e.code = 'dataModuleDisabled'; throw e; };
  const live = () => { if (SDK.environment !== 'crazygames' && SDK.environment !== 'local') throw new Error('SDK disabled'); };
  const SDK = {
    environment: 'uninitialized',
    init: () => { note('init'); return new Promise(r => setTimeout(() => { SDK.environment = C.env; r(); }, 50)); },
    game: {
      loadingStart: () => { live(); note('loadingStart'); }, loadingStop: () => { live(); note('loadingStop'); },
      gameplayStart: () => { live(); note('start'); }, gameplayStop: () => { live(); note('stop'); },
      happytime: () => { live(); note('happytime'); },
      settings: { get muteAudio() { return C.mute; }, disableChat: false },
      addSettingsChangeListener: f => { live(); C.listeners.push(f); },
    },
    ad: {
      requestAd: (type, cb) => {
        live(); note(type);
        if (C.ads === 'disabled' || C.adblock) { setTimeout(() => cb.adError({ code: C.adblock ? 'adblock' : 'adsDisabled', message: 'no ads' }), 30); return; }
        if (C.ads === 'cooldown') { setTimeout(() => cb.adError({ code: 'adCooldown', message: 'too soon' }), 30); return; }
        C.audio.push('asked:' + (SFX.ctx ? SFX.ctx.state : 'none'));
        setTimeout(() => { cb.adStarted(); setTimeout(() => C.audio.push('playing:' + (SFX.ctx ? SFX.ctx.state : 'none')), 30); }, 80);
        setTimeout(() => { if (C.fail) cb.adError({ code: 'unfilled', message: 'No ad available' }); else cb.adFinished(); }, C.ms);
      },
      hasAdblock: () => Promise.resolve(C.adblock),
    },
    data: {
      getItem: k => { live(); guard(); const d = store(); return k in d ? d[k] : null; },
      setItem: (k, v) => { live(); guard(); const d = store(); d[k] = String(v); keep(d); },
      removeItem: k => { live(); guard(); const d = store(); delete d[k]; keep(d); },
      clear: () => { live(); guard(); keep({}); },
    },
    user: { get systemInfo() { live(); return { device: { type: C.device } }; } },
  };
  window.CrazyGames = { SDK };
};
const ctx = await browser.newContext({ viewport: { width: 1100, height: 720 } });
const page = await ctx.newPage();
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
await page.addInitScript(FAKE);
const ev = (f, a) => page.evaluate(f, a);
const load = async cfg => {
  await page.goto(GAME + '?scale=1&cg=' + encodeURIComponent(JSON.stringify(cfg)));
  await page.waitForFunction(() => typeof G !== 'undefined' && G.state === 'home', null, { timeout: 60000, polling: 200 })
    .catch(async e => { console.log('not home:', await ev(() => typeof G === 'undefined' ? 'no G' : G.state), errors.slice(-3).join(' | ')); throw e; });
  await page.waitForTimeout(150);
};
const log = () => ev(() => window.__cg ? __cg.log.join(' ') : '');
const clear = () => ev(() => { if (window.__cg) __cg.log.length = 0; });
const frames = (n = 10) => ev(n => { for (let i = 0; i < n; i++) step(1 / 60); }, n);
const play = async () => { await page.click('#btnPlay', { force: true }); await page.waitForTimeout(450); await frames(5); };
const again = async () => { await page.click('#btnAgain', { force: true }); await page.waitForTimeout(450); await frames(5); };
// time's up, then on to the results (the end's slow-down is 2.3 s of game time)
const finish = async () => { await ev(() => { G.round.T = G.round.t; for (let i = 0; i < 200 && G.state !== 'results'; i++) { readInput(); updateGame(1 / 30); } }); };
const x2Shown = async () => { await page.waitForTimeout(2200); return ev(() => !$('btnX2').hidden); };
const coins = () => ev(() => G.save.coins);

// 1. Full Launch, a fresh player
await load({});
ok((await log()) === 'init loadingStart loadingStop', 'boot: init, loadingStart, loadingStop once home is up: ' + await log());
ok(await ev(() => PORTAL.kind === 'crazy' && !!PORTAL.data), 'the Data module holds the save');
await clear(); await play();
ok((await log()) === 'start', 'first PLAY: straight into play, no ad: ' + await log());
await clear();
await ev(() => pauseGame()); await ev(() => resumeGame());
ok((await log()) === 'stop start', 'pause and Resume: stop, start, no ad: ' + await log());
await clear();
await ev(() => { window.__focus = false; window.dispatchEvent(new Event('blur')); });
ok(await ev(() => G.state) === 'pause' && (await log()) === '', 'a pause from losing focus: paused, no stop sent');
await ev(() => { window.__focus = true; resumeGame(); });
ok((await log()) === '', 'and back: no second start');
await clear();
await ev(() => { GOO.r = 116; GOO.eatS = GOO.r * EAT_RATIO; }); await frames(2);
ok((await log()) === 'happytime', 'the third star: happytime once: ' + await log());
await clear(); await finish();
ok((await log()) === 'stop', "time's up: stop: " + await log());
ok(!(await x2Shown()), 'first results: no x2 (no ad has answered yet, so it is not known whether ads are on)');
// 2. the next round: a midgame ad first, the game held and silent once it starts
await clear();
await page.click('#btnAgain', { force: true });
await page.waitForTimeout(40);
const during = await ev(() => ({ ad: PORTAL.ad, cls: document.body.classList.contains('portal-ad'), state: G.state }));
await page.keyboard.press('KeyP');
await page.waitForTimeout(450); await frames(3);
ok(during.ad && during.cls && during.state === 'results', 'PLAY on results: the ad on its way holds the game (catcher on, still on results)');
ok((await log()) === 'midgame start', 'midgame, then start only after it: ' + await log());
const au = await ev(() => __cg.audio.join(' '));
ok(/^asked:(running|none|suspended) playing:(suspended|none)$/.test(au), 'sound off only once the ad started: ' + au);
ok(await ev(() => G.state) === 'play' && await ev(() => SFX.ctx ? SFX.ctx.state !== 'suspended' : true), 'the round plays, sound back');
await finish();
ok(await x2Shown(), 'results after an ad played: x2 offered');
// 3. x2: a rewarded ad, the round's coins again, saved in the Data module; then no midgame straight after
let c0 = await coins(); const rc = await ev(() => G.round.coins);
await clear(); await page.click('#btnX2'); await page.waitForTimeout(500);
ok((await log()) === 'rewarded' && (await coins()) === c0 + rc, `x2: rewarded, +${rc} coins (${c0} -> ${await coins()})`);
ok(await ev(() => $('btnX2').hidden), 'x2 gone after use');
ok(await ev(() => JSON.parse(JSON.parse(localStorage.getItem('__cgdata'))[SAVE_KEY]).coins) === c0 + rc, 'the coins are in the Data module');
await clear(); await again();
ok((await log()) === 'start', 'PLAY straight after a rewarded ad: no midgame: ' + await log());
// 4. a rewarded ad that fails pays nothing
await finish(); await clear(); await page.click('#btnAgain', { force: true }); await page.waitForTimeout(450); await frames(3);
await finish(); await x2Shown();
c0 = await coins();
await ev(() => { __cg.fail = true; }); await page.click('#btnX2'); await page.waitForTimeout(500);
ok((await coins()) === c0 && await ev(() => $('btnX2').hidden), 'rewarded ad with an error (unfilled): no coins, button gone');
await ev(() => { __cg.fail = false; });
// 5. saves survive a reload through the Data module; a save in localStorage only is carried over once
const keepC = await coins();
await ev(() => goHome());
await load({});
ok((await coins()) === keepC, `reload: coins ${keepC} from the Data module`);
await ev(() => { localStorage.setItem('__cgdata', '{}'); const s = defaultSave(); s.coins = 777; localStorage.setItem(SAVE_KEY, JSON.stringify(s)); });
await load({});
ok((await coins()) === 777 && await ev(() => JSON.parse(JSON.parse(localStorage.getItem('__cgdata'))[SAVE_KEY]).coins) === 777, "a localStorage save carried into an empty Data module");
// 6. the Data module off: localStorage
await ev(() => { localStorage.setItem(SAVE_KEY, JSON.stringify(Object.assign(defaultSave(), { coins: 55 }))); });
await load({ dataOn: false });
ok(await ev(() => PORTAL.data === null) && (await coins()) === 55, 'Data module off: the save from localStorage');
// 7. mute
await load({ mute: true });
await ev(() => SFX.unlock());
ok(await ev(() => SFX.master.gain.value) === 0, 'muteAudio on from the start: silent');
await ev(() => { __cg.mute = false; __cg.listeners.forEach(f => f({ muteAudio: false })); });
ok(await ev(() => SFX.master.gain.value > 0), 'muteAudio off live: sound');
await ev(() => { G.save.settings.sound = false; SFX.setOn(false); __cg.listeners.forEach(f => f({ muteAudio: false })); });
ok(await ev(() => SFX.master.gain.value) === 0, "the game's own switch off: still silent");
await ev(() => { G.save.settings.sound = true; SFX.setOn(true); saveGame(); });
// 8. Basic Launch: the second round's midgame answers adsDisabled; no more asks, no x2, play goes on
await load({ ads: 'disabled' });
await play(); await finish(); await clear(); await again();
ok((await log()) === 'midgame start' && await ev(() => PORTAL.adsOn) === false, 'Basic Launch: one midgame ask (adsDisabled), the round starts: ' + await log());
await finish();
ok(!(await x2Shown()), 'Basic Launch: no x2');
await clear(); await again();
ok((await log()) === 'start', 'Basic Launch: no more ad asks: ' + await log());
await finish();
// 9. an ad blocker
await load({ adblock: true });
await play(); await finish();
ok(!(await x2Shown()), 'ad blocker: no x2');
await clear(); await again();
ok((await log()) === 'start', 'ad blocker: no ad asked, play goes on: ' + await log());
await finish();
// 10. a phone (its device type): the touch layout
await load({ device: 'mobile' });
ok(await ev(() => document.body.classList.contains('touch-ui')), 'device type mobile: touch layout');
await load({ device: 'desktop' });
ok(await ev(() => !document.body.classList.contains('touch-ui')), 'device type desktop: none');
// 11. another site ('disabled'): the SDK is ignored, the game is the plain one
await load({ env: 'disabled' });
ok((await log()) === 'init' && await ev(() => PORTAL.kind === null), 'another site: init only, then left alone');
await play();
ok(await ev(() => G.state) === 'play' && (await log()) === 'init', 'another site: plays, no calls');
await finish();
ok(!(await x2Shown()), 'another site: no x2');
await ev(() => goHome());
// 12. no SDK at all (the plain file)
await load({ none: true });
await play();
ok(await ev(() => G.state === 'play' && PORTAL.kind === null), 'no SDK: plays as the plain file');
await finish();
await page.close();

// 13. CrazyGames' copy with its real SDK, on localhost (its 'local' mode)
if (process.env.REAL !== '0') {
  const html = fs.readFileSync(path.join(root, 'dist', 'crazygames', 'index.html'));
  const SDK_URL = 'https://sdk.crazygames.com/crazygames-sdk-v3.js', sdkFile = process.env.CG_SDK || path.join(root, 'test', 'shots', 'crazygames-sdk-v3.js');
  ok(html.includes(`<script src="${SDK_URL}"></script>`), "CrazyGames' copy loads SDK v3 in its head");
  if (!process.env.CG_SDK) { try { execFileSync('curl', ['-sS', '-o', sdkFile, SDK_URL]); } catch (e) { console.log('  (could not fetch the SDK: ' + e.message.split('\n')[0] + ')'); } }
  const srv = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html' }); r.end(html); }).listen(0);
  const port = srv.address().port;
  const p2 = await browser.newPage({ viewport: { width: 1100, height: 720 } });
  await p2.route(SDK_URL, r => r.fulfill({ body: fs.readFileSync(sdkFile), contentType: 'application/javascript' }));
  const rerr = [];
  p2.on('pageerror', e => rerr.push(e.message));
  p2.on('console', m => { if (m.type() === 'error') rerr.push(m.text()); });
  try {
    await p2.goto(`http://localhost:${port}/?scale=1`);
    await p2.waitForFunction(() => typeof G !== 'undefined' && G.state === 'home', null, { timeout: 60000, polling: 200 });
    const st = await p2.evaluate(() => ({ kind: PORTAL.kind, env: window.CrazyGames && CrazyGames.SDK.environment, data: !!PORTAL.data }));
    const ver = ((fs.readFileSync(sdkFile, 'utf8').match(/version:"\d+\.\d+\.\d+"/g) || []).pop() || '').replace(/\D*(\d.*)"/, '$1');
    ok(st.kind === 'crazy' && st.env === 'local' && st.data, `real SDK (${ver}) on localhost: environment ${st.env}, Data module on`);
    await p2.evaluate(() => { G.save.coins = 4321; saveGame(); });
    await p2.reload();
    await p2.waitForFunction(() => typeof G !== 'undefined' && G.state === 'home', null, { timeout: 60000, polling: 200 });
    ok(await p2.evaluate(() => G.save.coins) === 4321, 'real SDK: the save back after a reload');
    await p2.click('#btnPlay', { force: true }); await p2.waitForTimeout(1500);
    ok(await p2.evaluate(() => G.state) === 'play', 'real SDK: first PLAY plays');
    await p2.evaluate(() => { G.round.T = G.round.t; });
    await p2.waitForFunction(() => G.state === 'results', null, { timeout: 30000, polling: 200 });
    await p2.click('#btnAgain', { force: true });
    await p2.waitForTimeout(1500);
    await p2.screenshot({ path: path.join(root, 'test', 'shots', 'P-crazy-real-midgame.png') });
    const mid = await p2.evaluate(() => ({ ad: PORTAL.ad, state: G.state }));
    console.log(`  real SDK, 1.5 s after PLAY on results: ad on its way ${mid.ad}, state ${mid.state} (shots/P-crazy-real-midgame.png)`);
    await p2.waitForFunction(() => G.state === 'play', null, { timeout: 60000, polling: 200 }).catch(() => {});
    ok(await p2.evaluate(() => G.state) === 'play', 'real SDK: after its stand-in midgame ad, the round plays');
    ok(!rerr.length, 'real SDK: no page errors' + (rerr.length ? ': ' + rerr.slice(0, 3).join(' | ') : ''));
  } catch (e) { ok(false, 'real SDK part: ' + e.message.split('\n')[0]); }
  srv.close();
}
console.log(fails ? `${fails} FAILED` : 'all ok');
console.log(errors.slice(0, 5).join('\n') || 'no errors');
await browser.close();

// ============================================================
// Web portals (Poki, CrazyGames): the start and stop signals around play, ads, mute, saves
// ============================================================
// Each portal's copy of the game loads that portal's SDK first (build.mjs writes dist/poki/index.html and
// dist/crazygames/index.html). This file talks to whichever is there and does nothing when neither is (the plain
// file, or a portal's copy behind an ad blocker): no ads, the x2 button hidden, saves in localStorage.
// Fitted from Project Gel's 16a-portal.js, which passed its tests on both portals.
// What Poki asks (developers.poki.com): load the game even if init fails; gameLoadingFinished once the game is
// ready; gameplayStart and gameplayStop around actual play; a commercial break only as the player heads into play
// (PLAY here), never on the way out to a menu; a rewarded break only from a button the player pressed, marked with
// a video icon, not green; the game's sound off and its keys ignored while an ad shows; no reward unless it played.
// What CrazyGames asks (docs.crazygames.com): init before any other call (on any other site its calls throw, so the
// game goes on without it); loadingStart and loadingStop around loading; gameplayStart and gameplayStop around play,
// but not for losing focus; happytime for big moments, sparingly (here: the third star); a midgame ad only at a
// break, never on a menu button and never mid-round (so not on Resume), at most one in 3 minutes (the SDK answers an
// early one with 'adCooldown'); the game held from the request until adFinished or adError, its sound off only once
// adStarted; a rewarded ad paid on adFinished and never on adError, not offered too often, not on a play screen,
// never chained with a midgame ad; no video button that can't do anything (Basic Launch has no ads at all, so the
// button stays hidden until an ad's answer shows ads are on); its muteAudio setting above the game's own sound
// switch; saves through its Data module; the device type from its system info.
const PORTAL = {
  kind: null, sdk: null, ready: false, loaded: false, playing: false, want: false, ad: false, muted: false,
  // mute: CrazyGames' muteAudio setting; adsOn: whether ads can play this session (CrazyGames: null until an ad
  // answers; Poki: false when its init failed); data: CrazyGames' Data module, when the submission turned it on
  mute: false, adsOn: null, data: null,
  // a round has started this session (no midgame ad before the first, on CrazyGames); the last ad was a rewarded
  // one (no midgame ad straight after it)
  rounds: 0, afterReward: false,
};
// (boot calls this first thing, and waits for it only on CrazyGames, whose Data module holds the save)
function portalInit() {
  const cg = window.CrazyGames && window.CrazyGames.SDK;
  if (cg && typeof cg.init === 'function') return crazyInit(cg);
  const sdk = window.PokiSDK;
  if (!sdk || typeof sdk.init !== 'function') return Promise.resolve();
  PORTAL.kind = 'poki'; PORTAL.sdk = sdk;
  // (init failing is how Poki's SDK says an ad blocker is on: the game goes on, with no x2 offered)
  const done = ok => { PORTAL.ready = true; if (!ok) PORTAL.adsOn = false; };
  try { Promise.resolve(sdk.init()).then(() => done(true), () => done(false)); } catch (_) { done(false); }
  return Promise.resolve();
}
async function crazyInit(cg) {
  // (a hung init must not keep the game from loading)
  try { await Promise.race([cg.init(), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 6000))]); } catch (_) { return; }
  // ('crazygames' on its site, 'local' on localhost for testing; anywhere else every call throws)
  if (cg.environment !== 'crazygames' && cg.environment !== 'local') return;
  PORTAL.kind = 'crazy'; PORTAL.sdk = cg; PORTAL.ready = true;
  try { cg.game.loadingStart(); } catch (_) { /* the game loads all the same */ }
  // saves: the Data module throws when the submission's Progress Save is not set to it; localStorage keeps them then
  try { cg.data.getItem(SAVE_KEY); PORTAL.data = cg.data; } catch (_) { PORTAL.data = null; }
  // (progress already in this browser, from a copy without the Data module, is carried over once)
  if (PORTAL.data) { try { if (PORTAL.data.getItem(SAVE_KEY) == null) { const v = localStorage.getItem(SAVE_KEY); if (v != null) PORTAL.data.setItem(SAVE_KEY, v); } } catch (_) { /* nothing to carry */ } }
  try {
    PORTAL.mute = !!(cg.game.settings && cg.game.settings.muteAudio);
    cg.game.addSettingsChangeListener(s => { PORTAL.mute = !!(s && s.muteAudio); SFX.setOn(SFX.on); });
  } catch (_) { /* no setting: the game's own */ }
  // the device, from its system info (its rule: not from touch): phones and tablets get the touch layout
  try { const t = cg.user.systemInfo.device.type; document.body.classList.toggle('touch-ui', t === 'mobile' || t === 'tablet'); } catch (_) { /* the screen's own pointer, then */ }
  // (an ad blocker: no ads this session)
  try { Promise.resolve(cg.ad.hasAdblock()).then(b => { if (b) PORTAL.adsOn = false; }, () => {}); } catch (_) { /* unknown until an ad answers */ }
}
// the x2 button shows only where an ad can play (CrazyGames: once an ad's answer showed ads are on; Poki: unless its
// init failed)
const portalAds = () => !!(PORTAL.sdk && PORTAL.ready) && (PORTAL.kind === 'crazy' ? PORTAL.adsOn === true : PORTAL.adsOn !== false);
const PORTAL_CALLS = {
  poki: { loaded: 'gameLoadingFinished', start: 'gameplayStart', stop: 'gameplayStop' },
  crazy: { loaded: 'loadingStop', start: 'gameplayStart', stop: 'gameplayStop', happy: 'happytime' },
};
function portalCall(what) {
  try {
    if (!PORTAL.sdk || !PORTAL.ready) return;
    const name = PORTAL_CALLS[PORTAL.kind][what], obj = PORTAL.kind === 'crazy' ? PORTAL.sdk.game : PORTAL.sdk;
    if (name && typeof obj[name] === 'function') obj[name]();
  } catch (_) { /* the game goes on */ }
}
// the home screen is up (boot)
function portalLoaded() { if (PORTAL.loaded) return; PORTAL.loaded = true; portalCall('loaded'); portalSync(); }
// play is a round being played and nothing else: pause, time's up, the results and home all stop it. On CrazyGames
// a pause from losing focus (another tab, a click outside the game) is not a stop.
function portalPlay(on) {
  if (!on && PORTAL.kind === 'crazy' && PORTAL.want && G.state === 'pause' && (document.hidden || !document.hasFocus())) return;
  PORTAL.want = !!on; portalSync();
}
function portalSync() {
  if (!PORTAL.loaded || PORTAL.ad || PORTAL.want === PORTAL.playing) return;
  PORTAL.playing = PORTAL.want;
  portalCall(PORTAL.playing ? 'start' : 'stop');
}
// a big moment: the third star
function portalHappy() { portalCall('happy'); }
// an ad on its way: no keys, no clicks (a screen-wide catcher, index.html body.portal-ad), no play
function portalAdHold() {
  PORTAL.ad = true;
  INPUT.keys.clear(); touchRelease();
  document.body.classList.add('portal-ad');
  if (PORTAL.playing) { PORTAL.playing = false; portalCall('stop'); }
}
// the ad is showing: the game's sound off
function portalAdMute() {
  try { if (SFX.ctx && SFX.ctx.state === 'running') { SFX.ctx.suspend(); PORTAL.muted = true; } } catch (_) { /* no sound to stop */ }
}
function portalAdEnd() {
  PORTAL.ad = false;
  document.body.classList.remove('portal-ad');
  try { if (PORTAL.muted && SFX.ctx) SFX.ctx.resume(); } catch (_) { /* ignore */ }
  PORTAL.muted = false;
  portalSync();
}
// One CrazyGames ad; done(code): null when it played to the end, else its error's code. What an answer says about
// ads this session: off for good in Basic Launch or behind a blocker ('adsDisabled', 'adblock'); on when one played,
// or none was to hand just then, or it was too soon after the last ('unfilled', 'adCooldown').
function crazyAd(type, done) {
  let fin = false;
  const end = code => {
    if (fin) return; fin = true;
    if (code === 'adsDisabled' || code === 'adblock') PORTAL.adsOn = false;
    else if (code === null || code === 'unfilled' || code === 'adCooldown') PORTAL.adsOn = true;
    portalAdEnd(); done(code);
  };
  try {
    PORTAL.sdk.ad.requestAd(type, {
      adStarted: () => { PORTAL.adsOn = true; portalAdMute(); },
      adFinished: () => end(null),
      adError: e => end((e && e.code) || 'other'),
    });
  } catch (_) { end('other'); }
}
// A round is about to start from PLAY (home or results): a commercial break first, then go (at once without an SDK;
// the portal decides whether an ad really shows). Not before a session's first round on CrazyGames (straight into
// play), and not straight after a rewarded ad. A second press while one is on its way does nothing.
function portalBreak(go) {
  if (PORTAL.ad) return;
  const first = PORTAL.rounds === 0, after = PORTAL.afterReward;
  PORTAL.afterReward = false;
  const start = () => { PORTAL.rounds++; go(); };
  if (after) { start(); return; }
  if (PORTAL.kind === 'crazy') {
    if (!PORTAL.ready || first || PORTAL.adsOn === false) { start(); return; }
    portalAdHold();
    crazyAd('midgame', start);
    return;
  }
  if (!PORTAL.sdk || !PORTAL.ready) { start(); return; }
  portalAdHold(); portalAdMute();
  let fin = false;
  const end = () => { if (fin) return; fin = true; portalAdEnd(); start(); };
  try { Promise.resolve(PORTAL.sdk.commercialBreak(() => {})).then(end, end); } catch (_) { end(); }
}
// a rewarded ad: done(true) only when it played to the end
function portalReward(done) {
  if (PORTAL.ad) return;
  if (!portalAds()) { done(false); return; }
  const fin1 = ok => { if (ok) PORTAL.afterReward = true; done(ok); };
  if (PORTAL.kind === 'crazy') { portalAdHold(); crazyAd('rewarded', code => fin1(code === null)); return; }
  portalAdHold(); portalAdMute();
  let fin = false;
  const end = ok => { if (fin) return; fin = true; portalAdEnd(); fin1(ok === true); };
  try { Promise.resolve(PORTAL.sdk.rewardedBreak(() => {})).then(end, () => end(false)); } catch (_) { end(false); }
}
// The save goes through these: the portal's cloud save when it has one (CrazyGames' Data module), else this
// browser's localStorage. They throw as localStorage does (no storage, or full); the callers catch.
function storeGet(k) {
  if (PORTAL.data) { try { return PORTAL.data.getItem(k); } catch (_) { /* this browser's copy, then */ } }
  return localStorage.getItem(k);
}
function storeSet(k, v) {
  if (PORTAL.data) { try { PORTAL.data.setItem(k, v); return; } catch (_) { /* this browser's copy, then */ } }
  localStorage.setItem(k, v);
}

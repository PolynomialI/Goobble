// ============================================================
// Boot, the round's flow, and the frame loop
// ============================================================
const MAIN = { last: 0, acc: 0, n: 0, maxScale: 1, auto: true, boot: {}, fps: null };
// (how long each step of loading took, for test/loadtime.mjs)
let _bt = performance.now();
const bootMark = k => { const n = performance.now(); MAIN.boot[k] = Math.round(n - _bt); _bt = n; };
const tick = () => new Promise(r => setTimeout(r, 0));
async function boot() {
  bootMark('script');
  const bar = v => { $('loadBar').style.width = (v * 100) + '%'; };
  const pi = portalInit();
  if (window.CrazyGames && window.CrazyGames.SDK) await pi;
  G.save = loadSave();
  SFX.setOn(G.save.settings.sound);
  bar(0.1); await tick();
  bootMark('tick1');
  const canvas = $('gl');
  gooInit();
  bootMark('gooInit');
  let ok = false;
  try { ok = renderInit(canvas); } catch (e) { console.error(e); ok = false; }
  bootMark('renderInit');
  if (!ok) { const el = $('loadError'); el.textContent = 'Your browser could not start WebGL 2.'; el.hidden = false; return; }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); const el = $('loadError'); el.textContent = 'The graphics stopped. Reload the page to play on.'; el.hidden = false; show('loading'); G.state = 'loading'; });
  bar(0.6); await tick();
  bootMark('tick2');
  // a sharp picture without drawing more than 1.5 pixels a CSS pixel; the frame loop lowers it if frames run slow
  const dpr = window.devicePixelRatio || 1, q = new URLSearchParams(location.search);
  MAIN.maxScale = Math.min(1, 1.5 / dpr);
  R.scale = MAIN.maxScale;
  if (q.has('scale')) { R.scale = MAIN.maxScale = +q.get('scale') || 1; MAIN.auto = false; }
  // ?fps: a corner readout for checks on real machines, once a second: frames a second, the average and slowest
  // frame, the game's own JavaScript time a frame, and the drawing scale (100% = every pixel of the window)
  if (q.has('fps')) {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;left:6px;bottom:6px;z-index:3000;pointer-events:none;font:12px/1.3 monospace;color:#fff;background:rgba(0,0,0,.55);padding:3px 6px;border-radius:4px';
    document.body.appendChild(el);
    MAIN.fps = { el, n: 0, t: 0, max: 0, js: 0 };
  }
  uiInit();
  inputInit(canvas);
  bootMark('ui');
  newRound();
  bootMark('newRound');
  if (!renderReady()) { const el = $('loadError'); el.textContent = 'Your browser could not start WebGL 2.'; el.hidden = false; return; }
  bootMark('shaders');
  bar(1); await tick();
  bootMark('tick3');
  G.state = 'home'; G.cam.home = 1;
  renderResize();
  uiHome();
  portalLoaded();
  MAIN.last = performance.now();
  requestAnimationFrame(frame);
}
// ---------- the round's flow ----------
function startRound() {
  if (G.state !== 'home' && G.state !== 'results') return;
  G.gearOpen = false;
  // from home the camera pulls back from the goo; a new round after another swoops down over a new city
  const fresh = !G.round.used;
  if (!fresh) newRound();
  G.round.used = true;
  G.state = 'play';
  G.cam.intro = fresh ? 0 : 1;
  touchRelease();
  missionsStart();
  uiHud();
  portalPlay(true);
  SFX.play('boop', 1.2);
}
function goHome() { newRound(); G.state = 'home'; portalPlay(false); uiHome(); }
function pauseGame() { if (G.state !== 'play') return; G.state = 'pause'; touchRelease(); INPUT.keys.clear(); uiSound(); show('pause'); portalPlay(false); }
function resumeGame() { if (G.state !== 'pause') return; G.state = 'play'; show('hud'); MAIN.last = performance.now(); portalPlay(true); }
function showResults() {
  if (G.state !== 'end') return;
  const R0 = G.round, coins = roundCoins(), M = MS(), best = R0.maxD > (M.best || 0) + 1e-6;
  if (best) M.best = R0.maxD;
  G.save.stars += R0.stars;
  const mis = missionsCommit();
  G.save.coins += coins + mis.coins; G.save.rounds++; R0.coins = coins;
  saveGame();
  G.state = 'results';
  SFX.play(R0.stars ? 'win' : 'coin');
  uiResults(coins, best, mis);
}
// ---------- the frame ----------
function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - MAIN.last) / 1000;
  MAIN.last = now;
  if (!(raw > 0) || PORTAL.ad) return;   // (a portal's ad: the game holds still)
  const dt = Math.min(raw, 1 / 20);
  const F = MAIN.fps, t0 = F ? performance.now() : 0;
  step(dt);
  if (F) {
    F.n++; F.t += raw; F.max = Math.max(F.max, raw); F.js += performance.now() - t0;
    if (F.t >= 1) { F.el.textContent = `${Math.round(F.n / F.t)} fps  ${(F.t / F.n * 1000).toFixed(1)} ms  worst ${(F.max * 1000).toFixed(0)} ms  js ${(F.js / F.n).toFixed(1)} ms  ${Math.round(R.scale * 100)}%`; F.n = F.t = F.max = F.js = 0; }
  }
  // slow frames: draw fewer pixels (and more again when there's room), checked every second
  if (MAIN.auto) {
    MAIN.acc += raw; MAIN.n++;
    if (MAIN.acc > 1) {
      const avg = MAIN.acc / MAIN.n;
      if (avg > 1 / 45 && R.scale > 0.55) R.scale = Math.max(0.55, R.scale - 0.1);
      else if (avg < 1 / 58 && R.scale < MAIN.maxScale) R.scale = Math.min(MAIN.maxScale, R.scale + 0.05);
      MAIN.acc = 0; MAIN.n = 0;
    }
  }
}
function step(dt) {
  if (G.state === 'loading') return;
  readInput();
  const w = R.w, h = R.h;
  renderResize();
  R.time += dt;
  if (G.state !== 'pause') { G.t += dt; updateGame(dt); }
  else if (w !== R.w || h !== R.h) setCamera(R.cam, R.target, R.fov);
  // (a new colour blends in)
  for (let k = 0; k < 3; k++) GOO.color[k] = damp(GOO.color[k], G.stats.color[k], 9, dt);
  // the shadow map covers the view: centred up the screen from the goo, as wide as the camera is far
  const D = Math.hypot(R.cam[0] - R.target[0], R.cam[1] - R.target[1], R.cam[2] - R.target[2]);
  shadowSetup([R.target[0], 0, R.target[2] - D * 0.3], D * 1.25 + 3);
  collectScene(collectGooThings);
  uploadGoo();
  renderFrame({ goo: true });
  drawOverlay();
  uiFrame();
}
boot();

// ============================================================
// The screens: loading, home, the HUD, pause, results
// ============================================================
const UI = { shown: null, meterD: -1, clockS: -1, coinsShown: 0 };
const STAR_SVG = '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.2 1.3-6.6L2.5 9.3l6.6-.8z"/></svg>';
function show(id) {
  for (const s of ['loading', 'home', 'gear', 'hud', 'pause', 'results']) $(s).hidden = s !== id && !(id === 'pause' && s === 'hud') && !(id === 'results' && s === 'hud');
  UI.shown = id;
}
// the size meter runs on a log scale from the start size to the third star; the stars sit at their goals
function meterFrac(D) { const a = Math.log(G.stats ? G.stats.startR * 2 : 0.6), b = Math.log(GOALS[2]); return clamp((Math.log(D) - a) / (b - a), 0, 1); }
function uiInit() {
  $('btnPlay').onclick = () => { SFX.unlock(); SFX.play('click'); portalBreak(startRound); };
  $('btnPause').onclick = () => { SFX.play('click'); pauseGame(); };
  $('btnResume').onclick = () => { SFX.play('click'); resumeGame(); };
  $('btnPauseHome').onclick = () => { SFX.play('click'); goHome(); };
  $('btnResHome').onclick = () => { SFX.play('click'); goHome(); };
  $('btnAgain').onclick = () => { SFX.play('click'); portalBreak(startRound); };
  $('btnX2').onclick = () => { SFX.play('click'); uiDouble(); };
  const snd = () => { G.save.settings.sound = !G.save.settings.sound; SFX.setOn(G.save.settings.sound); saveGame(); uiSound(); SFX.play('click'); };
  $('btnSound').onclick = snd; $('btnPauseSound').onclick = snd;
  window.addEventListener('resize', fitUi);
  fitUi();
  gearInit();
}
function uiSound() { for (const id of ['btnSound', 'btnPauseSound']) $(id).classList.toggle('off', !G.save.settings.sound); }
function uiHome() {
  $('homeCoins').textContent = fmtNum(G.save.coins);
  $('homeBestPill').hidden = !G.save.best;
  $('homeBest').textContent = fmtSize(G.save.best);
  uiSound();
  $('btnGear').classList.toggle('ready', canAffordAny());
  uiMissionsHome();
  show('home');
}
function uiHud() {
  const meter = $('meter');
  meter.querySelectorAll('.st').forEach(e => e.remove());
  for (let i = 0; i < 3; i++) {
    const d = document.createElement('div');
    d.className = 'st'; d.innerHTML = STAR_SVG; d.style.left = (meterFrac(GOALS[i]) * 100) + '%';
    meter.appendChild(d);
  }
  UI.meterD = -1; UI.clockS = -1;
  $('banner').className = '';
  uiMissionsHud();
  show('hud');
}
function uiFrame() {
  if (UI.shown !== 'hud' || !G.round) return;
  const D = GOO.r * 2;
  if (Math.abs(D - UI.meterD) > UI.meterD * 0.004) {
    UI.meterD = D;
    $('meterT').textContent = fmtSize(D);
    $('meterFill').style.width = `calc(${(meterFrac(D) * 100).toFixed(2)}% - ${(meterFrac(D) * 6).toFixed(1)}px)`;
  }
  const left = Math.max(0, G.round.T - G.round.t), s = Math.ceil(left);
  if (s !== UI.clockS) {
    UI.clockS = s;
    $('clockT').textContent = fmtTime(left);
    $('clock').classList.toggle('low', s <= 10);
    if (s <= 10 && s > 0 && G.state === 'play') SFX.play('tick');
  }
  uiMissionsFrame();
}
let _bumpMeterT = 0;
function uiGulp(it) {
  // the meter jumps a little for anything worth seeing
  if (it.s > GOO.r * 0.5 && performance.now() - _bumpMeterT > 250) { _bumpMeterT = performance.now(); const m = $('meter'); m.classList.remove('bump'); void m.offsetWidth; m.classList.add('bump'); }
}
function uiStar(n) {
  const stars = $('meter').querySelectorAll('.st');
  if (stars[n - 1]) stars[n - 1].classList.add('on');
  const b = $('bigStar'), st = stars[n - 1];
  if (st) { const r1 = st.getBoundingClientRect(), r0 = b.getBoundingClientRect(); b.style.setProperty('--tx', (r1.left + r1.width / 2 - (r0.left + r0.width / 2)) + 'px'); b.style.setProperty('--ty', (r1.top + r1.height / 2 - (r0.top + r0.height / 2)) + 'px'); }
  b.classList.remove('go'); void b.offsetWidth; b.classList.add('go');
}
function uiEnd() { $('clockT').textContent = '0:00'; const b = $('banner'); b.textContent = 'TIME!'; b.className = ''; void b.offsetWidth; b.className = 'show'; }
function uiResults(coins, best, mis) {
  $('resSize').textContent = fmtSize(G.round.maxD);
  $('resBest').hidden = !best;
  const S = $('resStars'); S.innerHTML = '';
  for (let i = 0; i < 3; i++) { const w = document.createElement('div'); w.innerHTML = STAR_SVG; const svg = w.firstChild; if (i < G.round.stars) { svg.classList.add('on'); svg.style.animationDelay = (0.25 + i * 0.22) + 's'; setTimeout(() => SFX.play('coin'), 250 + i * 220); } S.appendChild(svg); }
  // the coins count up; then each mission done pops in and adds its coins
  const rows = uiMissionsResults(mis.done);
  $('resCoins').textContent = '+0';
  setTimeout(() => resCount(0, coins, 900), 300);
  let sum = coins;
  rows.forEach((row, i) => { const c = mis.done[i].c, from = sum; sum += c; setTimeout(() => { if (UI.shown !== 'results') return; row.classList.add('in'); SFX.play('coin', 1.2); resCount(from, from + c, 350); }, 1350 + i * 450); });
  UI.resSum = sum;
  // (a portal's rewarded ad: the round's coins again; offered once the counting is done, once a results screen)
  const x2 = $('btnX2'), round = G.round;
  x2.hidden = true; x2.classList.remove('in');
  if (coins > 0) setTimeout(() => { if (UI.shown === 'results' && G.round === round && !PORTAL.ad && portalAds()) { x2.hidden = false; x2.classList.add('in'); } }, 1500 + rows.length * 450);
  show('results');
}
function resCount(from, to, ms) {
  const el = $('resCoins'), t0 = performance.now();
  const step = () => { const u = Math.min(1, (performance.now() - t0) / ms); el.textContent = '+' + fmtNum(from + (to - from) * easeOutCubic(u)); if (u < 1 && UI.shown === 'results') requestAnimationFrame(step); };
  step();
}
function uiDouble() {
  const x2 = $('btnX2'), R0 = G.round;
  if (x2.hidden || PORTAL.ad || G.state !== 'results') return;
  portalReward(ok => {
    x2.hidden = true;
    if (!ok || G.round !== R0 || G.state !== 'results') return;
    G.save.coins += R0.coins; saveGame();
    SFX.play('coin', 1.1); setTimeout(() => SFX.play('coin', 1.3), 120);
    resCount(UI.resSum, UI.resSum + R0.coins, 600); UI.resSum += R0.coins;
  });
}
// ---------- small wide windows: the UI laid out 600 tall and scaled to fit (Project Gel's way) ----------
const UI_H = 600;
function fitUi() {
  const ui = $('ui'), w = window.innerWidth, h = window.innerHeight;
  const z = w >= h * 1.1 && h < UI_H ? Math.max(0.4, h / UI_H) : 1;
  ui.style.zoom = z === 1 ? '' : String(z);
  ui.style.setProperty('--vw', (w / z / 100) + 'px');
  ui.style.setProperty('--vh', (h / z / 100) + 'px');
}

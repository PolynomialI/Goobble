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
  $('homeStars').textContent = fmtNum(G.save.stars);
  const best = MS().best;
  $('homeBestPill').hidden = !best;
  $('homeBest').textContent = fmtSize(best);
  uiMaps();
  uiSound();
  $('btnGear').classList.toggle('ready', canAffordAny());
  uiMissionsHome();
  show('home');
}
// ---------- the maps on home ----------
// (each tile a little picture of its map; ids in the pictures are unique to each)
const MAP_ART = {
  city: '<svg class="art" viewBox="0 0 136 88" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="maC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6cc4ff"/><stop offset="1" stop-color="#d4f0ff"/></linearGradient></defs><rect width="136" height="88" fill="url(#maC)"/>'
    + '<rect x="6" y="36" width="18" height="42" fill="#a8b8c8"/><rect x="26" y="18" width="15" height="60" fill="#5a9ad0"/><rect x="43" y="42" width="20" height="36" fill="#e8c8a0"/><rect x="66" y="8" width="13" height="70" fill="#7fb8e0"/><path d="M72.5 0l3 8h-6z" fill="#dfe6ee"/><rect x="81" y="28" width="18" height="50" fill="#c8b8a0"/><rect x="101" y="44" width="20" height="34" fill="#d98a6a"/><rect x="122" y="30" width="14" height="48" fill="#8aa8c8"/>'
    + '<g fill="#fff" opacity=".55"><rect x="29" y="23" width="3" height="4"/><rect x="35" y="23" width="3" height="4"/><rect x="29" y="31" width="3" height="4"/><rect x="35" y="31" width="3" height="4"/><rect x="69" y="14" width="3" height="4"/><rect x="74" y="14" width="3" height="4"/><rect x="69" y="22" width="3" height="4"/><rect x="74" y="22" width="3" height="4"/><rect x="85" y="34" width="4" height="4"/><rect x="92" y="34" width="4" height="4"/><rect x="85" y="42" width="4" height="4"/><rect x="92" y="42" width="4" height="4"/></g>'
    + '<rect y="76" width="136" height="12" fill="#5fc050"/><ellipse cx="34" cy="74" rx="13" ry="11" fill="#6cf25a"/><ellipse cx="30" cy="69" rx="5" ry="3" fill="#fff" opacity=".5"/><circle cx="31" cy="73" r="1.8" fill="#0b2050"/><circle cx="38" cy="73" r="1.8" fill="#0b2050"/></svg>',
  jungle: '<svg class="art" viewBox="0 0 136 88" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="maJ" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc98a"/><stop offset="1" stop-color="#fff0c8"/></linearGradient></defs><rect width="136" height="88" fill="url(#maJ)"/>'
    + '<path d="M44 70L76 16h14l34 54z" fill="#7a6a5e"/><path d="M76 16h14l-3 6h-8z" fill="#ff7a2a"/><path d="M80 22l-6 22 4-4 2 12 3-14 4 8z" fill="#ff9a3a" opacity=".85"/><circle cx="82" cy="9" r="5" fill="#fff" opacity=".7"/><circle cx="89" cy="5" r="4" fill="#fff" opacity=".55"/>'
    + '<path d="M0 66q30-22 62-4t74-6v32H0z" fill="#3fae4a"/><path d="M0 74q40-12 76 0t60-2v16H0z" fill="#2f9a44"/>'
    + '<path d="M110 80c1-12 2-22 6-32" stroke="#9a7a52" stroke-width="3.4" fill="none" stroke-linecap="round"/><g fill="#36b04a"><path d="M116 48c-6-7-15-8-22-4 8-1 14 1 22 4z"/><path d="M116 48c6-7 15-8 21-3-7-1-13 0-21 3z"/><path d="M116 48c-3-9-1-15 5-18-3 5-4 10-5 18z"/><path d="M116 48c-8 0-13 5-15 12 4-5 9-9 15-12z"/></g>'
    + '<ellipse cx="34" cy="76" rx="13" ry="11" fill="#6cf25a"/><ellipse cx="30" cy="71" rx="5" ry="3" fill="#fff" opacity=".5"/><circle cx="31" cy="75" r="1.8" fill="#0b2050"/><circle cx="38" cy="75" r="1.8" fill="#0b2050"/></svg>',
  farm: '<svg class="art" viewBox="0 0 136 88" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="maF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd8ff"/><stop offset="1" stop-color="#fff3d0"/></linearGradient></defs><rect width="136" height="88" fill="url(#maF)"/>'
    + '<circle cx="114" cy="15" r="13" fill="#fff7c0" opacity=".45"/><circle cx="114" cy="15" r="8" fill="#fff4a8"/>'
    + '<path d="M0 50q34-16 70-6t66-4v48H0z" fill="#9fd872"/>'
    + '<path d="M95.2 46.5l2.2-16h4.2l2.2 16z" fill="#f4ead8"/><path d="M96.6 30.8a2.9 2.9 0 0 1 5.8 0z" fill="#7a4a3a"/><path d="M99.5 28.5l-10-9.5M99.5 28.5l10-9.5M99.5 28.5l-9.5 10M99.5 28.5l9.5 10" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle cx="99.5" cy="28.5" r="1.6" fill="#7a4a3a"/>'
    + '<path d="M0 62q40-14 80-6t56-2v34H0z" fill="#f2c84a"/><path d="M0 66.5q40-12 80-4.5t56-2M0 71q40-10 80-3t56-2" stroke="#dca42e" stroke-width="1.3" fill="none" opacity=".7"/>'
    + '<path d="M76 64.5V45.5a3.2 3.2 0 0 1 6.4 0v19z" fill="#e6ecf2"/><path d="M76 50.5h6.4M76 56.5h6.4" stroke="#b8c4d0" stroke-width="1"/>'
    + '<path d="M52 64.5V52.4l3-6 9-4.2 9 4.2 3 6v12.1z" fill="#d4473a"/><path d="M50.4 53l4.1-7.6 9.5-4.6 9.5 4.6 4.1 7.6h-2.7l-3.3-6-7.6-3.7-7.6 3.7-3.3 6z" fill="#7a3a32"/>'
    + '<rect x="59.5" y="55.5" width="9" height="9" fill="#a8322a"/><path d="M59.5 55.5l9 9M68.5 55.5l-9 9" stroke="#fff" stroke-width="1.1"/><rect x="59.5" y="55.5" width="9" height="9" fill="none" stroke="#fff" stroke-width="1.1"/><rect x="62.5" y="47.5" width="3" height="3" fill="#fff"/>'
    + '<path d="M0 74q44-10 84 0t52-2v16H0z" fill="#5fc050"/>'
    + '<rect x="9.4" y="56" width="3.2" height="14" rx="1.2" fill="#8a5a3a"/><circle cx="6.5" cy="55" r="6" fill="#3f9a3a"/><circle cx="16" cy="54.5" r="5.6" fill="#3f9a3a"/><circle cx="11" cy="49" r="6.4" fill="#4aae44"/>'
    + '<g><path d="M94 70.4h5.2c1.6 1.4 2.6 3.3 2.6 5.6s-1 4.2-2.6 5.6H94z" fill="#d8a838"/><circle cx="94" cy="76" r="5.6" fill="#f2c850"/><path d="M94 76m-3.4 0a3.4 3.4 0 1 0 3.4-3.4" stroke="#c8962a" stroke-width="1" fill="none" stroke-linecap="round"/></g>'
    + '<g><path d="M110 73.4h5.2c1.6 1.4 2.6 3.3 2.6 5.6s-1 4.2-2.6 5.6H110z" fill="#d8a838"/><circle cx="110" cy="79" r="5.6" fill="#f2c850"/><path d="M110 79m-3.4 0a3.4 3.4 0 1 0 3.4-3.4" stroke="#c8962a" stroke-width="1" fill="none" stroke-linecap="round"/></g>'
    + '<ellipse cx="34" cy="76" rx="13" ry="11" fill="#6cf25a"/><ellipse cx="30" cy="71" rx="5" ry="3" fill="#fff" opacity=".5"/><circle cx="31" cy="75" r="1.8" fill="#0b2050"/><circle cx="38" cy="75" r="1.8" fill="#0b2050"/></svg>',
};
const MAP_NAME = { city: 'CITY', jungle: 'JUNGLE', farm: 'FARM' };
const LOCK_SVG = '<svg viewBox="0 0 24 24"><path d="M7 10.5V7.5a5 5 0 0 1 10 0v3" fill="none" stroke="#fff" stroke-width="2.8"/><rect x="4.5" y="10" width="15" height="11.5" rx="3" fill="#fff"/><circle cx="12" cy="15.6" r="1.9" fill="#6a7a94"/></svg>';
function uiMaps() {
  const el = $('mapPick'), cur = curMap();
  el.innerHTML = MAP_ORDER.map((id, i) => {
    const open = mapOpen(id), fresh = open && !G.save.seen.includes(id);
    return `<button class="map-tile${id === cur ? ' sel' : ''}${open ? '' : ' locked'}${fresh ? ' new' : ''}" data-map="${id}" aria-label="${MAP_NAME[id]}" style="animation-delay:${(0.1 + i * 0.1).toFixed(2)}s">${MAP_ART[id]}<span class="nm">${MAP_NAME[id]}</span>${open ? '' : `<span class="lock">${LOCK_SVG}<b>${STAR_SVG}${MAPS[id].stars}</b></span>`}</button>`;
  }).join('');
  el.querySelectorAll('.map-tile').forEach(b => { b.onclick = () => pickMap(b.dataset.map, b); });
}
const reshake = el => { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };
// a tile pressed: a locked one shakes, with the stars pill; an open one makes its map and plays there from now on
function pickMap(id, el) {
  if (G.state !== 'home') return;
  SFX.unlock();
  if (!mapOpen(id)) { SFX.play('boing', 1.3); reshake(el); reshake($('homeStarsPill')); return; }
  if (!G.save.seen.includes(id)) G.save.seen.push(id);
  if (id !== curMap()) { G.save.map = id; newRound(); }
  SFX.play('click');
  saveGame();
  uiHome();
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

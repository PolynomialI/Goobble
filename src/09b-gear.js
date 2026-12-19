// ============================================================
// The gear screen: the goo's colour and its upgrades
// ============================================================
// Opened from home. The real goo stays on screen (the camera slides it to the left of the panel), so a new colour or
// an upgrade shows on it at once. Colours are free; upgrades cost coins (UPGRADES and upgradePrice in 11-save.js).
const GEAR_UI = [
  { key: 'size', name: 'SIZE', tile: 'linear-gradient(180deg, #c8ff9a, #4fd84a)', edge: '#2aa82e',
    icon: '<circle cx="12" cy="12" r="5.2" fill="#fff"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>' },
  { key: 'speed', name: 'SPEED', tile: 'linear-gradient(180deg, #ffd27a, #ff8f1f)', edge: '#d0650a',
    icon: '<path d="M13.5 2.5L5 13.5h6l-1.5 8 8.5-11h-6z" fill="#fff" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/>' },
  { key: 'magnet', name: 'MAGNET', tile: 'linear-gradient(180deg, #ff9db4, #ff4d6a)', edge: '#c42a48',
    icon: '<path d="M5 4h4.4v8a2.6 2.6 0 0 0 5.2 0V4H19v8a7 7 0 0 1-14 0z" fill="#fff"/><path d="M5 4h4.4v3H5zM14.6 4H19v3h-4.4z" fill="#ffe0e6"/>' },
  { key: 'time', name: 'TIME', tile: 'linear-gradient(180deg, #8fd8ff, #2f8bff)', edge: '#1468d8',
    icon: '<circle cx="12" cy="13" r="8" fill="none" stroke="#fff" stroke-width="2.6"/><path d="M12 8.5V13l3 2" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M9.5 2.5h5" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>' },
];
// what a level gives, as the card shows it
function upgradeValue(key, level) {
  const u = UPGRADES[key];
  if (key === 'size') return fmtSize(0.6 * (1 + u.per * level));
  if (key === 'time') return fmtTime(180 + u.per * level);
  return `+${Math.round(u.per * level * 100)}%`;
}
function canAffordAny() {
  for (const g of GEAR_UI) { const L = G.save.blob.levels[g.key]; if (L < UPGRADES[g.key].max && G.save.coins >= upgradePrice(g.key, L)) return true; }
  return false;
}
// the stats the goo plays with, after a change: on the home screen the goo shows it at once
function applyStats() {
  const r0 = GOO.r;
  G.stats = blobStats();
  if (G.state === 'home' && G.round && !G.round.used) {
    GOO.r = G.stats.startR; GOO.eatS = GOO.r * EAT_RATIO; GOO.rvv += (GOO.r - r0) * 9;
    G.round.T = G.stats.time; G.round.maxD = GOO.r * 2;
  }
}
function gearInit() {
  $('btnGear').onclick = () => { SFX.play('click'); openGear(); };
  $('btnGearBack').onclick = () => { SFX.play('click'); closeGear(); };
  // the colours: a swatch each
  const C = $('gearColors');
  for (const k in BLOB_COLORS) {
    const b = document.createElement('button');
    b.className = 'swatch'; b.dataset.k = k; b.style.setProperty('--c', BLOB_COLORS[k]); b.setAttribute('aria-label', k);
    b.onclick = () => pickColor(k);
    C.appendChild(b);
  }
  // the upgrades: a row each (icon, name and value, level pips, buy)
  const L = $('gearUps');
  for (const g of GEAR_UI) {
    const row = document.createElement('div');
    row.className = 'uprow'; row.id = 'up-' + g.key;
    row.innerHTML = `<span class="tile" style="background:${g.tile};box-shadow:inset 0 -4px 0 ${g.edge},inset 0 2px 0 rgba(255,255,255,.5)"><svg viewBox="0 0 24 24">${g.icon}</svg></span>`
      + `<span class="mid"><span class="nm">${g.name}</span><span class="val"><b></b><i></i></span><span class="pips"></span></span>`
      + `<button class="jelly gold buy"><span class="coin"></span><span class="pr"></span></button>`;
    const pips = row.querySelector('.pips');
    for (let i = 0; i < UPGRADES[g.key].max; i++) pips.appendChild(document.createElement('i'));
    row.querySelector('.buy').onclick = () => buyUpgrade(g.key);
    L.appendChild(row);
  }
  window.addEventListener('resize', gearShift);
}
function openGear() {
  if (G.state !== 'home') return;
  G.gearOpen = true;
  UI.gearCoins = G.save.coins; $('gearCoinsT').textContent = fmtNum(UI.gearCoins);
  renderGear();
  show('gear');
  gearShift();
}
function closeGear() { G.gearOpen = false; uiHome(); }
// how far the camera slides the goo left: half the panel's share of the screen
function gearShift() {
  const p = $('gearPanel');
  G.cam.gearShift = p && !$('gear').hidden ? clamp(p.getBoundingClientRect().width / window.innerWidth, 0, 0.6) : 0;
}
function renderGear() {
  const S = G.save, lv = S.blob.levels;
  for (const b of $('gearColors').children) b.classList.toggle('sel', b.dataset.k === S.blob.color);
  for (const g of GEAR_UI) {
    const row = $('up-' + g.key), L = lv[g.key], u = UPGRADES[g.key], max = L >= u.max, price = max ? 0 : upgradePrice(g.key, L);
    row.querySelector('.val b').textContent = upgradeValue(g.key, L);
    row.querySelector('.val i').textContent = max ? '' : upgradeValue(g.key, L + 1);
    row.querySelectorAll('.pips i').forEach((p, i) => p.classList.toggle('on', i < L));
    const buy = row.querySelector('.buy');
    buy.classList.toggle('max', max);
    buy.classList.toggle('poor', !max && S.coins < price);
    row.querySelector('.pr').textContent = max ? 'MAX' : fmtNum(price);
  }
  $('btnGear').classList.toggle('ready', canAffordAny());
}
function pickColor(k) {
  if (G.save.blob.color === k) return;
  G.save.blob.color = k; saveGame(); applyStats();
  SFX.play('squish', rand(1.1, 1.3), 0.8);
  gooSquash(0, 1, 0, 0.7);
  gooRipple([rand(-0.5, 0.5), 1, rand(-0.5, 0.5)], 1.6, 0.9);
  GOO.face.mouth = 0.6;
  renderGear();
}
function buyUpgrade(key) {
  const S = G.save, L = S.blob.levels[key], u = UPGRADES[key], row = $('up-' + key);
  if (L >= u.max) return;
  const price = upgradePrice(key, L);
  if (S.coins < price) {
    // not enough: the coins pill shakes
    SFX.play('boop', 0.6, 0.7);
    const p = $('gearCoins'); p.classList.remove('shake'); void p.offsetWidth; p.classList.add('shake');
    return;
  }
  const from = UI.gearCoins;
  S.coins -= price; S.blob.levels[key] = L + 1; saveGame();
  applyStats();
  // the goo takes it in: a gulp, a squash and a ripple, a burst of drops in its colour (and it grows, for size)
  SFX.play('coin', 1.1); setTimeout(() => SFX.play('gulp', 0.9 + L * 0.03, 0.9), 120);
  gooSquash(0, 1, 0, -1.1);
  gooRipple([0, 1, 0], 2.4, 1.2);
  GOO.face.mouth = 1;
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; spawnPart({ x: GOO.x, y: GOO.cy + GOO.rv * 0.6, z: GOO.z, vx: Math.cos(a) * GOO.rv * 2.2, vy: GOO.rv * rand(3, 5), vz: Math.sin(a) * GOO.rv * 2.2, s: GOO.rv * rand(0.05, 0.09), col: GOO.color, life: 1.4, g: 9.8 * Math.sqrt(GOO.rv / 0.3) * 0.6, splat: true }); }
  row.classList.remove('bump'); void row.offsetWidth; row.classList.add('bump');
  const pip = row.querySelectorAll('.pips i')[L]; if (pip) { pip.classList.remove('pop'); void pip.offsetWidth; pip.classList.add('pop'); }
  // the coins count down
  const t0 = performance.now();
  const step = () => { const k = Math.min(1, (performance.now() - t0) / 450); UI.gearCoins = Math.round(lerp(from, S.coins, easeOutCubic(k))); $('gearCoinsT').textContent = fmtNum(UI.gearCoins); if (k < 1 && G.gearOpen) requestAnimationFrame(step); };
  requestAnimationFrame(step);
  renderGear();
}

// ============================================================
// Input: keyboard, a touch stick where the thumb lands, gamepad
// ============================================================
// Movement is screen-relative (the camera never turns): up on the stick rolls the goo up the screen.
const INPUT = { keys: new Set(), stick: { active: false, id: -1, ox: 0, oy: 0, x: 0, y: 0 }, touch: false };
const STICK_R = 58;
function inputInit(canvas) {
  const block = new Set(['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ']);
  window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (block.has(k)) e.preventDefault();
    if (e.repeat || PORTAL.ad) return;
    INPUT.keys.add(k);
    SFX.unlock();
    if (k === 'p' && G.state === 'play') pauseGame();
    else if (k === 'p' && G.state === 'pause') resumeGame();
    else if ((k === 'enter' || k === ' ') && G.state === 'home' && !G.gearOpen) portalBreak(startRound);
  });
  window.addEventListener('keyup', e => INPUT.keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur', () => { INPUT.keys.clear(); touchRelease(); if (G.state === 'play') pauseGame(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && G.state === 'play') pauseGame(); });
  window.addEventListener('wheel', e => e.preventDefault(), { passive: false });
  window.addEventListener('pointerdown', e => { INPUT.touch = e.pointerType === 'touch'; SFX.unlock(); }, true);
  // a stick appears where a finger lands on the game (not a mouse: a desktop moves with keys)
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch' || G.state !== 'play' || INPUT.stick.active) return;
    Object.assign(INPUT.stick, { active: true, id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY });
    try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
  });
  canvas.addEventListener('pointermove', e => { const S = INPUT.stick; if (S.active && e.pointerId === S.id) { S.x = e.clientX; S.y = e.clientY; } });
  const end = e => { if (e.pointerId === INPUT.stick.id) touchRelease(); };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  // a phone turned upright mid-round pauses it
  try { const up = matchMedia('(orientation: portrait) and (pointer: coarse)'); const f = () => { if (up.matches) { touchRelease(); if (G.state === 'play') pauseGame(); } }; if (up.addEventListener) up.addEventListener('change', f); } catch (_) { /* ignore */ }
}
function touchRelease() { INPUT.stick.active = false; INPUT.stick.id = -1; }
function readInput() {
  let x = 0, z = 0;
  const K = INPUT.keys;
  if (K.has('a') || K.has('arrowleft')) x -= 1;
  if (K.has('d') || K.has('arrowright')) x += 1;
  if (K.has('w') || K.has('arrowup')) z -= 1;
  if (K.has('s') || K.has('arrowdown')) z += 1;
  if (x || z) { const m = Math.hypot(x, z); x /= m; z /= m; }
  else if (INPUT.stick.active) {
    const S = INPUT.stick, dx = S.x - S.ox, dy = S.y - S.oy, m = Math.hypot(dx, dy);
    if (m > 6) { const s = clamp((m - 6) / 42, 0, 1); x = dx / m * s; z = dy / m * s; }
    // (the ring follows a thumb that runs past it)
    if (m > STICK_R + 6) { S.ox = S.x - dx / m * (STICK_R + 6); S.oy = S.y - dy / m * (STICK_R + 6); }
  } else if (navigator.getGamepads) {
    for (const p of navigator.getGamepads()) {
      if (!p) continue;
      const ax = p.axes[0] || 0, ay = p.axes[1] || 0, m = Math.hypot(ax, ay);
      if (m > 0.15) { const s = Math.min(1, (m - 0.15) / 0.85); x = ax / m * s; z = ay / m * s; }
      break;
    }
  }
  G.input.x = x; G.input.z = z;
}
// the stick, drawn on the 2D overlay
function drawOverlay() {
  const c = $('overlay'), ctx = c.getContext('2d'), dpr = window.devicePixelRatio || 1, w = R.cssW, h = R.cssH;
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
  const J = INPUT.stick;
  if (!J.active || G.state !== 'play') return;
  ctx.globalAlpha = 0.5; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(J.ox, J.oy, STICK_R, 0, TAU); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fill();
  const dx = J.x - J.ox, dy = J.y - J.oy, m = Math.hypot(dx, dy), k = m > STICK_R ? STICK_R / m : 1;
  ctx.globalAlpha = 0.75; ctx.fillStyle = '#b8ff9a';
  ctx.beginPath(); ctx.arc(J.ox + dx * k, J.oy + dy * k, 24, 0, TAU); ctx.fill();
  ctx.globalAlpha = 1;
}

// A preview video from real play (CrazyGames asks for 15-20 s, silent, opening on the cover): the cover, then clips,
// each a moment of a seeded bot round seen through the game's own camera with the HUD hidden, faded one into the next.
// A clip is staged as in test/art.mjs: the bot grows the goo to `size` m, the goo is set down near a target (`at`,
// `near`, `from`, `gap` as there) heading at it, then the bot plays on for `sec` seconds (`zoom` scales the
// camera's distance). Frames are stepped by hand
// (1/fps each), so the video is smooth however slow this machine draws; they go straight into ffmpeg. The final
// encode is crf 28: a city's fine detail makes big files (crf 21 gave 40 MB for 18 s), and 28 is barely softer at 100%.
// usage: node test/preview.mjs <out.mp4> <W> <H> <fps> <cover image or -> '<json: [clip, ...]>'
// The clips used for the portal videos are in STATUS.md (round 6).
import { open } from './harness.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
const [out, W, H, FPS, cover, json] = process.argv.slice(2);
const clips = JSON.parse(json), fps = +FPS, FADE = 0.3, COVER = 0.8;
const tmp = out + '.parts';
fs.mkdirSync(tmp, { recursive: true });
const parts = [];
for (let c = 0; c < clips.length; c++) {
  const O = Object.assign({ seed: 103, shift: 0, size: 2, at: 'person', from: 0, gap: 0.5, sec: 6, near: null, nearD: 80, zoom: 1 }, clips[c]);
  // (a fresh page for each clip, as the game would be after its own loading)
  const { browser, page, errors } = await open({ w: +W, h: +H, query: '?scale=1' });
  await page.addScriptTag({ content: fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), 'botlib.js'), 'utf8') });
  const info = await page.evaluate(O => {
    SFX.on = false;
    const mr = Math.random; Math.random = mulberry32(O.seed); goHome(); Math.random = mulberry32(O.seed * 7 + 1);
    startRound(); for (let q = 0; q < O.shift; q++) Math.random();
    G.round.T = 2000; installBot(1 / 30);
    while (G.state === 'play' && GOO.r * 2 < O.size && G.round.t < 1990) { readInput(); updateGame(1 / 30); }
    if (O.near === 'park') { GOO.x = CITY.parkC[0]; GOO.z = CITY.parkC[1] + 10; }   // (the start park, wherever it is this round)
    else if (Array.isArray(O.near)) { GOO.x = O.near[0]; GOO.z = O.near[1]; }
    else if (O.near) { let L = null; for (const g of WORLD.grids) for (const cell of g.cells) for (const it of cell) if (it.def === PROPS[O.near]) L = it; if (L) { GOO.x = L.x + O.nearD; GOO.z = L.z + O.nearD; } }
    let tgt = null, best = 1e18;
    const look = it => { if (it.def === PROPS[O.at] && it.st === ST.idle) { const d = Math.hypot(it.x - GOO.x, it.z - GOO.z); if (d < best) { best = d; tgt = it; } } };
    for (const g of WORLD.grids) for (const cell of g.cells) for (const it of cell) look(it);
    WORLD.mgrid.each(-1e5, -1e5, 1e5, 1e5, look);
    if (!tgt) return { err: 'no ' + O.at };
    const fx = Math.sin(O.from), fz = Math.cos(O.from), off = tgt.br + GOO.r * (1 + O.gap);
    GOO.x = tgt.x + fx * off; GOO.z = tgt.z + fz * off;
    const vmax = baseSpeed(GOO.r) * G.stats.speed; GOO.vx = -fx * vmax; GOO.vz = -fz * vmax;
    // the camera where it would be by now, settled behind the goo (`zoom`: nearer than the game's own, or further);
    // the bot plays on from here
    if (O.zoom !== 1) { const cd = camDistFor; camDistFor = rv => cd(rv) * O.zoom; }
    G.cam.intro = 0; G.cam.dist = camDistFor(GOO.rv); G.cam.x = GOO.x; G.cam.z = GOO.z;
    installBot(1 / 60);
    document.getElementById('ui').style.display = 'none'; document.getElementById('overlay').style.display = 'none';
    MAIN.auto = false;
    window.__mr = mr;
    return { w: GOO.r * 2, tgt: O.at };
  }, O);
  console.log('clip', c, JSON.stringify(info));
  if (info.err) process.exit(1);
  const n = Math.round(O.sec * fps), file = path.join(tmp, `clip${c}.mp4`);
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < n; i++) {
    const url = await page.evaluate(dt => { step(dt); return document.getElementById('gl').toDataURL('image/jpeg', 0.95); }, 1 / fps);
    if (!ff.stdin.write(Buffer.from(url.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  console.log('  ', n, 'frames', errors.filter(e => !/GPU stall/.test(e)).slice(0, 3).join(' | ') || 'no errors');
  parts.push({ file, sec: n / fps });
  await browser.close();
}
// the cover, then the clips, each faded into the next; no sound track
const inputs = [], chain = [];
let k = 0, at = 0, last = null;
if (cover !== '-') { inputs.push('-loop', '1', '-framerate', String(fps), '-t', String(COVER + FADE), '-i', cover); chain.push(`[${k}:v]scale=${W}:${H},setsar=1,format=yuv420p,fps=${fps}[v${k}]`); last = `v${k}`; at = COVER + FADE; k++; }
for (const p of parts) {
  inputs.push('-i', p.file); chain.push(`[${k}:v]scale=${W}:${H},setsar=1,format=yuv420p,fps=${fps}[v${k}]`);
  if (last) { chain.push(`[${last}][v${k}]xfade=transition=fade:duration=${FADE}:offset=${(at - FADE).toFixed(3)}[x${k}]`); last = `x${k}`; at += p.sec - FADE; }
  else { last = `v${k}`; at = p.sec; }
  k++;
}
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...inputs, '-filter_complex', chain.join(';'), '-map', `[${last}]`, '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-pix_fmt', 'yuv420p', '-r', String(fps), '-movflags', '+faststart', out], { stdio: 'inherit' });
fs.rmSync(tmp, { recursive: true, force: true });
console.log('wrote', out, `${at.toFixed(1)} s`, (fs.statSync(out).size / 1e6).toFixed(1), 'MB');

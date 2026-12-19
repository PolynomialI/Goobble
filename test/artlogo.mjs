// The game's name on a render from test/art.mjs, for CrazyGames' covers (they ask for the name and no other words):
// the render shrunk to the cover's size, then the home screen's GOOBBLE (the game's own font and colours, from the
// built file) at a given centre and letter height, with a soft shadow under it.
// usage: node test/artlogo.mjs <render.png> <out.png|.jpg> <W> <H> <logo centre x> <logo centre y> <letter height px>
// (0 for the letter height: no logo, the render only, shrunk)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const [src, out, W, H, cx, cy, size] = process.argv.slice(2);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const tmp = out + '.bg.png';
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', src, '-vf', `scale=${W}:${H}:flags=lanczos`, tmp]);
const html = fs.readFileSync(path.join(root, 'dist', 'goobble.html'), 'utf8');
const font = html.match(/url\(data:font\/woff2;base64,([^)]+)\)/)[1];
const goo = html.match(/--goo:\s*(#[0-9a-fA-F]+)/)[1];
const bg = fs.readFileSync(tmp).toString('base64');
const s = +size;
const page = `<!DOCTYPE html><html><head><style>
@font-face { font-family: 'Fredoka'; font-weight: 300 700; src: url(data:font/woff2;base64,${font}) format('woff2'); }
html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: #000; }
.bg { position: absolute; inset: 0; width: ${W}px; height: ${H}px; }
.logo { position: absolute; left: ${cx}px; top: ${cy}px; transform: translate(-50%, -50%); font-family: 'Fredoka';
  font-weight: 700; line-height: 0.9; white-space: nowrap; font-size: ${s / 0.72}px; color: ${goo}; letter-spacing: 0.01em;
  -webkit-text-stroke: ${s * 0.13}px #fff; paint-order: stroke fill; text-shadow: 0 ${s * 0.1}px 0 rgba(11, 79, 168, .4);
  filter: drop-shadow(0 ${s * 0.04}px ${s * 0.08}px rgba(10, 30, 60, .45)); }
</style></head><body>
<img class="bg" src="data:image/png;base64,${bg}">${s > 0 ? '<div class="logo">GOOBBLE</div>' : ''}
</body></html>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 1 });
await p.setContent(page);
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(200);
const jpg = /\.jpe?g$/i.test(out);
await p.screenshot({ path: out, type: jpg ? 'jpeg' : 'png', quality: jpg ? 92 : undefined });
if (s > 0) {
  const box = await p.evaluate(() => { const r = document.querySelector('.logo').getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); });
  console.log(out, 'logo box', box.join(','));
} else console.log(out);
await b.close();
fs.unlinkSync(tmp);

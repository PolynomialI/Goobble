// Concatenate the sources into one self-contained HTML file.
// usage: node build.mjs   -> dist/goobble.html, and the portals' copies: dist/poki/index.html (+ dist/goobble-poki.zip)
//                           and dist/crazygames/index.html
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
const root = path.dirname(new URL(import.meta.url).pathname);
const src = path.join(root, 'src');
const files = fs.readdirSync(src).filter(f => f.endsWith('.js')).sort();
const js = files.map(f => `// ---- ${f} ----\n` + fs.readFileSync(path.join(src, f), 'utf8')).join('\n');
if (/<\/script/i.test(js)) throw new Error('source contains a closing script tag');
const template = fs.readFileSync(path.join(src, 'index.html'), 'utf8');
let html = template.replace('/*JS*/', () => js);
// the UI font, built in (web portals block outside requests)
html = html.replace('/*FONT*/', () => fs.readFileSync(path.join(src, 'fonts', 'fredoka-latin-wght.woff2')).toString('base64'));
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
const out = path.join(root, 'dist', 'goobble.html');
fs.writeFileSync(out, html);
console.log(`wrote ${out} (${(html.length / 1024).toFixed(0)} KB)`);
// The portals' copies: the same game with the portal's SDK loaded first (src/11b-portal.js talks to it; without it,
// as in the plain file or behind an ad blocker, the game plays on with no ads). Not kept in git.
if (!html.includes('<style>')) throw new Error('no <style> in the page to put an SDK before');
const copy = (dir, sdk) => { const h = html.replace('<style>', () => `<script src="${sdk}"></script>\n<style>`); fs.mkdirSync(path.join(root, 'dist', dir), { recursive: true }); fs.writeFileSync(path.join(root, 'dist', dir, 'index.html'), h); return h; };
const poki = copy('poki', 'https://game-cdn.poki.com/scripts/v2/poki-sdk.js');
// (Poki's upload is a zip with index.html at the top; CrazyGames' uploader takes the file itself)
writeZip(path.join(root, 'dist', 'goobble-poki.zip'), 'index.html', Buffer.from(poki, 'utf8'));
copy('crazygames', 'https://sdk.crazygames.com/crazygames-sdk-v3.js');
console.log('wrote dist/poki/index.html, dist/goobble-poki.zip, dist/crazygames/index.html');
// a zip of one deflated file (enough for an upload: no folders, no extras)
function writeZip(file, name, data) {
  const body = zlib.deflateRawSync(data, { level: 9 }), crc = zlib.crc32(data), nm = Buffer.from(name, 'utf8');
  const local = Buffer.alloc(30), cen = Buffer.alloc(46), end = Buffer.alloc(22);
  local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0x0800, 6); local.writeUInt16LE(8, 8);
  local.writeUInt16LE(0, 10); local.writeUInt16LE(0x21, 12); local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(body.length, 18); local.writeUInt32LE(data.length, 22); local.writeUInt16LE(nm.length, 26);
  cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6); cen.writeUInt16LE(0x0800, 8); cen.writeUInt16LE(8, 10);
  cen.writeUInt16LE(0, 12); cen.writeUInt16LE(0x21, 14); cen.writeUInt32LE(crc, 16);
  cen.writeUInt32LE(body.length, 20); cen.writeUInt32LE(data.length, 24); cen.writeUInt16LE(nm.length, 28);
  const cenAt = local.length + nm.length + body.length;
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(1, 8); end.writeUInt16LE(1, 10);
  end.writeUInt32LE(cen.length + nm.length, 12); end.writeUInt32LE(cenAt, 16);
  fs.writeFileSync(file, Buffer.concat([local, nm, body, cen, nm, end]));
}

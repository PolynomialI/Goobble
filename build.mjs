// Concatenate the sources into one self-contained HTML file.
// usage: node build.mjs   -> dist/goobble.html
import fs from 'node:fs';
import path from 'node:path';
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

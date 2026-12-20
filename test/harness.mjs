// Open the built game in headless Chromium (SwiftShader) with the frame loop under our control.
// The page's own requestAnimationFrame is held, so a test steps the game itself: await step(page, n, dt).
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import path from 'node:path';
import fs from 'node:fs';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
// (GAME_FILE=<path> plays another build, for a before and after)
export const GAME = 'file://' + (process.env.GAME_FILE ? path.resolve(process.env.GAME_FILE) : path.join(root, 'dist', 'goobble.html'));
export const SHOTS = path.join(root, 'test', 'shots');
fs.mkdirSync(SHOTS, { recursive: true });
export async function open({ w = 1100, h = 720, manual = true, touch = false, query = '?scale=1', dpr = 1 } = {}) {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: touch, isMobile: touch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')));
  if (manual) await page.addInitScript(() => { window.__raf = []; window.requestAnimationFrame = f => { window.__raf.push(f); return 1; }; });
  await page.goto(GAME + query);
  await page.waitForFunction(() => typeof G !== 'undefined' && G.state !== 'loading', null, { timeout: 60000 }).catch(() => {});
  return { browser, page, errors };
}
// step the game n frames of dt seconds (renders each frame unless render is false; then only the last)
export async function step(page, n = 1, dt = 1 / 60, render = true) {
  await page.evaluate(([n, dt, render]) => {
    for (let i = 0; i < n; i++) {
      if (render || i === n - 1) step(dt);
      else { readInput(); if (G.state !== 'pause') { G.t += dt; updateGame(dt); } }
    }
  }, [n, dt, render]);
}
export async function shot(page, name) { const f = path.join(SHOTS, name + '.png'); await page.screenshot({ path: f }); return f; }

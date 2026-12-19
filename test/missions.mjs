// Missions: a fresh save's three, a bot round with its own count of what went in (checked against the missions'
// counters), the results paying and replacing what was done, the save surviving a reload, landmark and size missions
// forced and checked, a broken save starting afresh. Shots of home, HUD and results.
// usage: node test/missions.mjs [w] [h] [seed]
import { open, step, shot } from './harness.mjs';
import fs from 'node:fs';
import path from 'node:path';
const w = +process.argv[2] || 1100, h = +process.argv[3] || 720, seed = +process.argv[4] || 102, tag = `${w}x${h}`;
const { browser, page, errors } = await open({ w, h });
await page.addScriptTag({ content: fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), 'botlib.js'), 'utf8') });
let bad = 0;
const check = (ok, what) => { console.log((ok ? 'ok   ' : 'FAIL ') + what); if (!ok) bad++; };
const list = () => page.evaluate(() => G.save.missions.list.map(m => misText(m) + (m.k === 'eat' ? ` [${m.have}/${m.n}]` : '') + ` +${m.c}`));

// 1. a fresh save
const fresh = await page.evaluate(() => G.save.missions.list.map(m => m.k + ':' + (m.cat || m.m)));
check(fresh.join() === 'eat:person,size:5,eat:car', 'fresh save has its three: ' + fresh.join(' '));
await step(page, 30); await shot(page, `M-home-${tag}`);

// 2. a bot round, with our own count of each kind of thing that goes in
await page.evaluate(([seed]) => {
  Math.random = mulberry32(seed); goHome(); Math.random = mulberry32(seed * 7 + 1);
  startRound(); installBot(1 / 30);
  const T = window.__tally = { cat: {}, reach: {}, coins0: G.save.coins };
  const tal = it => { const c = it.bld ? 'bld' : MIS_NAME_CAT[it.def.name]; if (c) T.cat[c] = (T.cat[c] || 0) + 1; };
  const sw0 = swallow, at0 = attach;
  swallow = it => { tal(it); sw0(it); };
  attach = it => { tal(it); at0(it); };
  T.start = MIS.run.map(r => r.have);
}, [seed]);
const runTo = t => page.evaluate(([t]) => {
  const T = window.__tally;
  while (G.state === 'play' && G.round.t < t) {
    readInput(); updateGame(1 / 30);
    for (const r of MIS.run) if (r.m.k === 'size' && T.reach[r.m.m] === undefined && GOO.r * 2 >= r.m.m) T.reach[r.m.m] = G.round.t;
  }
}, [t]);
await runTo(40); await step(page, 1, 1 / 60); await shot(page, `M-hud-${tag}`);
await runTo(1e9);
const R = await page.evaluate(() => {
  const T = window.__tally;
  return { maxD: G.round.maxD, t: G.round.t, cat: T.cat, reach: T.reach, run: MIS.run.map((r, i) => ({ k: r.m.k, cat: r.m.cat, n: r.m.n, m: r.m.m, s: r.m.s, have: r.have, start: T.start[i], done: r.done, fail: r.fail })) };
});
console.log(`round: max ${R.maxD.toFixed(0)} m; eaten by kind ${JSON.stringify(R.cat)}`);
for (const r of R.run) {
  if (r.k === 'eat') {
    const want = Math.min(r.n, r.start + (R.cat[r.cat] || 0));
    check(r.have === want && r.done === (want >= r.n), `eat ${r.cat}: counter ${r.have}/${r.n} (from ${r.start}), own count ${R.cat[r.cat] || 0}, done ${r.done}`);
  } else if (r.k === 'size') {
    const at = R.reach[r.m], want = at !== undefined && at <= r.s;
    check(r.done === want && r.fail === (!want && R.t > r.s), `size ${r.m} m in ${r.s} s: reached at ${at === undefined ? '-' : at.toFixed(1) + ' s'}, done ${r.done}, failed ${r.fail}`);
  }
}

// 3. the results: coins for the round plus each mission done; the done ones replaced, a level harder
const before = await page.evaluate(() => JSON.parse(JSON.stringify(G.save.missions)));
await page.evaluate(() => { while (G.state === 'end') { readInput(); updateGame(1 / 30); } });
const res = await page.evaluate(() => ({ state: G.state, coins: G.save.coins - window.__tally.coins0, round: roundCoins(), S: G.save.missions, saved: JSON.parse(localStorage.getItem(SAVE_KEY)).missions }));
const doneIdx = R.run.map((r, i) => r.done ? i : -1).filter(i => i >= 0);
const bonus = doneIdx.reduce((a, i) => a + before.list[i].c, 0);
check(res.state === 'results', 'results shown');
check(res.coins === res.round + bonus, `coins +${res.coins} = round ${res.round} + missions ${bonus} (${doneIdx.length} done)`);
for (let i = 0; i < 3; i++) {
  const a = before.list[i], b = res.S.list[i];
  if (doneIdx.includes(i)) check(JSON.stringify(a) !== JSON.stringify(b), `slot ${i} replaced: ${a.k} ${a.cat || a.m || a.lm} -> ${b.k} ${b.cat || b.m || b.lm} (n ${b.n || '-'}, +${b.c})`);
  else check(a.k === b.k && (a.k !== 'eat' || b.have === Math.min(R.run[i].have, a.n)), `slot ${i} kept (${a.k} ${a.cat || a.m}${a.k === 'eat' ? ', count ' + b.have : ''})`);
}
const ks = res.S.list.map(m => m.k + (m.cat || ''));
check(new Set(ks).size === 3, 'no two missions alike: ' + ks.join(' '));
check(JSON.stringify(res.saved) === JSON.stringify(res.S), 'saved to localStorage');
await page.waitForTimeout(1400 + doneIdx.length * 450 + 600); await step(page, 2); await shot(page, `M-results-${tag}`);
await page.evaluate(() => goHome()); await step(page, 40); await shot(page, `M-home2-${tag}`);
console.log('now: ' + (await list()).join(' | '));

// 4. a reload keeps them
const pre = JSON.stringify(res.S);
await page.reload(); await page.waitForFunction(() => typeof G !== 'undefined' && G.state !== 'loading', null, { timeout: 60000 });
check(await page.evaluate(() => JSON.stringify(G.save.missions)) === pre, 'missions the same after a reload');

// 5. landmark missions: only the named one counts; "N in a round" counts each landmark once
const lm = await page.evaluate(() => {
  const S = G.save.missions, keep = JSON.stringify(S);
  goHome();
  S.list = [{ k: 'mark', lm: 'lm_wheel', n: 1, c: 100 }, { k: 'mark', lm: null, n: 3, c: 200 }, { k: 'size', m: 1000, s: 1, c: 60 }];
  missionsStart(); G.state = 'play';
  const all = []; const seen = new Set();
  for (const it of WORLD.items) if (it.landmark) all.push(it);
  const out = { found: all.map(i => i.def.name) };
  const eat = name => { const it = all.find(i => i.def.name === name && !seen.has(i)); if (it) { seen.add(it); missionEat(it); } return !!it; };
  eat('lm_clock'); out.afterClock = MIS.run.map(r => [r.done, r.have]);
  eat('lm_wheel'); out.afterWheels = MIS.run.map(r => [r.done, r.have]);
  eat('lm_saucer'); out.afterSaucer = MIS.run.map(r => [r.done, r.have]);
  for (let i = 0; i < 60; i++) { G.round.t += 1 / 30; missionsTick(); }
  out.sizeFail = MIS.run[2].fail && !MIS.run[2].done;
  MIS.run = null; G.state = 'home';
  G.save.missions = JSON.parse(keep);
  return out;
});
console.log('landmarks in the city: ' + lm.found.join(' '));
check(lm.afterClock[0][0] === false && lm.afterClock[1][1] === 1, 'clock: wheel mission not done, "3 landmarks" at 1');
check(lm.afterWheels[0][0] === true && lm.afterWheels[1][1] === 2, 'wheel: wheel mission done, "3 landmarks" at 2');
check(lm.found.length === 7 && new Set(lm.found).size === 7, 'each landmark stands once');
check(lm.afterSaucer[1][0] === true && lm.afterSaucer[1][1] === 3, 'saucer: "3 landmarks" done');
check(lm.sizeFail, 'size mission past its time: failed, not done');

// 6. levels climb: each kind's next is harder than the last
const lv = await page.evaluate(() => {
  const S = { list: [null, null, null], lv: { eat: { car: 0 }, size: 0, mark: 0 }, n: 0 }, out = [];
  for (let l = 0; l < 9; l++) { S.lv.eat.car = l; S.lv.size = l; S.lv.mark = l; out.push([misMake('eat', S, 'car'), misMake('size', S), misMake('mark', S)].map(m => misText(m) + ' +' + m.c).join(' / ')); }
  return out;
});
lv.forEach((l, i) => console.log(`  level ${i}: ${l}`));

// 7. a broken save starts afresh
const fix = await page.evaluate(() => {
  const a = missionsFix({ list: [{ k: 'eat', cat: '<img>', n: 5, have: 0, c: 1 }, null, 3] }), b = missionsFix('junk');
  const c = missionsFix({ list: [{ k: 'eat', cat: 'dog', n: 5, have: 2, c: 45 }, { k: 'size', m: 12, s: 90, c: 60 }, { k: 'mark', lm: null, n: 3, c: 200 }], lv: { eat: { dog: 'x', car: 2 }, size: -1 } });
  return [a.list[0].cat, b.list[0].cat, c.list[0].have, JSON.stringify(c.lv)];
});
check(fix[0] === 'person' && fix[1] === 'person' && fix[2] === 2 && fix[3] === '{"eat":{"car":2},"size":0,"mark":0}', 'broken saves start afresh, good ones are kept: ' + fix.join(' '));

console.log(bad ? `${bad} FAILED` : 'all ok');
console.log(errors.filter(e => !/GPU stall/.test(e)).slice(0, 8).join('\n') || 'no errors');
await browser.close();

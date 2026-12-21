// The maps: the picker on the home screen and the stars that open them (04f-maps.js, 09-ui.js uiMaps/pickMap,
// 11-save.js). A fresh save: the city, the jungle locked (pressing it shakes the stars pill and changes nothing).
// A round's stars added up over every round: the jungle opens at 3, its tile new until picked. Picking it makes
// the jungle and plays there from then on, after a reload too; its missions and best are its own, the city's left
// as they were. A save from before the maps gets its stars from its best round. A broken save is mended; a save
// that names a map it hasn't the stars for plays the city. Shots of the home screen (`shots/MAP-*.png`).
// The farm opens at 7 (5b): its own missions, landmarks and best.
// usage: node test/maps.mjs [w] [h]
import { open, step, shot } from './harness.mjs';
const w = +process.argv[2] || 1100, h = +process.argv[3] || 720, tag = `${w}x${h}`;
const { browser, page, errors } = await open({ w, h });
let bad = 0;
const check = (ok, what) => { console.log((ok ? 'ok   ' : 'FAIL ') + what); if (!ok) bad++; };
const tiles = () => page.evaluate(() => [...document.querySelectorAll('#mapPick .map-tile')].map(b => b.dataset.map + (b.classList.contains('sel') ? ' sel' : '') + (b.classList.contains('locked') ? ' locked' : '') + (b.classList.contains('new') ? ' new' : '')).join(', '));
const reload = async () => { await page.reload(); await page.waitForFunction(() => typeof G !== 'undefined' && G.state === 'home', null, { timeout: 60000 }); await page.evaluate(() => { SFX.on = false; }); };
await page.evaluate(() => { SFX.on = false; });

// 1. a fresh save: the city, the jungle locked
let s = await page.evaluate(() => ({ stars: G.save.stars, map: curMap(), city: CITY.map, jungle: mapOpen('jungle'), pill: $('homeStars').textContent }));
check(s.stars === 0 && s.map === 'city' && s.city === 'city' && !s.jungle && s.pill === '0', `fresh save: ${s.stars} stars (pill ${s.pill}), map ${s.map}, world ${s.city}, jungle open ${s.jungle}`);
let t = await tiles();
check(t === 'city sel, jungle locked, farm locked', 'tiles: ' + t);
await step(page, 30); await shot(page, `MAP-home-fresh-${tag}`);
// pressing the locked jungle: a shake, nothing else
const seed0 = await page.evaluate(() => CITY.seed);
await page.click('#mapPick [data-map=jungle]');
s = await page.evaluate(() => ({ city: CITY.map, seed: CITY.seed, map: G.save.map, shake: $('homeStarsPill').classList.contains('shake') && document.querySelector('#mapPick [data-map=jungle]').classList.contains('shake') }));
check(s.city === 'city' && s.seed === seed0 && s.map === 'city' && s.shake, `locked jungle pressed: still the city (same world ${s.seed === seed0}), tile and stars pill shake ${s.shake}`);

// 2. stars from a round's results add up; the jungle opens at 3, its tile new
const roundTo = (stars, maxD) => page.evaluate(([stars, maxD]) => {
  startRound(); G.round.stars = stars; G.round.maxD = maxD; G.round.t = G.round.T;
  updateGame(1 / 30);
  let n = 0; while (G.state === 'end' && n++ < 2000) { readInput(); updateGame(1 / 30); }
  const out = { state: G.state, stars: G.save.stars, saved: JSON.parse(localStorage.getItem(SAVE_KEY)).stars, cityBest: G.save.best, jungleBest: G.save.maps.jungle.best };
  goHome();
  return out;
}, [stars, maxD]);
let r = await roundTo(2, 70);
check(r.state === 'results' && r.stars === 2 && r.saved === 2 && Math.abs(r.cityBest - 70) < 1e-6, `a 2-star round: ${r.stars} stars (saved ${r.saved}), city best ${r.cityBest}`);
t = await tiles();
check(t === 'city sel, jungle locked, farm locked', 'still locked at 2: ' + t);
r = await roundTo(1, 20);
check(r.stars === 3 && Math.abs(r.cityBest - 70) < 1e-6, `a 1-star round: ${r.stars} stars, city best kept at ${r.cityBest}`);
t = await tiles();
check(t === 'city sel, jungle new, farm locked', 'open at 3, and new: ' + t);
await step(page, 30); await shot(page, `MAP-home-open-${tag}`);

// 3. picking the jungle: the jungle made, the city's missions left as they were, the jungle's its own
const cityMis = await page.evaluate(() => JSON.stringify(G.save.missions));
await page.click('#mapPick [data-map=jungle]');
s = await page.evaluate(() => ({ city: CITY.map, map: G.save.map, seen: G.save.seen.join(), monkeys: WORLD.movers.filter(m => m.def.name === 'monkey').length, lms: WORLD.items.filter(i => i.landmark).map(i => i.def.name).sort().join(' '), mis: MS().missions.list.map(m => m.k + ':' + (m.cat || m.m)).join(' '), saved: JSON.parse(localStorage.getItem(SAVE_KEY)).map }));
check(s.city === 'jungle' && s.map === 'jungle' && s.saved === 'jungle' && s.seen === 'city,jungle', `jungle picked: world ${s.city}, save ${s.map} (stored ${s.saved}), seen ${s.seen}`);
check(s.monkeys > 100 && s.lms === 'lm_bigtree lm_falls lm_head lm_mount lm_mount2 lm_temple lm_volcano', `the jungle made: ${s.monkeys} monkeys, landmarks ${s.lms}`);
check(s.mis === 'eat:monkey size:5 eat:jtree', 'the jungle\'s own missions: ' + s.mis);
t = await tiles();
check(t === 'city, jungle sel, farm locked', 'tiles: ' + t);
await step(page, 30); await shot(page, `MAP-home-jungle-${tag}`);

// 4. a jungle round: monkeys count for the jungle's mission, the best is the jungle's, the city's missions untouched
s = await page.evaluate(() => {
  startRound();
  const mk = WORLD.movers.filter(m => m.def.name === 'monkey').slice(0, 3);
  for (const it of mk) missionEat(it);
  const have = MIS.run.find(x => x.m.k === 'eat' && x.m.cat === 'monkey').have;
  G.round.stars = 0; G.round.maxD = 30; G.round.t = G.round.T; updateGame(1 / 30);
  let n = 0; while (G.state === 'end' && n++ < 2000) { readInput(); updateGame(1 / 30); }
  const out = { have, jm: G.save.maps.jungle.missions.list.find(m => m.cat === 'monkey'), jBest: G.save.maps.jungle.best, cBest: G.save.best, stars: G.save.stars, city: JSON.stringify(G.save.missions) };
  goHome();
  return out;
});
check(s.have === 3 && s.jm && s.jm.have === 3, `3 monkeys eaten: the round's count ${s.have}, the jungle's mission ${s.jm && s.jm.have}/${s.jm && s.jm.n}`);
check(Math.abs(s.jBest - 30) < 1e-6 && Math.abs(s.cBest - 70) < 1e-6 && s.stars === 3, `bests apart: jungle ${s.jBest}, city ${s.cBest}; stars ${s.stars}`);
check(s.city === cityMis, 'the city\'s missions as they were');

// 5. a reload: still the jungle
await reload();
s = await page.evaluate(() => ({ city: CITY.map, map: curMap(), stars: G.save.stars, jBest: G.save.maps.jungle.best }));
check(s.city === 'jungle' && s.map === 'jungle' && s.stars === 3 && Math.abs(s.jBest - 30) < 1e-6, `after a reload: world ${s.city}, ${s.stars} stars, jungle best ${s.jBest}`);

// 5b. the farm opens at 7 stars; picking it makes the farm, with its own missions and landmarks
r = await roundTo(3, 40);
t = await tiles();
check(r.stars === 6 && t === 'city, jungle sel, farm locked', `${r.stars} stars, the farm still locked: ` + t);
r = await roundTo(1, 20);
t = await tiles();
check(r.stars === 7 && t === 'city, jungle sel, farm new', `${r.stars} stars, the farm open and new: ` + t);
const jungleMis = await page.evaluate(() => JSON.stringify(G.save.maps.jungle.missions));
await page.click('#mapPick [data-map=farm]');
s = await page.evaluate(() => ({ city: CITY.map, map: G.save.map, seen: G.save.seen.join(), cows: WORLD.items.filter(i => /^(cow|cow2|calf)$/.test(i.def.name)).length, hens: WORLD.items.filter(i => /^hen2?$/.test(i.def.name)).length, lms: WORLD.items.filter(i => i.landmark).map(i => i.def.name).sort().join(' '), mis: MS().missions.list.map(m => m.k + ':' + (m.cat || m.m)).join(' ') }));
check(s.city === 'farm' && s.map === 'farm' && s.seen === 'city,jungle,farm', `farm picked: world ${s.city}, save ${s.map}, seen ${s.seen}`);
check(s.cows > 60 && s.hens > 40 && s.lms === 'lm_barn lm_bighill lm_church lm_haycow lm_silo lm_windmill lm_wtower', `the farm made: ${s.cows} cows, ${s.hens} hens, landmarks ${s.lms}`);
check(s.mis === 'eat:fowl size:5 eat:cow', 'the farm\'s own missions: ' + s.mis);
await step(page, 30); await shot(page, `MAP-home-farm-${tag}`);
s = await page.evaluate(() => {
  startRound();
  for (const it of WORLD.items.filter(i => i.def.name === 'hen').slice(0, 3)) missionEat(it);
  const have = MIS.run.find(x => x.m.k === 'eat' && x.m.cat === 'fowl').have;
  G.round.stars = 0; G.round.maxD = 12; G.round.t = G.round.T; updateGame(1 / 30);
  let n = 0; while (G.state === 'end' && n++ < 2000) { readInput(); updateGame(1 / 30); }
  const out = { have, fm: G.save.maps.farm.missions.list.find(m => m.cat === 'fowl'), fBest: G.save.maps.farm.best, jBest: G.save.maps.jungle.best, jungle: JSON.stringify(G.save.maps.jungle.missions) };
  goHome();
  return out;
});
check(s.have === 3 && s.fm && s.fm.have === 3, `3 hens eaten: the round's count ${s.have}, the farm's mission ${s.fm && s.fm.have}/${s.fm && s.fm.n}`);
check(Math.abs(s.fBest - 12) < 1e-6 && Math.abs(s.jBest - 40) < 1e-6 && s.jungle === jungleMis, `bests apart: farm ${s.fBest}, jungle ${s.jBest}; the jungle's missions as they were`);
await reload();
s = await page.evaluate(() => ({ city: CITY.map, map: curMap() }));
check(s.city === 'farm' && s.map === 'farm', `after a reload: world ${s.city}`);

// 6. a save from before the maps: its stars from its best round, the city
const mkOld = best => ({ v: 1, coins: 120, best, rounds: 5, blob: { color: 'sky', levels: { size: 1, speed: 0, magnet: 0, time: 0 } }, settings: { sound: true } });
for (const [best, want] of [[0, 0], [15, 1], [70, 2], [300, 3]]) {
  await page.evaluate(o => localStorage.setItem(SAVE_KEY, JSON.stringify(o)), mkOld(best));
  await reload();
  s = await page.evaluate(() => ({ stars: G.save.stars, map: curMap(), city: CITY.map, coins: G.save.coins, color: G.save.blob.color, jm: G.save.maps.jungle.missions.list.length, fm: G.save.maps.farm.missions.list.length, jopen: mapOpen('jungle'), fopen: mapOpen('farm') }));
  check(s.stars === want && s.map === 'city' && s.city === 'city' && s.coins === 120 && s.color === 'sky' && s.jm === 3 && s.fm === 3 && s.jopen === (want >= 3) && !s.fopen, `old save, best ${best} m: ${s.stars} stars, ${s.map}, coins and colour kept, jungle and farm missions ${s.jm} ${s.fm}, jungle open ${s.jopen}, farm open ${s.fopen}`);
}

// 7. broken map data mended; a map named without the stars for it: the city
await page.evaluate(() => localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, coins: 5, best: 15, rounds: 2, stars: 'x', map: '<img>', seen: 'x', maps: { jungle: { best: 'a', missions: 'junk' }, moon: 3 } })));
await reload();
s = await page.evaluate(() => ({ stars: G.save.stars, map: G.save.map, seen: JSON.stringify(G.save.seen), jb: G.save.maps.jungle.best, jm: G.save.maps.jungle.missions.list.map(m => m.cat || m.m).join(' '), city: CITY.map }));
check(s.stars === 1 && s.map === 'city' && s.seen === '["city"]' && s.jb === 0 && s.jm === 'monkey 5 jtree' && s.city === 'city', `broken save mended: ${s.stars} stars, map ${s.map}, seen ${s.seen}, jungle best ${s.jb}, missions ${s.jm}`);
await page.evaluate(() => localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, coins: 5, best: 15, rounds: 2, stars: 2, map: 'jungle' })));
await reload();
s = await page.evaluate(() => ({ map: curMap(), city: CITY.map, tiles: [...document.querySelectorAll('#mapPick .map-tile')].map(b => b.dataset.map + (b.classList.contains('sel') ? ' sel' : '') + (b.classList.contains('locked') ? ' locked' : '')).join(', ') }));
check(s.map === 'city' && s.city === 'city' && s.tiles === 'city sel, jungle locked, farm locked', `jungle named with 2 stars: plays ${s.map} (world ${s.city}), tiles ${s.tiles}`);

console.log(bad ? `${bad} FAILED` : 'all ok');
console.log(errors.filter(e => !/GPU stall/.test(e)).slice(0, 8).join('\n') || 'no errors');
await browser.close();

// ============================================================
// Missions: three at a time, shown on the home screen; each stays until it is done
// ============================================================
// Three kinds:
//   eat   eat N of a thing: the count adds up over rounds
//   size  reach a size within a time, in one round
//   mark  eat a landmark (later: several in one round)
// One done in a round pays its coins on the results screen, and a new one, a little harder than the last of its kind,
// takes its slot. A round left from the pause menu keeps nothing (like its coins).
// The HUD shows each as an icon with a counter (no words); the words are on the home and results screens only.
// Each map has its own kinds of thing to eat and its own landmarks (map: which map a kind belongs to).
const MIS_CATS = {
  person: { map: 'city', names: ['person', 'person2', 'cyclist'], base: 25, grow: 1.7, coins: 40, word: ['person', 'people'], best: 0 },
  car: { map: 'city', names: ['car', 'taxi', 'van'], base: 20, grow: 1.7, coins: 40, word: ['car', 'cars'], best: 0 },
  tree: { map: 'city', names: ['tree', 'tree2', 'pine'], base: 20, grow: 1.7, coins: 40, word: ['tree', 'trees'], best: 0 },
  pigeon: { map: 'city', names: ['pigeon'], base: 10, grow: 1.5, coins: 40, word: ['pigeon', 'pigeons'], best: 0 },
  dog: { map: 'city', names: ['dog'], base: 5, grow: 1.6, coins: 45, word: ['dog', 'dogs'], best: 0 },
  bld: { map: 'city', names: [], base: 10, grow: 1.8, coins: 50, word: ['building', 'buildings'], best: 8 },      // (it.bld)
  bus: { map: 'city', names: ['bus'], base: 2, grow: 1.6, coins: 55, word: ['bus', 'buses'], best: 20 },
  monkey: { map: 'jungle', names: ['monkey'], base: 10, grow: 1.6, coins: 40, word: ['monkey', 'monkeys'], best: 0 },
  bird: { map: 'jungle', names: ['parrot', 'parrot2', 'toucan'], base: 15, grow: 1.6, coins: 40, word: ['bird', 'birds'], best: 0 },
  jtree: { map: 'jungle', names: ['jtree', 'jtree2', 'palm', 'palm2', 'kapok', 'bananaplant', 'bamboo'], base: 20, grow: 1.7, coins: 40, word: ['tree', 'trees'], best: 0 },
  explorer: { map: 'jungle', names: ['explorer'], base: 10, grow: 1.6, coins: 45, word: ['explorer', 'explorers'], best: 0 },
  hut: { map: 'jungle', names: ['hut', 'tent'], base: 4, grow: 1.6, coins: 50, word: ['hut or tent', 'huts and tents'], best: 6 },
  beast: { map: 'jungle', names: ['elephant', 'jaguar', 'croc'], base: 3, grow: 1.6, coins: 55, word: ['big animal', 'big animals'], best: 4 },
  ruin: { map: 'jungle', names: ['pillar', 'stonehead', 'totem', 'temple', 'pyramid'], base: 6, grow: 1.7, coins: 50, word: ['ruin', 'ruins'], best: 10 },
  fowl: { map: 'farm', names: ['hen', 'hen2', 'rooster', 'chick', 'duck', 'mallard', 'goose', 'duckling'], base: 15, grow: 1.6, coins: 40, word: ['hen or duck', 'hens and ducks'], best: 0 },
  cow: { map: 'farm', names: ['cow', 'cow2', 'calf'], base: 8, grow: 1.6, coins: 40, word: ['cow', 'cows'], best: 0 },
  sheep: { map: 'farm', names: ['sheep', 'sheep2', 'lamb'], base: 10, grow: 1.6, coins: 40, word: ['sheep', 'sheep'], best: 0 },
  farmer: { map: 'farm', names: ['farmer', 'farmer2'], base: 8, grow: 1.6, coins: 45, word: ['farmer', 'farmers'], best: 0 },
  bale: { map: 'farm', names: ['bale', 'balew', 'balestack', 'haystack'], base: 10, grow: 1.7, coins: 45, word: ['hay bale', 'hay bales'], best: 3 },
  tractor: { map: 'farm', names: ['tractor', 'tractor2', 'tractor3', 'combine', 'quad'], base: 3, grow: 1.6, coins: 50, word: ['tractor', 'tractors'], best: 6 },
  barn: { map: 'farm', names: ['barn', 'barn2', 'stable', 'silo', 'grainbin'], base: 3, grow: 1.7, coins: 55, word: ['barn or silo', 'barns and silos'], best: 16 },
};
// (best: the best size on its map, in metres, a player needs to have reached before the mission is handed out)
const MIS_NAME_CAT = {};
for (const c in MIS_CATS) for (const n of MIS_CATS[c].names) MIS_NAME_CAT[n] = c;
// reach a size (m) within a time (s), one step a level; past the list, 60 m more a level in a whole round
const MIS_SIZE = [[5, 90], [12, 90], [25, 110], [50, 130], [90, 150], [150, 165], [220, 175]];
// the landmarks, smallest first; past the list: eat 3, 4 ... 7 of them in one round
const MIS_MARKS = {
  city: ['lm_clock', 'lm_wheel', 'lm_saucer', 'lm_twist', 'lm_lattice', 'lm_crown', 'lm_needle'],
  jungle: ['lm_head', 'lm_bigtree', 'lm_temple', 'lm_mount', 'lm_falls', 'lm_mount2', 'lm_volcano'],
  farm: ['lm_haycow', 'lm_barn', 'lm_wtower', 'lm_church', 'lm_windmill', 'lm_silo', 'lm_bighill'],
};
const MIS_MARK_NAME = {
  lm_clock: 'clock tower', lm_wheel: 'big wheel', lm_saucer: 'saucer tower', lm_twist: 'twisted tower', lm_lattice: 'lattice tower', lm_crown: 'crown tower', lm_needle: 'needle tower',
  lm_head: 'stone head', lm_bigtree: 'giant tree', lm_temple: 'great temple', lm_mount: 'mountain', lm_falls: 'waterfall', lm_mount2: 'twin peaks', lm_volcano: 'volcano',
  lm_haycow: 'hay-bale cow', lm_barn: 'great barn', lm_wtower: 'water tower', lm_church: 'church', lm_windmill: 'windmill', lm_silo: 'grain elevator', lm_bighill: 'chalk hill',
};
const MIS_MARK_BEST = 50;   // landmark missions start once the best size reaches this
const MIS = { run: null, fresh: new Set() };

// ---------- making missions ----------
function misNice(n) { return n < 10 ? Math.round(n) : n < 100 ? Math.round(n / 5) * 5 : n < 1000 ? Math.round(n / 10) * 10 : Math.round(n / 50) * 50; }
function misCoins(base, lv) { return Math.round(base * (1 + 0.35 * lv) / 5) * 5; }
function misMake(k, S, cat, map = 'city') {
  if (k === 'eat') { const C = MIS_CATS[cat], lv = S.lv.eat[cat] || 0; return { k, cat, n: misNice(C.base * Math.pow(C.grow, lv)), have: 0, c: misCoins(C.coins, lv) }; }
  if (k === 'size') { const lv = S.lv.size, st = MIS_SIZE[lv] || [220 + 60 * (lv - MIS_SIZE.length + 1), 180]; return { k, m: st[0], s: st[1], c: misCoins(60, lv) }; }
  const lv = S.lv.mark, marks = MIS_MARKS[map];
  return lv < marks.length ? { k, lm: marks[lv], n: 1, c: misCoins(100, lv) } : { k, lm: null, n: Math.min(7, lv - 4), c: misCoins(100, lv) };
}
const MIS_FIRST = { city: ['person', 'car'], jungle: ['monkey', 'jtree'], farm: ['fowl', 'cow'] };
function missionsFresh(map = 'city') {
  const S = { list: [], lv: { eat: {}, size: 0, mark: 0 }, n: 0 }, f = MIS_FIRST[map];
  S.list = [misMake('eat', S, f[0], map), misMake('size', S, null, map), misMake('eat', S, f[1], map)];
  return S;
}
// a save from before missions, or a broken one, starts afresh
const misNum = v => typeof v === 'number' && v >= 0 && v < 1e9;
function misValid(m, map) {
  if (!m || typeof m !== 'object' || !misNum(m.c)) return false;
  if (m.k === 'eat') return !!MIS_CATS[m.cat] && MIS_CATS[m.cat].map === map && misNum(m.n) && misNum(m.have);
  if (m.k === 'size') return misNum(m.m) && misNum(m.s);
  return m.k === 'mark' && misNum(m.n) && (m.lm === null || MIS_MARKS[map].includes(m.lm));
}
function missionsFix(S, map = 'city') {
  if (!S || typeof S !== 'object' || !Array.isArray(S.list) || S.list.length !== 3 || !S.list.every(m => misValid(m, map))) return missionsFresh(map);
  const lv = S.lv && typeof S.lv === 'object' ? S.lv : {};
  S.lv = { eat: {}, size: misNum(lv.size) ? lv.size : 0, mark: misNum(lv.mark) ? lv.mark : 0 };
  if (lv.eat && typeof lv.eat === 'object') for (const c in MIS_CATS) if (misNum(lv.eat[c])) S.lv.eat[c] = lv.eat[c];
  if (!misNum(S.n)) S.n = 0;
  return S;
}
// a new mission for a free slot: not the same kind of thing as the other two, nor one just done
function missionNew(S, just, map = curMap()) {
  const has = S.list.filter(Boolean), best = MS(map).best || 0;
  const cats = Object.keys(MIS_CATS).filter(c => MIS_CATS[c].map === map && best >= MIS_CATS[c].best && !has.some(m => m.cat === c) && !just.includes(c));
  const opts = [];
  if (cats.length) opts.push('eat', 'eat', 'eat');
  if (!has.some(m => m.k === 'size')) opts.push('size', 'size');
  if (best >= MIS_MARK_BEST && !has.some(m => m.k === 'mark')) opts.push('mark', 'mark');
  const k = opts[Math.floor(Math.random() * opts.length)] || 'size';
  return misMake(k, S, cats[Math.floor(Math.random() * cats.length)], map);
}

// ---------- in a round ----------
function missionsStart() {
  MIS.run = MS().missions.list.map(m => ({ m, have: m.k === 'eat' ? m.have : 0, done: false, fail: false, lms: new Set(), shown: -1 }));
}
// every thing that goes in (swallowed or stuck) comes through here
function missionEat(it) {
  const run = MIS.run;
  if (!run) return;
  let cat = null;
  for (const r of run) {
    if (r.done) continue;
    const m = r.m;
    if (m.k === 'eat') {
      if (cat === null) cat = it.bld ? 'bld' : (MIS_NAME_CAT[it.def.name] || '');
      if (cat === m.cat && ++r.have >= m.n) missionDone(r);
    } else if (m.k === 'mark' && it.landmark && !r.lms.has(it.def.name) && (!m.lm || m.lm === it.def.name)) {
      r.lms.add(it.def.name); r.have = r.lms.size;
      if (r.have >= m.n) missionDone(r);
    }
  }
}
// each frame of play: the size missions
function missionsTick() {
  const run = MIS.run;
  if (!run) return;
  const D = GOO.r * 2, t = G.round.t;
  for (const r of run) {
    if (r.done || r.fail || r.m.k !== 'size') continue;
    if (D >= r.m.m && t <= r.m.s) missionDone(r);
    else if (t > r.m.s) { r.fail = true; uiMissionChip(run.indexOf(r)); }
  }
}
function missionDone(r) {
  r.done = true;
  SFX.play('mission');
  uiMissionChip(MIS.run.indexOf(r), true);
}
// the round is over: keep the counts, pay what was done, and fill the slots it leaves
function missionsCommit() {
  const S = MS().missions, run = MIS.run, done = [];
  MIS.run = null;
  if (!run) return { coins: 0, done };
  run.forEach((r, i) => {
    const m = r.m;
    if (m.k === 'eat') m.have = Math.min(r.have, m.n);
    if (!r.done) return;
    done.push(m); S.list[i] = null; S.n++;
    if (m.k === 'eat') S.lv.eat[m.cat] = (S.lv.eat[m.cat] || 0) + 1; else S.lv[m.k]++;
  });
  const just = done.map(m => m.cat);
  for (let i = 0; i < 3; i++) if (!S.list[i]) { S.list[i] = missionNew(S, just); MIS.fresh.add(i); }
  return { coins: done.reduce((a, m) => a + m.c, 0), done };
}

// ---------- what the screens show ----------
const MIS_TILES = {
  person: ['#ff9db4', '#ff4d6a', '#c42a48'], car: ['#8fd8ff', '#2f8bff', '#1468d8'], tree: ['#c8ff9a', '#4fd84a', '#2aa82e'],
  pigeon: ['#d3dcee', '#8193b8', '#5b6c92'], dog: ['#ffd27a', '#ff8f1f', '#d0650a'], bld: ['#c7b1ff', '#8a63ff', '#6440d6'],
  bus: ['#ffec8a', '#ffb51f', '#d88a06'], size: ['#9ff5e0', '#20c9a0', '#12977a'], mark: ['#b3c0ff', '#5a6cff', '#3443c8'],
  monkey: ['#ffcf9a', '#d98a4a', '#a85e24'], bird: ['#ffb0a0', '#ff5a4a', '#c8301f'], jtree: ['#b8f59a', '#3fc860', '#1f9a40'],
  explorer: ['#f5e6a8', '#d8b24a', '#a8842a'], hut: ['#f0d6a0', '#c8964a', '#946a2a'], beast: ['#d8d0ee', '#9a90b8', '#6e6690'], ruin: ['#e4dccb', '#a89e88', '#7a7260'],
  fowl: ['#ffd9a8', '#ff9a3c', '#d06a12'], cow: ['#ffe0c2', '#c98a5a', '#9a5e34'], sheep: ['#e8ecf6', '#a9b4cc', '#7a86a2'], farmer: ['#b8e6ff', '#4aa6e8', '#2a74b8'],
  bale: ['#fff0a8', '#e8c040', '#b88e14'], tractor: ['#c8f0a0', '#58b83a', '#2f8a1e'], barn: ['#f6b8a8', '#d4563f', '#9a3424'],
};
// white shapes on the tile; "currentColor" is the tile's dark edge colour, for windows and outlines
const MIS_ICONS = {
  person: '<circle cx="12" cy="5.8" r="3.4"/><path d="M6.8 21.5v-7.2a5.2 5.2 0 0 1 10.4 0v7.2h-3.3v-5.3h-3.8v5.3z"/>',
  car: '<path d="M2.3 16.6v-3.5c0-.8.5-1.5 1.3-1.7l2.7-.7 2.4-3.4c.4-.6 1-.9 1.7-.9h4.3c.7 0 1.3.3 1.7.8l2.7 3.4 1.5.4c.9.2 1.4.9 1.4 1.7v3.9z"/><path d="M9.9 8.6l-1.8 2.6h4.2V8.6zM13.9 8.6v2.6h4.1l-2-2.6z" fill="currentColor"/><circle cx="7" cy="16.8" r="2.6" stroke="currentColor" stroke-width="1.5"/><circle cx="17" cy="16.8" r="2.6" stroke="currentColor" stroke-width="1.5"/>',
  tree: '<rect x="10.4" y="12" width="3.2" height="9.8" rx="1.2"/><circle cx="7.8" cy="11" r="4.6"/><circle cx="16.2" cy="11" r="4.6"/><circle cx="12" cy="6.8" r="5"/>',
  pigeon: '<path d="M19 12.4l3.6-1.6-1.4 4.6z"/><ellipse cx="13.2" cy="14" rx="7.2" ry="4.7"/><path d="M4.6 9.4l3.8-1.4 3.6 4.2-5 1.6z"/><circle cx="7" cy="8.2" r="3.1"/><path d="M4.3 7.6L2 8.9l2.4.7z"/><circle cx="6.6" cy="7.6" r=".85" fill="currentColor"/><path d="M10.5 13.2c2.5-.4 5.4.2 7.6 1.8" stroke="currentColor" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M11.5 18.4v3.2M15 18.4v3.2" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>',
  dog: '<path d="M5.4 11.6L2.6 7.4" stroke="#fff" stroke-width="2.3" stroke-linecap="round"/><rect x="4.4" y="9.6" width="13" height="6.4" rx="3.2"/><rect x="5" y="13.4" width="2.6" height="8" rx="1.2"/><rect x="13.8" y="13.4" width="2.6" height="8" rx="1.2"/><circle cx="17.6" cy="8.4" r="3.6"/><rect x="18.4" y="8.6" width="4.4" height="3" rx="1.4"/><path d="M15.2 5.6l-1.4 4.6 3-1.2z" fill="currentColor"/><circle cx="18.6" cy="7.4" r=".85" fill="currentColor"/>',
  bld: '<path d="M4.5 22V6.2l7.5-3.7 7.5 3.7V22z"/><path d="M7.4 8.4h2.6v2.6H7.4zM14 8.4h2.6v2.6H14zM7.4 13h2.6v2.6H7.4zM14 13h2.6v2.6H14zM10.6 17.6h2.8V22h-2.8z" fill="currentColor"/>',
  bus: '<rect x="1.8" y="4.6" width="20.4" height="12.6" rx="2.6"/><path d="M4 7.2h3.6v4.2H4zM9.2 7.2h3.6v4.2H9.2zM14.4 7.2h3.6v4.2h-3.6zM19.4 7.2h1.2v6.4h-1.2z" fill="currentColor"/><circle cx="6.6" cy="17.4" r="2.5" stroke="currentColor" stroke-width="1.5"/><circle cx="17.4" cy="17.4" r="2.5" stroke="currentColor" stroke-width="1.5"/>',
  size: '<circle cx="9.4" cy="14.6" r="6.6"/><circle cx="7.4" cy="13.4" r="1.1" fill="currentColor"/><circle cx="11.4" cy="13.4" r="1.1" fill="currentColor"/><path d="M18.2 13.6V3.6M14.6 7.2l3.6-3.6 3.6 3.6" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  lm_clock: '<path d="M6.5 22.5v-2h1.5V9.6h8v10.9h1.5v2z"/><path d="M7 10.2L12 1.5l5 8.7z"/><circle cx="12" cy="13" r="2.5" fill="currentColor"/><path d="M12 11.6V13l1 .8" stroke="#fff" stroke-width=".9" fill="none" stroke-linecap="round"/>',
  lm_wheel: '<path d="M12 10L6.6 22M12 10l5.4 12M5 22h14" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="12" cy="10" r="7.6" fill="none" stroke="#fff" stroke-width="2"/><path d="M12 2.4v15.2M4.4 10h15.2M6.6 4.6l10.8 10.8M17.4 4.6L6.6 15.4" stroke="#fff" stroke-width="1.1"/><circle cx="12" cy="10" r="1.8"/>',
  lm_saucer: '<path d="M8.6 22.5l2.8-13h1.2l2.8 13h-1.6l-1.8-8.6-1.8 8.6z"/><ellipse cx="12" cy="8.4" rx="8" ry="2.4"/><path d="M8.8 7.6a3.2 2.4 0 0 1 6.4 0z"/><path d="M11.5 5.4h1V1.2h-1z"/>',
  lm_twist: '<path d="M8.2 22.5L9.5 3.2 12 1.5l2.5 1.7 1.3 19.3z"/><path d="M9.3 7.6l5.4-1.8M9.1 11.6l5.8-2M8.8 15.6l6.3-2.1M8.6 19.6l6.8-2.3" stroke="currentColor" stroke-width="1" fill="none"/>',
  lm_lattice: '<path d="M12 1.2l.9 5.6 1.8 7.4 3.8 8.3h-3.4c-.6-2.3-1.7-3.7-3.1-3.7s-2.5 1.4-3.1 3.7H5.5l3.8-8.3 1.8-7.4z"/><path d="M9.4 14.6h5.2M10.8 8.6h2.4" stroke="currentColor" stroke-width="1.1"/>',
  lm_crown: '<path d="M7.6 22.5V10.4h1.2V8.2h1.2V6h1.2V1.4h1.6V6h1.2v2.2h1.2v2.2h1.2v12.1z"/><path d="M9.6 10.4a.9 1.1 0 0 1 1.8 0v1.2H9.6zM12.6 10.4a.9 1.1 0 0 1 1.8 0v1.2h-1.8zM9.4 14h1.6v1.6H9.4zM13 14h1.6v1.6H13zM9.4 17.6h1.6v1.6H9.4zM13 17.6h1.6v1.6H13z" fill="currentColor"/>',
  lm_needle: '<path d="M6 22.5v-3.2h1.6v-4.2h1.6v-4.6h1.3V6.2h.8V.8h1.4v5.4h.8v4.3h1.3v4.6h1.6v4.2H18v3.2z"/>',
  marks: '<path d="M2.5 22.5v-9h3.6v9zM8.2 22.5V9.8l1.8-2.2 1.8 2.2v12.7zM13.6 22.5V5.4h.7V1.4h1.2v4h.7v17.1zM18.4 22.5v-7.4h3.1v7.4z"/>',
  // the jungle's
  monkey: '<circle cx="4.8" cy="10.4" r="2.7"/><circle cx="19.2" cy="10.4" r="2.7"/><circle cx="12" cy="11.4" r="7.2"/><ellipse cx="12" cy="14" rx="4.6" ry="3.6" fill="currentColor" opacity=".3"/><circle cx="9.5" cy="10.2" r="1.15" fill="currentColor"/><circle cx="14.5" cy="10.2" r="1.15" fill="currentColor"/><path d="M10 15.6q2 1.5 4 0" stroke="currentColor" stroke-width="1.3" fill="none" stroke-linecap="round"/>',
  bird: '<path d="M10.4 16.4l-2.8 6.1 3.2-1 1.7-4.7z"/><ellipse cx="12" cy="11.6" rx="5.2" ry="6.4"/><circle cx="13.2" cy="5.8" r="3.7"/><path d="M16.3 4.6c2.7.3 3.7 2.1 3.1 4.2l-2.5-1.3z"/><circle cx="14" cy="5.2" r=".95" fill="currentColor"/><path d="M9.2 9.6c1.9 1.3 3.9 4.6 3.7 7.6" stroke="currentColor" stroke-width="1.2" fill="none" stroke-linecap="round"/>',
  jtree: '<path d="M11 22.5c.5-5 .9-9 2-13" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M13 9.5c-3-3.5-7-3.6-10-1.5 3.4-.4 6 .4 10 1.5zM13 9.5c3-3.6 7-3.8 9.6-1.4-3.4-.6-6 .2-9.6 1.4zM13 9.5c-1.6-4.4-.4-7.6 2.4-8.6-1.4 2.6-1.8 5-2.4 8.6zM13 9.5c-3.8.2-6.4 2.6-7 6 1.8-2.6 4-4.4 7-6zM13 9.5c3.6.6 5.8 3.2 6 6.6-1.6-2.8-3.4-4.8-6-6.6z"/><circle cx="12.2" cy="10.6" r="1.2" fill="currentColor"/>',
  explorer: '<path d="M6.6 7.8a5.4 4.8 0 0 1 10.8 0z"/><path d="M4.2 7.6h15.6v1.7H4.2z"/><circle cx="12" cy="11.4" r="2.7"/><path d="M6.8 22v-5.4a5.2 5.2 0 0 1 10.4 0V22h-3.3v-3.8h-3.8V22z"/><path d="M6.6 7.6h10.8v.9H6.6z" fill="currentColor" opacity=".45"/>',
  hut: '<path d="M12 2.2l10 8H2z"/><path d="M5 10.2h14v6H5z"/><path d="M10.6 12h2.8v4.2h-2.8z" fill="currentColor"/><path d="M6.2 16v6M17.8 16v6M12 16v6" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/>',
  beast: '<ellipse cx="9.6" cy="12.2" rx="7.6" ry="5.6"/><path d="M3.6 14.6h2.8v7H3.6zM7.6 15.4h2.8v6.2H7.6zM11.8 15.4h2.8v6.2h-2.8z"/><circle cx="16.8" cy="10" r="4.4"/><path d="M19.6 11.4c1.4 1.6 1.8 4.4 1.6 9.2h1.6c.2-5-.2-8.4-1.8-10.4z"/><ellipse cx="15.2" cy="10.4" rx="2.1" ry="3.1" fill="currentColor" opacity=".35"/><circle cx="18.4" cy="8.8" r=".9" fill="currentColor"/>',
  ruin: '<path d="M2 22.5h20v-3H2zM4 19.5h16v-3H4zM6 16.5h12v-3H6zM8 13.5h8v-3H8zM10 10.5h4v-3h-4z"/><path d="M11 22.5h2v-12h-2z" fill="currentColor"/>',
  lm_head: '<path d="M7 22.5V9.5C7 5 9 2 12.5 2S18 5 18 9.5v13z"/><path d="M8.6 9h3.4v1.6H8.6zM13.2 9h3.4v1.6h-3.4zM12.4 10.8l1.6 4.4h-2.6zM9.6 17.4h5.8v1.4H9.6z" fill="currentColor"/>',
  lm_bigtree: '<path d="M10.4 22.5l.8-8h1.6l.8 8z"/><path d="M8 22.5l3-4M16 22.5l-3-4" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="12" cy="9.4" rx="10" ry="6.2"/><circle cx="7" cy="7.2" r="3.6"/><circle cx="17" cy="7.2" r="3.6"/><circle cx="12" cy="4.6" r="3.7"/>',
  lm_temple: '<path d="M1.5 22.5h21v-3h-21zM3.5 19.5h17v-3h-17zM5.5 16.5h13v-3h-13zM8 13.5h8V9H8z"/><path d="M7.4 9h9.2L12 5z"/><path d="M10.6 22.5h2.8V13.5h-2.8zM11.2 10.6h1.6v2.9h-1.6z" fill="currentColor"/>',
  lm_mount: '<path d="M1.5 21.5L9.5 6l4 7 2.5-3.5 6.5 11.5z"/><path d="M9.5 6l2.4 4.6-1.4-1-1.2 1.6-1.4-1.2z" fill="currentColor"/>',
  lm_falls: '<path d="M2 22.5V6.5h7v16zM15 22.5V6.5h7v16z"/><path d="M9 6.5h6V19H9z" fill="currentColor" opacity=".5"/><path d="M10.4 6.5v12M13.6 6.5v12" stroke="#fff" stroke-width="1.2"/><ellipse cx="12" cy="20.8" rx="5.6" ry="1.8"/>',
  lm_mount2: '<path d="M1 21.5L7.5 8l3.3 6 3.7-9.5 8.5 17z"/><path d="M14.5 4.5l2 4.6-1.2-.8-1 1.4-1.2-1.2z" fill="currentColor"/>',
  lm_volcano: '<path d="M1.5 22.5L8.5 9h7l7 13.5z"/><path d="M8.5 9h7l-1 2.1h-5zM11 11.1h2l-.4 4-1.2 2.2z" fill="currentColor"/><path d="M9.6 6.4c0-2 1-3 2.4-3s2.4 1 2.4 3" stroke="#fff" stroke-width="1.7" fill="none" stroke-linecap="round"/>',
  // the farm's
  fowl: '<path d="M18.4 9.8l2.8-4.4.9 5.4zM19.2 11.6l3.3-1.3-.5 4.2z"/><ellipse cx="13.4" cy="13.6" rx="6.6" ry="5.4"/><path d="M5.2 8.8l3.8-1.4 3.8 5.4-5.6 1.6z"/><circle cx="7.2" cy="7.4" r="3"/><path d="M5.6 4.8c.2-1.5 1.7-1.9 2.3-.8.8-.8 2.1-.2 1.9 1z"/><path d="M4.4 7.1l-2.4 1 2.4 1z"/><circle cx="7.3" cy="7" r=".8" fill="currentColor"/><path d="M10.6 13.4c1.6 1.9 4.1 2.3 6.1 1.3" stroke="currentColor" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M11.8 18.8v3M14.8 18.8v3" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>',
  cow: '<path d="M3 9.4C1.5 10.2 1.3 12.2 1.7 14" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round"/><rect x="2.6" y="7.6" width="14.6" height="8" rx="3"/><rect x="4" y="13.2" width="2.5" height="8.3" rx="1.1"/><rect x="13" y="13.2" width="2.5" height="8.3" rx="1.1"/><path d="M15.8 8.6l2.4-2.6h2.7l1.3 3.1v3.4c0 1.2-.8 2-2 2h-2.6z"/><path d="M18.3 6.2l-.9-2.6M21 6.2l.9-2.6" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/><path d="M5.6 7.8c1.8.3 2.9 1.8 2.4 3.5-.4 1.2-1.8 1.6-3 1.2-.6-1.6-.4-3.6.6-4.7zM11 9c1.1.6 1.9 1.9 1.3 2.9-.6.9-2.1.7-2.6-.4-.3-.9.3-2 1.3-2.5z" fill="currentColor"/><circle cx="19.9" cy="9.2" r=".85" fill="currentColor"/>',
  sheep: '<path d="M8.2 16v5.5M13.8 16v5.5" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="6.8" cy="11.4" r="3.6"/><circle cx="11" cy="9.2" r="3.9"/><circle cx="15" cy="11.4" r="3.5"/><circle cx="9.4" cy="14" r="3.4"/><circle cx="13.6" cy="14.2" r="3.1"/><path d="M17.5 8.4l-2.1-1.2" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/><ellipse cx="19.4" cy="11.2" rx="2.6" ry="3.3"/><ellipse cx="19.4" cy="12.4" rx="1.5" ry="1.6" fill="currentColor" opacity=".35"/><circle cx="20.1" cy="10.2" r=".85" fill="currentColor"/>',
  farmer: '<path d="M7.4 8.6a4.6 4.2 0 0 1 9.2 0z"/><path d="M3 8.3h18v1.7H3z"/><path d="M7.4 8.3h9.2v.9H7.4z" fill="currentColor" opacity=".45"/><circle cx="12" cy="12" r="2.7"/><path d="M6.8 22v-4.4a5.2 5.2 0 0 1 10.4 0V22h-3.3v-3.8h-3.8V22z"/><path d="M9.5 15.6v3.6M14.5 15.6v3.6" stroke="currentColor" stroke-width="1.1"/>',
  bale: '<path d="M11 4h6.6c2.6 1.7 4.3 4.9 4.3 8.4s-1.7 6.7-4.3 8.4H11z"/><circle cx="11" cy="12.4" r="8.4" stroke="currentColor" stroke-width="1"/><path d="M11 12.4m-5.6 0a5.6 5.6 0 1 0 5.6-5.6M11 12.4m-2.8 0a2.8 2.8 0 1 0 2.8-2.8" stroke="currentColor" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M14.6 4.4h1.6M18.6 7h1.4M20.6 12h1M18.6 17.8h1.4" stroke="currentColor" stroke-width="1" stroke-linecap="round"/>',
  tractor: '<path d="M2.8 15.2V9.6H6V4.2h7.4l1.4 5.4h5.4c.9 0 1.6.7 1.6 1.6v4z"/><path d="M7.5 5.6h4.8l1 4H7.5z" fill="currentColor"/><path d="M17.4 9.6V5.2" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><circle cx="7" cy="16.6" r="5" stroke="currentColor" stroke-width="1.4"/><circle cx="7" cy="16.6" r="1.6" fill="currentColor"/><circle cx="18.4" cy="18.2" r="3.3" stroke="currentColor" stroke-width="1.3"/><circle cx="18.4" cy="18.2" r="1" fill="currentColor"/>',
  barn: '<path d="M2.8 22.5V11.6L5.3 6 12 2.3 18.7 6l2.5 5.6v10.9z"/><path d="M7.8 22.5v-7.9h8.4v7.9zM10.4 8.2h3.2v2.9h-3.2z" fill="currentColor"/><path d="M8.4 15.2l7.2 7.2M15.6 15.2l-7.2 7.2" stroke="#fff" stroke-width="1"/>',
  lm_haycow: '<rect x="2.6" y="7.6" width="14.2" height="8.4" rx="2"/><rect x="3.8" y="14.2" width="3" height="8.3" rx=".8"/><rect x="12.4" y="14.2" width="3" height="8.3" rx=".8"/><rect x="15.4" y="4.4" width="6.6" height="7.2" rx="1.6"/><path d="M16.3 4.6l-1.3-2.6M21.1 4.6l1.3-2.6" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/><path d="M3.2 10.4h13M3.2 13.2h13M4 17.6h2.2M12.6 17.6h2.2" stroke="currentColor" stroke-width=".9"/><circle cx="19.6" cy="7.6" r=".9" fill="currentColor"/>',
  lm_barn: '<path d="M18.3 22.5V6.6a2.2 2.2 0 0 1 4.4 0v15.9z"/><path d="M1.3 22.5V12.2l2.4-5.4 5.8-3.3 5.8 3.3 2.4 5.4v10.3z"/><path d="M8.5 3.6V1.2h2v2.4z"/><path d="M5.9 22.5v-7h7.2v7zM8.3 8.6h2.4V11H8.3z" fill="currentColor"/><path d="M6.5 15.9l6 6M12.5 15.9l-6 6" stroke="#fff" stroke-width=".9"/><path d="M18.3 11h4.4M18.3 15.6h4.4" stroke="currentColor" stroke-width=".9"/>',
  lm_wtower: '<path d="M7.4 11L5 22.5M16.6 11l2.4 11.5M10.4 11l-.6 11.5M13.6 11l.6 11.5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><path d="M6.4 15.6h11.2M5.6 19.4h12.8" stroke="#fff" stroke-width="1"/><path d="M5.2 6.6c0-3.1 3-5 6.8-5s6.8 1.9 6.8 5v4.8H5.2z"/><path d="M5.2 8.4h13.6" stroke="currentColor" stroke-width="1"/>',
  lm_church: '<path d="M14.4 22.5v-9.9l3.9-3.1 3.9 3.1v9.9z"/><path d="M9.3 22.5V8.6L12 3.2l2.7 5.4v13.9z"/><path d="M11.4 3.6V.4h1.2v3.2zM10.4 1.4h3.2v1.1h-3.2z"/><path d="M10.9 22.5v-3.3a1.1 1.1 0 0 1 2.2 0v3.3zM11.3 12.4a.7.7 0 0 1 1.4 0v2.2h-1.4zM17.4 15.2h1.8v2.8h-1.8z" fill="currentColor"/>',
  lm_windmill: '<path d="M8.4 22.5l1.6-12.2h4l1.6 12.2z"/><path d="M11.2 8.2L4.1 1.1 2.5 2.7l7.1 7.1zM12.8 8.2l7.1-7.1 1.6 1.6-7.1 7.1zM11.2 9.8l-7.1 7.1-1.6-1.6 7.1-7.1zM12.8 9.8l7.1 7.1 1.6-1.6-7.1-7.1z"/><path d="M4.9 3.5l2.2-2.2M7.3 5.9l2.2-2.2M19.1 3.5l-2.2-2.2M16.7 5.9l-2.2-2.2M4.9 14.5l2.2 2.2M19.1 14.5l-2.2 2.2" stroke="currentColor" stroke-width=".8"/><circle cx="12" cy="9" r="1.5" fill="currentColor"/><path d="M11 22.5v-2.7a1 1 0 0 1 2 0v2.7z" fill="currentColor"/>',
  lm_silo: '<path d="M1.8 22.5V9.6a2.4 2.4 0 0 1 4.8 0v12.9zM17.4 22.5V9.6a2.4 2.4 0 0 1 4.8 0v12.9z"/><path d="M8.8 22.5V4.6l2-3h2.4l2 3v17.9z"/><path d="M4.2 7.4l4.6-1.6M19.8 7.4l-4.6-1.6" stroke="#fff" stroke-width="1.2"/><path d="M1.8 13.4h4.8M1.8 17.4h4.8M17.4 13.4h4.8M17.4 17.4h4.8" stroke="currentColor" stroke-width=".9"/><path d="M11.1 6.4h1.8v2h-1.8zM11.1 11h1.8v2h-1.8zM11.1 15.6h1.8v2h-1.8z" fill="currentColor"/>',
  lm_bighill: '<path d="M.8 21.5C3.4 12.4 7.4 7.4 12 7.4s8.6 5 11.2 14.1z"/><path d="M8.4 14.4h6.4M8.9 14.4v3.2M14.3 14.4v3.2M14.8 14.4l1.7-1.8" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" fill="none"/>',
};
const MIS_CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function misIcon(m) { return m.k === 'eat' ? m.cat : m.k === 'size' ? 'size' : (m.lm || 'marks'); }
function misTile(m, cls) {
  const t = MIS_TILES[m.k === 'eat' ? m.cat : m.k];
  return `<span class="${cls}" style="background:linear-gradient(180deg,${t[0]},${t[1]});color:${t[2]};box-shadow:inset 0 -3px 0 ${t[2]}"><svg viewBox="0 0 24 24" fill="#fff">${MIS_ICONS[misIcon(m)]}</svg></span>`;
}
function misText(m) {
  if (m.k === 'eat') { const w = MIS_CATS[m.cat].word; return `Eat ${fmtNum(m.n)} ${m.n === 1 ? w[0] : w[1]}`; }
  if (m.k === 'size') return `Reach ${m.m} m in ${fmtTime(m.s)}`;
  return m.lm ? `Eat the ${MIS_MARK_NAME[m.lm]}` : `Eat ${m.n} landmarks in a round`;
}
function misShort(n) { return n < 1000 ? String(n) : (n < 10000 ? (Math.floor(n / 100) / 10) : Math.floor(n / 1000)) + 'k'; }
// home: the three, each with its words, its count so far (eat ones), and its coins
function uiMissionsHome() {
  const el = $('misHome'), L = MS().missions.list;
  el.innerHTML = L.map((m, i) => {
    const bar = m.k === 'eat' ? `<span class="mis-bar"><i style="width:${(m.have / m.n * 100).toFixed(1)}%"></i><b>${fmtNum(m.have)}/${fmtNum(m.n)}</b></span>` : '';
    return `<div class="mis-row${MIS.fresh.has(i) ? ' fresh' : ''}" style="animation-delay:${(0.1 + i * 0.12).toFixed(2)}s">${misTile(m, 'mis-tile')}<span class="mis-mid"><span class="mis-txt">${misText(m)}</span>${bar}</span><span class="mis-pay"><span class="coin"></span>${m.c}</span></div>`;
  }).join('');
  MIS.fresh.clear();
}
// HUD: small chips, an icon and a count (a ring round the icon for the time a size mission has left)
function uiMissionsHud() {
  const el = $('misHud');
  if (!MIS.run) { el.innerHTML = ''; return; }
  el.innerHTML = MIS.run.map((r, i) => `<div class="mis-chip k-${r.m.k}" id="misChip${i}">${misTile(r.m, 'mis-ic')}<b></b></div>`).join('');
  MIS.run.forEach((r, i) => { r.shown = -1; uiMissionChip(i); });
}
function uiMissionChip(i, pop) {
  const r = MIS.run && MIS.run[i], el = $('misChip' + i);
  if (!r || !el) return;
  const m = r.m, b = el.lastChild;
  el.classList.toggle('done', r.done); el.classList.toggle('fail', r.fail);
  if (r.done) b.innerHTML = MIS_CHECK;
  else if (m.k === 'eat') b.textContent = misShort(r.have) + '/' + misShort(m.n);
  else if (m.k === 'size') b.textContent = m.m + ' m';
  else b.textContent = m.lm ? '' : r.have + '/' + m.n;
  b.hidden = !b.innerHTML; el.classList.toggle('bare', b.hidden);
  r.shown = r.have;
  if (pop) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
}
// each frame the HUD shows: counts that moved, and the time ring
function uiMissionsFrame() {
  const run = MIS.run;
  if (!run) return;
  for (let i = 0; i < run.length; i++) {
    const r = run[i];
    if (r.done || r.fail) continue;
    if (r.m.k === 'size') { const el = $('misChip' + i); if (el) el.firstChild.style.setProperty('--ring', (Math.max(0, 1 - G.round.t / r.m.s) * 360).toFixed(0) + 'deg'); }
    else if (r.have !== r.shown) uiMissionChip(i);
  }
}
// results: what was done this round, each with its coins
function uiMissionsResults(done) {
  const el = $('misRes');
  el.innerHTML = done.map(m => `<div class="mis-done">${misTile(m, 'mis-tile')}<span class="mis-txt">${misText(m)}</span><span class="mis-pay"><span class="coin"></span>+${m.c}</span></div>`).join('');
  el.hidden = !done.length;
  return [...el.children];
}

// ============================================================
// Saving, and the goo's stats (ready for the gear system)
// ============================================================
// The gear system to come is a colour picker and blob upgrades (not cosmetics). It plugs in here:
//   BLOB_COLORS        the colours to pick from (save.blob.color is a key of it)
//   save.blob.levels   one level per upgrade (size, speed, magnet, time), 0 to start
//   UPGRADES           each upgrade's top level, price and what a level does
//   blobStats()        the one place the game reads the goo's start size, speed, magnet reach, round time and
//                      colour from: an upgrade only has to change a level for the game to feel it
const SAVE_KEY = 'goobble.save.v1';
const BLOB_COLORS = {
  lime: '#6cf25a', mint: '#3fe0a0', sky: '#4fb4ff', grape: '#9a6cff', bubblegum: '#ff6cc4', tangerine: '#ff9a3a', lemon: '#ffe14a', ruby: '#ff4d5a', aqua: '#2fe0e8', ink: '#4a5cff',
};
const UPGRADES = {
  size: { max: 10, base: 60, grow: 1.45, per: 0.08 },    // start size: +8% a level
  speed: { max: 10, base: 50, grow: 1.4, per: 0.05 },    // top speed: +5% a level
  magnet: { max: 10, base: 50, grow: 1.4, per: 0.12 },   // magnet reach: +12% a level
  time: { max: 6, base: 120, grow: 1.6, per: 10 },       // round time: +10 s a level
};
function upgradePrice(key, level) { const u = UPGRADES[key]; return Math.round(u.base * Math.pow(u.grow, level) / 10) * 10; }
function defaultSave() {
  return { v: 1, coins: 0, best: 0, rounds: 0, blob: { color: 'lime', levels: { size: 0, speed: 0, magnet: 0, time: 0 } }, settings: { sound: true }, missions: missionsFresh('city'), stars: 0, map: 'city', seen: ['city'],
    maps: Object.fromEntries(MAP_ORDER.filter(id => id !== 'city').map(id => [id, { best: 0, missions: missionsFresh(id) }])) };
}
function loadSave() {
  let s = null;
  try { s = JSON.parse(storeGet(SAVE_KEY) || 'null'); } catch (_) { s = null; }
  const d = defaultSave();
  if (!s || typeof s !== 'object') return d;
  // fill in anything a newer version added
  s.blob = Object.assign(d.blob, s.blob || {}); s.blob.levels = Object.assign(defaultSave().blob.levels, (s.blob && s.blob.levels) || {});
  s.settings = Object.assign(d.settings, s.settings || {});
  for (const k of ['coins', 'best', 'rounds']) if (typeof s[k] !== 'number') s[k] = 0;
  s.missions = missionsFix(s.missions, 'city');
  // the maps (a save from before them: its stars from its best round, the city its map)
  if (typeof s.stars !== 'number' || !(s.stars >= 0)) s.stars = GOALS.filter(g => s.best >= g).length;
  if (!MAPS[s.map]) s.map = 'city';
  if (!s.maps || typeof s.maps !== 'object') s.maps = {};
  for (const id of MAP_ORDER) {
    if (id === 'city') continue;
    const m = s.maps[id] && typeof s.maps[id] === 'object' ? s.maps[id] : {};
    s.maps[id] = { best: typeof m.best === 'number' ? m.best : 0, missions: missionsFix(m.missions, id) };
  }
  if (!Array.isArray(s.seen)) s.seen = ['city'];
  return s;
}
function saveGame() { try { storeSet(SAVE_KEY, JSON.stringify(G.save)); } catch (_) { /* private mode: play on without saving */ } }
function blobStats() {
  const L = G.save.blob.levels, col = BLOB_COLORS[G.save.blob.color] || BLOB_COLORS.lime;
  return {
    startR: 0.3 * (1 + UPGRADES.size.per * L.size),
    speed: 1 + UPGRADES.speed.per * L.speed,
    magnet: 1 + UPGRADES.magnet.per * L.magnet,
    time: 180 + UPGRADES.time.per * L.time,
    color: hexToRgb(col),
  };
}

// ============================================================
// The maps: the city, then the jungle, then the farm, opened by stars
// ============================================================
// Stars add up over every round played (save.stars) and never go down; a map opens once they reach its number.
// Each map keeps its own best size and its own missions: the city's in the save itself (where they were before
// there were maps), every other map's in save.maps[id].
const MAPS = {
  city: { stars: 0, gen: seed => genCity(seed), tiny: b => genTiny(b) },
  jungle: { stars: 3, gen: seed => genJungle(seed), tiny: b => genJungleTiny(b) },
  farm: { stars: 7, gen: seed => genFarm(seed), tiny: b => genFarmTiny(b) },
};
const MAP_ORDER = ['city', 'jungle', 'farm'];
function mapOpen(id) { return !!MAPS[id] && (G.save.stars || 0) >= MAPS[id].stars; }
function curMap() { return mapOpen(G.save.map) ? G.save.map : 'city'; }
// the current map's record: { best, missions }
function MS(id = curMap()) { return id === 'city' ? G.save : G.save.maps[id]; }

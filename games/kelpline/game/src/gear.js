import { BAITS, MARKS, RODS } from './config.js';
import { playCue } from './audio.js';

export { RODS, BAITS } from './config.js';

const BAIT_PACKS = Object.values(BAITS);
const CHEAPEST_PACK = Math.min(...BAIT_PACKS.map(({ cost }) => cost));

export function isStranded(s) {
  return s.coins < CHEAPEST_PACK && BAIT_PACKS.every(({ id }) => s.baitCounts[id] === 0);
}

export function canReach(rod, mark) { return RODS[rod].reach >= MARKS[mark].minM; }
export function consumeBait(s) {
  if (s.baitCounts[s.bait] <= 0) return false;
  s.baitCounts[s.bait]--;
  return true;
}
export function buyGear(s, id) {
  const rod = Object.hasOwn(RODS, id) ? RODS[id] : null;
  const bait = Object.hasOwn(BAITS, id) ? BAITS[id] : null;
  const item = rod ?? bait;
  if (!item || s.coins < item.cost || (rod && s.ownedRods.includes(id))) return false;
  s.coins -= item.cost;
  if (rod) s.ownedRods.push(id);
  else s.baitCounts[id] += bait.pack;
  playCue(s, 'ui');
  return true;
}

export function equipGear(s, id) {
  if (Object.hasOwn(RODS, id) && s.ownedRods.includes(id)) {
    s.rod = id;
    if (!canReach(id, s.mark)) s.mark = 'shallows';
    return true;
  }
  if (Object.hasOwn(BAITS, id) && s.baitCounts[id] > 0) {
    s.bait = id;
    return true;
  }
  return false;
}

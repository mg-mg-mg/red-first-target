export function recordCatch(s, c) {
  const entry = s.speciesLog[c.id] ?? { firstDay: c.day, bestKg: 0, count: 0 };
  entry.count++;
  entry.bestKg = Math.max(entry.bestKg, c.kg);
  s.speciesLog[c.id] = entry;
  s.today.catches.push(c);
  s.today.kg += c.kg;
  if (!s.today.best || c.kg > s.today.best.kg) s.today.best = c;
}

export function summariseDay(s) {
  const { catches, kg, coins, best } = s.today;
  return { day: s.day, count: catches.length, kg, coins, best };
}

export function recordMiss(s) {
  s.today.missed++;
}

export function emptyDay() {
  return { casts: 0, missed: 0, catches: [], kg: 0, coins: 0, best: null };
}
import { formatTime } from './dayclock.js';
import { SPECIES } from './fish.js';


export function speciesRows(s) {
  return Object.entries(s.speciesLog)
    .map(([id, entry]) => ({ name: SPECIES[id].name, ...entry }))
    .sort((a, b) => b.count - a.count);
}

export function dayRows(s) {
  return s.today.catches.map(({ id, minute, kg, coins }) => ({
    time: formatTime(minute), name: SPECIES[id].name, kg, coins,
  }));
}

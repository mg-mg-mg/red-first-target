export function mulberry32(s) {
  s.seed = (s.seed + 0x6d2b79f5) >>> 0;
  let word = Math.imul(s.seed ^ (s.seed >>> 15), s.seed | 1);
  word ^= word + Math.imul(word ^ (word >>> 7), word | 61);
  return ((word ^ (word >>> 14)) >>> 0) / 0x100000000;
}

export function range(s, min, max) {
  return min + mulberry32(s) * (max - min);
}

export function weightedIndex(s, weights) {
  let total = 0;
  let last = -1;
  for (const [index, weight] of weights.entries()) {
    if (weight > 0 && Number.isFinite(weight)) {
      total += weight;
      last = index;
    }
  }
  if (last === -1) return -1;
  let remaining = range(s, 0, total);
  for (const [index, weight] of weights.entries()) {
    if (weight <= 0 || !Number.isFinite(weight)) continue;
    remaining -= weight;
    if (remaining < 0) return index;
  }
  return last;
}

export function parseSeed(raw) {
  if (raw === null || !/^[+-]?\d+$/.test(raw)) return 1;
  const value = Number(raw);
  return Number.isSafeInteger(value) ? value >>> 0 : 1;
}

export function makeRng(seed) {
  const word = { seed: seed >>> 0 };
  return () => mulberry32(word);
}

export function pick(s, values) {
  return values.length ? values[Math.floor(range(s, 0, values.length))] : undefined;
}

export function chance(s, probability) {
  return mulberry32(s) < probability;
}

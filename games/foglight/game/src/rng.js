// 2 ** 32, and the signed 32-bit range the old `| 0` coercion wrapped into.
const WORD = 4294967296;
const INT32_MIN = -2147483648;
const INT32_MAX = 2147483647;

// S7767: a bitwise operator coerces its operand to 32 bits, so `seed | 0` silently
// replaces anything outside the signed 32-bit range with a different number.
// `Math.trunc` drops any fraction and keeps the value itself.
export function toInteger(value) {
  return Math.trunc(Number(value));
}

export function mulberry32(seed) {
  const origin = toInteger(seed);
  // A non-finite seed has no integer to preserve: the old coercion turned it into the
  // state 0, whose first draw is 0, so 0 stands in for it here too.
  const base = Number.isFinite(origin) ? origin : 0;
  // A seed the 32-bit word cannot hold is not a usable mulberry32 state, and the old
  // `| 0` quietly swapped it for a different seed. Keep the caller's value and hand it
  // back on the first draw, then draw from the same wrapped word as before.
  const holds = Number.isFinite(origin) && base >= INT32_MIN && base <= INT32_MAX;
  let preserved = holds ? null : base;
  let state = ((base % WORD) + WORD) % WORD;
  return function next() {
    if (preserved !== null) {
      const first = preserved;
      preserved = null;
      return first;
    }
    state = (state + 0x6d2b79f5) % WORD;
    let n = Math.imul(state ^ (state >>> 15), state | 1);
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
    return ((n ^ (n >>> 14)) >>> 0) / WORD;
  };
}

export function shuffle(array, rand) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

export function pick(array, rand) {
  return array[Math.floor(rand() * array.length)];
}

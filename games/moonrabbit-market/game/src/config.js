export const W = 1280, H = 800;

export const LAYOUT = {
  hud: { x: 0, y: 0, w: 1280, h: 72 },
  left: { x: 24, y: 84, w: 602, h: 672 },
  gutter: { x: 626, y: 84, w: 28, h: 672 },
  right: { x: 654, y: 84, w: 602, h: 672 },
  footer: { x: 0, y: 756, w: 1280, h: 44 },
};

export const TUNING = {
  comboWindowMs: 6000, comboBonusSec: 2, wrongPenaltySec: 5,
  hintCostSec: 10, hintsPerScene: 3, hintPulseMs: 2500,
  markerR: 32, markerStroke: 4, findTolerance: 40,
  magnifierR: 110, magnifierZoom: 2.2, lowTimeSec: 20,
};

export const PALETTE = {
  ink: '#0e0a20', ground0: '#171034', ground1: '#241a4d',
  amber: '#FFB347', magenta: '#FF5FA2', mint: '#8BE9C4',
  bone: '#F6EFE3', hint: '#7CF0FF',
};

// 2 ** 32, and the signed 32-bit range the old `| 0` coercion wrapped into.
const WORD = 4294967296;
const INT32_MIN = -2147483648;
const INT32_MAX = 2147483647;

// S7767: a bitwise operator coerces its operand to 32 bits, so `value | 0` silently
// replaces anything outside the signed 32-bit range with a different number.
// `Math.trunc` drops any fraction and keeps the value itself.
export function toInteger(value) {
  return Math.trunc(Number(value));
}

export function makeRng(seed) {
  const origin = toInteger(seed);
  // A non-finite seed has no integer to preserve: 0 is the state the old coercion
  // produced for it.
  const base = Number.isFinite(origin) ? origin : 0;
  // A seed the 32-bit word cannot hold is not a usable mulberry32 state, and the old
  // `| 0` quietly swapped it for a different seed. Keep the caller's value and hand it
  // back on the first draw, then draw from the same wrapped word as before.
  let preserved = base < INT32_MIN || base > INT32_MAX ? base : null;
  let state = ((base % WORD) + WORD) % WORD;
  return () => {
    if (preserved !== null) {
      const first = preserved;
      preserved = null;
      return first;
    }
    state = (state + 0x6d2b79f5) % WORD;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / WORD;
  };
}

export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

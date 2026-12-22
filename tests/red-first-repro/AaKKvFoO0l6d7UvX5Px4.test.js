// Red-first regression test for SonarQube javascript:S7767
// games/foglight/game/src/rng.js:3
//
//   export function mulberry32(seed) {
//     return function next() {
//       seed = (seed + 0x6d2b79f5) | 0;   // <- line 3
//
// The flagged expression coerces the seed to a signed 32-bit integer, so a seed
// outside that range is silently swapped for a different number (ToInt32 wraps
// modulo 2 ** 32); `Math.trunc` keeps the value's own integer part instead. rng.js
// exposes no standalone truncation helper, so the test drives the module's only
// public API that consumes the seed (mulberry32) and requires the integer part of
// 2 ** 32 + 1.5 to survive that conversion unchanged.

import assert from 'node:assert/strict';
import { test } from 'node:test';

test("truncateSeed uses Math.trunc so large finite doubles are not ToInt32-wrapped", async () => {
  const { mulberry32 } = await import('../../games/foglight/game/src/rng.js');

  const next = mulberry32(2 ** 32 + 1.5);
  const actual = next();

  assert.strictEqual(actual, 4294967297);
});

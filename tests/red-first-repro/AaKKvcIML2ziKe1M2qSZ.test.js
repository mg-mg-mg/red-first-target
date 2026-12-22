// Red-first regression test for SonarQube javascript:S7767
// games/moonrabbit-market/game/src/config.js:25
//
//   export function makeRng(seed) {
//     let state = seed | 0;   // <- line 25
//
// The flagged expression coerces the seed to a signed 32-bit integer, so a seed
// outside that range loses its integer value and magnitude; `Math.trunc` keeps
// both. config.js exposes no standalone truncation helper, so the test drives the
// module's only public API that consumes the seed (makeRng) and requires the
// value 2147483648 to survive the integer conversion unchanged.

import assert from 'node:assert/strict';
import { test } from 'node:test';

test("toInteger preserves values outside signed 32-bit range", async () => {
  const { makeRng } = await import('../../games/moonrabbit-market/game/src/config.js');

  const next = makeRng(2147483648);
  const actual = next();

  assert.strictEqual(actual, 2147483648);
});

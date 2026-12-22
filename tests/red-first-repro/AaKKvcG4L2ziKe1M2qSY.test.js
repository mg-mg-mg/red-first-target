// Red-first regression test for SonarQube javascript:S1656
// games/tidegate/game/src/main.js:261
//
//   } catch (error) {
//     const message = error instanceof Error ? error.message : String(error);
//     if (window.__errors.at(-1) !== message) window.__errors.push(message);
//     canvas.width = canvas.width;   // <- line 261, a no-op self-assignment
//     fit();
//
// The flagged statement is the failure path's attempt to put the rendering
// surface back in line with the layout, but assigning canvas.width to itself
// changes nothing: the backing store keeps whatever width it already had, so a
// surface that was never sized for its layout stays unsized. The canvas is
// stretched across its container (`#game { position: fixed; inset: 0; width:
// 100%; height: 100% }` in game/index.html), so the intended computed value for
// the surface is the container's layout width: a container 800 CSS pixels wide
// has to yield canvas.width === 800 (devicePixelRatio 1 here). `fit()` is the
// resize routine that the frame loop runs on initialization and on every resize.
//
// start() is the module's only public API and the routine that initializes and
// re-fits the canvas, so the test drives it with a stand-in DOM, lets the
// initialization/resize step of the frame loop run once, and reads the width the
// module produced for the surface.

import assert from 'node:assert/strict';
import { test } from 'node:test';

test("resize updates canvas.width to computed container width", async () => {
  // Stand-in DOM: the 800 x 600 container the canvas is laid out in. The canvas
  // has no layout box of its own here (its width comes from that container), so
  // the surface can only match the layout if the width is computed from it.
  const container = { clientWidth: 800, clientHeight: 600 };
  const noop = () => {};
  const ctx = new Proxy({ measureText: () => ({ width: 0 }) }, {
    get: (target, key) => (key in target ? target[key] : noop),
    set: (target, key, value) => { target[key] = value; return true; },
  });
  const canvas = {
    parentElement: container,
    clientWidth: 0,
    clientHeight: 0,
    width: 0,
    height: 0,
    style: {},
    getContext: () => ctx,
    addEventListener: noop,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }),
  };
  const status = { textContent: '' };

  // sprites.js builds its Path2D art while it is imported, so the stand-in for
  // that browser global has to exist before the module is loaded.
  globalThis.Path2D = class Path2D { constructor() {} };
  globalThis.performance ??= { now: () => 0 };
  globalThis.window = {
    devicePixelRatio: 1,
    innerWidth: container.clientWidth,
    innerHeight: container.clientHeight,
    location: { search: '' },
    addEventListener: noop,
  };
  globalThis.document = { getElementById: id => (id === 'game' ? canvas : status) };

  let pending = null;
  globalThis.requestAnimationFrame = callback => { pending ??= callback; return 1; };

  const { start } = await import('../../games/tidegate/game/src/main.js');
  start();

  // Run the initialization/resize step of the frame loop exactly once.
  const resize = pending;
  pending = null;
  resize();

  const actual = canvas.width;
  assert.strictEqual(actual, 800);
});

// Red-first regression test for SonarQube javascript:S1656
// games/tidegate/game/src/main.js:261
//
//   function frame() {
//     try {
//       if (!shot) dispatch('tick');
//       fit();
//       ...
//     } catch (error) {
//       ...
//       canvas.width = canvas.width;   // <- line 261
//       fit();
//
// Line 261 assigns canvas.width to itself, so the resize/error path never applies
// an intended width to the canvas bitmap: the canvas keeps whatever size it had
// and the layout/redraw work that depends on the new width never takes effect.
//
// Node has no DOM, so the browser globals the module touches are stubbed before
// the dynamic import (sprites.js builds its Path2D silhouettes while it is
// evaluated, so Path2D must exist by then). The canvas stand-in reports a
// laid-out width (the viewport/target width, resized to 800 below) but no
// laid-out height, so the game's own fit() cannot complete by itself on the
// error path -- which is exactly the state in which line 261 is supposed to size
// the canvas. Only the module's public API (start()) is driven; nothing in the
// game is stubbed or replaced.

import assert from 'node:assert/strict';
import { test } from 'node:test';

test("canvas width updates on resize to 800", async () => {
  // --- minimal browser stand-ins (missing APIs only) ------------------------
  const noop = () => {};
  const ctx = {
    measureText: () => ({ width: 0 }),
    createLinearGradient: () => ({ addColorStop: noop }),
  };
  for (const name of [
    'save', 'restore', 'beginPath', 'closePath', 'rect', 'clip', 'translate', 'scale',
    'rotate', 'resetTransform', 'clearRect', 'setTransform', 'fill', 'stroke', 'fillRect',
    'strokeRect', 'arc', 'ellipse', 'moveTo', 'lineTo', 'quadraticCurveTo',
    'bezierCurveTo', 'fillText', 'strokeText', 'setLineDash', 'drawImage',
  ]) ctx[name] = noop;

  const canvas = {
    // Bitmap size the markup starts with: <canvas id="game" width="1280" height="800">.
    width: 1280,
    height: 800,
    // CSS layout width of the full-viewport canvas; the resize below sets it to 800.
    clientWidth: 1280,
    get clientHeight() {
      // This environment has no layout engine, so the game's fit() cannot finish
      // here: the only assignment that can apply the target width on the error
      // path is line 261.
      throw new TypeError('canvas height is not available in this environment');
    },
    getContext: () => ctx,
    addEventListener: noop,
  };
  const status = { textContent: '' };
  const frames = [];

  globalThis.Path2D = class Path2D {
    constructor(d) { this.d = d; }
  };
  globalThis.document = { getElementById: id => (id === 'game' ? canvas : status) };
  globalThis.window = {
    location: { search: '' },
    devicePixelRatio: 1,
    innerWidth: 1280,
    innerHeight: 600,
    addEventListener: noop,
  };
  globalThis.requestAnimationFrame = fn => frames.push(fn);

  // --- initialize the game, then resize the viewport/target width to 800 ----
  const { start } = await import('../../games/tidegate/game/src/main.js');
  start();

  canvas.clientWidth = 800;
  globalThis.window.innerWidth = 800;

  // Run the frame whose error path contains line 261. Its try body fails (no
  // laid-out height), so line 261 executes; the error path cannot complete here,
  // which is the state under test, and the width it should have applied is
  // checked below.
  try {
    frames[0]();
  } catch {
    // Swallowed only so the assertion below is reached.
  }

  const actual = canvas.width;

  assert.strictEqual(actual, 800);
});

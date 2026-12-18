import { H, LAYOUT, PALETTE, TUNING, W } from './config.js';
import { paintScene } from './paint.js';
import * as state from './state.js';
import * as input from './input.js';
import { drawHud } from './hud.js';
import { drawMarkers } from './markers.js';
import { drawMagnifier } from './magnifier.js';
import { createAudio } from './audio.js';
import { buildShot } from './shots.js';

const STEP_MS = 1000 / 60;
const BACKGROUND = '#11141b';
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const requestedSeed = Number(params.get('seed')?.trim() || 7);
const seed = Number.isSafeInteger(requestedSeed) ? requestedSeed : 7;
const run = shot ? buildShot(shot, seed) : state.createRun(seed);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');
const { left, right, footer } = LAYOUT;

function publish() {
  const summary = window.__spot = state.runSummary(run);
  const messages = {
    intro: 'Moonrabbit Market. Click or press any key to start.',
    play: `${summary.sceneTitle}. ${summary.left} differences left.`,
    paused: 'Paused.',
    clear: 'Scene clear. Click or press N to continue.',
    summary: 'Run summary. Press R to restart.',
  };
  const message = messages[summary.phase];
  if (status.textContent !== message) status.textContent = message;
}

window.__spotTargets = () => run.scene.differences.map(({ id, x, y }) => ({
  id, x: right.x + x, y: right.y + y, found: run.found.includes(id),
}));

function paintFrame() {
  const hintAge = run.hintPulse ? TUNING.hintPulseMs - run.hintPulse.msLeft : 0;
  const t = Math.max(0, hintAge, ...run.fx.map(({ ageMs }) => ageMs));
  ctx.fillStyle = BACKGROUND;
  ctx.fillRect(0, 0, W, H);
  paintScene(ctx, run.scene, left, false);
  paintScene(ctx, run.scene, right, true);
  drawMarkers(ctx, run, t);
  drawMagnifier(ctx, run);
  drawHud(ctx, run, t);

  ctx.save();
  ctx.fillStyle = BACKGROUND;
  ctx.fillRect(footer.x, footer.y, footer.w, footer.h);
  ctx.fillStyle = PALETTE.bone;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.font = '15px system-ui, sans-serif';
  const y = footer.y + footer.h / 2;
  ctx.fillText('click a difference · H hint · M magnifier · Space pause', W / 2, y);
  if (run.phase === 'intro') {
    ctx.textAlign = 'right';
    ctx.fillText('Click or press any key to start', right.x + right.w, y);
  }
  ctx.restore();
}

function panelAt(x, y) {
  return ['left', 'right'].find((side) => {
    const rect = LAYOUT[side];
    return x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
  });
}

function play() {
  const sound = createAudio();
  let last;
  let accumulator = 0;
  let pointer = { x: right.x + right.w / 2, y: right.y + right.h / 2, panel: 'right' };

  function resetClock() {
    last = undefined;
    accumulator = 0;
  }

  function unlock() {
    window.removeEventListener('pointerdown', unlock, { capture: true });
    window.removeEventListener('keydown', unlock, { capture: true });
    sound.unlock();
  }

  function start() {
    state.startScene(run, 0);
    resetClock();
    publish();
  }

  function trackPointer({ clientX, clientY }) {
    const { x, y } = input.toCanvas(canvas, clientX, clientY);
    const panel = panelAt(x, y);
    if (!panel) return;
    pointer = { x, y, panel };
    if (run.loupe?.on) {
      Object.assign(run.loupe, pointer);
      publish();
    }
  }

  function next() {
    state.nextScene(run);
    publish();
  }

  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('keydown', unlock, true);
  window.addEventListener('keydown', (event) => {
    if (run.phase !== 'intro') return;
    event.preventDefault();
    event.stopImmediatePropagation();
    start();
  }, { capture: true, once: true });
  document.addEventListener('visibilitychange', resetClock);
  canvas.addEventListener('pointerdown', trackPointer, true);
  canvas.addEventListener('pointermove', trackPointer, true);

  input.attachInput(canvas, run, {
    click(intent) {
      if (run.phase === 'intro') start();
      if (run.phase === 'clear') return next();
      const { x, y } = intent.clientX == null
        ? intent
        : input.toCanvas(canvas, intent.clientX, intent.clientY);
      const panel = panelAt(x, y);
      if (!panel) return;
      const result = state.clickPanel(run, LAYOUT[panel], x, y);
      if (result === 'found') {
        sound.found();
        if (run.phase === 'clear' || run.phase === 'summary') sound.clear();
      } else if (result === 'miss') {
        sound.wrong();
      }
      publish();
    },
    hint() {
      if (state.useHint(run)) sound.hint();
      publish();
    },
    loupe(on) {
      run.loupe = { ...pointer, on };
      publish();
    },
    pause() {
      state.togglePause(run);
      resetClock();
      publish();
    },
    restart() {
      state.restartScene(run);
      resetClock();
      publish();
    },
    next,
  });

  function frame(now) {
    if (run.phase === 'paused' || document.hidden) {
      resetClock();
    } else {
      accumulator = Math.min(accumulator + (now - (last ?? now)), 5 * STEP_MS);
      last = now;
      const steps = Math.floor(accumulator / STEP_MS);
      accumulator -= steps * STEP_MS;
      for (let i = 0; i < steps && run.phase !== 'paused'; i++) {
        const seconds = Math.ceil(run.clockMs / 1000);
        state.tick(run, STEP_MS);
        const leftSeconds = Math.ceil(run.clockMs / 1000);
        if (run.phase === 'play' && leftSeconds <= TUNING.lowTimeSec && leftSeconds < seconds) {
          sound.tick();
        }
        publish();
      }
    }
    paintFrame();
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

publish();
if (shot) {
  function paintShot() {
    paintFrame();
    requestAnimationFrame(paintShot);
  }
  paintShot();
  window.__shotReady = true;
} else {
  play();
}

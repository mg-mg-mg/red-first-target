import { LAYOUT, TUNING } from './config.js';
import { hitTest, resolveFind } from './differences.js';
import { build as moonGate } from './moon-gate.js';
import { build as riceCakeAlley } from './rice-cake-alley.js';
import { build as lanternRow } from './lantern-row.js';
import { build as drumStage } from './drum-stage.js';
import { build as starPier } from './star-pier.js';

const builders = [moonGate, riceCakeAlley, lanternRow, drumStage, starPier];

export function createRun(seed) {
  const scenes = builders.map((build, index) => ({ ...build(seed), index: index + 1 }));
  const run = { seed, scenes, totalScore: 0 };
  startScene(run, 0);
  run.phase = 'intro';
  return run;
}

export function startScene(run, index) {
  const scene = run.scenes[index];
  Object.assign(run, {
    sceneIndex: index, scene, phase: 'play', paused: false,
    clockMs: scene.clockSeconds * 1000,
    score: 0, lastGain: 0, combo: 0, comboTimerMs: 0, multiplier: 1,
    hintsLeft: TUNING.hintsPerScene, hintPulse: null,
    found: [], wrongClicks: 0, stars: 0, fx: [], toasts: [],
    loupe: { on: false, x: 0, y: 0, panel: 'right' },
  });
}

export function tick(run, dtMs) {
  if (run.phase === 'paused') return;

  run.comboTimerMs = Math.max(0, run.comboTimerMs - dtMs);
  if (run.comboTimerMs === 0) {
    run.combo = 0;
    run.multiplier = 1;
  }

  for (const fx of run.fx) fx.ageMs += dtMs;
  run.fx = run.fx.filter(({ ageMs, lifeMs }) => ageMs < lifeMs);
  if (run.hintPulse) {
    run.hintPulse.msLeft -= dtMs;
    if (run.hintPulse.msLeft <= 0) run.hintPulse = null;
  }
  for (const toast of run.toasts) toast.msLeft -= dtMs;
  run.toasts = run.toasts.filter(({ msLeft }) => msLeft > 0);

  if (run.phase !== 'play') return;
  run.clockMs = Math.max(0, run.clockMs - dtMs);
  if (run.found.length === run.scene.differences.length) {
    run.stars = Math.max(1, 3 - run.wrongClicks);
    run.totalScore += run.score + Math.round(run.clockMs / 1000) * 2;
    run.phase = 'clear';
  } else if (run.clockMs === 0) {
    run.phase = 'summary';
  }
}

export function clickPanel(run, rect, x, y) {
  if (run.phase === 'intro') run.phase = 'play';
  if (run.phase !== 'play' || !rect) return 'ignored';
  if (!(x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h)) return 'ignored';

  const diff = hitTest(run.scene, run, x, y, rect);
  if (diff) {
    resolveFind(run, diff);
    run.fx.push(
      { type: 'burst', x: rect.x + diff.x, y: rect.y + diff.y, ageMs: 0, lifeMs: 1200 },
      { type: 'float', x, y, ageMs: 0, lifeMs: 1000, text: `+${run.lastGain}` },
    );
    if (run.hintPulse?.diffId === diff.id) run.hintPulse = null;
    tick(run, 0);
    return 'found';
  }
  if (hitTest(run.scene, { found: [] }, x, y, rect)) return 'ignored';

  run.wrongClicks += 1;
  run.clockMs -= TUNING.wrongPenaltySec * 1000;
  run.comboTimerMs = 0;
  run.fx.push(
    { type: 'flash', x, y, ageMs: 0, lifeMs: 320 },
    { type: 'shake', x, y, ageMs: 0, lifeMs: 200 },
  );
  tick(run, 0);
  return 'miss';
}

export function useHint(run) {
  if (run.phase !== 'play' || run.hintsLeft === 0) return false;

  const { w, h } = LAYOUT.left;
  let nearest;
  let bestDistance = Infinity;
  for (const diff of run.scene.differences) {
    if (run.found.includes(diff.id)) continue;
    const distance = Math.hypot(diff.x - w / 2, diff.y - h / 2);
    if (distance < bestDistance) {
      nearest = diff;
      bestDistance = distance;
    }
  }
  if (!nearest) return false;

  run.hintsLeft -= 1;
  run.clockMs -= TUNING.hintCostSec * 1000;
  run.hintPulse = { diffId: nearest.id, msLeft: TUNING.hintPulseMs };
  tick(run, 0);
  return true;
}

export function togglePause(run) {
  if (run.phase !== 'play' && run.phase !== 'paused') return;
  run.paused = run.phase === 'play';
  run.phase = run.paused ? 'paused' : 'play';
}

export function restartScene(run) {
  const { sceneIndex, seed, score } = run;
  run.scenes[sceneIndex] = { ...builders[sceneIndex](seed), index: sceneIndex + 1 };
  startScene(run, sceneIndex);
  run.score = score;
}

export function nextScene(run) {
  if (run.phase !== 'clear') return;
  const index = run.sceneIndex + 1;
  if (index === run.scenes.length) run.phase = 'summary';
  else startScene(run, index);
}

export function runSummary(run) {
  const total = run.scene.differences.length;
  return {
    phase: run.phase, sceneIndex: run.sceneIndex, sceneTitle: run.scene.title,
    found: [...run.found], total, left: total - run.found.length,
    clockMs: run.clockMs, score: run.score, combo: run.combo, multiplier: run.multiplier,
    hintsLeft: run.hintsLeft, stars: run.stars, wrongClicks: run.wrongClicks,
    totalScore: run.totalScore, lastGain: run.lastGain, hintDiffId: run.hintPulse?.diffId ?? null,
  };
}

export function pushToast(run, text, ms) {
  run.toasts.push({ text, msLeft: ms });
}

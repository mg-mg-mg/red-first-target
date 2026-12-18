import { LAYOUT } from './config.js';
import * as state from './state.js';

export function buildShot(name, seed) {
  const run = state.createRun(seed);
  const sceneIndex = ['hint', 'clear', 'cover', 'loupe'].indexOf(name);
  if (sceneIndex < 0) return run;

  state.startScene(run, sceneIndex);
  const { differences } = run.scene;
  const right = LAYOUT.right;

  switch (name) {
    case 'cover': {
      const newest = differences[4];
      run.found = [differences[0].id, differences[2].id, newest.id];
      run.clockMs = 138000;
      run.combo = 3;
      run.multiplier = 2;
      run.score = 1240;
      run.fx.push({ type: 'burst', x: right.x + newest.x, y: right.y + newest.y, ageMs: 540, lifeMs: 1200 });
      run.fx.push({ type: 'float', x: right.x + newest.x, y: right.y + newest.y, ageMs: 420, lifeMs: 1000, text: '+314' });
      break;
    }
    case 'hint':
      run.found = [differences[1].id];
      run.clockMs = 19000;
      run.hintsLeft = 2;
      run.score = 860;
      run.lastGain = 210;
      run.hintPulse = { diffId: differences[0].id, msLeft: 1000 };
      break;
    case 'loupe': {
      const target = differences.find(({ kind }) => kind === 'recolored') ?? differences.at(-1);
      const x = right.x + target.x;
      const y = right.y + target.y;
      run.found = differences.slice(0, 5).map(({ id }) => id);
      run.clockMs = 107000;
      run.multiplier = 2;
      run.hintsLeft = 1;
      run.score = 1580;
      run.lastGain = 205;
      run.loupe = { on: true, x: Math.max(x, right.x + 130), y, panel: 'right' };
      run.fx.push({ type: 'flash', x, y, ageMs: 80, lifeMs: 320 });
      break;
    }
    case 'clear':
      run.found = differences.map(({ id }) => id);
      run.clockMs = 34000;
      run.phase = 'clear';
      run.stars = 3;
      run.score = 1860;
      run.totalScore = 4200;
      run.lastGain = 210;
      break;
  }

  return run;
}

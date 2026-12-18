import { ratchetSound, tensionTone } from './audio.js';
import { driftFloat } from './cast.js';
import { CAST_GEOMETRY, PALETTE, RODS, TIMING as T } from './config.js';
import { SPECIES } from './fish.js';
import { range } from './random.js';
import { spawnRipple } from './water.js';

export function hookFish(s) {
  const { float, fish, kg } = s.cast;
  return {
    id: fish, kg,
    position: { x: float.x, y: float.y + CAST_GEOMETRY.fishDepth },
    reelProgress: 0, tension: T.hookTension, stamina: SPECIES[fish].stamina,
    mode: 'calm', left: range(s, T.runGapMin, T.runGapMax),
    given: false, direction: -1, offset: 0, runSpan: 0, soundLeft: 0,
    snapTime: 0, spitTime: 0,
  };
}

export function applyLineTension(f, held, dt) {
  const running = f.mode === 'run';
  const rate = held
    ? (running ? T.runTensionHold : T.tensionHold)
    : -(running ? T.runTensionRelease : T.tensionRelease);
  const ceiling = f.mode === 'calm' ? Math.max(f.tension, T.calmTension) : 1;
  f.tension = Math.max(0, Math.min(ceiling, f.tension + rate * dt));
  f.snapTime = f.tension >= T.snapTension ? f.snapTime + dt : 0;
  f.spitTime = f.tension < T.spitTension ? f.spitTime + dt : 0;
}

export function fishMakesRun(s, dt) {
  const f = s.fight;
  f.left -= dt;
  if (f.left > 0) return;
  switch (f.mode) {
    case 'calm':
      f.mode = 'warning';
      f.left += T.warning;
      f.direction = range(s, -1, 1) < 0 ? -1 : 1;
      spawnRipple(s, s.cast.float, 'run');
      break;
    case 'warning':
      f.mode = 'run';
      f.runSpan = range(s, T.runMin, T.runMax) * (f.stamina === 0 ? T.tiredRunMultiplier : 1);
      f.left += f.runSpan;
      f.given = false;
      break;
    case 'run':
      f.mode = 'calm';
      f.left += range(s, T.runGapMin, T.runGapMax) * (f.stamina === 0 ? T.tiredGapMultiplier : 1);
      break;
  }
}

export function updateFight(s, held, dt) {
  const f = s.fight;
  fishMakesRun(s, dt);
  applyLineTension(f, held, dt);
  if (f.snapTime >= T.snap) return 'snap';
  if (f.spitTime >= T.spit) return 'spit';

  if (held) {
    const gain = T.reel * RODS[s.rod].power * dt * (inGreen(f) ? T.greenMultiplier : 1);
    const progress = Math.min(gain, 1 - f.reelProgress);
    f.reelProgress += progress;
    f.stamina -= progress * T.staminaProgress;
  } else if (f.mode === 'run') {
    if (!f.given) f.reelProgress = Math.max(0, f.reelProgress - T.giveLine);
    f.given = true;
    f.stamina -= T.staminaRelease * dt;
  }
  f.stamina = Math.max(0, f.stamina);

  if (f.mode === 'run') {
    const pull = SPECIES[f.id].pull * (0.5 + f.stamina * 0.5);
    f.offset += f.direction * T.runDisplacement * pull * dt / f.runSpan;
  } else {
    f.offset *= Math.exp(-2.5 * dt);
  }
  const target = s.cast.target;
  const x = target.x + (392 - target.x) * f.reelProgress * 0.88 + f.offset;
  const restingDrift = 4 * Math.sin(s.ui.time * 2.5);
  const warningSwell = f.mode === 'warning' ? 3 * Math.sin(Math.PI * f.left / T.warning) : 0;
  driftFloat(s, target.x + (x - target.x) * 0.68 + f.direction * warningSwell, target.y - warningSwell);
  f.position = {
    x: x + restingDrift,
    y: s.cast.float.y + 13 + (CAST_GEOMETRY.fishDepth - 13) * (1 - f.reelProgress)
      + Math.sin(s.ui.time * 3.7) * 4 + Math.abs(f.offset) * 0.19,
  };

  f.soundLeft -= dt;
  if (f.soundLeft <= 0) {
    f.soundLeft = 1 / T.ratchetHz;
    if (held) ratchetSound(s);
    tensionTone(f.tension + (f.mode === 'warning' ? T.toneWarning / (T.toneMax - T.toneMin) : 0));
  }
  return f.reelProgress >= 1 ? 'landed' : 'playing';
}

export function drawFight(ctx, s) {
  const f = s.fight;
  const x = s.cast.float.x + 34;
  const y = s.cast.float.y - 79;
  const height = 76;
  const track = 11;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#142D39E8';
  ctx.strokeStyle = '#F6DCAD82';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(-10, -10, 35, height + 20, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#B86D4D';
  ctx.fillRect(0, 0, track, height);
  ctx.fillStyle = PALETTE.greenBand;
  ctx.fillRect(0, height * (1 - T.greenMax), track, height * (T.greenMax - T.greenMin));
  ctx.fillStyle = '#768D89';
  ctx.fillRect(0, height * (1 - T.greenMin), track, height * T.greenMin);
  ctx.fillStyle = PALETTE.redDanger;
  ctx.fillRect(0, 0, track, height * (1 - T.snapTension) + 3);
  const needle = height * (1 - f.tension);
  ctx.fillStyle = PALETTE.paper;
  ctx.beginPath();
  ctx.moveTo(1, needle);
  ctx.lineTo(19, needle - 5);
  ctx.lineTo(19, needle + 5);
  ctx.closePath();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fill();
  ctx.restore();

  const width = 58;
  const staminaX = f.position.x - f.direction * 43 - width / 2;
  const staminaY = f.position.y + 38;
  ctx.save();
  ctx.fillStyle = '#0D2A3899';
  ctx.fillRect(staminaX - 2, staminaY - 2, width + 4, 8);
  ctx.fillStyle = '#D6EBDC4D';
  ctx.fillRect(staminaX, staminaY, width, 4);
  ctx.fillStyle = '#A3DCAB';
  ctx.fillRect(staminaX, staminaY, width * f.stamina, 4);
  ctx.restore();
}

function inGreen(f) {
  return f.tension >= T.greenMin && f.tension <= T.greenMax;
}

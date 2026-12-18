import { beginAim, chargeCast, flyCast, releaseCast } from './cast.js';
import { TIMING } from './config.js';
import { fishMakesRun, hookFish, updateFight } from './fight.js';
import { creditCoins, landFish, weighCatch } from './landing.js';

const SHOT_DAY = 3;
const EARLIER_CATCHES = [
  ['smelt', 0.18, 370, 'shallows'],
  ['bream', 1.20, 455, 'shallows'],
  ['perch', 0.70, 545, 'reeds'],
  ['carp', 3.10, 760, 'reeds'],
  ['pike', 2.40, 855, 'reeds'],
  ['eel', 0.90, 990, 'deep'],
];
const SEVENTH_CATCH = { id: 'perch', kg: 0.94, minute: 1215, mark: 'reeds', cm: 41 };

export function applyShot(s, name) {
  if (!Object.hasOwn(SHOTS, name)) return false;
  s.shot = { group: name };
  SHOTS[name](s);
  return true;
}

export function setupFight(s) {
  recordEarlierCatches(s);
  s.minute = 1180;
  s.mark = 'deep';
  s.rod = 'fibre';
  s.ownedRods.push(s.rod);
  startCast(s, { x: 1030, y: 465 }, 1);
  s.cast.float = { ...s.cast.target };
  s.cast.fish = 'carp';
  s.cast.kg = 4.6;
  s.phase = 'fight';
  const f = s.fight = hookFish(s);
  s.ui.time = 2;
  f.reelProgress = 0.34;
  updateFight(s, false, 0);
  f.left = 0;
  fishMakesRun(s, 0);
  fishMakesRun(s, TIMING.warning);
  f.tension = TIMING.greenMax;
  updateFight(s, false, TIMING.rippleRun / 2);
  s.ui.ripples.at(-1).age = TIMING.rippleRun / 2;
}

export function setupCast(s) {
  s.day = SHOT_DAY;
  s.minute = 340;
  s.mark = 'reeds';
  startCast(s, { x: 760, y: 443 }, 0.7);
  flyCast(s, TIMING.flight * 0.56);
  s.phase = 'cast';
  s.ui.time = 2;
}

export function setupCatch(s) {
  recordEarlierCatches(s);
  const { id, kg, minute, mark, cm } = SEVENTH_CATCH;
  s.mark = mark;
  s.minute = minute;
  startCast(s, { x: 762, y: 488 }, 0.86);
  s.cast.float = { ...s.cast.target };
  s.cast.fish = id;
  s.cast.kg = kg;
  s.fight = hookFish(s);
  landFish(s).cm = cm;
  s.phase = 'landing';
  s.ui.phaseAge = TIMING.landing * 0.86;
  s.ui.time = 2;
  s.ui.ripples.pop();
}

export function setupLedger(s) {
  recordEarlierCatches(s);
  const { minute, mark, cm } = SEVENTH_CATCH;
  s.minute = minute;
  s.mark = mark;
  creditCoins(s, { ...weighCatch(s, SEVENTH_CATCH), cm });
  s.minute = TIMING.dayEnd;
  s.mark = 'shallows';
  s.phase = 'dayclose';
  s.ui.time = 2;
}

function recordEarlierCatches(s) {
  s.day = SHOT_DAY;
  for (const [id, kg, minute, mark] of EARLIER_CATCHES) {
    s.minute = minute;
    s.mark = mark;
    creditCoins(s, weighCatch(s, { id, kg }));
  }
}

function startCast(s, aim, power) {
  s.cast = beginAim(s, aim);
  chargeCast(s, aim, power * TIMING.charge);
  releaseCast(s);
}

const SHOTS = { cast: setupCast, fight: setupFight, catch: setupCatch, ledger: setupLedger };

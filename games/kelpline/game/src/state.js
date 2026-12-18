import { CAST_GEOMETRY, MARKS, NEXT_DAY_BUTTON, STAGE, STARTING_WORMS, TIMING } from './config.js';
import { advanceClock } from './dayclock.js';
import { range } from './random.js';
import { updateRipples } from './water.js';
import { playCue } from './audio.js';
import { beginAim, chargeCast, releaseCast, flyCast, telegraphBite, strikeWindow } from './cast.js';
import { hookFish, updateFight } from './fight.js';
import { landFish } from './landing.js';
import { canReach, equipGear, isStranded } from './gear.js';
import { emptyDay, recordMiss } from './ledger.js';
import { announce, handlePanel, showTideNotice } from './ui.js';

/**
 * @typedef {'title'|'jetty'|'aim'|'cast'|'wait'|'strike'|'fight'|'landing'|'dayclose'} Phase
 * @typedef {'shallows'|'reeds'|'deep'} MarkId
 * @typedef {'cane'|'fibre'|'carbon'} RodId
 * @typedef {'worm'|'sweetcorn'|'minnow'|'jig'} BaitId
 * @typedef {'smelt'|'perch'|'bream'|'carp'|'pike'|'herring'|'eel'|'mullet'|'tench'} FishId
 * @typedef {'dawn'|'day'|'dusk'|'night'} Light
 * @typedef {'fight'|'cast'|'catch'|'ledger'} Shot
 * @typedef {{x:number,y:number}} Point
 * @typedef {{x:number,y:number,age:number,kind:'tick'|'plop'|'take'|'run'|'breach'}} Ripple
 * @typedef {{id:FishId,name:string,kgMin:number,kgMax:number,pricePerKg:number,
 *   activity:Record<Light,number>,baits:Record<BaitId,number>,stamina:number,pull:number,
 *   colour:string,shape:string,cmMax:number}} Species
 * @typedef {{id:FishId,kg:number,cm:number,coins:number,day:number,minute:number,
 *   mark:MarkId,isNew:boolean,record:boolean}} Catch
 * @typedef {{id:MarkId,name:string,minM:number,maxM:number,bias:Record<FishId,number>}} Mark
 * @typedef {{id:RodId,name:string,cost:number,reach:number,power:number}} Rod
 * @typedef {{id:BaitId,name:string,cost:number,pack:number}} Bait
 * @typedef {{casts:number,missed:number,catches:Catch[],kg:number,coins:number,best:Catch|null}} DayTotals
 * @typedef {{firstDay:number,bestKg:number,count:number}} LogEntry
 * @typedef {{age:number,power:number,aim:Point,tip:Point,target:Point,float:Point,
 *   rangeM:number,biteAt:number,nibbles:number,nibbleAge:number,fish:FishId|null,kg:number}} CastState
 * @typedef {{id:FishId,kg:number,position:Point,reelProgress:number,tension:number,
 *   stamina:number,mode:'calm'|'warning'|'run',left:number,given:boolean,
 *   direction:number,offset:number,runSpan:number,soundLeft:number,snapTime:number,spitTime:number}} FightState
 * @typedef {{panel:'shop'|'ledger'|null,focus:number,message:string,messageLeft:number,
 *   phaseAge:number,time:number,tideNoticeUntil:number,ripples:Ripple[]}} UiState
 * @typedef {{pointer:Point|null,held:boolean,pressed:boolean,released:boolean,
 *   keys:string[],cancelled:boolean}} Intent
 * @typedef {{scale:number,left:number,top:number,dpr:number}} View
 * @typedef {{light:Light,top:string,horizon:string,body:'sun'|'moon',position:Point,
 *   daylight:number}} Sky
 * @typedef {'tick'|'plop'|'take'|'ratchet'|'break'|'breach'|'ui'} Cue
 * @typedef {CanvasRenderingContext2D} Ctx
 */

/** @typedef {{
 * phase:Phase, day:number, minute:number, mark:MarkId, rod:RodId, bait:BaitId,
 * coins:number, baitCounts:Record<BaitId,number>, ownedRods:RodId[], today:DayTotals,
 * speciesLog:Partial<Record<FishId,LogEntry>>, cast:CastState|null, fight:FightState|null,
 * ui:UiState, shot:{group:Shot}|null, seed:number, wind:number, audio:AudioContext|null,
 * lastLanding:Catch|null
 * }} State
 */

/** @param {number} seed @returns {State} */
export function createState(seed) {
  /** @type {State} */
  const s = {
    phase: 'title', day: 1, minute: TIMING.dayStart,
    mark: 'shallows', rod: 'cane', bait: 'worm', coins: 0,
    baitCounts: { worm: STARTING_WORMS, sweetcorn: 0, minnow: 0, jig: 0 },
    ownedRods: ['cane'], today: emptyDay(), speciesLog: {},
    cast: null, fight: null, ui: freshUi(),
    shot: null, seed: seed >>> 0, wind: 0, audio: null, lastLanding: null,
  };
  s.wind = range(s, -TIMING.wind, TIMING.wind);
  return s;
}

/** @param {State} s @param {Intent} input @param {number} dt */
export function stepGame(s, input, dt) {
  const phase = s.phase;
  const locked = s.ui.messageLeft > 0;
  const enter = input.keys.includes('Enter');
  const strike = input.pressed || enter;
  const click = input.pressed && !input.keys.includes('Space') && input.pointer !== null;
  s.ui.time += dt;
  s.ui.phaseAge += dt;
  updateRipples(s, dt);

  if (locked) {
    s.ui.messageLeft = Math.max(0, s.ui.messageLeft - dt);
    if (s.ui.messageLeft === 0) finishAttempt(s);
    return;
  }
  if (phase === 'title') {
    if (enter || click) {
      setPhase(s, 'jetty');
      restockWorms(s);
      playCue(s, 'ui');
    }
    return;
  }
  if (phase === 'dayclose') {
    if (enter || (click && nextDayHit(input.pointer))) nextDay(s);
    return;
  }
  if ((phase === 'jetty' || s.ui.panel) && (handlePanel(s, input) || s.ui.panel)) return;

  switch (phase) {
    case 'jetty': {
      if (!input.cancelled && (enter || (click && nextDayHit(input.pointer))) && isStranded(s)) {
        s.minute = TIMING.dayEnd;
        closeDay(s);
        announce(`You waited for the tide. Day ${s.day} is over. Press Enter for the next day.`);
        break;
      }
      const markIndex = input.keys.findIndex((key) => key in MARK_KEYS);
      if (markIndex !== -1) {
        const mark = MARK_KEYS[input.keys[markIndex]];
        if (canReach(s.rod, mark)) {
          s.mark = mark;
          playCue(s, 'ui');
        }
      } else if (input.pressed && !input.cancelled) {
        s.cast = beginAim(s, input.pointer ?? CAST_GEOMETRY.keyboardAim);
        setPhase(s, 'aim');
      }
      break;
    }
    case 'aim': {
      if (input.cancelled || input.keys.includes('Escape')) {
        finishAttempt(s);
      } else if (s.cast) {
        const aim = aimedPoint(input, s.cast.aim);
        if (input.held || input.released || input.keys.some((key) => key.startsWith('Arrow'))) {
          chargeCast(s, aim, input.held ? dt : 0);
        }
        if (input.released) {
          if (releaseCast(s)) {
            advanceClock(s, TIMING.castCost);
            setPhase(s, 'cast');
          } else {
            finishAttempt(s);
          }
        }
      }
      break;
    }
    case 'cast':
      if (flyCast(s, dt)) setPhase(s, 'wait');
      break;
    case 'wait':
      if (telegraphBite(s, dt)) {
        setPhase(s, 'strike');
        if (strike) startFight(s);
      }
      else if (strike) failAttempt(s, 'Too soon', TIMING.early, true);
      break;
    case 'strike': {
      const outcome = strikeWindow(s, strike);
      if (outcome === 'hooked') {
        startFight(s);
      } else if (outcome === 'missed') {
        failAttempt(s, 'It took the bait', TIMING.missed);
      }
      break;
    }
    case 'fight': {
      const outcome = updateFight(s, input.held, dt);
      if (outcome === 'landed') {
        advanceClock(s, TIMING.landingCost);
        setPhase(s, 'landing');
        landFish(s);
      } else if (outcome === 'snap' || outcome === 'spit') {
        playCue(s, 'break');
        failAttempt(s, outcome === 'snap' ? 'The line parted' : 'It shook the hook', TIMING.escape);
      }
      break;
    }
    case 'landing':
      if (click || enter || s.ui.phaseAge >= TIMING.landing) finishAttempt(s);
      break;
  }
}

/** @param {State} s @param {Phase} next */
export function setPhase(s, next) {
  s.phase = next;
  s.ui.phaseAge = 0;
}

/** @param {State} s */
export function finishAttempt(s) {
  s.cast = null;
  s.fight = null;
  s.ui.message = '';
  s.ui.messageLeft = 0;
  if (s.minute >= TIMING.dayEnd) closeDay(s);
  else {
    setPhase(s, 'jetty');
    if (isStranded(s)) announce('Out of bait. Press Enter to wait for the tide.');
  }
}

/** @param {State} s */
export function closeDay(s) {
  s.ui.panel = null;
  s.ui.focus = 0;
  setPhase(s, 'dayclose');
}

/** @param {State} s */
export function nextDay(s) {
  s.day += 1;
  s.minute = TIMING.dayStart;
  s.today = emptyDay();
  s.lastLanding = null;
  s.cast = null;
  s.fight = null;
  s.wind = range(s, -TIMING.wind, TIMING.wind);
  s.ui = freshUi();
  setPhase(s, 'jetty');
  restockWorms(s);
}

function freshUi() {
  return { panel: null, focus: 0, message: '', messageLeft: 0, phaseAge: 0, time: 0, tideNoticeUntil: 0, ripples: [] };
}

function restockWorms(s) {
  if (!isStranded(s)) return;
  s.baitCounts.worm = Math.max(s.baitCounts.worm, 3);
  equipGear(s, 'worm');
  showTideNotice(s);
}

function failAttempt(s, message, duration, keepFloat = false) {
  recordMiss(s);
  if (!keepFloat) s.cast = null;
  s.fight = null;
  s.ui.message = message;
  s.ui.messageLeft = duration;
  setPhase(s, 'jetty');
}

function aimedPoint(input, previous) {
  let { x, y } = input.pointer ?? previous;
  const step = CAST_GEOMETRY.aimStep;
  if (input.keys.includes('ArrowLeft')) x -= step;
  if (input.keys.includes('ArrowRight')) x += step;
  if (input.keys.includes('ArrowUp')) y -= step;
  if (input.keys.includes('ArrowDown')) y += step;
  return { x: Math.max(0, Math.min(STAGE.width, x)), y: Math.max(0, Math.min(STAGE.height, y)) };
}

function nextDayHit(point) {
  const { x, y, width, height } = NEXT_DAY_BUTTON;
  return point.x >= x && point.x < x + width && point.y >= y && point.y < y + height;
}

const [shallows, reeds, deep] = Object.keys(MARKS);
const MARK_KEYS = { Digit1: shallows, Digit2: reeds, Digit3: deep };

/** @param {State} s */
function startFight(s) {
  s.fight = hookFish(s);
  advanceClock(s, TIMING.fightCost);
  setPhase(s, 'fight');
}

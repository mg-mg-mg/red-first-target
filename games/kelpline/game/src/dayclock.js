import { BODY_ARC, PALETTE, SKY_STOPS, STAGE, TIMING } from './config.js';

export function advanceClock(s, minutes) {
  s.minute = Math.min(TIMING.dayEnd, s.minute + minutes);
  return s.minute;
}

export function lightAt(minute) {
  if (minute < TIMING.morning) return 'dawn';
  if (minute < TIMING.dusk) return 'day';
  if (minute < TIMING.night) return 'dusk';
  return 'night';
}

export function skyAt(minute) {
  const light = lightAt(minute);
  const upper = SKY_STOPS.findIndex((stop) => minute <= stop.minute);
  const index = upper === -1 ? SKY_STOPS.length - 1 : Math.max(1, upper);
  const before = SKY_STOPS[index - 1];
  const after = SKY_STOPS[index];
  const t = Math.min(1, Math.max(0, (minute - before.minute) / (after.minute - before.minute)));

  return {
    light,
    top: mixRgb(PALETTE[before.palette + 'Top'], PALETTE[after.palette + 'Top'], t),
    horizon: mixRgb(PALETTE[before.palette + 'Horizon'], PALETTE[after.palette + 'Horizon'], t),
    body: light === 'night' ? 'moon' : 'sun',
    position: bodyPosition(minute),
    daylight: before.daylight + (after.daylight - before.daylight) * t,
  };
}

export function bodyPosition(minute) {
  const t = minute < TIMING.night
    ? (minute - TIMING.dayStart) / TIMING.sunSpan
    : (minute - TIMING.night) / TIMING.moonSpan;
  return {
    x: BODY_ARC.startX + BODY_ARC.spanX * t,
    y: STAGE.waterY - BODY_ARC.rise * Math.sin(Math.PI * t),
  };
}

export function formatTime(minute) {
  const hours = String(Math.floor(minute / 60)).padStart(2, '0');
  const minutes = String(Math.floor(minute % 60)).padStart(2, '0');
  return hours + ':' + minutes;
}

function mixRgb(from, to, t) {
  if (t === 0) return from;
  if (t === 1) return to;
  let hex = '#';
  for (const index of [1, 3, 5]) {
    const a = Number.parseInt(from.slice(index, index + 2), 16);
    const b = Number.parseInt(to.slice(index, index + 2), 16);
    hex += Math.round(a + (b - a) * t).toString(16).padStart(2, '0');
  }
  return hex;
}

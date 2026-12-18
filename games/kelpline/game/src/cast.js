import { playCue } from './audio.js';
import { CAST_GEOMETRY as G, MARKS, PALETTE, RODS, TIMING } from './config.js';
import { lightAt } from './dayclock.js';
import { biteWeights, chooseFish, rollWeight } from './fish.js';
import { consumeBait } from './gear.js';
import { mulberry32 } from './random.js';
import { rodTip } from './scene.js';
import { spawnRipple } from './water.js';

export function beginAim(s, p) {
  const tip = rodTip(s.mark, p);
  const cast = {
    age: 0, power: 0, aim: { ...p }, tip, target: { ...tip }, float: { ...tip },
    rangeM: 0, biteAt: 0, nibbles: 0, nibbleAge: Infinity, fish: null, kg: 0,
  };
  setTarget(s, cast);
  return cast;
}

export function chargeCast(s, p, dt) {
  const c = s.cast;
  c.age += dt;
  const cycle = c.age % TIMING.chargePeriod;
  c.power = 1 - Math.abs(1 - cycle / TIMING.charge);
  c.aim = { ...p };
  c.tip = rodTip(s.mark, p);
  setTarget(s, c);
}

export function releaseCast(s) {
  const c = s.cast;
  if (!c || RODS[s.rod].reach < MARKS[s.mark].minM || !consumeBait(s)) return false;
  setTarget(s, c, s.wind);
  c.age = 0;
  c.float = { ...c.tip };
  s.today.casts++;
  return true;
}

export function flyCast(s, dt) {
  const c = s.cast;
  c.age += dt;
  c.float = flightPoint(c, Math.min(1, c.age / TIMING.flight));
  if (c.age < TIMING.flight) return false;

  const weights = biteWeights(s.mark, s.bait, lightAt(s.minute));
  const bias = Object.values(MARKS[s.mark].bias).reduce((sum, weight) => sum + weight, 0);
  const q = weights.reduce((sum, weight) => sum + weight, 0) / bias;
  const fish = chooseFish(s);
  c.fish = fish.id;
  c.kg = rollWeight(s, fish);
  c.biteAt = TIMING.biteDelayMin
    + (TIMING.biteDelayMax - TIMING.biteDelayMin) * mulberry32(s) ** q;
  c.age = 0;
  spawnRipple(s, c.float, 'plop');
  playCue(s, 'plop');
  return true;
}

export function telegraphBite(s, dt) {
  const c = s.cast;
  c.age += dt;
  c.nibbleAge += dt;
  driftFloat(s);
  const offset = [TIMING.firstNibble, TIMING.secondNibble][c.nibbles];
  if (c.age >= c.biteAt - offset) {
    c.nibbles++;
    c.nibbleAge = 0;
    spawnRipple(s, c.float, 'tick');
    playCue(s, 'tick');
  }
  if (c.age < c.biteAt) return false;
  spawnRipple(s, c.float, 'take');
  playCue(s, 'take');
  return true;
}

export function strikeWindow(s, pressed) {
  if (s.ui.phaseAge >= TIMING.strike) return 'missed';
  return pressed ? 'hooked' : 'open';
}

export function driftFloat(s, x = s.cast.target.x, y = s.cast.target.y) {
  const t = s.ui.time * Math.PI * 2;
  s.cast.float = {
    x: x + TIMING.swellX * Math.sin(t / TIMING.swellXPeriod),
    y: y + TIMING.swellY * Math.sin(t / TIMING.swellYPeriod),
  };
}

export function drawFloatLine(ctx, s) {
  const c = s.cast;
  if (!c || s.phase === 'landing') return;
  const { phase, fight } = s;
  ctx.save();
  if (phase === 'aim' || phase === 'cast') {
    drawPreview(ctx, c, phase === 'aim' ? 1 : c.age / TIMING.flight);
    if (phase === 'aim') {
      ctx.restore();
      return;
    }
  }

  const { x, y } = c.float;
  const nibble = c.nibbleAge / TIMING.nibbleDuration;
  const dip = phase === 'strike' ? 17 : nibble < 1 ? TIMING.nibbleDip * Math.sin(nibble * Math.PI) : 0;
  const bobberY = y + dip;
  const taut = phase === 'strike' || fight?.tension > TIMING.greenMax;
  const amber = fight && fight.mode !== 'calm';
  ctx.strokeStyle = amber ? '#FFCD7A' : '#F5EBCD';
  ctx.lineWidth = fight ? 2.2 : 1.25;
  ctx.shadowColor = '#163744A0';
  ctx.shadowBlur = 3;
  ctx.beginPath();
  ctx.moveTo(c.tip.x, c.tip.y);
  if (taut) ctx.lineTo(x, bobberY);
  else ctx.quadraticCurveTo((c.tip.x + x) / 2, (c.tip.y + bobberY) / 2 + (fight ? 74 : 27), x, bobberY);
  if (fight) {
    const end = fight.position;
    ctx.quadraticCurveTo(x + (end.x - x) * 0.1, y + (end.y - y) * 0.8, end.x, end.y);
  }
  ctx.stroke();
  ctx.shadowBlur = 0;

  if (phase === 'strike') {
    const ratio = 1 - s.ui.phaseAge / TIMING.strike;
    ctx.strokeStyle = '#FFF2B3';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.shadowColor = '#172E3C';
    ctx.shadowBlur = 4;
    ctx.beginPath();
    ctx.ellipse(x, y, 36, 17, 0, -Math.PI / 2, Math.PI * (2 * ratio - 0.5));
    ctx.stroke();
    ctx.fillStyle = PALETTE.paper;
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('STRIKE', x, y - 28);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 0.76;
  }
  drawBobber(ctx, x, bobberY, phase !== 'cast' && phase !== 'strike', phase === 'cast');
  ctx.restore();
}

function setTarget(s, c, wind = 0) {
  const mark = MARKS[s.mark];
  const reach = RODS[s.rod].reach;
  const range = G.minRange + (reach - G.minRange) * c.power + wind;
  c.rangeM = Math.max(mark.minM, Math.min(mark.maxM, reach, range));
  c.target = {
    x: G.xOffset + G.pixelsPerMetre * c.rangeM,
    y: Math.max(G.minY, Math.min(G.maxY, c.aim.y)),
  };
}

function flightPoint(c, u) {
  return {
    x: c.tip.x + (c.target.x - c.tip.x) * u,
    y: c.tip.y + (c.target.y - c.tip.y) * u - 4 * G.flightPeak * u * (1 - u),
  };
}

function drawPreview(ctx, c, travel) {
  ctx.strokeStyle = '#FFF0CA';
  ctx.lineWidth = 2.15;
  ctx.shadowColor = '#273248';
  ctx.shadowBlur = 3;
  ctx.setLineDash([1, 8]);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(c.tip.x, c.tip.y);
  for (let i = 1; i <= 40; i++) {
    const p = flightPoint(c, travel * i / 40);
    ctx.lineTo(p.x, p.y);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#FFF0CAB8';
  ctx.beginPath();
  ctx.ellipse(c.target.x, c.target.y, 21, 6, 0, 0, 2 * Math.PI);
  ctx.stroke();

  const x = 42;
  const y = 706;
  ctx.fillStyle = '#16303BEA';
  ctx.beginPath();
  ctx.roundRect(x, y, 222, 63, 8);
  ctx.fill();
  ctx.strokeStyle = '#F5DAB363';
  ctx.stroke();
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.paper;
  ctx.fillText('CAST POWER', x + 14, y + 22);
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.round(c.power * 100)}% · ${c.rangeM.toFixed(1)} m`, x + 208, y + 22);
  ctx.fillStyle = '#F0DEBB40';
  ctx.fillRect(x + 14, y + 32, 194, 7);
  ctx.fillStyle = PALETTE.amberAccent;
  ctx.fillRect(x + 14, y + 32, c.power * 194, 7);
  ctx.fillStyle = '#F4DCAC95';
  for (let i = 0; i <= 4; i++) ctx.fillRect(x + 14 + 48.5 * i, y + 44, 1, 5);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(x + 13 + c.power * 194, y + 29, 2, 14);
}

function drawBobber(ctx, x, y, reflection, flying) {
  ctx.translate(x, y);
  if (reflection) {
    ctx.fillStyle = '#FFD59A3D';
    ctx.beginPath();
    ctx.ellipse(0, 4, 7, 2.2, 0, 0, 2 * Math.PI);
    ctx.fill();
  }
  if (flying) ctx.rotate(-0.46);
  ctx.scale(flying ? 1.38 : 1, flying ? 1.38 : 1);
  ctx.strokeStyle = '#372A33';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(0, -21);
  ctx.stroke();
  ctx.strokeStyle = '#FFD78E';
  ctx.beginPath();
  ctx.moveTo(0, -21);
  ctx.lineTo(0, -17);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, -5, 4.8, 8, 0, 0, 2 * Math.PI);
  ctx.fillStyle = PALETTE.paper;
  ctx.fill();
  ctx.strokeStyle = '#512F39';
  ctx.stroke();
  ctx.fillStyle = PALETTE.redDanger;
  ctx.beginPath();
  ctx.ellipse(0, -7, 4.65, 5.8, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#FFE9B9';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-2, -8);
  ctx.lineTo(-2, -11);
  ctx.stroke();
}

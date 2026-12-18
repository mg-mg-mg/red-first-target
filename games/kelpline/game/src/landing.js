import { playCue } from './audio.js';
import { PALETTE, STAGE, TIMING } from './config.js';
import { drawFish, lengthCm, SPECIES } from './fish.js';
import { recordCatch } from './ledger.js';
import { spawnRipple } from './water.js';

export function weighCatch(s, { id, kg }) {
  const fish = SPECIES[id];
  const entry = s.speciesLog[id];
  return {
    id, kg, cm: lengthCm(fish, kg),
    coins: Math.max(TIMING.minCoins, Math.round(kg * fish.pricePerKg)),
    day: s.day, minute: s.minute, mark: s.mark,
    isNew: !entry, record: !!entry && kg > entry.bestKg,
  };
}

export function creditCoins(s, c) {
  s.coins += c.coins;
  s.today.coins += c.coins;
  recordCatch(s, c);
}

export function landFish(s) {
  const c = weighCatch(s, s.fight);
  creditCoins(s, c);
  s.lastLanding = c;
  spawnRipple(s, s.cast.float, 'breach');
  playCue(s, 'breach');
  return c;
}

export function pushBreachCamera(ctx, s) {
  const { x, y } = s.cast.float;
  const age = s.ui.phaseAge;
  const push = Math.max(0, Math.min(age / TIMING.zoomIn, (TIMING.zoomOut - age) / (TIMING.zoomOut - TIMING.zoomIn)));
  const scale = 1 + (TIMING.landingZoom - 1) * push;
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.translate(-x, -y);
}

export function drawBreach(ctx, s) {
  const t = s.ui.phaseAge / TIMING.landing;
  const { x, y } = s.cast.float;
  const direction = s.fight.direction;
  const travel = direction * 116;
  const fishX = travel * t;
  const surfaceY = 18 * t;
  const lift = 4 * 84 * t * (1 - t);
  const scale = 0.56 + s.lastLanding.cm / 155;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = PALETTE.ink;
  ctx.globalAlpha = 0.48 - lift / 360;
  ctx.beginPath();
  ctx.ellipse(fishX, surfaceY, 39 * scale, 7 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  const splash = Math.max(0, (t - 0.8) / 0.2);
  ctx.strokeStyle = PALETTE.foam;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.75 * Math.sin(Math.PI * splash);
  ctx.beginPath();
  ctx.ellipse(travel, 18, 8 + 34 * splash, 2 + 7 * splash, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = PALETTE.foam;
  ctx.globalAlpha = Math.min(0.76, lift / 60);
  ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    const dx = fishX - direction * (i * 2 + 2) + Math.sin(i * 2.4) * (7 + i * 2);
    const dy = surfaceY - lift * (0.08 + (i * 7 % 13) / 15);
    const radius = 1 + (i % 4) * 0.55;
    ctx.moveTo(dx + radius, dy);
    ctx.ellipse(dx, dy, radius, radius * 1.7, direction * 0.28, 0, Math.PI * 2);
  }
  ctx.fill();

  ctx.globalAlpha = 1;
  drawFish(ctx, s.lastLanding.id, {
    x: fishX, y: surfaceY - lift,
    scale: scale * (0.9 + 0.1 * Math.cos(t * Math.PI * 4)),
    angle: direction * (1.25 * (2 * t - 1) + 0.28 * Math.sin(t * Math.PI * 4)),
    flip: direction < 0,
  }, Math.min(1, t * 20, (1 - t) * 20));
  ctx.restore();
}

export function drawCatchCard(ctx, s) {
  const c = s.lastLanding;
  if (!c) return;
  const width = 352;
  const height = 328;
  ctx.save();
  ctx.translate(STAGE.width - width - 38, STAGE.waterY + 68);
  ctx.globalAlpha = Math.max(0, Math.min(1, (TIMING.landing - s.ui.phaseAge) / TIMING.landingFade));
  ctx.shadowColor = '#10263588';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(0, 0, width, height);
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = PALETTE.paperEdge;
  ctx.strokeRect(8, 8, width - 16, height - 16);

  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('NEW CATCH', 23, 38);
  if (c.isNew || c.record) {
    ctx.fillStyle = c.isNew ? PALETTE.greenBand : PALETTE.amberAccent;
    ctx.fillRect(width - 130, 20, 110, 26);
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'center';
    ctx.fillText(c.isNew ? 'NEW SPECIES' : 'NEW RECORD', width - 75, 38);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 33px Georgia, serif';
  ctx.fillText(SPECIES[c.id].name, 23, 79, width - 46);
  drawFish(ctx, c.id, { x: width / 2 + 10, y: 166, scale: 2 });
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.fillText(`${c.kg.toFixed(2)} kg · ${c.cm} cm`, 23, 247);
  ctx.textAlign = 'right';
  ctx.fillText(`+${c.coins} coins`, width - 23, 247);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.paperEdge;
  ctx.fillRect(23, 266, width - 46, 1);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(`Today: ${s.today.catches.length} fish · ${s.today.kg.toFixed(1)} kg`, 23, 293);
  ctx.restore();
}

import { clamp, LAYOUT, PALETTE, TUNING } from './config.js';

const MARKER = '#FF3D7F';
const BURST_MS = 1200;
const FLASH_MS = 320;
const PANELS = [LAYOUT.left, LAYOUT.right];
const { markerR, markerStroke } = TUNING;

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
}

export function drawBurst(ctx, x, y, t, color) {
  const progress = clamp(t, 0, 1);
  ctx.save();
  ctx.globalAlpha *= 1 - progress;
  ctx.fillStyle = color;
  for (let i = 0; i < 12; i++) {
    const angle = i * Math.PI / 6;
    const distance = markerR + progress * (20 + 7 * (i % 3));
    circle(ctx, x + Math.cos(angle) * distance, y + Math.sin(angle) * distance, 3 - 2 * progress);
    ctx.fill();
  }
  ctx.restore();
}

function drawRing(ctx, x, y, number) {
  circle(ctx, x, y, markerR);
  ctx.strokeStyle = MARKER;
  ctx.lineWidth = markerStroke;
  ctx.stroke();
  circle(ctx, x, y, markerR - markerStroke / 2 - 1);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.stroke();

  const diagonal = markerR * Math.SQRT1_2;
  circle(ctx, x + diagonal, y - diagonal, 11);
  ctx.fillStyle = PALETTE.bone;
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(number, x + diagonal, y - diagonal);
}

function drawHintHalo(ctx, x, y, t) {
  const phase = (t % 1200) / 1200;
  const wave = Math.sin(phase * 2 * Math.PI);
  const alpha = .34 + .06 * wave;
  const radius = 96;
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, `rgba(124, 240, 255, ${alpha})`);
  light.addColorStop(.62, `rgba(124, 240, 255, ${alpha * .45})`);
  light.addColorStop(1, 'rgba(124, 240, 255, 0)');
  ctx.fillStyle = light;
  ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
  ctx.strokeStyle = `rgba(124, 240, 255, ${.6 + .2 * wave})`;
  ctx.lineWidth = 2.5;
  circle(ctx, x, y, 36 + 5 * wave);
  ctx.stroke();
}

function contains(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}

function drawClickEffect(ctx, { type, x, y, ageMs, lifeMs, text }) {
  if (type === 'float' && ageMs < lifeMs) {
    const progress = clamp(ageMs / lifeMs, 0, 1);
    ctx.save();
    ctx.globalAlpha *= 1 - progress;
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3;
    ctx.strokeStyle = PALETTE.ink;
    ctx.fillStyle = PALETTE.bone;
    ctx.strokeText(text, x, y - 34 * progress);
    ctx.fillText(text, x, y - 34 * progress);
    ctx.restore();
  } else if (type === 'flash' && ageMs < FLASH_MS) {
    const radius = 58;
    const fade = 1 - clamp(ageMs / FLASH_MS, 0, 1);
    const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, `rgba(255, 50, 70, ${.35 * fade})`);
    light.addColorStop(1, 'rgba(255, 50, 70, 0)');
    ctx.fillStyle = light;
    ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
  }
}

export function drawMarkers(ctx, run, t) {
  const found = run.found.map((id) => run.scene.differences.find((diff) => diff.id === id));
  const bursts = new Map();
  for (const fx of run.fx) {
    if (fx.type !== 'burst' || fx.ageMs >= BURST_MS) continue;
    const panel = PANELS.find((rect) => contains(rect, fx.x, fx.y));
    let match = found.find((diff) => diff?.id === fx.diffId);
    if (!match && panel) {
      let nearest = Infinity;
      for (const diff of found) {
        if (!diff) continue;
        const gap = Math.hypot(fx.x - panel.x - diff.x, fx.y - panel.y - diff.y);
        if (gap < nearest) {
          nearest = gap;
          match = diff;
        }
      }
    }
    if (match) bursts.set(match.id, Math.min(fx.ageMs, bursts.get(match.id) ?? Infinity));
  }

  const hint = run.hintPulse ? run.scene.differences.find((diff) => diff.id === run.hintPulse.diffId) : null;

  for (const panel of PANELS) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(panel.x, panel.y, panel.w, panel.h, 8);
    ctx.clip();
    if (hint) drawHintHalo(ctx, panel.x + hint.x, panel.y + hint.y, t);
    for (const fx of run.fx) {
      if (contains(panel, fx.x, fx.y)) drawClickEffect(ctx, fx);
    }
    for (const diff of found) {
      if (diff && bursts.has(diff.id)) {
        drawBurst(ctx, panel.x + diff.x, panel.y + diff.y, bursts.get(diff.id) / BURST_MS, MARKER);
      }
    }
    for (const [index, diff] of found.entries()) {
      if (diff) drawRing(ctx, panel.x + diff.x, panel.y + diff.y, String(index + 1));
    }
    ctx.restore();
  }
}

export function markerShake(run, t) {
  const shake = run.fx.findLast((fx) => fx.type === 'shake' && fx.ageMs < fx.lifeMs);
  if (!shake) return 0;
  const progress = clamp(shake.ageMs / shake.lifeMs, 0, 1);
  return 7 * (1 - progress) * Math.sin(6 * Math.PI * progress);
}

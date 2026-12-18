import { clamp, LAYOUT, PALETTE, TUNING } from './config.js';
import { applyMutations, paintPrimitives } from './paint.js';

export function drawMagnifier(ctx, run) {
  const { loupe, scene } = run;
  if (!loupe?.on) return;
  const { panel } = loupe;
  if (panel !== 'left' && panel !== 'right') return;
  const rect = LAYOUT[panel];
  const { magnifierR: radius, magnifierZoom: zoom } = TUNING;
  const x = clamp(loupe.x, rect.x + radius + 4, rect.x + rect.w - radius - 4);
  const y = clamp(loupe.y, rect.y + radius + 4, rect.y + rect.h - radius - 4);

  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 2 * Math.PI);
  ctx.clip();
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
  ctx.translate(x, y);
  ctx.scale(zoom, zoom);
  ctx.translate(rect.x - loupe.x, rect.y - loupe.y);

  ctx.beginPath();
  ctx.roundRect(0, 0, rect.w, rect.h, 8);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, 0, 0, rect.h);
  sky.addColorStop(0, scene.palette.sky);
  sky.addColorStop(.62, scene.palette.far);
  sky.addColorStop(1, scene.palette.mid);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, rect.w, rect.h);
  paintPrimitives(ctx, panel === 'right' ? applyMutations(scene.primitives, scene.differences) : scene.primitives);
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 2 * Math.PI);
  ctx.strokeStyle = PALETTE.hint;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, radius - 2, 0, 2 * Math.PI);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 5, y);
  ctx.lineTo(x + 5, y);
  ctx.moveTo(x, y - 5);
  ctx.lineTo(x, y + 5);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

import { clamp, H, LAYOUT, PALETTE, TUNING, W } from './config.js';
import { drawMarkers } from './markers.js';

const { amber, bone, ground0, ground1, ink, magenta, mint } = PALETTE;
const muted = '#BFB2CE';
const cx = W / 2;
const cy = H / 2;

function text(ctx, value, x, y, size, color = bone, weight = 400, align = 'center') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.fillText(value, x, y);
}

function dim(ctx, alpha) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = ink;
  ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 1;
}

function panel(ctx, x = cx - 260, y = cy - 150, w = 520, h = 300) {
  ctx.fillStyle = ground0;
  ctx.strokeStyle = muted;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();
}

export function drawHud(ctx, run, t) {
  const { hud, footer, left, right } = LAYOUT;
  const total = run.scene.differences.length;
  const remaining = total - run.found.length;
  const seconds = Math.ceil(run.clockMs / 1000);
  const minutesText = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secondsText = String(seconds % 60).padStart(2, '0');
  const red = '#FF626B';
  const timerColor = run.clockMs < TUNING.lowTimeSec * 1000 ? red : amber;

  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.fillStyle = ink;
  ctx.fillRect(hud.x, hud.y, hud.w, hud.h);
  ctx.fillRect(footer.x, footer.y, footer.w, footer.h);
  ctx.fillStyle = ground1;
  ctx.fillRect(hud.x, hud.h - 2, hud.w, 2);

  text(ctx, `SCENE ${run.sceneIndex + 1}/${run.scenes.length} · ${run.scene.title}`, left.x, 36, 20, bone, 700, 'left');
  text(ctx, `${run.found.length}/${total}`, cx, 14, 16);
  text(ctx, `${remaining} LEFT`, cx, 45, 40, remaining === 0 ? magenta : remaining <= 2 ? mint : amber, 800);

  if (run.phase === 'play' && run.clockMs < TUNING.lowTimeSec * 1000) {
    const pulse = .22 + .16 * (0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 900));
    ctx.strokeStyle = `rgba(255, 70, 90, ${pulse})`;
    ctx.lineWidth = 6;
    for (const rect of [left, right]) {
      ctx.beginPath();
      ctx.roundRect(rect.x - 3, rect.y - 3, rect.w + 6, rect.h + 6, 10);
      ctx.stroke();
    }
  }

  text(ctx, `${minutesText}:${secondsText}`, 926, 25, 30);
  ctx.fillStyle = ground1;
  ctx.fillRect(836, 49, 180, 6);
  ctx.fillStyle = timerColor;
  ctx.fillRect(836, 49, 180 * clamp(run.clockMs / (run.scene.clockSeconds * 1000), 0, 1), 6);
  ctx.fillStyle = mint;
  ctx.strokeStyle = mint;
  ctx.lineWidth = 1.5;
  for (let i = 0; i < TUNING.hintsPerScene; i++) {
    const x = 1045 + i * 26;
    ctx.beginPath();
    ctx.moveTo(x, 27);
    ctx.lineTo(x + 9, 36);
    ctx.lineTo(x, 45);
    ctx.lineTo(x - 9, 36);
    ctx.closePath();
    if (i < run.hintsLeft) ctx.fill();
    else ctx.stroke();
  }

  const edge = right.x + right.w;
  const combo = run.multiplier > 1;
  text(ctx, String(run.score), edge - (combo ? 48 : 0), 36, 18, bone, 700, 'right');
  if (combo) {
    ctx.fillStyle = ground1;
    ctx.beginPath();
    ctx.roundRect(edge - 38, 24, 38, 24, 6);
    ctx.fill();
    text(ctx, `x${run.multiplier}`, edge - 19, 36, 14, mint, 700);
  }
  text(ctx, 'click a difference · H hint · M magnifier · Space pause', cx, footer.y + footer.h / 2, 15, muted);

  if (run.phase === 'intro') {
    dim(ctx, 0.28);
    ctx.shadowColor = ink;
    ctx.shadowBlur = 12;
    text(ctx, 'MOONRABBIT MARKET', cx, cy - 43, 44, bone, 800);
    text(ctx, 'find the differences', cx, cy + 9, 20);
    ctx.globalAlpha = 0.82 + 0.18 * Math.cos(t * 2 * Math.PI / 1200);
    text(ctx, 'click to begin', cx, cy + 61, 16, amber, 700);
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  } else if (run.phase === 'clear') {
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = ink;
    for (const rect of [left, right]) ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    for (const rect of [left, right]) {
      for (const diff of run.scene.differences) {
        if (!run.found.includes(diff.id)) continue;
        ctx.moveTo(rect.x + diff.x + 46, rect.y + diff.y);
        ctx.arc(rect.x + diff.x, rect.y + diff.y, 46, 0, 2 * Math.PI);
      }
    }
    ctx.clip('evenodd');
    panel(ctx, cx - 240, 470, 480, 236);
    ctx.restore();
    text(ctx, 'SCENE CLEAR', cx - 15, 501, 34, bone, 800);
    for (let i = 0; i < 3; i++) {
      const earned = i < run.stars;
      text(ctx, earned ? '★' : '☆', cx + (i - 1) * 43, 542, 30, earned ? amber : muted);
    }
    text(ctx, `TIME BONUS +${Math.round(run.clockMs / 1000) * 2}`, cx, 582, 20);
    text(ctx, `TOTAL ${run.totalScore}`, cx, 618, 20, bone, 700);
    text(ctx, 'N  next scene', cx, 678, 15, muted);
    drawMarkers(ctx, run, t);
  } else if (run.phase === 'summary') {
    dim(ctx, 0.28);
    panel(ctx);
    text(ctx, 'RUN COMPLETE', cx, cy - 69, 40, bone, 800);
    text(ctx, `TOTAL ${run.totalScore}`, cx, cy + 1, 22, bone, 700);
    text(ctx, 'R restart', cx, cy + 71, 16, muted);
  } else if (run.phase === 'paused') {
    dim(ctx, 0.35);
    text(ctx, 'PAUSED', cx, cy, 40, bone, 800);
  }

  ctx.font = '700 26px system-ui, sans-serif';
  for (const [i, toast] of run.toasts.entries()) {
    const y = (run.phase === 'play' ? cy - (run.toasts.length - 1) * 23 : 581) + i * 46;
    const width = ctx.measureText(toast.text).width + 32;
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = ink;
    ctx.fillRect(cx - width / 2, y - 21, width, 42);
    ctx.globalAlpha = 1;
    text(ctx, toast.text, cx, y, 26, bone, 700);
  }
  ctx.restore();
}

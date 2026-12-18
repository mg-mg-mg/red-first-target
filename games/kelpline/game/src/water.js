import { PALETTE, STAGE, TIMING } from './config.js';

export function drawWaterSurface(ctx, sky, time) {
  const { width, height, waterY } = STAGE;
  ctx.save();
  const base = ctx.createLinearGradient(0, waterY, 0, height);
  base.addColorStop(0, sky.horizon);
  base.addColorStop(0.13, PALETTE.waterSurface);
  base.addColorStop(0.49, PALETTE.waterMid);
  base.addColorStop(1, PALETTE.waterDeep);
  ctx.fillStyle = base;
  ctx.fillRect(0, waterY, width, height - waterY);

  for (let band = 0; band < 6; band++) {
    const depth = (band + 1) / 6;
    const y = waterY + 13 + 365 * depth ** 2;
    const amplitude = 1 + depth * 10;
    const frequency = 0.039 - depth * 0.025;
    const wave = (x) => y + amplitude * (
      Math.sin(x * frequency + time * (1.1 + depth) + band * 2)
      + 0.34 * Math.sin(x * frequency * 2.3 - time * 1.8)
    );

    ctx.beginPath();
    ctx.moveTo(0, wave(0));
    for (let x = 8; x <= width; x += 8) ctx.lineTo(x, wave(x));
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fillStyle = PALETTE.waterDeep;
    ctx.globalAlpha = 0.055;
    ctx.fill();

    for (let row = 0; row < 4; row++) {
      for (let i = -1; i < 23; i++) {
        const phase = i * 4.7 + row * 2.1 + band;
        const x = i * 61 + 37 * visualPattern(i + row * 29 + band * 109)
          + 9 * Math.sin(time + phase);
        const offset = (row - 1) * (3 + depth * 12);
        const length = (8 + 54 * depth) * (0.22 + 0.78 * visualPattern(i + band * 31 + row * 701));
        const crest = wave(x) + offset;
        const end = wave(x + length) + offset;
        ctx.beginPath();
        ctx.moveTo(x, crest);
        ctx.quadraticCurveTo(x + length * 0.45, (crest + end) / 2 - depth * 3, x + length, end);
        ctx.quadraticCurveTo(x + length * 0.45, (crest + end) / 2 + depth * 2, x, crest);
        ctx.fillStyle = row === 2 ? PALETTE.waterDeep : PALETTE.foam;
        ctx.globalAlpha = (0.13 + 0.19 * sky.daylight) * (0.6 + 0.4 * Math.sin(phase + time * 1.3) ** 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

export function drawReflection(ctx, sky, time) {
  const { width, height, waterY } = STAGE;
  const { x, y } = sky.position;
  const reach = 253 + (waterY - y) * 0.21;
  const color = sky.body === 'sun' ? PALETTE.reflection : PALETTE.moon;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, waterY, width, height - waterY);
  ctx.clip();
  const glow = ctx.createRadialGradient(x, waterY + 20, 0, x, waterY + 20, 182);
  glow.addColorStop(0, color + '83');
  glow.addColorStop(1, color + '00');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 182, waterY, 364, 202);

  ctx.fillStyle = color;
  for (let i = 0; i < 125; i++) {
    const depth = (i / 125) ** 1.8;
    const spread = 31 + 119 * depth;
    const shimmer = Math.sin(i * 2.31 + time * (1.3 + visualPattern(i + 17)));
    const left = x + (visualPattern(i) * 2 - 1) * spread + shimmer * (2 + depth * 18);
    const lineWidth = (5 + depth * 34) * (0.35 + 0.65 * visualPattern(i + 127));
    ctx.globalAlpha = (1 - depth) ** 1.6 * (0.18 + 0.65 * shimmer ** 4);
    ctx.beginPath();
    ctx.ellipse(left, waterY + 2 + depth * reach, lineWidth, 0.55 + depth * 1.65, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = PALETTE.foam;
  for (let i = 0; i < 72; i++) {
    const depth = visualPattern(i + 251) ** 1.6;
    const twinkle = Math.max(0, Math.sin(i * 3.79 + time * 1.85)) ** 6;
    const left = width * visualPattern(i + 437) + 4 * Math.sin(i * 2.31 + time * 0.8);
    const top = waterY + 8 + depth * 380;
    ctx.globalAlpha = twinkle * sky.daylight * 0.52;
    ctx.fillRect(left, top, 2 + depth * 9, 0.7 + depth * 0.7);
  }
  ctx.restore();
}

export function spawnRipple(s, p, kind) {
  s.ui.ripples.push({ x: p.x, y: p.y, age: 0, kind });
}

export function drawRipples(ctx, s) {
  ctx.save();
  for (const ripple of s.ui.ripples) {
    const { x, y, age, kind } = ripple;
    const progress = age / rippleLifetime(kind);
    const run = kind === 'run';
    const radius = 4 + progress * RIPPLE_REACH[kind];
    ctx.globalAlpha = Math.max(0, 1 - progress) ** (run ? 0.5 : 1);
    ctx.strokeStyle = run ? '#FFCD7A' : PALETTE.ripple;
    ctx.lineWidth = run ? 2.5 : kind === 'tick' ? 1.5 : 2;
    ctx.beginPath();
    if (run) {
      const direction = s.fight?.direction ?? 1;
      const nose = x + radius * direction;
      ctx.moveTo(x - 21 * direction, y - radius * 0.19);
      ctx.quadraticCurveTo(x + radius * 0.4 * direction, y - 13, nose, y);
      ctx.quadraticCurveTo(x + radius * 0.4 * direction, y + 13, x - 21 * direction, y + radius * 0.19);
      ctx.moveTo(nose - 12 * direction, y - 9);
      ctx.lineTo(nose, y);
      ctx.lineTo(nose - 12 * direction, y + 9);
    } else {
      ctx.ellipse(x, y, radius, radius * 0.21, 0, 0, Math.PI * 2);
      if (kind !== 'tick') {
        ctx.moveTo(x + radius * 0.64, y);
        ctx.ellipse(x, y, radius * 0.64, radius * 0.13, 0, 0, Math.PI * 2);
      }
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSky(ctx, sky, time) {
  const { width, waterY } = STAGE;
  ctx.save();
  const gradient = ctx.createLinearGradient(0, 0, 0, waterY);
  gradient.addColorStop(0, sky.top);
  gradient.addColorStop(1, sky.horizon);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, waterY);

  const { x, y } = sky.position;
  const glow = ctx.createRadialGradient(x, y, 0, x, y, 300);
  const color = sky.body === 'sun' ? PALETTE.reflection : PALETTE.moon;
  glow.addColorStop(0, color + '77');
  glow.addColorStop(1, color + '00');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, waterY);

  if (sky.light === 'night' || sky.light === 'dusk' || sky.light === 'dawn') {
    const evening = sky.light === 'dusk' || sky.light === 'night';
    ctx.fillStyle = PALETTE.star;
    for (let i = 0; i < 77; i++) {
      const starX = 35 + visualPattern(i + 29) * (width - 70);
      const starY = 9 + visualPattern(i + 180) ** 1.6 * 205;
      ctx.globalAlpha = (0.4 + 0.6 * Math.sin(i + time * 0.7) ** 2)
        * Math.max(0, (evening ? 1.04 : 0.57) - sky.daylight) * (1 - starY / 260);
      ctx.beginPath();
      ctx.arc(starX, starY, 0.55 + visualPattern(i + 778) * 1.05, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.beginPath();
  ctx.rect(0, 0, width, waterY);
  ctx.clip();
  for (const [index, cloud] of CLOUDS.entries()) {
    const [left, top, length, thickness] = cloud;
    const x = (left + time * (2.4 + index * 0.21)) % (width + 520) - 260;
    ctx.save();
    ctx.translate(x, top);
    ctx.scale(length, thickness);
    const gradient = ctx.createLinearGradient(0, -0.7, 0, 1);
    gradient.addColorStop(0, sky.top + '49');
    gradient.addColorStop(0.55, PALETTE.cloud + '82');
    gradient.addColorStop(1, sky.horizon + '00');
    ctx.fillStyle = gradient;
    ctx.globalAlpha = 0.28 + sky.daylight * 0.6;
    ctx.beginPath();
    ctx.moveTo(-0.5, 0.64);
    ctx.bezierCurveTo(-0.41, 0.13, -0.29, 0.49, -0.22, 0.02);
    ctx.bezierCurveTo(-0.12, -0.64, -0.045, -0.32, 0.02, -0.62);
    ctx.bezierCurveTo(0.16, -0.81, 0.15, 0.05, 0.32, -0.05);
    ctx.quadraticCurveTo(0.41, 0.02, 0.5, 0.51);
    ctx.quadraticCurveTo(0.14, 0.95, -0.5, 0.64);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function drawSunMoon(ctx, sky) {
  const { x, y } = sky.position;
  const sun = sky.body === 'sun';
  const radius = sun ? 29 : 18;
  ctx.save();
  ctx.fillStyle = sun ? PALETTE.sun : PALETTE.moon;
  ctx.shadowColor = ctx.fillStyle;
  ctx.shadowBlur = sun ? 30 : 14;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  if (!sun) {
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#B8BAB359';
    for (const [dx, dy, size] of [[-5, 4, 6], [5, -6, 4], [7, 5, 2.5]]) {
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawFarShore(ctx, sky) {
  const { width, waterY } = STAGE;
  ctx.save();
  for (let layer = 0; layer < 3; layer++) {
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    for (let x = 0; x <= width; x += 4) {
      const shore = 0.15 + 0.85 * Math.abs(Math.cos(x / 470 + layer * 1.02));
      const ridge = Math.sin(x / (52 + 17 * layer) + layer * 3) * 0.21
        + Math.sin(x / (118 - layer * 13) + layer * 2) * 0.26
        + Math.sin(x / 12 + layer) * 0.035;
      ctx.lineTo(x, waterY - (3 - layer) - (41 - layer * 9) * shore * (0.56 + ridge));
    }
    ctx.lineTo(width, waterY);
    ctx.closePath();
    ctx.fillStyle = layer === 2 ? PALETTE.waterDeep : PALETTE.hills;
    ctx.globalAlpha = [0.35, 0.46, 0.46][layer];
    ctx.fill();
  }
  const mist = ctx.createLinearGradient(0, waterY - 30, 0, waterY);
  mist.addColorStop(0, sky.horizon + '00');
  mist.addColorStop(1, sky.horizon + '99');
  ctx.globalAlpha = 1;
  ctx.fillStyle = mist;
  ctx.fillRect(0, waterY - 30, width, 30);
  ctx.restore();
}

export function drawDeepWater(ctx, sky) {
  const { width, height, waterY } = STAGE;
  ctx.save();
  const depth = ctx.createLinearGradient(0, waterY, 0, height);
  depth.addColorStop(0, PALETTE.waterDeep + '00');
  depth.addColorStop(0.28, PALETTE.waterDeep + '24');
  const darkness = Math.round(207 - sky.daylight * 125).toString(16).padStart(2, '0');
  depth.addColorStop(1, PALETTE.nightTop + darkness);
  ctx.fillStyle = depth;
  ctx.fillRect(0, waterY, width, height - waterY);
  ctx.restore();
}

export function drawVignette(ctx) {
  const { width, height } = STAGE;
  ctx.save();
  ctx.scale(width / height, 1);
  const middle = height / 2;
  const vignette = ctx.createRadialGradient(middle, middle, height * 0.25, middle, middle, height * 0.707);
  vignette.addColorStop(0, PALETTE.nightTop + '00');
  vignette.addColorStop(1, PALETTE.nightTop + '24');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, height, height);
  ctx.restore();
}

export function stepRipples(s, dt) {
  for (let i = s.ui.ripples.length - 1; i >= 0; i--) {
    const ripple = s.ui.ripples[i];
    ripple.age += dt;
    if (ripple.age >= rippleLifetime(ripple.kind)) s.ui.ripples.splice(i, 1);
  }
}

export { drawDeepWater as drawDepth, stepRipples as updateRipples };

function rippleLifetime(kind) {
  return RIPPLE_LIFETIME[kind] ?? TIMING.rippleLife;
}

function visualPattern(index) {
  const value = (index + 1) * 0.61803398875;
  return value - Math.floor(value);
}

const RIPPLE_LIFETIME = { tick: TIMING.rippleTick, run: TIMING.rippleRun };
const RIPPLE_REACH = { tick: 20, plop: 38, take: 49, run: 92, breach: 68 };
const CLOUDS = [
  [311, 110, 315, 23], [572, 166, 440, 15], [698, 99, 289, 17],
  [958, 209, 398, 18], [1054, 146, 254, 16], [1351, 83, 398, 25],
  [1444, 253, 295, 10], [488, 258, 288, 9],
];

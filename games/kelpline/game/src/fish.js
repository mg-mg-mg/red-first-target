import { MARKS, PALETTE, STAGE, TIMING } from "./config.js";
import { lightAt } from "./dayclock.js";
import { mulberry32, range, weightedIndex } from "./random.js";

export const SPECIES = Object.freeze({
  smelt: species('smelt', 'Smelt', 0.05, 0.20, 9, ['dawn', 'day'], ['worm'], 0.45, 0.60, PALETTE.fishSilver, 'slim silver', 24),
  perch: species('perch', 'Perch', 0.15, 1.40, 12, ['dawn', 'dusk'], ['worm', 'minnow'], 0.70, 0.95, PALETTE.fishGold, 'bars', 45),
  bream: species('bream', 'Bream', 0.40, 2.80, 11, ['dawn', 'day'], ['worm', 'sweetcorn'], 0.65, 0.85, PALETTE.jettyWood, 'flat bronze', 55),
  carp: species('carp', 'Carp', 1.00, 7.50, 14, ['day', 'dusk'], ['sweetcorn'], 1.00, 1.15, PALETTE.fishOlive, 'scales', 85),
  pike: species('pike', 'Pike', 0.80, 6.00, 18, ['dawn', 'dusk'], ['minnow'], 0.95, 1.30, PALETTE.fishOlive, 'spots', 100),
  herring: species('herring', 'Herring', 0.10, 0.50, 10, ['dusk', 'night'], ['minnow'], 0.50, 0.70, PALETTE.fishSilver, 'blue back', 35),
  eel: species('eel', 'Eel', 0.30, 2.20, 22, ['night'], ['jig'], 0.80, 1.05, PALETTE.fishOlive, 'ribbon', 95),
  mullet: species('mullet', 'Grey Mullet', 0.60, 3.40, 16, ['dusk'], ['jig', 'sweetcorn'], 0.95, 1.25, PALETTE.fishSilver, 'stripes', 65),
  tench: species('tench', 'Hookwater Golden Tench', 0.50, 2.00, 60, ['dawn', 'day', 'dusk', 'night'], ['worm', 'sweetcorn', 'minnow', 'jig'], 0.90, 1.10, PALETTE.fishGold, 'golden', 48),
});


function species(id, name, kgMin, kgMax, pricePerKg, active, matched, stamina, pull, colour, shape, cmMax) {
  return {
    id, name, kgMin, kgMax, pricePerKg, stamina, pull, colour, shape, cmMax,
    activity: Object.fromEntries(['dawn', 'day', 'dusk', 'night'].map(
      (light) => [light, active.includes(light) ? TIMING.active : TIMING.inactive],
    )),
    baits: Object.fromEntries(['worm', 'sweetcorn', 'minnow', 'jig'].map(
      (bait) => [bait, matched.includes(bait) ? TIMING.baitMatch : TIMING.baitMismatch],
    )),
  };
}

export function biteWeights(mark, bait, light) {
  return Object.values(SPECIES).map((fish) => fish.activity[light] * fish.baits[bait] * MARKS[mark].bias[fish.id]);
}

export function chooseFish(s) {
  return Object.values(SPECIES)[weightedIndex(s, biteWeights(s.mark, s.bait, lightAt(s.minute)))];
}

export function rollWeight(s, fish) {
  let size = mulberry32(s) ** TIMING.weightCurve;
  if (s.mark === 'shallows' && fish.id === 'perch') size *= 0.5;
  if (s.mark === 'deep' && fish.id === 'carp') size = 0.5 + 0.5 * size;
  const kg = fish.kgMin + (fish.kgMax - fish.kgMin) * size;
  return Math.max(fish.kgMin, Math.min(fish.kgMax, kg * range(s, TIMING.weightJitterMin, TIMING.weightJitterMax)));
}

export function lengthCm(fish, kg) {
  return Math.round(fish.cmMax * Math.cbrt(kg / fish.kgMax));
}

// All profiles face right, with the hook at the lip at (50, 0).
const ART = {
  smelt: {
    body: 'M-38 -3 Q-22 -9 10 -10 Q34 -12 47 -5 L50 0 45 4 Q20 10 -13 7 L-38 3Z',
    tail: 'M-34 -2 L-62 -12 -54 0 -62 11 -35 2Z',
    fins: 'M-17 -8 Q-13 -12 -8 -17 L3 -9Z M-29 -5 Q-29 -10 -24 -10 L-20 -7Z M5 6 L-7 13 -16 7Z',
    back: '#4F737D', belly: '#E7F4E7', fin: '#8AA8A7', eye: [39, -4], gill: [29, 9], pectoral: [25, 1, -1, 9],
  },
  perch: {
    body: 'M-35 -5 C-18 -20 6 -26 29 -17 Q44 -12 50 0 L43 8 Q19 24 -5 16 L-35 5Z',
    tail: 'M-32 -4 Q-45 -8 -57 -16 L-55 -5 -51 0 -56 8 -55 15 Q-44 9 -32 4Z',
    fins: 'M-24 -11 L-25 -18 -19 -17 -18 -24 -12 -22 -9 -30 -3 -27 1 -33 9 -24 11 -21Z M13 -21 Q24 -30 32 -15Z M8 15 Q-2 23 -13 23 L-16 14Z',
    back: '#455D39', belly: '#F2D48A', fin: PALETTE.finRed, eye: [37, -8], gill: [23, 15], pectoral: [23, 3, 0, 19],
  },
  bream: {
    body: 'M-36 -5 C-23 -10 -18 -28 1 -31 C18 -33 30 -21 42 -12 Q47 -7 50 0 L46 7 C33 13 27 28 6 28 Q-20 27 -36 6Z',
    tail: 'M-32 -3 L-58 -22 -53 -10 -52 -1 -57 17 -54 16 -32 4Z',
    fins: 'M-14 -25 L-6 -43 Q2 -44 13 -30Z M12 27 Q-6 38 -30 18 L-33 10Z',
    back: '#684C41', belly: '#D9B98C', fin: '#78574D', eye: [39, -8], gill: [27, 18], pectoral: [28, 4, 7, 24],
  },
  carp: {
    body: 'M-38 -5 C-27 -8 -20 -25 1 -26 C21 -29 37 -21 45 -10 Q53 -4 50 0 Q54 4 47 7 C35 14 27 22 7 23 C-13 24 -27 11 -38 6Z',
    tail: 'M-34 -4 Q-48 -10 -61 -19 Q-65 -15 -59 -7 L-53 0 -60 10 Q-64 17 -59 19 L-35 5Z',
    fins: 'M-25 -14 Q-16 -30 5 -34 L17 -35 Q26 -30 28 -21Z M-1 20 Q-8 30 -27 21 L-30 12Z',
    back: '#324A37', belly: '#D0C088', fin: '#897448', eye: [38, -10], gill: [28, 16], pectoral: [27, 3, 2, 21],
  },
  pike: {
    body: 'M-40 -4 C-28 -10 -21 -12 -3 -12 L22 -10 Q28 -8 32 -5 L48 -5 50 0 46 5 27 6 Q-7 14 -40 5Z',
    tail: 'M-38 -3 L-63 -14 -57 -3 -52 0 -63 13 -56 12 -39 4Z',
    fins: 'M-34 -6 Q-36 -22 -22 -21 L-10 -11Z M-10 10 Q-21 18 -31 17 L-34 7Z',
    back: '#3F5B35', belly: '#C4CA8C', fin: '#899757', eye: [29, -5], gill: [17, 10], pectoral: [13, 3, -4, 13],
  },
  herring: {
    body: 'M-38 -3 Q-27 -10 -4 -15 Q27 -17 45 -8 L50 0 45 6 Q22 16 -6 12 Q-23 9 -38 4Z',
    tail: 'M-34 -2 L-63 -17 -54 -5 -52 0 -61 14 -35 3Z',
    fins: 'M-10 -13 L0 -24 Q10 -19 14 -14Z M8 10 Q-7 19 -18 12 L-22 8Z',
    back: '#215A75', belly: '#F3F4DF', fin: '#6899A6', eye: [39, -5], gill: [25, 12], pectoral: [26, 2, 4, 12],
  },
  eel: {
    body: 'M-62 2 C-33 18 -9 -19 23 -13 Q41 -13 49 -6 L50 0 Q44 7 28 4 C-6 -3 -32 26 -62 2Z',
    tail: 'M-62 2 C-39 9 -25 -6 -10 -9 C3 -18 18 -16 24 -13 C-8 -9 -34 21 -62 2Z',
    fins: 'M-60 4 C-33 25 -10 0 10 2 C-15 9 -36 29 -60 4Z',
    back: '#3A4A2F', belly: '#A99853', fin: '#657246', eye: [40, -5], gill: [32, 8], pectoral: [31, 1, 18, 9],
  },
  mullet: {
    body: 'M-38 -4 C-22 -9 -11 -16 12 -16 Q35 -18 45 -10 L50 0 43 6 C22 15 3 15 -15 11 L-38 4Z',
    tail: 'M-34 -2 L-62 -17 -56 -3 -51 0 -62 16 -36 3Z',
    fins: 'M5 -15 L9 -27 14 -25 21 -16Z M-29 -7 L-23 -17 -15 -12Z M-9 12 Q-19 22 -28 11 L-32 7Z',
    back: '#435867', belly: '#D4DBCF', fin: '#70848C', eye: [40, -7], gill: [27, 13], pectoral: [25, 2, 2, 14],
  },
  tench: {
    body: 'M-35 -6 Q-20 -22 2 -23 C27 -25 47 -17 49 -5 L50 0 Q40 16 20 20 Q-9 25 -35 6Z',
    tail: 'M-31 -5 Q-46 -17 -57 -13 Q-64 -8 -57 0 Q-64 8 -57 14 Q-46 15 -31 5Z',
    fins: 'M-14 -20 Q-11 -33 -2 -31 Q10 -30 16 -22Z M7 20 Q-6 33 -19 23 L-26 12Z',
    back: '#855529', belly: '#FFE6A0', fin: '#C87842', eye: [38, -7], gill: [25, 16], pectoral: [24, 5, -1, 22],
  },
};

export function drawFish(ctx, id, { x, y, scale = 1, angle = 0, flip = false }, alpha = 1) {
  const fish = SPECIES[id];
  const art = ART[id];
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(flip ? -scale : scale, scale);
  ctx.globalAlpha *= alpha;
  ctx.lineJoin = 'round';
  ctx.fillStyle = art.fin;
  ctx.strokeStyle = art.back;
  ctx.lineWidth = 1.2;
  for (const fin of [art.tail, art.fins]) {
    const path = new Path2D(fin);
    ctx.fill(path);
    ctx.stroke(path);
  }

  const body = new Path2D(art.body);
  const sheen = ctx.createLinearGradient(0, -26, 0, 25);
  sheen.addColorStop(0, art.back);
  sheen.addColorStop(0.27, art.back);
  sheen.addColorStop(0.55, fish.colour);
  sheen.addColorStop(0.92, art.belly);
  ctx.fillStyle = sheen;
  ctx.fill(body);
  ctx.stroke(body);
  ctx.save();
  ctx.clip(body);
  drawSpeciesMarkings(ctx, fish, 100);
  ctx.restore();

  const [fx, fy, ex, ey] = art.pectoral;
  ctx.fillStyle = art.fin;
  ctx.beginPath();
  ctx.moveTo(fx, fy);
  ctx.quadraticCurveTo(fx - 5, ey, ex, ey);
  ctx.quadraticCurveTo(ex + 4, fy + 2, fx, fy);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#FFF2B775';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(fx - 2, fy + 2);
  ctx.quadraticCurveTo(fx - 6, ey - 3, ex + 4, ey - 2);
  ctx.stroke();

  const [gx, gy] = art.gill;
  const [eyeX, eyeY] = art.eye;
  ctx.strokeStyle = art.back;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(gx + 3, eyeY - 3);
  ctx.quadraticCurveTo(gx - 7, eyeY + 5, gx + 2, gy);
  ctx.moveTo(50, 0);
  ctx.quadraticCurveTo(45, -0.5, id === 'pike' ? 33 : 44, 2);
  ctx.stroke();
  if (id === 'carp') {
    ctx.strokeStyle = '#DFC297';
    ctx.beginPath();
    ctx.moveTo(45, 2);
    ctx.quadraticCurveTo(54, 5, 46, 7);
    ctx.quadraticCurveTo(42, 8, 42, 12);
    ctx.stroke();
  }
  ctx.fillStyle = id === 'tench' ? '#DE7049' : art.belly;
  ctx.beginPath();
  ctx.arc(eyeX, eyeY, 3.4, 0, 2 * Math.PI);
  ctx.fill();
  ctx.fillStyle = '#112A31';
  ctx.beginPath();
  ctx.arc(eyeX + 0.55, eyeY, 2.13, 0, 2 * Math.PI);
  ctx.fill();
  ctx.fillStyle = '#FFF8E2';
  ctx.fillRect(eyeX + 0.4, eyeY - 1.25, 1.05, 1.05);
  ctx.restore();
}

export function drawSpeciesMarkings(ctx, fish, width) {
  ctx.save();
  ctx.scale(width / 100, width / 100);
  if (fish.id === 'perch') {
    ctx.fillStyle = '#263C37C5';
    for (let x = -31; x < 25; x += 10) {
      ctx.fill(new Path2D(`M${x} -30 l8 0 -4 31 -3 -5Z`));
    }
  } else if (fish.id === 'pike') {
    ctx.fillStyle = '#DFDEA69C';
    for (let row = 0; row < 3; row++) {
      for (let x = -33 + row * 3; x < 26; x += 9) {
        ctx.beginPath();
        ctx.ellipse(x, -6 + 6 * row + Math.sin(x) * 1.2, 2.4, 1.15, -0.2, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
  } else if (['carp', 'bream', 'tench'].includes(fish.id)) {
    const step = fish.id === 'carp' ? 8 : 6;
    for (let row = -3; row <= 3; row++) {
      const y = row * step * 0.72;
      for (let x = -37 + (row % 2) * step / 2; x < 26; x += step) {
        ctx.strokeStyle = '#3848349A';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y - step * 0.48);
        ctx.quadraticCurveTo(x - step, y, x, y + step * 0.48);
        ctx.stroke();
        ctx.strokeStyle = '#FFF0AC87';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(x - 2, y - step * 0.1);
        ctx.quadraticCurveTo(x - 1, y + step * 0.34, x + 1, y + step * 0.39);
        ctx.stroke();
      }
    }
  } else if (fish.id === 'mullet') {
    ctx.strokeStyle = '#304E60AE';
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    for (let y = -8; y <= 9; y += 4) {
      ctx.moveTo(-38, y * 0.45);
      ctx.quadraticCurveTo(-9, y + 0.8, 27, y);
    }
    ctx.stroke();
  } else {
    ctx.strokeStyle = fish.id === 'eel' ? '#CFBE6685' : '#EBF7EDBE';
    ctx.lineWidth = fish.id === 'smelt' ? 2 : 1.3;
    ctx.beginPath();
    ctx.moveTo(-36, fish.id === 'eel' ? 9 : 0);
    ctx.bezierCurveTo(-16, 4, 2, -6, 29, -3);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFishSilhouette(ctx, s) {
  const c = s.cast;
  if (!c?.fish) return;
  const f = s.fight;
  const approach = s.phase === 'strike' ? s.ui.phaseAge : c.age - c.biteAt;
  if (!f && approach < -1.2) return;
  const id = f?.id ?? c.fish;
  const cm = lengthCm(SPECIES[id], f?.kg ?? c.kg);
  const width = f ? cm * 2.55 : 45 + cm * 0.98;
  const scale = width / 110;
  const direction = f?.direction ?? 1;
  const angle = f ? direction * (0.1 + Math.sin(s.ui.time * 4.8) * 0.028) : -0.06;
  const x = f ? f.position.x - direction * 50 * scale * Math.cos(angle) : c.float.x + approach * 150;
  const y = f ? f.position.y - direction * 50 * scale * Math.sin(angle) : c.float.y + 29 + 24 * Math.abs(approach);
  const alpha = f ? 0.96 : 0.38 * Math.max(0, 1 - Math.abs(approach) / 1.2);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, STAGE.waterY, STAGE.width, STAGE.height - STAGE.waterY);
  ctx.clip();
  ctx.save();
  ctx.translate(x, y + 4);
  ctx.scale(1, 0.45);
  const cast = ctx.createRadialGradient(0, 0, 4, 0, 0, width * 0.84);
  cast.addColorStop(0, f ? '#102E43B9' : '#102E43D0');
  cast.addColorStop(1, '#102E4300');
  ctx.fillStyle = cast;
  ctx.fillRect(-width, -width, width * 2, width * 2);
  ctx.restore();
  drawFish(ctx, id, { x, y, scale, angle, flip: direction < 0 }, alpha);

  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(direction * scale, scale);
  ctx.strokeStyle = '#C8EDD3';
  ctx.globalAlpha = alpha * 0.52;
  ctx.lineWidth = 1.1;
  const back = ART[id].eye[1] * 1.8;
  ctx.beginPath();
  ctx.moveTo(-13, back);
  ctx.quadraticCurveTo(8, back - 6, 26, back + 2);
  ctx.stroke();
  ctx.globalAlpha = alpha * (f ? 0.65 : 0.3);
  for (let i = 0; i < 3; i++) {
    const beat = Math.sin(s.ui.time * 5 + i);
    ctx.lineWidth = 1.6 - i * 0.25;
    ctx.beginPath();
    ctx.moveTo(-58 - i * 8, (i - 1) * 6 + beat * 2);
    ctx.quadraticCurveTo(-78 - i * 12, (i - 1) * 11 + beat * 7, -108 - i * 11, (i - 1) * 14 + beat * 5);
    ctx.stroke();
  }
  ctx.restore();
}

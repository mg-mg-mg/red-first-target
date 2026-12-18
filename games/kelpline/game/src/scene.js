import { CAST_GEOMETRY, PALETTE, STAGE, TIMING } from './config.js';

export function drawScene(ctx, s, sky) {
  drawJetty(ctx, s, sky);
  drawLantern(ctx, s.minute, sky);
  drawBuoy(ctx, s.ui.time, s.mark === 'deep', sky);
  drawReeds(ctx, s.mark, s.ui.time, sky);
}

export function drawJetty(ctx, s, sky) {
  const { x, y } = rodGrip(s.mark);
  const deck = y + 32;
  ctx.save();
  for (const [left, top, width, height] of [[27, deck + 2, 28, 130], [151, deck - 10, 25, 109], [237, deck - 26, 21, 85]]) {
    ctx.fillStyle = '#122A34';
    ctx.fillRect(left + 3, top + height - 3, width + 6, 18);
    const timber = ctx.createLinearGradient(left, 0, left + width, 0);
    timber.addColorStop(0, PALETTE.jettyWood);
    timber.addColorStop(0.24, PALETTE.jettyDark);
    timber.addColorStop(1, '#222633');
    ctx.fillStyle = timber;
    ctx.fillRect(left, top, width, height);
    ctx.fillStyle = '#E8BB7C45';
    for (let line = 0; line < 3; line++) {
      ctx.fillRect(left + 4 + line * 5, top + 14 + line * 11, 1.2, height * 0.44);
    }
    ctx.strokeStyle = '#93D4CB43';
    ctx.beginPath();
    ctx.ellipse(left + width * 0.45, top + height, width * 0.92, 3, 0, 0.07, Math.PI * 1.02);
    ctx.stroke();
  }

  polygon(ctx, [[0, deck - 41], [81, deck - 55], [270, deck - 36], [270, deck - 18], [0, deck + 25]], '#2F272C');
  const wood = ctx.createLinearGradient(0, deck - 52, 0, deck + 10);
  wood.addColorStop(0, PALETTE.jettyWood);
  wood.addColorStop(1, PALETTE.jettyDark);
  polygon(ctx, [[0, deck - 44], [80, deck - 58], [270, deck - 41], [0, deck + 5]], wood);
  ctx.strokeStyle = '#322830A0';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const left = i * 18;
    ctx.beginPath();
    ctx.moveTo(left, deck - 44 + left * 0.16);
    ctx.lineTo(80 + i * 27, deck - 58 + i * 2.4);
    ctx.stroke();
  }
  ctx.strokeStyle = PALETTE.reflection;
  ctx.globalAlpha = 0.28 + sky.daylight * 0.22;
  ctx.beginPath();
  ctx.moveTo(0, deck + 4);
  ctx.lineTo(270, deck - 41);
  ctx.stroke();
  ctx.globalAlpha = 1;

  drawMooringPost(ctx, 87, deck - 30, 64);
  drawMooringPost(ctx, 228, deck - 36, 53);

  if (s.phase !== 'title') {
    const tip = s.cast?.tip ?? rodTip(s.mark, CAST_GEOMETRY.keyboardAim);
    ctx.strokeStyle = '#2D2328';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 26, y + 16);
    ctx.lineTo(x, y);
    ctx.quadraticCurveTo(x + (tip.x - x) * 0.53, tip.y + 4, tip.x, tip.y);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.reflection;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = PALETTE.jettyDark;
    ctx.beginPath();
    ctx.arc(x + 3, y + 3, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawReeds(ctx, mark, time, sky) {
  const near = mark === 'reeds';
  const first = near ? 915 : 1050;
  const bankY = near ? 655 : 706;
  ctx.save();
  for (const [x, y, w, h] of [[first + 57, bankY + 7, 66, 19], [1208, bankY + 49, 92, 33], [1281, bankY + 16, 85, 35]]) {
    ctx.fillStyle = '#152E39';
    ctx.beginPath();
    ctx.ellipse(x, y + 5, w + 13, h, -0.03, 0, Math.PI * 2);
    ctx.fill();
    polygon(ctx, [[x - w, y], [x - w * 0.48, y - h], [x + w * 0.42, y - h * 1.2], [x + w, y - 4],
      [x + w * 0.72, y + h * 0.48], [x - w * 0.56, y + h * 0.51]], '#303B39');
  }
  const count = near ? 59 : 44;
  for (let i = 0; i < count; i++) {
    const x = first + ((i * 59) % (STAGE.width - first + 12));
    const y = bankY + (x - first) * 0.29 + 11 * Math.sin(i * 2.14);
    const size = 21 + (i * 37 % 103) * (near ? 1.13 : 0.92);
    const lean = 20 * Math.sin(i * 1.8) + 7 * Math.sin(time * 1.25 + i * 0.3);
    const lit = i % 5 === 0 && sky.daylight > 0.35;
    reedStem(ctx, x, y, size, lean, lit ? PALETTE.reed : '#293B37', i % 3 === 0);
  }
  ctx.restore();
}

export function drawBuoy(ctx, time, near, sky) {
  const x = near ? 1015 : 917;
  const y = (near ? 474 : 402) + Math.sin(time * 1.95) * (near ? 3 : 1.4);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(near ? 1 : 0.58, near ? 1 : 0.58);
  ctx.beginPath();
  ctx.ellipse(0, 4, 37 + Math.sin(time * 2) * 4, 6, 0, 0.06, Math.PI * 0.98);
  ctx.strokeStyle = '#A6D7BD83';
  ctx.stroke();
  ctx.rotate(Math.sin(time * 1.42) * 0.065);
  const hull = ctx.createLinearGradient(0, -12, 0, 11);
  hull.addColorStop(0, '#D18B62');
  hull.addColorStop(0.48, '#9D5645');
  hull.addColorStop(1, '#432E36');
  polygon(ctx, [[-24, -3], [-15, -13], [16, -13], [25, -3], [19, 6], [-16, 8]], hull);
  ctx.strokeStyle = '#472F34';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-13, -11);
  ctx.lineTo(-6, -48);
  ctx.lineTo(7, -48);
  ctx.lineTo(14, -11);
  ctx.moveTo(-9, -33);
  ctx.lineTo(10, -33);
  ctx.stroke();
  polygon(ctx, [[-11, -47], [0, -56], [11, -47]], PALETTE.jettyDark);
  ctx.save();
  ctx.translate(1, -45);
  ctx.rotate(Math.sin(time * 2.6) * 0.13);
  polygon(ctx, [[-3, 3], [3, 3], [5, 12], [-5, 12]], sky.daylight < 0.35 ? PALETTE.lantern : '#D3A26A');
  ctx.fillStyle = PALETTE.jettyDark;
  ctx.fillRect(-1, 12, 2, 3);
  ctx.restore();
  ctx.restore();
}

export function drawLantern(ctx, minute, sky) {
  const x = 143;
  const y = 455;
  const lit = minute >= TIMING.lanternOn;
  ctx.save();
  ctx.strokeStyle = PALETTE.jettyDark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - 20, y + 105);
  ctx.lineTo(x - 23, y - 20);
  ctx.quadraticCurveTo(x - 14, y - 34, x + 2, y - 22);
  ctx.lineTo(x + 2, y - 12);
  ctx.stroke();
  if (lit) {
    const glow = ctx.createRadialGradient(x, y, 3, x, y, 76);
    glow.addColorStop(0, PALETTE.lantern + 'BD');
    glow.addColorStop(1, PALETTE.lantern + '00');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 76, y - 76, 152, 152);
  }
  polygon(ctx, [[x - 8, y - 10], [x + 8, y - 10], [x + 7, y + 10], [x - 7, y + 10]],
    lit ? PALETTE.sun : (sky.daylight > 0.4 ? '#BA926D' : '#605550'));
  ctx.strokeStyle = '#302630';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 8, y - 10, 16, 20);
  ctx.beginPath();
  ctx.moveTo(x, y - 10);
  ctx.lineTo(x, y + 10);
  ctx.stroke();
  polygon(ctx, [[x - 11, y - 10], [x, y - 17], [x + 11, y - 10]], '#302630');
  ctx.restore();
}

export function drawFarReeds(ctx, mark, time) {
  ctx.save();
  const first = mark === 'reeds' ? 1005 : 1120;
  ctx.globalAlpha = 0.65;
  for (let x = first; x < STAGE.width + 12; x += 5) {
    const height = 5 + (x * 13 % 19);
    reedStem(ctx, x, STAGE.waterY + 1, height, Math.sin(time + x) * 3 + 4, PALETTE.reed, x % 3 === 0);
  }
  if (mark === 'reeds') {
    ctx.translate(first + 26, STAGE.waterY - 6);
    ctx.strokeStyle = PALETTE.jettyDark;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(1, -12);
    ctx.moveTo(5, 3);
    ctx.lineTo(4, -12);
    ctx.stroke();
    polygon(ctx, [[-9, -10], [-2, -17], [8, -16], [12, -24], [10, -32], [15, -36], [25, -35], [17, -33],
      [15, -29], [18, -23], [13, -14], [8, -10], [1, -9]], PALETTE.jettyDark);
  }
  ctx.restore();
}

export { drawScene as drawJettyLantern };
export { drawFarShore as drawFarHills } from './water.js';

export function rodTip(mark, aim) {
  const grip = rodGrip(mark);
  const angle = Math.max(-0.82, Math.min(-0.21, Math.atan2(aim.y - grip.y, aim.x - grip.x)));
  return { x: grip.x + Math.cos(angle) * 132, y: grip.y + Math.sin(angle) * 132 };
}

function rodGrip(mark) {
  return { x: mark === 'deep' ? 219 : 211, y: 526 };
}

function reedStem(ctx, x, y, height, lean, color, seedHead) {
  ctx.strokeStyle = color;
  ctx.lineWidth = height > 32 ? 1.55 : 0.95;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + lean * 0.16, y - height * 0.52, x + lean, y - height);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x + lean * 0.18, y - height * 0.42);
  ctx.quadraticCurveTo(x + 9, y - height * 0.59, x + 14 + lean * 0.62, y - height * 0.66);
  ctx.quadraticCurveTo(x + 7, y - height * 0.46, x + lean * 0.18, y - height * 0.42);
  ctx.fill();
  if (seedHead) {
    ctx.fillStyle = PALETTE.jettyDark;
    ctx.beginPath();
    ctx.ellipse(x + lean, y - height, 1.4 + height * 0.012, 2 + height * 0.039, 0.25, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMooringPost(ctx, x, y, height) {
  polygon(ctx, [[x - 8, y], [x - 8, y - height], [x + 5, y - height + 2], [x + 5, y - 3]], PALETTE.jettyDark);
  polygon(ctx, [[x - 8, y - height], [x - 2, y - height - 4], [x + 11, y - height - 2], [x + 5, y - height + 2]], PALETTE.jettyWood);
  polygon(ctx, [[x + 5, y - 3], [x + 5, y - height + 2], [x + 11, y - height - 2], [x + 11, y - 6]], '#35292D');
  ctx.fillStyle = '#C49B6F';
  for (let i = 0; i < 3; i++) ctx.fillRect(x - 8, y - height + 13 + i * 3, 18, 1.3);
}

function polygon(ctx, points, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath();
  ctx.fill();
}

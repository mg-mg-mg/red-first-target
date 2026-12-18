import { GAME_TITLE, PALETTE, STAGE, TIMING } from './config.js';
import { createState, stepGame } from './state.js';
import { bindInput, readIntent } from './input.js';
import { unlockAudio } from './audio.js';
import { skyAt } from './dayclock.js';
import {
  drawSky, drawSunMoon, drawFarShore, drawWaterSurface, drawReflection,
  drawDeepWater, drawRipples, drawVignette,
} from './water.js';
import { drawScene } from './scene.js';
import { drawFloatLine } from './cast.js';
import { drawFishSilhouette } from './fish.js';
import { drawFight } from './fight.js';
import { drawBreach, drawCatchCard, pushBreachCamera } from './landing.js';
import { drawHud, drawPanels } from './ui.js';
import { applyShot } from './shots.js';

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const query = new URLSearchParams(window.location.search);
const state = createState(seedFromUrl());
applyShot(state, query.get('shot'));
// Development hook for the browser playtest.
window.__kelpline = state;

let view;
let last;
canvas.style.cssText += ';position:fixed;inset:0;width:100vw;height:100vh';
window.__frames = 0;
resize();
window.addEventListener('resize', resize);
bindInput(canvas, getView, startAudio);
window.addEventListener('pointerdown', startAudio, { once: true });
window.addEventListener('keydown', startAudio, { once: true });
requestAnimationFrame(frame);

function seedFromUrl() {
  const raw = query.get('seed') ?? '';
  const seed = Number(raw);
  return /^[+-]?\d+$/.test(raw) && Number.isSafeInteger(seed) ? seed : 1;
}

function startAudio() {
  unlockAudio(state);
  if (state.audio) {
    window.removeEventListener('pointerdown', startAudio);
    window.removeEventListener('keydown', startAudio);
  }
}

function getView() {
  return view;
}

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const dpr = window.devicePixelRatio;
  const scale = Math.min(w / STAGE.width, h / STAGE.height);
  const left = (w - STAGE.width * scale) / 2;
  const top = (h - STAGE.height * scale) / 2;
  view = { scale, left, top, dpr };
  canvas.width = Math.round(dpr * w);
  canvas.height = Math.round(dpr * h);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * left, dpr * top);
}

function frame(t) {
  const dt = Math.min((t - (last ?? t)) / 1000, TIMING.maxStep);
  last = t;
  const intent = readIntent();
  if (!state.shot) stepGame(state, intent, dt);
  drawFrame();
  window.__frames++;
  requestAnimationFrame(frame);
}

function drawFrame() {
  const { phase, minute, ui: { time } } = state;
  const sky = skyAt(minute);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, STAGE.width, STAGE.height);
  ctx.clip();
  ctx.save();
  if (phase === 'landing') pushBreachCamera(ctx, state);
  drawSky(ctx, sky, time);
  drawSunMoon(ctx, sky);
  drawFarShore(ctx, sky);
  drawWaterSurface(ctx, sky, time);
  drawReflection(ctx, sky, time);
  drawDeepWater(ctx, sky);
  drawRipples(ctx, state);
  if (phase === 'wait' || phase === 'strike' || phase === 'fight') drawFishSilhouette(ctx, state);
  if (state.cast || state.fight) drawFloatLine(ctx, state);
  drawScene(ctx, state, sky);
  if (phase === 'landing') drawBreach(ctx, state);
  ctx.restore();
  if (phase === 'landing') {
    drawCatchCard(ctx, state);
  } else if (phase === 'title') {
    drawTitle();
  }
  if (phase === 'fight') drawFight(ctx, state);
  drawHud(ctx, state);
  drawPanels(ctx, state);
  drawVignette(ctx);
  ctx.restore();
}

function drawTitle() {
  const x = STAGE.width / 2;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 108px Georgia, serif';
  ctx.fillText(GAME_TITLE, x, 173);
  ctx.font = 'italic 29px Georgia, serif';
  ctx.fillText('a day on Hookwater Bay', x, 214);
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillText('Click or press Enter to start', x, 266);
  ctx.fillStyle = PALETTE.paper;
  ctx.shadowColor = PALETTE.ink;
  ctx.shadowBlur = 5;
  ctx.font = 'small-caps 600 18px system-ui, sans-serif';
  ctx.fillText('Hold mouse or Space to cast and reel  ·  Click or press Enter to strike', x, 749);
  ctx.restore();
}

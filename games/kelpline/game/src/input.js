import { STAGE } from './config.js';

export function bindInput(canvas, getView, onClick) {
  let capture = null;
  let space = false;

  canvas.addEventListener('pointermove', (event) => {
    if (capture !== null && event.pointerId !== capture) return;
    pointer = eventPoint(event, getView(), capture !== null);
  });
  canvas.addEventListener('pointerleave', () => {
    if (capture === null) pointer = null;
  });
  canvas.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || capture !== null) return;
    const point = eventPoint(event, getView(), false);
    if (!point) return;
    event.preventDefault();
    pointer = point;
    capture = event.pointerId;
    canvas.setPointerCapture(capture);
    onClick();
    if (!space) onStrike();
  });
  canvas.addEventListener('pointerup', (event) => {
    if (event.pointerId !== capture || event.button !== 0) return;
    pointer = eventPoint(event, getView(), true);
    releasePointer(canvas, capture);
    capture = null;
    if (!space) onRelease();
  });

  function cancel() {
    releasePointer(canvas, capture);
    capture = null;
    space = false;
    pointer = null;
    if (held || queue.length) {
      queue.length = 0;
      held = false;
      queue.push({ ...idleIntent(), cancelled: true });
    }
  }

  for (const name of ['pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(name, (event) => {
      if (event.pointerId === capture) cancel();
    });
  }

  window.addEventListener('keydown', (event) => {
    const key = event.code;
    if (!KEYS.has(key) || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    if (event.repeat) return;
    if (key === 'Space' || key === 'Enter') onClick();
    if (key === 'Space') {
      space = true;
      if (capture === null) onStrike(['Space']);
    } else {
      if (key.startsWith('Arrow')) pointer = null;
      queue.push({ ...idleIntent(), keys: [key] });
    }
  });
  window.addEventListener('keyup', (event) => {
    if (event.code !== 'Space' || !space) return;
    event.preventDefault();
    space = false;
    if (capture === null) onRelease();
  });
  window.addEventListener('blur', cancel);
}

export function stagePoint(clientX, clientY, view) {
  if (view.scale <= 0) return null;
  const x = (clientX - view.left) / view.scale;
  const y = (clientY - view.top) / view.scale;
  return x >= 0 && x < STAGE.width && y >= 0 && y < STAGE.height ? { x, y } : null;
}

export function readIntent() {
  // Leave the next edge queued so one phase sees each input, including a tap between frames.
  return queue.shift() ?? idleIntent();
}

function releasePointer(canvas, id) {
  if (id !== null && canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
}

function onStrike(keys = []) {
  held = true;
  queue.push({ ...idleIntent(), pressed: true, keys });
}

function onRelease() {
  held = false;
  queue.push({ ...idleIntent(), released: true });
}

function eventPoint(event, view, captured) {
  const point = stagePoint(event.clientX, event.clientY, view);
  if (point || !captured || view.scale <= 0) return point;
  return {
    x: Math.min(STAGE.width, Math.max(0, (event.clientX - view.left) / view.scale)),
    y: Math.min(STAGE.height, Math.max(0, (event.clientY - view.top) / view.scale)),
  };
}

function idleIntent() {
  return { pointer, held, pressed: false, released: false, keys: [], cancelled: false };
}

const KEYS = new Set([
  'Enter', 'Space', 'Tab', 'KeyL', 'Escape', 'Digit1', 'Digit2', 'Digit3',
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
]);
const queue = [];
let pointer = null;
let held = false;

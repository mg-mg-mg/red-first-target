import { H, LAYOUT, W } from './config.js';

const attachments = new WeakMap();

export function toCanvas(canvas, clientX, clientY) {
  const { left, top, width, height } = canvas.getBoundingClientRect();
  const x = clientX - left;
  const y = clientY - top;
  if (canvas.ownerDocument?.defaultView?.getComputedStyle(canvas).objectFit === 'contain') {
    const scale = Math.min(width / W, height / H);
    return { x: (x - (width - W * scale) / 2) / scale, y: (y - (height - H * scale) / 2) / scale };
  }
  return { x: x * W / width, y: y * H / height };
}

export function attachInput(canvas, run, handlers) {
  if (attachments.has(canvas)) return attachments.get(canvas);
  const controller = new AbortController();
  const options = { signal: controller.signal };
  let heldPointer;
  let tap;

  function click(x, y) {
    // shortcut: one-parameter callbacks receive the legacy point, remove once main uses two coordinates
    if (handlers.click.length === 1) handlers.click({ x, y });
    else handlers.click(x, y);
  }

  function moveLoupe(x, y) {
    if (!run.loupe?.on) return;
    for (const panel of ['left', 'right']) {
      const rect = LAYOUT[panel];
      if (x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h) {
        Object.assign(run.loupe, { x, y, panel });
        return;
      }
    }
  }

  function releaseLoupe() {
    if (heldPointer === undefined) return;
    heldPointer = undefined;
    handlers.loupe(false);
  }

  function movedPastTap({ clientX, clientY }) {
    return Math.hypot(clientX - tap.clientX, clientY - tap.clientY) > 12;
  }

  canvas.addEventListener('pointerdown', (event) => {
    const { button, pointerId, pointerType, clientX, clientY } = event;
    const { x, y } = toCanvas(canvas, clientX, clientY);
    if (button === 2) {
      heldPointer = pointerId;
      handlers.loupe(true);
      moveLoupe(x, y);
    } else if (button === 0 && pointerType === 'touch') {
      if (event.isPrimary) tap = { pointerId, clientX, clientY };
    } else if (button === 0) {
      click(x, y);
    }
  }, options);

  canvas.addEventListener('pointermove', (event) => {
    if (heldPointer === event.pointerId && event.button === 2 && !(event.buttons & 2)) releaseLoupe();
    if (tap?.pointerId === event.pointerId && movedPastTap(event)) tap = undefined;
    const { x, y } = toCanvas(canvas, event.clientX, event.clientY);
    moveLoupe(x, y);
  }, options);

  window.addEventListener('pointerup', (event) => {
    if (heldPointer === event.pointerId) releaseLoupe();
    if (tap?.pointerId !== event.pointerId) return;
    const isTap = !movedPastTap(event);
    tap = undefined;
    if (isTap) {
      const { x, y } = toCanvas(canvas, event.clientX, event.clientY);
      click(x, y);
    }
  }, options);
  window.addEventListener('pointercancel', ({ pointerId }) => {
    if (heldPointer === pointerId) releaseLoupe();
    if (tap?.pointerId === pointerId) tap = undefined;
  }, options);
  window.addEventListener('blur', () => {
    tap = undefined;
    releaseLoupe();
  }, options);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault(), options);

  const keys = new Map([
    ['h', handlers.hint], ['m', () => { if (heldPointer === undefined) handlers.loupe(!run.loupe?.on); }],
    [' ', handlers.pause], ['escape', handlers.pause],
    ['r', handlers.restart], ['n', handlers.next],
    ['enter', () => { if (run.phase === 'intro') click(W / 2, H / 2); }],
  ]);
  window.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const action = keys.get(event.key.toLowerCase());
    if (!action) return;
    event.preventDefault();
    if (!event.repeat) action.call(handlers);
  }, options);

  function detach() {
    if (attachments.get(canvas) !== detach) return;
    controller.abort();
    attachments.delete(canvas);
    releaseLoupe();
  }
  attachments.set(canvas, detach);
  return detach;
}

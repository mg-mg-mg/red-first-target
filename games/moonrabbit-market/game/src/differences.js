import { LAYOUT, TUNING } from './config.js';

export const KIND_LABEL = {
  missing: 'Missing', recolored: 'Recolored', moved: 'Moved',
  flipped: 'Flipped', rescaled: 'Rescaled', added: 'Added',
};

function findChild(primitive, id) {
  const children = primitive.children;
  if (!children) return undefined;
  const direct = children.find((child) => child.id === id);
  if (direct) return direct;
  for (const child of children) {
    const match = findChild(child, id);
    if (match) return match;
  }
}

export function applyKind(primitive, { kind, params = {} }) {
  const copy = structuredClone(primitive);
  const p = params.child && copy.kind === 'group' ? findChild(copy, params.child) : copy;
  if (!p) return copy;

  switch (kind) {
    case 'recolored':
      if (p.fill != null && p.stroke === p.fill) p.stroke = params.fill;
      p.fill = params.fill;
      break;
    case 'moved':
      p.x = (p.x ?? 0) + (params.dx ?? 0);
      p.y = (p.y ?? 0) + (params.dy ?? 0);
      break;
    case 'flipped':
      // The painter mirrors around the bounds centre using the original anchor.
      p.flipX = true;
      break;
    case 'rescaled': {
      const { scale } = params;
      if (p.kind === 'rect') {
        p.x += p.w * (1 - scale) / 2;
        p.y += p.h * (1 - scale) / 2;
        p.w *= scale;
        p.h *= scale;
        if (p.radius != null) p.radius *= scale;
      } else if (p.kind === 'ellipse') {
        p.rx *= scale;
        p.ry *= scale;
      } else if (p.kind === 'glow') {
        p.radius *= scale;
      } else {
        p.scale = (p.scale ?? 1) * scale;
      }
      break;
    }
  }
  return copy;
}

export function hitTest(scene, run, px, py, rect) {
  const x = px - rect.x;
  const y = py - rect.y;
  if (x < 0 || x >= rect.w || y < 0 || y >= rect.h) return null;

  let nearest = null;
  let bestDistance = Infinity;
  for (const diff of scene.differences) {
    if (run.found.includes(diff.id)) continue;
    const distance = Math.hypot(x - diff.x, y - diff.y);
    if (distance <= Math.max(diff.r, TUNING.findTolerance) && distance < bestDistance) {
      nearest = diff;
      bestDistance = distance;
    }
  }
  return nearest;
}

export function resolveFind(run, diff) {
  const { comboWindowMs, comboBonusSec } = TUNING;
  const gap = run.comboTimerMs > 0 ? comboWindowMs - run.comboTimerMs : Infinity;
  run.found.push(diff.id);
  run.lastGain = 100 * run.multiplier + Math.max(0, Math.round(run.clockMs / 1000));
  run.score += run.lastGain;
  run.comboTimerMs = comboWindowMs;
  run.combo += 1;
  run.multiplier = Math.min(5, 1 + Math.floor(run.combo / 2));
  if (gap < comboWindowMs) run.clockMs += comboBonusSec * 1000;
  return { gap, score: run.score };
}

export function auditScene(scene) {
  const { differences } = scene;
  const issues = [];
  const index = scene.index ?? Number(scene.subtitle?.split('/')[0]);
  const expected = [5, 6, 7, 8, 9][index - 1];
  if (expected === undefined) {
    issues.push({ rule: 'count', detail: 'Expected a scene index from 1 through 5' });
  } else if (differences.length !== expected) {
    issues.push({ rule: 'count', detail: `Scene ${index}: expected ${expected} differences, found ${differences.length}` });
  }

  const kinds = new Set(differences.map(({ kind }) => kind).filter((kind) => Object.hasOwn(KIND_LABEL, kind)));
  if (kinds.size < 4) issues.push({ rule: 'kinds', detail: `Expected at least 4 kinds, found ${kinds.size}` });

  // shortcut: an authored flag identifies the warm-up, use playtest timings when available.
  const warmups = differences.filter((diff) => diff.warmup === true).length;
  if (warmups !== 1) issues.push({ rule: 'warmup', detail: `Expected one designated warm-up, found ${warmups}` });

  const { w, h } = LAYOUT.left;
  for (const [i, diff] of differences.entries()) {
    const { id, kind, r, x, y } = diff;
    if (!Object.hasOwn(KIND_LABEL, kind)) issues.push({ rule: 'kind', detail: `${id}: unknown kind ${kind}` });
    if (!(r >= 26 && r <= 90)) issues.push({ rule: 'radius', detail: `${id}: radius ${r} is outside 26–90 px` });
    if (!(x >= 16 && x <= w - 16 && y >= 16 && y <= h - 16)) {
      issues.push({ rule: 'margin', detail: `${id}: centre is outside the panel's 16 px inset` });
    }
    for (let j = 0; j < i; j++) {
      const other = differences[j];
      const distance = Math.hypot(x - other.x, y - other.y);
      if (distance < 60) issues.push({ rule: 'spacing', detail: `${id} and ${other.id} are less than 60 px apart` });
      // shortcut: overlapping hit circles stand in for adjacency, use object bounds if scenes provide them.
      if (kind === other.kind && distance < Math.max(r, TUNING.findTolerance) + Math.max(other.r, TUNING.findTolerance)) {
        issues.push({ rule: 'adjacent-kind', detail: `${id} and ${other.id} are adjacent ${KIND_LABEL[kind]} differences` });
      }
    }
  }
  return issues;
}

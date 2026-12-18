import { makeRng, PALETTE } from './config.js';
import { applyKind } from './differences.js';

const paths = new Map();
let grain;

function pathGeometry(d) {
  if (!paths.has(d)) paths.set(d, { outline: new Path2D(d) });
  return paths.get(d);
}

// Bounds of a path's own points, walked from its data string: enough for mirroring a shape
// about its centre and for choosing its stroke width, and it needs no DOM and no namespace.
function pathBounds(d) {
  const geometry = pathGeometry(d);
  if (!geometry.bounds) {
    const tokens = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)/g) ?? [];
    let i = 0;
    let cmd = '';
    let x = 0;
    let y = 0;
    let startX = 0;
    let startY = 0;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    const reach = (px, py) => {
      if (px < minX) minX = px;
      if (py < minY) minY = py;
      if (px > maxX) maxX = px;
      if (py > maxY) maxY = py;
    };
    const take = () => Number(tokens[i++]);
    while (i < tokens.length) {
      if (/^[a-zA-Z]$/.test(tokens[i])) cmd = tokens[i++];
      if (!cmd) break;
      const rel = cmd === cmd.toLowerCase();
      const letter = cmd.toUpperCase();
      if (letter === 'Z') {
        x = startX;
        y = startY;
        reach(x, y);
        continue;
      }
      if (letter === 'H') {
        const v = take();
        x = rel ? x + v : v;
        reach(x, y);
        continue;
      }
      if (letter === 'V') {
        const v = take();
        y = rel ? y + v : v;
        reach(x, y);
        continue;
      }
      const pairs = letter === 'M' || letter === 'L' ? 1 : letter === 'T' ? 1 : letter === 'C' ? 3 : 2;
      if (!'MLTQSC'.includes(letter)) {
        i++;
        continue;
      }
      for (let k = 0; k < pairs; k++) {
        const px = take();
        const py = take();
        const ax = rel ? x + px : px;
        const ay = rel ? y + py : py;
        reach(ax, ay);
        if (k === pairs - 1) {
          x = ax;
          y = ay;
          if (letter === 'M') {
            startX = ax;
            startY = ay;
            cmd = rel ? 'l' : 'L';
          }
        }
      }
    }
    geometry.bounds = { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
  }
  return geometry.bounds;
}

function pointBounds(points) {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}

function bounds(ctx, p) {
  const { x = 0, y = 0, kind } = p;
  switch (kind) {
    case 'group':
      return pointBounds(p.children.flatMap((child) => {
        const { x, y, width, height } = bounds(ctx, child);
        return [[x, y], [x + width, y + height]];
      }));
    case 'rect':
      return { x, y, width: p.w, height: p.h };
    case 'ellipse':
      return { x: x - p.rx, y: y - p.ry, width: p.rx * 2, height: p.ry * 2 };
    case 'glow':
      return { x: x - p.radius, y: y - p.radius, width: p.radius * 2, height: p.radius * 2 };
    case 'poly': {
      const box = pointBounds(p.points);
      return { ...box, x: x + box.x, y: y + box.y };
    }
    case 'path': {
      const box = pathBounds(p.d);
      return { x: x + box.x, y: y + box.y, width: box.width, height: box.height };
    }
    case 'text': {
      ctx.save();
      textStyle(ctx, p);
      const metric = ctx.measureText(p.str);
      ctx.restore();
      return { x: x - metric.actualBoundingBoxLeft, y: y - metric.actualBoundingBoxAscent,
        width: metric.actualBoundingBoxLeft + metric.actualBoundingBoxRight,
        height: metric.actualBoundingBoxAscent + metric.actualBoundingBoxDescent };
    }
  }
}

function textStyle(ctx, p) {
  ctx.font = `${p.weight ?? 600} ${p.size}px system-ui, sans-serif`;
  ctx.textAlign = p.align ?? 'left';
  ctx.textBaseline = 'alphabetic';
}

function outlineFor(p) {
  const { kind, x = 0, y = 0 } = p;
  if (kind === 'path') return pathGeometry(p.d).outline;
  const outline = new Path2D();
  if (kind === 'rect') {
    outline.roundRect(x, y, p.w, p.h, p.radius ?? 0);
  } else if (kind === 'ellipse') {
    outline.ellipse(x, y, p.rx, p.ry, 0, 0, Math.PI * 2);
  } else if (p.points.length) {
    outline.moveTo(...p.points[0]);
    for (const point of p.points.slice(1)) outline.lineTo(...point);
    outline.closePath();
  }
  return outline;
}

function drawShape(ctx, p, fill) {
  const outline = outlineFor(p);
  const width = p.strokeWidth ?? (p.kind === 'path' &&
    Math.max(pathBounds(p.d).width, pathBounds(p.d).height) < 30 ? 2 : 3);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill(outline);
  }
  if (p.stroke && width > 0) {
    if (fill) {
      ctx.save();
      ctx.clip(outline);
      ctx.translate(0, width / 2 + 1);
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#fff3db55';
      ctx.stroke(outline);
      ctx.restore();
    }
    ctx.strokeStyle = p.stroke;
    ctx.lineWidth = width;
    ctx.stroke(outline);
  }
}

function paintList(ctx, primitives, inheritedFill) {
  for (const p of primitives.slice().sort((a, b) => (a.z ?? 0) - (b.z ?? 0))) {
    const { kind, x = 0, y = 0, rotation = 0, alpha = 1, scale = 1 } = p;
    const mirrored = p.flipX || p.flipped;
    const fill = p.fill === undefined ? inheritedFill : p.fill;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.lineJoin = 'round';
    if (kind === 'group') ctx.translate(x, y);
    if (rotation || mirrored || scale !== 1) {
      const box = bounds(ctx, kind === 'group' ? { ...p, x: 0, y: 0 } : p);
      const cx = box.x + box.width / 2;
      const cy = box.y + box.height / 2;
      ctx.translate(cx, cy);
      if (rotation) ctx.rotate(rotation);
      ctx.scale(mirrored ? -scale : scale, scale);
      ctx.translate(-cx, -cy);
    }
    if (kind === 'group') {
      paintList(ctx, p.children, fill);
    } else if (kind === 'text') {
      textStyle(ctx, p);
      if (p.stroke && p.strokeWidth !== 0) {
        ctx.lineWidth = p.strokeWidth ?? 2;
        ctx.strokeStyle = p.stroke;
        ctx.strokeText(p.str, x, y);
      }
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fillText(p.str, x, y);
      }
    } else if (kind === 'glow') {
      const light = ctx.createRadialGradient(x, y, 0, x, y, p.radius);
      light.addColorStop(0, fill);
      light.addColorStop(1, 'transparent');
      ctx.fillStyle = light;
      ctx.fillRect(x - p.radius, y - p.radius, 2 * p.radius, 2 * p.radius);
    } else {
      if (kind === 'poly' || kind === 'path') ctx.translate(x, y);
      drawShape(ctx, p, fill);
    }
    ctx.restore();
  }
}

export function paintPrimitives(ctx, primitives) {
  paintList(ctx, primitives);
}

function updateTarget(list, target, change) {
  const index = list.findIndex((p) => p.id === target);
  if (index !== -1) {
    const result = list.slice();
    const changed = change(list[index]);
    if (changed) result[index] = changed;
    else result.splice(index, 1);
    return result;
  }
  for (const [index, p] of list.entries()) {
    if (p.kind !== 'group') continue;
    const children = updateTarget(p.children, target, change);
    if (children === p.children) continue;
    const result = list.slice();
    result[index] = { ...p, children };
    return result;
  }
  return list;
}

export function applyMutations(primitives, differences) {
  let result = primitives.slice();
  for (const diff of differences) {
    const { kind, target, params = {} } = diff;
    if (kind === 'added') {
      result.push({ ...structuredClone(params.primitive), z: params.z });
      continue;
    }
    const change = (p) => kind === 'missing' ? null : applyKind(p, diff);
    result = updateTarget(result, target, (p) => {
      if (!params.child || p.kind !== 'group') return change(p);
      const copy = structuredClone(p);
      copy.children = updateTarget(copy.children, params.child, (child) =>
        kind === 'missing' ? null : applyKind(child, { ...diff, target: child.id, params: { ...params, child: undefined } }));
      return copy;
    });
  }
  return result;
}

function grainTile() {
  if (!grain) {
    grain = document.createElement('canvas');
    grain.width = grain.height = 64;
    const ctx = grain.getContext('2d');
    const pixels = ctx.createImageData(64, 64);
    const rng = makeRng(0x4d4f4f4e);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const shade = rng() < .5 ? 0 : 255;
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = shade;
      pixels.data[i + 3] = 255;
    }
    ctx.putImageData(pixels, 0, 0);
  }
  return grain;
}

export function paintScene(ctx, scene, rect, withDifferences) {
  const { x, y, w, h } = rect;
  ctx.save();
  ctx.translate(x, y);
  const edge = new Path2D();
  edge.roundRect(0, 0, w, h, 8);

  ctx.save();
  ctx.fillStyle = PALETTE.ink;
  ctx.shadowColor = '#0e0a2077';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;
  ctx.fill(edge);
  ctx.restore();

  ctx.save();
  ctx.clip(edge);
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, scene.palette.sky);
  sky.addColorStop(.62, scene.palette.far);
  sky.addColorStop(1, scene.palette.mid);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  paintPrimitives(ctx, withDifferences ? applyMutations(scene.primitives, scene.differences) : scene.primitives);

  ctx.globalAlpha *= .05;
  ctx.fillStyle = ctx.createPattern(grainTile(), 'repeat');
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  const frame = new Path2D();
  frame.roundRect(1, 1, w - 2, h - 2, 7);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.stroke(frame);
  const highlight = new Path2D();
  highlight.roundRect(2.5, 2.5, w - 5, h - 5, 5.5);
  ctx.strokeStyle = '#f6efe345';
  ctx.lineWidth = 1;
  ctx.stroke(highlight);
  ctx.restore();
}

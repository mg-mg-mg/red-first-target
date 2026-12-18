import { PALETTE } from './config.js';

const OUTLINE = '#1b1436';
const { bone, amber, mint, magenta } = PALETTE;

function shape(id, kind, fill, o, span) {
  const { stroke = OUTLINE, strokeWidth = span == null ? undefined : span < 30 ? 2 : 3,
    alpha, z = 0, rotation } = o;
  return { id, kind, fill, stroke, strokeWidth, alpha, z, rotation };
}

export function box(id, x, y, w, h, fill, o = {}) {
  return { ...shape(id, 'rect', fill, o, Math.max(w, h)), x, y, w, h, radius: o.radius };
}

export function ellipse(id, cx, cy, rx, ry, fill, o = {}) {
  return { ...shape(id, 'ellipse', fill, o, 2 * Math.max(rx, ry)), x: cx, y: cy, rx, ry };
}

export function poly(id, points, fill, o = {}) {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  return { ...shape(id, 'poly', fill, o, span), points };
}

export function path(id, d, fill, o = {}) {
  return { ...shape(id, 'path', fill, o), d };
}

export function text(id, x, y, str, size, fill, o = {}) {
  const { align = 'left', weight = 600, z = 60, alpha, rotation } = o;
  return { id, kind: 'text', x, y, str, size, fill, align, weight, z, alpha, rotation };
}

export function glow(id, cx, cy, r, color, alpha, z) {
  return { id, kind: 'glow', x: cx, y: cy, radius: r, fill: color, alpha, z: z ?? 5 };
}

export function group(id, x, y, children, z = 0) {
  return { id, kind: 'group', x, y, children, z };
}

function prop(id, x, y, fill, children, { z = 40, alpha, rotation }) {
  return { ...group(id, x, y, children, z), fill, alpha, rotation };
}

export function lantern(id, x, y, w, h, glowColor, o = {}) {
  return prop(id, x, y, glowColor, [
    glow('light', w / 2, h * .43, Math.max(w, h) * .82, glowColor, .48),
    box('paper', 0, h * .12, w, h * .65, undefined, { radius: w * .37, z: 6 }),
    path('ribs', `M ${w * .29} ${h * .21} Q ${w * .12} ${h * .45} ${w * .31} ${h * .69}
                  M ${w * .71} ${h * .21} Q ${w * .88} ${h * .45} ${w * .69} ${h * .69}`,
    null, { stroke: '#9c4e57', strokeWidth: 1, alpha: .65, z: 7 }),
    box('cap', w * .26, 0, w * .48, h * .16, '#42305c', { radius: 2, z: 8 }),
    box('base', w * .28, h * .73, w * .44, h * .12, '#42305c', { radius: 2, z: 8 }),
    path('tassel', `M ${w / 2} ${h * .85} v ${h * .09}`, null, { strokeWidth: 2, z: 8 }),
    box('fringe', w * .43, h * .91, w * .14, h * .11, '#e76582', { radius: 2, z: 8 }),
  ], o);
}

export function bunny(id, x, y, scale, bodyColor, o = {}) {
  const at = (x, y) => `${x * scale} ${y * scale}`;
  const children = [
    ellipse('tail', -12 * scale, -11 * scale, 6 * scale, 5 * scale, bone),
    path('body', `M ${at(-10, 0)} Q ${at(-18, -2)} ${at(-14, -12)}
      Q ${at(-13, -21)} ${at(-9, -25)} Q ${at(-17, -32)} ${at(-9, -39)}
      Q ${at(-16, -55)} ${at(-10, -57)} Q ${at(-4, -58)} ${at(-2, -42)}
      L ${at(2, -42)} Q ${at(4, -62)} ${at(10, -58)} Q ${at(15, -56)} ${at(9, -40)}
      Q ${at(21, -35)} ${at(15, -26)} Q ${at(12, -23)} ${at(8, -22)}
      Q ${at(16, -15)} ${at(16, -5)} Q ${at(17, 0)} ${at(10, 0)} Z`, undefined),
    ellipse('belly', 5 * scale, -12 * scale, 7 * scale, 8 * scale, o.belly ?? bone, { stroke: null }),
    ellipse('eye', 10 * scale, -33 * scale, 1.8 * scale, 2.2 * scale, OUTLINE, { stroke: null }),
    ellipse('cheek', 12.5 * scale, -28.5 * scale, 2.6 * scale, 1.3 * scale, '#ed93a8', { stroke: null }),
  ];
  if (o.prop) children.push(o.prop);
  return prop(id, x, y, bodyColor, children, o);
}

export function stall(id, x, y, w, h, awning, o = {}) {
  const children = [
    box('back', w * .08, h * .27, w * .84, h * .58, '#33274e', { radius: 3 }),
    box('left-post', w * .09, h * .18, w * .07, h * .74, '#b37072'),
    box('right-post', w * .84, h * .18, w * .07, h * .74, '#b37072'),
    box('counter-front', w * .08, h * .65, w * .84, h * .35, '#684167', { radius: 4 }),
    box('counter-panel', w * .15, h * .73, w * .7, h * .19, '#885776', { radius: 4 }),
    box('counter', w * .025, h * .58, w * .95, h * .09, '#dc9e83', { radius: 3 }),
  ];
  for (let i = 0; i < 7; i++) {
    const left = i / 7;
    const right = (i + 1) / 7;
    children.push(poly(`stripe-${i}`, [
      [w * (.08 + .84 * left), 0], [w * (.08 + .84 * right), 0],
      [w * right, h * .28], [w * (left + right) / 2, h * .33], [w * left, h * .28],
    ], i % 2 ? bone : undefined, { strokeWidth: 2 }));
  }
  return prop(id, x, y, awning, children, o);
}

export function arch(id, x, y, w, h, color, o = {}) {
  return prop(id, x, y, color, [
    poly('left-pillar', [[w * .22, h * .12], [w * .34, h * .12], [w * .32, h], [w * .17, h]], undefined),
    poly('right-pillar', [[w * .66, h * .12], [w * .78, h * .12], [w * .83, h], [w * .68, h]], undefined),
    box('left-foot', w * .155, h * .86, w * .18, h * .14, '#473354', { radius: 3 }),
    box('right-foot', w * .665, h * .86, w * .18, h * .14, '#473354', { radius: 3 }),
    box('beam', w * .11, h * .29, w * .78, h * .095, undefined, { radius: 4 }),
    poly('roof', [[0, 0], [w * .21, h * .055], [w * .79, h * .055], [w, 0],
      [w * .965, h * .13], [w * .79, h * .165], [w * .21, h * .165], [w * .035, h * .13]], '#412750'),
    box('plaque', w * .445, h * .15, w * .11, h * .25, amber, { radius: 3 }),
    ellipse('seal', w / 2, h * .251, w * .027, h * .038, '#8c4961', { stroke: null }),
  ], o);
}

export function tree(id, x, y, size, color, o = {}) {
  const at = (x, y) => `${x * size} ${y * size}`;
  return prop(id, x, y, color, [
    poly('trunk', [[-size * .085, 0], [-size * .06, -size * .58],
      [size * .05, -size * .58], [size * .1, 0]], '#795370'),
    path('crown', `M ${at(-.4, -.32)} Q ${at(-.57, -.58)} ${at(-.26, -.72)}
      Q ${at(-.26, -1.02)} ${at(.02, -1)} Q ${at(.29, -.98)} ${at(.26, -.74)}
      Q ${at(.58, -.66)} ${at(.43, -.4)} Q ${at(.35, -.23)} ${at(.08, -.31)}
      Q ${at(-.15, -.16)} ${at(-.4, -.32)} Z`, undefined),
    path('branch', `M ${at(.02, -.27)} Q ${at(.02, -.48)} ${at(-.09, -.58)}
      M ${at(.02, -.39)} Q ${at(.12, -.41)} ${at(.17, -.53)}`,
    null, { strokeWidth: 2, alpha: .55 }),
  ], { z: 20, ...o });
}

export function star(id, cx, cy, r, color, o = {}) {
  const points = [
    [cx, cy - r], [cx + .24 * r, cy - .24 * r], [cx + r, cy],
    [cx + .24 * r, cy + .24 * r], [cx, cy + r], [cx - .24 * r, cy + .24 * r],
    [cx - r, cy], [cx - .24 * r, cy - .24 * r],
  ];
  return poly(id, points, color, { z: 10, ...o });
}

export function cloud(id, x, y, w, color, o = {}) {
  const at = (x, y) => `${x * w} ${y * w}`;
  return prop(id, x, y, color, [
    path('cloud', `M ${at(.13, .3)} C ${at(-.04, .3)} ${at(-.03, .13)} ${at(.16, .13)}
      Q ${at(.21, -.03)} ${at(.41, .03)} Q ${at(.57, -.08)} ${at(.71, .07)}
      Q ${at(.89, .03)} ${at(.92, .17)} Q ${at(1.09, .22)} ${at(.94, .3)} Z`, undefined),
    path('wisps', `M ${at(.25, .36)} H ${at(.69, .36).split(' ')[0]}`, null,
      { stroke: color, strokeWidth: 2, alpha: .65 }),
  ], { z: 10, ...o });
}

export function banner(id, x, y, w, h, colors, o = {}) {
  const sag = Math.abs(w) * .055;
  const along = (t) => h * t + 4 * sag * t * (1 - t);
  const children = [
    path('cord', `M 0 0 Q ${w / 2} ${h / 2 + sag * 2} ${w} ${h}`,
      null, { stroke: '#ce9d9c', strokeWidth: 2 }),
  ];
  const count = Math.max(1, Math.round(Math.abs(w) / 28));
  const spacing = w / count;
  for (let i = 0; i < count; i++) {
    const left = (i + .12) / count;
    const right = (i + .88) / count;
    children.push(poly(`flag-${i}`, [
      [left * w, along(left)], [right * w, along(right)],
      [(i + .47) * spacing, along((left + right) / 2) + Math.min(23, Math.abs(spacing) * .85)],
    ], colors[i % colors.length], { strokeWidth: 2 }));
  }
  return prop(id, x, y, undefined, children, o);
}

export function boat(id, x, y, w, h, hull, o = {}) {
  return prop(id, x, y, hull, [
    box('mast', w * .43, 0, w * .034, h * .74, '#b17f82', { radius: 2 }),
    poly('sail', [[w * .49, h * .045], [w * .78, h * .49], [w * .49, h * .54]], bone),
    poly('jib', [[w * .39, h * .2], [w * .23, h * .52], [w * .39, h * .52]], '#e293a7'),
    path('hull', `M 0 ${h * .61} Q ${w * .38} ${h * .76} ${w} ${h * .57}
      Q ${w * .93} ${h * .92} ${w * .8} ${h} H ${w * .19}
      Q ${w * .06} ${h * .86} 0 ${h * .61} Z`, undefined),
    path('trim', `M ${w * .15} ${h * .81} Q ${w * .51} ${h * .91} ${w * .88} ${h * .76}`,
      null, { stroke: bone, strokeWidth: 2, alpha: .7 }),
  ], o);
}

export function drum(id, x, y, w, h, skin, o = {}) {
  return prop(id, x, y, skin, [
    poly('stand', [[w * .26, h * .64], [w * .74, h * .64], [w * .86, h], [w * .14, h]], '#6d4862'),
    path('barrel', `M ${w * .09} ${h * .22} Q ${-w * .07} ${h * .53} ${w * .1} ${h * .72}
      Q ${w / 2} ${h * .95} ${w * .9} ${h * .72}
      Q ${w * 1.07} ${h * .53} ${w * .91} ${h * .22} Z`, '#ab5374'),
    path('laces', `M ${w * .12} ${h * .39} L ${w * .29} ${h * .76} ${w * .49} ${h * .46}
      ${w * .69} ${h * .76} ${w * .87} ${h * .39}`, null, { stroke: '#f3aa80', strokeWidth: 2 }),
    ellipse('skin', w / 2, h * .22, w * .46, h * .21, undefined),
    ellipse('ring', w / 2, h * .22, w * .32, h * .13, null, { stroke: '#aa6a75', strokeWidth: 1 }),
  ], o);
}

export function moonJar(id, x, y, size, o = {}) {
  const at = (x, y) => `${x * size} ${y * size}`;
  return prop(id, x, y, '#51718c', [
    glow('light', size * .5, size * .58, size * .75, mint, .24),
    path('glass', `M ${at(.3, .15)} H ${size * .7} V ${size * .27}
      Q ${at(.9, .35)} ${at(.9, .51)} V ${size * .83}
      Q ${at(.9, 1)} ${at(.72, 1)} H ${size * .28}
      Q ${at(.1, 1)} ${at(.1, .83)} V ${size * .51}
      Q ${at(.1, .35)} ${at(.3, .27)} Z`, undefined, { z: 6 }),
    path('moon', `M ${at(.54, .38)} C ${at(.25, .37)} ${at(.22, .75)} ${at(.47, .81)}
      Q ${at(.66, .84)} ${at(.73, .67)} Q ${at(.44, .69)} ${at(.54, .38)} Z`, amber, { z: 7 }),
    star('spark', size * .67, size * .47, size * .075, bone, { stroke: null, z: 7 }),
    path('shine', `M ${at(.25, .47)} Q ${at(.2, .52)} ${at(.2, .68)}`,
      null, { stroke: mint, strokeWidth: 2, alpha: .8, z: 7 }),
    box('lid', size * .26, 0, size * .48, size * .19, '#ce8d80', { radius: 3, z: 8 }),
    box('label', size * .61, size * .78, size * .23, size * .12, magenta, { radius: 2, z: 8 }),
  ], o);
}

export const KIT = { box, ellipse, poly, path, text, glow, group, lantern, bunny, stall, arch,
  tree, star, cloud, banner, boat, drum, moonJar };

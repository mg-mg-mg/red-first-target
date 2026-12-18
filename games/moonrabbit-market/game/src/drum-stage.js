import { makeRng, PALETTE } from './config.js';
import * as K from './scene-kit.js';

export const meta = { title: 'DRUM STAGE', clockSeconds: 165, diffCount: 8 };

const palette = {
  sky: '#2c1635', far: '#46203f', mid: '#66334f', near: '#8a415a', accent: '#ed785e',
};
const { bone, mint } = PALETTE;

export function build(seed) {
  const rng = makeRng(seed);
  const ground = { stroke: null, z: 0 };
  const far = { z: 10 };
  const mid = { z: 20 };
  const near = { z: 30 };
  const prop = { z: 40 };
  const primitives = [
    K.poly('ds-plaza', [[24, 417], [578, 417], [578, 648], [24, 648]], '#48283f', ground),
    K.poly('ds-stage-shadow', [[197, 474], [555, 474], [579, 633], [127, 633]], '#3c263e', ground),
    K.path('ds-plaza-joints', 'M 181 482 L 92 644 M 533 479 L 573 642 M 24 561 H 571 M 24 607 H 576',
      null, { ...ground, stroke: '#724258', strokeWidth: 3 }),
    K.glow('ds-stage-haze', 363, 302, 204, '#e77a77', .26, 5),
    K.path('ds-skyline', 'M 24 418 V 346 H 49 L 78 313 L 108 346 H 139 V 371 L 183 332 L 223 362 L 261 330 L 300 366 H 474 L 506 333 L 546 353 L 578 328 V 418 Z',
      palette.far, far),
    K.path('ds-wing-roofs', 'M 24 347 H 49 L 78 313 L 108 346 H 131 M 130 373 L 183 332 L 227 365 M 472 368 L 506 333 L 546 353 L 578 328',
      null, { ...far, stroke: '#845268', strokeWidth: 3 }),
    K.box('ds-stage-back', 213, 102, 348, 316, '#57304c', { ...far, radius: 8 }),
    K.path('ds-stage-back-inset', 'M 225 406 V 169 Q 383 99 549 169 V 406 Z',
      '#653652', { ...far, stroke: '#86516a', strokeWidth: 3 }),
    K.path('ds-stage-uprights', 'M 211 90 H 225 V 418 H 211 Z M 551 90 H 565 V 418 H 551 Z',
      '#82475a', far),
    K.path('ds-stage-braces', 'M 214 182 L 258 110 M 561 182 L 517 110',
      null, { ...far, stroke: '#ae6670', strokeWidth: 5 }),
    K.box('ds-curtain-rail', 202, 91, 371, 14, '#bc6e76', { ...mid, radius: 4 }),
  ];

  for (const [i, [x, end, fill]] of [[222, 368, '#a74963'], [260, 335, '#bd5369'], [297, 356, '#a5415b'],
    [334, 325, '#bd5369'], [371, 347, '#aa455e'], [408, 327, '#b95065'],
    [445, 354, '#a44662'], [482, 330, '#b4566b'], [519, 365, '#a64863']].entries()) {
    const tieY = 148 + Math.round(rng() * 14);
    primitives.push(
      K.path(`ds-cloth-${i}`, `M ${x - 20} 102 H ${x + 20} Q ${x + 19} ${tieY - 10} ${x + 9} ${tieY}
        Q ${x + 21} ${end - 92} ${x + 19} ${end} L ${x + 4} ${end - 10} L ${x - 18} ${end}
        Q ${x - 22} ${end - 97} ${x - 9} ${tieY} Q ${x - 20} ${tieY - 14} ${x - 20} 102 Z`,
      fill, mid),
      K.path(`ds-cloth-fold-${i}`, `M ${x - 8} 107 Q ${x - 11} ${tieY - 13} ${x} ${tieY}
        Q ${x - 9} ${end - 108} ${x - 7} ${end - 15}`,
      null, { ...mid, stroke: '#e5848b', strokeWidth: 3, alpha: .6 }),
      K.path(`ds-cloth-tie-${i}`, `M ${x - 13} ${tieY - 4} Q ${x} ${tieY + 1} ${x + 13} ${tieY - 4}
        L ${x + 12} ${tieY + 3} L ${x + 19} ${tieY + 15} L ${x + 8} ${tieY + 10}
        L ${x + 3} ${tieY + 5} L ${x - 14} ${tieY + 3} Z`,
      i % 3 === 0 ? '#a4c6ab' : '#e39a87', { ...mid, strokeWidth: 3 }),
    );
  }

  primitives.push(
    K.poly('ds-spot-left', [[55, 260], [78, 241], [412, 418], [255, 451]], '#ffc0a1',
      { ...mid, stroke: null, alpha: .23 }),
    K.poly('ds-spot-right', [[547, 256], [562, 268], [504, 444], [363, 414]], mint,
      { ...mid, stroke: null, alpha: .19 }),
    K.path('ds-left-rig', 'M 53 412 V 193 H 66 V 412 Z M 39 208 H 80 M 43 231 H 77',
      '#70425d', mid),
    K.path('ds-right-rig', 'M 555 414 V 191 H 566 V 414 Z M 542 211 H 579 M 546 232 H 576',
      '#70425d', mid),
    K.path('ds-light-housing-left', 'M 45 240 L 60 226 L 82 244 L 61 268 L 44 252 Z',
      '#794662', mid),
    K.path('ds-light-housing-right', 'M 552 239 L 574 243 L 575 260 L 556 274 L 543 257 Z',
      '#794662', mid),
    K.path('ds-light-lenses', 'M 61 263 L 80 244 L 85 248 L 65 269 Z M 545 253 L 559 270 L 554 274 L 541 259 Z',
      '#f3cdac', mid),
    K.path('ds-rope', 'M 64 207 Q 300 267 558 207 M 57 201 L 69 211 M 551 211 L 565 200',
      null, { ...near, stroke: '#efbc9c', strokeWidth: 3 }),
    K.bunny('ds-rope-walker', 316, 236, .96, '#e3aab5', {
      ...near, belly: '#f2c2aa',
      prop: K.path('balance-pole', 'M -40 -23 L 38 -39 M -39 -23 L -39 -11 M 37 -39 L 39 -31',
        null, { stroke: '#eec797', strokeWidth: 3 }),
    }),
    K.path('ds-walker-sash', 'M 306 215 Q 317 220 327 212 L 330 219 L 317 223 L 305 221 Z',
      '#89b59f', near),
    K.stall('ds-mask-stall', 27, 353, 192, 178, '#b95e77', near),
    K.box('ds-mask-sign', 77, 362, 91, 27, '#673954', { ...near, radius: 5 }),
    K.text('ds-mask-lettering', 122, 381, 'MASKS', 16, bone, { align: 'center', weight: 800, z: 60 }),
    K.path('ds-mask-rack-feet', 'M 43 432 V 477 M 202 432 V 477',
      null, { ...near, stroke: '#ae7683', strokeWidth: 5 }),
    K.box('ds-mask-rack', 39, 432, 167, 11, '#a46674', { ...near, radius: 3 }),
    K.path('ds-stall-marquetry', 'M 58 501 H 187 M 76 486 L 86 497 L 76 508 L 66 497 Z M 169 486 L 179 497 L 169 508 L 159 497 Z',
      null, { ...near, stroke: '#c38694', strokeWidth: 3 }),
    K.poly('ds-stage-front', [[199, 489], [577, 489], [568, 552], [187, 552]], palette.near, near),
    K.poly('ds-stage-deck', [[235, 408], [535, 408], [577, 487], [577, 504], [199, 504], [199, 487]],
      '#c07575', near),
    K.path('ds-deck-planks', 'M 226 429 H 547 M 216 450 H 558 M 207 472 H 568 M 199 487 H 577 M 337 409 L 325 486 M 437 409 L 448 487',
      null, { ...near, stroke: '#8d4b60', strokeWidth: 3 }),
    K.box('ds-stage-step-low', 325, 547, 128, 19, '#9f5965', { ...near, radius: 3 }),
    K.box('ds-stage-step-high', 335, 529, 108, 20, '#b87173', { ...near, radius: 3 }),
    K.path('ds-stage-skirt', 'M 209 511 H 567 M 202 542 H 326 M 453 542 H 568 M 218 519 V 539 M 241 519 V 539 M 264 519 V 539 M 510 519 V 539 M 533 519 V 539 M 556 519 V 539',
      null, { ...near, stroke: '#683953', strokeWidth: 3 }),
    K.ellipse('ds-first-shadow', 348, 471, 87, 13, '#894c60', { ...near, stroke: null }),
    K.ellipse('ds-second-shadow', 483, 450, 65, 10, '#894c60', { ...near, stroke: null }),
    K.bunny('ds-first-drummer', 340, 442, 1.86, '#efb6af', { ...prop, belly: '#e8a29c' }),
    K.bunny('ds-second-drummer', 481, 426, 1.61, '#d998aa', { ...prop, belly: '#e4a7b4' }),
    K.path('ds-drummer-jackets', 'M 312 397 Q 339 409 358 393 L 370 415 L 352 430 H 313 L 304 419 Z M 462 387 Q 479 398 498 385 L 508 404 L 492 416 H 462 L 454 401 Z',
      palette.accent, prop),
    K.path('ds-drummer-headbands', 'M 318 364 Q 335 372 365 369 L 364 376 Q 336 380 318 373 Z M 462 357 Q 488 364 504 361 L 504 367 Q 483 370 462 364 Z',
      '#a2c7ad', prop),
    K.path('ds-drumsticks', 'M 314 416 L 282 380 M 350 410 L 384 376 M 463 406 L 439 374 M 493 402 L 528 382',
      null, { ...prop, stroke: '#f4c28e', strokeWidth: 5 }),
    K.path('ds-drummer-hands', 'M 327 402 Q 310 419 306 411 M 346 402 Q 352 415 359 402 M 471 395 Q 466 409 459 399 M 491 395 Q 495 405 505 395',
      null, { ...prop, stroke: '#f1b6a6', strokeWidth: 7 }),
    K.drum('ds-main-drum', 261, 411, 172, 92, '#f5c18f', prop),
    K.drum('ds-second-drum', 425, 407, 111, 75, '#edac94', prop),
    K.path('ds-drum-sun', 'M 326 463 Q 347 436 368 463 Z M 330 467 H 364 L 359 473 H 335 Z M 347 445 V 438 M 334 449 L 329 442 M 360 449 L 365 442',
      '#ffd197', { ...prop, stroke: '#683953', strokeWidth: 3 }),
    K.path('ds-side-drum-badge', 'M 476 444 L 486 453 L 476 462 L 466 453 Z',
      '#e6ad8d', { ...prop, strokeWidth: 3 }),
    K.path('ds-spare-stick', 'M 477 516 L 499 528 L 496 533 L 474 521 Z',
      '#d6a18b', { ...prop, strokeWidth: 3 }),
    K.poly('ds-wing-pennant', [[529, 301], [551, 296], [551, 325], [542, 320], [534, 327]],
      '#c18189', { ...mid, strokeWidth: 3 }),
  );

  for (const [i, [x, y, fill]] of [[58, 421, '#e7b0a1'], [101, 421, '#e0a2a4'],
    [144, 421, '#dbc4a7'], [186, 421, '#bda8ba']].entries()) {
    primitives.push(
      K.path(`ds-mask-${i}`, `M ${x - 9} ${y - 8} q -9 -25 0 -26 q 6 -1 8 22 h 3
        q 0 -24 8 -22 q 8 2 0 26 q 12 5 7 17 q -5 9 -17 11 q -11 -2 -16 -11 q -5 -12 7 -17 Z`,
      fill, { ...prop, strokeWidth: 3 }),
      K.path(`ds-mask-details-${i}`, `M ${x - 11} ${y} l 7 2 -6 2 Z M ${x + 11} ${y} l -7 2 6 2 Z
        M ${x - 2} ${y + 8} l 2 2 2 -2 M ${x} ${y - 8} v 5`,
      '#703d56', { ...prop, stroke: '#703d56', strokeWidth: 2 }),
    );
  }

  for (const [i, [x, y, s, fill]] of [[53, 628, .83, '#57334e'], [115, 639, 1.05, '#502b48'],
    [173, 612, .78, '#623651'], [221, 645, 1.08, '#442841'], [287, 621, .88, '#5f334d'],
    [349, 645, 1.08, '#432743'], [417, 626, .92, '#5d354f'], [484, 644, 1.16, '#482942'],
    [549, 631, .86, '#55314c']].entries()) {
    const tilt = Math.round((rng() - .5) * 14);
    const at = (dx, dy) => `${x + dx * s} ${y + dy * s}`;
    primitives.push(K.path(`ds-crowd-${i}`, `M ${at(-25, 0)} Q ${at(-29, -18)} ${at(-11, -28)}
      Q ${at(-23 + tilt, -53)} ${at(-14 + tilt, -58)} Q ${at(-7 + tilt, -61)} ${at(-4, -31)}
      H ${x + s * 3} Q ${at(4 + tilt, -62)} ${at(14 + tilt, -61)}
      Q ${at(22 + tilt, -61)} ${at(12, -28)} Q ${at(28, -20)} ${at(25, 0)} Z`,
    fill, { ...prop, stroke: '#a46376', strokeWidth: 3 }));
  }
  primitives.push(
    K.path('ds-crowd-ribbon', 'M 205 613 L 224 617 L 236 606 L 238 621 L 226 621 L 211 626 Z',
      '#ac728d', { ...prop, strokeWidth: 3 }),
    K.path('ds-crowd-fan', 'M 519 617 L 500 593 Q 517 575 536 586 L 524 618 Z M 519 614 L 511 589 M 520 613 L 524 585',
      '#ad7a91', { ...prop, strokeWidth: 3 }),
  );

  // Keep the festival details outside the difference areas.
  primitives.push(
    K.path('ds-back-roofs', 'M 24 288 L 51 269 L 78 284 L 109 252 L 142 275 L 174 248 L 205 270 L 233 251 H 535 L 557 272 L 578 258 V 324 H 24 Z',
      '#3c203d', { z: 10, stroke: '#80516a', strokeWidth: 2 }),
    ...[[35, 295], [72, 294], [123, 281], [171, 278]].map(([x, y], i) =>
      K.box(`ds-warm-window-${i}`, x, y, 10, 15, '#d29b7d', { z: 11, stroke: null, alpha: .8, radius: 2 })),
    K.path('ds-roof-tiles', 'M 32 313 l 16 -12 M 57 320 l 17 -12 M 103 300 l 14 -13 M 146 298 l 16 -12 M 171 306 l 14 -12',
      null, { z: 35, stroke: '#e0a19a', strokeWidth: 2, alpha: .25 }),
    K.path('ds-deck-grain', 'M 240 435 H 304 M 383 435 H 427 M 226 457 H 304 M 386 457 H 420 M 214 479 H 275',
      null, { z: 35, stroke: '#f0b4a0', strokeWidth: 2, alpha: .22 }),
    K.path('ds-paving-dashes', 'M 29 530 h 20 M 73 538 h 18 M 143 529 h 19 M 276 533 h 20 M 382 534 h 18',
      null, { z: 35, stroke: '#d39891', strokeWidth: 2, alpha: .25 }),
    ...[0, 1, 2, 3].map(i => K.box(`ds-floor-shade-${i}`, 24, 624 + i * 8, 554, 8, '#1b1436',
      { z: 1, stroke: null, alpha: .08 + i * .05 })),
    K.bunny('ds-visitor-left', 128, 349, .72, '#d4a5aa', { z: 30, prop: K.box('parcel', 6, -17, 14, 11, '#dca982', { radius: 2 }) }),
    K.bunny('ds-visitor-right', 182, 349, .7, '#b9a3b6', { z: 30, prop: K.path('pointing-arm', 'M 7 -20 l 17 -10', null, { stroke: '#e0b3ad', strokeWidth: 4 }) }),
    K.path('ds-festival-bird', 'M 105 101 q 7 -9 15 0 l 7 2 -7 2 q -8 5 -15 -1 l -5 2 3 -5 Z', '#e6b7a1', { z: 40, strokeWidth: 2 }),
    K.box('ds-edge-case-left', 29, 535, 39, 25, '#a26776', { z: 40, radius: 4 }),
    K.path('ds-edge-case-straps', 'M 37 536 V 559 M 59 536 V 559', null, { z: 41, stroke: '#dfac9e', strokeWidth: 2, alpha: .3 }),
    K.ellipse('ds-edge-basket', 164, 548, 22, 10, '#bc827e', { z: 40 }),
  );
  for (const [i, x] of [67, 145, 221, 381, 524].entries()) {
    const y = 65 + Math.round(rng() * 8);
    primitives.push(K.path(`ds-floating-paper-${i}`, `M ${x} ${y} l 10 3 -2 13 -8 -3 Z`,
      i % 2 ? '#e5a69a' : '#b9c3aa', { z: 40, strokeWidth: 2 }));
  }

  for (const p of primitives) {
    for (const child of p.children ?? []) child.id = `${p.id}-${child.id}`;
  }

  return {
    id: 'drum-stage', title: meta.title, subtitle: '4 / 5', clockSeconds: meta.clockSeconds, palette, primitives,
    differences: [
      { id: 'ds-sun', warmup: true, name: 'Missing sun emblem on the big drum', kind: 'missing', target: 'ds-drum-sun',
        params: {}, x: 347, y: 456, r: 51 },
      { id: 'ds-walker', name: 'Tightrope walker faces the other way', kind: 'flipped', target: 'ds-rope-walker',
        params: {}, x: 316, y: 211, r: 40 },
      { id: 'ds-stick', name: 'Spare drumstick slides right', kind: 'moved', target: 'ds-spare-stick',
        params: { dx: 28, dy: 0 }, x: 501, y: 524, r: 37 },
      { id: 'ds-tie', name: 'Smaller knot on a curtain strip', kind: 'rescaled', target: 'ds-cloth-tie-6',
        params: { scale: .85 }, x: 448, y: 159, r: 32 },
      { id: 'ds-pennant', name: 'Missing pennant below the right spotlight', kind: 'missing', target: 'ds-wing-pennant',
        params: {}, x: 541, y: 310, r: 35 },
      { id: 'ds-ribbon-pin', name: 'New pin on a spectator’s ribbon', kind: 'added', target: 'ds-crowd-ribbon',
        params: { primitive: K.ellipse('ds-added-ribbon-pin', 223, 619, 5, 5, '#e5b394', prop), z: 40 },
        x: 223, y: 619, r: 32 },
      { id: 'ds-mask-hue', name: 'Rose mask turns celadon', kind: 'recolored', target: 'ds-mask-1',
        params: { fill: '#90ba99' }, x: 101, y: 415, r: 36 },
      { id: 'ds-fan', name: 'Bigger spectator fan', kind: 'rescaled', target: 'ds-crowd-fan',
        params: { scale: 1.15 }, x: 519, y: 601, r: 33 },
    ],
  };
}

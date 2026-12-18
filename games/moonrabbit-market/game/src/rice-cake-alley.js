import { makeRng, PALETTE } from './config.js';
import * as K from './scene-kit.js';

export const meta = { title: 'RICE-CAKE ALLEY', clockSeconds: 135, diffCount: 6 };

const palette = {
  sky: '#211534', far: '#362349', mid: '#543857', near: '#7c4c65', accent: '#f6cd88',
};
const { bone, mint } = PALETTE;

export function build(seed) {
  const rng = makeRng(seed);
  const ground = { stroke: null, z: 0 };
  const far = { z: 10 };
  const mid = { z: 20 };
  const near = { z: 30 };
  const prop = { z: 40 };
  const stall = K.stall('rc-alley-stall', 38, 146, 526, 488, '#875275', mid);
  for (const stripe of stall.children.slice(-7)) {
    if (stripe.fill === bone) stripe.fill = '#c38b9c';
  }
  const primitives = [
    K.poly('rc-alley-ground', [[24, 424], [578, 424], [578, 648], [24, 648]], '#41304d', ground),
    K.path('rc-alley-stones', 'M 48 481 L 90 643 M 554 481 L 513 643 M 27 560 H 575 M 28 616 H 574',
      null, { ...ground, stroke: '#62435c', strokeWidth: 3 }),
    K.glow('rc-street-haze', 300, 298, 239, '#c9717e', .22, 5),
    K.path('rc-skyline', 'M 25 413 V 264 L 55 239 V 204 L 91 179 L 128 201 V 221 L 169 242 V 413 Z M 422 413 V 230 L 464 207 V 179 L 506 160 L 548 186 V 213 L 576 226 V 413 Z',
      palette.far, far),
    K.path('rc-rooflines', 'M 25 265 L 56 238 M 51 205 L 91 179 L 132 202 M 459 181 L 506 159 L 552 185 M 545 212 L 576 225',
      null, { ...far, stroke: '#694766', strokeWidth: 3 }),
    K.box('rc-distant-window-left', 30, 283, 24, 77, '#825d76', { ...far, radius: 3 }),
    K.box('rc-distant-window-right', 548, 241, 24, 81, '#916478', { ...far, radius: 3 }),
    K.path('rc-distant-window-bars', 'M 42 284 V 358 M 30 322 H 53 M 560 242 V 321 M 549 281 H 571', null, far),
    K.path('rc-night-wire', 'M 42 76 Q 301 133 560 76', null, { ...far, stroke: '#8e627e', strokeWidth: 3 }),
    K.star('rc-star-left', 115, 53, 5, '#b9a4c7', { ...far, stroke: null }),
    K.star('rc-star-centre', 319, 49, 6, '#b9a4c7', { ...far, stroke: null }),
    K.star('rc-star-right', 474, 47, 4, '#b9a4c7', { ...far, stroke: null }),
    stall,
    K.box('rc-stall-valance', 58, 251, 486, 33, '#9c617f', { ...mid, radius: 5 }),
    K.path('rc-valance-stitch', 'M 66 275 H 535', null, { ...mid, stroke: '#d9a7a9', strokeWidth: 2 }),
    K.box('rc-stall-sign', 228, 124, 146, 45, '#553653', { ...near, radius: 7 }),
    K.text('rc-stall-lettering', 301, 153, 'RICE CAKES', 21, '#f4d5ad', { align: 'center', weight: 800, z: 60 }),
    K.star('rc-sign-left', 241, 146, 5, '#d09e9d', near),
    K.star('rc-sign-right', 361, 146, 5, '#d09e9d', near),
    K.path('rc-shelf-fasteners', 'M 92 371 L 93 410 L 110 378 M 474 381 L 474 416 L 495 384 M 537 381 L 537 416 L 552 384',
      null, { ...near, stroke: '#805970', strokeWidth: 5 }),
    K.box('rc-shelf-left', 85, 369, 81, 12, '#a7717b', { ...near, radius: 3 }),
    K.box('rc-cat-ledge', 454, 378, 108, 14, '#b48185', { ...near, radius: 3 }),
    K.path('rc-scales-links', 'M 330 279 V 299 M 303 304 L 291 330 H 315 Z M 355 304 L 343 330 H 367 Z',
      null, { ...near, stroke: '#d5ab88', strokeWidth: 2 }),
    K.box('rc-scales-beam', 296, 298, 67, 7, '#c2947b', { ...near, radius: 3 }),
    K.ellipse('rc-scales-pivot', 330, 301, 6, 6, '#edc282', near),
    K.path('rc-scale-pan-left', 'M 288 329 H 318 Q 314 341 303 341 Q 292 341 288 329 Z', '#bc8d77', near),
    K.path('rc-scale-pan-right', 'M 340 329 H 370 Q 366 341 355 341 Q 344 341 340 329 Z', '#bc8d77', near),
    K.poly('rc-counter-front', [[49, 484], [553, 484], [546, 632], [57, 632]], '#775069', near),
    K.poly('rc-counter-deck', [[75, 445], [526, 445], [553, 484], [553, 497], [49, 497], [49, 484]], '#c58979', near),
    K.path('rc-counter-rail', 'M 53 484 H 549 M 60 617 H 544', null, { ...near, stroke: '#4d344d', strokeWidth: 4 }),
    K.box('rc-counter-inset-left', 76, 522, 123, 75, '#98657b', { ...near, radius: 6 }),
    K.box('rc-counter-inset-right', 402, 522, 124, 75, '#98657b', { ...near, radius: 6 }),
    K.path('rc-counter-fluting', 'M 98 532 V 587 M 121 532 V 587 M 145 532 V 587 M 168 532 V 587 M 425 532 V 587 M 448 532 V 587',
      null, { ...near, stroke: '#b17d8c', strokeWidth: 3 }),
    K.box('rc-order-board', 468, 538, 42, 46, '#63445d', { ...near, radius: 4 }),
    K.path('rc-order-marks', 'M 479 549 V 559 M 485 549 V 559 M 491 549 V 559 M 479 568 V 576 M 485 568 V 576',
      null, { ...near, stroke: '#cda9a2', strokeWidth: 2 }),
    K.ellipse('rc-counter-emblem', 301, 559, 71, 39, '#643d5a', near),
    K.path('rc-counter-emblem-stamp', 'M 265 559 Q 275 572 291 575 H 311 Q 327 572 337 559 Z M 285 553 Q 275 544 287 539 M 301 553 Q 291 544 303 539 M 317 553 Q 307 544 319 539',
      null, { ...near, stroke: '#c88b94', strokeWidth: 3 }),
    K.bunny('rc-baker-left', 189, 449, 1.76, '#b8a0bd', near),
    K.bunny('rc-baker-right', 406, 446, 1.64, '#d8b5ad', near),
    K.path('rc-left-shawl', 'M 173 408 Q 188 416 204 411 L 210 425 L 190 433 L 171 424 Z', '#719f96', near),
    K.path('rc-right-shawl', 'M 389 410 Q 401 419 419 411 L 428 422 L 406 434 L 387 423 Z', '#ae6989', near),
    K.path('rc-left-grey-fur', 'M 184 390 Q 173 381 177 375 Q 185 375 190 381 Q 189 376 195 375 L 199 382 M 201 401 L 196 407 L 188 403',
      '#e5d3db', near),
    K.path('rc-right-grey-fur', 'M 400 391 Q 391 383 394 378 Q 402 379 405 383 Q 406 377 412 379 L 415 385 M 418 402 L 412 409 L 406 403',
      '#f1d9ca', near),
    K.ellipse('rc-left-spectacles', 207, 391, 7, 5, null, { ...near, stroke: '#543b59', strokeWidth: 3 }),
    K.ellipse('rc-right-spectacles', 423, 392, 7, 5, null, { ...near, stroke: '#63415d', strokeWidth: 3 }),
    K.group('rc-ledge-cat', 504, 377, [
      K.path('body', 'M -29 0 Q -39 -3 -39 -13 Q -39 -23 -51 -22 Q -56 -24 -52 -29 Q -35 -33 -31 -19 Q -30 -12 -25 -11 Q -22 -29 -8 -28 L -7 -44 L 5 -36 L 20 -37 L 28 -47 L 29 -29 Q 40 -16 27 -9 L 24 0 Z',
        '#85677f', prop),
      K.path('ears', 'M -4 -39 L 3 -34 L -5 -33 Z M 24 -39 L 25 -32 L 19 -33 Z', '#ce94a1', prop),
      K.path('face', 'M 6 -22 Q 10 -19 14 -22 M 22 -22 Q 26 -19 30 -22 M 17 -15 H 20 M 13 -7 Q 21 -9 24 -4',
        null, { ...prop, stroke: '#e5b2a7', strokeWidth: 2 }),
    ], prop.z),
    K.ellipse('rc-cake-tray', 129, 475, 78, 14, '#835f75', prop),
    K.path('rc-bamboo-base', 'M 209 427 Q 299 446 391 427 L 386 473 Q 379 491 302 493 Q 225 491 214 477 Z',
      '#a97860', prop),
    K.path('rc-bamboo-tier', 'M 208 396 Q 297 414 392 396 L 391 428 Q 381 448 301 450 Q 219 448 210 431 Z',
      '#d6a472', prop),
    K.path('rc-bamboo-rings', 'M 210 415 Q 299 452 391 415 M 215 459 Q 300 489 387 459 M 239 438 L 241 470 M 260 445 L 261 477 M 340 445 L 339 477 M 362 439 L 360 474',
      null, { ...prop, stroke: '#785564', strokeWidth: 3 }),
    K.ellipse('rc-steamer-lid', 300, 397, 92, 23, palette.accent, prop),
    K.ellipse('rc-lid-rim', 300, 397, 79, 16, null, { ...prop, stroke: '#a77a71', strokeWidth: 2 }),
    K.path('rc-lid-weave', 'M 240 400 L 261 388 M 258 408 L 299 382 M 289 412 L 334 386 M 324 411 L 357 391 M 353 407 L 371 397 M 245 392 L 268 408 M 270 386 L 311 413 M 304 383 L 347 409 M 338 386 L 364 403',
      null, { ...prop, stroke: '#9f7970', strokeWidth: 2 }),
    K.box('rc-lid-handle', 280, 380, 40, 15, '#8f5f68', { ...prop, radius: 5 }),
    K.path('rc-small-steamer-wall', 'M 426 437 H 510 L 507 456 Q 505 467 468 467 Q 432 467 429 456 Z',
      '#ac7b68', prop),
    K.ellipse('rc-small-steamer-lid', 468, 437, 42, 12, '#d9ad83', prop),
    K.path('rc-small-steamer-rim', 'M 430 451 Q 467 469 506 451 M 450 437 Q 468 425 486 437 Q 468 443 450 437 Z',
      null, { ...prop, stroke: '#805b66', strokeWidth: 2 }),
    K.path('rc-scoop', 'M 445 472 Q 445 465 458 466 Q 467 466 469 471 L 483 473 Q 488 476 482 478 L 468 477 Q 455 483 448 478 Z',
      '#b98b7b', prop),
  ];

  for (const [i, [x, y, fill]] of [[76, 270, '#e0a177'], [143, 276, '#c884a0'],
    [454, 274, '#86b7a7'], [531, 267, '#e7ac78']].entries()) {
    const dy = (rng() - .5) * 4;
    primitives.push(
      K.box(`rc-lantern-paper-${i}`, x - 15, y + 11 + dy, 30, 34, fill, { ...prop, radius: 11 }),
      K.path(`rc-lantern-fittings-${i}`, `M ${x} ${y - 5} V ${y + 11 + dy} M ${x - 6} ${y + 12 + dy} h 12
        M ${x - 5} ${y + 44 + dy} h 10 M ${x} ${y + 44 + dy} v 9`, null,
      { ...prop, stroke: '#67415f', strokeWidth: 3 }),
    );
  }
  for (const [i, [x, y, fill]] of [[86, 455, '#e6adad'], [129, 455, '#c9cdbc'],
    [172, 455, '#e5bf9f'], [108, 434, '#e2c5b7'], [151, 434, '#98c3ad'], [130, 413, '#e8c2b4']].entries()) {
    primitives.push(K.box(`rc-rice-cake-${i}`, x - 23, y, 46, 22, fill, { ...prop, radius: 10 }));
  }
  for (const [i, [x, y]] of [[263, 382], [302, 375], [329, 384], [464, 427]].entries()) {
    const dx = (rng() - .5) * 6;
    primitives.push(K.path(`rc-steam-${i}`, `M ${x} ${y} q ${11 + dx} -7 0 -17 t 3 -19 q -5 9 7 16 t -10 20 Z`,
      i === 1 ? '#b9c7c3' : '#a7b5b8', { ...prop, stroke: null, alpha: .83 }));
  }

  // Keep the street details outside the difference areas.
  primitives.push(
    K.path('rc-back-roofs', 'M 25 236 L 65 204 L 94 224 L 121 192 L 159 216 L 195 192 L 228 216 H 374 L 410 187 L 445 213 L 482 181 L 520 207 L 556 190 L 578 207 V 250 H 25 Z',
      '#302041', { z: 10, stroke: '#684664', strokeWidth: 2 }),
    ...[[48, 249], [168, 218], [410, 216], [561, 229]].map(([x, y], i) =>
      K.box(`rc-warm-window-${i}`, x, y, 10, 16, '#d9a675', { z: 11, stroke: null, alpha: .8, radius: 2 })),
    ...[[76, 340], [143, 340], [454, 270], [531, 270]].map(([x, y], i) =>
      K.glow(`rc-lantern-pool-${i}`, x, y, 45, '#f6bb81', .22, 5)),
    K.path('rc-awning-folds', 'M 85 157 L 68 242 M 151 155 L 140 242 M 218 157 L 213 240 M 385 156 L 390 240 M 451 156 L 462 241 M 519 157 L 536 242',
      null, { z: 35, stroke: '#f2c1af', strokeWidth: 2, alpha: .25 }),
    K.path('rc-counter-seams', 'M 75 503 H 455 M 80 510 H 446 M 66 605 H 424 M 220 505 V 526 M 379 506 V 525',
      null, { z: 35, stroke: '#432c49', strokeWidth: 2, alpha: .25 }),
    K.path('rc-paving-dashes', 'M 37 635 h 19 M 92 640 h 22 M 202 642 h 17 M 256 637 h 23 M 335 644 h 22 M 389 638 h 20',
      null, { z: 35, stroke: '#d6a19a', strokeWidth: 2, alpha: .25 }),
    ...[0, 1, 2, 3].map(i => K.box(`rc-floor-shade-${i}`, 24, 624 + i * 8, 554, 8, '#1b1436',
      { z: 1, stroke: null, alpha: .08 + i * .05 })),
    K.bunny('rc-customer-left', 84, 628, .75, '#c4a3ae', { z: 40, prop: K.box('parcel', 5, -17, 16, 12, '#d7aa83', { radius: 3 }) }),
    K.bunny('rc-customer-right', 212, 628, .77, '#c9b6ab', { z: 40, prop: K.ellipse('cake', 15, -26, 6, 4, '#e8c5a2') }),
    K.path('rc-perched-bird', 'M 402 101 q 8 -10 16 0 l 7 2 -7 2 q -8 6 -16 -1 l -6 2 3 -5 Z', '#d8b09d', { z: 40, strokeWidth: 2 }),
    K.box('rc-edge-crate-left', 30, 590, 35, 29, '#9c6c70', { z: 40, radius: 3 }),
    K.path('rc-edge-crate-slats', 'M 33 600 H 62 M 33 610 H 62', null, { z: 41, stroke: '#e1aa91', strokeWidth: 2, alpha: .3 }),
    K.ellipse('rc-edge-basket', 383, 628, 25, 10, '#b88978', { z: 40 }),
  );
  for (const [i, x] of [115, 180, 423, 496, 552].entries()) {
    const y = 94 + Math.round(rng() * 8);
    primitives.push(K.path(`rc-paper-strip-${i}`, `M ${x} ${y} l 10 4 -2 16 -8 -4 Z`,
      i % 2 ? '#d99291' : '#e5bb94', { z: 40, strokeWidth: 2 }));
  }

  for (const p of primitives) {
    for (const child of p.children ?? []) child.id = `${p.id}-${child.id}`;
  }

  return {
    id: 'rice-cake-alley', title: meta.title, subtitle: '2 / 5', clockSeconds: meta.clockSeconds, palette, primitives,
    differences: [
      { id: 'rc-lid', warmup: true, name: 'Amber steamer lid turns mint', kind: 'recolored', target: 'rc-steamer-lid',
        params: { fill: mint }, x: 300, y: 397, r: 55 },
      { id: 'rc-pan', name: 'Missing scale pan', kind: 'missing', target: 'rc-scale-pan-right',
        params: {}, x: 355, y: 335, r: 33 },
      { id: 'rc-cat', name: 'Ledge cat faces the other way', kind: 'flipped', target: 'rc-ledge-cat',
        params: {}, x: 501, y: 355, r: 46 },
      { id: 'rc-cake', name: 'Larger cake at the top', kind: 'rescaled', target: 'rc-rice-cake-5',
        params: { scale: 1.15 }, x: 130, y: 424, r: 34 },
      { id: 'rc-spoon', name: 'Bamboo scoop slides right', kind: 'moved', target: 'rc-scoop',
        params: { dx: 29, dy: 0 }, x: 479, y: 473, r: 37 },
      { id: 'rc-tally', name: 'Extra chalk tally', kind: 'added', target: 'rc-order-board',
        params: { primitive: K.path('rc-added-tally', 'M 491 568 V 576', null,
          { ...prop, stroke: '#cda9a2', strokeWidth: 2 }), z: 40 }, x: 491, y: 572, r: 32 },
    ],
  };
}

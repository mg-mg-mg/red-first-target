import { makeRng, PALETTE } from './config.js';
import * as K from './scene-kit.js';

export const meta = { title: 'LANTERN ROW', clockSeconds: 150, diffCount: 7 };

const palette = {
  sky: '#161433', far: '#26204f', mid: '#39265a', near: '#553363', accent: '#ffbf6a',
};
const { bone } = PALETTE;

export function build(seed) {
  const rng = makeRng(seed);
  const ground = { stroke: null, z: 0 };
  const far = { z: 10 };
  const mid = { z: 20 };
  const near = { z: 30 };
  const prop = { z: 40 };
  const primitives = [
    K.poly('lr-market-floor', [[24, 417], [578, 417], [578, 648], [24, 648]], '#49365a', ground),
    K.poly('lr-walkway', [[261, 417], [360, 417], [466, 648], [138, 648]], '#50345c', ground),
    K.path('lr-paving', 'M 263 430 L 143 645 M 358 430 L 459 645 M 226 494 H 395 M 191 553 H 424 M 159 614 H 446',
      null, { ...ground, stroke: '#79506c', strokeWidth: 3 }),
    K.path('lr-kerb', 'M 24 635 H 262 V 656 H 24 Z M 374 635 H 578 V 656 H 374 Z M 24 641 H 262 M 374 641 H 578', '#735370', { ...near, stroke: '#a07886', strokeWidth: 2 }),
    K.path('lr-petals', 'M 120 645 Q 127 638 133 645 Q 127 650 120 645 Z M 405 647 Q 412 640 418 647 Q 412 652 405 647 Z M 435 646 Q 441 639 447 646 Q 441 651 435 646 Z', '#db92a1', { ...prop, strokeWidth: 2 }),
    K.path('lr-sign-bracket', 'M 35 270 V 343 M 35 280 H 95 M 42 280 L 35 295 M 48 280 V 290 M 83 280 V 290', null, { ...mid, stroke: '#b58992', strokeWidth: 3 }),
    K.box('lr-hanging-sign', 42, 290, 48, 29, '#865776', { ...mid, radius: 4 }),
    K.path('lr-sign-moon', 'M 68 295 Q 55 298 60 307 Q 65 315 72 307 Q 64 308 68 295 Z', '#f4c598', { ...mid, strokeWidth: 2 }),
    K.glow('lr-moon-halo', 304, 155, 125, '#e5a782', .34, 5),
    K.ellipse('lr-moon', 304, 155, 86, 86, '#f7ce9d', far),
    K.path('lr-moon-maria', 'M 248 122 Q 262 104 282 110 Q 301 123 279 134 Q 259 144 248 122 Z M 329 177 Q 346 166 365 175 Q 362 192 344 197 Q 324 198 329 177 Z M 276 192 Q 286 184 297 194 Q 295 204 282 204 Z',
      '#dfaa8f', { ...far, stroke: null }),
    K.path('lr-clouds', 'M 35 156 Q 60 140 80 146 Q 103 130 131 146 L 159 156 Z M 418 224 Q 445 203 472 212 Q 498 192 535 212 Q 556 210 567 224 Z',
      '#40325f', far),
    K.path('lr-ridge', 'M 24 375 Q 75 328 134 359 Q 185 321 235 375 Q 284 339 333 377 Q 370 336 416 361 Q 489 316 578 375 V 425 H 24 Z',
      palette.far, far),
    K.path('lr-rooftops', 'M 24 420 V 385 H 54 L 88 350 L 122 385 H 158 L 191 365 L 223 389 H 248 V 404 H 299 V 387 L 330 366 L 366 390 H 399 V 379 L 429 354 L 461 379 H 491 L 529 347 L 572 382 V 420 Z',
      palette.mid, mid),
    K.path('lr-roof-edges', 'M 45 385 Q 69 377 88 350 Q 105 373 129 385 M 300 388 L 330 366 L 369 392 M 481 382 Q 507 374 529 347 Q 548 371 572 382',
      null, { ...mid, stroke: '#70517d', strokeWidth: 3 }),
    K.path('lr-lit-windows', 'M 252 404 V 390 H 263 V 404 Z M 272 404 V 390 H 283 V 404 Z M 322 411 V 401 H 340 V 411 Z',
      '#c37e7b', { ...mid, strokeWidth: 3 }),
    K.path('lr-crane-booth', 'M 42 397 H 294 V 540 H 42 Z M 335 450 H 383 V 469 H 335 Z',
      '#302247', near),
    K.path('lr-booth-posts', 'M 49 399 H 61 V 550 H 49 Z M 272 398 H 285 V 550 H 272 Z',
      '#936383', near),
    K.poly('lr-booth-canopy', [[55, 356], [272, 356], [308, 400], [28, 400]], '#a74d7e', near),
    K.path('lr-canopy-stripes', 'M 80 357 H 102 L 88 399 H 62 Z M 135 357 H 158 L 155 399 H 128 Z M 191 357 H 214 L 222 399 H 195 Z M 243 357 H 264 L 287 399 H 261 Z',
      '#e2999e', { ...near, strokeWidth: 3 }),
    K.path('lr-canopy-valance', 'M 28 400 H 308 V 411 Q 288 427 268 411 Q 248 427 228 411 Q 208 427 188 411 Q 168 427 148 411 Q 128 427 108 411 Q 88 427 68 411 Q 48 427 28 411 Z',
      '#bc688d', near),
    K.box('lr-crane-sign', 96, 362, 142, 28, '#583052', { ...near, radius: 5 }),
    K.text('lr-crane-lettering', 167, 382, 'PAPER CRANES', 15, bone, { align: 'center', weight: 800, z: 60 }),
    K.path('lr-crane-threads', 'M 82 412 V 444 M 135 412 V 433 M 237 412 V 444',
      null, { ...near, stroke: '#b08a9d', strokeWidth: 3 }),
    K.bunny('lr-crane-seller', 186, 496, 1.26, '#c08aa9', { ...near, belly: '#e2adad' }),
    K.path('lr-seller-shawl', 'M 173 462 Q 187 471 200 464 L 204 474 L 188 483 L 170 473 Z',
      '#956d9e', near),
    K.box('lr-counter-front', 43, 501, 251, 51, '#714162', { ...near, radius: 4 }),
    K.box('lr-counter-top', 32, 487, 275, 18, '#ce8d81', { ...near, radius: 4 }),
    K.path('lr-counter-inlay', 'M 58 515 H 280 M 58 539 H 280 M 99 516 L 109 527 L 99 538 L 89 527 Z M 142 516 L 152 527 L 142 538 L 132 527 Z M 185 516 L 195 527 L 185 538 L 175 527 Z',
      null, { ...near, stroke: '#aa6989', strokeWidth: 3 }),
    K.path('lr-price-strings', 'M 68 501 L 67 515 M 241 501 L 244 515 M 271 501 L 267 524',
      null, { ...prop, stroke: '#edb68d', strokeWidth: 3 }),
    K.poly('lr-price-left', [[56, 515], [77, 513], [79, 535], [58, 537]], '#e9b784', { ...prop, strokeWidth: 3 }),
    K.poly('lr-price-right', [[234, 514], [253, 511], [258, 535], [238, 539]], '#e9b784', { ...prop, strokeWidth: 3 }),
    K.poly('lr-price-last', [[259, 523], [277, 526], [272, 546], [255, 544]], '#d685a4', { ...prop, strokeWidth: 3 }),
    K.path('lr-price-marks', 'M 62 523 H 72 M 62 529 H 69 M 240 528 L 251 526 M 263 532 L 271 534 M 262 538 L 268 539',
      null, { ...prop, stroke: '#865671', strokeWidth: 2 }),
    K.path('lr-jar-rack', 'M 366 541 V 373 L 387 353 H 553 L 571 373 V 541 Z',
      '#35274f', near),
    K.path('lr-jar-rack-rails', 'M 377 537 V 379 L 391 367 H 550 L 560 379 V 537 M 382 393 H 555',
      null, { ...near, stroke: '#9b6890', strokeWidth: 5 }),
    K.box('lr-jar-shelf-upper', 375, 445, 186, 9, '#b8798a', { ...near, radius: 3 }),
    K.box('lr-jar-shelf-lower', 375, 505, 186, 9, '#b8798a', { ...near, radius: 3 }),
    K.box('lr-jar-counter', 360, 531, 216, 13, '#ca897f', { ...near, radius: 4 }),
    K.text('lr-jar-lettering', 468, 386, 'JARS OF MOONLIGHT', 15, '#edc5a1',
      { align: 'center', weight: 800, z: 60 }),
    K.moonJar('lr-jar-drifting', 388, 401, 44, prop),
    K.moonJar('lr-jar-high-right', 498, 403, 42, prop),
    K.moonJar('lr-jar-low-left', 405, 468, 37, prop),
    K.moonJar('lr-jar-low-right', 478, 459, 46, prop),
    K.ellipse('lr-crates-shadow', 507, 631, 65, 10, '#2a2044', { ...near, stroke: null }),
    K.box('lr-crate-left', 449, 589, 58, 42, '#875673', { ...prop, radius: 3 }),
    K.box('lr-crate-right', 507, 585, 63, 46, '#9a606f', { ...prop, radius: 3 }),
    K.path('lr-crate-slats', 'M 455 602 H 500 M 455 615 H 500 M 515 600 H 562 M 515 615 H 562',
      null, { ...prop, stroke: '#654361', strokeWidth: 3 }),
    K.box('lr-crate-top', 479, 551, 64, 36, '#b1777d', { ...prop, radius: 4 }),
    K.path('lr-crate-handle', 'M 501 569 H 521',
      null, { ...prop, stroke: '#66425e', strokeWidth: 5 }),
  ];

  // The crowd sits behind the booths, outside the difference rings.
  for (const [i, [x, y]] of [[207, 392], [229, 387], [251, 394], [273, 390], [295, 395], [317, 389], [339, 394], [358, 384]].entries()) {
    primitives.push(K.bunny(`lr-crowd-${i}`, x, y, .65, i % 2 ? '#bd92ad' : '#dfadab', { z: 25 }));
  }
  primitives.push(
    K.ellipse('lr-crowd-lantern-0', 304, 378, 5, 7, '#f3bd82', { z: 25, strokeWidth: 2 }),
    K.ellipse('lr-crowd-lantern-1', 346, 378, 5, 7, '#efac92', { z: 25, strokeWidth: 2 }),
    K.box('lr-gap-crate', 316, 477, 35, 32, '#a46e7d', { ...near, radius: 2 }),
    K.path('lr-gap-crate-slats', 'M 321 486 H 346 M 321 496 H 346', null, { ...near, stroke: '#704b68', strokeWidth: 2 }),
    K.path('lr-gap-barrel', 'M 329 454 Q 344 449 358 454 L 358 478 Q 344 483 329 478 Z M 329 460 H 358 M 329 472 H 358', '#be8980', { ...near, stroke: '#704b68', strokeWidth: 2 }),
    K.path('lr-low-cord', 'M 24 558 Q 90 568 153 572 M 380 548 Q 405 551 428 553', null, { ...prop, stroke: '#c79799', strokeWidth: 2 }),
  );
  for (const [i, [x, y]] of [[45, 562], [77, 566], [109, 569], [139, 572], [388, 550], [414, 552]].entries()) {
    primitives.push(K.ellipse(`lr-low-light-${i}`, x, y + 7, 6, 7, i % 2 ? '#e9a78d' : '#f3c07e', { ...prop, strokeWidth: 2 }));
  }

  for (const [i, [x, y, r]] of [[74, 33, 4], [176, 105, 5], [411, 40, 5], [539, 93, 4],
    [185, 215, 4], [403, 258, 4]].entries()) {
    primitives.push(K.star(`lr-star-${i}`, x, y, r, '#bb92b2', { ...far, stroke: null }));
  }

  const strings = [
    [53, 113, 45, 16, ['#ba776b', '#ae6389', '#d88c72'], [.06, .23, .48, .74, .94]],
    [102, 185, 112, 22, ['#f1ae79', '#cd778d', '#efae76'], [.1, .28, .58, .77, .92]],
    [193, 268, 181, 31, ['#edaa70', '#dc7c99', palette.accent], [.06, .21, .5, .8, .94]],
    [274, 354, 267, 20, ['#bc778c', '#d79772', '#c97c9c'], [.07, .24, .4, .6, .81, .93]],
  ];
  for (const [row, [start, sag, end, size, colors, positions]] of strings.entries()) {
    const layer = row < 2 ? mid : near;
    primitives.push(K.path(`lr-cord-${row}`, `M 24 ${start} Q 301 ${sag} 578 ${end}`,
      null, { ...layer, stroke: '#ab758f', strokeWidth: 3 }));
    for (const [i, t] of positions.entries()) {
      const x = Math.round(24 + 554 * t);
      const y = Math.round((1 - t) ** 2 * start + 2 * t * (1 - t) * sag + t ** 2 * end);
      const r = row === 2 && i === 2 ? 31 : Math.round(size / 2 + rng() * 3);
      const h = Math.round(r * 1.65);
      const id = `lr-lantern-${row}-${i}`;
      primitives.push(
        K.path(id, `M ${x - r / 2} ${y + 6} Q ${x - r} ${y + 9} ${x - r} ${y + h / 2}
          Q ${x - r} ${y + h} ${x} ${y + h} Q ${x + r} ${y + h} ${x + r} ${y + h / 2}
          Q ${x + r} ${y + 9} ${x + r / 2} ${y + 6} Z`,
        colors[i % colors.length], { ...layer, strokeWidth: 3 }),
        K.path(`${id}-fittings`, `M ${x} ${y} v 5 M ${x - r / 2} ${y + 6} h ${r}
          M ${x - r / 3} ${y + h} h ${r * 2 / 3} M ${x} ${y + h} v 8
          M ${x - r / 3} ${y + 11} q ${-r / 3} ${h * .43} 0 ${h - 15}
          M ${x + r / 3} ${y + 11} q ${r / 3} ${h * .43} 0 ${h - 15}`,
        null, { ...layer, stroke: '#77475f', strokeWidth: 2 }),
      );
    }
  }

  for (const [i, [x, y, s, fill]] of [[82, 447, .6, '#d9a4b6'], [135, 437, .55, '#f0be95'],
    [237, 448, .62, '#dea5b0'], [121, 478, 1, '#efb996'], [260, 480, .62, '#b998c0']].entries()) {
    const at = (dx, dy) => `${x + dx * s} ${y + dy * s}`;
    primitives.push(K.path(`lr-folded-crane-${i}`, `M ${at(-34, -12)} L ${at(-12, -5)} L ${at(-6, -24)}
      L ${at(10, -8)} L ${at(20, -20)} L ${at(33, -15)} L ${at(23, -13)} L ${at(16, 7)} L ${at(-6, 8)} Z
      M ${at(-12, -5)} L ${at(-6, 8)} L ${at(10, -8)}`, fill, { ...prop, strokeWidth: 3 }));
  }

  for (const [i, [x, y, s, fill]] of [[97, 614, .97, '#302147'], [192, 638, 1.12, '#281d40'],
    [302, 626, 1.2, '#392347'], [385, 586, .82, '#453052']].entries()) {
    const at = (dx, dy) => `${x + dx * s} ${y + dy * s}`;
    primitives.push(K.path(`lr-shopper-${i}`, `M ${at(-20, 0)} Q ${at(-26, -16)} ${at(-11, -27)}
      Q ${at(-23, -32)} ${at(-14, -44)} Q ${at(-27, -68)} ${at(-17, -70)}
      Q ${at(-10, -72)} ${at(-5, -49)} L ${at(2, -49)}
      Q ${at(2, -75)} ${at(10, -73)} Q ${at(16, -73)} ${at(11, -47)}
      Q ${at(29, -38)} ${at(14, -26)} Q ${at(24, -16)} ${at(22, 0)} Z`, fill,
    { ...prop, stroke: '#856081', strokeWidth: 3 }));
    // The satchel shopper's centre must stay clear for its existing difference.
    if (i !== 2) {
      primitives.push(
        K.ellipse(`lr-shopper-belly-${i}`, x + 3 * s, y - 14 * s, 8 * s, 10 * s, '#d6a9a9', { ...prop, stroke: null }),
        K.path(`lr-shopper-rim-${i}`, `M ${at(-19, -2)} Q ${at(-24, -16)} ${at(-12, -27)} M ${at(-14, -44)} Q ${at(-25, -68)} ${at(-17, -70)}`, null, { ...prop, stroke: bone, strokeWidth: 2 }),
      );
    }
  }
  primitives.push(
    K.ellipse('lr-shopper-light', 74, 606, 7, 9, '#f1ba7f', { ...prop, strokeWidth: 2 }),
    K.path('lr-shopper-skewer', 'M 211 623 L 224 601 M 217 612 L 224 615 M 220 607 L 227 610', null, { ...prop, stroke: '#eab68d', strokeWidth: 3 }),
    K.poly('lr-shopper-crane', [[403, 575], [411, 578], [415, 570], [419, 579], [426, 576], [420, 585], [412, 585]], '#e9a9b2', { ...prop, strokeWidth: 2 }),
  );
  primitives.push(
    K.path('lr-shopper-strap', 'M 291 594 L 312 609', null, { ...prop, stroke: '#c29099', strokeWidth: 3 }),
    K.box('lr-shopper-satchel', 306, 602, 23, 18, '#a46b88', { ...prop, radius: 4, strokeWidth: 3 }),
  );

  primitives.push(
    K.path('lr-far-buildings', 'M 24 370 V 343 H 70 V 332 H 109 V 344 H 166 V 354 H 210 V 337 H 249 V 350 H 355 V 340 H 395 V 353 H 446 V 337 H 482 V 328 H 526 V 340 H 578 V 375 Z', '#30254e', { z: 10, stroke: null }),
    K.path('lr-far-windows', 'M 43 353 h 7 M 83 345 h 7 M 147 359 h 7 M 221 348 h 7 M 371 351 h 7 M 463 349 h 7 M 505 341 h 7 M 557 350 h 7', null, { z: 11, stroke: '#e8a77e', strokeWidth: 3, alpha: .7 }),
    K.path('lr-awning-tiles', 'M 48 391 H 94 M 239 391 H 294 M 57 383 H 94 M 240 383 H 286 M 68 375 H 94 M 241 375 H 277', null, { z: 35, stroke: '#f5c7b0', strokeWidth: 1, alpha: .25 }),
    K.path('lr-awning-folds', 'M 34 403 Q 42 410 48 408 M 69 403 Q 76 411 83 408 M 276 403 Q 284 411 293 406', null, { z: 35, stroke: '#f5c7b0', strokeWidth: 2, alpha: .23 }),
    K.path('lr-counter-grain-left', 'M 38 494 H 64 M 38 498 H 64', null, { z: 35, stroke: '#f7c7a5', strokeWidth: 1, alpha: .25 }),
    K.path('lr-counter-grain-right', 'M 367 537 H 385 M 367 540 H 385', null, { z: 35, stroke: '#f7c7a5', strokeWidth: 1, alpha: .25 }),
    K.path('lr-cobbles-left', 'M 35 622 h 13 M 55 630 h 10 M 77 620 h 15 M 108 629 h 11 M 145 618 h 14', null, { z: 35, stroke: '#e1a8a6', strokeWidth: 2, alpha: .22 }),
    K.path('lr-cobbles-right', 'M 542 638 h 14 M 559 635 h 10 M 548 646 h 13', null, { z: 35, stroke: '#e1a8a6', strokeWidth: 2, alpha: .22 }),
    K.glow('lr-moon-extra-halo', 304, 155, 162, '#f3b77e', .25, 5),
    K.glow('lr-lantern-ground-pool', 178, 636, 105, '#ffb66e', .22, 1),
    K.box('lr-bottom-shade-left', 0, 642, 300, 30, '#100d25', { z: 41, stroke: null, alpha: .2 }),
    K.box('lr-bottom-shade-right', 300, 642, 302, 30, '#100d25', { z: 41, stroke: null, alpha: .2 }),
    K.bunny('lr-crane-giver', 298, 382, .78, '#d8a6b4', { z: 26, belly: '#efc4b1', prop: K.path('arm', 'M 7 -19 L 20 -25', null, { stroke: '#f0c2b1', strokeWidth: 3 }) }),
    K.bunny('lr-crane-receiver', 334, 382, .74, '#b99bbd', { z: 26, belly: '#ead0bf', prop: K.path('arm', 'M -7 -19 L -18 -25', null, { stroke: '#ead0bf', strokeWidth: 3 }) }),
    K.poly('lr-gift-crane', [[310, 358], [316, 360], [319, 355], [322, 360], [328, 357], [323, 364], [316, 364]], '#f4c49d', { z: 27, strokeWidth: 1 }),
    K.bunny('lr-window-visitor', 566, 440, .72, '#b59cb9', { z: 31, belly: '#e7c3b5', prop: K.path('arm', 'M -5 -19 L -18 -26', null, { stroke: '#ead0bf', strokeWidth: 3 }) }),
    K.path('lr-shelf-cat', 'M 550 402 Q 544 397 547 387 L 549 377 L 555 382 L 562 381 L 568 376 L 569 388 Q 575 400 568 402 Z M 569 398 Q 580 400 578 388', '#84677f', { z: 40, stroke: '#3d2a4c', strokeWidth: 2 }),
    K.path('lr-edge-flag-left', 'M 25 190 V 225 M 25 193 L 49 199 L 25 206', '#b57791', { z: 30, stroke: '#6f506f', strokeWidth: 2 }),
    K.path('lr-edge-flag-right', 'M 577 239 V 274 M 577 242 L 554 248 L 577 255', '#b57791', { z: 30, stroke: '#6f506f', strokeWidth: 2 }),
    K.path('lr-edge-planter', 'M 26 593 H 47 L 44 613 H 29 Z M 35 592 Q 24 579 29 573 Q 38 579 38 589 Q 39 575 47 572 Q 50 581 41 592', '#9b7e86', { z: 30, stroke: '#604960', strokeWidth: 2 }),
    ...[[56, 82], [141, 174], [211, 45], [385, 90], [526, 175], [546, 286]].map(([x, y], i) =>
      K.star(`lr-floating-spark-${i}`, x + (rng() - .5) * 8, y + (rng() - .5) * 8, 3, '#e9b18d', { z: 11, stroke: null, alpha: .8 })),
  );

  for (const p of primitives) {
    for (const child of p.children ?? []) child.id = `${p.id}-${child.id}`;
  }

  return {
    id: 'lantern-row', title: meta.title, subtitle: '3 / 5', clockSeconds: meta.clockSeconds, palette, primitives,
    differences: [
      { id: 'lr-paper', warmup: true, name: 'Missing paper on the big amber lantern', kind: 'missing', target: 'lr-lantern-2-2',
        params: {}, x: 301, y: 253, r: 47 },
      { id: 'lr-crane', name: 'Counter crane faces the other way', kind: 'flipped', target: 'lr-folded-crane-3',
        params: {}, x: 121, y: 469, r: 38 },
      { id: 'lr-lantern-hue', name: 'Apricot lantern turns pink', kind: 'recolored', target: 'lr-lantern-1-3',
        params: { fill: '#f19db6' }, x: 451, y: 150, r: 32 },
      { id: 'lr-jar', name: 'Top-shelf moon jar slides right', kind: 'moved', target: 'lr-jar-drifting',
        params: { dx: 28, dy: 0 }, x: 424, y: 425, r: 43 },
      { id: 'lr-price-seal', name: 'New seal on a price tag', kind: 'added', target: 'lr-price-right',
        params: { primitive: K.star('lr-added-price-seal', 245, 520, 6, '#a84972', { ...prop, stroke: null }), z: 40 },
        x: 245, y: 520, r: 33 },
      { id: 'lr-crate', name: 'Smaller crate on the stack', kind: 'rescaled', target: 'lr-crate-top',
        params: { scale: .85 }, x: 511, y: 569, r: 43 },
      { id: 'lr-satchel', name: 'Rose satchel turns violet', kind: 'recolored', target: 'lr-shopper-satchel',
        params: { fill: '#826fa4' }, x: 318, y: 611, r: 31 },
    ],
  };
}

import { makeRng, PALETTE } from './config.js';
import * as K from './scene-kit.js';

export const meta = { title: 'STAR PIER', clockSeconds: 180, diffCount: 9 };

const palette = {
  sky: '#141d3b', far: '#363a61', mid: '#245064', near: '#193c50', accent: '#ffbf72',
};
const rose = '#df8ca6';
const periwinkle = '#8ea3df';
const mint = '#7bdfa9';

export function build(seed) {
  const rng = makeRng(seed);
  const jitter = (span) => Math.round((rng() - .5) * span);
  const far = { z: 10, strokeWidth: 3 };
  const mid = { z: 20, strokeWidth: 3 };
  const near = { z: 30, strokeWidth: 3 };
  const prop = { z: 40, strokeWidth: 3 };
  const primitives = [
    K.box('sp-water', 18, 417, 566, 237, palette.near, { z: 0, stroke: null }),
    K.glow('sp-lighthouse-halo', 496, 246, 80, '#e6ad81', .29, 5),
    K.glow('sp-rose-bloom-halo', 154, 194, 90, '#ba678a', .18, 5),
    K.path('sp-sky-streams', `M 24 332 Q 110 313 209 329 Q 250 336 291 329 Q 239 349 174 341 Q 101 328 24 343 Z
      M 327 94 Q 383 79 422 89 Q 480 99 577 78 Q 519 109 451 103 Q 379 90 327 103 Z`,
    '#424166', { ...far, stroke: null }),
    K.path('sp-low-clouds', `M 18 397 Q 99 365 170 378 Q 211 395 279 386 Q 323 371 380 388
      Q 452 400 511 372 Q 543 364 584 384 V 421 H 18 Z`, '#535070', far),
    K.path('sp-rose-horizon', `M 18 409 Q 99 402 164 410 T 308 411 T 462 409 Q 525 405 584 412
      V 444 H 18 Z`, '#99677c', far),
    K.path('sp-far-water', `M 18 420 Q 98 416 167 422 T 326 423 T 493 421 L 584 420
      V 472 H 18 Z`, '#3d6878', far),
    K.path('sp-middle-water', `M 18 458 Q 112 469 209 457 T 401 461 Q 493 470 584 455
      V 542 Q 471 553 369 541 T 177 543 Q 101 551 18 540 Z`, palette.mid, mid),
    K.path('sp-horizon-glints', `M 34 433 H 100 M 119 437 H 170 M 224 430 H 270 M 281 440 H 338
      M 368 429 H 423 M 505 436 H 568`, null, { ...far, stroke: '#b78492' }),
    K.path('sp-pier-shadow', `M 420 479 H 584 V 651 H 260 Q 307 634 332 597 Z`,
      '#142f46', { ...near, stroke: null }),
    K.poly('sp-pier-fascia', [[428, 471], [583, 471], [583, 651], [279, 651], [279, 635]], '#584252', near),
    K.poly('sp-pier-deck', [[425, 463], [583, 463], [583, 635], [279, 635]], '#a67267', near),
    K.path('sp-plank-colors', `M 408 484 H 583 V 497 H 397 Z M 378 518 H 583 V 532 H 366 Z
      M 349 552 H 583 V 574 H 331 Z M 309 599 H 583 V 618 H 293 Z`, '#bb8874', { ...near, stroke: null }),
    K.path('sp-plank-seams', `M 407 484 H 582 M 393 501 H 582 M 378 518 H 582 M 364 536 H 582
      M 349 552 H 582 M 331 574 H 582 M 310 599 H 582 M 293 619 H 582`, null, { ...near, stroke: '#705063' }),
    K.path('sp-plank-grain', `M 426 473 Q 441 470 460 474 M 541 493 H 571 M 398 513 Q 418 509 435 512
      M 385 547 Q 401 544 416 546 M 336 588 Q 351 584 367 588 M 306 626 Q 329 622 354 625
      M 380 608 H 405 M 529 607 H 571`, null, { ...near, stroke: '#d49a82' }),
    K.path('sp-deck-iron', `M 425 479 h 2 M 403 509 h 2 M 379 542 h 2 M 347 582 h 2 M 316 620 h 2`,
      null, { ...near, stroke: '#5c4556' }),
    K.ellipse('sp-rock-shadow', 502, 477, 69, 8, '#5f4858', { ...near, stroke: null }),
    K.path('sp-shell-foundation', `M 436 466 L 443 445 L 464 439 L 489 444 L 512 437 L 540 442 L 563 453
      L 569 468 Q 506 482 436 466 Z`, '#61777a', near),
    K.path('sp-foundation-fissures', `M 446 456 L 464 451 L 476 458 M 525 453 L 541 449 L 552 460`,
      null, { ...near, stroke: '#a0a598' }),
    K.path('sp-shell-tower', `M 454 459 Q 461 410 469 366 L 475 279 H 520 L 526 365
      Q 534 410 545 459 Q 501 472 454 459 Z`, '#cbb6a1', near),
    K.path('sp-tower-shade', `M 506 280 H 520 L 526 365 Q 534 410 545 459 Q 528 466 509 466
      Q 504 431 505 397 Z`, '#ad8290', { ...near, stroke: null }),
    K.path('sp-upper-shell-course', `M 473 307 Q 481 299 489 309 Q 499 300 508 309 Q 516 303 522 308
      L 524 338 Q 514 351 506 337 Q 498 350 489 337 Q 480 346 471 336 Z`, '#dec7aa', near),
    K.path('sp-middle-shell-course', `M 467 354 Q 480 345 493 357 Q 499 345 511 357 Q 516 352 525 356
      L 528 384 Q 518 399 508 384 Q 499 400 489 386 Q 478 400 463 383 Z`, '#a5b59f', near),
    K.path('sp-lower-shell-course', `M 462 395 Q 475 385 486 398 Q 497 388 509 398 Q 519 388 529 395
      L 535 422 Q 527 436 513 425 Q 499 441 486 426 Q 470 437 457 424 Z`, '#d7b8aa', near),
    K.path('sp-shell-ribs', `M 479 315 L 480 331 M 486 316 L 485 332 M 495 315 L 498 333 M 503 316 L 502 332
      M 473 360 L 477 380 M 484 361 L 481 380 M 517 362 L 517 380 M 521 362 L 523 379
      M 468 402 L 471 420 M 480 401 L 477 420 M 521 402 L 523 420 M 527 402 L 529 420`,
    null, { ...near, stroke: '#a27e85' }),
    K.path('sp-door', `M 487 457 V 438 Q 488 426 500 426 Q 512 426 513 439 V 457 Z`, '#48566a', near),
    K.path('sp-door-planks', `M 495 433 V 454 M 505 432 V 454 M 505 446 h 3`, null, { ...near, stroke: '#b89491' }),
    K.path('sp-gallery', `M 453 274 H 541 L 531 288 Q 499 301 464 288 Z`, '#8ea79b', near),
    K.box('sp-lamp-house', 464, 222, 67, 52, '#3f6a70', { ...near, radius: 5 }),
    K.path('sp-lamp-glass', `M 472 229 H 523 V 267 H 472 Z M 479 230 V 265 M 517 230 V 265`,
      '#769c91', { ...near, stroke: '#566c7a' }),
    K.ellipse('sp-beacon', 497, 247, 20, 14, palette.accent, { ...near, stroke: '#e4a078' }),
    K.path('sp-lamp-rail', `M 457 268 H 538 V 277 H 457 Z`, '#c78d82', near),
    K.path('sp-shell-roof', `M 450 225 Q 448 215 461 204 Q 459 194 473 188 Q 475 179 488 180
      Q 499 169 509 181 Q 522 181 525 191 Q 537 196 536 206 Q 546 215 543 225
      Q 500 235 450 225 Z`, '#e9c7a9', near),
    K.path('sp-roof-ribs', `M 465 219 Q 478 218 492 188 M 480 225 Q 493 214 497 188
      M 501 226 Q 507 211 503 187 M 522 224 Q 519 211 511 190 M 535 218 Q 529 209 520 203`,
    null, { ...near, stroke: '#bd8d88' }),
    K.ellipse('sp-roof-pearl', 498, 175, 7, 8, '#b9d9bd', near),
    K.boat('sp-back-boat', 115, 398, 156, 89, '#946c70', mid),
    K.path('sp-boat-lantern', `M 142 466 V 456 Q 150 446 158 456 V 466 Z M 147 452 V 448 H 153 V 452`,
      PALETTE.amber, mid),
    K.path('sp-back-mooring', `M 265 461 Q 307 480 338 470 Q 381 456 425 474`,
      null, { ...mid, stroke: '#a39087' }),
    K.box('sp-back-cleat', 418, 464, 14, 14, '#765565', { ...near, radius: 3 }),
    K.path('sp-boat-wake', `M 94 566 Q 186 596 287 575 Q 318 569 345 554 M 111 578 Q 157 594 191 591`,
      null, { ...near, stroke: '#547d86' }),
    K.path('sp-skiff', `M 100 528 Q 193 548 313 514 L 333 521 Q 320 550 293 574
      Q 209 598 133 570 Q 109 552 100 528 Z`, '#9b6870', near),
    K.path('sp-skiff-inside', `M 100 528 Q 191 512 241 515 Q 288 516 313 514 L 333 521
      Q 248 550 184 547 Q 128 546 100 528 Z`, '#624e64', near),
    K.path('sp-skiff-benches', `M 145 522 L 150 541 L 165 544 L 161 520 Z M 211 516 L 218 545 L 234 543 L 226 516 Z
      M 274 516 L 280 533 L 296 529 L 290 516 Z`, '#c4937f', near),
    K.path('sp-skiff-planking', `M 120 548 Q 181 569 319 535 M 138 566 Q 188 586 290 565`,
      null, { ...near, stroke: '#6e4d62' }),
    K.path('sp-painted-fish', `M 215 567 L 215 556 L 223 561 Q 236 550 248 558 Q 243 569 224 565 Z
      M 241 559 h 1`, '#d6b9a0', { ...near, stroke: '#765669' }),
    K.box('sp-bollard', 357, 535, 14, 29, '#785566', { ...prop, radius: 3 }),
    K.path('sp-skiff-mooring', `M 328 524 Q 350 540 369 542 Q 374 545 359 550`,
      null, { ...prop, stroke: '#d3ab91' }),
    K.path('sp-net-panels', `M 444 520 Q 471 535 502 516 L 499 565 Q 477 590 451 572 Z
      M 502 516 Q 533 531 565 504 L 559 554 Q 533 579 504 560 Z`, '#8d8b83', prop),
    K.path('sp-net-mesh', `M 446 526 L 485 576 M 454 526 L 493 572 M 465 529 L 499 563 M 477 529 L 500 552 M 489 524 L 501 540
      M 447 545 L 466 530 M 449 557 L 486 526 M 452 570 L 501 527 M 464 578 L 500 543 M 479 578 L 499 556
      M 504 520 L 544 567 M 514 523 L 552 561 M 526 524 L 560 553 M 540 521 L 562 542 M 552 514 L 563 529
      M 504 539 L 525 524 M 505 550 L 548 518 M 508 562 L 564 518 M 520 568 L 562 533 M 537 568 L 560 548`,
    null, { ...prop, stroke: '#c9b598' }),
    K.path('sp-net-rigging', `M 444 520 Q 471 535 502 516 Q 533 531 565 504 M 451 572 Q 477 590 499 565
      M 504 560 Q 533 579 559 554`, null, { ...prop, stroke: '#674f60' }),
    K.path('sp-net-posts', `M 438 508 H 449 V 589 H 438 Z M 497 506 H 508 V 579 H 497 Z
      M 561 493 H 571 V 571 H 561 Z`, '#926b69', prop),
    K.path('sp-net-lashings', `M 437 521 H 451 M 437 525 H 451 M 495 516 H 509 M 495 520 H 509
      M 559 506 H 573 M 559 510 H 573`, null, { ...prop, stroke: '#dec0a1' }),
    K.ellipse('sp-net-float', 533, 545, 15, 8, '#d5a182', prop),
    K.path('sp-lantern-hook', `M 420 486 V 445 Q 419 435 410 435 Q 399 435 399 445 V 455`,
      null, { ...prop, stroke: '#6a5363' }),
    K.path('sp-dock-lantern', `M 394 449 H 404 L 411 458 V 473 Q 399 481 387 473 V 458 Z`, palette.accent, prop),
    K.path('sp-dock-lantern-frame', `M 394 450 H 404 M 388 459 H 410 M 398 460 V 475 M 388 472 H 410`,
      null, { ...prop, stroke: '#9a6469' }),
    K.path('sp-fishing-line', `M 318 475 Q 316 506 310 531`, null, { ...prop, stroke: '#a2c3ba' }),
    K.ellipse('sp-bobber', 310, 532, 5, 4, rose, prop),
    { ...K.bunny('sp-fisher', 405, 608, 1.26, '#b3c4ab', prop), flipX: true },
    K.path('sp-fisher-coat', `M 394 580 Q 402 585 414 579 L 421 599 Q 414 609 390 602 Z`, '#617e88', prop),
    K.path('sp-fisher-scarf', `M 389 580 Q 402 584 414 577 L 418 584 L 423 593 L 413 592 L 407 585
      Q 397 589 388 585 Z`, '#ae7186', prop),
    K.path('sp-fishing-rod', `M 402 590 Q 367 538 347 501 Q 335 480 318 475`,
      null, { ...prop, stroke: '#efbd91' }),
    K.ellipse('sp-fisher-paw', 397, 582, 6, 5, '#b3c4ab', prop),
    K.box('sp-crate-side', 535, 608, 38, 31, '#8e5f68', { ...prop, radius: 3 }),
    K.box('sp-crate-base', 475, 605, 67, 38, '#96676a', { ...prop, radius: 3 }),
    K.path('sp-crate-slats', `M 479 618 H 537 M 479 630 H 537 M 546 618 H 568 M 546 629 H 568`,
      null, { ...prop, stroke: '#66475e' }),
    K.box('sp-crate-top', 489, 579, 58, 33, '#b27c71', { ...prop, radius: 3 }),
    K.path('sp-crate-braces', `M 497 584 V 607 M 539 584 V 607 M 482 609 V 638 M 534 614 V 639`,
      null, { ...prop, stroke: '#db9d82' }),
    K.box('sp-crate-label', 500, 616, 30, 13, '#dfc4cf', { ...prop, radius: 2 }),
    K.path('sp-crate-label-mark', `M 509 622 h 12`, null, { ...prop, stroke: '#79546a' }),
    K.path('sp-rope-end', `M 427 628 Q 417 617 407 623 Q 399 627 395 622`,
      null, { ...prop, stroke: '#efd0a2' }),
    K.ellipse('sp-rope-coil', 434, 634, 26, 11, '#cba489', prop),
    K.path('sp-rope-turns', `M 416 635 C 418 626 449 627 452 635 C 452 642 420 642 422 634
      C 423 631 447 631 446 636 C 444 639 431 637 431 635`, null, { ...prop, stroke: '#886570' }),
  ];

  for (const [i, [x, y, r]] of [[51, 56, 3], [146, 73, 4], [222, 52, 3], [383, 51, 3],
    [551, 130, 4], [395, 200, 3], [65, 270, 4], [353, 275, 3]].entries()) {
    primitives.push(K.star(`sp-star-${i}`, x, y, r, '#a3bcb9', { ...far, stroke: null }));
  }

  const blooms = [[157, 191, 60, rose], [306, 124, 46, '#a3c5b6']];
  for (const [i, [x, y, radius, color]] of blooms.entries()) {
    primitives.push(K.star(`sp-bloom-${i}`, x, y, i === 0 ? 10 : 16, color, { ...far, stroke: null }));
    for (let j = 0; j < 9; j++) {
      const angle = (j + .2 * i) * 2 * Math.PI / 9;
      const length = radius + jitter(9);
      const at = (t, bend = 0) => `${Math.round(x + Math.cos(angle) * length * t)} ${Math.round(y + Math.sin(angle) * length * t + bend)}`;
      primitives.push(K.path(`sp-ray-${i}-${j}`, `M ${at(.32)} Q ${at(.56, -5)} ${at(.87)} M ${at(.97)} L ${at(1.08, 3)}`,
        null, { ...far, stroke: color }));
    }
  }
  primitives.push(
    K.star('sp-rose-spark', 115, 148, 8, rose, { ...far, stroke: null }),
    K.path('sp-falling-ember', `M 257 282 Q 264 286 261 296 Q 258 303 255 297 Q 253 293 257 282 Z`,
      '#ba9aa9', { ...far, stroke: null }),
    K.path('sp-falling-trails', `M 151 263 q 5 7 3 14 M 180 250 q 7 9 6 19 M 204 231 q 9 9 10 18
      M 243 269 q 5 5 4 12 M 287 247 q 6 9 6 17 M 340 179 q 7 8 6 17`, null, { ...far, stroke: '#8d708e' }),
  );

  const waves = [[48, 454, 26], [309, 449, 32], [346, 484, 28], [55, 503, 38], [62, 521, 25],
    [359, 522, 27], [48, 551, 43], [67, 600, 34], [136, 617, 56], [217, 634, 37]];
  primitives.push(
    K.path('sp-wave-dashes', waves.map(([x, y, w]) => `M ${x + jitter(8)} ${y + jitter(4)} q ${w / 2} -3 ${w} 0`).join(' '),
      null, { ...mid, stroke: '#527a85' }),
    K.path('sp-lantern-reflections', `M 381 487 h 24 M 373 492 h 20 M 389 498 h 12
      M 358 505 h 27 M 365 511 h 14 M 356 519 h 14 M 136 490 h 24 M 144 497 h 27 M 125 506 h 22 M 150 512 h 18`,
    null, { ...mid, stroke: '#c9917e' }),
  );

  for (const [i, [x, y]] of [[458, 549], [481, 553], [493, 539], [515, 550], [550, 537]].entries()) {
    primitives.push(K.ellipse(`sp-net-knot-${i}`, x + jitter(4), y + jitter(4), 2.5, 2.5, '#705a66',
      { ...prop, stroke: null }));
  }
  primitives.push(
    K.path('sp-distant-islands', 'M 20 396 Q 43 382 63 389 L 80 376 L 101 389 Q 122 383 143 397 M 356 398 Q 380 386 399 393 L 419 380 L 438 392 Q 454 384 471 396 M 536 398 L 555 385 L 582 397', null, { z: 10, stroke: '#74647c', strokeWidth: 3 }),
    K.path('sp-horizon-lights', 'M 40 408 h 7 M 82 405 h 8 M 321 410 h 7 M 397 408 h 8 M 559 409 h 7', null, { z: 11, stroke: '#e7af87', strokeWidth: 3 }),
    K.path('sp-water-texture-west', 'M 29 474 q 16 -3 32 0 M 35 488 q 12 -2 24 0 M 35 538 q 15 -2 30 0 M 34 583 q 18 -3 35 0 M 108 631 q 23 -3 44 0', null, { z: 35, stroke: '#c2c0ae', strokeWidth: 2, alpha: .25 }),
    K.path('sp-water-texture-east', 'M 293 462 q 15 -2 29 0 M 338 458 q 14 -2 27 0', null, { z: 35, stroke: '#c2c0ae', strokeWidth: 2, alpha: .25 }),
    K.path('sp-deck-texture', 'M 422 477 h 30 M 519 477 h 52 M 409 497 h 30 M 537 497 h 34 M 330 615 h 37 M 300 628 h 39 M 555 590 h 19', null, { z: 35, stroke: '#f0c0a0', strokeWidth: 2, alpha: .24 }),
    K.path('sp-moon-reflections', 'M 35 443 h 25 M 73 448 h 18 M 27 457 h 16 M 67 465 h 29 M 27 480 h 19 M 73 491 h 16 M 31 513 h 17 M 26 559 h 22', null, { z: 11, stroke: '#f0c999', strokeWidth: 2, alpha: .48 }),
    K.glow('sp-boat-light-pool', 150, 493, 35, '#ffbd78', .24, 21),
    K.glow('sp-dock-light-pool', 398, 486, 30, '#ffbd78', .22, 21),
    K.bunny('sp-shore-visitor', 65, 415, .68, '#c8b4b1', { z: 20, belly: '#f1d4bb', prop: K.path('basket', 'M 8 -16 h 12 l -2 10 h -9 Z', '#d5a585', { strokeWidth: 2 }) }),
    K.bunny('sp-pier-visitor', 356, 427, .72, '#a5b9bb', { z: 20, belly: '#e6d0bb', prop: K.path('parcel', 'M 8 -19 h 11 v 10 h -11 Z', '#d6a88e', { strokeWidth: 2 }) }),
    K.path('sp-gull', 'M 370 338 q 7 -8 14 0 q 7 -8 14 0', null, { z: 20, stroke: '#d9c6bc', strokeWidth: 2 }),
    K.path('sp-edge-reeds', 'M 25 645 q 4 -31 9 -41 M 34 645 q 0 -24 11 -34 M 577 646 q -3 -25 -10 -34 M 570 646 q -2 -17 -10 -23', null, { z: 30, stroke: '#89a59c', strokeWidth: 3 }),
    K.path('sp-edge-buoys', 'M 28 610 q 8 -7 16 0 v 12 q -8 6 -16 0 Z M 560 465 q 7 -6 14 0 v 10 q -7 5 -14 0 Z', '#c79783', { z: 30, stroke: '#6a5667', strokeWidth: 2 }),
    ...[55, 90, 345, 385].map((x, i) => K.star(`sp-drifting-ember-${i}`, x + jitter(8), 225 + i * 20 + jitter(8), 3, '#d7ae9c', { z: 11, stroke: null })),
    K.box('sp-bottom-shade-soft', 16, 620, 570, 36, '#0c1a30', { z: 1, stroke: null, alpha: .08 }),
    K.box('sp-bottom-shade-deep', 16, 638, 570, 18, '#0c1a30', { z: 1, stroke: null, alpha: .13 }),
  );
  for (const p of primitives) {
    for (const child of p.children ?? []) child.id = `${p.id}-${child.id}`;
  }

  return {
    id: 'star-pier', title: meta.title, subtitle: '5 / 5', clockSeconds: meta.clockSeconds, palette, primitives,
    differences: [
      { id: 'sp-dark-lighthouse', name: 'The lighthouse beacon goes dark', kind: 'missing', target: 'sp-beacon',
        params: {}, x: 497, y: 247, r: 48, warmup: true },
      { id: 'sp-spark-hue', name: 'Rose firework spark turns periwinkle', kind: 'recolored', target: 'sp-rose-spark',
        params: { fill: periwinkle }, x: 115, y: 148, r: 33 },
      { id: 'sp-bloom-size', name: 'Smaller mint firework centre', kind: 'rescaled', target: 'sp-bloom-1',
        params: { scale: .85 }, x: 306, y: 124, r: 34 },
      { id: 'sp-ember-position', name: 'Falling ember drifts right', kind: 'moved', target: 'sp-falling-ember',
        params: { dx: 28, dy: 0 }, x: 272, y: 291, r: 32 },
      { id: 'sp-sail-patch', name: 'A patch appears on the farther sail', kind: 'added', target: 'sp-back-boat',
        params: { primitive: K.poly('sp-added-sail-patch', [[196, 428], [205, 431], [197, 439]], '#b0a8a1', mid), z: 20 },
        x: 200, y: 433, r: 35 },
      { id: 'sp-fish-direction', name: 'Painted fish faces the other way', kind: 'flipped', target: 'sp-painted-fish',
        params: {}, x: 232, y: 561, r: 35 },
      { id: 'sp-float-size', name: 'Larger cork float on the drying net', kind: 'rescaled', target: 'sp-net-float',
        params: { scale: 1.15 }, x: 533, y: 545, r: 33 },
      { id: 'sp-label-hue', name: 'Rose crate label turns mint', kind: 'recolored', target: 'sp-crate-label',
        params: { fill: mint }, x: 515, y: 623, r: 32 },
      { id: 'sp-loose-rope', name: 'Missing loose end on the rope coil', kind: 'missing', target: 'sp-rope-end',
        params: {}, x: 411, y: 625, r: 34 },
    ],
  };
}

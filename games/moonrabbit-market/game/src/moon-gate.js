import { makeRng, PALETTE } from './config.js';
import * as K from './scene-kit.js';

export const meta = { title: 'MOON GATE', clockSeconds: 120, diffCount: 5 };

const palette = {
  sky: '#171336', far: '#28204b', mid: '#46355d', near: '#74506b', accent: PALETTE.amber,
};
const { amber, bone, magenta, mint } = PALETTE;

export function build(seed) {
  const rng = makeRng(seed);
  const ground = { stroke: null, z: 0 };
  const far = { z: 10 };
  const mid = { z: 20 };
  const near = { z: 30 };
  const prop = { z: 40 };
  const primitives = [
    K.poly('mg-square', [[24, 417], [578, 417], [578, 646], [24, 646]], '#302747', ground),
    K.poly('mg-road', [[277, 417], [329, 417], [559, 646], [63, 646]], '#51405d', ground),
    K.path('mg-road-joints', 'M 276 429 L 104 640 M 329 429 L 520 640 M 244 472 H 376 M 206 520 H 419 M 152 584 H 475',
      null, { ...ground, stroke: '#654e68', strokeWidth: 2 }),
    K.path('mg-road-inlay', 'M 300 495 L 320 507 L 302 522 L 282 507 Z M 301 561 L 337 584 L 303 610 L 268 584 Z',
      null, { ...ground, stroke: '#866476', strokeWidth: 3 }),
    K.glow('mg-moon-halo', 310, 335, 91, '#afa3e5', .25, 5),
    K.ellipse('mg-low-moon', 310, 335, 52, 52, '#cac3ed', far),
    K.path('mg-moon-marks', 'M 286 324 Q 298 316 309 323 Q 305 332 290 333 Z M 322 340 Q 339 338 346 349 Q 333 354 324 351 Z',
      '#b5aada', { ...far, stroke: null }),
    K.path('mg-cloud-east', 'M 457 236 Q 467 228 481 229 Q 493 215 521 225 Q 544 224 555 236 Z', '#3c315d', far),
    K.path('mg-cloud-west', 'M 32 262 Q 48 250 65 253 Q 78 236 101 246 Q 124 246 141 262 Z', '#3c315d', far),
    K.path('mg-cloud-low', 'M 243 368 Q 256 361 275 362 Q 292 351 321 361 Q 344 358 361 368 Z', '#72648f', far),
    K.path('mg-ridge', 'M 25 388 Q 73 339 120 359 Q 164 321 212 350 Q 251 365 274 392 Q 308 373 346 388 Q 398 345 452 359 Q 527 318 577 375 V 423 H 25 Z',
      palette.far, far),
    K.path('mg-roofs', 'M 27 415 V 378 H 50 L 81 349 L 112 378 H 133 V 393 L 166 369 L 193 392 H 215 V 402 L 239 379 L 261 401 V 419 H 339 V 400 L 367 380 L 397 401 H 412 V 379 L 444 354 L 474 379 H 496 V 366 L 527 339 L 559 366 H 575 V 423 H 27 Z',
      '#3c3159', mid),
    K.path('mg-roof-eaves', 'M 44 380 Q 65 374 81 349 Q 100 372 119 380 M 430 380 L 444 354 L 479 382 M 488 368 Q 511 357 527 339 Q 546 358 566 370',
      null, { ...mid, stroke: '#615174', strokeWidth: 3 }),
    K.box('mg-eaves-light-0', 66, 386, 26, 13, '#af7980', mid),
    K.box('mg-eaves-light-1', 437, 389, 18, 12, '#af7980', mid),
    K.box('mg-eaves-light-2', 515, 379, 27, 15, '#af7980', mid),
    K.path('mg-far-cord', 'M 235 377 Q 304 408 370 379', null,
      { ...mid, stroke: '#b58490', strokeWidth: 2 }),
    K.path('mg-lower-cord', 'M 177 410 Q 302 448 426 411', null,
      { ...mid, stroke: '#c68b90', strokeWidth: 2 }),
    K.poly('mg-back-awning-left', [[213, 411], [259, 411], [275, 432], [199, 432]], '#a96581', mid),
    K.box('mg-back-counter-left', 212, 433, 53, 17, '#77516e', mid),
    K.poly('mg-back-awning-right', [[351, 409], [389, 408], [405, 431], [337, 431]], '#6b9993', mid),
    K.box('mg-back-counter-right', 347, 432, 52, 17, '#77516e', mid),
    K.poly('mg-front-awning-left', [[184, 439], [236, 435], [254, 458], [169, 465]], '#bd836e', mid),
    K.box('mg-front-counter-left', 184, 461, 56, 23, palette.near, mid),
    K.poly('mg-front-awning-right', [[368, 442], [420, 446], [438, 476], [349, 469]], '#b47791', mid),
    K.box('mg-front-counter-right', 366, 469, 58, 25, palette.near, mid),
    K.stall('mg-east-stall', 468, 334, 108, 105, '#b47891', { z: 19 }),
    K.path('mg-east-string', 'M 448 389 Q 510 395 578 383', null, { ...mid, stroke: '#d19b9b', strokeWidth: 2 }),
    K.path('mg-steam', 'M 220 405 Q 212 397 220 389 Q 226 382 221 376 M 386 401 Q 379 394 386 386 Q 391 380 387 373', null, { ...mid, stroke: '#c3a5b9', strokeWidth: 2 }),
    K.arch('mg-gate', 62, 108, 478, 394, '#a96a7e', near),
    K.path('mg-gate-ridge', 'M 81 118 Q 158 145 301 142 Q 444 145 521 118 Q 497 148 437 157 H 165 Q 105 151 81 118 Z',
      '#634868', near),
    K.path('mg-gate-tiles', 'M 136 147 L 150 166 M 177 155 L 185 169 M 223 157 L 227 170 M 379 157 L 375 170 M 425 154 L 417 169 M 466 147 L 452 166',
      null, { ...near, stroke: '#806079', strokeWidth: 3 }),
    K.box('mg-gate-header', 140, 177, 322, 20, '#754964', { ...near, radius: 4 }),
    K.path('mg-pillar-grain', 'M 182 266 L 174 342 M 196 273 L 190 329 M 420 264 L 430 347 M 404 269 L 412 321',
      null, { ...near, stroke: '#d28b92', strokeWidth: 3 }),
    K.box('mg-plaque', 272, 166, 58, 101, '#613c5d', { ...near, radius: 8 }),
    K.path('mg-moon-crest', 'M 310 185 C 282 181 272 211 285 229 C 296 245 319 239 324 222 C 305 226 293 205 310 185 Z',
      bone, prop),
    K.star('mg-plaque-star', 315, 202, 7, '#e4b97a', prop),
    K.banner('mg-gate-bunting', 195, 262 + (rng() - .5) * 4, 212, 7,
      ['#d68ba0', '#e7b27d', '#83b5a6', '#9c8cc0'], prop),
    K.stall('mg-ticket-booth', 33, 350, 155, 192, '#bd788d', near),
    K.box('mg-ticket-sign', 58, 370, 102, 28, '#634765', { ...prop, radius: 4 }),
    K.text('mg-ticket-lettering', 109, 389, 'TICKETS', 16, bone, { align: 'center', weight: 750, z: 60 }),
    K.bunny('mg-ticket-keeper', 104, 465, 1.02, '#c6b6d9', prop),
    K.box('mg-ticket-sill', 46, 462, 130, 14, '#dc9e83', { ...prop, radius: 3 }),
    K.box('mg-ticket-divider', 145, 414, 7, 49, '#a7697d', prop),
    K.box('mg-ticket-slot', 67, 493, 84, 13, '#543854', { ...prop, radius: 4 }),
    K.poly('mg-ticket-stack', [[119, 452], [137, 449], [140, 458], [122, 461]], '#e6bd8f', prop),
    K.path('mg-basket', 'M 148 574 Q 178 565 208 574 L 202 601 Q 178 611 154 601 Z M 151 581 Q 178 589 205 581 M 154 591 Q 178 598 202 591',
      '#b38573', prop),
    K.path('mg-basket-handle', 'M 155 573 Q 177 541 201 573', null,
      { ...near, stroke: '#a37e78', strokeWidth: 6 }),
    K.path('mg-notice-cord', 'M 474 444 L 510 421 L 548 454', null,
      { ...near, stroke: '#b48787', strokeWidth: 3 }),
    K.poly('mg-notice-roof', [[455, 448], [476, 435], [545, 443], [568, 461]], '#8d5f80', near),
    K.poly('mg-notice-board', [[467, 450], [553, 460], [549, 520], [466, 516]], '#5e4263', near),
    K.path('mg-notice-legs', 'M 478 514 L 472 565 M 543 517 L 548 566', null,
      { ...near, stroke: '#a37579', strokeWidth: 8 }),
    K.box('mg-notice-ledge', 456, 521, 111, 11, '#a9777b', { ...near, radius: 3 }),
    K.poly('mg-notice-paper', [[478, 462], [503, 465], [500, 486], [477, 482]], '#c7a3b6', prop),
    K.poly('mg-notice-arrow', [[520, 480], [534, 482], [534, 478], [545, 487], [533, 493], [534, 488], [519, 486]], '#e1aa82', prop),
    K.box('mg-notice-tile', 475, 500, 23, 16, '#c88b92', { ...prop, radius: 3 }),
    K.path('mg-planter-leaves', 'M 520 602 Q 491 569 500 558 Q 520 571 531 596 Q 530 555 546 546 Q 555 566 543 600 Q 554 579 573 575 Q 572 595 547 609 Z',
      '#709995', prop),
    K.poly('mg-planter-pot', [[507, 600], [560, 600], [551, 632], [516, 632]], '#a16b7d', prop),
    K.box('mg-planter-rim', 504, 598, 59, 10, '#c18990', { ...prop, radius: 3 }),
  ];

  for (const [i, [x, y]] of [[466, 391], [489, 393], [512, 392], [535, 390], [558, 387]].entries()) {
    primitives.push(K.ellipse(`mg-east-light-${i}`, x, y + 7, 6, 7, i % 2 ? '#e5a1a0' : '#f2bd81', { ...mid, strokeWidth: 2 }));
  }
  primitives.push(
    K.box('mg-path-crate', 40, 565, 45, 36, '#9d6a7c', { ...prop, radius: 3 }),
    K.box('mg-path-crate-top', 46, 538, 37, 26, '#ba8588', { ...prop, radius: 3 }),
    K.path('mg-path-crate-slats', 'M 46 577 H 79 M 46 589 H 79 M 51 550 H 77', null, { ...prop, stroke: '#704b68', strokeWidth: 2 }),
    K.path('mg-path-barrel', 'M 85 570 Q 98 565 110 570 L 110 603 Q 98 609 85 603 Z M 85 577 H 110 M 85 596 H 110', '#b38679', { ...prop, stroke: '#704b68', strokeWidth: 2 }),
    K.bunny('mg-walker', 307, 641, .72, '#c393aa', { ...prop, belly: '#e6c0ae' }),
    K.path('mg-walker-handle', 'M 318 619 Q 328 608 332 621', null, { ...prop, stroke: '#e9c5a0', strokeWidth: 2 }),
    K.ellipse('mg-walker-lantern', 332, 628, 7, 9, '#f3bc7f', { ...prop, strokeWidth: 2 }),
  );
  for (const [i, [x, y, r]] of [[58, 126, 4], [120, 81, 5], [263, 92, 6], [325, 49, 4],
    [479, 62, 6], [552, 143, 4], [64, 204, 5], [370, 298, 4]].entries()) {
    primitives.push(K.star(`mg-star-${i}`, x, y, r, '#9d95bf', { ...far, stroke: null }));
  }
  for (const [i, [x, y, size, fill]] of [[249, 384, 11, '#e4a879'], [274, 393, 12, '#db9a85'],
    [302, 395, 11, '#edbb83'], [327, 392, 12, '#ce94a2'], [352, 384, 11, '#e4a879'],
    [231, 423, 17, '#dfab83'], [267, 430, 17, '#e2ab90'], [305, 433, 18, amber],
    [342, 428, 18, mint], [379, 421, 17, '#dc9ba0']].entries()) {
    primitives.push(K.box(`mg-string-lantern-${i}`, x - size / 2, y + (rng() - .5) * 3,
      size, size * 1.24, fill, { ...mid, radius: size * .4 }));
  }

  primitives.push(
    K.path('mg-distant-skyline', 'M 24 347 V 330 H 59 V 319 L 77 309 L 95 319 V 337 H 134 V 326 H 160 V 345 H 201 V 337 H 232 V 354 H 24 Z M 377 353 V 340 H 409 V 327 H 441 V 335 H 469 V 316 L 489 305 L 509 316 V 330 H 540 V 321 H 576 V 352 Z', '#30284f', { z: 10, stroke: null }),
    K.path('mg-distant-windows', 'M 48 337 h 6 M 72 326 h 7 M 115 343 h 6 M 425 338 h 7 M 485 322 h 7 M 551 333 h 7', null, { z: 11, stroke: '#d79a83', strokeWidth: 3 }),
    K.path('mg-roof-texture-west', 'M 110 132 Q 189 153 263 151 M 152 143 l 8 7 M 205 150 l 6 6', null, { z: 35, stroke: '#f3c0a8', strokeWidth: 2, alpha: .25 }),
    K.path('mg-roof-texture-east', 'M 339 151 Q 415 153 492 132 M 391 150 l -6 6 M 445 143 l -8 7', null, { z: 35, stroke: '#f3c0a8', strokeWidth: 2, alpha: .25 }),
    K.path('mg-ground-texture', 'M 239 537 H 281 M 325 537 H 374 M 224 556 H 262 M 357 556 H 390 M 243 615 H 275 M 350 615 H 386 M 215 635 H 258 M 369 635 H 411', null, { z: 35, stroke: '#e1a8a6', strokeWidth: 2, alpha: .24 }),
    K.path('mg-awning-folds-west', 'M 39 376 L 54 353 M 74 351 L 68 366 M 170 353 L 182 381', null, { z: 35, stroke: '#f5c7b0', strokeWidth: 2, alpha: .23 }),
    K.path('mg-awning-folds-east', 'M 483 337 L 478 359 M 559 337 L 570 359', null, { z: 35, stroke: '#f5c7b0', strokeWidth: 2, alpha: .23 }),
    K.glow('mg-lantern-pool-west', 240, 484, 42, '#ffbd78', .2, 21),
    K.glow('mg-lantern-pool-east', 417, 487, 40, '#ffbd78', .2, 21),
    K.bunny('mg-market-visitor', 238, 542, .72, '#c6a9be', { z: 30, belly: '#edc8b0', prop: K.path('parcel', 'M 8 -18 h 12 v 11 h -12 Z', '#d9a780', { strokeWidth: 2 }) }),
    K.bunny('mg-market-customer', 408, 577, .75, '#a99bbb', { z: 30, belly: '#e5c5b7', prop: K.path('cup', 'M 9 -20 h 9 l -2 8 h -6 Z', '#e6b38e', { strokeWidth: 2 }) }),
    K.path('mg-roof-bird', 'M 546 286 q 5 -7 10 0 q 5 -7 10 0', null, { z: 30, stroke: '#c3aec3', strokeWidth: 2 }),
    K.path('mg-edge-pennants', 'M 25 285 L 25 318 M 25 288 L 49 294 L 25 301 M 576 274 L 576 310 M 576 278 L 553 285 L 576 293', '#c68a9b', { z: 30, stroke: '#6e526f', strokeWidth: 2 }),
    K.path('mg-edge-flowerpots', 'M 29 615 h 24 l -3 20 h -18 Z M 37 614 q -8 -15 -4 -20 q 9 4 9 17 q 2 -17 10 -19 q 3 10 -8 22 M 555 642 h 22 l -3 12 h -16 Z M 565 640 q -8 -12 -5 -17 q 8 3 8 14 q 1 -11 8 -14', '#987f85', { z: 30, stroke: '#5f4c65', strokeWidth: 2 }),
    ...[69, 124, 460, 518, 563].map((x, i) => K.star(`mg-floating-spark-${i}`, x + (rng() - .5) * 8, 205 + (i % 2) * 27 + (rng() - .5) * 8, 3, '#e5b38d', { z: 11, stroke: null })),
    K.box('mg-bottom-shade-soft', 16, 620, 570, 36, '#100d25', { z: 1, stroke: null, alpha: .07 }),
    K.box('mg-bottom-shade-deep', 16, 638, 570, 18, '#100d25', { z: 1, stroke: null, alpha: .12 }),
  );

  for (const p of primitives) {
    for (const child of p.children ?? []) child.id = `${p.id}-${child.id}`;
  }

  return {
    id: 'moon-gate', title: meta.title, subtitle: '1 / 5', clockSeconds: meta.clockSeconds, palette, primitives,
    differences: [
      { id: 'mg-crest', warmup: true, name: 'Missing moon crest', kind: 'missing', target: 'mg-moon-crest',
        params: {}, x: 301, y: 212, r: 49 },
      { id: 'mg-latch', name: 'Ticket window latch', kind: 'added', target: 'mg-ticket-divider',
        params: { primitive: K.box('mg-added-latch', 136, 432, 18, 7, '#d1a782', { ...prop, radius: 2 }), z: 40 },
        x: 145, y: 436, r: 35 },
      { id: 'mg-paper', name: 'Mint lantern turns gold', kind: 'recolored', target: 'mg-string-lantern-8',
        params: { fill: '#ffd693' }, x: 342, y: 440, r: 34 },
      { id: 'mg-weave', name: 'Smaller wicker basket', kind: 'rescaled', target: 'mg-basket',
        params: { scale: .85 }, x: 178, y: 587, r: 39 },
      { id: 'mg-tile', name: 'Notice board tile slides right', kind: 'moved', target: 'mg-notice-tile',
        params: { dx: 30, dy: 0 }, x: 502, y: 508, r: 40 },
    ],
  };
}

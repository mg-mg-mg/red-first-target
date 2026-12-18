export const MARKS = Object.freeze({
  shallows: { id: 'shallows', name: 'Jetty Shallows', minM: 8, maxM: 18,
    bias: { smelt: 1, perch: 1, bream: 1, carp: 0.12, pike: 0.12, herring: 0.12, eel: 0.12, mullet: 0.01, tench: 0.015 } },
  reeds: { id: 'reeds', name: 'Reed Beds', minM: 16, maxM: 28,
    bias: { smelt: 0.12, perch: 1, bream: 0.12, carp: 1, pike: 1, herring: 0.12, eel: 0.12, mullet: 0.01, tench: 0.015 } },
  deep: { id: 'deep', name: 'Deep Buoy', minM: 30, maxM: 42,
    bias: { smelt: 0.12, perch: 0.12, bream: 0.12, carp: 1, pike: 1, herring: 1, eel: 1, mullet: 0.10, tench: 0.015 } },
});

export const TIMING = Object.freeze({
  maxStep: 1 / 30, shotStep: 1 / 60,
  dayStart: 300, dayEnd: 1260, dayCapacity: 32,
  morning: 420, noon: 720, dusk: 1020, night: 1200, lanternOn: 1020,
  sunSpan: 900, moonSpan: 360,
  castCost: 15, fightCost: 10, landingCost: 5, wind: 1.5,
  charge: 0.90, chargePeriod: 1.80, flight: 0.70,
  swellY: 3, swellYPeriod: 2.4, swellX: 4, swellXPeriod: 3.6,
  biteDelayMin: 2, biteDelayMax: 9,
  active: 2.2, inactive: 0.7, baitMatch: 1.7, baitMismatch: 0.55,
  firstNibble: 0.80, secondNibble: 0.40, nibbleDip: 8, nibbleDuration: 0.22,
  strike: 0.65, early: 2, missed: 1.5,
  reel: 0.20, greenMin: 0.45, greenMax: 0.80, greenMultiplier: 1.45,
  tensionHold: 0.24, tensionRelease: 0.32, hookTension: 0.55, calmTension: 0.78,
  runGapMin: 1.4, runGapMax: 2.8, warning: 0.40, runMin: 0.70, runMax: 1.30,
  runTensionHold: 1.40, runTensionRelease: 0.40, giveLine: 0.05, runDisplacement: 70,
  staminaProgress: 0.85, staminaRelease: 0.28, tiredGapMultiplier: 2, tiredRunMultiplier: 0.5,
  snapTension: 0.98, snap: 0.70, spitTension: 0.12, spit: 1.80, escape: 1.60,
  landingZoom: 1.06, zoomIn: 0.12, zoomOut: 0.48,
  landing: 2.60, landingFade: 0.20,
  rippleTick: 0.36, rippleLife: 0.90, rippleRun: 0.85,
  ratchetHz: 8, toneMin: 180, toneMax: 720, toneWarning: 80,
  weightCurve: 2, weightJitterMin: 0.97, weightJitterMax: 1.03, minCoins: 1,
});

export const PALETTE = Object.freeze({
  dawnTop: '#847CA9', dawnHorizon: '#FFC69B',
  dayTop: '#83C7DF', dayHorizon: '#FFECD1',
  noonTop: '#439DC6', noonHorizon: '#CDF3ED',
  duskTop: '#65547F', duskHorizon: '#FF976B',
  nightTop: '#101C38', nightHorizon: '#475477',
  sun: '#FFE497', moon: '#FFFBE6', cloud: '#FFF2D8',
  waterSurface: '#469E9D', waterMid: '#246D79', waterDeep: '#103449',
  foam: '#ECFEED', ripple: '#98DFD2', reflection: '#FFD590',
  jettyWood: '#AB7049', jettyDark: '#503431', reed: '#526B43',
  lantern: '#FFB54F', hills: '#586879', star: '#F2F2D5',
  paper: '#FFF1CE', paperEdge: '#BF9865', ink: '#192E39',
  inkSoft: '#51605E', amberAccent: '#F6A32C', greenBand: '#60C884',
  redDanger: '#E45349', fishSilver: '#C6DDDD', fishOlive: '#839552',
  fishGold: '#FFBA46', fishDark: '#274755', finRed: '#DA6043',
});

export const STAGE = Object.freeze({ width: 1280, height: 800, waterY: 356 });
export const GAME_TITLE = 'KELPLINE';
export const SKY_STOPS = Object.freeze([
  { minute: TIMING.dayStart, palette: 'dawn', daylight: 0.48 },
  { minute: 480, palette: 'day', daylight: 0.85 },
  { minute: TIMING.noon, palette: 'noon', daylight: 1 },
  { minute: TIMING.dusk, palette: 'day', daylight: 0.85 },
  { minute: 1140, palette: 'dusk', daylight: 0.48 },
  { minute: TIMING.dayEnd, palette: 'night', daylight: 0.14 },
]);

export const BODY_ARC = Object.freeze({ startX: 80, spanX: 1120, rise: 284 });
export const CAST_GEOMETRY = Object.freeze({
  keyboardAim: { x: 640, y: 480 }, aimStep: 20,
  minRange: 8, xOffset: 240, pixelsPerMetre: 22, minY: 420, maxY: 540, flightPeak: 160, fishDepth: 100,
});

export const RODS = Object.freeze({
  cane: { id: 'cane', name: 'Cane', cost: 0, reach: 26, power: 0.85 },
  fibre: { id: 'fibre', name: 'Fibre', cost: 60, reach: 36, power: 1 },
  carbon: { id: 'carbon', name: 'Carbon', cost: 180, reach: 46, power: 1.2 },
});

export const BAITS = Object.freeze({
  worm: { id: 'worm', name: 'Worm', cost: 12, pack: 6 },
  sweetcorn: { id: 'sweetcorn', name: 'Sweetcorn', cost: 10, pack: 6 },
  minnow: { id: 'minnow', name: 'Minnow', cost: 18, pack: 4 },
  jig: { id: 'jig', name: 'Glow jig', cost: 22, pack: 3 },
});

export const STARTING_WORMS = 12;
export const NEXT_DAY_BUTTON = Object.freeze({ x: 964, y: 664, width: 212, height: 54 });

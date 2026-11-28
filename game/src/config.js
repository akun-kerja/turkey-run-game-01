// Feathered Fugitive: every tuning number and colour in one place. The playfield is a
// fixed 1280x720 logical area; the renderer scales it to the window, so no rule
// below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 640 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Pixels of scroll per metre of distance, and the total run to freedom. */
export const METRE_PX = 30;
export const ESCAPE_METRES = 1500;

export const TURKEY = {
  width: 64,
  height: 58,
  duckHeight: 34,
  runSpeed: 340,
  jumpSpeed: 980,
  gravity: 2100,
  invulnerable: 1.6,
  hideSeconds: 2.5,
  /** Double jump: one extra jump while airborne, a little weaker. */
  doubleJumpSpeed: 820,
  /** Dash: a forward burst, with a cooldown the HUD shows. */
  dashSpeed: 620,
  dashSeconds: 0.22,
  dashCooldown: 1.6,
};

export const LIVES = 3;

export const FARMER = {
  width: 66,
  height: 96,
  /** Screen x where the farmer starts: just inside the left edge, visible. */
  startX: 30,
  /** Turkey x below which the farmer starts gaining, and above which he falls back. */
  creepLine: 300,
  safeLine: 620,
  /** He always creeps closer, even when the turkey runs well. */
  creepPerSecond: 8,
  gainPerSecond: 26,
  losePerSecond: 20,
  stumbleGain: 95,
  featherLoss: 10,
  nearMissLoss: 16,
  /** When the farmer is this close to the turkey he lunges. */
  lungeRange: 230,
  lungeSpeed: 520,
};

export const SCROLL = {
  base: 330,
  perStage: 34,
  sprintBonus: 42,
  featherBonus: 46,
  featherBonusSeconds: 0.8,
};

export const SPAWN = {
  /** Seconds between obstacle spawns, by stage: shorter and faster as it gets harder. */
  interval: [1.15, 0.95, 0.8],
  featherInterval: 1.5,
  potInterval: 2.4,
};

export const POINTS = { corn: 50, drumstick: 150, nearMiss: 15 };

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'feathered-fugitive.best';

export const PALETTE = {
  skyTop: '#f9e9c4',
  skyBottom: '#f0bd7e',
  sun: '#f2c94c',
  cloud: '#fff6e0',
  hillFar: '#a8b06a',
  hillNear: '#7d9a4a',
  grass: '#6d8f3f',
  dirt: '#8a6238',
  dirtDark: '#6f4c2a',
  barn: '#a34a2e',
  barnRoof: '#7c3a22',
  fence: '#7a5230',
  hay: '#e0aa3e',
  hayDark: '#b9852c',
  forestFloor: '#4a6b35',
  forestDark: '#2f4a26',
  leaf: ['#d98e32', '#c94f38', '#e8b64c'],
  kitchenWall: '#e8d3ae',
  kitchenFloor: '#b98a5e',
  oven: '#3a3a44',
  ovenGlow: '#e8703a',
  knife: '#d7dde6',
  knifeHandle: '#5a3a22',
  pot: '#4a4a55',
  turkeyBody: '#8a5a2b',
  turkeyDark: '#6f4520',
  tail: ['#b85c1e', '#d98e32', '#e8b64c', '#a34a2e'],
  head: '#e8dcc8',
  wattle: '#d94f3d',
  beak: '#e8a33c',
  farmerShirt: '#c94f38',
  farmerOveralls: '#4a6b8a',
  farmerSkin: '#e8b88a',
  farmerHat: '#d9b64a',
  panel: 'rgba(46, 33, 24, 0.82)',
  panelEdge: '#e8a33c',
  text: '#f7e8c8',
  textDim: '#d9c49a',
  danger: '#e5534b',
  good: '#7dc383',
  gold: '#f2c94c',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

// Gobble Run tuning: every number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720, groundY: 620 };
export const STEP = 1 / 60;
export const TURKEY_X = 300;
export const TURKEY = { w: 78, h: 64, slideH: 34, jumpV: 980, gravity: 2600, maxFall: 1200 };
export const LIVES = 3;
export const GOAL_METRES = 2200;
export const STAGES = [
  { name: 'FARMYARD', sub: 'Dawn — escape the yard', from: 0, to: 600, speed: 360, spawn: 1.05 },
  { name: 'BARN & CORNFIELD', sub: 'Day — through the corn', from: 600, to: 1400, speed: 420, spawn: 0.9 },
  { name: 'KITCHEN', sub: 'Dusk — past the oven', from: 1400, to: 2200, speed: 470, spawn: 0.78 },
];
export const CORN_POINTS = 25;
export const FEATHER_POINTS = 100;
export const BEST_KEY = 'gobble-run-best';

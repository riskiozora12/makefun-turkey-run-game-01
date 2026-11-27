// config.js — tuning constants and stage layouts for Gravy Run.
// A turkey escapes Thanksgiving dinner: farmyard, barn, then kitchen.
// All numbers are in pixels and seconds; the view is 1280x720.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const CELL = 40;
export const COLS = 32;
export const ROWS = 18;

// The turkey.
export const TURKEY_SPEED = 250; // px per second
export const TURKEY_RADIUS = 16;
export const DASH_MULT = 2.6; // dash speed multiplier
export const DASH_TIME = 0.16; // seconds of dash
export const DASH_COOLDOWN = 1.1; // seconds before the next dash
export const DASH_NOISE = 430; // how far away the farmer hears a dash
export const HIDE_RANGE = 46; // how close to a haystack the turkey must be to hide

// The farmer, one speed per stage.
export const FARMER_SPEED = [185, 208, 230];
export const FARMER_CHASE_MULT = 1.28;
export const FARMER_RADIUS = 18;
export const FARMER_VISION = 275; // px; the farmer spots the turkey inside this
export const FARMER_CATCH = 34; // px; closer than this and the turkey is caught
export const FARMER_SEARCH_TIME = 3.2; // seconds the farmer searches the last seen spot

// Hazards.
export const KNIFE_SPEED = 540;
export const KNIFE_INTERVAL = [0, 3.4, 1.8]; // seconds between knives, per stage (0 = none)
export const KNIFE_TELEGRAPH = 0.55; // warning flash before a knife flies
export const KNIFE_RADIUS = 10;

// Scoring and lives.
export const LIVES = 3;
export const CORN_SCORE = 10;
export const CORN_PER_STAGE = 9;
export const STAGE_BONUS = 100;
export const ESCAPE_BONUS = 500;
export const INVULN_TIME = 1.6; // seconds of safety after losing a life

// Map legend:
//   '#' fence or wall (solid, blocks sight)   'H' haystack (solid, hides the turkey)
//   'C' crate (solid, blocks sight)           'O' oven (solid and hot: touching it hurts)
//   'T' turkey spawn   'F' farmer spawn   'E' exit (reach it to clear the stage)
//   ' ' open floor (corn is scattered on it by seeded chance, never on a solid cell)
export const STAGES = [
  {
    name: 'Farmyard',
    sub: 'Stage 1 — slip past the farmer',
    floor: '#79a94b',
    floorAlt: '#71a043',
    wall: '#8a6b42',
    wallTop: '#a08050',
    accent: '#e8b64c',
    map: [
      '################################',
      '#                              #',
      '#  H        C       H       E  #',
      '#                              #',
      '#       C           H          #',
      '#                              #',
      '#  H        C       H          #',
      '#                              #',
      '#       C           H          #',
      '#                              #',
      '#  H        C       H          #',
      '#                              #',
      '#       C           H          #',
      '#                              #',
      '#  H        C       H          #',
      '#                              #',
      '#  T                    F      #',
      '################################',
    ],
  },
  {
    name: 'Barn',
    sub: 'Stage 2 — crates, shadows, hurry',
    floor: '#9a7b4f',
    floorAlt: '#8f7046',
    wall: '#6b4e2e',
    wallTop: '#7d5c36',
    accent: '#d9a441',
    map: [
      '################################',
      '#                              #',
      '#  C   H      C     H      E   #',
      '#                              #',
      '#      C        H       C      #',
      '#                              #',
      '#  H       C        C      H   #',
      '#                              #',
      '#      C        H       C      #',
      '#                              #',
      '#  C   H      C     H       C  #',
      '#                              #',
      '#      C        H       C      #',
      '#                              #',
      '#  H       C        C      H   #',
      '#                              #',
      '#  T                    F      #',
      '################################',
    ],
  },
  {
    name: 'Kitchen',
    sub: 'Stage 3 — the oven is lit',
    floor: '#c9b8a3',
    floorAlt: '#bfae97',
    wall: '#5d5348',
    wallTop: '#6f6355',
    accent: '#e2572b',
    map: [
      '################################',
      '#                              #',
      '#  C       O        C      E   #',
      '#                              #',
      '#      C        O       C      #',
      '#                              #',
      '#  H       C        O      C   #',
      '#                              #',
      '#      C        O       C      #',
      '#                              #',
      '#  C   H      O     C       H  #',
      '#                              #',
      '#      C        O       C      #',
      '#                              #',
      '#  H       C        O      C   #',
      '#                              #',
      '#  T                    F      #',
      '################################',
    ],
  },
];

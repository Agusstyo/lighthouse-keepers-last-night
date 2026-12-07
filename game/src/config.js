// The Night Train to Malang — shared tuning: a fixed 1280x480 logical stage
// (exactly the screenshot frame), palette, fonts and score constants.

export const FIELD = { width: 1280, height: 480 };

export const STEP = 1 / 60;

export const LAYOUT = {
  hudH: 52,          // top objective / stats bar
  sceneTop: 52,
  sceneBottom: 306,  // characters' feet sit above this line
  groundY: 292,
  panelTop: 306,     // narration / dialogue panel
  panelBottom: 402,
  invTop: 402,       // inventory bar
  invBottom: 480,
};

export const PALETTE = {
  ink: '#10131c',
  panel: '#1b2030',
  panelEdge: '#3a4260',
  paper: '#f6ecd8',
  text: '#f2f4f8',
  muted: '#aeb6c9',
  gold: '#f2c94c',
  goldDark: '#b8860b',
  teal: '#2fb3a6',
  coral: '#ff7a5c',
  green: '#57c785',
  skyDusk1: '#2b2a55',
  skyDusk2: '#7a3b69',
  skyDusk3: '#e8834f',
  dawn1: '#f7c873',
  dawn2: '#e8834f',
  dawn3: '#5b4a7a',
  wood: '#6b4a2f',
  woodDark: '#4a3220',
  brass: '#c9a24b',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const FONT_SERIF = 'Georgia, "Times New Roman", serif';

export const SCORE = {
  perPuzzle: 100,
  puzzles: 6,
  hintPenalty: 75,
  timeBonusMax: 600,
  timeBonusPerSecond: 0.5,
};

export function gradeFor(total) {
  if (total >= 950) return 'S';
  if (total >= 850) return 'A';
  if (total >= 700) return 'B';
  if (total >= 550) return 'C';
  return 'D';
}

export const BEST_KEY = 'night-train-malang.best';

export const TITLE = 'The Night Train to Malang';
export const TITLE_SHORT = ['NIGHT TRAIN', 'TO MALANG'];

/** Inventory slot geometry shared by renderer and tests. */
export const SLOT = { w: 92, h: 44, gap: 10, count: 8 };

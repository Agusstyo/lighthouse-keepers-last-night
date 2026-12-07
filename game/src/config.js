// The Night Train to Malang — shared constants (v3 polish build).
// Every number here comes from the fixed v2 design; v3 only changes how
// the game looks, never what it scores or says.

export const FIELD = { w: 1280, h: 480 };

export const LAYOUT = {
  hudH: 52,
  sceneTop: 52,
  sceneBottom: 306,
  groundY: 292,
  panelTop: 306,
  panelBottom: 402,
  invTop: 402,
  invBottom: 480,
};

export const SLOT = { w: 92, h: 44, gap: 10, count: 8, x0: 12 };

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

export const TITLE = 'The Night Train to Malang';
export const TITLE_SHORT = ['NIGHT TRAIN', 'TO MALANG'];
export const BEST_KEY = 'night-train-malang.best';

export const PAL = {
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
  carriageWall: '#3a2a1c',
  doorWoodHi: '#8a6238',
  doorWoodLo: '#7d5636',
  carpet: '#7a2430',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
export const FONT_SERIF = 'Georgia, "Times New Roman", serif';

// Item catalogue. trainTicket + notebook are v3 satchel flavour (B6):
// no puzzle uses them, they just make the courier's satchel feel lived-in.
export const ITEMS = {
  parcelTag: { name: 'Parcel Tag', blurb: 'Your courier tag: “For Ibu Sari — handle with care.”' },
  trainTicket: { name: 'Train Ticket', blurb: 'Night train to Malang. Berth 7, second sleeper. The conductor punched it twice.' },
  notebook: { name: 'Notebook', blurb: 'Your courier notebook: names, parcels, small kindnesses. Tonight’s page is still blank.' },
  spectacles: { name: 'Spectacles', blurb: 'Ibu Sari’s spectacles, found glinting in the planter.' },
  hairpin: { name: 'Hairpin', blurb: 'A sturdy steel hairpin. Slim enough for a jammed latch.' },
  brassKey: { name: 'Brass Key', blurb: 'The sleeper-carriage spare key from Dedi’s toolbox.' },
  baggageTag: { name: 'Tag #47', blurb: 'Baggage tag #47, stamped “ANGGREK — baggage car”.' },
  rag: { name: 'Clean Rag', blurb: 'A clean cotton rag from the green coat’s pocket.' },
  oilCan: { name: 'Oil Can', blurb: 'A full can of lamp oil.' },
  lantern: { name: 'Lantern', blurb: 'An unlit carriage lantern, dry as a bone.' },
  litLantern: { name: 'Lit Lantern', blurb: 'Filled and lit. Its warm glow pushes back the dark.' },
  brooch: { name: 'Brooch', blurb: 'The heirloom brooch — gold filigree with a red stone.' },
};

export const SCENE_NUMBER = { platform: 1, carriage: 2, baggage: 3, ending: 3 };

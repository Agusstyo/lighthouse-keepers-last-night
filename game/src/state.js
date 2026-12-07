// Game state: flags, the objective chain, the clock and the score.
// One object holds everything the story remembers, so the NPC, the HUD
// and the ending can all read the same truth.

export const PUZZLE_TOTAL = 6;

export const OBJECTIVES = [
  { id: 'talk', text: 'Speak with Ferran the ferryman' },
  { id: 'supplies', text: 'Search the crates for the brass key and oil' },
  { id: 'unlock', text: 'Unlock the lighthouse door' },
  { id: 'logbook', text: 'Read the keeper\u2019s logbook' },
  { id: 'gather', text: 'Gather the crank handle and matches' },
  { id: 'light', text: 'Light the great lamp before the ship arrives' },
];

export const HINTS = {
  talk: [
    'Ferran waits by his lantern on the pier. Click him to talk.',
    'Ask Ferran about the lamp and the ship, then promise to light it.',
  ],
  supplies: [
    'The crates beside Ferran hold the spare key and lamp oil.',
    'Click the crates to take the brass key and the oil can.',
  ],
  unlock: [
    'The lighthouse door is locked. Something brass might open it.',
    'Click the brass key in your satchel, then click the lighthouse door.',
  ],
  logbook: [
    'The old keeper kept a logbook on the lectern.',
    'Click the logbook — it says where the crank handle is kept.',
  ],
  gather: [
    'The logbook mentioned a chest, and something dry on the shelf.',
    'Open the chest for the crank handle; take the matchbox from the shelf.',
  ],
  light: [
    'The lamp needs its crank fitted, oil in the tank, winding, then a flame.',
    'Use the crank, then the oil can, click the lamp three times to wind, then use the matchbox.',
  ],
};

export function createState() {
  return {
    scene: 'harbor',
    keeper: { x: 300, y: 520, tx: 300, ty: 520, facing: 1, walking: false, step: 0 },
    inventory: [],
    selected: null,
    flags: {
      talkedToFerran: false,
      tookKeyBeforeTalk: false,
      cratesLooted: false,
      doorUnlocked: false,
      logbookRead: false,
      chestOpened: false,
      matchboxTaken: false,
      crankFitted: false,
      lampOiled: false,
      windCount: 0,
      lampLit: false,
    },
    puzzlesDone: [],
    hintsUsed: 0,
    hintStep: {},
    startedAt: 0,
    frozenAt: null,
    dialogue: null,
    message: null,
    hoverId: null,
    mouse: { x: -100, y: -100 },
    pending: null,
    sparkles: [],
    fade: 0,
    fadeTo: null,
    titleCard: null,
    climaxAt: null,
    ending: false,
    score: null,
    muted: false,
    shotMode: false,
    frozen: false,
    frozenTime: 2.0,
    panel: null,
  };
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function giveItem(state, itemId) {
  if (!hasItem(state, itemId)) state.inventory.push(itemId);
}

export function solvePuzzle(state, puzzleId) {
  if (!state.puzzlesDone.includes(puzzleId)) state.puzzlesDone.push(puzzleId);
}

export function isSolved(state, puzzleId) {
  return state.puzzlesDone.includes(puzzleId);
}

export function currentObjective(state) {
  for (const objective of OBJECTIVES) {
    if (!state.puzzlesDone.includes(objective.id)) return objective;
  }
  return null;
}

export function elapsedSeconds(state, nowMs) {
  if (state.frozenAt !== null) return state.frozenAt;
  if (state.shotMode) return 204;
  return Math.max(0, Math.floor((nowMs - state.startedAt) / 1000));
}

export function formatClock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function computeScore(state, nowMs) {
  const seconds = elapsedSeconds(state, nowMs);
  const puzzlePoints = state.puzzlesDone.length * 1000;
  const timeBonus = Math.max(0, 1800 - seconds * 2);
  const hintPenalty = state.hintsUsed * 150;
  const total = puzzlePoints + timeBonus - hintPenalty;
  const grade = total >= 7000 ? 'S' : total >= 6000 ? 'A' : total >= 4500 ? 'B' : 'C';
  return { seconds, puzzlePoints, timeBonus, hintPenalty, total, grade };
}

export function sceneNumber(sceneId) {
  return { harbor: 1, interior: 2, lamp: 3 }[sceneId] ?? 1;
}

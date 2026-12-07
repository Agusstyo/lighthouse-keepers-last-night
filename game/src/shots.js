// Screenshot staging and the automated playtest. Shot mode freezes a
// hand-arranged moment so the four screenshots are deterministic;
// selftest drives the whole solution and checks the ending is reached.
import { giveItem, solvePuzzle, computeScore } from './state.js';
import { ferranTree } from './dialogue.js';

export function stageShot(state, name) {
  state.shotMode = true;
  state.frozen = true;
  state.frozenTime = 2.0;
  state.titleCard = null;
  state.fade = 0;
  if (name === 'harbor') {
    // Cover: key taken before hello, so Ferran's memory line is open,
    // with the key and oil already in the satchel.
    state.scene = 'harbor';
    state.keeper.x = 348; state.keeper.y = 548; state.keeper.facing = 1;
    giveItem(state, 'brassKey');
    giveItem(state, 'oilCan');
    state.flags.cratesLooted = true;
    state.flags.tookKeyBeforeTalk = true;
    solvePuzzle(state, 'supplies');
    state.dialogue = ferranTree(state);
    state.sparkles = [{ x: 695, y: 445, at: 0, seed: 0.7 }];
    state.hoverId = 'crates';
    state.mouse = { x: 695, y: 445 };
  } else if (name === 'interior') {
    state.scene = 'interior';
    state.keeper.x = 500; state.keeper.y = 562; state.keeper.facing = 1;
    giveItem(state, 'brassKey');
    giveItem(state, 'oilCan');
    giveItem(state, 'crank');
    giveItem(state, 'matchbox');
    state.flags.cratesLooted = true;
    state.flags.talkedToFerran = true;
    state.flags.doorUnlocked = true;
    state.flags.logbookRead = true;
    state.flags.chestOpened = true;
    state.flags.matchboxTaken = true;
    for (const p of ['talk', 'supplies', 'unlock', 'logbook', 'gather']) solvePuzzle(state, p);
    state.message = { text: 'The crank handle, oiled and wrapped in cloth.', until: Infinity };
    state.sparkles = [{ x: 635, y: 490, at: 0, seed: 1.3 }];
    state.hoverId = 'chest';
    state.mouse = { x: 712, y: 548 };
  } else if (name === 'storm') {
    state.scene = 'lamp';
    state.keeper.x = 428; state.keeper.y = 566; state.keeper.facing = 1;
    giveItem(state, 'brassKey');
    giveItem(state, 'oilCan');
    giveItem(state, 'crank');
    giveItem(state, 'matchbox');
    state.flags.talkedToFerran = true;
    state.flags.cratesLooted = true;
    state.flags.doorUnlocked = true;
    state.flags.logbookRead = true;
    state.flags.chestOpened = true;
    state.flags.matchboxTaken = true;
    state.flags.crankFitted = true;
    state.flags.lampOiled = true;
    state.flags.windCount = 3;
    state.flags.lampLit = true;
    for (const p of ['talk', 'supplies', 'unlock', 'logbook', 'gather', 'light']) solvePuzzle(state, p);
    state.message = { text: 'She catches! Light, at last — now sweep, old girl, sweep!', until: Infinity };
    state.sparkles = [{ x: 640, y: 330, at: 0, seed: 2.1 }];
  } else if (name === 'ending') {
    stageShot(state, 'storm');
    state.frozenAt = 204;
    state.score = computeScore(state, 0);
    state.ending = true;
    state.message = null;
  }
}

export function runSelftest(api) {
  const { state } = api;
  const steps = [];
  const check = (label, ok) => steps.push(`${ok ? 'ok' : 'FAIL'} ${label}`);

  api.act('ferran');
  check('dialogue opens', state.dialogue !== null);
  api.choose(2); // "I'll get it lit."
  check('talked to Ferran', state.flags.talkedToFerran && state.dialogue === null);

  api.act('crates');
  check('key and oil taken', state.inventory.includes('brassKey') && state.inventory.includes('oilCan'));

  api.select('brassKey');
  api.act('door');
  check('door unlocked into interior', state.scene === 'interior' && state.flags.doorUnlocked);

  api.act('chest');
  check('chest stuck before logbook', !state.inventory.includes('crank'));
  api.act('logbook');
  check('logbook read', state.flags.logbookRead);
  api.act('chest');
  check('crank taken', state.inventory.includes('crank'));
  api.act('shelf');
  check('matchbox taken', state.inventory.includes('matchbox'));

  api.act('stairs');
  check('reached lamp room', state.scene === 'lamp');

  api.act('lamp');
  check('lamp refuses without crank', !state.flags.crankFitted);
  api.select('crank');
  api.act('lamp');
  check('crank fitted', state.flags.crankFitted);
  api.select('oilCan');
  api.act('lamp');
  check('lamp oiled', state.flags.lampOiled);
  api.act('lamp'); api.act('lamp'); api.act('lamp');
  check('lamp wound three times', state.flags.windCount === 3);
  api.select('matchbox');
  api.act('lamp');
  check('lamp lit', state.flags.lampLit);

  api.finishClimax();
  check('ending reached', state.ending === true);
  check('all puzzles solved', state.puzzlesDone.length === 6);
  check('score computed', state.score !== null && state.score.total > 0);

  const passed = steps.every((s) => s.startsWith('ok'));
  const score = state.score ? state.score.total : 0;
  const verdict = passed ? `SELFTEST PASS score=${score}` : `SELFTEST FAIL score=${score}`;
  document.title = verdict;
  const status = document.getElementById('status');
  if (status) status.textContent = `${verdict} | ${steps.join(' | ')}`;
  return passed;
}

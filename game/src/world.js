// The Night Train to Malang — game rules (v3 build, fixed v2 design).
// Pure logic: no canvas, no DOM. Actions return a sound kind string so
// main.js can blip without the world knowing about audio.
import { ITEMS, SCORE } from './config.js';

export function freshState() {
  return {
    scene: 'platform',
    puzzles: 0,
    inventory: ['parcelTag', 'trainTicket', 'notebook'],
    selected: null,
    dialogue: null,
    narration: 'Rain hisses on the platform roof. Somewhere aboard, a brooch is missing.',
    objective: 'Talk to Conductor Harjo',
    hints: 0,
    elapsed: 0,
    sound: true,
    mercy: 0,
    bold: 0,
    hover: null,
    flags: {
      metConductor: false, ibuAsked: false, hasSpectacles: false, clue7: false,
      boarded: false, toolboxOpen: false, hasKey: false, door7Open: false,
      coatSearched: false, lanternLit: false, crateRevealed: false,
      crateOpen: false, hasBrooch: false, finished: false,
    },
  };
}

const OBJECTIVE_TARGET = {
  'Talk to Conductor Harjo': 'conductor',
  'Talk to Ibu Sari on the bench': 'ibu',
  'Search the planter for the spectacles': 'planter',
  'Return the spectacles to Ibu Sari': 'ibu',
  'Board the train and find compartment 7': 'trainDoor',
  'Find compartment 7 — ask Porter Dedi': 'porter',
  'Open Dedi’s jammed toolbox': 'toolbox',
  'Unlock compartment 7 with the brass key': 'door7',
  'Search the green coat': 'coat',
  'Take tag #47 to the baggage car': 'baggageDoor',
  'Combine the oil can with the lantern': null,
  'Use the lit lantern on the dark crate stack': 'darkStack',
  'Open the crate marked “ANGGREK”': 'anggrek',
  'Take the heirloom brooch': 'broochPick',
  'Return the brooch to Ibu Sari': 'returnDoor',
};

export function createWorld() {
  const state = freshState();

  function has(id) { return state.inventory.includes(id); }
  function give(id) { if (!has(id)) state.inventory.push(id); }
  function take(id) {
    const i = state.inventory.indexOf(id);
    if (i >= 0) state.inventory.splice(i, 1);
    if (state.selected === id) state.selected = null;
  }
  function solve(n) { if (n > state.puzzles) state.puzzles = n; }
  function say(text) { state.narration = text; }
  function aim(text) { state.objective = text; }

  function reset() { Object.assign(state, freshState()); }

  function objectiveTarget() {
    if (state.objective === 'Light the way: find a lantern and oil') {
      return has('lantern') ? 'oilPick' : 'lanternPick';
    }
    const t = OBJECTIVE_TARGET[state.objective];
    return t === undefined ? null : t;
  }

  function hotspots() {
    const f = state.flags;
    if (state.scene === 'platform') {
      return [
        { id: 'conductor', label: 'Conductor Harjo', x: 532, y: 124, w: 76, h: 170 },
        { id: 'ibu', label: 'Ibu Sari', x: 262, y: 146, w: 88, h: 150 },
        { id: 'planter', label: 'Planter', x: 442, y: 250, w: 104, h: 46 },
        { id: 'bench', label: 'Bench', x: 176, y: 244, w: 120, h: 52 },
        { id: 'lamp', label: 'Platform Lamp', x: 630, y: 118, w: 44, h: 176 },
        { id: 'clock', label: 'Station Clock', x: 804, y: 70, w: 48, h: 48 },
        { id: 'trainDoor', label: f.clue7 ? 'Board the Train →' : 'Sleeper Carriage', x: 1006, y: 136, w: 96, h: 160 },
        { id: 'trolley', label: 'Luggage Trolley', x: 66, y: 208, w: 96, h: 88 },
      ];
    }
    if (state.scene === 'carriage') {
      const list = [
        { id: 'door5', label: 'Compartment 5', x: 118, y: 96, w: 156, h: 196 },
        { id: 'door6', label: 'Compartment 6', x: 326, y: 96, w: 156, h: 196 },
        { id: 'door7', label: f.coatSearched ? 'Compartment 7 (searched)' : 'Compartment 7', x: 534, y: 96, w: 156, h: 196 },
        { id: 'door8', label: 'Compartment 8', x: 742, y: 96, w: 156, h: 196 },
        { id: 'porter', label: 'Porter Dedi', x: 996, y: 124, w: 84, h: 170 },
        { id: 'toolbox', label: f.toolboxOpen ? 'Toolbox (open)' : 'Jammed Toolbox', x: 930, y: 252, w: 84, h: 44 },
        { id: 'baggageDoor', label: 'Baggage Car →', x: 1136, y: 110, w: 116, h: 186 },
      ];
      if (f.door7Open && !f.coatSearched) {
        list.push({ id: 'coat', label: 'Green Coat', x: 566, y: 116, w: 92, h: 118 });
      }
      return list;
    }
    if (state.scene === 'baggage') {
      const list = [
        { id: 'crates', label: 'Crate Stack', x: 64, y: 140, w: 330, h: 156 },
        { id: 'porterB', label: 'Porter Dedi', x: 1072, y: 124, w: 72, h: 170 },
        { id: 'barrels', label: 'Barrels', x: 940, y: 196, w: 140, h: 100 },
      ];
      if (!has('lantern') && !f.lanternLit) list.push({ id: 'lanternPick', label: 'Unlit Lantern', x: 500, y: 196, w: 64, h: 72 });
      if (!has('oilCan') && !f.lanternLit) list.push({ id: 'oilPick', label: 'Oil Can', x: 962, y: 168, w: 56, h: 52 });
      if (!f.crateRevealed) list.push({ id: 'darkStack', label: 'Dark Crate Stack', x: 606, y: 150, w: 300, h: 146 });
      if (f.crateRevealed && !f.crateOpen) list.push({ id: 'anggrek', label: 'Crate “ANGGREK”', x: 606, y: 168, w: 300, h: 128 });
      // Rect hugs the brooch as painted low in the straw (v3 screenshot pass).
      if (f.crateOpen && !f.hasBrooch) list.push({ id: 'broochPick', label: 'Heirloom Brooch', x: 712, y: 202, w: 84, h: 38 });
      if (f.hasBrooch) list.push({ id: 'returnDoor', label: 'Return to Ibu Sari →', x: 1086, y: 104, w: 150, h: 192 });
      return list;
    }
    return [];
  }

  function dialogueView() {
    const d = state.dialogue;
    if (!d) return null;
    const f = state.flags;
    if (d.who === 'conductor') {
      if (d.step === 0) {
        return {
          who: 'conductor', name: 'Conductor Harjo',
          text: 'Courier Laras! Ibu Sari’s heirloom brooch vanished between this platform and her sleeper berth. The train leaves for Malang at dawn — no one has left the station.',
          choices: [
            '“I’ll find it before Malang, Pak.”',
            '“Who was seen near her berth?”',
            '“Did anyone leave the station?”',
          ],
        };
      }
      return {
        who: 'conductor', name: 'Conductor Harjo',
        text: d.tone === 'bold'
          ? 'Sharp eyes, courier. Porter Dedi saw a stranger in a green coat humming near the sleepers. Start with Ibu Sari — she’s on the bench, and she’s lost more than the brooch tonight.'
          : 'Thank you, Laras. Porter Dedi saw a stranger in a green coat near the sleepers. Start with Ibu Sari on the bench — she’s lost more than the brooch tonight.',
        choices: ['“Thank you, Pak Harjo. I’ll start with Ibu Sari.”'],
      };
    }
    if (d.who === 'ibu') {
      if (f.hasSpectacles && !f.clue7) {
        return {
          who: 'ibu', name: 'Ibu Sari',
          text: 'My spectacles! Oh, thank you, nak. Now I remember clearly: a man in a GREEN COAT, humming “Bengawan Solo”, slipped into COMPARTMENT 7. Take my hairpin — old locks fear it.',
          choices: [
            '“Rest now, Ibu. I’ll bring your brooch back.”',
            '“Compartment 7. I’m on my way.”',
          ],
        };
      }
      if (d.step === 0) {
        return {
          who: 'ibu', name: 'Ibu Sari',
          text: 'Ah, Laras… my brooch is gone, and without my spectacles the world is only rain and lamplight. I set them down somewhere near the planter, I think.',
          choices: [
            '“What happened to the brooch, Ibu?”',
            '“Where did you last hold your spectacles?”',
            '“Rest here. I’ll search the planter.”',
          ],
        };
      }
      return {
        who: 'ibu', name: 'Ibu Sari',
        text: 'The planter, nak — the red flowers. I bent to smell them and… my spectacles slipped. Find them, and these old eyes may remember the thief.',
        choices: ['“I’ll look in the planter right away.”'],
      };
    }
    if (d.who === 'porter') {
      if (f.toolboxOpen) {
        return {
          who: 'porter', name: 'Porter Dedi',
          text: 'You popped that latch like a station cat, Laras! The brass spare key is yours. Compartment 7 — mind the green coat, it still smells of rain.',
          choices: ['“Thanks, Dedi. Watch the corridor for me.”'],
        };
      }
      if (d.step === 0) {
        return {
          who: 'porter', name: 'Porter Dedi',
          text: 'Compartment 7? Locked tight, and my spare key is in that toolbox — but the latch jammed in the damp. A slim steel tool could worry it open…',
          choices: [
            '“Leave it to me, Dedi.”',
            '“What did the green coat look like?”',
            '“Any other way into compartment 7?”',
          ],
        };
      }
      return {
        who: 'porter', name: 'Porter Dedi',
        text: 'Dark green, brass buttons, humming an old song. He carried a baggage tag — number 47, I’d swear it. Now, about that toolbox latch…',
        choices: ['“I’ll find a way to open it.”'],
      };
    }
    return null;
  }

  function choose(index) {
    const view = dialogueView();
    if (!view || index < 0 || index >= view.choices.length) return 'click';
    const d = state.dialogue;
    const f = state.flags;
    if (d.who === 'conductor') {
      if (d.step === 0) {
        if (index === 0) { state.mercy += 1; d.tone = 'gentle'; }
        else if (index === 1) { state.bold += 1; d.tone = 'bold'; }
        else d.tone = 'gentle';
        d.step = 1;
        return 'talk';
      }
      state.dialogue = null;
      if (!f.metConductor) {
        f.metConductor = true;
        solve(1);
        aim('Talk to Ibu Sari on the bench');
        say('Pak Harjo points through the rain: Ibu Sari waits on the bench, hands folded tight.');
        return 'solve';
      }
      return 'talk';
    }
    if (d.who === 'ibu') {
      if (f.hasSpectacles && !f.clue7) {
        if (index === 0) state.mercy += 1; else state.bold += 1;
        take('spectacles');
        take('parcelTag');
        give('hairpin');
        f.clue7 = true;
        solve(2);
        state.dialogue = null;
        aim('Board the train and find compartment 7');
        say('You deliver her parcel too, and Ibu Sari presses her steel hairpin into your palm. “Compartment 7, nak. And thank you.”');
        return 'solve';
      }
      if (d.step === 0) {
        if (index === 2) state.mercy += 1;
        d.step = 1;
        return 'talk';
      }
      state.dialogue = null;
      f.ibuAsked = true;
      aim('Search the planter for the spectacles');
      say('Red flowers nod in the rain. Something glints between the leaves…');
      return 'talk';
    }
    if (d.who === 'porter') {
      if (f.toolboxOpen) { state.dialogue = null; return 'talk'; }
      if (d.step === 0) {
        if (index === 1) state.bold += 1;
        d.step = 1;
        return 'talk';
      }
      state.dialogue = null;
      if (!f.toolboxOpen) {
        aim('Open Dedi’s jammed toolbox');
        say('The toolbox latch is rust-swollen shut. Something slim and steel might worry it open.');
      }
      return 'talk';
    }
    return 'click';
  }

  function unlockDoor7() {
    state.flags.door7Open = true;
    say('The brass key turns with a sigh. Compartment 7 opens — a green coat hangs inside, still damp.');
    aim('Search the green coat');
    return 'solve';
  }

  function clickHotspot(id) {
    const f = state.flags;
    const sel = state.selected;
    // Item-on-hotspot first.
    if (sel) {
      if (sel === 'hairpin' && id === 'toolbox' && !f.toolboxOpen) {
        f.toolboxOpen = true;
        f.hasKey = true;
        give('brassKey');
        state.selected = null;
        solve(3);
        aim('Unlock compartment 7 with the brass key');
        say('The hairpin worries the latch — click! Inside: the brass spare key. Puzzle solved!');
        return 'solve';
      }
      if (sel === 'brassKey' && id === 'door7' && !f.coatSearched) {
        state.selected = null;
        return unlockDoor7();
      }
      if (sel === 'litLantern' && id === 'darkStack' && !f.crateRevealed) {
        f.crateRevealed = true;
        state.selected = null;
        aim('Open the crate marked “ANGGREK”');
        say('Lantern light sweeps the stack — there! A crate stencilled ANGGREK, tag #47 nailed to its lid.');
        return 'solve';
      }
      if (sel === 'spectacles' && id === 'ibu') {
        state.selected = null;
        state.dialogue = { who: 'ibu', step: 0, tone: 'gentle' };
        return 'talk';
      }
      if (sel !== 'spectacles') {
        const name = ITEMS[sel] ? ITEMS[sel].name.toLowerCase() : sel;
        say(`The ${name} doesn’t help here. Try examining, or use it somewhere it fits.`);
        state.selected = null;
        return 'click';
      }
      state.selected = null;
    }
    switch (id) {
      case 'conductor':
        state.dialogue = { who: 'conductor', step: f.metConductor ? 1 : 0, tone: 'gentle' };
        if (f.metConductor) say('Pak Harjo: “The sleepers, Laras. Mind compartment 7.”');
        return 'talk';
      case 'ibu':
        state.dialogue = { who: 'ibu', step: 0, tone: 'gentle' };
        return 'talk';
      case 'planter':
        if (!f.hasSpectacles && !f.clue7) {
          f.hasSpectacles = true;
          give('spectacles');
          aim('Return the spectacles to Ibu Sari');
          say('Between the red flowers: Ibu Sari’s spectacles, rain-beaded but whole. Take them to her.');
          return 'pickup';
        }
        say('Red flowers, wet soil, and the smell of rain. Nothing more hides here.');
        return 'click';
      case 'bench':
        say('The bench is slick with rain. Ibu Sari’s shawl is folded beside her, neat as a prayer.');
        return 'click';
      case 'lamp':
        say('The platform lamp hums. Moths of rain-light dance in its halo.');
        return 'click';
      case 'clock':
        say('The station clock reads 04:12. The Malang train leaves at dawn — hurry, gently.');
        return 'click';
      case 'trolley':
        say('Suitcases tagged for Malang, Solo, Surabaya. None of them hums “Bengawan Solo”.');
        return 'click';
      case 'trainDoor':
        if (!f.clue7) {
          say('The sleeper carriage door is shut. Pak Harjo shakes his head: “Ibu Sari first, Laras.”');
          return 'click';
        }
        state.scene = 'carriage';
        f.boarded = true;
        aim('Find compartment 7 — ask Porter Dedi');
        say('Warm wood, brass rails, the smell of tea. The sleeper corridor stretches ahead.');
        return 'move';
      case 'door5':
        say('Compartment 5: soft snoring. Not our thief.');
        return 'click';
      case 'door6':
        say('Compartment 6: a child’s drawing taped to the glass. Not our thief.');
        return 'click';
      case 'door8':
        say('Compartment 8: locked, silent, and smelling faintly of oranges.');
        return 'click';
      case 'porter':
        state.dialogue = { who: 'porter', step: 0, tone: 'gentle' };
        return 'talk';
      case 'toolbox':
        if (f.toolboxOpen) say('The toolbox gapes open: wrenches, twine, and an empty key hook.');
        else if (has('hairpin')) say('Jammed tight. Select the hairpin, then click the toolbox to worry the latch.');
        else say('Jammed tight. Dedi shrugs: “A slim steel tool, Laras…”');
        return 'click';
      case 'door7':
        if (f.coatSearched) { say('Compartment 7 stands open and empty. The green coat hangs searched and still.'); return 'click'; }
        if (f.hasKey) return unlockDoor7();
        if (f.clue7) say('Locked. Through the glass: a green coat on the hook. Dedi’s toolbox may hold the spare key.');
        else say('Locked.');
        return 'click';
      case 'coat':
        if (f.coatSearched) { say('The coat’s pockets are empty now, but for lint and a song.'); return 'click'; }
        f.coatSearched = true;
        give('baggageTag');
        give('rag');
        solve(4);
        aim('Take tag #47 to the baggage car');
        say('In the coat pocket: baggage tag #47 — “ANGGREK, baggage car” — and a clean rag. Puzzle solved!');
        return 'solve';
      case 'baggageDoor':
        if (!f.coatSearched) {
          say('The baggage car door is latched. Without a tag number, Dedi won’t open it: “Rules, Laras.”');
          return 'click';
        }
        state.scene = 'baggage';
        aim('Light the way: find a lantern and oil');
        say('Dawn light leaks through the baggage-car slats. Crates tower in the gloom.');
        return 'move';
      case 'crates':
        say('Crates of tea, batik cloth, and one very opinionated rooster in a basket.');
        return 'click';
      case 'barrels':
        say('Barrels of cooking oil and kerosene, stencilled for Malang market.');
        return 'click';
      case 'porterB':
        say(f.hasBrooch
          ? 'Dedi grins: “Found it? Then back to Ibu Sari, quick as you like!”'
          : 'Dedi keeps the door: “Tag #47, crate ANGGREK. It’s in the dark stack, Laras.”');
        return 'click';
      case 'lanternPick':
        give('lantern');
        say('You take the unlit lantern. It needs oil before it can burn.');
        if (has('oilCan')) aim('Combine the oil can with the lantern');
        return 'pickup';
      case 'oilPick':
        give('oilCan');
        say('You take the full oil can. Lamp oil, by the smell of it.');
        if (has('lantern')) aim('Combine the oil can with the lantern');
        return 'pickup';
      case 'darkStack':
        say(has('litLantern')
          ? 'Select the lit lantern, then click the dark stack to sweep it with light.'
          : 'Too dark to read the stencils. You need light — a lantern, properly filled.');
        return 'click';
      case 'anggrek':
        f.crateOpen = true;
        say('The lid lifts on a nest of straw — and there, wrapped in green cloth, the heirloom brooch glints!');
        aim('Take the heirloom brooch');
        return 'solve';
      case 'broochPick':
        f.hasBrooch = true;
        give('brooch');
        solve(6);
        aim('Return the brooch to Ibu Sari');
        say('The brooch is warm from the straw: gold filigree, red stone, safe at last. Puzzle solved!');
        return 'solve';
      case 'returnDoor':
        f.finished = true;
        state.scene = 'ending';
        aim('Case closed — brooch returned');
        say('Ibu Sari’s hands tremble as she takes the brooch. The train sighs into Malang.');
        return 'end';
      default:
        return 'click';
    }
  }

  function clickItem(id) {
    if (!has(id)) return 'click';
    const f = state.flags;
    if (state.selected && state.selected !== id) {
      const a = state.selected;
      const pair = (a === 'lantern' && id === 'oilCan') || (a === 'oilCan' && id === 'lantern');
      if (pair && !f.lanternLit) {
        take('lantern');
        take('oilCan');
        give('litLantern');
        f.lanternLit = true;
        solve(5);
        state.selected = null;
        aim('Use the lit lantern on the dark crate stack');
        say('Oil in, wick trimmed, flame caught. The lantern blooms with warm light. Puzzle solved!');
        return 'solve';
      }
      const na = ITEMS[a] ? ITEMS[a].name.toLowerCase() : a;
      const nb = ITEMS[id] ? ITEMS[id].name.toLowerCase() : id;
      say(`The ${na} and the ${nb} don’t combine into anything useful.`);
      state.selected = id;
      return 'click';
    }
    if (state.selected === id) {
      state.selected = null;
      return 'click';
    }
    state.selected = id;
    say(`${ITEMS[id].name} selected. ${ITEMS[id].blurb}`);
    return 'click';
  }

  function examineItem(id) {
    if (ITEMS[id]) say(ITEMS[id].blurb);
    return 'click';
  }

  function useHint() {
    const f = state.flags;
    state.hints += 1;
    if (!f.metConductor) say('Hint: click Conductor Harjo and hear the whole story.');
    else if (!f.ibuAsked && !f.hasSpectacles) say('Hint: talk to Ibu Sari on the bench.');
    else if (!f.hasSpectacles && !f.clue7) say('Hint: search the planter with the red flowers.');
    else if (!f.clue7) say('Hint: give the spectacles back to Ibu Sari — click her.');
    else if (state.scene === 'platform') say('Hint: board the train through the sleeper door on the right.');
    else if (!f.toolboxOpen) say('Hint: select the hairpin, then click Dedi’s jammed toolbox.');
    else if (!f.coatSearched) say('Hint: unlock compartment 7, then search the green coat.');
    else if (state.scene === 'carriage') say('Hint: take tag #47 through the baggage-car door.');
    else if (!f.lanternLit) say('Hint: pick up the lantern and oil can, then click one, then the other.');
    else if (!f.crateRevealed) say('Hint: select the lit lantern and click the dark crate stack.');
    else if (!f.crateOpen) say('Hint: open the crate marked ANGGREK.');
    else if (!f.hasBrooch) say('Hint: take the brooch from the straw.');
    else say('Hint: return through the door to Ibu Sari.');
    return 'click';
  }

  function score() {
    const puzzlesPts = state.puzzles * SCORE.perPuzzle;
    const timeBonus = Math.max(0, Math.round(SCORE.timeBonusMax - state.elapsed * SCORE.timeBonusPerSecond));
    const hintPenalty = state.hints * SCORE.hintPenalty;
    const total = Math.max(0, puzzlesPts + timeBonus - hintPenalty);
    return { puzzlesPts, timeBonus, hintPenalty, total };
  }

  function endingText() {
    if (state.mercy >= 2) return 'Ibu Sari pins the brooch on with trembling hands. “You were gentle with everyone, nak — even the night.” The train rolls into Malang gold.';
    if (state.bold >= 2) return 'The brooch is back before the whistle fades. Pak Harjo salutes: “Swift and sharp, courier.” Malang dawn breaks over the platform.';
    return 'The brooch returns to Ibu Sari as the train sighs into Malang. Some journeys are measured in kindness, some in minutes — yours had both.';
  }

  return {
    state, reset, hotspots, dialogueView, choose, clickHotspot,
    clickItem, examineItem, useHint, score, endingText, objectiveTarget,
  };
}

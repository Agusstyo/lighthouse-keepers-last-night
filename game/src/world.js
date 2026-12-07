// The Night Train to Malang — rules and story state, no drawing.
// Six chained puzzles:
//  P1 talk to Conductor Harjo on the platform
//  P2 find Ibu Sari's spectacles and return them (clue: green coat, compartment 7)
//  P3 use her hairpin on Porter's jammed toolbox -> brass key
//  P4 unlock compartment 7, search the green coat -> baggage tag #47 + rag
//  P5 combine oil can + unlit lantern -> lit lantern, reveal the Anggrek crate
//  P6 open the crate and recover the heirloom brooch
// Dialogue choices feed `mercy` / `bold`, which change the ending text.

export const SCENE_PLATFORM = 'platform';
export const SCENE_CARRIAGE = 'carriage';
export const SCENE_BAGGAGE = 'baggage';
export const SCENE_ENDING = 'ending';

export const ITEMS = {
  parcelTag: { name: 'Parcel Tag', blurb: 'Your courier tag: “For Ibu Sari — handle with care.”' },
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

export function createGame() {
  const state = {
    scene: SCENE_PLATFORM,
    puzzles: 0,
    inventory: ['parcelTag'],
    selected: null,
    dialogue: null, // { npc, step }
    narration: 'Rain hisses on the platform roof. Somewhere aboard, a brooch is missing.',
    objective: 'Talk to Conductor Harjo',
    hints: 0,
    elapsed: 0,
    sound: true,
    mercy: 0,
    bold: 0,
    hover: null,
    flags: {
      metConductor: false,
      ibuAsked: false,
      hasSpectacles: false,
      clue7: false,
      boarded: false,
      toolboxOpen: false,
      hasKey: false,
      door7Open: false,
      coatSearched: false,
      lanternLit: false,
      crateRevealed: false,
      crateOpen: false,
      hasBrooch: false,
      finished: false,
    },
  };

  function say(text) { state.narration = text; }
  function objective(text) { state.objective = text; }
  function solve(n) { state.puzzles = Math.max(state.puzzles, n); }
  function give(id) { if (!state.inventory.includes(id)) state.inventory.push(id); }
  function take(id) { state.inventory = state.inventory.filter((x) => x !== id); if (state.selected === id) state.selected = null; }
  function has(id) { return state.inventory.includes(id); }

  // ---------------------------------------------------------- hotspots
  function hotspots() {
    const f = state.flags;
    if (state.scene === SCENE_PLATFORM) {
      const list = [
        { id: 'conductor', label: 'Conductor Harjo', x: 532, y: 148, w: 76, h: 146 },
        { id: 'ibu', label: 'Ibu Sari', x: 262, y: 150, w: 88, h: 146 },
        { id: 'planter', label: 'Planter', x: 442, y: 250, w: 104, h: 46 },
        { id: 'bench', label: 'Bench', x: 176, y: 244, w: 120, h: 52 },
        { id: 'lamp', label: 'Platform Lamp', x: 630, y: 118, w: 44, h: 176 },
        { id: 'clock', label: 'Station Clock', x: 804, y: 70, w: 48, h: 48 },
        { id: 'trainDoor', label: f.clue7 ? 'Board the Train →' : 'Sleeper Carriage', x: 1006, y: 136, w: 96, h: 160 },
        { id: 'trolley', label: 'Luggage Trolley', x: 66, y: 208, w: 96, h: 88 },
      ];
      return list;
    }
    if (state.scene === SCENE_CARRIAGE) {
      const list = [
        { id: 'door5', label: 'Compartment 5', x: 118, y: 96, w: 156, h: 196 },
        { id: 'door6', label: 'Compartment 6', x: 326, y: 96, w: 156, h: 196 },
        { id: 'door7', label: f.coatSearched ? 'Compartment 7 (searched)' : 'Compartment 7', x: 534, y: 96, w: 156, h: 196 },
        { id: 'door8', label: 'Compartment 8', x: 742, y: 96, w: 156, h: 196 },
        { id: 'porter', label: 'Porter Dedi', x: 1002, y: 150, w: 72, h: 144 },
        { id: 'toolbox', label: f.toolboxOpen ? 'Toolbox (open)' : 'Jammed Toolbox', x: 930, y: 252, w: 84, h: 44 },
        { id: 'baggageDoor', label: 'Baggage Car →', x: 1136, y: 110, w: 116, h: 186 },
      ];
      if (f.door7Open && !f.coatSearched) {
        list.push({ id: 'coat', label: 'Green Coat', x: 566, y: 116, w: 92, h: 118 });
      }
      return list;
    }
    if (state.scene === SCENE_BAGGAGE) {
      const list = [
        { id: 'crates', label: 'Crate Stack', x: 64, y: 140, w: 330, h: 156 },
        { id: 'porterB', label: 'Porter Dedi', x: 1084, y: 150, w: 72, h: 144 },
        { id: 'barrels', label: 'Barrels', x: 940, y: 196, w: 140, h: 100 },
      ];
      if (!has('lantern') && !f.lanternLit) list.push({ id: 'lanternPick', label: 'Unlit Lantern', x: 500, y: 196, w: 64, h: 72 });
      if (!has('oilCan') && !f.lanternLit) list.push({ id: 'oilPick', label: 'Oil Can', x: 962, y: 168, w: 56, h: 52 });
      if (!f.crateRevealed) list.push({ id: 'darkStack', label: 'Dark Crate Stack', x: 606, y: 150, w: 300, h: 146 });
      if (f.crateRevealed && !f.crateOpen) list.push({ id: 'anggrek', label: 'Crate “ANGGREK”', x: 606, y: 168, w: 300, h: 128 });
      if (f.crateOpen && !f.hasBrooch) list.push({ id: 'broochPick', label: 'Heirloom Brooch', x: 712, y: 196, w: 84, h: 38 });
      if (f.hasBrooch) list.push({ id: 'returnDoor', label: 'Return to Ibu Sari →', x: 1086, y: 104, w: 150, h: 192 });
      return list;
    }
    return [];
  }

  // ---------------------------------------------------------- dialogue
  function dialogueView() {
    const d = state.dialogue;
    if (!d) return null;
    const f = state.flags;
    if (d.npc === 'conductor') {
      if (d.step === 0) return {
        speaker: 'Conductor Harjo', portrait: 'conductor',
        text: 'Courier Laras! Ibu Sari’s heirloom brooch vanished between this platform and her sleeper berth. The train leaves for Malang at dawn — no one has left the station.',
        choices: ['“I’ll find it before Malang, Pak.”', '“Who was seen near her berth?”', '“Did anyone leave the station?”'],
      };
      if (d.step === 1) return {
        speaker: 'Conductor Harjo', portrait: 'conductor',
        text: d.tone === 'bold'
          ? 'Sharp eyes, courier. Porter Dedi saw a stranger in a green coat humming near the sleepers. Start with Ibu Sari — she’s on the bench, and she’s lost more than the brooch tonight.'
          : 'Thank you, Laras. Porter Dedi saw a stranger in a green coat near the sleepers. Start with Ibu Sari on the bench — she’s lost more than the brooch tonight.',
        choices: ['“Thank you, Pak Harjo. I’ll start with Ibu Sari.”'],
      };
    }
    if (d.npc === 'ibu') {
      if (has('spectacles') && !f.clue7) return {
        speaker: 'Ibu Sari', portrait: 'ibu',
        text: 'My spectacles! Oh, thank you, nak. Now I remember clearly: a man in a GREEN COAT, humming “Bengawan Solo”, slipped into COMPARTMENT 7. Take my hairpin — old locks fear it.',
        choices: ['“Rest now, Ibu. I’ll bring your brooch back.”', '“Compartment 7. I’m on my way.”'],
      };
      if (d.step === 0) return {
        speaker: 'Ibu Sari', portrait: 'ibu',
        text: 'Ah, Laras… my brooch is gone, and without my spectacles the world is only rain and lamplight. I set them down somewhere near the planter, I think.',
        choices: ['“What happened to the brooch, Ibu?”', '“Where did you last hold your spectacles?”', '“Rest here. I’ll search the planter.”'],
      };
      if (d.step === 1) return {
        speaker: 'Ibu Sari', portrait: 'ibu',
        text: 'The planter, nak — the red flowers. I bent to smell them and… my spectacles slipped. Find them, and these old eyes may remember the thief.',
        choices: ['“I’ll look in the planter right away.”'],
      };
    }
    if (d.npc === 'porter') {
      if (f.toolboxOpen) return {
        speaker: 'Porter Dedi', portrait: 'porter',
        text: 'You popped that latch like a station cat, Laras! The brass spare key is yours. Compartment 7 — mind the green coat, it still smells of rain.',
        choices: ['“Thanks, Dedi. Watch the corridor for me.”'],
      };
      if (d.step === 0) return {
        speaker: 'Porter Dedi', portrait: 'porter',
        text: 'Compartment 7? Locked tight, and my spare key is in that toolbox — but the latch jammed in the damp. A slim steel tool could worry it open…',
        choices: ['“Leave it to me, Dedi.”', '“What did the green coat look like?”', '“Any other way into compartment 7?”'],
      };
      if (d.step === 1) return {
        speaker: 'Porter Dedi', portrait: 'porter',
        text: 'Dark green, brass buttons, humming an old song. He carried a baggage tag — number 47, I’d swear it. Now, about that toolbox latch…',
        choices: ['“I’ll find a way to open it.”'],
      };
    }
    return null;
  }

  function choose(index) {
    const d = state.dialogue;
    if (!d) return 'none';
    const f = state.flags;
    if (d.npc === 'conductor') {
      if (d.step === 0) {
        if (index === 0) { state.mercy += 1; d.tone = 'gentle'; }
        if (index === 1) { state.bold += 1; d.tone = 'bold'; }
        d.step = 1; return 'talk';
      }
      state.dialogue = null;
      if (!f.metConductor) {
        f.metConductor = true; solve(1);
        objective('Talk to Ibu Sari on the bench');
        say('Pak Harjo points through the rain: Ibu Sari waits on the bench, hands folded tight.');
      }
      return 'solve';
    }
    if (d.npc === 'ibu') {
      if (has('spectacles') && !f.clue7) {
        if (index === 0) state.mercy += 1; else state.bold += 1;
        take('spectacles'); take('parcelTag'); give('hairpin');
        f.clue7 = true; solve(2);
        state.dialogue = null;
        objective('Board the train and find compartment 7');
        say('You deliver her parcel too, and Ibu Sari presses her steel hairpin into your palm. “Compartment 7, nak. And thank you.”');
        return 'solve';
      }
      if (d.step === 0) {
        if (index === 2) state.mercy += 1;
        d.step = 1; return 'talk';
      }
      state.dialogue = null;
      f.ibuAsked = true;
      objective('Search the planter for the spectacles');
      say('Red flowers nod in the rain. Something glints between the leaves…');
      return 'talk';
    }
    if (d.npc === 'porter') {
      if (d.step === 0 && !f.toolboxOpen) {
        if (index === 1) state.bold += 1;
        d.step = 1; return 'talk';
      }
      state.dialogue = null;
      if (!f.toolboxOpen) {
        objective('Open Dedi’s jammed toolbox');
        say('The toolbox latch is rust-swollen shut. Something slim and steel might worry it open.');
      }
      return 'talk';
    }
    state.dialogue = null;
    return 'talk';
  }

  // ---------------------------------------------------------- actions
  function clickHotspot(id) {
    const f = state.flags;
    const sel = state.selected;
    // Item-on-hotspot uses first.
    if (sel === 'hairpin' && id === 'toolbox' && !f.toolboxOpen) {
      f.toolboxOpen = true; f.hasKey = true; give('brassKey'); solve(3);
      state.selected = null;
      objective('Unlock compartment 7 with the brass key');
      say('The hairpin worries the latch — click! Inside: the brass spare key. Puzzle solved!');
      return 'solve';
    }
    if (sel === 'brassKey' && id === 'door7' && !f.coatSearched) return unlockDoor7();
    if (sel === 'litLantern' && id === 'darkStack') {
      f.crateRevealed = true;
      state.selected = null;
      objective('Open the crate marked “ANGGREK”');
      say('Lantern light sweeps the stack — there! A crate stencilled ANGGREK, tag #47 nailed to its lid.');
      return 'solve';
    }
    if (sel === 'spectacles' && id === 'ibu') { state.dialogue = { npc: 'ibu', step: 0 }; state.selected = null; return 'talk'; }
    if (sel && sel !== 'spectacles') {
      say(`The ${ITEMS[sel].name.toLowerCase()} doesn’t help here. Try examining, or use it somewhere it fits.`);
      state.selected = null;
      return 'none';
    }

    switch (id) {
      case 'conductor':
        state.dialogue = { npc: 'conductor', step: f.metConductor ? 1 : 0, tone: 'gentle' };
        if (f.metConductor) say('Pak Harjo: “The sleepers, Laras. Mind compartment 7.”');
        return 'talk';
      case 'ibu':
        state.dialogue = { npc: 'ibu', step: 0 };
        return 'talk';
      case 'planter':
        if (!f.hasSpectacles && !f.clue7) {
          f.hasSpectacles = true; give('spectacles');
          objective('Return the spectacles to Ibu Sari');
          say('Between the red flowers: Ibu Sari’s spectacles, rain-beaded but whole. Take them to her.');
          return 'pickup';
        }
        say('Red flowers, wet soil, and the smell of rain. Nothing more hides here.');
        return 'none';
      case 'bench': say('The bench is slick with rain. Ibu Sari’s shawl is folded beside her, neat as a prayer.'); return 'none';
      case 'lamp': say('The platform lamp hums. Moths of rain-light dance in its halo.'); return 'none';
      case 'clock': say('The station clock reads 04:12. The Malang train leaves at dawn — hurry, gently.'); return 'none';
      case 'trolley': say('Suitcases tagged for Malang, Solo, Surabaya. None of them hums “Bengawan Solo”.'); return 'none';
      case 'trainDoor':
        if (!f.clue7) { say('The sleeper carriage door is shut. Pak Harjo shakes his head: “Ibu Sari first, Laras.”'); return 'none'; }
        state.scene = SCENE_CARRIAGE; f.boarded = true;
        objective('Find compartment 7 — ask Porter Dedi');
        say('Warm wood, brass rails, the smell of tea. The sleeper corridor stretches ahead.');
        return 'move';
      case 'door5': say('Compartment 5: soft snoring. Not our thief.'); return 'none';
      case 'door6': say('Compartment 6: a child’s drawing taped to the glass. Not our thief.'); return 'none';
      case 'door8': say('Compartment 8: locked, silent, and smelling faintly of oranges.'); return 'none';
      case 'window': say('Rain races the glass. Fields and signal lights slide past in the dark.'); return 'none';
      case 'porter':
        state.dialogue = { npc: 'porter', step: 0 };
        return 'talk';
      case 'toolbox':
        if (f.toolboxOpen) { say('The toolbox gapes open: wrenches, twine, and an empty key hook.'); return 'none'; }
        if (has('hairpin')) { say('Jammed tight. Select the hairpin, then click the toolbox to worry the latch.'); return 'none'; }
        say('Jammed tight. Dedi shrugs: “A slim steel tool, Laras…”'); return 'none';
      case 'door7': {
        if (f.coatSearched) { say('Compartment 7 stands open and empty. The green coat hangs searched and still.'); return 'none'; }
        if (f.hasKey) return unlockDoor7();
        if (f.clue7) { say('Locked. Through the glass: a green coat on the hook. Dedi’s toolbox may hold the spare key.'); return 'none'; }
        say('Locked.'); return 'none';
      }
      case 'coat': return searchCoat();
      case 'baggageDoor':
        if (!f.coatSearched) { say('The baggage car door is latched. Without a tag number, Dedi won’t open it: “Rules, Laras.”'); return 'none'; }
        state.scene = SCENE_BAGGAGE;
        objective('Light the way: find a lantern and oil');
        say('Dawn light leaks through the baggage-car slats. Crates tower in the gloom.');
        return 'move';
      case 'crates': say('Crates of tea, batik cloth, and one very opinionated rooster in a basket.'); return 'none';
      case 'barrels': say('Barrels of cooking oil and kerosene, stencilled for Malang market.'); return 'none';
      case 'porterB':
        say(f.hasBrooch ? 'Dedi grins: “Found it? Then back to Ibu Sari, quick as you like!”' : 'Dedi keeps the door: “Tag #47, crate ANGGREK. It’s in the dark stack, Laras.”');
        return 'none';
      case 'lanternPick':
        give('lantern');
        say('You take the unlit lantern. It needs oil before it can burn.');
        if (has('oilCan')) objective('Combine the oil can with the lantern');
        return 'pickup';
      case 'oilPick':
        give('oilCan');
        say('You take the full oil can. Lamp oil, by the smell of it.');
        if (has('lantern')) objective('Combine the oil can with the lantern');
        return 'pickup';
      case 'darkStack':
        if (has('litLantern')) { say('Select the lit lantern, then click the dark stack to sweep it with light.'); return 'none'; }
        say('Too dark to read the stencils. You need light — a lantern, properly filled.'); return 'none';
      case 'anggrek':
        f.crateOpen = true;
        say('The lid lifts on a nest of straw — and there, wrapped in green cloth, the heirloom brooch glints!');
        objective('Take the heirloom brooch');
        return 'solve';
      case 'broochPick':
        f.hasBrooch = true; give('brooch'); solve(6);
        objective('Return the brooch to Ibu Sari');
        say('The brooch is warm from the straw: gold filigree, red stone, safe at last. Puzzle solved!');
        return 'solve';
      case 'returnDoor':
        f.finished = true; state.scene = SCENE_ENDING;
        objective('Case closed — brooch returned');
        say('Ibu Sari’s hands tremble as she takes the brooch. The train sighs into Malang.');
        return 'end';
      default:
        return 'none';
    }
  }

  function unlockDoor7() {
    const f = state.flags;
    state.selected = null;
    if (!f.door7Open) {
      f.door7Open = true;
      say('The brass key turns with a sigh. Compartment 7 opens — a green coat hangs inside, still damp.');
      objective('Search the green coat');
    }
    return 'solve';
  }

  function searchCoat() {
    const f = state.flags;
    if (f.coatSearched) { say('The coat’s pockets are empty now, but for lint and a song.'); return 'none'; }
    f.coatSearched = true;
    give('baggageTag'); give('rag'); solve(4);
    objective('Take tag #47 to the baggage car');
    say('In the coat pocket: baggage tag #47 — “ANGGREK, baggage car” — and a clean rag. Puzzle solved!');
    return 'solve';
  }

  function clickItem(id) {
    const f = state.flags;
    if (state.selected && state.selected !== id) {
      const a = state.selected;
      const pair = [a, id].sort().join('+');
      if (pair === 'lantern+oilCan' && !f.lanternLit) {
        take('lantern'); take('oilCan'); give('litLantern');
        f.lanternLit = true; solve(5);
        state.selected = null;
        objective('Use the lit lantern on the dark crate stack');
        say('Oil in, wick trimmed, flame caught. The lantern blooms with warm light. Puzzle solved!');
        return 'solve';
      }
      say(`The ${ITEMS[a].name.toLowerCase()} and the ${ITEMS[id].name.toLowerCase()} don’t combine into anything useful.`);
      state.selected = id;
      return 'none';
    }
    state.selected = state.selected === id ? null : id;
    if (state.selected) say(`${ITEMS[id].name} selected. ${ITEMS[id].blurb}`);
    return 'none';
  }

  function examineItem(id) {
    say(ITEMS[id].blurb);
    return 'none';
  }

  function useHint() {
    state.hints += 1;
    const f = state.flags;
    let text;
    if (!f.metConductor) text = 'Hint: click Conductor Harjo and hear the whole story.';
    else if (!f.ibuAsked && !f.hasSpectacles) text = 'Hint: talk to Ibu Sari on the bench.';
    else if (!f.hasSpectacles && !f.clue7) text = 'Hint: search the planter with the red flowers.';
    else if (!f.clue7) text = 'Hint: give the spectacles back to Ibu Sari — click her.';
    else if (state.scene === SCENE_PLATFORM) text = 'Hint: board the train through the sleeper door on the right.';
    else if (!f.toolboxOpen) text = 'Hint: select the hairpin, then click Dedi’s jammed toolbox.';
    else if (!f.coatSearched) text = 'Hint: unlock compartment 7, then search the green coat.';
    else if (state.scene === SCENE_CARRIAGE) text = 'Hint: take tag #47 through the baggage-car door.';
    else if (!f.lanternLit) text = 'Hint: pick up the lantern and oil can, then click one, then the other.';
    else if (!f.crateRevealed) text = 'Hint: select the lit lantern and click the dark crate stack.';
    else if (!f.crateOpen) text = 'Hint: open the crate marked ANGGREK.';
    else if (!f.hasBrooch) text = 'Hint: take the brooch from the straw.';
    else text = 'Hint: return through the door to Ibu Sari.';
    say(text);
    return 'hint';
  }

  function score() {
    const puzzlesPts = state.puzzles * 100;
    const timeBonus = Math.max(0, Math.round(600 - state.elapsed * 0.5));
    const hintPenalty = state.hints * 75;
    const total = Math.max(0, puzzlesPts + timeBonus - hintPenalty);
    return { puzzlesPts, timeBonus, hintPenalty, total };
  }

  function endingText() {
    if (state.mercy >= 2) return 'Ibu Sari pins the brooch on with trembling hands. “You were gentle with everyone, nak — even the night.” The train rolls into Malang gold.';
    if (state.bold >= 2) return 'The brooch is back before the whistle fades. Pak Harjo salutes: “Swift and sharp, courier.” Malang dawn breaks over the platform.';
    return 'The brooch returns to Ibu Sari as the train sighs into Malang. Some journeys are measured in kindness, some in minutes — yours had both.';
  }

  function reset() {
    const fresh = createGame();
    Object.assign(state, fresh.state);
  }

  return { state, hotspots, dialogueView, choose, clickHotspot, clickItem, examineItem, useHint, score, endingText, reset };
}

// Dialogue: Ferran's conversation tree and the lines the keeper says.
// Ferran remembers what you did — taking his spare key before saying
// hello changes his greeting, and the ending remembers it too.

export const KEEPER_NAME = 'You';

export function ferranGreeting(state) {
  if (state.flags.tookKeyBeforeTalk && !state.flags.talkedToFerran) {
    return 'Took my spare key already, did you? \u2026Fine. The lamp matters more than manners.';
  }
  if (state.flags.talkedToFerran) {
    return state.flags.lampLit
      ? 'There she goes, safe past the rocks. Fine work, keeper.'
      : 'Still dark up there, keeper. The ship won\u2019t wait for us.';
  }
  return 'Evening, keeper. You\u2019ve picked a fine first night — storm rising, ship due, and my lamp gone dark.';
}

export function ferranTree(state) {
  return {
    speaker: 'Ferran',
    text: ferranGreeting(state),
    choices: [
      {
        label: 'What happened to the lamp?',
        reply: {
          speaker: 'Ferran',
          text: 'Oil ran dry a week back, and the crank seized where it stood. Old Marta kept her notes in the logbook — and the spare crank in her chest, if memory serves.',
          choices: [
            { label: 'When does the ship arrive?', reply: shipReply() },
            { label: 'I\u2019ll get it lit.', action: 'promise' },
          ],
        },
      },
      { label: 'When does the ship arrive?', reply: shipReply() },
      { label: 'I\u2019ll get it lit.', action: 'promise' },
    ],
  };
}

function shipReply() {
  return {
    speaker: 'Ferran',
    text: 'Before midnight, and the storm is pushing her in early. She\u2019ll feel for the channel by our light — if there is one. The rocks don\u2019t forgive.',
    choices: [
      { label: 'What happened to the lamp?', reply: {
        speaker: 'Ferran',
        text: 'Oil ran dry, crank seized. Marta\u2019s logbook will tell you more than I can — and her chest held the spare crank.',
        choices: [{ label: 'I\u2019ll get it lit.', action: 'promise' }],
      } },
      { label: 'I\u2019ll get it lit.', action: 'promise' },
    ],
  };
}

export const KEEPER_LINES = {
  boat: 'Ferran\u2019s boat, riding out the swell. She won\u2019t cross tonight — the lamp has to do the work.',
  cratesEmpty: 'Empty now, save for rope and a smell of tar.',
  cratesTake: 'The brass key, and a full oil can. Ferran keeps a tidy pier.',
  doorLockedNoKey: 'Locked tight. The spare key must be somewhere on this pier.',
  doorLockedWithKey: 'Locked. The brass key looks made for this door.',
  doorWrongItem: 'That won\u2019t turn a lock.',
  wrongItem: 'That won\u2019t fit.',
  chestStuck: 'It won\u2019t budge — rusted at the hinge. The logbook may say how Marta opened it.',
  chestOpen: 'The crank handle, oiled and wrapped in cloth. Marta was ready for this night.',
  chestEmpty: 'Empty now, save for cloth and old charts.',
  shelfTake: 'A dry matchbox, kept high away from the damp. Good.',
  shelfEmpty: 'Jars and twine. Nothing else I need.',
  lampNoCrank: 'The crank socket is empty. Without a handle, this lamp isn\u2019t turning.',
  lampFitCrank: 'The crank seats with a solid clunk.',
  lampNoOil: 'The tank is dry. Winding a dry lamp only wears the gears.',
  lampOil: 'Oil glugs into the tank. Now she\u2019ll burn.',
  lampWind: 'The gears take up the strain\u2026',
  lampNeedMatch: 'Wound and ready. All she wants now is a flame.',
  lampLit: 'She catches! Light, at last — now sweep, old girl, sweep!',
  windowShip: 'There she is — a tall ship feeling her way in, sails reefed against the storm.',
  windowSafe: 'She\u2019s through the channel, lanterns swinging. Safe.',
  logbookText: '\u201c12th of Storm-month. Crank seized again. Spare handle in my chest — lift the lid toward you, then pull. Oil in Ferran\u2019s crates. Matches high on the shelf, always dry. — M.\u201d',
};

export function ferranEpilogue(state) {
  const manners = state.flags.tookKeyBeforeTalk
    ? 'You took my key before my hello, keeper — but you brought the light back. I\u2019ll forgive the first for the second.'
    : 'You asked first and worked after. Marta would have liked you, keeper.';
  const hints = state.hintsUsed === 0
    ? 'And not a soul had to point the way.'
    : state.hintsUsed <= 2
      ? 'A nudge or two along the way is no shame.'
      : 'You leaned on my lantern-light a fair bit — but the lamp is what counts.';
  return `${manners} ${hints}`;
}

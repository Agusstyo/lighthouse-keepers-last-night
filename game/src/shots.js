// Screenshot staging: drive the real game logic into each judge frame.
// ?shot=platform|carriage|baggage|ending&seed=1 (see shots.json).

function toCarriage(world) {
  world.clickHotspot('conductor');
  world.choose(0);
  world.choose(0);
  world.clickHotspot('ibu');
  world.choose(2);
  world.choose(0);
  world.clickHotspot('planter');
  world.clickHotspot('ibu');
  world.choose(0);
  world.clickHotspot('trainDoor');
  world.clickItem('hairpin');
  world.clickHotspot('toolbox');
  world.clickHotspot('door7');
  world.clickHotspot('coat');
}

function toBaggage(world) {
  toCarriage(world);
  world.clickHotspot('baggageDoor');
  world.clickHotspot('lanternPick');
  world.clickHotspot('oilPick');
  world.clickItem('oilCan');
  world.clickItem('lantern');
  world.clickItem('litLantern');
  world.clickHotspot('darkStack');
  world.clickHotspot('anggrek');
}

export function stageShot(name, world) {
  world.reset();
  const state = world.state;
  if (name === 'carriage') {
    toCarriage(world);
    state.elapsed = 252;
    state.hover = 'baggageDoor';
    state.narration = 'In the coat pocket: baggage tag #47 — “ANGGREK, baggage car”. Dedi holds the far door.';
    return 'play';
  }
  if (name === 'baggage') {
    toBaggage(world);
    state.elapsed = 425;
    state.hover = 'broochPick';
    return 'play';
  }
  if (name === 'ending') {
    toBaggage(world);
    world.clickHotspot('broochPick');
    world.useHint();
    world.clickHotspot('returnDoor');
    state.elapsed = 378;
    return 'ending';
  }
  // platform (default)
  world.clickHotspot('conductor');
  world.choose(0);
  world.choose(0);
  world.clickHotspot('ibu');
  state.elapsed = 108;
  state.hover = 'planter';
  return 'play';
}

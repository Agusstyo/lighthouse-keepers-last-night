// Staged screenshot states behind ?shot=platform|carriage|baggage|ending.
// Each one drives the real game logic (dialogue, pickups, combines) to a
// reachable mid-game moment, so the frame is honest and seed-stable.

export function stageShot(name, game) {
  const s = game.state;
  game.reset();

  if (name === 'platform') {
    // P1 done; Ibu Sari is asking for her spectacles — dialogue moment.
    game.clickHotspot('conductor');
    game.choose(0); // gentle promise (mercy +1)
    game.choose(0); // close -> P1 solved
    game.clickHotspot('ibu'); // opens her dialogue, step 0
    s.elapsed = 108; // 01:48
    s.hover = 'planter';
    return 'play';
  }

  if (name === 'carriage') {
    // Through P4: compartment 7 searched, four satchel items aboard.
    game.clickHotspot('conductor'); game.choose(0); game.choose(0);
    game.clickHotspot('ibu'); game.choose(2); game.choose(0);
    game.clickHotspot('planter');
    game.clickHotspot('ibu'); game.choose(0); // spectacles -> hairpin, P2
    game.clickHotspot('trainDoor');
    game.clickItem('hairpin');
    game.clickHotspot('toolbox'); // P3 brass key
    game.clickHotspot('door7'); // unlock
    game.clickHotspot('coat'); // P4 tag + rag (satchel: hairpin, key, tag, rag)
    s.elapsed = 252; // 04:12
    s.hover = 'baggageDoor';
    s.narration = 'In the coat pocket: baggage tag #47 — “ANGGREK, baggage car”. Dedi holds the far door.';
    return 'play';
  }

  if (name === 'baggage') {
    // P5 done, crate open, brooch glinting in the straw — the climax.
    game.clickHotspot('conductor'); game.choose(0); game.choose(0);
    game.clickHotspot('ibu'); game.choose(2); game.choose(0);
    game.clickHotspot('planter');
    game.clickHotspot('ibu'); game.choose(0);
    game.clickHotspot('trainDoor');
    game.clickItem('hairpin'); game.clickHotspot('toolbox');
    game.clickHotspot('door7'); game.clickHotspot('coat');
    game.clickHotspot('baggageDoor');
    game.clickHotspot('lanternPick');
    game.clickHotspot('oilPick');
    game.clickItem('oilCan'); game.clickItem('lantern'); // combine -> P5
    game.clickItem('litLantern');
    game.clickHotspot('darkStack'); // reveal Anggrek
    game.clickHotspot('anggrek'); // open crate
    s.elapsed = 425; // 07:05
    s.hover = 'broochPick';
    return 'play';
  }

  if (name === 'ending') {
    game.clickHotspot('conductor'); game.choose(0); game.choose(0);
    game.clickHotspot('ibu'); game.choose(2); game.choose(0);
    game.clickHotspot('planter');
    game.clickHotspot('ibu'); game.choose(0);
    game.clickHotspot('trainDoor');
    game.clickItem('hairpin'); game.clickHotspot('toolbox');
    game.clickHotspot('door7'); game.clickHotspot('coat');
    game.clickHotspot('baggageDoor');
    game.clickHotspot('lanternPick');
    game.clickHotspot('oilPick');
    game.clickItem('oilCan'); game.clickItem('lantern');
    game.clickItem('litLantern'); game.clickHotspot('darkStack');
    game.clickHotspot('anggrek');
    game.clickHotspot('broochPick'); // P6
    game.useHint(); // one hint spent on the road (score honesty)
    game.clickHotspot('returnDoor');
    s.elapsed = 378; // 06:18
    return 'ending';
  }

  return 'play';
}

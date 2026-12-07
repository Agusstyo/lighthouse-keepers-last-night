# lighthouse-keepers-last-night

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Agusstyo/lighthouse-keepers-last-night/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Agusstyo/lighthouse-keepers-last-night/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

The Lighthouse Keeper's Last Night is a short point-and-click adventure: you are the new keeper, the lamp is dark, a storm is rising and a ship is due before midnight. Talk to Ferran the ferryman (he remembers whether you took his spare key before saying hello), search the crates, unlock the lighthouse, follow the old keeper's logbook to the crank and matches, then fit, oil, wind and light the great lamp before the ship reaches the rocks. Six story-driven puzzles, three painted scenes, a hint system and a scored ending — all art and sound are generated in code, no assets.

## v2 — The Night Train to Malang

The v2 entry is a fresh point-and-click mystery. You are Laras, a young courier aboard the night train to Malang. Ibu Sari's heirloom brooch has vanished between the rain-slick platform and her sleeper berth, and the train arrives at dawn.

**How to play:** click a glowing, labeled hotspot to talk, search, or travel. Click an object in your satchel, then click where to use it; click two objects in turn to combine them. Right-click an object to examine it. Number keys 1–3 pick dialogue lines, H asks for a hint (−75 pts), M toggles sound, Esc puts an object away. Your objective, scene, puzzle count, and timer stay on screen at all times.

**Scenes & puzzles (6):**
1. *Station platform at dusk* — hear Conductor Harjo's account of the theft.
2. Find Ibu Sari's spectacles in the planter; her restored memory names the green coat and compartment 7, and her hairpin becomes your tool.
3. *Sleeper carriage* — worry Porter Dedi's jammed toolbox open with the hairpin for the brass spare key.
4. Unlock compartment 7 and search the green coat for baggage tag #47.
5. *Baggage car at dawn* — combine the oil can with the unlit lantern, then sweep the dark crate stack with its light.
6. Open the crate marked “ANGGREK” and recover the brooch. Gentle or bold dialogue choices change the ending text; finishing fast and hint-free earns the S grade.

All art and sound are generated in code — no assets, no network. `?seed=N` fixes the decorative randomness (default 1); `?shot=platform|carriage|baggage|ending` stages the four screenshot moments.

## Run it

```sh
node serve.ts
# open http://127.0.0.1:8091
```

## Controls

Click to walk; click a glowing hotspot to use it. Click an object in the satchel, then click where to use it; right-click an object to examine it. Number keys 1–3 pick dialogue lines, H asks for a hint (−150 pts), M toggles sound. Lighting the lamp quickly and hint-free earns the S grade.

---

<sub>Entered on [make.fun](https://make.fun/?ref=hh8nsv3m&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>

# AUDIT v3 — The Night Train to Malang (best-point-and-click-game-20261206-2000)

Polish iteration over the v2 design. Game design, dialogue, puzzles and
scoring are unchanged from the spec; every change below is visual or
satchel flavour. Screenshots re-shot at 1280×480, seed=1, and reviewed
full-size and at 300px wide.

## Section A findings → Section B fixes

### A1/A2 — Protagonist lost among NPCs; figures too small → B1 + B2
- Standing figures are now ~165px tall (feet at groundY 292), Laras 172px;
  hotspot rects for conductor/porter/porterB were tallened (y124, h170) so
  no figure overflows its rect, and every figure stays above panelTop 306.
- Laras carries three markers in every play scene: a warm radial light pool
  under her feet, a gold ground ring, and a gold-edged "Laras" name pill
  above her head (painted after the hotspot overlay so no label covers it).
- Evidence: shot 1 — Laras is the teal figure with the gold ring at the
  lamp; shot 2 — ring + pill clear of compartment 6's badge; shot 3 — ring
  + pill readable against the dawn slats. At 300px she is identifiable in
  all three play shots by teal top + ring + pill.

### A3 — Shot 1 first frame weak; spectacles a 2px dot; flat train → B3
- Spectacles in the planter now sit under a static 4-point starburst
  (r22, crossed tapered rays + white core + glow disc), seed-stable.
- Planter gained a warm rim-light line on its top edge.
- Rain is 130 streaks in two alpha layers with a slight diagonal.
- Platform lamp halo radius 58→74 with a brighter core.
- STASIUN MALANG sign has a soft gold outer glow (shadowBlur).
- Train: two passenger silhouettes in lit windows, brighter sleeper-door
  window with glow, soft steam wisps at both wheels.
- Evidence: shot 1 full-size shows the starburst glinting over the red
  flowers; at 300px it reads as a bright glint on the planter. Sign glow
  and passenger heads are visible at both sizes.

### A4 — Shot 2 brown-on-brown → B4
- Wall base darkened to #3a2a1c with vertical seams every ~104px and
  subtle panel shading; sconce light pools glow between the doors.
- Doors use a lighter warm gradient (#7d5636→#8a6238) with a brass kick
  plate and enlarged number badges (gold ring, 20px bold). Badges sit at
  each door's top-left so Laras never stands in front of a number.
- Compartment 7 open: warm light wedge spills onto the carpet; the green
  coat is rim-lit (#7ce8a8 edge) with a glow behind it.
- Carpet is deep red #7a2430 with two gold border stripes.
- Evidence: shot 2 at 300px reads as four light doors on a dark wall with
  legible 5/6/7/8 badges and a green coat glowing in the open doorway —
  no longer brown rectangles.

### A5 — Shot 1 satchel nearly empty → B6
- Starting inventory is now ['parcelTag', 'trainTicket', 'notebook'].
- Train Ticket icon: cream ticket, perforated dashed edge, gold stripe.
  Notebook icon: teal cover, spiral dots, gold band. Both flavour-only;
  misuse falls to the generic "doesn't help here" line (verified in the
  logic selftest), and Ibu Sari still takes the parcel tag.
- Evidence: shot 1 satchel shows Parcel Tag / Train Ticket / Notebook.

### A6 — Shot 3 porter overlaps door panel; brooch could sparkle more → B5
- Porter Dedi drawn at x1108 (hotspot porterB x1072); his outline clears
  the bright TO SLEEPERS panel.
- Brooch has a static starburst beside the red stone, plus its glow disc;
  it sits low in the straw so its own label pill never clips it.
- Lantern cone widened (half-angle +20%) with a brighter inner core.
- Dawn-window sun has an outer glow.
- Evidence: shot 3 — porter stands clear of the door panel; brooch stone
  + sparkle visible full-size and as a red glint at 300px; cone reaches
  the ANGGREK crate.

### A7 — Ending badge/TOTAL could be larger → B8
- Grade badge radius 46 (base 40, +15%) with 8 starburst rays behind it.
- TOTAL value is 28px bold gold; 5 sparkle stars ring the brooch icon
  above the panel (a soft dark disc keeps the gold ring readable against
  the dawn glow; the sun disc moved down behind the panel).
- Evidence: shot 4 — "A" badge with rays and TOTAL 936 dominate the panel
  at full size and stay legible at 300px.

### A8 — Hotspot pills small, no guidance → B7 + B9
- Pill text is 13px bold. The hovered pill gets a gold-tinted fill, 2px
  gold edge and outer glow; the objective-target hotspot gets a static
  gold ring (2px, alpha 0.85) around its rect, mapped from the objective
  text exactly per spec (including lanternPick/oilPick switching).
- Pills are placed right-to-left with collision sliding, so neighbouring
  labels (Conductor Harjo / Platform Lamp / Laras) never hide each other.
- HUD: objective text 17px; the scene/puzzles/time counter sits in a dark
  pill with a gold edge. All HUD text content unchanged.
- Evidence: shot 1 — Ibu Sari (objective) ringed in gold, Planter pill
  gold-tinted as hovered; shot 2 — Baggage Car ringed + hovered;
  shot 3 — Heirloom Brooch ringed + hovered.

## Selftest results (2026-12-07, headless Chromium, seed=1)

1. Screenshots: all four `?shot=` frames set `__shotReady`, 1280×480 JPEG,
   85–148 KB each (cap 256 KiB), 0 console errors.
2. Playthrough: real pointer/key click-through from the platform to the
   ending via CDP — final status "Case closed. Score 1198." (fast-clock
   run), Play Again resets to the opening objective. Logic-level staging
   asserts scene=ending, puzzles=6, score 936 (>0) for the ending shot.
3. Foreign-cwd entrypoint: `node main.ts` from /tmp exits 0 and writes
   game/, screenshots/ and dossier.json (723,184 bytes) to the output
   dir; default /output path verified the same way. Dossier text holds
   all 8 source files whole (84 KB of the 160 KB cap), 4 images.
4. Screenshot review: every B-fix checked full-size and at 300px;
   two refinement rounds fixed pill collisions (shot 1), the badge
   behind Laras (shot 2), the brooch hidden by its pill (shot 3) and
   the brooch blending into the sun (shot 4).

## Spec deviations

- Door number badges moved from door-centre to top-left (B4 fixes size
  and style, not position) so Laras's name pill never covers the "6".
- broochPick hotspot y 196→202 to hug the brooch as painted low in the
  straw (B1-style rect alignment; id/label unchanged).
- Ending sun disc lowered behind the score panel so the brooch icon
  above the panel keeps contrast (B8 composition unchanged otherwise).

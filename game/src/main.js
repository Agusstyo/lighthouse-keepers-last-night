// Boot, game loop and input for "The Lighthouse Keeper's Last Night".
// This file wires the pieces together: it owns walking, clicking, using
// one thing on another, scene changes and the climax.
import { createState, giveItem, hasItem, solvePuzzle, currentObjective, computeScore, elapsedSeconds, HINTS } from './state.js';
import { SCENES, hotspotAt, hotspotById, hotspotsOf } from './scenes.js';
import { PAINTERS } from './art.js';
import { drawKeeper, drawFerryman } from './actors.js';
import { ferranTree, KEEPER_LINES } from './dialogue.js';
import { ITEMS, drawInventoryBar, inventorySlotAt, wantedItem } from './inventory.js';
import { drawTopBar, drawHotspotMarkers, drawCursorLabel, drawMessage, drawDialogue, dialogueChoiceRects, drawTitleCard, drawSparkles, drawEnding, drawPanel, buttonAt, PLAY_AGAIN } from './hud.js';
import { playClick, playPickup, playUnlock, playSuccess, playWind, playThunder, setMuted } from './audio.js';
import { stageShot, runSelftest } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);

let state = createState();
state.startedAt = performance.now();
state.titleCard = { text: SCENES.harbor.title, at: performance.now() };

const FERRAN_POS = { x: 525, y: 548 };
const WALK_SPEED = 320;

function say(text, nowMs = performance.now()) {
  state.message = { text, until: nowMs + 3600 };
}

function sparkle(x, y) {
  state.sparkles.push({ x, y, at: performance.now(), seed: Math.random() * 6 });
}

function checkGather() {
  if (hasItem(state, 'crank') && hasItem(state, 'matchbox')) solvePuzzle(state, 'gather');
}

function goScene(sceneId, instant = false) {
  if (instant || state.frozen) {
    state.scene = sceneId;
    state.titleCard = { text: SCENES[sceneId].title, at: performance.now() };
    return;
  }
  state.fadeTo = sceneId;
}

function finishClimax() {
  state.frozenAt = elapsedSeconds(state, performance.now());
  state.score = computeScore(state, performance.now());
  state.ending = true;
  state.climaxAt = null;
}

function doHotspot(hotspot, instant = false) {
  const f = state.flags;
  const id = hotspot.id;
  sparkle(hotspot.ringX, hotspot.ringY);
  if (state.scene === 'harbor') {
    if (id === 'ferran') {
      state.dialogue = ferranTree(state);
      playClick();
    } else if (id === 'crates') {
      if (!f.cratesLooted) {
        f.cratesLooted = true;
        if (!f.talkedToFerran) f.tookKeyBeforeTalk = true;
        giveItem(state, 'brassKey');
        giveItem(state, 'oilCan');
        solvePuzzle(state, 'supplies');
        say(KEEPER_LINES.cratesTake);
        playPickup();
      } else say(KEEPER_LINES.cratesEmpty);
    } else if (id === 'boat') {
      say(KEEPER_LINES.boat);
      playClick();
    } else if (id === 'door') {
      if (state.selected === 'brassKey') {
        f.doorUnlocked = true;
        state.selected = null;
        solvePuzzle(state, 'unlock');
        playUnlock();
        state.keeper.x = 240; state.keeper.y = 548;
        goScene('interior', instant);
      } else if (state.selected) say(KEEPER_LINES.doorWrongItem);
      else if (hasItem(state, 'brassKey')) say(KEEPER_LINES.doorLockedWithKey);
      else say(KEEPER_LINES.doorLockedNoKey);
    }
  } else if (state.scene === 'interior') {
    if (id === 'logbook') {
      f.logbookRead = true;
      solvePuzzle(state, 'logbook');
      state.panel = { title: 'The Keeper\u2019s Logbook', text: KEEPER_LINES.logbookText };
      playClick();
    } else if (id === 'chest') {
      if (!f.logbookRead) say(KEEPER_LINES.chestStuck);
      else if (!f.chestOpened) {
        f.chestOpened = true;
        giveItem(state, 'crank');
        say(KEEPER_LINES.chestOpen);
        playPickup();
        checkGather();
      } else say(KEEPER_LINES.chestEmpty);
    } else if (id === 'shelf') {
      if (!f.matchboxTaken) {
        f.matchboxTaken = true;
        giveItem(state, 'matchbox');
        say(KEEPER_LINES.shelfTake);
        playPickup();
        checkGather();
      } else say(KEEPER_LINES.shelfEmpty);
    } else if (id === 'stairs') {
      state.keeper.x = 240; state.keeper.y = 566;
      goScene('lamp', instant);
    } else if (id === 'exit') {
      state.keeper.x = 1000; state.keeper.y = 548;
      goScene('harbor', instant);
    }
  } else if (state.scene === 'lamp') {
    if (id === 'lamp') workLamp();
    else if (id === 'window') say(f.lampLit ? KEEPER_LINES.windowSafe : KEEPER_LINES.windowShip);
    else if (id === 'stairsDown') {
      state.keeper.x = 1020; state.keeper.y = 552;
      goScene('interior', instant);
    }
  }
}

function workLamp() {
  const f = state.flags;
  if (!f.crankFitted) {
    if (state.selected === 'crank') {
      f.crankFitted = true;
      state.selected = null;
      say(KEEPER_LINES.lampFitCrank);
      playUnlock();
    } else if (state.selected) say(KEEPER_LINES.wrongItem);
    else say(KEEPER_LINES.lampNoCrank);
  } else if (!f.lampOiled) {
    if (state.selected === 'oilCan') {
      f.lampOiled = true;
      state.selected = null;
      say(KEEPER_LINES.lampOil);
      playPickup();
    } else if (state.selected) say(KEEPER_LINES.wrongItem);
    else say(KEEPER_LINES.lampNoOil);
  } else if (f.windCount < 3) {
    if (state.selected) { say(KEEPER_LINES.wrongItem); return; }
    f.windCount++;
    playWind(f.windCount);
    say(f.windCount === 3
      ? `${KEEPER_LINES.lampWind} (3/3) ${KEEPER_LINES.lampNeedMatch}`
      : `${KEEPER_LINES.lampWind} (${f.windCount}/3)`);
  } else if (!f.lampLit) {
    if (state.selected === 'matchbox') {
      f.lampLit = true;
      state.selected = null;
      solvePuzzle(state, 'light');
      say(KEEPER_LINES.lampLit);
      playSuccess();
      playThunder();
      state.climaxAt = performance.now() + 2800;
    } else if (state.selected) say(KEEPER_LINES.wrongItem);
    else say(KEEPER_LINES.lampNeedMatch);
  } else {
    say('She burns steady and bright.');
  }
}

function chooseDialogue(index) {
  if (!state.dialogue) return;
  const choice = state.dialogue.choices[index];
  if (!choice) return;
  playClick();
  if (choice.action === 'promise') {
    state.flags.talkedToFerran = true;
    solvePuzzle(state, 'talk');
    state.dialogue = null;
    say('Then let\u2019s not keep the ship waiting.');
  } else if (choice.reply) {
    state.dialogue = choice.reply;
  }
}

function useHint() {
  const objective = currentObjective(state);
  if (!objective || state.ending) return;
  const steps = HINTS[objective.id];
  const step = state.hintStep[objective.id] ?? 0;
  state.hintStep[objective.id] = step + 1;
  state.hintsUsed++;
  say(`Hint: ${steps[Math.min(step, steps.length - 1)]} (\u2212150 pts)`);
  playClick();
}

function walkTo(x, y, pendingId = null) {
  const floor = SCENES[state.scene].floor;
  state.keeper.tx = Math.max(40, Math.min(1240, x));
  state.keeper.ty = Math.max(floor.minY, Math.min(floor.maxY, y));
  state.keeper.walking = true;
  state.pending = pendingId;
}

function update(dt, nowMs) {
  const k = state.keeper;
  if (k.walking) {
    const dx = k.tx - k.x, dy = k.ty - k.y;
    const dist = Math.hypot(dx, dy);
    const step = WALK_SPEED * dt;
    if (dist <= step || dist < 4) {
      k.x = k.tx; k.y = k.ty; k.walking = false;
      if (state.pending) {
        const h = hotspotById(state.scene, state.pending);
        state.pending = null;
        if (h) doHotspot(h);
      }
    } else {
      k.x += (dx / dist) * step;
      k.y += (dy / dist) * step;
      if (Math.abs(dx) > 2) k.facing = dx > 0 ? 1 : -1;
      k.step += dt;
    }
  }
  if (state.fadeTo) {
    state.fade = Math.min(1, state.fade + dt * 6);
    if (state.fade >= 1) {
      state.scene = state.fadeTo;
      state.fadeTo = null;
      state.titleCard = { text: SCENES[state.scene].title, at: nowMs };
    }
  } else if (state.fade > 0) {
    state.fade = Math.max(0, state.fade - dt * 6);
  }
  if (state.climaxAt && nowMs >= state.climaxAt) finishClimax();
}

function cursorText() {
  const { x, y } = state.mouse;
  const btn = buttonAt(x, y);
  if (btn === 'hint') return 'Ask for a hint (\u2212150 pts)';
  if (btn === 'mute') return state.muted ? 'Turn sound on' : 'Turn sound off';
  const item = inventorySlotAt(state, x, y);
  if (item) return state.selected === item ? `${ITEMS[item].name} — click to put away` : `${ITEMS[item].name} — click to use`;
  if (state.hoverId) {
    const h = hotspotById(state.scene, state.hoverId);
    if (!h) return null;
    if (state.selected) return `Use ${ITEMS[state.selected].name} on ${h.label}`;
    const wanted = wantedItem(state, h.id);
    return wanted && hasItem(state, wanted)
      ? `${h.verb} ${h.label} (needs the ${ITEMS[wanted].name})`
      : `${h.verb} ${h.label}`;
  }
  return null;
}

function render(nowMs) {
  const t = state.frozen ? state.frozenTime : nowMs / 1000;
  PAINTERS[state.scene](ctx, state, t);
  if (state.scene === 'harbor') drawFerryman(ctx, FERRAN_POS.x, FERRAN_POS.y, t);
  const k = state.keeper;
  drawKeeper(ctx, k.x, k.y, k.facing, state.frozen ? 0.4 : k.step, k.walking);
  if (!state.ending) drawHotspotMarkers(ctx, state, hotspotsOf(state.scene), t);
  drawSparkles(ctx, state, nowMs);
  drawTopBar(ctx, state, nowMs);
  if (!state.dialogue && !state.ending) drawMessage(ctx, state, nowMs);
  drawDialogue(ctx, state);
  drawPanel(ctx, state);
  drawTitleCard(ctx, state, nowMs);
  drawInventoryBar(ctx, state, inventorySlotAt(state, state.mouse.x, state.mouse.y));
  if (!state.ending && !state.dialogue) drawCursorLabel(ctx, state, cursorText());
  if (state.ending) drawEnding(ctx, state);
  if (state.fade > 0) {
    ctx.fillStyle = `rgba(4,6,12,${state.fade})`;
    ctx.fillRect(0, 0, 1280, 720);
  }
}

let lastMs = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastMs) / 1000);
  lastMs = nowMs;
  if (!state.frozen) update(dt, nowMs);
  render(nowMs);
  requestAnimationFrame(frame);
}

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / 1280, rect.height / 720);
  const ox = (rect.width - 1280 * scale) / 2;
  const oy = (rect.height - 720 * scale) / 2;
  return {
    x: (event.clientX - rect.left - ox) / scale,
    y: (event.clientY - rect.top - oy) / scale,
  };
}

canvas.addEventListener('mousemove', (event) => {
  state.mouse = toGameCoords(event);
  const h = hotspotAt(state.scene, state.mouse.x, state.mouse.y);
  state.hoverId = h ? h.id : null;
  const clickable = state.hoverId || buttonAt(state.mouse.x, state.mouse.y)
    || inventorySlotAt(state, state.mouse.x, state.mouse.y) || state.dialogue;
  canvas.style.cursor = clickable ? 'pointer' : 'default';
});

canvas.addEventListener('click', (event) => {
  if (state.frozen) return;
  const { x, y } = toGameCoords(event);
  state.mouse = { x, y };
  if (state.ending) {
    if (x >= PLAY_AGAIN.x && x <= PLAY_AGAIN.x + PLAY_AGAIN.w
      && y >= PLAY_AGAIN.y && y <= PLAY_AGAIN.y + PLAY_AGAIN.h) {
      state = createState();
      state.startedAt = performance.now();
      state.titleCard = { text: SCENES.harbor.title, at: performance.now() };
      setMuted(false);
    }
    return;
  }
  if (state.panel) { state.panel = null; playClick(); return; }
  if (state.dialogue) {
    const rect = dialogueChoiceRects(state.dialogue).find(
      (r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    if (rect) chooseDialogue(rect.index);
    return;
  }
  const btn = buttonAt(x, y);
  if (btn === 'hint') { useHint(); return; }
  if (btn === 'mute') {
    state.muted = !state.muted;
    setMuted(state.muted);
    playClick();
    return;
  }
  const item = inventorySlotAt(state, x, y);
  if (item) {
    if (state.selected === item) state.selected = null;
    else {
      state.selected = item;
      say(ITEMS[item].describe);
    }
    playClick();
    return;
  }
  const h = hotspotAt(state.scene, x, y);
  if (h) {
    const dist = Math.hypot(state.keeper.x - h.walkX, state.keeper.y - h.walkY);
    if (dist < 14) doHotspot(h);
    else walkTo(h.walkX, h.walkY, h.id);
    playClick();
    return;
  }
  if (y >= 120 && y < 648) walkTo(x, y);
});

canvas.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  const { x, y } = toGameCoords(event);
  const item = inventorySlotAt(state, x, y);
  if (item) say(ITEMS[item].describe);
});

window.addEventListener('keydown', (event) => {
  if (state.dialogue && ['1', '2', '3'].includes(event.key)) {
    chooseDialogue(Number(event.key) - 1);
  } else if (event.key === 'h' || event.key === 'H') useHint();
  else if (event.key === 'm' || event.key === 'M') {
    state.muted = !state.muted;
    setMuted(state.muted);
  } else if (event.key === 'Escape') {
    state.selected = null;
    state.panel = null;
  }
});

const api = {
  get state() { return state; },
  act(id) {
    const h = hotspotById(state.scene, id);
    if (h) doHotspot(h, true);
  },
  select(id) { state.selected = id; },
  choose(index) { chooseDialogue(index); },
  finishClimax,
};
window.__game = api;

if (params.get('shot')) stageShot(state, params.get('shot'));
requestAnimationFrame(frame);
if (params.get('selftest') === '1') runSelftest(api);

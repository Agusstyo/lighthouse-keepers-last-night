// The Night Train to Malang — boot, loop, sound and click routing (v3).
// ?seed=N fixes the painted weather; ?shot=platform|carriage|baggage|ending
// stages a judge frame, paints twice and sets window.__shotReady.
import { createWorld } from './world.js';
import { createRenderer } from './render.js';
import { createInput, hit } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas, seed);
const state = world.state;

// --- tiny WebAudio blips, lazy and failure-proof ---
let audioCtx = null;
function blip(freq, delay = 0, type = 'sine', dur = 0.12) {
  try {
    if (!state.sound) return;
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const t0 = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + dur);
  } catch {
    // Sound is garnish; never let it break the game.
  }
}
function playSound(kind) {
  if (kind === 'solve') { blip(660, 0, 'triangle'); blip(880, 0.1, 'triangle'); }
  else if (kind === 'pickup') blip(520, 0, 'triangle');
  else if (kind === 'talk') blip(440);
  else if (kind === 'move') blip(330);
  else if (kind === 'end') { blip(523, 0, 'triangle', 0.2); blip(784, 0.14, 'triangle', 0.26); }
  else blip(300);
}

function announce() {
  if (state.scene === 'ending') {
    status.textContent = `Case closed. Score ${world.score().total}.`;
  } else {
    status.textContent = `${state.objective}. Puzzles ${state.puzzles} of 6. ${state.narration}`;
  }
}

function handleClick(click) {
  const ui = renderer.ui;
  const { x, y, right } = click;
  if (state.scene === 'ending') {
    if (!right && hit(ui.playAgain, x, y)) {
      world.reset();
      playSound('move');
    }
    return;
  }
  if (!right && hit(ui.hintBtn, x, y)) { playSound(world.useHint()); return; }
  if (!right && hit(ui.soundBtn, x, y)) {
    state.sound = !state.sound;
    playSound('click');
    return;
  }
  if (state.dialogue) {
    if (!right) {
      for (const choice of ui.choices) {
        if (hit(choice, x, y)) { playSound(world.choose(choice.index)); return; }
      }
    }
    return;
  }
  for (const slot of ui.slots) {
    if (slot.id && hit(slot, x, y)) {
      playSound(right ? world.examineItem(slot.id) : world.clickItem(slot.id));
      return;
    }
  }
  if (right) return;
  for (let i = ui.hotspots.length - 1; i >= 0; i--) {
    const hs = ui.hotspots[i];
    if (hit(hs, x, y)) { playSound(world.clickHotspot(hs.id)); return; }
  }
}

function handleKey(key) {
  if (key === 'hint' && state.scene !== 'ending' && !state.dialogue) playSound(world.useHint());
  else if (key === 'sound') { state.sound = !state.sound; playSound('click'); }
  else if (key.startsWith('choice') && state.dialogue) playSound(world.choose(Number(key.slice(6)) - 1));
  else if (key === 'deselect') state.selected = null;
  else if (key === 'restart' && state.scene === 'ending') { world.reset(); playSound('move'); }
}

function runShot(name) {
  stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.paint(world);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else {
      announce();
      window.__shotReady = true;
    }
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, renderer.toLogical);
  let last = performance.now();
  let lastAnnounce = '';
  announce();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    if (state.scene !== 'ending') state.elapsed += dt;
    for (const key of input.takeKeys()) handleKey(key);
    for (const click of input.takeClicks()) handleClick(click);
    // hover tracking, suppressed during dialogue / ending
    if (!state.dialogue && state.scene !== 'ending') {
      const p = input.hover();
      let hovered = null;
      if (p) {
        for (let i = renderer.ui.hotspots.length - 1; i >= 0; i--) {
          if (hit(renderer.ui.hotspots[i], p.x, p.y)) { hovered = renderer.ui.hotspots[i].id; break; }
        }
      }
      state.hover = hovered;
    } else {
      state.hover = null;
    }
    const stamp = `${state.objective}|${state.puzzles}|${state.narration}|${state.scene}`;
    if (stamp !== lastAnnounce) {
      lastAnnounce = stamp;
      announce();
    }
    renderer.paint(world);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

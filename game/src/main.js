// Boot and loop for The Night Train to Malang. ?seed=N fixes the decorative
// randomness (default 1). ?shot=platform|carriage|baggage|ending stages a
// reachable mid-game moment, paints twice and sets window.__shotReady.
import { createGame } from './world.js';
import { createRenderer, SCREEN_ENDING, SCREEN_PLAY, ui } from './render.js';
import { createInput, hit } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createGame();
const renderer = createRenderer(canvas, seed);

// Tiny WebAudio blips; created lazily on the first user gesture.
let audio = null;
function beep(freq, dur = 0.08, type = 'sine') {
  if (!game.state.sound) return;
  try {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    osc.connect(gain); gain.connect(audio.destination);
    osc.start(); osc.stop(audio.currentTime + dur);
  } catch { /* sound is decoration; never break play */ }
}

function feedback(kind) {
  if (kind === 'solve') { beep(660, 0.12, 'triangle'); setTimeout(() => beep(880, 0.14, 'triangle'), 90); }
  else if (kind === 'pickup') beep(520, 0.09, 'triangle');
  else if (kind === 'talk') beep(440, 0.07);
  else if (kind === 'move') beep(330, 0.1);
  else if (kind === 'end') { beep(523, 0.16, 'triangle'); setTimeout(() => beep(784, 0.2, 'triangle'), 140); }
  else beep(300, 0.05);
}

function announce() {
  const s = game.state;
  status.textContent = s.scene === 'ending'
    ? `Case closed. Score ${game.score().total}.`
    : `${s.objective}. Puzzles ${s.puzzles} of 6. ${s.narration}`;
}

function runShot(name) {
  const screen = stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(game.state, screen === 'ending' ? SCREEN_ENDING : SCREEN_PLAY, game);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, renderer.toLogical);
  let last = performance.now();
  let announced = '';

  function handleClick(ev) {
    const s = game.state;
    if (s.scene === 'ending') {
      if (hit(ui.playAgain, ev.x, ev.y)) { game.reset(); feedback('move'); }
      return;
    }
    if (hit(ui.hintBtn, ev.x, ev.y)) { feedback(game.useHint()); return; }
    if (hit(ui.soundBtn, ev.x, ev.y)) { s.sound = !s.sound; feedback('none'); return; }
    if (s.dialogue) {
      for (const c of ui.choices) {
        if (hit(c, ev.x, ev.y)) { feedback(game.choose(c.index)); return; }
      }
      return; // modal: dialogue first
    }
    for (const slot of ui.slots) {
      if (hit(slot, ev.x, ev.y)) {
        feedback(ev.right ? game.examineItem(slot.id) : game.clickItem(slot.id));
        return;
      }
    }
    if (ev.right) return;
    // topmost hotspot last in list order wins overlaps (coat over door7)
    const list = game.hotspots();
    for (let i = list.length - 1; i >= 0; i -= 1) {
      if (hit(list[i], ev.x, ev.y)) { feedback(game.clickHotspot(list[i].id)); return; }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    const s = game.state;
    if (s.scene !== 'ending') s.elapsed += dt;
    for (const ev of input.take()) {
      if (ev.type === 'click') handleClick(ev);
      else if (ev.type === 'hint' && s.scene !== 'ending') feedback(game.useHint());
      else if (ev.type === 'sound') { s.sound = !s.sound; }
      else if (ev.type === 'choice' && s.dialogue) feedback(game.choose(ev.index));
      else if (ev.type === 'deselect') { s.selected = null; }
      else if (ev.type === 'restart' && s.scene === 'ending') game.reset();
    }
    // hover tracking for hotspot highlight
    const hp = input.hover();
    s.hover = null;
    if (hp && !s.dialogue && s.scene !== 'ending') {
      const list = game.hotspots();
      for (let i = list.length - 1; i >= 0; i -= 1) {
        if (hit(list[i], hp.x, hp.y)) { s.hover = list[i].id; break; }
      }
    }
    renderer.draw(s, s.scene === 'ending' ? SCREEN_ENDING : SCREEN_PLAY, game);
    const line = `${s.objective}|${s.puzzles}|${s.narration}`;
    if (line !== announced) { announced = line; announce(); }
  }

  announce();
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

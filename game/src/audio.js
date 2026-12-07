// Tiny synthesized sound effects with WebAudio — no audio files.
// Every sound is a few oscillators or a burst of filtered noise.

let ctx = null;
let muted = false;

function ensureContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

export function setMuted(value) {
  muted = value;
}

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const start = ac.currentTime + at;
  g.gain.setValueAtTime(gain, start);
  g.gain.exponentialRampToValueAtTime(0.001, start + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

export function playClick() {
  tone(660, 0, 0.07, 'triangle', 0.08);
}

export function playPickup() {
  tone(523, 0, 0.12, 'sine', 0.12);
  tone(784, 0.09, 0.16, 'sine', 0.12);
}

export function playUnlock() {
  tone(180, 0, 0.14, 'square', 0.1);
  tone(320, 0.1, 0.18, 'triangle', 0.12);
}

export function playSuccess() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.09, 0.22, 'sine', 0.12));
}

export function playWind(step) {
  tone(140 + step * 40, 0, 0.16, 'sawtooth', 0.05);
  tone(210 + step * 40, 0.08, 0.14, 'triangle', 0.07);
}

export function playCreak() {
  tone(96, 0, 0.3, 'sawtooth', 0.045);
  tone(132, 0.12, 0.26, 'sawtooth', 0.035);
}

export function playThunder() {
  const ac = ensureContext();
  if (!ac || muted) return;
  const len = ac.sampleRate * 1.4;
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 160;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.5, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 1.4);
  src.connect(filter).connect(g).connect(ac.destination);
  src.start();
}

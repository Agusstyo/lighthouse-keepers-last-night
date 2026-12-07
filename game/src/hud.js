// Heads-up display: the objective banner, progress readout, hint and
// mute buttons, hotspot labels, dialogue box, title cards and the
// ending screen. Everything the player reads is drawn here.
import { currentObjective, elapsedSeconds, formatClock, sceneNumber, PUZZLE_TOTAL } from './state.js';
import { drawPortrait } from './actors.js';
import { ferranEpilogue } from './dialogue.js';

export const BUTTONS = {
  hint: { x: 1028, y: 62, w: 108, h: 34, label: 'Hint (H)' },
  mute: { x: 1148, y: 62, w: 108, h: 34, label: 'Sound: On' },
};

export function buttonAt(x, y) {
  for (const [id, b] of Object.entries(BUTTONS)) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return id;
  }
  return null;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

export function drawTopBar(ctx, state, nowMs) {
  ctx.fillStyle = 'rgba(10,14,24,0.92)';
  ctx.fillRect(0, 0, 1280, 56);
  ctx.strokeStyle = 'rgba(201,162,77,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 56); ctx.lineTo(1280, 56); ctx.stroke();
  // Objective banner.
  const objective = currentObjective(state);
  ctx.fillStyle = '#c9a24d';
  ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('OBJECTIVE', 24, 22);
  ctx.fillStyle = '#f2ecd8';
  ctx.font = '600 19px Georgia, serif';
  ctx.fillText(objective ? objective.text : 'The light holds. The ship is safe.', 24, 45);
  // Progress readout.
  const clock = formatClock(elapsedSeconds(state, nowMs));
  ctx.fillStyle = '#d9d3c4';
  ctx.font = '600 16px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Scene ${sceneNumber(state.scene)}/3 · Puzzles ${state.puzzlesDone.length}/${PUZZLE_TOTAL} · ${clock}`, 1256, 35);
  // Buttons.
  for (const [id, b] of Object.entries(BUTTONS)) {
    const label = id === 'mute' ? (state.muted ? 'Sound: Off' : 'Sound: On') : b.label;
    ctx.fillStyle = '#141c2c';
    roundRect(ctx, b.x, b.y, b.w, b.h, 8); ctx.fill();
    ctx.strokeStyle = '#3c4a63'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#d9d3c4';
    ctx.font = '600 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, b.x + b.w / 2, b.y + 22);
  }
}

export function drawHotspotMarkers(ctx, state, hotspots, t) {
  for (const h of hotspots) {
    const hovered = state.hoverId === h.id;
    const pulse = 0.5 + Math.sin(t * 3 + h.ringX * 0.01) * 0.5;
    ctx.save();
    ctx.strokeStyle = hovered ? '#ffd977' : `rgba(255,217,119,${0.35 + pulse * 0.3})`;
    ctx.lineWidth = hovered ? 4 : 3;
    ctx.beginPath();
    ctx.ellipse(h.ringX, h.ringY, hovered ? 30 : 24 + pulse * 4, hovered ? 13 : 10 + pulse * 2, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = hovered ? '#ffd977' : 'rgba(255,217,119,0.75)';
    ctx.beginPath(); ctx.arc(h.ringX, h.ringY - 26 - pulse * 3, 3.5, 0, Math.PI * 2); ctx.fill();
    // Label chip so every hotspot reads as usable at a glance.
    ctx.font = '600 13px Georgia, serif';
    const label = h.label;
    const w = ctx.measureText(label).width + 18;
    const lx = Math.min(1272 - w, Math.max(8, h.ringX - w / 2));
    const ly = h.ringY - 58;
    ctx.fillStyle = hovered ? 'rgba(58,47,20,0.95)' : 'rgba(10,14,24,0.82)';
    roundRect(ctx, lx, ly, w, 22, 6); ctx.fill();
    ctx.strokeStyle = hovered ? '#ffd977' : 'rgba(201,162,77,0.6)';
    ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = hovered ? '#ffd977' : '#e8e2d2';
    ctx.textAlign = 'center';
    ctx.fillText(label, lx + w / 2, ly + 15);
    ctx.restore();
  }
}

export function drawCursorLabel(ctx, state, text) {
  if (!text) return;
  const { x, y } = state.mouse;
  ctx.save();
  ctx.font = '600 15px Georgia, serif';
  const w = ctx.measureText(text).width + 20;
  const lx = Math.min(1272 - w, x + 16);
  const ly = Math.max(64, y - 34);
  ctx.fillStyle = 'rgba(10,14,24,0.94)';
  roundRect(ctx, lx, ly, w, 26, 7); ctx.fill();
  ctx.strokeStyle = '#ffd977'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#f2ecd8';
  ctx.textAlign = 'center';
  ctx.fillText(text, lx + w / 2, ly + 18);
  ctx.restore();
}

export function drawMessage(ctx, state, nowMs) {
  if (!state.message) return;
  if (!state.frozen && nowMs > state.message.until) { state.message = null; return; }
  ctx.save();
  ctx.font = 'italic 600 17px Georgia, serif';
  const lines = wrapLines(ctx, state.message.text, 820, 3);
  const w = Math.min(880, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 44);
  const h = lines.length * 23 + 18;
  const x = (1280 - w) / 2, y = 612 - h;
  ctx.fillStyle = 'rgba(10,14,24,0.92)';
  roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,77,0.7)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#f2ecd8';
  ctx.textAlign = 'center';
  lines.forEach((line, i) => ctx.fillText(line, 640, y + 26 + i * 23));
  ctx.restore();
}

function wrapLines(ctx, text, maxWidth, maxLines) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      if (lines.length >= maxLines) return lines;
      line = word;
    } else line = test;
  }
  if (line && lines.length < maxLines) lines.push(line);
  return lines;
}

// The dialogue strip sits low and compact — portrait and line on the
// left, choices in a column on the right — so the scene, the
// characters and the hotspot markers stay visible above it.
export const DIALOGUE_BOX = { x: 24, y: 488, w: 1232, h: 150 };

export function dialogueChoiceRects(dialogue) {
  const rects = [];
  if (!dialogue) return rects;
  dialogue.choices.forEach((choice, i) => {
    rects.push({ x: 668, y: 502 + i * 40, w: 560, h: 32, index: i });
  });
  return rects;
}

export function drawDialogue(ctx, state) {
  const d = state.dialogue;
  if (!d) return;
  const b = DIALOGUE_BOX;
  ctx.save();
  ctx.fillStyle = 'rgba(10,14,24,0.96)';
  roundRect(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 2.5; ctx.stroke();
  drawPortrait(ctx, d.speaker, b.x + 18, b.y + 20, 110);
  ctx.fillStyle = '#ffd977';
  ctx.font = '700 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(d.speaker, b.x + 148, b.y + 36);
  ctx.fillStyle = '#f2ecd8';
  ctx.font = '18px Georgia, serif';
  wrapText(ctx, d.text, b.x + 148, b.y + 64, 480, 24, 4);
  const rects = dialogueChoiceRects(d);
  d.choices.forEach((choice, i) => {
    const r = rects[i];
    const hovered = state.mouse.x >= r.x && state.mouse.x <= r.x + r.w
      && state.mouse.y >= r.y && state.mouse.y <= r.y + r.h;
    ctx.fillStyle = hovered ? '#3a2f14' : '#141c2c';
    roundRect(ctx, r.x, r.y, r.w, r.h, 7); ctx.fill();
    ctx.strokeStyle = hovered ? '#ffd977' : '#3c4a63'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = hovered ? '#ffd977' : '#d9d3c4';
    ctx.font = '600 16px Georgia, serif';
    ctx.fillText(`${i + 1}.  ${choice.label}`, r.x + 14, r.y + 22);
  });
  ctx.restore();
}

// A parchment panel for things the keeper reads, like the logbook.
export function drawPanel(ctx, state) {
  if (!state.panel) return;
  ctx.save();
  ctx.fillStyle = 'rgba(6,9,17,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#e6dcc0';
  roundRect(ctx, 320, 170, 640, 300, 10); ctx.fill();
  ctx.strokeStyle = '#8a7a54'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#4a3a20';
  ctx.font = '700 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.panel.title, 640, 222);
  ctx.font = 'italic 19px Georgia, serif';
  wrapTextCentered(ctx, state.panel.text, 640, 262, 560, 27);
  ctx.fillStyle = '#8a7a54';
  ctx.font = '600 14px Georgia, serif';
  ctx.fillText('Click anywhere to put it down', 640, 440);
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(' ');
  let line = '', lines = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      lines++;
      if (lines >= maxLines) return;
      line = word;
    } else {
      line = test;
    }
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineHeight);
}

export function drawTitleCard(ctx, state, nowMs) {
  if (!state.titleCard) return;
  const age = state.frozen ? 400 : nowMs - state.titleCard.at;
  if (age > 1800) { state.titleCard = null; return; }
  const alpha = age < 250 ? age / 250 : age > 1400 ? 1 - (age - 1400) / 400 : 1;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(8,11,20,0.55)';
  ctx.fillRect(0, 240, 1280, 150);
  ctx.fillStyle = '#f2ecd8';
  ctx.font = '700 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.titleCard.text, 640, 325);
  ctx.restore();
}

export function drawSparkles(ctx, state, nowMs) {
  state.sparkles = state.sparkles.filter((s) => state.frozen || nowMs - s.at < 450);
  for (const s of state.sparkles) {
    const age = state.frozen ? 120 : nowMs - s.at;
    const r = 6 + (age / 450) * 26;
    ctx.save();
    ctx.globalAlpha = 1 - age / 450;
    ctx.strokeStyle = '#ffd977';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + s.seed;
      ctx.beginPath();
      ctx.moveTo(s.x + Math.cos(a) * r * 0.4, s.y + Math.sin(a) * r * 0.4);
      ctx.lineTo(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export const PLAY_AGAIN = { x: 520, y: 560, w: 240, h: 48 };

export function drawEnding(ctx, state) {
  const score = state.score;
  ctx.save();
  ctx.fillStyle = 'rgba(6,9,17,0.78)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#101828';
  roundRect(ctx, 290, 66, 700, 588, 16); ctx.fill();
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffd977';
  ctx.font = '700 46px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LIGHT HOLDS', 640, 140);
  ctx.fillStyle = '#d9d3c4';
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText('The ship clears the rocks, and the storm breaks over a lit shore.', 640, 172);
  const rows = [
    ['Puzzles solved', `${state.puzzlesDone.length}/${PUZZLE_TOTAL}`, `${score.puzzlePoints}`],
    ['Time', formatClock(score.seconds), ''],
    ['Hints used', `${state.hintsUsed}`, score.hintPenalty ? `-${score.hintPenalty}` : '0'],
    ['Time bonus', '', `+${score.timeBonus}`],
  ];
  ctx.font = '600 20px Georgia, serif';
  rows.forEach((row, i) => {
    const y = 226 + i * 38;
    ctx.textAlign = 'left'; ctx.fillStyle = '#d9d3c4';
    ctx.fillText(row[0], 380, y);
    ctx.textAlign = 'center';
    ctx.fillText(row[1], 640, y);
    ctx.textAlign = 'right';
    ctx.fillText(row[2], 900, y);
  });
  ctx.strokeStyle = 'rgba(201,162,77,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(380, 372); ctx.lineTo(900, 372); ctx.stroke();
  ctx.fillStyle = '#f2ecd8';
  ctx.font = '700 26px Georgia, serif';
  ctx.textAlign = 'left'; ctx.fillText('Total', 380, 410);
  ctx.textAlign = 'right'; ctx.fillText(`${score.total}`, 900, 410);
  // Grade medallion.
  ctx.fillStyle = '#3a2f14';
  ctx.beginPath(); ctx.arc(640, 460, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd977'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffd977';
  ctx.font = '700 36px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(score.grade, 640, 473);
  ctx.fillStyle = '#d9d3c4';
  ctx.font = 'italic 16px Georgia, serif';
  wrapTextCentered(ctx, ferranEpilogue(state), 640, 520, 620, 22);
  ctx.fillStyle = '#1d2638';
  roundRect(ctx, PLAY_AGAIN.x, PLAY_AGAIN.y, PLAY_AGAIN.w, PLAY_AGAIN.h, 10); ctx.fill();
  ctx.strokeStyle = '#ffd977'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffd977';
  ctx.font = '700 20px Georgia, serif';
  ctx.fillText('Play Again', 640, PLAY_AGAIN.y + 31);
  ctx.restore();
}

function wrapTextCentered(ctx, text, cx, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '', lines = 0;
  ctx.textAlign = 'center';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, cx, y + lines * lineHeight);
      lines++; line = word;
    } else line = test;
  }
  if (line) ctx.fillText(line, cx, y + lines * lineHeight);
}

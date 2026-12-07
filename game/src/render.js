// Drawing only: the game state in, pixels out. All art is painted in code —
// layered gradients, lit windows, rain, and hand-drawn figures with faces,
// hats and clothing detail. Characters always stand fully above the
// dialogue panel (feet at LAYOUT.groundY, panel starts at panelTop).
import { FIELD, FONT, FONT_SERIF, LAYOUT, PALETTE, SLOT, TITLE, TITLE_SHORT, gradeFor } from './config.js';
import { ITEMS, SCENE_BAGGAGE, SCENE_CARRIAGE, SCENE_ENDING, SCENE_PLATFORM } from './world.js';
import { streamFor } from './random.js';

export const SCREEN_PLAY = 'play';
export const SCREEN_ENDING = 'ending';

// Clickable regions the renderer lays out each frame (dialogue choices,
// hint/sound buttons, inventory slots, play-again). Input reads these.
export const ui = { choices: [], hintBtn: null, soundBtn: null, slots: [], playAgain: null };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrap(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function createRenderer(canvas, seed) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    view.scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    view.x = (canvas.width - FIELD.width * view.scale) / 2;
    view.y = (canvas.height - FIELD.height * view.scale) / 2;
  }

  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const px = (clientX - rect.left) * (canvas.width / rect.width);
    const py = (clientY - rect.top) * (canvas.height / rect.height);
    return { x: (px - view.x) / view.scale, y: (py - view.y) / view.scale };
  }

  function text(str, x, y, size, color, align = 'left', weight = '400', font = FONT) {
    ctx.font = `${weight} ${size}px ${font}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(str, x, y);
  }

  function pill(x, y, w, h, fill, edge) {
    rr(ctx, x, y, w, h, 8);
    ctx.fillStyle = fill; ctx.fill();
    if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = 1.5; ctx.stroke(); }
  }

  // ------------------------------------------------------------ figures
  // A standing figure: feet at feetY, ~138px tall. opts: skin, hair, hat
  // ('cap'|'bun'|'flat'|'none'), top, bottom, mood ('smile'|'worried'|'stern'|'kind'),
  // accessory ('satchel'|'trolley'|'shawl'|'none'), flip.
  function person(cx, feetY, o) {
    const h = 138;
    const headY = feetY - h + 16;
    const flip = o.flip ? -1 : 1;
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.ellipse(cx, feetY + 4, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
    // legs
    ctx.fillStyle = o.bottom;
    ctx.fillRect(cx - 13, feetY - 52, 10, 50);
    ctx.fillRect(cx + 3, feetY - 52, 10, 50);
    // shoes
    ctx.fillStyle = '#241a12';
    ctx.fillRect(cx - 15, feetY - 4, 14, 5);
    ctx.fillRect(cx + 2, feetY - 4, 14, 5);
    // torso
    ctx.fillStyle = o.top;
    rr(ctx, cx - 19, headY + 18, 38, 56, 9); ctx.fill();
    // collar / buttons detail
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.moveTo(cx - 7, headY + 20); ctx.lineTo(cx + 7, headY + 20); ctx.lineTo(cx, headY + 32); ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    for (let i = 0; i < 3; i += 1) { ctx.beginPath(); ctx.arc(cx, headY + 40 + i * 11, 2.2, 0, Math.PI * 2); ctx.fill(); }
    // arms
    ctx.strokeStyle = o.top; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - 17, headY + 26); ctx.lineTo(cx - 24, headY + 62); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 17, headY + 26); ctx.lineTo(cx + 24, headY + 62); ctx.stroke();
    // hands
    ctx.fillStyle = o.skin;
    ctx.beginPath(); ctx.arc(cx - 24, headY + 65, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 24, headY + 65, 5, 0, Math.PI * 2); ctx.fill();
    // head
    ctx.fillStyle = o.skin;
    ctx.beginPath(); ctx.arc(cx, headY, 16, 0, Math.PI * 2); ctx.fill();
    // ears
    ctx.beginPath(); ctx.arc(cx - 16, headY + 2, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 16, headY + 2, 4, 0, Math.PI * 2); ctx.fill();
    // face
    ctx.fillStyle = '#1c1410';
    ctx.beginPath(); ctx.arc(cx - 6, headY - 1, 2.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 6, headY - 1, 2.1, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1c1410'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    if (o.mood === 'worried') { ctx.moveTo(cx - 9, headY - 8); ctx.lineTo(cx - 3, headY - 5); ctx.moveTo(cx + 9, headY - 8); ctx.lineTo(cx + 3, headY - 5); }
    else if (o.mood === 'stern') { ctx.moveTo(cx - 9, headY - 6); ctx.lineTo(cx - 3, headY - 7); ctx.moveTo(cx + 9, headY - 6); ctx.lineTo(cx + 3, headY - 7); }
    else { ctx.moveTo(cx - 9, headY - 7); ctx.lineTo(cx - 3, headY - 8); ctx.moveTo(cx + 9, headY - 7); ctx.lineTo(cx + 3, headY - 8); }
    ctx.stroke();
    // nose + mouth
    ctx.beginPath(); ctx.moveTo(cx + flip * 1, headY + 2); ctx.lineTo(cx - flip * 1, headY + 6); ctx.stroke();
    ctx.beginPath();
    if (o.mood === 'smile' || o.mood === 'kind') ctx.arc(cx, headY + 7, 6, 0.15 * Math.PI, 0.85 * Math.PI);
    else if (o.mood === 'worried') ctx.arc(cx, headY + 14, 5, 1.15 * Math.PI, 1.85 * Math.PI);
    else { ctx.moveTo(cx - 5, headY + 11); ctx.lineTo(cx + 5, headY + 11); }
    ctx.stroke();
    // cheeks
    ctx.fillStyle = 'rgba(255,120,110,0.35)';
    ctx.beginPath(); ctx.arc(cx - 10, headY + 6, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 10, headY + 6, 3.4, 0, Math.PI * 2); ctx.fill();
    // hair / hats
    if (o.hat === 'cap') {
      ctx.fillStyle = o.hatColor || '#22304f';
      ctx.beginPath(); ctx.arc(cx, headY - 4, 17, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillRect(cx - 17, headY - 6, 34, 5);
      ctx.fillRect(cx + flip * 10 - 4, headY - 3, 16, 4); // brim
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath(); ctx.arc(cx, headY - 14, 3, 0, Math.PI * 2); ctx.fill();
    } else if (o.hat === 'flat') {
      ctx.fillStyle = o.hatColor || '#5a4632';
      ctx.beginPath(); ctx.ellipse(cx, headY - 10, 18, 8, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillRect(cx + flip * 8, headY - 12, 18, 4);
    } else if (o.hat === 'bun') {
      ctx.fillStyle = o.hair;
      ctx.beginPath(); ctx.arc(cx, headY - 6, 16, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, headY - 20, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = PALETTE.coral;
      ctx.beginPath(); ctx.arc(cx + 6, headY - 22, 3, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = o.hair;
      ctx.beginPath(); ctx.arc(cx, headY - 5, 16.5, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
      ctx.fillRect(cx - 16, headY - 8, 5, 16);
    }
    if (o.mustache) {
      ctx.fillStyle = '#2a1c12';
      ctx.beginPath(); ctx.ellipse(cx, headY + 9, 8, 3, 0, 0, Math.PI * 2); ctx.fill();
    }
    // accessories
    if (o.accessory === 'satchel') {
      ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx - 14, headY + 24); ctx.lineTo(cx + 16, headY + 64); ctx.stroke();
      ctx.fillStyle = '#a86a32';
      rr(ctx, cx + 8, headY + 58, 26, 22, 4); ctx.fill();
      ctx.fillStyle = '#7a4a22'; ctx.fillRect(cx + 8, headY + 58, 26, 7);
      ctx.fillStyle = PALETTE.gold; ctx.fillRect(cx + 18, headY + 63, 6, 5);
    }
    if (o.accessory === 'shawl') {
      ctx.fillStyle = 'rgba(242,201,76,0.9)';
      ctx.beginPath();
      ctx.moveTo(cx - 20, headY + 22); ctx.lineTo(cx + 20, headY + 22); ctx.lineTo(cx + 12, headY + 52); ctx.lineTo(cx - 12, headY + 52); ctx.closePath(); ctx.fill();
    }
  }

  function seatedIbu(cx, benchY) {
    // Ibu Sari seated on the bench: torso + head above bench back, skirt below.
    const headY = benchY - 78;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.ellipse(cx, benchY + 46, 30, 6, 0, 0, Math.PI * 2); ctx.fill();
    // skirt
    ctx.fillStyle = '#7a3b69';
    ctx.beginPath();
    ctx.moveTo(cx - 16, benchY - 6); ctx.lineTo(cx + 16, benchY - 6); ctx.lineTo(cx + 24, benchY + 42); ctx.lineTo(cx - 24, benchY + 42); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(242,201,76,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - 20, benchY + 30); ctx.lineTo(cx + 20, benchY + 30); ctx.stroke();
    // torso (kebaya)
    ctx.fillStyle = '#c65b7c';
    rr(ctx, cx - 19, headY + 18, 38, 48, 9); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.moveTo(cx - 7, headY + 20); ctx.lineTo(cx + 7, headY + 20); ctx.lineTo(cx, headY + 34); ctx.closePath(); ctx.fill();
    // shawl
    ctx.fillStyle = 'rgba(242,201,76,0.92)';
    ctx.beginPath();
    ctx.moveTo(cx - 20, headY + 22); ctx.lineTo(cx + 20, headY + 22); ctx.lineTo(cx + 12, headY + 50); ctx.lineTo(cx - 12, headY + 50); ctx.closePath(); ctx.fill();
    // arms folded
    ctx.strokeStyle = '#c65b7c'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - 17, headY + 28); ctx.lineTo(cx - 6, headY + 52); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 17, headY + 28); ctx.lineTo(cx + 6, headY + 52); ctx.stroke();
    ctx.fillStyle = '#e8b08a';
    ctx.beginPath(); ctx.arc(cx, headY + 54, 6, 0, Math.PI * 2); ctx.fill();
    // head
    ctx.beginPath(); ctx.arc(cx, headY, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c1410';
    ctx.beginPath(); ctx.arc(cx - 6, headY - 1, 2.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 6, headY - 1, 2.1, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1c1410'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(cx - 9, headY - 8); ctx.lineTo(cx - 3, headY - 5); ctx.moveTo(cx + 9, headY - 8); ctx.lineTo(cx + 3, headY - 5); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, headY + 14, 5, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
    ctx.fillStyle = 'rgba(255,120,110,0.3)';
    ctx.beginPath(); ctx.arc(cx - 10, headY + 6, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 10, headY + 6, 3.4, 0, Math.PI * 2); ctx.fill();
    // grey bun + flower
    ctx.fillStyle = '#cfd3da';
    ctx.beginPath(); ctx.arc(cx, headY - 6, 16, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, headY - 20, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.coral;
    ctx.beginPath(); ctx.arc(cx + 7, headY - 22, 3.2, 0, Math.PI * 2); ctx.fill();
  }

  function portrait(x, y, w, h, who, glasses = false) {
    pill(x, y, w, h, '#2a3049', PALETTE.brass);
    ctx.save();
    rr(ctx, x + 3, y + 3, w - 6, h - 6, 7); ctx.clip();
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#3d4a75'); g.addColorStop(1, '#1d2338');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    const cx = x + w / 2;
    const headY = y + h * 0.48;
    const skin = who === 'ibu' ? '#e8b08a' : who === 'porter' ? '#c98a5a' : '#d99a68';
    const top = who === 'ibu' ? '#c65b7c' : who === 'porter' ? '#8a6a3f' : '#22304f';
    // shoulders
    ctx.fillStyle = top;
    ctx.beginPath(); ctx.ellipse(cx, y + h + 6, w * 0.42, h * 0.34, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.moveTo(cx - 9, y + h * 0.72); ctx.lineTo(cx + 9, y + h * 0.72); ctx.lineTo(cx, y + h * 0.84); ctx.closePath(); ctx.fill();
    if (who === 'ibu') {
      ctx.fillStyle = 'rgba(242,201,76,0.92)';
      ctx.beginPath(); ctx.moveTo(cx - 26, y + h * 0.7); ctx.lineTo(cx + 26, y + h * 0.7); ctx.lineTo(cx + 16, y + h * 0.92); ctx.lineTo(cx - 16, y + h * 0.92); ctx.closePath(); ctx.fill();
    }
    if (who === 'conductor') {
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath(); ctx.arc(cx, y + h * 0.86, 3, 0, Math.PI * 2); ctx.fill();
    }
    // head
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(cx, headY, 21, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c1410';
    ctx.beginPath(); ctx.arc(cx - 8, headY - 1, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 8, headY - 1, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1c1410'; ctx.lineWidth = 2.2;
    ctx.beginPath();
    if (who === 'ibu') { ctx.moveTo(cx - 12, headY - 10); ctx.lineTo(cx - 4, headY - 7); ctx.moveTo(cx + 12, headY - 10); ctx.lineTo(cx + 4, headY - 7); }
    else { ctx.moveTo(cx - 12, headY - 9); ctx.lineTo(cx - 4, headY - 10); ctx.moveTo(cx + 12, headY - 9); ctx.lineTo(cx + 4, headY - 10); }
    ctx.stroke();
    ctx.beginPath();
    if (who === 'porter') ctx.arc(cx, headY + 9, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    else if (who === 'ibu') ctx.arc(cx, headY + 18, 6, 1.15 * Math.PI, 1.85 * Math.PI);
    else { ctx.moveTo(cx - 6, headY + 14); ctx.lineTo(cx + 6, headY + 14); }
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,120,110,0.35)';
    ctx.beginPath(); ctx.arc(cx - 13, headY + 8, 4.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 13, headY + 8, 4.4, 0, Math.PI * 2); ctx.fill();
    if (who === 'conductor') {
      ctx.fillStyle = '#22304f';
      ctx.beginPath(); ctx.arc(cx, headY - 6, 22, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillRect(cx - 22, headY - 8, 44, 6);
      ctx.fillRect(cx + 10, headY - 4, 20, 5);
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath(); ctx.arc(cx, headY - 18, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2a1c12';
      ctx.beginPath(); ctx.ellipse(cx, headY + 12, 10, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    } else if (who === 'ibu') {
      ctx.fillStyle = '#cfd3da';
      ctx.beginPath(); ctx.arc(cx, headY - 7, 21, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, headY - 26, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = PALETTE.coral;
      ctx.beginPath(); ctx.arc(cx + 9, headY - 29, 4, 0, Math.PI * 2); ctx.fill();
      if (glasses) {
        ctx.strokeStyle = '#f2f4f8'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(cx - 8, headY - 1, 7, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx + 8, headY - 1, 7, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx - 1, headY - 1); ctx.lineTo(cx + 1, headY - 1); ctx.stroke();
      }
    } else {
      ctx.fillStyle = '#5a4632';
      ctx.beginPath(); ctx.ellipse(cx, headY - 13, 23, 10, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillRect(cx + 10, headY - 15, 22, 5);
    }
    ctx.restore();
  }

  // ------------------------------------------------------------ scenes
  function drawPlatform(state) {
    const top = LAYOUT.sceneTop;
    const g = ctx.createLinearGradient(0, top, 0, LAYOUT.sceneBottom);
    g.addColorStop(0, PALETTE.skyDusk1); g.addColorStop(0.55, PALETTE.skyDusk2); g.addColorStop(1, PALETTE.skyDusk3);
    ctx.fillStyle = g; ctx.fillRect(0, top, FIELD.width, LAYOUT.sceneBottom - top);
    // distant rooftops + signal
    ctx.fillStyle = 'rgba(20,16,40,0.55)';
    ctx.fillRect(0, 196, 180, 60); ctx.fillRect(120, 178, 90, 78); ctx.fillRect(700, 190, 150, 66);
    ctx.fillStyle = '#ffd98a';
    const rnd = streamFor(seed, 'platform-windows');
    for (let i = 0; i < 14; i += 1) ctx.fillRect(16 + rnd() * 800, 190 + rnd() * 44, 5, 7);
    // platform floor
    const fg = ctx.createLinearGradient(0, 256, 0, LAYOUT.sceneBottom);
    fg.addColorStop(0, '#4a4058'); fg.addColorStop(1, '#2c2638');
    ctx.fillStyle = fg; ctx.fillRect(0, 256, FIELD.width, LAYOUT.sceneBottom - 256);
    ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 262); ctx.lineTo(FIELD.width, 262); ctx.stroke();
    // puddles
    ctx.fillStyle = 'rgba(150,180,230,0.35)';
    ctx.beginPath(); ctx.ellipse(330, 296, 90, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(700, 300, 70, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(1030, 297, 80, 7, 0, 0, Math.PI * 2); ctx.fill();
    // canopy
    ctx.fillStyle = '#2e2440'; ctx.fillRect(0, top, FIELD.width, 34);
    ctx.fillStyle = '#45355e'; ctx.fillRect(0, top + 30, FIELD.width, 8);
    ctx.fillStyle = 'rgba(255,210,130,0.9)';
    for (let x = 40; x < FIELD.width; x += 130) { ctx.beginPath(); ctx.arc(x, top + 44, 4, 0, Math.PI * 2); ctx.fill(); }
    // station sign
    pill(420, 58, 290, 30, '#1d2a4a', PALETTE.gold);
    text('STASIUN MALANG', 565, 79, 19, PALETTE.gold, 'center', '700');
    // clock
    ctx.fillStyle = '#f6ecd8'; ctx.beginPath(); ctx.arc(828, 94, 24, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#22304f'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = '#22304f'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(828, 94); ctx.lineTo(828, 79); ctx.moveTo(828, 94); ctx.lineTo(839, 100); ctx.stroke();
    // train (right)
    const tg = ctx.createLinearGradient(880, 120, 880, 292);
    tg.addColorStop(0, '#3d5a80'); tg.addColorStop(1, '#22304f');
    ctx.fillStyle = tg; rr(ctx, 872, 118, 408, 174, 10); ctx.fill();
    ctx.fillStyle = '#16223a'; ctx.fillRect(872, 118, 408, 16);
    ctx.fillStyle = PALETTE.gold; ctx.fillRect(872, 196, 408, 5);
    // lit windows
    for (const wx of [892, 958, 1140, 1206]) {
      const wg = ctx.createLinearGradient(wx, 146, wx, 186);
      wg.addColorStop(0, '#ffe9a8'); wg.addColorStop(1, '#f2a65a');
      ctx.fillStyle = wg; rr(ctx, wx, 146, 46, 40, 5); ctx.fill();
      ctx.fillStyle = 'rgba(34,48,79,0.8)'; ctx.fillRect(wx + 21, 146, 3, 40);
    }
    // door
    ctx.fillStyle = '#2c4470'; rr(ctx, 1006, 136, 96, 156, 6); ctx.fill();
    ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 3; ctx.stroke();
    const dg = ctx.createLinearGradient(1018, 148, 1018, 190);
    dg.addColorStop(0, '#ffe9a8'); dg.addColorStop(1, '#f2a65a');
    ctx.fillStyle = dg; rr(ctx, 1020, 148, 68, 42, 4); ctx.fill();
    ctx.fillStyle = PALETTE.gold; ctx.beginPath(); ctx.arc(1090, 222, 5, 0, Math.PI * 2); ctx.fill();
    text('SLEEPER', 1054, 214, 13, PALETTE.paper, 'center', '700');
    // wheels / underglow
    ctx.fillStyle = '#10131c';
    ctx.beginPath(); ctx.arc(930, 292, 16, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1180, 292, 16, 0, Math.PI * 2); ctx.fill();
    // lamp post
    ctx.strokeStyle = '#1d2338'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(652, 292); ctx.lineTo(652, 110); ctx.stroke();
    const lg = ctx.createRadialGradient(652, 100, 2, 652, 100, 58);
    lg.addColorStop(0, 'rgba(255,230,160,0.95)'); lg.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(652, 100, 58, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(652, 100, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1d2338'; ctx.lineWidth = 2; ctx.stroke();
    // bench
    ctx.fillStyle = '#5a3d24';
    ctx.fillRect(180, 252, 240, 10); ctx.fillRect(180, 232, 240, 8);
    ctx.fillRect(188, 262, 10, 30); ctx.fillRect(402, 262, 10, 30);
    ctx.fillStyle = '#7a5636'; ctx.fillRect(180, 262, 240, 6);
    // planter with red flowers + spectacles glint
    ctx.fillStyle = '#8a4a32'; rr(ctx, 446, 262, 96, 30, 4); ctx.fill();
    ctx.fillStyle = '#3f7a4a';
    for (let i = 0; i < 7; i += 1) { ctx.beginPath(); ctx.ellipse(458 + i * 13, 258, 9, 7, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#e5534b';
    for (let i = 0; i < 6; i += 1) { ctx.beginPath(); ctx.arc(462 + i * 15, 252, 5, 0, Math.PI * 2); ctx.fill(); }
    if (!state.flags.hasSpectacles && !state.flags.clue7) {
      ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(486, 256, 6, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(500, 256, 6, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(492, 256); ctx.lineTo(494, 256); ctx.stroke();
      ctx.fillStyle = '#fff7cc';
      ctx.beginPath(); ctx.arc(478, 246, 2.4, 0, Math.PI * 2); ctx.fill();
    }
    // luggage trolley
    ctx.strokeStyle = '#8b93a3'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(78, 292); ctx.lineTo(78, 226); ctx.lineTo(150, 226); ctx.lineTo(150, 292); ctx.stroke();
    ctx.fillStyle = '#a86a32'; rr(ctx, 84, 248, 60, 34, 4); ctx.fill();
    ctx.fillStyle = '#7a3b69'; rr(ctx, 92, 224, 44, 26, 4); ctx.fill();
    ctx.fillStyle = '#10131c';
    ctx.beginPath(); ctx.arc(86, 294, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(142, 294, 7, 0, Math.PI * 2); ctx.fill();
    // people
    seatedIbu(306, 252);
    person(570, LAYOUT.groundY, { skin: '#d99a68', hair: '#2a1c12', hat: 'cap', hatColor: '#22304f', top: '#22304f', bottom: '#1a2236', mood: 'stern', mustache: true });
    person(716, LAYOUT.groundY, { skin: '#e8b08a', hair: '#3a2415', hat: 'none', top: '#2fb3a6', bottom: '#3a3f52', mood: 'kind', accessory: 'satchel' });
    // rain
    ctx.strokeStyle = 'rgba(190,215,255,0.5)'; ctx.lineWidth = 1.6;
    const rain = streamFor(seed, 'rain');
    ctx.beginPath();
    for (let i = 0; i < 90; i += 1) {
      const x = rain() * FIELD.width;
      const y = top + rain() * (LAYOUT.sceneBottom - top);
      ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 16);
    }
    ctx.stroke();
  }

  function drawCarriage(state) {
    const top = LAYOUT.sceneTop;
    const g = ctx.createLinearGradient(0, top, 0, LAYOUT.sceneBottom);
    g.addColorStop(0, '#5a3d24'); g.addColorStop(0.7, '#6b4a2f'); g.addColorStop(1, '#4a3220');
    ctx.fillStyle = g; ctx.fillRect(0, top, FIELD.width, LAYOUT.sceneBottom - top);
    // ceiling + lamps
    ctx.fillStyle = '#3a2817'; ctx.fillRect(0, top, FIELD.width, 26);
    for (let x = 120; x < FIELD.width; x += 210) {
      const lg = ctx.createRadialGradient(x, top + 34, 2, x, top + 34, 46);
      lg.addColorStop(0, 'rgba(255,230,160,0.9)'); lg.addColorStop(1, 'rgba(255,230,160,0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(x, top + 34, 46, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(x, top + 32, 7, 0, Math.PI * 2); ctx.fill();
    }
    // carpet
    ctx.fillStyle = '#7a2f3a'; ctx.fillRect(0, 282, FIELD.width, LAYOUT.sceneBottom - 282);
    ctx.fillStyle = 'rgba(242,201,76,0.5)'; ctx.fillRect(0, 282, FIELD.width, 3);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let x = 30; x < FIELD.width; x += 90) ctx.fillRect(x, 290, 40, 4);
    // wall panels between doors
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
    for (let x = 96; x < FIELD.width; x += 104) { ctx.beginPath(); ctx.moveTo(x, top + 30); ctx.lineTo(x, 282); ctx.stroke(); }
    // corridor windows (night)
    [286, 494, 702].forEach((wx) => {
      const wg = ctx.createLinearGradient(wx, 108, wx, 200);
      wg.addColorStop(0, '#1d2a4a'); wg.addColorStop(1, '#2b2a55');
      ctx.fillStyle = wg; rr(ctx, wx, 108, 34, 92, 6); ctx.fill();
      ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = '#f6ecd8'; ctx.beginPath(); ctx.arc(wx + 22, 126, 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(190,215,255,0.6)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(wx + 8, 150); ctx.lineTo(wx + 5, 166); ctx.moveTo(wx + 24, 168); ctx.lineTo(wx + 21, 184); ctx.stroke();
    });
    // compartment doors
    const doors = [
      { n: 5, x: 118 }, { n: 6, x: 326 }, { n: 7, x: 534 }, { n: 8, x: 742 },
    ];
    for (const d of doors) {
      const is7 = d.n === 7;
      const open = is7 && state.flags.door7Open;
      ctx.fillStyle = '#7a5636'; rr(ctx, d.x, 96, 156, 196, 6); ctx.fill();
      ctx.strokeStyle = '#3a2817'; ctx.lineWidth = 3; ctx.stroke();
      if (open) {
        // interior glimpse
        ctx.fillStyle = '#1d2338'; rr(ctx, d.x + 14, 108, 128, 172, 5); ctx.fill();
        const ig = ctx.createRadialGradient(d.x + 78, 150, 4, d.x + 78, 150, 90);
        ig.addColorStop(0, 'rgba(255,220,150,0.5)'); ig.addColorStop(1, 'rgba(255,220,150,0)');
        ctx.fillStyle = ig; ctx.fillRect(d.x + 14, 108, 128, 172);
        // green coat on hook
        ctx.fillStyle = '#2e6b3e';
        ctx.beginPath();
        ctx.moveTo(d.x + 52, 128); ctx.lineTo(d.x + 104, 128); ctx.lineTo(d.x + 112, 216); ctx.lineTo(d.x + 44, 216); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#24562f';
        ctx.beginPath(); ctx.moveTo(d.x + 52, 128); ctx.lineTo(d.x + 38, 196); ctx.lineTo(d.x + 52, 198); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(d.x + 104, 128); ctx.lineTo(d.x + 118, 196); ctx.lineTo(d.x + 104, 198); ctx.closePath(); ctx.fill();
        ctx.fillStyle = PALETTE.gold;
        for (let i = 0; i < 3; i += 1) { ctx.beginPath(); ctx.arc(d.x + 78, 146 + i * 18, 3, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = '#f6ecd8'; rr(ctx, d.x + 28, 186, 20, 26, 2); ctx.fill();
        text('47', d.x + 38, 204, 12, '#7a2f3a', 'center', '700');
        // door ajar edge
        ctx.fillStyle = '#5a3d24'; ctx.fillRect(d.x + 128, 96, 16, 196);
      } else {
        const wg = ctx.createLinearGradient(d.x + 30, 112, d.x + 30, 168);
        wg.addColorStop(0, is7 ? '#ffe9a8' : '#8a6a4a'); wg.addColorStop(1, is7 ? '#f2a65a' : '#6b4a2f');
        ctx.fillStyle = wg; rr(ctx, d.x + 34, 112, 88, 56, 5); ctx.fill();
        ctx.strokeStyle = '#3a2817'; ctx.lineWidth = 2.5; ctx.stroke();
        if (is7) {
          // coat silhouette through glass
          ctx.fillStyle = 'rgba(46,107,62,0.85)';
          ctx.beginPath();
          ctx.moveTo(d.x + 60, 122); ctx.lineTo(d.x + 96, 122); ctx.lineTo(d.x + 100, 162); ctx.lineTo(d.x + 56, 162); ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.fillRect(d.x + 16, 196, 124, 4); ctx.fillRect(d.x + 16, 236, 124, 4);
      }
      // number plate + handle (plate drops low on the open door so it never covers the coat)
      const plateY = open ? 248 : 176;
      pill(d.x + 52, plateY, 52, 24, '#1d2a4a', PALETTE.gold);
      text(String(d.n), d.x + 78, plateY + 18, 16, PALETTE.gold, 'center', '700');
      ctx.fillStyle = PALETTE.gold; ctx.beginPath(); ctx.arc(d.x + 138, 218, 5, 0, Math.PI * 2); ctx.fill();
    }
    // baggage door
    ctx.fillStyle = '#4a3220'; rr(ctx, 1136, 110, 116, 186, 6); ctx.fill();
    ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#2c1e10'; rr(ctx, 1152, 126, 84, 60, 4); ctx.fill();
    text('BAGGAGE', 1194, 206, 14, PALETTE.paper, 'center', '700');
    text('CAR', 1194, 224, 14, PALETTE.paper, 'center', '700');
    ctx.fillStyle = PALETTE.gold; ctx.beginPath(); ctx.arc(1236, 244, 5, 0, Math.PI * 2); ctx.fill();
    // toolbox
    ctx.fillStyle = state.flags.toolboxOpen ? '#8a4a32' : '#a03d2d';
    rr(ctx, 932, 258, 80, 34, 4); ctx.fill();
    ctx.strokeStyle = '#3a1c10'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#5a3d24'; ctx.fillRect(958, 248, 28, 10);
    if (state.flags.toolboxOpen) {
      ctx.fillStyle = '#c9a24b'; ctx.fillRect(940, 252, 64, 6);
      text('KEY!', 972, 246, 12, PALETTE.gold, 'center', '700');
    } else {
      ctx.fillStyle = '#d9d9d9'; ctx.beginPath(); ctx.arc(972, 272, 6, 0, Math.PI * 2); ctx.fill();
    }
    // people
    person(440, LAYOUT.groundY, { skin: '#e8b08a', hair: '#3a2415', hat: 'none', top: '#2fb3a6', bottom: '#3a3f52', mood: 'kind', accessory: 'satchel' });
    person(1038, LAYOUT.groundY, { skin: '#c98a5a', hair: '#2a1c12', hat: 'flat', hatColor: '#5a4632', top: '#8a6a3f', bottom: '#4a3a28', mood: 'smile' });
    // corridor sign (top-right, clear of the door labels)
    pill(900, 54, 220, 18, '#1d2a4a', PALETTE.gold);
    text('SLEEPER CARRIAGE', 1010, 67, 13, PALETTE.gold, 'center', '700');
  }

  function drawBaggage(state) {
    const top = LAYOUT.sceneTop;
    const g = ctx.createLinearGradient(0, top, 0, LAYOUT.sceneBottom);
    g.addColorStop(0, '#3a2f4a'); g.addColorStop(1, '#241c30');
    ctx.fillStyle = g; ctx.fillRect(0, top, FIELD.width, LAYOUT.sceneBottom - top);
    // dawn slats window
    const dg = ctx.createLinearGradient(0, top, 0, 150);
    dg.addColorStop(0, PALETTE.dawn1); dg.addColorStop(1, PALETTE.dawn2);
    ctx.fillStyle = dg; rr(ctx, 430, 64, 420, 76, 6); ctx.fill();
    ctx.fillStyle = 'rgba(36,28,48,0.85)';
    for (let i = 0; i < 5; i += 1) ctx.fillRect(430, 72 + i * 14, 420, 5);
    // sun disc + rays
    ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(640, 104, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,150,0.16)';
    ctx.beginPath(); ctx.moveTo(470, 140); ctx.lineTo(640, 292); ctx.lineTo(560, 292); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(810, 140); ctx.lineTo(760, 292); ctx.lineTo(880, 292); ctx.closePath(); ctx.fill();
    // floor
    ctx.fillStyle = '#2c2233'; ctx.fillRect(0, 282, FIELD.width, LAYOUT.sceneBottom - 282);
    ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 284); ctx.lineTo(FIELD.width, 284); ctx.stroke();
    // left crate stack
    const crate = (x, y, w, h, label) => {
      ctx.fillStyle = '#8a6a3f'; rr(ctx, x, y, w, h, 4); ctx.fill();
      ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y + h); ctx.moveTo(x + w, y); ctx.lineTo(x, y + h); ctx.strokeStyle = 'rgba(74,50,32,0.5)'; ctx.stroke();
      if (label) { pill(x + w / 2 - 44, y + h / 2 - 11, 88, 22, '#f6ecd8'); text(label, x + w / 2, y + h / 2 + 5, 12, '#4a3220', 'center', '700'); }
    };
    crate(70, 196, 150, 96, 'TEA');
    crate(226, 216, 130, 76, 'BATIK');
    crate(96, 140, 120, 56, '');
    crate(240, 160, 110, 56, 'SOLO');
    // rooster basket
    ctx.fillStyle = '#a86a32'; rr(ctx, 360, 250, 54, 42, 6); ctx.fill();
    ctx.fillStyle = '#f2f4f8'; ctx.beginPath(); ctx.arc(387, 246, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e5534b'; ctx.beginPath(); ctx.arc(392, 234, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2c94c'; ctx.beginPath(); ctx.moveTo(398, 246); ctx.lineTo(408, 249); ctx.lineTo(398, 252); ctx.closePath(); ctx.fill();
    // barrels
    [950, 1020].forEach((bx) => {
      ctx.fillStyle = '#6b4a2f'; rr(ctx, bx, 206, 62, 86, 8); ctx.fill();
      ctx.strokeStyle = '#3a2817'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = '#3a2817'; ctx.fillRect(bx, 226, 62, 6); ctx.fillRect(bx, 262, 62, 6);
    });
    // oil can on barrel
    if (!state.inventory.includes('oilCan') && !state.flags.lanternLit) {
      ctx.fillStyle = '#c0392b'; rr(ctx, 968, 176, 40, 40, 4); ctx.fill();
      ctx.fillStyle = '#922b21'; ctx.fillRect(980, 166, 16, 10);
      ctx.fillStyle = '#f6ecd8'; ctx.fillRect(974, 190, 28, 14);
      text('OIL', 988, 201, 10, '#c0392b', 'center', '700');
    }
    // lantern on crate
    if (!state.inventory.includes('lantern') && !state.flags.lanternLit) {
      ctx.fillStyle = '#3a2817'; ctx.fillRect(492, 262, 80, 30);
      drawLantern(532, 236, false);
    }
    // dark / revealed crate stack (right-center)
    if (!state.flags.crateRevealed) {
      ctx.fillStyle = '#191423'; rr(ctx, 606, 150, 300, 142, 6); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      text('?  ?  ?', 756, 216, 30, 'rgba(255,255,255,0.3)', 'center', '700');
      text('too dark to read', 756, 244, 15, 'rgba(255,255,255,0.4)', 'center', '600');
    } else {
      crate(606, 196, 300, 96, '');
      crate(640, 150, 180, 46, '');
      // Anggrek stencil (low on the crate, clear of the brooch)
      pill(676, 240, 160, 30, '#f6ecd8');
      text('ANGGREK · 47', 756, 260, 16, '#7a2f3a', 'center', '700');
      if (state.flags.crateOpen) {
        // open lid + straw + brooch
        ctx.fillStyle = '#6b4a2f';
        ctx.beginPath(); ctx.moveTo(606, 196); ctx.lineTo(906, 196); ctx.lineTo(930, 162); ctx.lineTo(630, 162); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#e8d28a';
        ctx.beginPath(); ctx.ellipse(756, 200, 120, 16, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#c9a24b'; ctx.lineWidth = 2;
        for (let i = 0; i < 8; i += 1) { ctx.beginPath(); ctx.moveTo(670 + i * 22, 200); ctx.lineTo(680 + i * 22, 192); ctx.stroke(); }
        if (!state.flags.hasBrooch) drawBrooch(756, 214, 1.4);
      }
    }
    // lit lantern glow (held by courier)
    if (state.flags.lanternLit) {
      const lg = ctx.createRadialGradient(492, 226, 4, 492, 226, 150);
      lg.addColorStop(0, 'rgba(255,230,160,0.55)'); lg.addColorStop(1, 'rgba(255,230,160,0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(492, 226, 150, 0, Math.PI * 2); ctx.fill();
    }
    // return door (right)
    ctx.fillStyle = '#4a3220'; rr(ctx, 1140, 110, 120, 182, 6); ctx.fill();
    ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 3; ctx.stroke();
    const rdg = ctx.createLinearGradient(1154, 124, 1154, 190);
    rdg.addColorStop(0, '#ffe9a8'); rdg.addColorStop(1, '#f2a65a');
    ctx.fillStyle = rdg; rr(ctx, 1156, 126, 88, 62, 4); ctx.fill();
    text('TO SLEEPERS', 1200, 208, 12, PALETTE.paper, 'center', '700');
    // people
    person(462, LAYOUT.groundY, { skin: '#e8b08a', hair: '#3a2415', hat: 'none', top: '#2fb3a6', bottom: '#3a3f52', mood: state.flags.hasBrooch ? 'smile' : 'kind', accessory: 'satchel' });
    if (state.flags.lanternLit) drawLantern(492, 224, true);
    person(1110, LAYOUT.groundY, { skin: '#c98a5a', hair: '#2a1c12', hat: 'flat', hatColor: '#5a4632', top: '#8a6a3f', bottom: '#4a3a28', mood: 'smile' });
    pill(470, 58, 340, 26, '#1d2a4a', PALETTE.gold);
    text('BAGGAGE CAR · DAWN', 640, 76, 16, PALETTE.gold, 'center', '700');
  }

  function drawLantern(cx, cy, lit) {
    ctx.strokeStyle = '#2c1e10'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx, cy - 26, 10, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#3a2817'; ctx.fillRect(cx - 14, cy - 18, 28, 6);
    ctx.fillRect(cx - 14, cy + 16, 28, 6);
    const g = ctx.createLinearGradient(cx, cy - 12, cx, cy + 16);
    if (lit) { g.addColorStop(0, '#fff3c4'); g.addColorStop(1, '#f2a65a'); }
    else { g.addColorStop(0, '#5a6478'); g.addColorStop(1, '#3a4258'); }
    ctx.fillStyle = g; rr(ctx, cx - 12, cy - 12, 24, 28, 4); ctx.fill();
    ctx.strokeStyle = '#2c1e10'; ctx.stroke();
    if (lit) {
      ctx.fillStyle = '#fff7cc';
      ctx.beginPath(); ctx.ellipse(cx, cy + 4, 5, 9, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawBrooch(cx, cy, s) {
    ctx.save();
    ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath(); ctx.ellipse(0, 0, 16, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PALETTE.goldDark; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.arc(-2, -2, 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff7cc';
    ctx.beginPath(); ctx.arc(-20, -12, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(20, -8, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // ------------------------------------------------------------ HUD / panels
  function drawHud(state, screen) {
    ctx.fillStyle = PALETTE.panel; ctx.fillRect(0, 0, FIELD.width, LAYOUT.hudH);
    ctx.fillStyle = PALETTE.panelEdge; ctx.fillRect(0, LAYOUT.hudH - 2, FIELD.width, 2);
    // objective (top-left)
    pill(10, 8, 620, 36, '#12172a', PALETTE.brass);
    text('OBJECTIVE', 22, 31, 12, PALETTE.gold, 'left', '700');
    ctx.font = `600 16px ${FONT}`;
    let obj = state.objective;
    while (ctx.measureText(obj).width > 500 && obj.length > 4) obj = `${obj.slice(0, -2)}…`;
    text(obj, 108, 31, 16, PALETTE.text, 'left', '600');
    // stats (top-right)
    const sceneNo = state.scene === SCENE_PLATFORM ? 1 : state.scene === SCENE_CARRIAGE ? 2 : 3;
    const stats = screen === SCREEN_ENDING ? 'Case closed' : `Scene ${sceneNo}/3 · Puzzles ${state.puzzles}/6 · ${fmtTime(state.elapsed)}`;
    text(stats, 868, 31, 16, PALETTE.text, 'right', '700');
    // hint + sound buttons
    ui.hintBtn = { x: 884, y: 9, w: 118, h: 34 };
    pill(ui.hintBtn.x, ui.hintBtn.y, ui.hintBtn.w, ui.hintBtn.h, '#2c4470', PALETTE.brass);
    text('Hint (H)', ui.hintBtn.x + ui.hintBtn.w / 2, 31, 15, PALETTE.paper, 'center', '700');
    ui.soundBtn = { x: 1012, y: 9, w: 118, h: 34 };
    pill(ui.soundBtn.x, ui.soundBtn.y, ui.soundBtn.w, ui.soundBtn.h, '#2c4470', PALETTE.brass);
    text(state.sound ? 'Sound: ON' : 'Sound: OFF', ui.soundBtn.x + ui.soundBtn.w / 2, 31, 15, PALETTE.paper, 'center', '700');
    // title chip far right
    text(TITLE_SHORT[0], 1266, 24, 12, PALETTE.muted, 'right', '700');
    text(TITLE_SHORT[1], 1266, 40, 12, PALETTE.muted, 'right', '700');
  }

  function drawHotspots(state, game) {
    if (state.scene === SCENE_ENDING) return;
    for (const hs of game.hotspots()) {
      const hovered = state.hover === hs.id && !state.dialogue;
      // soft highlight box
      ctx.strokeStyle = hovered ? PALETTE.gold : 'rgba(255,255,255,0.28)';
      ctx.lineWidth = hovered ? 3 : 1.6;
      rr(ctx, hs.x, hs.y, hs.w, hs.h, 8); ctx.stroke();
      // label tag above the hotspot (kept inside the scene)
      ctx.font = `700 13px ${FONT}`;
      const tw = ctx.measureText(hs.label).width + 18;
      const lx = Math.min(Math.max(hs.x + hs.w / 2 - tw / 2, 4), FIELD.width - tw - 4);
      const ly = Math.max(LAYOUT.sceneTop + 4, hs.y - 26);
      pill(lx, ly, tw, 22, hovered ? '#7a5a12' : 'rgba(16,19,28,0.88)', hovered ? PALETTE.gold : 'rgba(255,255,255,0.35)');
      text(hs.label, lx + tw / 2, ly + 15.5, 13, '#ffffff', 'center', '700');
    }
  }

  function drawPanel(state, game) {
    ctx.fillStyle = PALETTE.panel; ctx.fillRect(0, LAYOUT.panelTop, FIELD.width, LAYOUT.panelBottom - LAYOUT.panelTop);
    ctx.fillStyle = PALETTE.panelEdge; ctx.fillRect(0, LAYOUT.panelTop, FIELD.width, 2);
    ui.choices = [];
    const view = game.dialogueView();
    if (view) {
      portrait(16, LAYOUT.panelTop + 10, 76, 76, view.portrait, view.portrait === 'ibu' && state.flags.clue7);
      text(view.speaker, 104, LAYOUT.panelTop + 26, 17, PALETTE.gold, 'left', '700');
      ctx.font = `400 15.5px ${FONT}`;
      const lines = wrap(ctx, view.text, 1150).slice(0, 2);
      lines.forEach((ln, i) => text(ln, 104, LAYOUT.panelTop + 48 + i * 20, 15.5, PALETTE.text, 'left'));
      // choices as numbered buttons along the bottom of the panel
      const n = view.choices.length;
      const bw = Math.min(400, (FIELD.width - 120) / n - 10);
      view.choices.forEach((choice, i) => {
        const bx = 104 + i * (bw + 10);
        const by = LAYOUT.panelBottom - 34;
        ui.choices.push({ x: bx, y: by, w: bw, h: 26, index: i });
        pill(bx, by, bw, 26, '#2c4470', PALETTE.brass);
        ctx.font = `600 13px ${FONT}`;
        let label = `${i + 1}. ${choice}`;
        while (ctx.measureText(label).width > bw - 14 && label.length > 6) label = `${label.slice(0, -2)}…`;
        text(label, bx + bw / 2, by + 17.5, 13, PALETTE.paper, 'center', '600');
      });
      return;
    }
    // narration
    pill(16, LAYOUT.panelTop + 10, 92, 24, '#12172a', PALETTE.brass);
    text('STORY', 62, LAYOUT.panelTop + 26.5, 13, PALETTE.gold, 'center', '700');
    ctx.font = `400 16.5px ${FONT}`;
    const lines = wrap(ctx, state.narration, 1140).slice(0, 3);
    lines.forEach((ln, i) => text(ln, 122, LAYOUT.panelTop + 34 + i * 22, 16.5, PALETTE.text, 'left'));
  }

  function drawItemIcon(id, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    switch (id) {
      case 'parcelTag':
        ctx.fillStyle = '#f6ecd8'; rr(ctx, -12, -8, 24, 16, 3); ctx.fill();
        ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(-7, 0, 3, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-2, -3); ctx.lineTo(9, -3); ctx.moveTo(-2, 2); ctx.lineTo(9, 2); ctx.stroke();
        break;
      case 'spectacles':
        ctx.strokeStyle = '#f2f4f8'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(-7, 0, 6, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(7, 0, 6, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-1, 0); ctx.lineTo(1, 0); ctx.stroke();
        break;
      case 'hairpin':
        ctx.strokeStyle = '#d9dee8'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-4, 10); ctx.lineTo(-4, -6); ctx.arc(0, -6, 4, Math.PI, 0); ctx.lineTo(4, 10); ctx.stroke();
        break;
      case 'brassKey':
        ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(-6, -4, 6, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(10, 10); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(6, 6); ctx.lineTo(11, 4); ctx.moveTo(9, 9); ctx.lineTo(14, 7); ctx.stroke();
        break;
      case 'baggageTag':
        ctx.fillStyle = '#f6ecd8'; rr(ctx, -13, -9, 26, 18, 3); ctx.fill();
        text('47', 0, 5, 12, '#7a2f3a', 'center', '700');
        break;
      case 'rag':
        ctx.fillStyle = '#f2f4f8';
        ctx.beginPath();
        ctx.moveTo(-12, -6); ctx.lineTo(8, -10); ctx.lineTo(13, 4); ctx.lineTo(2, 10); ctx.lineTo(-10, 6); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#aeb6c9'; ctx.lineWidth = 1.6; ctx.stroke();
        break;
      case 'oilCan':
        ctx.fillStyle = '#c0392b'; rr(ctx, -9, -6, 18, 16, 3); ctx.fill();
        ctx.fillStyle = '#922b21'; ctx.fillRect(-4, -11, 8, 5);
        ctx.fillStyle = '#f6ecd8'; ctx.fillRect(-6, -1, 12, 7);
        break;
      case 'lantern': drawLantern(0, 2, false); break;
      case 'litLantern': drawLantern(0, 2, true); break;
      case 'brooch': drawBrooch(0, 0, 0.9); break;
      default: break;
    }
    ctx.restore();
  }

  function drawInventory(state) {
    ctx.fillStyle = '#141927'; ctx.fillRect(0, LAYOUT.invTop, FIELD.width, FIELD.height - LAYOUT.invTop);
    ctx.fillStyle = PALETTE.panelEdge; ctx.fillRect(0, LAYOUT.invTop, FIELD.width, 2);
    text('Click an object, then click where to use it · Right-click an object to examine it', 16, LAYOUT.invTop + 18, 13.5, PALETTE.muted, 'left', '600');
    text('SATCHEL', FIELD.width - 16, LAYOUT.invTop + 18, 12, PALETTE.gold, 'right', '700');
    ui.slots = [];
    const slotW = SLOT.w; const slotH = SLOT.h; const y = LAYOUT.invTop + 26;
    for (let i = 0; i < SLOT.count; i += 1) {
      const x = 16 + i * (slotW + SLOT.gap);
      const id = state.inventory[i];
      const selected = id && state.selected === id;
      pill(x, y, slotW, slotH, selected ? '#7a5a12' : '#1d2338', selected ? PALETTE.gold : PALETTE.panelEdge);
      if (id) {
        drawItemIcon(id, x + 24, y + slotH / 2);
        ctx.font = `700 11.5px ${FONT}`;
        const name = ITEMS[id].name;
        const lines = wrap(ctx, name, 52);
        lines.slice(0, 2).forEach((ln, li) => text(ln, x + 44, y + 19 + li * 13, 11.5, '#ffffff', 'left', '700'));
        ui.slots.push({ x, y, w: slotW, h: slotH, id });
      }
    }
    // selected item callout on the right
    if (state.selected) {
      pill(880, y, 384, slotH, '#12172a', PALETTE.gold);
      text(`Using: ${ITEMS[state.selected].name}`, 896, y + 20, 14, PALETTE.gold, 'left', '700');
      text('Now click a hotspot — or another item to combine.', 896, y + 37, 12, PALETTE.muted, 'left');
    } else {
      text('Tip: glowing labels mark everything you can touch.', 880, y + 27, 13, PALETTE.muted, 'left');
    }
  }

  function drawEnding(state, game) {
    const g = ctx.createLinearGradient(0, LAYOUT.sceneTop, 0, FIELD.height);
    g.addColorStop(0, PALETTE.dawn3); g.addColorStop(0.45, PALETTE.dawn2); g.addColorStop(1, PALETTE.dawn1);
    ctx.fillStyle = g; ctx.fillRect(0, LAYOUT.sceneTop, FIELD.width, FIELD.height - LAYOUT.sceneTop);
    // sun + train silhouette (sun sits below the subtitle, behind the train roof)
    ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(640, 172, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(29,35,56,0.92)';
    ctx.fillRect(120, 196, 1040, 54);
    ctx.fillRect(120, 184, 1040, 14);
    ctx.fillStyle = '#ffe9a8';
    for (let x = 150; x < 1120; x += 62) ctx.fillRect(x, 210, 34, 24);
    ctx.fillStyle = '#10131c';
    ctx.beginPath(); ctx.arc(220, 256, 15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1060, 256, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(0, 268, FIELD.width, 8);
    // title
    text(TITLE, 640, 100, 36, '#ffffff', 'center', '700', FONT_SERIF);
    text('CASE CLOSED — THE BROOCH IS HOME', 640, 124, 15, '#ffe9a8', 'center', '700');
    // score panel
    const s = game.score();
    const px = 340; const py = 282; const pw = 600; const ph = 150;
    pill(px, py, pw, ph, 'rgba(16,19,28,0.94)', PALETTE.gold);
    ctx.font = `400 15px ${FONT}`;
    const outcome = wrap(ctx, game.endingText(), 440).slice(0, 3);
    outcome.forEach((ln, i) => text(ln, 640, py + 26 + i * 19, 14.5, PALETTE.paper, 'center'));
    const rows = [
      ['Puzzles solved', `${state.puzzles}/6`, `+${s.puzzlesPts}`],
      ['Time', fmtTime(state.elapsed), `bonus +${s.timeBonus}`],
      ['Hints used', String(state.hints), s.hintPenalty ? `−${s.hintPenalty}` : '0'],
      ['TOTAL', '', String(s.total)],
    ];
    rows.forEach((r, i) => {
      const ry = py + 86 + i * 17;
      const bold = i === rows.length - 1;
      text(r[0], px + 30, ry, bold ? 16 : 14.5, bold ? PALETTE.gold : PALETTE.text, 'left', bold ? '700' : '600');
      text(r[1], px + 300, ry, 14.5, PALETTE.muted, 'center');
      text(r[2], px + pw - 120, ry, bold ? 16 : 14.5, bold ? PALETTE.gold : PALETTE.text, 'right', bold ? '700' : '600');
    });
    // grade badge
    const grade = gradeFor(s.total);
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath(); ctx.arc(px + pw - 52, py + 52, 30, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a5a12'; ctx.lineWidth = 3; ctx.stroke();
    text(grade, px + pw - 52, py + 63, 30, '#3a2c05', 'center', '700', FONT_SERIF);
    text('GRADE', px + pw - 52, py + 98, 11, PALETTE.muted, 'center', '700');
    // brooch medallion straddling the score panel's top border
    drawBrooch(640, 282, 1.3);
    // dawn hills along the bottom corners so the frame never feels empty
    ctx.fillStyle = 'rgba(91,74,122,0.55)';
    ctx.beginPath(); ctx.ellipse(60, 486, 190, 42, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(1230, 488, 210, 46, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(29,35,56,0.8)';
    for (const tx of [70, 110, 1160, 1205]) {
      ctx.fillRect(tx, 448, 5, 18);
      ctx.beginPath(); ctx.arc(tx + 2, 444, 12, 0, Math.PI * 2); ctx.fill();
    }
    // play again
    ui.playAgain = { x: 540, y: 442, w: 200, h: 30 };
    pill(ui.playAgain.x, ui.playAgain.y, ui.playAgain.w, ui.playAgain.h, '#2c4470', PALETTE.gold);
    text('Play Again', 640, 462, 16, PALETTE.paper, 'center', '700');
  }

  function draw(state, screen, game) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0b0e16';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    ui.playAgain = null;
    if (screen === SCREEN_ENDING || state.scene === SCENE_ENDING) {
      drawEnding(state, game);
      drawHud(state, SCREEN_ENDING);
      return;
    }
    if (state.scene === SCENE_PLATFORM) drawPlatform(state);
    else if (state.scene === SCENE_CARRIAGE) drawCarriage(state);
    else drawBaggage(state);
    drawHud(state, SCREEN_PLAY);
    drawHotspots(state, game);
    drawPanel(state, game);
    drawInventory(state);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toLogical };
}

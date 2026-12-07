// The Night Train to Malang — canvas painter (v3 polish build).
// All art is painted in code. v3 changes vs v2: bigger figures (B1),
// a protagonist marker for Laras (B2), stronger first-frame drama on the
// platform (B3), carriage contrast (B4), baggage sparkle/cone (B5),
// satchel icons for the new flavour items (B6), hotspot guidance (B7),
// a louder ending badge (B8) and a higher-contrast HUD (B9).
import { FIELD, FONT, FONT_SERIF, ITEMS, LAYOUT, PAL, SCENE_NUMBER, SLOT, TITLE_SHORT, gradeFor } from './config.js';
import { streamFor } from './random.js';

const GROUND = LAYOUT.groundY;
const LARAS_X = { platform: 716, carriage: 438, baggage: 472 };

export function createRenderer(canvas, seed) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0, cssW: FIELD.w, cssH: FIELD.h };
  const ui = { hotspots: [], choices: [], slots: [], hintBtn: null, soundBtn: null, playAgain: null };

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    view.cssW = w;
    view.cssH = h;
    view.scale = Math.min(canvas.width / FIELD.w, canvas.height / FIELD.h);
    view.x = (canvas.width - FIELD.w * view.scale) / 2;
    view.y = (canvas.height - FIELD.h * view.scale) / 2;
  }

  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const px = (clientX - rect.left) * (canvas.width / rect.width);
    const py = (clientY - rect.top) * (canvas.height / rect.height);
    return { x: (px - view.x) / view.scale, y: (py - view.y) / view.scale };
  }

  // ---------- small helpers ----------
  function rr(x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.arcTo(x + w, y, x + w, y + rad, rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
    ctx.lineTo(x + rad, y + h);
    ctx.arcTo(x, y + h, x, y + h - rad, rad);
    ctx.lineTo(x, y + rad);
    ctx.arcTo(x, y, x + rad, y, rad);
    ctx.closePath();
  }
  function fillRR(x, y, w, h, r, color) { rr(x, y, w, h, r); ctx.fillStyle = color; ctx.fill(); }
  function strokeRR(x, y, w, h, r, color, lw) { rr(x, y, w, h, r); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.stroke(); }
  function circle(x, y, r, color) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); }
  function ellipse(x, y, rx, ry, color) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); }
  function line(x1, y1, x2, y2, color, lw) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke();
  }
  function text(str, x, y, size, color, align = 'left', bold = false, serif = false) {
    ctx.font = `${bold ? '700 ' : ''}${size}px ${serif ? FONT_SERIF : FONT}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(str, x, y);
  }
  function textWidth(str, size, bold = false) {
    ctx.font = `${bold ? '700 ' : ''}${size}px ${FONT}`;
    return ctx.measureText(str).width;
  }
  function wrap(str, maxW, size, bold = false) {
    ctx.font = `${bold ? '700 ' : ''}${size}px ${FONT}`;
    const words = str.split(/\s+/);
    const lines = [];
    let cur = '';
    for (const word of words) {
      const next = cur ? `${cur} ${word}` : word;
      if (ctx.measureText(next).width > maxW && cur) { lines.push(cur); cur = word; }
      else cur = next;
    }
    if (cur) lines.push(cur);
    return lines;
  }
  function grad(x, y, w, h, stops, vertical = true) {
    const g = vertical ? ctx.createLinearGradient(x, y, x, y + h) : ctx.createLinearGradient(x, y, x + w, y);
    for (const [off, col] of stops) g.addColorStop(off, col);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  }
  function glowCircle(x, y, r, inner, outer) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, inner);
    g.addColorStop(1, outer);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // Static 4-point starburst: two crossed tapered rays + bright core (B3/B5/B8).
  function sparkle(x, y, r, color = '#fff3b0') {
    glowCircle(x, y, r * 1.5, 'rgba(255,230,150,0.35)', 'rgba(255,230,150,0)');
    ctx.fillStyle = color;
    const w = r * 0.2;
    ctx.beginPath();
    ctx.moveTo(x, y - r); ctx.lineTo(x + w, y); ctx.lineTo(x, y + r); ctx.lineTo(x - w, y); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - r, y); ctx.lineTo(x, y - w); ctx.lineTo(x + r, y); ctx.lineTo(x, y + w); ctx.closePath(); ctx.fill();
    circle(x, y, Math.max(2, r * 0.16), '#ffffff');
  }
  function mmss(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  // ---------- people ----------
  function face(cx, cy, r, mood, skin) {
    const eyeY = cy - r * 0.08;
    const eyeDX = r * 0.36;
    // brows
    const browLift = mood === 'worried' ? -r * 0.16 : mood === 'stern' ? r * 0.1 : 0;
    line(cx - eyeDX - r * 0.18, eyeY - r * 0.34 + browLift, cx - eyeDX + r * 0.18, eyeY - r * 0.3 + (mood === 'worried' ? -r * 0.1 : 0), '#2a1c10', Math.max(1.6, r * 0.09));
    line(cx + eyeDX - r * 0.18, eyeY - r * 0.3 + (mood === 'worried' ? -r * 0.1 : 0), cx + eyeDX + r * 0.18, eyeY - r * 0.34 + browLift, '#2a1c10', Math.max(1.6, r * 0.09));
    circle(cx - eyeDX, eyeY, Math.max(1.8, r * 0.1), '#241708');
    circle(cx + eyeDX, eyeY, Math.max(1.8, r * 0.1), '#241708');
    // nose
    line(cx, eyeY + r * 0.08, cx - r * 0.06, eyeY + r * 0.34, 'rgba(120,70,40,0.55)', Math.max(1.2, r * 0.06));
    // mouth
    const my = cy + r * 0.52;
    ctx.strokeStyle = '#7a3b2a';
    ctx.lineWidth = Math.max(1.6, r * 0.09);
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (mood === 'smile' || mood === 'kind') ctx.arc(cx, my - r * 0.12, r * 0.3, Math.PI * 0.15, Math.PI * 0.85);
    else if (mood === 'worried') ctx.arc(cx, my + r * 0.22, r * 0.24, Math.PI * 1.15, Math.PI * 1.85);
    else { ctx.moveTo(cx - r * 0.24, my); ctx.lineTo(cx + r * 0.24, my); }
    ctx.stroke();
    // blush
    ctx.globalAlpha = 0.28;
    ellipse(cx - r * 0.58, cy + r * 0.3, r * 0.2, r * 0.13, '#ff9a7a');
    ellipse(cx + r * 0.58, cy + r * 0.3, r * 0.2, r * 0.13, '#ff9a7a');
    ctx.globalAlpha = 1;
    void skin;
  }

  function person(x, feetY, h, o) {
    const headR = h * 0.115;
    const headCY = feetY - h + headR;
    const shoulderY = headCY + headR * 0.95;
    const hipY = feetY - h * 0.4;
    const torsoW = h * 0.3;
    // shadow
    ellipse(x, feetY + 3, torsoW * 0.62, 6, 'rgba(0,0,0,0.3)');
    // legs + shoes
    const legW = h * 0.075;
    fillRR(x - legW - 3, hipY, legW, feetY - hipY - 4, 5, o.bottom);
    fillRR(x + 3, hipY, legW, feetY - hipY - 4, 5, o.bottom);
    ellipse(x - legW / 2 - 3, feetY - 2, legW * 0.72, 4.5, '#1c1410');
    ellipse(x + legW / 2 + 3, feetY - 2, legW * 0.72, 4.5, '#1c1410');
    // arms
    const handY = hipY + h * 0.06;
    line(x - torsoW / 2 + 2, shoulderY + 6, x - torsoW / 2 - h * 0.05, handY, o.top, h * 0.07);
    line(x + torsoW / 2 - 2, shoulderY + 6, x + torsoW / 2 + h * 0.05, handY, o.top, h * 0.07);
    circle(x - torsoW / 2 - h * 0.05, handY + 2, h * 0.032, o.skin);
    circle(x + torsoW / 2 + h * 0.05, handY + 2, h * 0.032, o.skin);
    // torso
    fillRR(x - torsoW / 2, shoulderY, torsoW, hipY - shoulderY + 8, 9, o.top);
    // collar triangle
    ctx.beginPath();
    ctx.moveTo(x - 9, shoulderY + 2); ctx.lineTo(x + 9, shoulderY + 2); ctx.lineTo(x, shoulderY + 16); ctx.closePath();
    ctx.fillStyle = '#f6ecd8'; ctx.fill();
    // gold buttons
    for (let i = 0; i < 3; i++) circle(x, shoulderY + 24 + i * 13, 2.6, PAL.gold);
    if (o.shawl) {
      ctx.beginPath();
      ctx.moveTo(x - torsoW / 2 - 2, shoulderY + 4);
      ctx.lineTo(x + torsoW / 2 + 2, shoulderY + 4);
      ctx.lineTo(x + torsoW / 2 - 6, shoulderY + 26);
      ctx.lineTo(x - torsoW / 2 + 6, shoulderY + 26);
      ctx.closePath();
      ctx.fillStyle = PAL.gold; ctx.globalAlpha = 0.9; ctx.fill(); ctx.globalAlpha = 1;
    }
    if (o.satchel) {
      line(x - torsoW / 2 + 4, shoulderY + 4, x + torsoW / 2 - 2, hipY - 2, '#6b4a2f', 5);
      fillRR(x + torsoW / 2 - 16, hipY - 12, 30, 24, 5, '#7a5230');
      fillRR(x + torsoW / 2 - 16, hipY - 12, 30, 9, 4, '#5d3e22');
      circle(x + torsoW / 2 - 1, hipY - 2, 3, PAL.gold);
    }
    // ears + head
    circle(x - headR, headCY + 2, headR * 0.22, o.skin);
    circle(x + headR, headCY + 2, headR * 0.22, o.skin);
    circle(x, headCY, headR, o.skin);
    if (o.hat === 'cap') {
      ctx.beginPath(); ctx.arc(x, headCY - headR * 0.18, headR * 1.02, Math.PI, 0); ctx.closePath();
      ctx.fillStyle = '#22304f'; ctx.fill();
      fillRR(x - headR * 1.15, headCY - headR * 0.24, headR * 2.3, headR * 0.22, 3, '#182440');
      circle(x, headCY - headR * 0.62, headR * 0.2, PAL.gold);
    } else if (o.hat === 'flat') {
      ctx.beginPath(); ctx.arc(x, headCY - headR * 0.3, headR * 0.98, Math.PI, 0); ctx.closePath();
      ctx.fillStyle = '#5a4632'; ctx.fill();
      fillRR(x - headR * 0.4, headCY - headR * 0.38, headR * 1.5, headR * 0.2, 3, '#46351f');
    } else {
      ctx.beginPath(); ctx.arc(x, headCY - headR * 0.12, headR * 1.02, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath();
      ctx.fillStyle = o.hair; ctx.fill();
      fillRR(x + headR * 0.72, headCY - headR * 0.5, headR * 0.34, headR * 1.1, 5, o.hair);
    }
    face(x, headCY, headR, o.mood, o.skin);
    if (o.mustache) {
      ctx.strokeStyle = '#2a1c10';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(x - headR * 0.2, headCY + headR * 0.42, headR * 0.24, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + headR * 0.2, headCY + headR * 0.42, headR * 0.24, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
    }
  }

  function seatedIbu(x, seatY) {
    const headR = 19;
    const headCY = seatY - 84;
    // skirt trapezoid to the ground
    ctx.beginPath();
    ctx.moveTo(x - 26, seatY - 26);
    ctx.lineTo(x + 26, seatY - 26);
    ctx.lineTo(x + 44, GROUND);
    ctx.lineTo(x - 44, GROUND);
    ctx.closePath();
    ctx.fillStyle = '#7a3b69'; ctx.fill();
    line(x - 42, GROUND - 8, x + 42, GROUND - 8, PAL.gold, 2.5);
    // kebaya torso
    fillRR(x - 26, headCY + headR * 0.8, 52, seatY - 22 - (headCY + headR * 0.8), 9, '#c65b7c');
    // gold shawl
    ctx.beginPath();
    ctx.moveTo(x - 28, headCY + headR * 0.85);
    ctx.lineTo(x + 28, headCY + headR * 0.85);
    ctx.lineTo(x + 20, headCY + headR * 0.85 + 22);
    ctx.lineTo(x - 20, headCY + headR * 0.85 + 22);
    ctx.closePath();
    ctx.fillStyle = PAL.gold; ctx.globalAlpha = 0.92; ctx.fill(); ctx.globalAlpha = 1;
    // folded arms
    line(x - 22, seatY - 44, x + 16, seatY - 30, '#c65b7c', 9);
    line(x + 22, seatY - 44, x - 16, seatY - 30, '#b34e6d', 9);
    circle(x, seatY - 31, 5, '#d99a68');
    // head, grey bun, coral flower
    circle(x - headR, headCY + 2, 4.5, '#d99a68');
    circle(x + headR, headCY + 2, 4.5, '#d99a68');
    circle(x, headCY, headR, '#d99a68');
    ctx.beginPath(); ctx.arc(x, headCY - 3, headR * 1.02, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath();
    ctx.fillStyle = '#c9c2b8'; ctx.fill();
    circle(x + headR * 0.75, headCY - headR * 0.75, 7, '#c9c2b8');
    circle(x + headR * 0.95, headCY - headR * 0.55, 4.5, PAL.coral);
    circle(x + headR * 0.95, headCY - headR * 0.55, 1.8, PAL.gold);
    face(x, headCY, headR, 'worried', '#d99a68');
  }

  function portrait(who, x, y, w, h, withGlasses) {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#3a4260'); g.addColorStop(1, '#232a3d');
    rr(x, y, w, h, 8); ctx.fillStyle = g; ctx.fill();
    strokeRR(x, y, w, h, 8, PAL.goldDark, 1.5);
    const cx = x + w / 2;
    const cy = y + h * 0.44;
    const r = 21;
    const skin = who === 'porter' ? '#c98a5a' : who === 'ibu' ? '#d99a68' : '#d99a68';
    const top = who === 'conductor' ? '#22304f' : who === 'porter' ? '#8a6a3f' : '#c65b7c';
    // shoulders
    ctx.beginPath(); ctx.arc(cx, y + h + 6, w * 0.42, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = top; ctx.fill();
    circle(cx - r, cy + 2, 5, skin);
    circle(cx + r, cy + 2, 5, skin);
    circle(cx, cy, r, skin);
    if (who === 'conductor') {
      ctx.beginPath(); ctx.arc(cx, cy - 4, r * 1.05, Math.PI, 0); ctx.closePath();
      ctx.fillStyle = '#22304f'; ctx.fill();
      fillRR(cx - r * 1.2, cy - 6, r * 2.4, 5, 3, '#182440');
      circle(cx, cy - r * 0.66, 4.5, PAL.gold);
    } else if (who === 'porter') {
      ctx.beginPath(); ctx.arc(cx, cy - 6, r, Math.PI, 0); ctx.closePath();
      ctx.fillStyle = '#5a4632'; ctx.fill();
      fillRR(cx - r * 0.4, cy - 9, r * 1.5, 4.5, 3, '#46351f');
    } else {
      ctx.beginPath(); ctx.arc(cx, cy - 3, r * 1.05, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath();
      ctx.fillStyle = '#c9c2b8'; ctx.fill();
      circle(cx + r * 0.78, cy - r * 0.78, 7.5, '#c9c2b8');
      circle(cx + r, cy - r * 0.55, 5, PAL.coral);
    }
    face(cx, cy, r, who === 'ibu' ? 'worried' : who === 'porter' ? 'smile' : 'stern', skin);
    if (who === 'conductor') {
      ctx.strokeStyle = '#2a1c10'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(cx - r * 0.2, cy + r * 0.44, r * 0.26, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + r * 0.2, cy + r * 0.44, r * 0.26, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
    }
    if (who === 'ibu' && withGlasses) {
      ctx.strokeStyle = PAL.gold; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx - r * 0.36, cy - 2, r * 0.3, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + r * 0.36, cy - 2, r * 0.3, 0, Math.PI * 2); ctx.stroke();
      line(cx - r * 0.06, cy - 3, cx + r * 0.06, cy - 3, PAL.gold, 2);
    }
  }

  // B2: warm light pool + gold ground ring + name pill for Laras.
  function larasMarker(x, h) {
    const g = ctx.createRadialGradient(x, GROUND + 2, 2, x, GROUND + 2, 58);
    g.addColorStop(0, 'rgba(255,205,110,0.5)');
    g.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, GROUND + 2, 58, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, GROUND + 2, 34, 8, 0, 0, Math.PI * 2);
    ctx.strokeStyle = PAL.gold; ctx.lineWidth = 2.5; ctx.stroke();
    void h;
  }
  function larasNamePill(x, h, placedPills) {
    const topY = GROUND - h;
    const label = 'Laras';
    const w = textWidth(label, 13, true) + 22;
    let px = x - w / 2;
    const py = topY - 26;
    // Slide right until clear of every hotspot pill already placed.
    for (let guard = 0; guard < 8; guard++) {
      const clash = (placedPills || []).find((p) => px < p.x + p.w + 3 && px + w + 3 > p.x && py < p.y + p.h && py + 20 > p.y);
      if (!clash) break;
      px = clash.x + clash.w + 4;
    }
    ctx.save();
    ctx.shadowColor = 'rgba(242,201,76,0.55)';
    ctx.shadowBlur = 8;
    fillRR(px, py, w, 20, 10, 'rgba(16,19,28,0.92)');
    ctx.restore();
    strokeRR(px, py, w, 20, 10, PAL.gold, 2);
    circle(px + 11, py + 10, 3.4, PAL.teal);
    text(label, px + 19, py + 15, 13, PAL.paper, 'left', true);
  }
  function drawLaras(x, holdingLantern) {
    larasMarker(x, 172);
    person(x, GROUND, 172, { skin: '#e8b08a', hair: '#3a2415', top: '#2fb3a6', bottom: '#3a3f52', mood: 'kind', satchel: true });
    if (holdingLantern) {
      const lx = x + 34;
      const ly = GROUND - 62;
      glowCircle(lx, ly, 30, 'rgba(255,205,110,0.55)', 'rgba(255,205,110,0)');
      drawLanternShape(lx, ly, true);
    }
    // The name pill is painted after the hotspot overlay (see paint) so no
    // hotspot label can cover it.
  }

  function drawLanternShape(cx, cy, lit) {
    line(cx, cy - 16, cx, cy - 9, '#2a2a33', 2.5);
    fillRR(cx - 8, cy - 10, 16, 4, 2, '#2a2a33');
    fillRR(cx - 9, cy - 6, 18, 20, 3, lit ? '#ffe9a8' : '#3d4457');
    strokeRR(cx - 9, cy - 6, 18, 20, 3, '#1c1f28', 2);
    if (lit) {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 3);
      ctx.quadraticCurveTo(cx + 4, cy + 4, cx, cy + 9);
      ctx.quadraticCurveTo(cx - 4, cy + 4, cx, cy - 3);
      ctx.fillStyle = '#ff9a3c'; ctx.fill();
      circle(cx, cy + 5, 2, '#fff3b0');
    }
    fillRR(cx - 8, cy + 14, 16, 3.5, 2, '#2a2a33');
  }

  // ---------- scenes ----------
  function drawPlatform(state) {
    const f = state.flags;
    grad(0, LAYOUT.sceneTop, FIELD.w, 204, [[0, PAL.skyDusk1], [0.55, PAL.skyDusk2], [1, PAL.skyDusk3]]);
    // rooftops + lit windows
    const winRand = streamFor(seed, 'platform-windows');
    ctx.fillStyle = '#1e1a33';
    let rx = -10;
    const roofs = [];
    while (rx < FIELD.w) {
      const rw = 90 + winRand() * 130;
      const rh = 26 + winRand() * 34;
      roofs.push({ x: rx, w: rw, h: rh });
      ctx.fillRect(rx, 256 - rh, rw, rh);
      rx += rw + 6;
    }
    for (const roof of roofs) {
      const n = 3 + Math.floor(winRand() * 5);
      for (let i = 0; i < n; i++) {
        const wx = roof.x + 8 + winRand() * (roof.w - 20);
        const wy = 256 - roof.h + 6 + winRand() * (roof.h - 14);
        ctx.globalAlpha = 0.55 + winRand() * 0.45;
        ctx.fillStyle = '#ffd98a';
        ctx.fillRect(wx, wy, 5, 7);
      }
    }
    ctx.globalAlpha = 1;
    // floor + edge + puddles
    grad(0, 256, FIELD.w, 50, [[0, '#4a4460'], [1, '#2e2a40']]);
    line(0, 262, FIELD.w, 262, 'rgba(246,236,216,0.75)', 2);
    ellipse(300, 284, 70, 7, 'rgba(180,200,240,0.22)');
    ellipse(660, 290, 90, 8, 'rgba(180,200,240,0.18)');
    ellipse(90, 292, 54, 6, 'rgba(180,200,240,0.2)');
    // canopy + bulbs
    ctx.fillStyle = '#2e2440'; ctx.fillRect(0, LAYOUT.sceneTop, FIELD.w, 38);
    ctx.fillStyle = '#45355e'; ctx.fillRect(0, LAYOUT.sceneTop + 36, FIELD.w, 4);
    for (let bx = 26; bx < FIELD.w; bx += 52) {
      glowCircle(bx, LAYOUT.sceneTop + 22, 11, 'rgba(255,205,110,0.5)', 'rgba(255,205,110,0)');
      circle(bx, LAYOUT.sceneTop + 22, 3.2, '#ffe9a8');
    }
    // station sign with soft outer glow (B3)
    ctx.save();
    ctx.shadowColor = 'rgba(242,201,76,0.8)';
    ctx.shadowBlur = 16;
    fillRR(420, 58, 290, 30, 15, '#1b2030');
    ctx.restore();
    strokeRR(420, 58, 290, 30, 15, PAL.gold, 2);
    text('STASIUN MALANG', 565, 79, 19, PAL.gold, 'center', true);
    // clock 04:12
    circle(828, 94, 25, '#1b2030');
    circle(828, 94, 21, PAL.paper);
    const hourA = ((4 + 12 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    const minA = (12 / 60) * Math.PI * 2 - Math.PI / 2;
    line(828, 94, 828 + Math.cos(hourA) * 10, 94 + Math.sin(hourA) * 10, '#1b2030', 3);
    line(828, 94, 828 + Math.cos(minA) * 16, 94 + Math.sin(minA) * 16, '#1b2030', 2.2);
    circle(828, 94, 2.4, PAL.goldDark);
    // train body
    grad(872, 118, 408, 174, [[0, '#2f4270'], [1, '#1c2747']]);
    ctx.fillStyle = '#16203c'; ctx.fillRect(872, 118, 408, 14);
    ctx.fillStyle = PAL.gold; ctx.fillRect(872, 196, 408, 4);
    const winX = [892, 958, 1140, 1206];
    winX.forEach((wx, i) => {
      grad(wx, 142, 46, 40, [[0, '#ffe9a8'], [1, '#e8a34f']]);
      strokeRR(wx, 142, 46, 40, 4, '#10131c', 2);
      line(wx + 23, 142, wx + 23, 182, '#10131c', 2);
      if (i === 1 || i === 3) {
        // passenger silhouette (B3)
        ctx.fillStyle = 'rgba(24,20,34,0.85)';
        ctx.beginPath(); ctx.arc(wx + (i === 1 ? 14 : 32), 162, 7, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(wx + (i === 1 ? 14 : 32), 184, 11, Math.PI, 0); ctx.fill();
      }
    });
    // sleeper door, brighter window (B3)
    fillRR(1006, 136, 96, 156, 6, '#243356');
    strokeRR(1006, 136, 96, 156, 6, PAL.brass, 2.5);
    glowCircle(1054, 172, 30, 'rgba(255,230,150,0.55)', 'rgba(255,230,150,0)');
    grad(1022, 148, 64, 48, [[0, '#fff3c0'], [1, '#f2b95c']]);
    strokeRR(1022, 148, 64, 48, 4, '#10131c', 2);
    text('SLEEPER', 1054, 222, 14, PAL.paper, 'center', true);
    circle(1090, 238, 5, PAL.gold);
    // wheels + steam wisps (B3)
    for (const wx of [930, 1180]) {
      circle(wx, 292, 16, '#141824');
      circle(wx, 292, 6, '#3a4260');
      ellipse(wx - 12, 284, 18, 6, 'rgba(240,244,255,0.2)');
      ellipse(wx + 6, 275, 23, 8, 'rgba(240,244,255,0.14)');
      ellipse(wx - 3, 265, 28, 9, 'rgba(240,244,255,0.09)');
    }
    // lamp post, bigger halo + brighter core (B3)
    line(652, 292, 652, 112, '#22283c', 6);
    glowCircle(652, 106, 74, 'rgba(255,220,140,0.5)', 'rgba(255,220,140,0)');
    glowCircle(652, 106, 26, 'rgba(255,240,190,0.85)', 'rgba(255,240,190,0)');
    circle(652, 106, 8, '#fff3c0');
    fillRR(640, 92, 24, 6, 3, '#22283c');
    // bench
    ctx.fillStyle = '#5d3e22';
    ctx.fillRect(184, 230, 232, 8);
    ctx.fillRect(184, 248, 232, 8);
    ctx.fillRect(180, 262, 240, 9);
    ctx.fillRect(196, 271, 10, 21);
    ctx.fillRect(394, 271, 10, 21);
    // planter with rim-light + spectacles starburst (B3)
    fillRR(446, 262, 96, 30, 5, '#a0522d');
    line(446, 263, 542, 263, '#e8a34f', 3);
    fillRR(452, 282, 84, 4, 2, '#7a3b1f');
    ellipse(466, 258, 20, 11, '#2e7d4f');
    ellipse(494, 254, 24, 13, '#37965f');
    ellipse(522, 258, 20, 11, '#2e7d4f');
    const flowerX = [460, 478, 492, 506, 520, 534];
    flowerX.forEach((fx, i) => {
      circle(fx, 252 + (i % 2) * 5, 5, '#d93b4a');
      circle(fx, 252 + (i % 2) * 5, 2, '#ff8a7a');
    });
    if (!f.hasSpectacles && !f.clue7) {
      glowCircle(495, 254, 26, 'rgba(255,230,150,0.45)', 'rgba(255,230,150,0)');
      ctx.strokeStyle = PAL.gold; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(487, 259, 7, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(503, 259, 7, 0, Math.PI * 2); ctx.stroke();
      line(494, 257, 496, 257, PAL.gold, 2.4);
      sparkle(495, 246, 22);
    }
    // luggage trolley
    line(78, 292, 78, 226, '#3a4260', 5);
    line(150, 292, 150, 226, '#3a4260', 5);
    line(70, 226, 158, 226, '#3a4260', 5);
    fillRR(84, 236, 62, 26, 5, '#7a3b69');
    fillRR(90, 262, 52, 24, 5, '#2fb3a6');
    circle(88, 292, 8, '#141824');
    circle(144, 292, 8, '#141824');
    // people
    seatedIbu(306, 252);
    person(570, GROUND, 165, { skin: '#d99a68', top: '#22304f', bottom: '#1a2236', mood: 'stern', hat: 'cap', mustache: true });
    drawLaras(LARAS_X.platform, false);
    // rain: 130 streaks, two alpha layers, slight diagonal (B3)
    const rain = streamFor(seed, 'rain');
    ctx.lineCap = 'round';
    for (let i = 0; i < 130; i++) {
      const x = rain() * FIELD.w;
      const y = LAYOUT.sceneTop + rain() * 240;
      const len = 10 + rain() * 9;
      ctx.strokeStyle = i < 65 ? 'rgba(200,220,255,0.2)' : 'rgba(220,235,255,0.34)';
      ctx.lineWidth = i < 65 ? 1.1 : 1.5;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 3, y + len); ctx.stroke();
    }
  }

  function drawCarriage(state) {
    const f = state.flags;
    // darker wall panels + vertical seams every ~104px (B4)
    ctx.fillStyle = PAL.carriageWall;
    ctx.fillRect(0, LAYOUT.sceneTop, FIELD.w, LAYOUT.sceneBottom - LAYOUT.sceneTop);
    for (let sx = 14; sx < FIELD.w; sx += 104) {
      ctx.fillStyle = 'rgba(255,220,170,0.045)';
      ctx.fillRect(sx, LAYOUT.sceneTop, 52, 230);
      line(sx, LAYOUT.sceneTop, sx, 282, 'rgba(0,0,0,0.45)', 2);
    }
    // sconce light pools between doors (B4)
    for (const sx of [300, 508, 716, 924]) {
      glowCircle(sx, 150, 66, 'rgba(255,205,110,0.3)', 'rgba(255,205,110,0)');
      circle(sx, 138, 5, '#ffe9a8');
      fillRR(sx - 8, 128, 16, 6, 3, PAL.brass);
    }
    // narrow night window slits with rain
    for (const sx of [288, 496, 704, 912]) {
      fillRR(sx, 112, 20, 92, 8, '#1c2747');
      strokeRR(sx, 112, 20, 92, 8, '#141824', 2);
      line(sx + 5, 122, sx + 8, 140, 'rgba(200,220,255,0.5)', 1.4);
      line(sx + 12, 150, sx + 15, 168, 'rgba(200,220,255,0.4)', 1.4);
    }
    // carpet: deep red + two gold border stripes (B4)
    ctx.fillStyle = PAL.carpet;
    ctx.fillRect(0, 282, FIELD.w, 24);
    line(0, 287, FIELD.w, 287, PAL.gold, 2.5);
    line(0, 300, FIELD.w, 300, PAL.gold, 2.5);
    // compartment doors: lighter warm wood, brass kick plate, big badges (B4)
    const doorX = [118, 326, 534, 742];
    doorX.forEach((dx, i) => {
      const num = 5 + i;
      const is7 = num === 7;
      if (is7 && f.door7Open) {
        // open doorway: dark interior + light wedge on carpet + rim-lit coat (B4)
        ctx.beginPath();
        ctx.moveTo(dx + 18, 292); ctx.lineTo(dx + 150, 292); ctx.lineTo(dx + 196, 306); ctx.lineTo(dx + 6, 306); ctx.closePath();
        ctx.fillStyle = 'rgba(255,205,110,0.22)'; ctx.fill();
        fillRR(dx, 96, 156, 196, 6, '#17110c');
        glowCircle(dx + 84, 176, 62, 'rgba(255,205,110,0.28)', 'rgba(255,205,110,0)');
        // swung door panel
        ctx.beginPath();
        ctx.moveTo(dx, 96); ctx.lineTo(dx + 34, 108); ctx.lineTo(dx + 34, 284); ctx.lineTo(dx, 292); ctx.closePath();
        ctx.fillStyle = PAL.doorWoodLo; ctx.fill();
        ctx.strokeStyle = PAL.brass; ctx.lineWidth = 2; ctx.stroke();
        // green coat, rim-lit, with sloped shoulders
        const coatX = dx + 78;
        ctx.beginPath();
        ctx.moveTo(coatX - 10, 124);
        ctx.lineTo(coatX - 28, 140);
        ctx.lineTo(coatX - 21, 228);
        ctx.lineTo(coatX + 21, 228);
        ctx.lineTo(coatX + 28, 140);
        ctx.lineTo(coatX + 10, 124);
        ctx.closePath();
        ctx.fillStyle = '#2e7d4f'; ctx.fill();
        ctx.strokeStyle = '#7ce8a8'; ctx.lineWidth = 3; ctx.stroke();
        line(coatX, 128, coatX, 228, '#1e5c38', 2.5);
        for (let b = 0; b < 3; b++) circle(coatX + 8, 152 + b * 24, 3.4, PAL.brass);
        if (!f.coatSearched) {
          fillRR(coatX + 10, 196, 30, 20, 3, PAL.paper);
          text('47', coatX + 25, 211, 13, '#7a3b1f', 'center', true);
        }
        line(coatX - 14, 128, coatX, 116, '#c9a24b', 3);
        line(coatX + 14, 128, coatX, 116, '#c9a24b', 3);
      } else {
        grad(dx, 96, 156, 196, [[0, PAL.doorWoodHi], [1, PAL.doorWoodLo]]);
        strokeRR(dx, 96, 156, 196, 6, '#2a1c10', 2.5);
        fillRR(dx + 18, 112, 120, 74, 5, '#1c2747');
        strokeRR(dx + 18, 112, 120, 74, 5, '#2a1c10', 2);
        line(dx + 40, 122, dx + 46, 142, 'rgba(200,220,255,0.45)', 1.6);
        line(dx + 100, 130, dx + 106, 150, 'rgba(200,220,255,0.35)', 1.6);
        if (is7) {
          ctx.fillStyle = 'rgba(46,125,79,0.8)';
          ctx.fillRect(dx + 62, 124, 32, 58);
        }
        fillRR(dx + 18, 196, 120, 62, 5, 'rgba(0,0,0,0.14)');
        strokeRR(dx + 18, 196, 120, 62, 5, 'rgba(0,0,0,0.3)', 2);
        circle(dx + 138, 200, 5.5, PAL.gold);
      }
      // brass kick plate (B4)
      fillRR(dx + 6, 272, 144, 14, 3, PAL.brass);
      line(dx + 6, 275, dx + 150, 275, '#ffe9a8', 1.6);
      // enlarged number badge: gold ring, 20px bold (B4). Parked at the
      // door's top-left so Laras never stands in front of a number.
      circle(dx + 30, 104, 21, '#1b2030');
      ctx.beginPath(); ctx.arc(dx + 30, 104, 21, 0, Math.PI * 2);
      ctx.strokeStyle = PAL.gold; ctx.lineWidth = 3; ctx.stroke();
      text(String(num), dx + 30, 112, 20, PAL.gold, 'center', true);
    });
    // sign
    fillRR(896, 60, 236, 28, 14, '#1b2030');
    strokeRR(896, 60, 236, 28, 14, PAL.gold, 2);
    text('SLEEPER CARRIAGE', 1014, 79, 15, PAL.gold, 'center', true);
    // toolbox
    fillRR(930, 252, 84, 44, 6, '#6b4a2f');
    strokeRR(930, 252, 84, 44, 6, '#2a1c10', 2);
    if (f.toolboxOpen) {
      ctx.beginPath();
      ctx.moveTo(930, 252); ctx.lineTo(914, 228); ctx.lineTo(998, 228); ctx.lineTo(1014, 252); ctx.closePath();
      ctx.fillStyle = '#7d5636'; ctx.fill();
      line(946, 252, 958, 236, '#c9ccd6', 4);
      line(972, 252, 986, 238, PAL.coral, 4);
      circle(1000, 246, 5, PAL.gold);
    } else {
      line(956, 252, 956, 242, '#2a1c10', 4);
      line(988, 252, 988, 242, '#2a1c10', 4);
      line(956, 242, 988, 242, '#2a1c10', 4);
      fillRR(962, 262, 20, 12, 3, PAL.brass);
    }
    // baggage door
    fillRR(1136, 110, 116, 186, 6, '#241a12');
    strokeRR(1136, 110, 116, 186, 6, PAL.brass, 2);
    fillRR(1152, 126, 84, 60, 5, '#17110c');
    text('BAGGAGE', 1194, 214, 15, PAL.paper, 'center', true);
    text('CAR', 1194, 234, 15, PAL.paper, 'center', true);
    circle(1236, 256, 5, PAL.gold);
    // people
    drawLaras(LARAS_X.carriage, false);
    person(1038, GROUND, 165, { skin: '#c98a5a', top: '#8a6a3f', bottom: '#4a3a28', mood: 'smile', hat: 'flat' });
  }

  function drawCrate(x, y, w, h, label, dark) {
    fillRR(x, y, w, h, 4, dark ? '#241a12' : '#8a6238');
    strokeRR(x, y, w, h, 4, dark ? '#120d08' : '#4a3220', 2);
    line(x, y, x + w, y + h, dark ? 'rgba(0,0,0,0.4)' : 'rgba(74,50,32,0.6)', 2);
    line(x + w, y, x, y + h, dark ? 'rgba(0,0,0,0.4)' : 'rgba(74,50,32,0.6)', 2);
    if (label) {
      fillRR(x + w / 2 - 34, y + h / 2 - 11, 68, 22, 3, PAL.paper);
      text(label, x + w / 2, y + h / 2 + 5, 13, '#4a3220', 'center', true);
    }
  }

  function drawBrooch(cx, cy, s, withSparkle) {
    glowCircle(cx, cy, s * 1.7, 'rgba(255,205,110,0.4)', 'rgba(255,205,110,0)');
    ctx.beginPath(); ctx.arc(cx, cy, s, 0, Math.PI * 2);
    ctx.strokeStyle = PAL.gold; ctx.lineWidth = s * 0.22; ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      circle(cx + Math.cos(a) * s, cy + Math.sin(a) * s, s * 0.14, PAL.gold);
    }
    circle(cx, cy, s * 0.42, '#c0392b');
    circle(cx - s * 0.14, cy - s * 0.14, s * 0.13, '#ff8a7a');
    // Sparkle sits beside the stone so a label pill above never clips it.
    if (withSparkle) sparkle(cx + s * 1.15, cy - s * 0.1, s * 0.95);
  }

  function drawBaggage(state) {
    const f = state.flags;
    grad(0, LAYOUT.sceneTop, FIELD.w, LAYOUT.sceneBottom - LAYOUT.sceneTop, [[0, '#3d2c1e'], [1, '#241a12']]);
    for (let sx = 20; sx < FIELD.w; sx += 92) line(sx, LAYOUT.sceneTop, sx, 282, 'rgba(0,0,0,0.3)', 2);
    ctx.fillStyle = '#1c1410';
    ctx.fillRect(0, 282, FIELD.w, 24);
    // dawn slat window + sun glow (B5)
    grad(470, 66, 340, 86, [[0, PAL.dawn1], [0.6, PAL.dawn2], [1, PAL.dawn3]]);
    glowCircle(640, 112, 62, 'rgba(255,220,140,0.65)', 'rgba(255,220,140,0)');
    circle(640, 112, 22, '#fff3c0');
    for (let sy = 74; sy < 152; sy += 13) {
      ctx.fillStyle = 'rgba(28,20,16,0.85)';
      ctx.fillRect(470, sy, 340, 6);
    }
    strokeRR(470, 66, 340, 86, 4, '#120d08', 3);
    // sign
    fillRR(92, 62, 248, 28, 14, '#1b2030');
    strokeRR(92, 62, 248, 28, 14, PAL.gold, 2);
    text('BAGGAGE CAR · DAWN', 216, 81, 15, PAL.gold, 'center', true);
    // left crate stack + rooster basket
    drawCrate(64, 208, 150, 88, 'TEA', false);
    drawCrate(224, 208, 170, 88, 'BATIK', false);
    drawCrate(120, 140, 160, 72, 'SOLO', false);
    ellipse(340, 196, 26, 12, '#a0522d');
    circle(352, 182, 9, '#f2f4f8');
    circle(358, 174, 4.5, '#d93b4a');
    circle(354, 182, 1.8, '#10131c');
    // center-right stack
    if (!f.crateRevealed) {
      drawCrate(616, 216, 140, 80, null, true);
      drawCrate(766, 216, 140, 80, null, true);
      drawCrate(686, 150, 150, 70, null, true);
      ctx.fillStyle = 'rgba(10,8,14,0.35)';
      ctx.fillRect(606, 146, 304, 152);
    } else {
      drawCrate(616, 216, 140, 80, 'SOLO', false);
      drawCrate(766, 216, 140, 80, 'TEA', false);
      if (!f.crateOpen) {
        drawCrate(636, 168, 240, 96, 'ANGGREK · 47', false);
      } else {
        // open crate: lid angled, straw nest, brooch with sparkle (B5)
        ctx.beginPath();
        ctx.moveTo(636, 180); ctx.lineTo(612, 140); ctx.lineTo(860, 140); ctx.lineTo(876, 180); ctx.closePath();
        ctx.fillStyle = '#7d5636'; ctx.fill();
        ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 2; ctx.stroke();
        fillRR(636, 180, 240, 84, 4, '#8a6238');
        strokeRR(636, 180, 240, 84, 4, '#4a3220', 2);
        fillRR(688, 238, 136, 22, 3, PAL.paper);
        text('ANGGREK · 47', 756, 254, 13, '#4a3220', 'center', true);
        ellipse(756, 208, 74, 16, '#e8d9a0');
        ellipse(756, 204, 52, 11, '#f2e6b8');
        // Brooch sits low in the straw, clear of its label pill above.
        if (!f.hasBrooch) drawBrooch(756, 216, 17, true);
      }
    }
    // barrels + oil can pickup
    for (const bx of [952, 1018]) {
      fillRR(bx, 216, 58, 80, 10, '#6b4a2f');
      line(bx, 238, bx + 58, 238, '#2a1c10', 3);
      line(bx, 272, bx + 58, 272, '#2a1c10', 3);
      ellipse(bx + 29, 218, 29, 7, '#7d5636');
    }
    if (!state.inventory.includes('oilCan') && !f.lanternLit) {
      fillRR(976, 184, 28, 30, 4, '#c9a24b');
      line(1004, 190, 1014, 178, '#c9a24b', 5);
      fillRR(984, 178, 12, 7, 2, '#8a6a2a');
    }
    // lantern pickup
    if (!state.inventory.includes('lantern') && !f.lanternLit) {
      drawLanternShape(532, 228, false);
      fillRR(514, 244, 36, 6, 3, '#4a3220');
    }
    // TO SLEEPERS door, bright panel
    grad(1152, 104, 118, 192, [[0, '#ffe9a8'], [1, '#e8a34f']]);
    strokeRR(1152, 104, 118, 192, 6, PAL.brass, 2.5);
    text('TO', 1211, 170, 17, '#4a3220', 'center', true);
    text('SLEEPERS', 1211, 194, 15, '#4a3220', 'center', true);
    circle(1168, 240, 5, '#7a3b1f');
    // Laras + wider, brighter lantern cone (B5); porter 12px left (B5)
    if (f.lanternLit) {
      const lx = LARAS_X.baggage + 34;
      const ly = GROUND - 62;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(806, 138);
      ctx.lineTo(806, 292);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,205,110,0.16)'; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(790, 172);
      ctx.lineTo(790, 262);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,225,150,0.16)'; ctx.fill();
    }
    drawLaras(LARAS_X.baggage, f.lanternLit);
    person(1108, GROUND, 165, { skin: '#c98a5a', top: '#8a6a3f', bottom: '#4a3a28', mood: 'smile', hat: 'flat' });
  }

  // ---------- overlay / HUD / panels ----------
  function drawHotspots(world) {
    const state = world.state;
    const target = world.objectiveTarget();
    const list = world.hotspots();
    for (const hs of list) {
      ui.hotspots.push(hs);
      const hovered = state.hover === hs.id;
      if (hs.id === target) {
        ctx.globalAlpha = 0.85;
        strokeRR(hs.x - 3, hs.y - 3, hs.w + 6, hs.h + 6, 8, PAL.gold, 2);
        ctx.globalAlpha = 1;
      }
      if (hovered) {
        fillRR(hs.x, hs.y, hs.w, hs.h, 7, 'rgba(242,201,76,0.1)');
        strokeRR(hs.x, hs.y, hs.w, hs.h, 7, PAL.gold, 2);
      } else {
        strokeRR(hs.x, hs.y, hs.w, hs.h, 7, 'rgba(242,244,248,0.28)', 1.2);
      }
    }
    // Label pills, 13px bold (B7). Placed right-to-left; a pill that would
    // cover an already-placed pill slides left until it is clear, so labels
    // like Conductor Harjo / Platform Lamp never hide each other.
    const placed = [];
    const byRight = [...list].sort((a, b) => (b.x + b.w / 2) - (a.x + a.w / 2));
    for (const hs of byRight) {
      const hovered = state.hover === hs.id;
      const label = hs.label;
      const pw = textWidth(label, 13, true) + 18;
      const cx = hs.x + hs.w / 2;
      let px = Math.max(4, Math.min(FIELD.w - pw - 4, cx - pw / 2));
      const py = Math.max(LAYOUT.sceneTop + 4, hs.y - 25);
      for (let guard = 0; guard < 8; guard++) {
        const clash = placed.find((p) => px < p.x + p.w + 3 && px + pw + 3 > p.x && py < p.y + p.h && py + 21 > p.y);
        if (!clash) break;
        px = clash.x - pw - 4;
        if (px < 4) { px = clash.x + clash.w + 4; break; }
      }
      placed.push({ x: px, y: py, w: pw, h: 21 });
      if (hovered) {
        ctx.save();
        ctx.shadowColor = 'rgba(242,201,76,0.75)';
        ctx.shadowBlur = 10;
        fillRR(px, py, pw, 21, 10, 'rgba(90,66,16,0.95)');
        ctx.restore();
        strokeRR(px, py, pw, 21, 10, PAL.gold, 2);
      } else {
        fillRR(px, py, pw, 21, 10, 'rgba(16,19,28,0.88)');
        strokeRR(px, py, pw, 21, 10, 'rgba(242,201,76,0.7)', 1.2);
      }
      text(label, px + pw / 2, py + 15, 13, hovered ? '#ffe9a8' : PAL.paper, 'center', true);
    }
    return placed;
  }

  function drawHud(state) {
    grad(0, 0, FIELD.w, LAYOUT.hudH, [[0, '#232a3d'], [1, '#161b29']]);
    line(0, LAYOUT.hudH, FIELD.w, LAYOUT.hudH, PAL.panelEdge, 2);
    // objective pill, 17px text (B9)
    fillRR(10, 8, 540, 36, 10, 'rgba(16,19,28,0.85)');
    strokeRR(10, 8, 540, 36, 10, PAL.panelEdge, 1.5);
    text('OBJECTIVE', 22, 31, 12, PAL.gold, 'left', true);
    text(state.objective, 116, 32, 17, PAL.paper, 'left', true);
    // stats in dark pill with gold edge (B9)
    const stats = state.scene === 'ending'
      ? 'Case closed'
      : `Scene ${SCENE_NUMBER[state.scene]}/3 · Puzzles ${state.puzzles}/6 · ${mmss(state.elapsed)}`;
    const sw = textWidth(stats, 15, true) + 28;
    fillRR(566, 8, sw, 36, 10, 'rgba(10,12,20,0.92)');
    strokeRR(566, 8, sw, 36, 10, PAL.gold, 1.8);
    text(stats, 566 + sw / 2, 32, 15, PAL.paper, 'center', true);
    // buttons
    const hintX = 566 + sw + 12;
    fillRR(hintX, 8, 86, 36, 10, '#2a3350');
    strokeRR(hintX, 8, 86, 36, 10, PAL.panelEdge, 1.5);
    text('Hint (H)', hintX + 43, 32, 14, PAL.paper, 'center', true);
    ui.hintBtn = { x: hintX, y: 8, w: 86, h: 36 };
    const soundX = hintX + 98;
    fillRR(soundX, 8, 118, 36, 10, '#2a3350');
    strokeRR(soundX, 8, 118, 36, 10, PAL.panelEdge, 1.5);
    text(state.sound ? 'Sound: ON' : 'Sound: OFF', soundX + 59, 32, 14, PAL.paper, 'center', true);
    ui.soundBtn = { x: soundX, y: 8, w: 118, h: 36 };
    // title, two lines far right
    text(TITLE_SHORT[0], FIELD.w - 14, 22, 14, PAL.gold, 'right', true);
    text(TITLE_SHORT[1], FIELD.w - 14, 40, 14, PAL.gold, 'right', true);
  }

  function drawPanel(world) {
    const state = world.state;
    ctx.fillStyle = PAL.panel;
    ctx.fillRect(0, LAYOUT.panelTop, FIELD.w, LAYOUT.panelBottom - LAYOUT.panelTop);
    line(0, LAYOUT.panelTop, FIELD.w, LAYOUT.panelTop, PAL.panelEdge, 2);
    const view = world.dialogueView();
    if (view) {
      portrait(view.who, 16, LAYOUT.panelTop + 10, 84, 76, state.flags.clue7);
      text(view.name, 116, LAYOUT.panelTop + 26, 16, PAL.gold, 'left', true);
      const lines = wrap(view.text, 1140, 15);
      lines.slice(0, 2).forEach((ln, i) => text(ln, 116, LAYOUT.panelTop + 48 + i * 19, 15, PAL.text));
      let cx = 116;
      view.choices.forEach((choice, i) => {
        const label = `${i + 1}. ${choice}`;
        const w = textWidth(label, 13, true) + 22;
        const rect = { x: cx, y: LAYOUT.panelBottom - 34, w, h: 26, index: i };
        ui.choices.push(rect);
        fillRR(rect.x, rect.y, rect.w, rect.h, 13, '#2a3350');
        strokeRR(rect.x, rect.y, rect.w, rect.h, 13, PAL.gold, 1.5);
        text(label, rect.x + 11, rect.y + 18, 13, PAL.paper, 'left', true);
        cx += w + 10;
      });
    } else {
      fillRR(16, LAYOUT.panelTop + 10, 64, 22, 11, 'rgba(16,19,28,0.9)');
      strokeRR(16, LAYOUT.panelTop + 10, 64, 22, 11, PAL.gold, 1.5);
      text('STORY', 48, LAYOUT.panelTop + 25, 12, PAL.gold, 'center', true);
      const lines = wrap(state.narration, 1248, 16);
      lines.slice(0, 3).forEach((ln, i) => text(ln, 16, LAYOUT.panelTop + 54 + i * 21, 16, PAL.text));
    }
  }

  function drawItemIcon(id, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    switch (id) {
      case 'parcelTag':
        ctx.rotate(-0.15);
        fillRR(-11, -8, 22, 16, 3, PAL.paper);
        circle(-7, -4, 2.4, '#a0522d');
        line(-2, -2, 8, -2, '#a0522d', 1.6);
        line(-2, 3, 6, 3, '#a0522d', 1.6);
        break;
      case 'trainTicket':
        fillRR(-13, -8, 26, 16, 3, '#f2e3b8');
        ctx.fillStyle = PAL.gold; ctx.fillRect(-13, -2, 26, 4);
        ctx.setLineDash([2, 2]);
        line(6, -8, 6, 8, '#a0522d', 1.4);
        ctx.setLineDash([]);
        circle(10, -4, 1.8, '#a0522d');
        circle(10, 4, 1.8, '#a0522d');
        break;
      case 'notebook':
        fillRR(-10, -12, 20, 24, 3, '#2fb3a6');
        ctx.fillStyle = PAL.gold; ctx.fillRect(3, -12, 4, 24);
        for (let i = 0; i < 4; i++) circle(-10, -8 + i * 5.5, 1.6, PAL.paper);
        break;
      case 'spectacles':
        ctx.strokeStyle = PAL.gold; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(-6, 0, 5.5, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(6, 0, 5.5, 0, Math.PI * 2); ctx.stroke();
        line(-1, -1, 1, -1, PAL.gold, 2);
        break;
      case 'hairpin':
        ctx.strokeStyle = '#c9ccd6'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-6, 10); ctx.lineTo(-6, -6); ctx.arc(0, -6, 6, Math.PI, 0); ctx.lineTo(6, 10);
        ctx.stroke();
        break;
      case 'brassKey':
        ctx.strokeStyle = PAL.gold; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(-7, 0, 5.5, 0, Math.PI * 2); ctx.stroke();
        line(-2, 0, 12, 0, PAL.gold, 3);
        line(8, 0, 8, 6, PAL.gold, 3);
        line(12, 0, 12, 5, PAL.gold, 3);
        break;
      case 'baggageTag':
        ctx.rotate(-0.1);
        fillRR(-11, -9, 22, 18, 3, PAL.paper);
        text('47', 0, 5, 11, '#7a3b1f', 'center', true);
        circle(-7, -5, 2, '#a0522d');
        break;
      case 'rag':
        ctx.beginPath();
        ctx.moveTo(-12, -6);
        ctx.quadraticCurveTo(-4, -11, 2, -6);
        ctx.quadraticCurveTo(9, -11, 12, -4);
        ctx.lineTo(10, 9);
        ctx.quadraticCurveTo(0, 5, -10, 9);
        ctx.closePath();
        ctx.fillStyle = '#f2f4f8'; ctx.fill();
        ctx.strokeStyle = '#aeb6c9'; ctx.lineWidth = 1.4; ctx.stroke();
        break;
      case 'oilCan':
        fillRR(-8, -4, 16, 15, 3, PAL.brass);
        line(8, -2, 14, -10, PAL.brass, 3.4);
        fillRR(-4, -10, 8, 6, 2, '#8a6a2a');
        break;
      case 'lantern':
        ctx.translate(0, 2);
        drawLanternShape(0, 0, false);
        break;
      case 'litLantern':
        glowCircle(0, 2, 18, 'rgba(255,205,110,0.6)', 'rgba(255,205,110,0)');
        ctx.translate(0, 2);
        drawLanternShape(0, 0, true);
        break;
      case 'brooch':
        drawBrooch(0, 0, 9, false);
        break;
      default:
        circle(0, 0, 6, PAL.muted);
    }
    ctx.restore();
  }

  function drawInventory(state) {
    ctx.fillStyle = '#141927';
    ctx.fillRect(0, LAYOUT.invTop, FIELD.w, LAYOUT.invBottom - LAYOUT.invTop);
    line(0, LAYOUT.invTop, FIELD.w, LAYOUT.invTop, PAL.panelEdge, 2);
    text('Click an object, then click where to use it · Right-click an object to examine it', 12, LAYOUT.invTop + 15, 12, PAL.muted);
    text('SATCHEL', FIELD.w - 12, LAYOUT.invTop + 15, 13, PAL.gold, 'right', true);
    text('Tip: glowing labels mark everything you can touch.', FIELD.w - 12, LAYOUT.invTop + 31, 11, PAL.muted, 'right');
    for (let i = 0; i < SLOT.count; i++) {
      const x = SLOT.x0 + i * (SLOT.w + SLOT.gap);
      const y = LAYOUT.invTop + 30;
      const id = state.inventory[i] || null;
      ui.slots.push({ id, x, y, w: SLOT.w, h: SLOT.h });
      const selected = id !== null && state.selected === id;
      fillRR(x, y, SLOT.w, SLOT.h, 7, selected ? '#3a4260' : '#20263a');
      strokeRR(x, y, SLOT.w, SLOT.h, 7, selected ? PAL.gold : PAL.panelEdge, selected ? 2.2 : 1.2);
      if (id) {
        drawItemIcon(id, x + 18, y + SLOT.h / 2);
        const words = ITEMS[id].name.split(' ');
        const nameLines = words.length > 1 ? [words[0], words.slice(1).join(' ')] : [words[0]];
        nameLines.forEach((ln, li) => {
          text(ln, x + 36, y + (nameLines.length === 1 ? 27 : 19 + li * 13), 10.5, PAL.paper, 'left', true);
        });
      }
    }
  }

  function drawEnding(world) {
    const state = world.state;
    const sc = world.score();
    grad(0, LAYOUT.sceneTop, FIELD.w, FIELD.h - LAYOUT.sceneTop, [[0, PAL.dawn3], [0.45, PAL.dawn2], [1, PAL.dawn1]]);
    glowCircle(640, 218, 110, 'rgba(255,230,150,0.65)', 'rgba(255,230,150,0)');
    circle(640, 218, 34, '#fff3c0');
    // horizon + train silhouette with 15 lit windows
    ctx.fillStyle = '#2a2138';
    ctx.fillRect(0, 300, FIELD.w, 180);
    fillRR(90, 254, 1100, 46, 8, '#171226');
    for (let i = 0; i < 15; i++) {
      fillRR(116 + i * 72, 266, 34, 20, 3, '#ffe9a8');
    }
    circle(240, 302, 13, '#171226');
    circle(1040, 302, 13, '#171226');
    // tree silhouettes, bottom corners
    for (const tx of [60, 1220]) {
      ctx.fillStyle = '#171226';
      ctx.fillRect(tx - 4, 400, 8, 60);
      ctx.beginPath(); ctx.arc(tx, 386, 34, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(tx - 24, 404, 22, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(tx + 24, 404, 22, 0, Math.PI * 2); ctx.fill();
    }
    text('The Night Train to Malang', 640, 112, 40, PAL.paper, 'center', true, true);
    text('CASE CLOSED — THE BROOCH IS HOME', 640, 140, 16, PAL.gold, 'center', true);
    // brooch above panel + 5 sparkle stars (B8); a soft dark disc keeps the
    // gold ring readable against the dawn glow.
    circle(640, 172, 27, 'rgba(16,19,28,0.38)');
    drawBrooch(640, 172, 19, false);
    const starSpots = [[596, 156], [686, 154], [612, 188], [670, 190], [640, 146]];
    for (const [sx, sy] of starSpots) sparkle(sx, sy, 9);
    // score panel
    const px = 330;
    const py = 204;
    const pw = 620;
    const ph = 196;
    fillRR(px, py, pw, ph, 14, 'rgba(16,19,28,0.94)');
    strokeRR(px, py, pw, ph, 14, PAL.gold, 2);
    const endLines = wrap(world.endingText(), 520, 15);
    endLines.slice(0, 3).forEach((ln, i) => text(ln, px + 24, py + 30 + i * 20, 15, PAL.text));
    const rowsY = py + 30 + Math.min(3, endLines.length) * 20 + 14;
    const rows = [
      ['Puzzles solved', `${state.puzzles}/6`, `+${sc.puzzlesPts}`],
      ['Time', mmss(state.elapsed), `+${sc.timeBonus}`],
      ['Hints used', String(state.hints), `−${sc.hintPenalty}`],
    ];
    rows.forEach((row, i) => {
      const ry = rowsY + i * 24;
      text(row[0], px + 24, ry, 15, PAL.muted);
      text(row[1], px + 300, ry, 15, PAL.paper, 'right', true);
      text(row[2], px + 396, ry, 15, PAL.paper, 'right', true);
    });
    const totalY = rowsY + 3 * 24 + 16;
    line(px + 24, totalY - 22, px + 396, totalY - 22, PAL.panelEdge, 1.5);
    text('TOTAL', px + 24, totalY, 17, PAL.gold, 'left', true);
    text(String(sc.total), px + 396, totalY, 28, PAL.gold, 'right', true);
    // grade badge: radius +15% with 8 starburst rays behind (B8)
    const bx = px + 510;
    const by = py + 104;
    const br = 46;
    ctx.fillStyle = 'rgba(242,201,76,0.5)';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(bx + Math.cos(a - 0.16) * (br + 2), by + Math.sin(a - 0.16) * (br + 2));
      ctx.lineTo(bx + Math.cos(a) * (br + 20), by + Math.sin(a) * (br + 20));
      ctx.lineTo(bx + Math.cos(a + 0.16) * (br + 2), by + Math.sin(a + 0.16) * (br + 2));
      ctx.closePath();
      ctx.fill();
    }
    circle(bx, by, br, '#2a3350');
    ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.strokeStyle = PAL.gold; ctx.lineWidth = 3.5; ctx.stroke();
    text(gradeFor(sc.total), bx, by + 17, 46, PAL.gold, 'center', true, true);
    text('GRADE', bx, by + br + 22, 12, PAL.muted, 'center', true);
    // Play Again
    const btn = { x: 565, y: py + ph + 16, w: 150, h: 38 };
    ui.playAgain = btn;
    fillRR(btn.x, btn.y, btn.w, btn.h, 19, PAL.gold);
    text('Play Again', btn.x + btn.w / 2, btn.y + 25, 16, '#1b2030', 'center', true);
  }

  function paint(world) {
    const state = world.state;
    ui.hotspots = [];
    ui.choices = [];
    ui.slots = [];
    ui.hintBtn = null;
    ui.soundBtn = null;
    ui.playAgain = null;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#11141b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    if (state.scene === 'ending') {
      drawEnding(world);
    } else {
      if (state.scene === 'platform') drawPlatform(state);
      else if (state.scene === 'carriage') drawCarriage(state);
      else drawBaggage(state);
      const placedPills = drawHotspots(world);
      larasNamePill(LARAS_X[state.scene], 172, placedPills);
      drawPanel(world);
      drawInventory(state);
    }
    drawHud(state);
  }

  resize();
  window.addEventListener('resize', resize);
  return { paint, toLogical, ui };
}

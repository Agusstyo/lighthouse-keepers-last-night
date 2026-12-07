// Background painters: every scene is painted with canvas gradients and
// shapes — no image files. Each painter draws one place with a clear
// focal point: the dark lighthouse, the candle-lit room, the great lamp.

function lerp(a, b, t) { return a + (b - a) * t; }

function verticalGradient(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

function glow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

function seeded(i, salt) {
  let n = (i * 2654435761 + salt * 40503) >>> 0;
  n ^= n >> 13; n = (n * 1274126177) >>> 0; n ^= n >> 16;
  return (n >>> 0) / 4294967295;
}

export function drawRain(ctx, t, count, x0, y0, x1, y1, alpha) {
  ctx.save();
  ctx.strokeStyle = `rgba(190,215,255,${alpha})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const speed = 520 + seeded(i, 7) * 260;
    const x = x0 + seeded(i, 3) * (x1 - x0);
    const y = y0 + ((seeded(i, 5) * (y1 - y0) + t * speed) % (y1 - y0));
    ctx.moveTo(x, y);
    ctx.lineTo(x - 5, y + 16);
  }
  ctx.stroke();
  ctx.restore();
}

function drawSea(ctx, t, yTop, yBottom, dark) {
  ctx.fillStyle = verticalGradient(ctx, yTop, yBottom, [
    [0, dark ? '#16324a' : '#1d4260'],
    [1, dark ? '#0a1c2e' : '#10283e'],
  ]);
  ctx.fillRect(0, yTop, 1280, yBottom - yTop);
  ctx.save();
  ctx.strokeStyle = 'rgba(200,225,255,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const y = yTop + 8 + seeded(i, 11) * (yBottom - yTop - 16);
    const x = (seeded(i, 13) * 1280 + Math.sin(t * 0.7 + i) * 14 + 1280) % 1280;
    const w = 18 + seeded(i, 17) * 42;
    ctx.globalAlpha = 0.12 + seeded(i, 19) * 0.3;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  }
  ctx.restore();
}

function drawShip(ctx, x, y, scale, lit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = lit ? '#31435e' : '#101826';
  ctx.beginPath();
  ctx.moveTo(-70, 0); ctx.lineTo(70, 0); ctx.lineTo(52, 22); ctx.lineTo(-52, 22);
  ctx.closePath(); ctx.fill();
  if (lit) {
    ctx.strokeStyle = 'rgba(255,233,168,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(70, 0); ctx.stroke();
  }
  ctx.fillRect(-4, -78, 5, 78);
  ctx.fillRect(-46, -58, 4, 58);
  ctx.fillRect(38, -58, 4, 58);
  ctx.fillStyle = lit ? '#e8e2d2' : '#8d97a8';
  ctx.beginPath(); ctx.moveTo(2, -76); ctx.lineTo(40, -8); ctx.lineTo(2, -8); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-6, -76); ctx.lineTo(-42, -8); ctx.lineTo(-6, -8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd977';
  ctx.beginPath(); ctx.arc(56, -6, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawRocks(ctx, x, y, w) {
  ctx.fillStyle = '#232b38';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w * 0.22, y - 34);
  ctx.lineTo(x + w * 0.48, y - 18);
  ctx.lineTo(x + w * 0.72, y - 42);
  ctx.lineTo(x + w, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.22, y - 34); ctx.lineTo(x + w * 0.48, y - 18); ctx.lineTo(x + w * 0.4, y);
  ctx.closePath(); ctx.fill();
}

function drawLighthouseTower(ctx, state, t) {
  const lit = state.flags.lampLit;
  // Tower body with painted bands.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1052, 470); ctx.lineTo(1066, 190); ctx.lineTo(1144, 190); ctx.lineTo(1158, 470);
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = '#d9d3c4'; ctx.fillRect(1050, 190, 110, 280);
  ctx.fillStyle = '#9c3d34';
  ctx.fillRect(1050, 252, 110, 44);
  ctx.fillRect(1050, 356, 110, 44);
  ctx.fillStyle = 'rgba(20,26,40,0.25)';
  ctx.fillRect(1128, 190, 32, 280);
  ctx.restore();
  ctx.strokeStyle = 'rgba(10,14,24,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1052, 470); ctx.lineTo(1066, 190); ctx.lineTo(1144, 190); ctx.lineTo(1158, 470);
  ctx.stroke();
  // Gallery and lamp housing.
  ctx.fillStyle = '#1c2432';
  ctx.fillRect(1054, 176, 102, 16);
  ctx.fillRect(1072, 118, 66, 58);
  ctx.beginPath();
  ctx.moveTo(1064, 118); ctx.lineTo(1105, 88); ctx.lineTo(1146, 118); ctx.closePath(); ctx.fill();
  // Lamp glass: dark until lit, then a warm beacon.
  ctx.fillStyle = lit ? '#ffe9a8' : '#2c3a4e';
  ctx.fillRect(1080, 126, 50, 42);
  if (lit) {
    glow(ctx, 1105, 147, 150, 'rgba(255,220,130,0.85)', 0.8);
    const angle = state.frozen ? -0.12 : Math.sin(t * 0.55) * 0.5;
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(1105, 147);
    ctx.lineTo(1105 - Math.cos(angle) * 900, 147 - Math.sin(angle) * 900 - 70);
    ctx.lineTo(1105 - Math.cos(angle) * 900, 147 - Math.sin(angle) * 900 + 70);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // Small window on the tower.
  ctx.fillStyle = '#31435e';
  ctx.fillRect(1096, 312, 18, 26);
  // Door at the base.
  ctx.fillStyle = state.flags.doorUnlocked ? '#4a3626' : '#33241a';
  ctx.fillRect(1078, 386, 54, 84);
  ctx.strokeStyle = '#17110c'; ctx.lineWidth = 3;
  ctx.strokeRect(1078, 386, 54, 84);
  ctx.fillStyle = '#c9a24d';
  ctx.beginPath(); ctx.arc(1122, 430, 4, 0, Math.PI * 2); ctx.fill();
}

export function paintHarbor(ctx, state, t) {
  // Dusk sky.
  ctx.fillStyle = verticalGradient(ctx, 0, 400, [
    [0, '#141c3a'], [0.55, '#3c3f63'], [0.82, '#a35d4a'], [1, '#e08a52'],
  ]);
  ctx.fillRect(0, 0, 1280, 400);
  // Early stars and a thin moon.
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 40; i++) {
    const x = seeded(i, 23) * 1280, y = seeded(i, 29) * 170;
    ctx.globalAlpha = 0.25 + seeded(i, 31) * 0.6;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#f2ecd8';
  ctx.beginPath(); ctx.arc(150, 108, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#232a4d';
  ctx.beginPath(); ctx.arc(162, 100, 21, 0, Math.PI * 2); ctx.fill();
  // Distant headland and sea.
  ctx.fillStyle = '#1a2438';
  ctx.beginPath();
  ctx.moveTo(0, 392); ctx.lineTo(180, 356); ctx.lineTo(420, 386); ctx.lineTo(760, 372); ctx.lineTo(1280, 390);
  ctx.lineTo(1280, 400); ctx.lineTo(0, 400); ctx.closePath(); ctx.fill();
  drawSea(ctx, t, 396, 486, false);
  // A ship far out, waiting for the light.
  drawShip(ctx, 840, 420, 0.55, state.flags.lampLit);
  // Pier foreground.
  ctx.fillStyle = verticalGradient(ctx, 486, 720, [[0, '#3d2f24'], [1, '#241a12']]);
  ctx.fillRect(0, 486, 1280, 234);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 40; x < 1280; x += 90) {
    ctx.beginPath(); ctx.moveTo(x, 486); ctx.lineTo(x - 30, 720); ctx.stroke();
  }
  for (let y = 520; y < 720; y += 42) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
  }
  // Moored boat, left.
  ctx.save();
  ctx.translate(205, 466 + Math.sin(t * 1.3) * 3);
  ctx.fillStyle = '#2c1f16';
  ctx.beginPath();
  ctx.moveTo(-110, 0); ctx.lineTo(110, 0); ctx.lineTo(78, 36); ctx.lineTo(-78, 36);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#17110c'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#4a3626'; ctx.fillRect(-4, -104, 7, 104);
  ctx.fillStyle = '#cfc4a8';
  ctx.beginPath(); ctx.moveTo(4, -100); ctx.lineTo(64, -6); ctx.lineTo(4, -6); ctx.closePath(); ctx.fill();
  ctx.restore();
  // Crates, center.
  const crate = (x, y, s) => {
    ctx.fillStyle = '#6b4e2e'; ctx.fillRect(x, y, s, s);
    ctx.strokeStyle = '#3d2b17'; ctx.lineWidth = 3; ctx.strokeRect(x, y, s, s);
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + s, y + s);
    ctx.moveTo(x + s, y); ctx.lineTo(x, y + s);
    ctx.stroke();
  };
  crate(628, 478, 66); crate(696, 478, 66); crate(662, 412, 66);
  if (!state.flags.cratesLooted) {
    ctx.fillStyle = '#c9a24d';
    ctx.fillRect(688, 404, 14, 6);
    glow(ctx, 695, 408, 34, 'rgba(255,220,130,0.8)', 0.5);
  }
  // Rocks and the lighthouse: the focal point.
  drawRocks(ctx, 980, 486, 280);
  drawLighthouseTower(ctx, state, t);
  // Mooring posts.
  ctx.fillStyle = '#241a12';
  ctx.fillRect(356, 500, 12, 44); ctx.fillRect(880, 500, 12, 44);
  // Gulls settling before the storm.
  ctx.strokeStyle = 'rgba(230,235,245,0.75)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 5; i++) {
    const gx = 240 + i * 90 + Math.sin(t * 0.9 + i * 2) * 12;
    const gy = 180 + (i % 3) * 26 + Math.cos(t * 1.2 + i) * 5;
    const flap = Math.sin(t * 6 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(gx - 13, gy + flap); ctx.quadraticCurveTo(gx - 4, gy - 5, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 5, gx + 13, gy + flap);
    ctx.stroke();
  }
  drawRain(ctx, t, state.flags.lampLit ? 60 : 26, 0, 60, 1280, 640, 0.16);
}

export function paintInterior(ctx, state, t) {
  // Stone room lit by a candle.
  ctx.fillStyle = verticalGradient(ctx, 0, 720, [[0, '#2a2f3a'], [1, '#171b24']]);
  ctx.fillRect(0, 0, 1280, 720);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let y = 90; y < 480; y += 54) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }
  for (let row = 0; row < 8; row++) {
    for (let x = (row % 2) * 60; x < 1280; x += 120) {
      ctx.beginPath(); ctx.moveTo(x, 90 + row * 54); ctx.lineTo(x, 144 + row * 54); ctx.stroke();
    }
  }
  // Floorboards.
  ctx.fillStyle = verticalGradient(ctx, 480, 720, [[0, '#3a2c1e'], [1, '#20170f']]);
  ctx.fillRect(0, 480, 1280, 240);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  for (let x = 60; x < 1280; x += 110) { ctx.beginPath(); ctx.moveTo(x, 480); ctx.lineTo(x - 24, 720); ctx.stroke(); }
  // Storm window above the chest.
  ctx.save();
  ctx.beginPath(); ctx.rect(560, 110, 240, 190); ctx.clip();
  ctx.fillStyle = '#101c2c'; ctx.fillRect(560, 110, 240, 190);
  drawSea(ctx, t, 238, 300, true);
  ctx.fillStyle = '#1a2438';
  ctx.beginPath();
  ctx.moveTo(560, 238); ctx.lineTo(640, 222); ctx.lineTo(720, 234); ctx.lineTo(800, 226);
  ctx.lineTo(800, 244); ctx.lineTo(560, 244); ctx.closePath(); ctx.fill();
  drawRain(ctx, t, 40, 564, 114, 796, 296, 0.4);
  ctx.restore();
  ctx.strokeStyle = '#0d0f14'; ctx.lineWidth = 8; ctx.strokeRect(560, 110, 240, 190);
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(680, 110); ctx.lineTo(680, 300); ctx.moveTo(560, 205); ctx.lineTo(800, 205); ctx.stroke();
  // Exit door, left.
  ctx.fillStyle = '#3a2a1c'; ctx.fillRect(64, 336, 102, 210);
  ctx.strokeStyle = '#17110c'; ctx.lineWidth = 4; ctx.strokeRect(64, 336, 102, 210);
  ctx.fillStyle = '#c9a24d'; ctx.beginPath(); ctx.arc(150, 442, 5, 0, Math.PI * 2); ctx.fill();
  // Lectern with the logbook.
  ctx.fillStyle = '#2c1f16';
  ctx.beginPath(); ctx.moveTo(360, 470); ctx.lineTo(386, 470); ctx.lineTo(380, 404); ctx.lineTo(366, 404); ctx.closePath(); ctx.fill();
  ctx.save();
  ctx.translate(373, 392); ctx.rotate(-0.12);
  ctx.fillStyle = '#e6dcc0'; ctx.fillRect(-52, -16, 104, 44);
  ctx.strokeStyle = '#8a7a54'; ctx.lineWidth = 2; ctx.strokeRect(-52, -16, 104, 44);
  ctx.strokeStyle = 'rgba(70,60,40,0.7)';
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-44, -6 + i * 9); ctx.lineTo(44, -6 + i * 9); ctx.stroke(); }
  ctx.restore();
  glow(ctx, 373, 400, 130, 'rgba(255,200,110,0.75)', 0.34 + Math.sin(t * 7) * 0.05);
  // Candle.
  ctx.fillStyle = '#e8e2d2'; ctx.fillRect(300, 448, 10, 26);
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath(); ctx.ellipse(305, 442, 5, 9 + Math.sin(t * 9) * 1.5, 0, 0, Math.PI * 2); ctx.fill();
  // Chest, center.
  ctx.fillStyle = '#4a3320'; ctx.fillRect(548, 452, 174, 92);
  ctx.strokeStyle = '#241a10'; ctx.lineWidth = 4; ctx.strokeRect(548, 452, 174, 92);
  ctx.fillStyle = '#2c2f36';
  ctx.fillRect(548, 452, 174, 16); ctx.fillRect(620, 452, 30, 92);
  if (state.flags.chestOpened) {
    ctx.save();
    ctx.translate(548, 452); ctx.rotate(-0.5);
    ctx.fillStyle = '#5a4028'; ctx.fillRect(0, -26, 174, 26);
    ctx.restore();
    glow(ctx, 635, 460, 90, 'rgba(255,220,130,0.8)', 0.6);
    ctx.fillStyle = '#c9a24d'; ctx.fillRect(612, 438, 46, 10);
  } else {
    ctx.fillStyle = '#c9a24d'; ctx.fillRect(622, 484, 26, 22);
    ctx.fillStyle = '#241a10'; ctx.beginPath(); ctx.arc(635, 495, 4, 0, Math.PI * 2); ctx.fill();
  }
  // Shelf with the matchbox.
  ctx.fillStyle = '#3a2a1c'; ctx.fillRect(796, 384, 188, 14);
  ctx.fillRect(810, 398, 12, 34); ctx.fillRect(958, 398, 12, 34);
  ctx.fillStyle = '#5a4630'; ctx.fillRect(820, 348, 26, 36);
  ctx.fillStyle = '#31435e'; ctx.fillRect(852, 356, 20, 28);
  ctx.fillStyle = '#6b4e2e'; ctx.fillRect(920, 344, 44, 40);
  if (!state.flags.matchboxTaken) {
    ctx.fillStyle = '#b8452f'; ctx.fillRect(880, 366, 30, 18);
    ctx.fillStyle = '#e6dcc0'; ctx.fillRect(880, 372, 30, 5);
    glow(ctx, 895, 375, 40, 'rgba(255,190,110,0.8)', 0.5);
  }
  // Stairs up, right.
  ctx.fillStyle = '#33415a';
  for (let i = 0; i < 6; i++) ctx.fillRect(1064 + i * 26, 500 - i * 44, 156 - i * 26, 20);
  ctx.fillStyle = 'rgba(255,220,150,0.35)';
  for (let i = 0; i < 6; i++) ctx.fillRect(1064 + i * 26, 500 - i * 44, 156 - i * 26, 4);
  ctx.strokeStyle = '#141a26'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(1064, 492); ctx.lineTo(1216, 252); ctx.stroke();
  glow(ctx, 640, 420, 520, 'rgba(255,190,110,0.20)', 0.5);
}

export function paintLampRoom(ctx, state, t) {
  const lit = state.flags.lampLit;
  // Night sky and sea through the glass.
  ctx.fillStyle = verticalGradient(ctx, 0, 720, [[0, '#0d1526'], [0.5, '#16283e'], [1, '#0a1624']]);
  ctx.fillRect(0, 0, 1280, 720);
  drawSea(ctx, t, 330, 540, true);
  // Rocks below and the ship approaching them.
  drawRocks(ctx, 880, 470, 330);
  const shipX = state.frozen ? 1000 : 1000 + Math.sin(t * 0.4) * 10;
  drawShip(ctx, shipX, 420, 0.9, lit);
  // Glass panes and rain.
  ctx.strokeStyle = 'rgba(160,190,225,0.28)';
  ctx.lineWidth = 5;
  for (let x = 0; x <= 1280; x += 256) { ctx.beginPath(); ctx.moveTo(x, 60); ctx.lineTo(x, 540); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, 300); ctx.lineTo(1280, 300); ctx.stroke();
  drawRain(ctx, t, 90, 0, 60, 1280, 540, 0.3);
  // Floor.
  ctx.fillStyle = verticalGradient(ctx, 540, 720, [[0, '#2e2620'], [1, '#181310']]);
  ctx.fillRect(0, 540, 1280, 180);
  // Stairs down, left.
  ctx.fillStyle = '#33415a';
  for (let i = 0; i < 5; i++) ctx.fillRect(66, 500 + i * 22, 120 - i * 12, 16);
  ctx.fillStyle = 'rgba(255,220,150,0.3)';
  for (let i = 0; i < 5; i++) ctx.fillRect(66, 500 + i * 22, 120 - i * 12, 3);
  // The great lamp apparatus.
  const cx = 640, cy = 330;
  ctx.fillStyle = '#1c2432';
  ctx.fillRect(cx - 16, 430, 32, 120);
  ctx.beginPath(); ctx.moveTo(cx - 90, 550); ctx.lineTo(cx + 90, 550); ctx.lineTo(cx + 60, 520); ctx.lineTo(cx - 60, 520); ctx.closePath(); ctx.fill();
  // Brass housing.
  ctx.fillStyle = '#8a6a2f';
  ctx.beginPath(); ctx.arc(cx, cy, 108, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6e5526';
  ctx.beginPath(); ctx.arc(cx, cy, 92, 0, Math.PI * 2); ctx.fill();
  // Lens rings.
  for (let r = 78; r >= 30; r -= 16) {
    ctx.strokeStyle = lit ? 'rgba(255,233,168,0.9)' : 'rgba(150,170,200,0.5)';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = lit ? '#fff3c4' : '#31435e';
  ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.fill();
  if (lit) {
    glow(ctx, cx, cy, 300, 'rgba(255,220,130,0.9)', 0.85);
    // Beam sweeping onto the ship.
    const angle = state.frozen ? 0.22 : 0.22 + Math.sin(t * 0.8) * 0.16;
    ctx.save();
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * 760, cy + Math.sin(angle) * 760 - 90);
    ctx.lineTo(cx + Math.cos(angle) * 760, cy + Math.sin(angle) * 760 + 90);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.18;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx - Math.cos(angle) * 760, cy - Math.sin(angle) * 760 - 90);
    ctx.lineTo(cx - Math.cos(angle) * 760, cy - Math.sin(angle) * 760 + 90);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    glow(ctx, shipX, 420, 120, 'rgba(255,230,160,0.8)', 0.55);
  }
  // Crank socket and oil tank state.
  ctx.fillStyle = '#2c2f36';
  ctx.fillRect(cx + 96, cy + 40, 26, 26);
  if (state.flags.crankFitted) {
    ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 7;
    const a = state.flags.windCount * 1.1;
    ctx.beginPath();
    ctx.moveTo(cx + 109, cy + 53);
    ctx.lineTo(cx + 109 + Math.cos(a) * 34, cy + 53 + Math.sin(a) * 34);
    ctx.stroke();
  }
  ctx.fillStyle = state.flags.lampOiled ? '#7a5a24' : '#3a3f48';
  ctx.fillRect(cx - 130, cy + 60, 30, 52);
  ctx.strokeStyle = '#14181f'; ctx.lineWidth = 3; ctx.strokeRect(cx - 130, cy + 60, 30, 52);
  // Feed pipe from the tank into the housing, and a stand under the tank.
  ctx.strokeStyle = '#8a6a2f'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(cx - 100, cy + 74); ctx.lineTo(cx - 78, cy + 52); ctx.stroke();
  ctx.fillStyle = '#1c2432';
  ctx.fillRect(cx - 126, cy + 112, 8, 34); ctx.fillRect(cx - 112, cy + 112, 8, 34);
}

export const PAINTERS = {
  harbor: paintHarbor,
  interior: paintInterior,
  lamp: paintLampRoom,
};

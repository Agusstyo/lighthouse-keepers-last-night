// Characters: the keeper and Ferran, drawn as readable silhouettes with
// one strong color each — the keeper's yellow oilskin, Ferran's lantern.

export function drawKeeper(ctx, x, y, facing, step, walking) {
  const bob = walking ? Math.abs(Math.sin(step * 9)) * 4 : Math.sin(step * 2) * 1;
  const legSwing = walking ? Math.sin(step * 9) * 10 : 0;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 4 + bob, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Legs and boots.
  ctx.strokeStyle = '#26304a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(-6 + legSwing, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(6 - legSwing, -6); ctx.stroke();
  ctx.fillStyle = '#17110c';
  ctx.fillRect(-12 + legSwing, -9, 15, 7);
  ctx.fillRect(0 - legSwing, -9, 15, 7);
  // Yellow oilskin coat.
  ctx.fillStyle = '#e8b93c';
  ctx.beginPath();
  ctx.moveTo(-17, -58); ctx.lineTo(-13, -112); ctx.lineTo(13, -112); ctx.lineTo(17, -58);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#9a7a1e'; ctx.lineWidth = 2; ctx.stroke();
  // Arm.
  ctx.strokeStyle = '#d9a92e'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(10, -104); ctx.lineTo(20, -70 + (walking ? -legSwing * 0.5 : 0)); ctx.stroke();
  // Coat buttons and a satchel strap.
  ctx.fillStyle = '#9a7a1e';
  ctx.beginPath(); ctx.arc(4, -96, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(4, -84, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6b4e2e'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-12, -108); ctx.lineTo(14, -66); ctx.stroke();
  // Head and sou'wester hat.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath(); ctx.arc(2, -124, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9972a';
  ctx.beginPath(); ctx.ellipse(2, -132, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-8, -146, 20, 14);
  ctx.restore();
}

export function drawFerryman(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 4, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Legs.
  ctx.strokeStyle = '#1f2735'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(-8, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(9, -6); ctx.stroke();
  // Long dark coat, rim-lit by his own lantern so he reads at dusk.
  ctx.fillStyle = '#41597e';
  ctx.beginPath();
  ctx.moveTo(-18, -50); ctx.lineTo(-14, -114); ctx.lineTo(14, -114); ctx.lineTo(18, -50);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#182438'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,217,119,0.85)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-15, -110); ctx.lineTo(-17, -56); ctx.stroke();
  // Scarf.
  ctx.fillStyle = '#9c3d34';
  ctx.fillRect(-11, -118, 22, 9);
  ctx.fillRect(4, -109, 7, 22);
  // Head, beard and flat cap.
  ctx.fillStyle = '#dbb28c';
  ctx.beginPath(); ctx.arc(0, -126, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#cfcfcf';
  ctx.beginPath(); ctx.ellipse(2, -116, 9, 10, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#22314a';
  ctx.beginPath(); ctx.ellipse(0, -136, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-11, -144, 22, 9);
  // Raised lantern arm.
  ctx.strokeStyle = '#2a3a56'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-12, -106); ctx.lineTo(-30, -82); ctx.stroke();
  const flicker = 0.75 + Math.sin(t * 8) * 0.08;
  const g = ctx.createRadialGradient(-34, -72, 0, -34, -72, 90);
  g.addColorStop(0, 'rgba(255,210,120,0.9)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.globalAlpha = flicker; ctx.fillStyle = g;
  ctx.fillRect(-124, -162, 180, 180); ctx.restore();
  ctx.strokeStyle = '#14181f'; ctx.lineWidth = 3;
  ctx.strokeRect(-43, -84, 18, 24);
  ctx.fillStyle = '#ffd977'; ctx.fillRect(-40, -80, 12, 16);
  ctx.restore();
}

export function drawPortrait(ctx, who, x, y, size) {
  ctx.save();
  ctx.fillStyle = '#141c2c';
  ctx.fillRect(x, y, size, size);
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 2;
  ctx.strokeRect(x, y, size, size);
  ctx.beginPath(); ctx.rect(x, y, size, size); ctx.clip();
  ctx.translate(x + size / 2, y + size * 0.92);
  const s = size / 90;
  ctx.scale(s, s);
  if (who === 'Ferran') {
    ctx.fillStyle = '#31435e';
    ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-20, -52); ctx.lineTo(20, -52); ctx.lineTo(26, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9c3d34'; ctx.fillRect(-14, -56, 28, 9);
    ctx.fillStyle = '#dbb28c'; ctx.beginPath(); ctx.arc(0, -66, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#cfcfcf'; ctx.beginPath(); ctx.ellipse(2, -54, 11, 12, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#22314a';
    ctx.beginPath(); ctx.ellipse(0, -79, 19, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-13, -88, 26, 10);
  } else {
    ctx.fillStyle = '#e8b93c';
    ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-20, -52); ctx.lineTo(20, -52); ctx.lineTo(26, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8c39a'; ctx.beginPath(); ctx.arc(0, -66, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c9972a';
    ctx.beginPath(); ctx.ellipse(0, -76, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-12, -90, 24, 15);
  }
  ctx.restore();
}

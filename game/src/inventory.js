// Inventory: item definitions, their little painted glyphs, the satchel
// strip along the bottom, and the rules for using one thing on another.

export const ITEMS = {
  brassKey: {
    name: 'Brass Key',
    describe: 'A heavy brass key, warm from the crate. Cut for the lighthouse door.',
  },
  oilCan: {
    name: 'Oil Can',
    describe: 'A full can of lamp oil. It sloshes, reassuringly.',
  },
  crank: {
    name: 'Crank Handle',
    describe: 'Marta\u2019s spare crank, oiled and wrapped. It fits the lamp\u2019s socket.',
  },
  matchbox: {
    name: 'Matchbox',
    describe: 'Dry matches, kept high on the shelf. One good strike is all the lamp needs.',
  },
};

export const INVENTORY_BAR = { x: 0, y: 648, w: 1280, h: 72, slot: 76, slotY: 656 };

export function describeItem(itemId) {
  return ITEMS[itemId]?.describe ?? '';
}

export function inventorySlotAt(state, x, y) {
  const bar = INVENTORY_BAR;
  if (y < bar.slotY || y > bar.slotY + 56) return null;
  const startX = 24;
  const idx = Math.floor((x - startX) / (bar.slot + 10));
  if (idx < 0 || idx >= state.inventory.length) return null;
  const sx = startX + idx * (bar.slot + 10);
  if (x < sx || x > sx + bar.slot) return null;
  return state.inventory[idx];
}

function drawGlyph(ctx, itemId, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = 3;
  if (itemId === 'brassKey') {
    ctx.strokeStyle = '#e3b959'; ctx.fillStyle = '#e3b959';
    ctx.beginPath(); ctx.arc(-9, 0, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(17, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(11, 8); ctx.moveTo(17, 0); ctx.lineTo(17, 10); ctx.stroke();
  } else if (itemId === 'oilCan') {
    ctx.fillStyle = '#7a8a99';
    ctx.beginPath();
    ctx.moveTo(-13, 14); ctx.lineTo(-9, -6); ctx.lineTo(9, -6); ctx.lineTo(13, 14);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7a8a99';
    ctx.beginPath(); ctx.moveTo(9, -6); ctx.lineTo(20, -16); ctx.stroke();
    ctx.fillStyle = '#c9a24d'; ctx.fillRect(-4, -13, 8, 7);
  } else if (itemId === 'crank') {
    ctx.strokeStyle = '#c9a24d';
    ctx.beginPath();
    ctx.moveTo(-16, 12); ctx.lineTo(2, 12); ctx.lineTo(2, -6); ctx.lineTo(16, -6);
    ctx.stroke();
    ctx.fillStyle = '#8a6a2f';
    ctx.beginPath(); ctx.arc(-16, 12, 5, 0, Math.PI * 2); ctx.fill();
  } else if (itemId === 'matchbox') {
    ctx.fillStyle = '#b8452f'; ctx.fillRect(-17, -10, 34, 20);
    ctx.fillStyle = '#e6dcc0'; ctx.fillRect(-17, -3, 34, 6);
    ctx.strokeStyle = '#e6dcc0';
    ctx.beginPath(); ctx.moveTo(6, -14); ctx.lineTo(14, -22); ctx.stroke();
    ctx.fillStyle = '#ffb84d';
    ctx.beginPath(); ctx.arc(15, -23, 3.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawInventoryBar(ctx, state, hoverItem) {
  const bar = INVENTORY_BAR;
  ctx.fillStyle = 'rgba(10,14,24,0.92)';
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  ctx.strokeStyle = 'rgba(201,162,77,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, bar.y); ctx.lineTo(1280, bar.y); ctx.stroke();
  ctx.fillStyle = '#cbbd93';
  ctx.font = '600 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('SATCHEL', 24, bar.y + 18);
  if (state.inventory.length === 0) {
    ctx.fillStyle = '#7d8698';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('Empty — for now.', 24, bar.slotY + 30);
  }
  state.inventory.forEach((itemId, i) => {
    const sx = 24 + i * (bar.slot + 10);
    const selected = state.selected === itemId;
    const hovered = hoverItem === itemId;
    ctx.fillStyle = selected ? '#3a2f14' : hovered ? '#1d2638' : '#141c2c';
    ctx.fillRect(sx, bar.slotY, bar.slot, 56);
    ctx.strokeStyle = selected ? '#ffd977' : '#3c4a63';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.strokeRect(sx, bar.slotY, bar.slot, 56);
    drawGlyph(ctx, itemId, sx + bar.slot / 2, bar.slotY + 24);
    ctx.fillStyle = selected ? '#ffd977' : '#d9d3c4';
    ctx.font = '600 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[itemId].name, sx + bar.slot / 2, bar.slotY + 50);
  });
  // Right-hand hint about how using things works.
  ctx.fillStyle = '#7d8698';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(state.selected
    ? `Using: ${ITEMS[state.selected].name} — click where to use it`
    : 'Click an object, then click where to use it', 1256, bar.y + 44);
}

// Which item each hotspot wants, stage by stage. Returns the item id the
// hotspot accepts right now, or null when a plain click is the answer.
export function wantedItem(state, hotspotId) {
  const f = state.flags;
  if (hotspotId === 'door' && !f.doorUnlocked) return 'brassKey';
  if (hotspotId === 'lamp') {
    if (!f.crankFitted) return 'crank';
    if (!f.lampOiled) return 'oilCan';
    if (f.windCount < 3) return null;
    if (!f.lampLit) return 'matchbox';
  }
  return null;
}

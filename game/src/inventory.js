// The inventory: what Wren carries, drawn as little vector icons in the strip
// along the bottom of the screen. Click an item to hold it up, click it again
// to put it away, then click a hotspot to use it there.
import { INVENTORY, PALETTE } from './config.js';
import { roundRect } from './dialogue.js';

export const ITEMS = {
  brassKey: { name: 'Brass Key', blurb: 'Warm from the flowerpot. It smells faintly of soil and secrets.' },
  cogwheel: { name: 'Cogwheel', blurb: 'A gear the size of a plum, its teeth still sharp.' },
  oilCan: { name: 'Oil Can', blurb: 'Master Aldous’s oil can. It sloshes, patiently.' },
  moonpetal: { name: 'Moonpetal', blurb: 'A flower that drank the moonlight. It glows silver-sweet.' },
  crankHandle: { name: 'Crank Handle', blurb: 'Brass, square-socketed, and heavier than it looks.' },
};

export function drawItemIcon(ctx, id, cx, cy, size) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 64;
  ctx.scale(s, s);
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (id === 'brassKey') drawBrassKey(ctx);
  else if (id === 'cogwheel') drawCogwheel(ctx);
  else if (id === 'oilCan') drawOilCan(ctx);
  else if (id === 'moonpetal') drawMoonpetal(ctx);
  else if (id === 'crankHandle') drawCrankHandle(ctx);
  ctx.restore();
}

function drawBrassKey(ctx) {
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.fillStyle = PALETTE.brassLight;
  // Bow (the round end you hold).
  ctx.beginPath();
  ctx.arc(-14, 0, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-14, 0, 5, 0, Math.PI * 2);
  ctx.stroke();
  // Shaft and teeth.
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.lineTo(24, 0);
  ctx.moveTo(16, 0);
  ctx.lineTo(16, 9);
  ctx.moveTo(23, 0);
  ctx.lineTo(23, 12);
  ctx.stroke();
}

function drawCogwheel(ctx) {
  ctx.fillStyle = PALETTE.brass;
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.beginPath();
  // Eight teeth around a brass disc.
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const x1 = Math.cos(a - 0.16) * 17;
    const y1 = Math.sin(a - 0.16) * 17;
    const x2 = Math.cos(a + 0.16) * 17;
    const y2 = Math.sin(a + 0.16) * 17;
    const x3 = Math.cos(a + 0.1) * 24;
    const y3 = Math.sin(a + 0.1) * 24;
    const x4 = Math.cos(a - 0.1) * 24;
    const y4 = Math.sin(a - 0.1) * 24;
    ctx.moveTo(x1, y1);
    ctx.lineTo(x4, y4);
    ctx.lineTo(x3, y3);
    ctx.lineTo(x2, y2);
  }
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#2b2118';
  ctx.fill();
}

function drawOilCan(ctx) {
  ctx.fillStyle = '#7d8a99';
  ctx.strokeStyle = '#3d4652';
  // Body.
  ctx.beginPath();
  ctx.moveTo(-16, -6);
  ctx.lineTo(6, -6);
  ctx.lineTo(12, 4);
  ctx.lineTo(12, 18);
  ctx.lineTo(-16, 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Spout.
  ctx.beginPath();
  ctx.moveTo(6, -4);
  ctx.lineTo(22, -18);
  ctx.lineTo(25, -14);
  ctx.lineTo(12, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Handle and a drop of oil.
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.quadraticCurveTo(-20, -18, -6, -14);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(26, -22, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawMoonpetal(ctx) {
  ctx.fillStyle = PALETTE.petal;
  ctx.strokeStyle = '#8f7fd6';
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * 10, Math.sin(a) * 10, 9, 6, a, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.stroke();
}

function drawCrankHandle(ctx) {
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.fillStyle = PALETTE.brass;
  // Square socket.
  ctx.fillRect(-24, -8, 14, 16);
  ctx.strokeRect(-24, -8, 14, 16);
  // Arm.
  ctx.beginPath();
  ctx.moveTo(-10, 0);
  ctx.lineTo(14, 0);
  ctx.lineWidth = 7;
  ctx.strokeStyle = PALETTE.brass;
  ctx.stroke();
  // Grip.
  ctx.fillStyle = PALETTE.wood;
  ctx.beginPath();
  ctx.arc(18, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2.5;
  ctx.stroke();
}

export function inventorySlotAt(x, y, count) {
  if (y < INVENTORY.top + 14 || y > INVENTORY.top + INVENTORY.height - 14) return -1;
  for (let i = 0; i < count; i += 1) {
    const sx = INVENTORY.firstSlotX + i * (INVENTORY.slotSize + INVENTORY.slotGap);
    if (x >= sx && x <= sx + INVENTORY.slotSize) return i;
  }
  return -1;
}

export function drawInventory(ctx, state, time, muted) {
  ctx.save();
  // The wooden strip.
  ctx.fillStyle = PALETTE.hudBar;
  ctx.fillRect(0, INVENTORY.top, 1280, INVENTORY.height);
  ctx.fillStyle = 'rgba(217,164,65,0.35)';
  ctx.fillRect(0, INVENTORY.top, 1280, 2);

  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillStyle = '#c9a86a';
  ctx.fillText('POCKETS', INVENTORY.firstSlotX, INVENTORY.top + 12 + 2);

  state.inventory.forEach((id, i) => {
    const sx = INVENTORY.firstSlotX + i * (INVENTORY.slotSize + INVENTORY.slotGap);
    const sy = INVENTORY.top + 24;
    const selected = state.selectedItem === id;
    ctx.fillStyle = selected ? '#5a4020' : '#3a2a18';
    roundRect(ctx, sx, sy, INVENTORY.slotSize, INVENTORY.slotSize, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.brassLight : '#6b4a2e';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, sx, sy, INVENTORY.slotSize, INVENTORY.slotSize, 10);
    ctx.stroke();
    drawItemIcon(ctx, id, sx + INVENTORY.slotSize / 2, sy + INVENTORY.slotSize / 2, 52);
    if (selected) {
      const bob = Math.sin(time * 4) * 2;
      ctx.font = 'bold 11px Georgia, serif';
      ctx.fillStyle = PALETTE.brassLight;
      ctx.fillText('in hand', sx + 8, sy + INVENTORY.slotSize - 6 + bob * 0);
    }
  });

  // The selected item's name, so the player always knows what they are holding.
  if (state.selectedItem) {
    const item = ITEMS[state.selectedItem];
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillStyle = PALETTE.parchment;
    ctx.fillText(`Holding: ${item.name} — ${item.blurb}`, 420, INVENTORY.top + 62);
  } else if (state.inventory.length === 0) {
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillStyle = '#8a7a5c';
    ctx.fillText('Your pockets are empty. Click things in the world to pick them up.', 420, INVENTORY.top + 62);
  }

  // Sound toggle, top-right of the strip.
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#c9a86a';
  ctx.fillText(muted ? 'Sound: off (M)' : 'Sound: on (M)', 1180, INVENTORY.top + 62);
  ctx.restore();
}

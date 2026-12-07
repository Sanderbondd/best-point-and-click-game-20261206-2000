// Everything the player sees: the painted rooms, Wren, Bramble, the glints that
// say "this answers back", and the HUD. All art is drawn with canvas paths and
// gradients — no image files, no network, nothing borrowed.
import { PALETTE, VIEW } from './config.js';
import { SCENES } from './scenes.js';
import { drawDialogue, roundRect } from './dialogue.js';
import { drawInventory } from './inventory.js';
import { currentObjective, storyProgress } from './state.js';

export function drawGame(ctx, state, dialogue, hover, time) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (state.screen === 'title') {
    drawTitle(ctx, time);
    return;
  }
  if (state.screen === 'won') {
    drawWon(ctx, state, time);
    return;
  }
  drawPlay(ctx, state, dialogue, hover, time);
}

function drawPlay(ctx, state, dialogue, hover, time) {
  paintSceneBackground(ctx, state, time);
  drawGlints(ctx, state, time, hover);
  if (state.scene === 'garden') drawOwl(ctx, state, time);
  drawWren(ctx, state, time);
  drawObjective(ctx, state);
  drawSceneName(ctx, state);
  drawDialogue(ctx, dialogue, time);
  drawInventory(ctx, state, time, state.muted);
  if (hover?.hotspot) drawHoverLabel(ctx, hover);
}

export function paintSceneBackground(ctx, state, time) {
  if (state.scene === 'workshop') paintWorkshop(ctx, time);
  else if (state.scene === 'garden') paintGarden(ctx, state, time);
  else if (state.scene === 'tower') paintTower(ctx, state, time);
}

// ---------------------------------------------------------------- workshop

function paintWorkshop(ctx, time) {
  // Warm plaster wall and wooden floor.
  let g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, '#8a6238');
  g.addColorStop(1, '#6b4a2e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 560);
  g = ctx.createLinearGradient(0, 560, 0, 700);
  g.addColorStop(0, '#7a5230');
  g.addColorStop(1, '#4a3220');
  ctx.fillStyle = g;
  ctx.fillRect(0, 560, 1280, 140);
  // Floor planks.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 580; y < 700; y += 30) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  // Wainscot line.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(0, 540, 1280, 20);

  drawWindow(ctx, 120, 170, 130, 170, time);
  drawPortrait(ctx, 1055, 180, 110, 130, time);
  drawShelfWithOilCan(ctx, 900, 300);
  drawDesk(ctx, 600, 470);
  drawStoolWithPot(ctx, 240, 520);
  drawRug(ctx, 520, 668);
  drawDoor(ctx, 1120, 330, 120, 310);
  drawHangingLamp(ctx, 640, 0, time);
}

function drawWindow(ctx, x, y, w, h, time) {
  ctx.save();
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(x - 8, y - 8, w + 16, h + 16);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#101736');
  g.addColorStop(1, '#2b3a6b');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  // Moon and stars through the glass.
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(x + w - 34, y + 36, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 8; i += 1) {
    const sx = x + 12 + ((i * 37) % (w - 24));
    const sy = y + 14 + ((i * 53) % (h - 28));
    ctx.globalAlpha = 0.5 + 0.5 * Math.sin(time * 1.5 + i);
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  ctx.restore();
}

function drawPortrait(ctx, x, y, w, h, time) {
  ctx.save();
  ctx.fillStyle = PALETTE.brassDark;
  roundRect(ctx, x - 6, y - 6, w + 12, h + 12, 8);
  ctx.fill();
  ctx.fillStyle = '#3d5a80';
  ctx.fillRect(x, y, w, h);
  // Master Aldous: kind eyes, a clockmaker's cap, a white beard.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2 - 8, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath();
  ctx.moveTo(x + w / 2 - 22, y + h / 2 + 4);
  ctx.quadraticCurveTo(x + w / 2, y + h / 2 + 48, x + w / 2 + 22, y + h / 2 + 4);
  ctx.quadraticCurveTo(x + w / 2, y + h / 2 + 26, x + w / 2 - 22, y + h / 2 + 4);
  ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.beginPath();
  ctx.arc(x + w / 2 - 10, y + h / 2 - 12, 2.5, 0, Math.PI * 2);
  ctx.arc(x + w / 2 + 10, y + h / 2 - 12, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b4a2e';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2 - 26, 26, Math.PI, 0);
  ctx.fill();
  ctx.restore();
}

function drawShelfWithOilCan(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 70, y + 24, 150, 10);
  ctx.fillStyle = '#7d8a99';
  ctx.strokeStyle = '#3d4652';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 24, y + 24);
  ctx.lineTo(x + 8, y + 24);
  ctx.lineTo(x + 16, y + 8);
  ctx.lineTo(x + 16, y - 8);
  ctx.lineTo(x - 24, y - 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 8, y - 4);
  ctx.lineTo(x + 30, y - 22);
  ctx.lineTo(x + 34, y - 17);
  ctx.lineTo(x + 16, y + 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // A brass gear paperweight beside it.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x + 52, y + 14, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.stroke();
  ctx.restore();
}

function drawDesk(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x, y, 210, 16);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + 8, y + 16, 194, 120);
  // The drawer front, with its brass keyhole.
  ctx.fillStyle = '#8a6238';
  ctx.fillRect(x + 20, y + 30, 170, 62);
  ctx.strokeStyle = '#3d2a16';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 20, y + 30, 170, 62);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x + 105, y + 52, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x + 102, y + 56, 6, 12);
  // Papers and a quill on the desk.
  ctx.fillStyle = PALETTE.parchment;
  ctx.save();
  ctx.translate(x + 40, y - 6);
  ctx.rotate(-0.08);
  ctx.fillRect(0, 0, 56, 40);
  ctx.restore();
  ctx.strokeStyle = '#2b2118';
  ctx.beginPath();
  ctx.moveTo(x + 150, y - 2);
  ctx.quadraticCurveTo(x + 170, y - 18, x + 186, y - 8);
  ctx.stroke();
  ctx.restore();
}

function drawStoolWithPot(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 45, y, 90, 12);
  ctx.fillRect(x - 40, y + 12, 10, 108);
  ctx.fillRect(x + 30, y + 12, 10, 108);
  // The flowerpot, terracotta, with a sleepy fern.
  ctx.fillStyle = '#b45a32';
  ctx.beginPath();
  ctx.moveTo(x - 28, y - 34);
  ctx.lineTo(x + 28, y - 34);
  ctx.lineTo(x + 20, y + 2);
  ctx.lineTo(x - 20, y + 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a3d1f';
  ctx.fillRect(x - 32, y - 42, 64, 10);
  ctx.strokeStyle = '#4a7a3a';
  ctx.lineWidth = 3;
  for (const [dx, bend] of [[-14, -18], [-5, -26], [6, -24], [15, -16]]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y - 40);
    ctx.quadraticCurveTo(x + dx + bend * 0.4, y - 62, x + dx + bend, y - 74);
    ctx.stroke();
  }
  ctx.restore();
}

function drawRug(ctx, cx, cy) {
  ctx.save();
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 150, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a8543f';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 120, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 60, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDoor(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = '#3d2a16';
  ctx.fillRect(x - 6, y - 6, w + 12, h + 6);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#3d2a16';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 12, y + 14, w - 24, h / 2 - 24);
  ctx.strokeRect(x + 12, y + h / 2 + 10, w - 24, h / 2 - 24);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x + w - 22, y + h / 2, 8, 0, Math.PI * 2);
  ctx.fill();
  // A sliver of moonlight under the door.
  ctx.fillStyle = 'rgba(200,215,255,0.5)';
  ctx.fillRect(x + 8, y + h - 2, w - 16, 3);
  ctx.restore();
}

function drawHangingLamp(ctx, x, y, time) {
  ctx.save();
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, 70);
  ctx.stroke();
  const flicker = 0.85 + 0.15 * Math.sin(time * 7) * Math.sin(time * 3.1);
  const glow = ctx.createRadialGradient(x, 96, 4, x, 96, 130);
  glow.addColorStop(0, `rgba(242,201,107,${0.5 * flicker})`);
  glow.addColorStop(1, 'rgba(242,201,107,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 130, 0, 260, 240);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.moveTo(x - 26, 70);
  ctx.lineTo(x + 26, 70);
  ctx.lineTo(x + 14, 100);
  ctx.lineTo(x - 14, 100);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = `rgba(246,234,208,${flicker})`;
  ctx.beginPath();
  ctx.arc(x, 96, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- garden

function paintGarden(ctx, state, time) {
  let g = ctx.createLinearGradient(0, 0, 0, 700);
  g.addColorStop(0, PALETTE.nightSkyTop);
  g.addColorStop(0.6, PALETTE.nightSkyBottom);
  g.addColorStop(1, '#3d4a7a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 700);
  drawStars(ctx, time);
  // The moon.
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(150, 110, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  ctx.beginPath();
  ctx.arc(136, 100, 9, 0, Math.PI * 2);
  ctx.arc(164, 122, 7, 0, Math.PI * 2);
  ctx.fill();
  // Distant hedge and trees.
  ctx.fillStyle = '#1c2a4a';
  ctx.beginPath();
  ctx.moveTo(0, 480);
  for (let x = 0; x <= 1280; x += 80) {
    ctx.quadraticCurveTo(x + 40, 430 + ((x / 80) % 2) * 24, x + 80, 480);
  }
  ctx.lineTo(1280, 560);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();

  drawTower(ctx, state, time);
  drawFlowerbed(ctx, state, time);
  drawSundial(ctx, 130, 540);
  drawOwlBranch(ctx);
  drawGate(ctx, 1120, 400, 120, 240);
  drawStonePath(ctx);
  // Grass.
  g = ctx.createLinearGradient(0, 560, 0, 700);
  g.addColorStop(0, '#233d2e');
  g.addColorStop(1, '#16241a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 560, 1280, 140);
  drawFireflies(ctx, state, time);
}

function drawStars(ctx, time) {
  ctx.save();
  for (let i = 0; i < 70; i += 1) {
    const x = (i * 167) % 1280;
    const y = (i * 89) % 380;
    ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(time * 0.8 + i * 1.7));
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.restore();
}

function drawTower(ctx, state, time) {
  ctx.save();
  // Stone tower body.
  const g = ctx.createLinearGradient(535, 0, 745, 0);
  g.addColorStop(0, '#5a5f7a');
  g.addColorStop(0.5, '#7a7f9e');
  g.addColorStop(1, '#4a4f6a');
  ctx.fillStyle = g;
  ctx.fillRect(535, 60, 210, 580);
  // Stone courses.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 110; y < 640; y += 52) {
    ctx.beginPath();
    ctx.moveTo(535, y);
    ctx.lineTo(745, y);
    ctx.stroke();
  }
  // Roof.
  ctx.fillStyle = '#3d3a5c';
  ctx.beginPath();
  ctx.moveTo(520, 62);
  ctx.lineTo(640, 0);
  ctx.lineTo(760, 62);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(640, 8, 6, 0, Math.PI * 2);
  ctx.fill();

  // The clock face, pale as the moon, stuck at midnight.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(640, 235, 108, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6ead0';
  ctx.beginPath();
  ctx.arc(640, 235, 96, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 3;
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(640 + Math.cos(a) * 82, 235 + Math.sin(a) * 82);
    ctx.lineTo(640 + Math.cos(a) * 92, 235 + Math.sin(a) * 92);
    ctx.stroke();
  }
  // Both hands at twelve — midnight, for a hundred nights.
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(640, 235);
  ctx.lineTo(640, 165);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(640, 235);
  ctx.lineTo(640, 180);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(640, 235, 7, 0, Math.PI * 2);
  ctx.fill();

  // The arched tower door, rusted hinges.
  ctx.fillStyle = '#3d2a16';
  ctx.beginPath();
  ctx.moveTo(585, 640);
  ctx.lineTo(585, 430);
  ctx.quadraticCurveTo(640, 372, 695, 430);
  ctx.lineTo(695, 640);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = state.flags.doorOiled ? '#7a5230' : '#5a4028';
  ctx.beginPath();
  ctx.moveTo(593, 640);
  ctx.lineTo(593, 434);
  ctx.quadraticCurveTo(640, 384, 687, 434);
  ctx.lineTo(687, 640);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a4a2a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(600, 470);
  ctx.lineTo(680, 470);
  ctx.moveTo(600, 540);
  ctx.lineTo(680, 540);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(678, 540, 7, 0, Math.PI * 2);
  ctx.fill();
  if (state.flags.towerOpen) {
    // The door stands open: a wedge of warm dark inside.
    ctx.fillStyle = '#14101c';
    ctx.beginPath();
    ctx.moveTo(640, 640);
    ctx.lineTo(640, 400);
    ctx.quadraticCurveTo(668, 420, 676, 448);
    ctx.lineTo(676, 640);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawFlowerbed(ctx, state, time) {
  ctx.save();
  ctx.fillStyle = '#2e2118';
  ctx.beginPath();
  ctx.ellipse(300, 566, 140, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3d2c1e';
  ctx.beginPath();
  ctx.ellipse(300, 562, 128, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  // Sleeping flowers, and one moonpetal that still glows.
  for (let i = 0; i < 9; i += 1) {
    const x = 190 + i * 27 + ((i % 3) - 1) * 8;
    const y = 546 + ((i * 13) % 30);
    ctx.fillStyle = i % 2 === 0 ? '#5a4a7a' : '#7a4a5a';
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (!state.flags.petalTaken) {
    const glow = 0.6 + 0.4 * Math.sin(time * 2.4);
    const grad = ctx.createRadialGradient(300, 536, 2, 300, 536, 42);
    grad.addColorStop(0, `rgba(167,139,250,${0.55 * glow})`);
    grad.addColorStop(1, 'rgba(167,139,250,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(300, 536, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.petal;
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.ellipse(300 + Math.cos(a) * 8, 536 + Math.sin(a) * 8, 7, 5, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(300, 536, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSundial(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = '#8a8a9e';
  ctx.fillRect(x - 26, y - 30, 52, 30);
  ctx.beginPath();
  ctx.moveTo(x - 34, y);
  ctx.lineTo(x + 34, y);
  ctx.lineTo(x + 26, y - 30);
  ctx.lineTo(x - 26, y - 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9c9d9';
  ctx.beginPath();
  ctx.ellipse(x, y - 32, 34, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - 32);
  ctx.lineTo(x + 14, y - 44);
  ctx.stroke();
  ctx.restore();
}

function drawOwlBranch(ctx) {
  ctx.save();
  ctx.strokeStyle = '#3d2a16';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(890, 380);
  ctx.quadraticCurveTo(1000, 340, 1120, 330);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(980, 352);
  ctx.quadraticCurveTo(1020, 300, 1050, 280);
  ctx.stroke();
  // Leaves.
  ctx.fillStyle = '#2e4a2e';
  for (const [lx, ly] of [[920, 350], [1080, 322], [1120, 340], [960, 330]]) {
    ctx.beginPath();
    ctx.ellipse(lx, ly, 16, 8, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawGate(ctx, x, y, w, h) {
  ctx.save();
  ctx.strokeStyle = '#1e2438';
  ctx.lineWidth = 5;
  for (let i = 0; i <= 4; i += 1) {
    const bx = x + (i * w) / 4;
    ctx.beginPath();
    ctx.moveTo(bx, y);
    ctx.lineTo(bx, y + h);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(x, y + 30);
  ctx.lineTo(x + w, y + 30);
  ctx.moveTo(x, y + h - 40);
  ctx.lineTo(x + w, y + h - 40);
  ctx.stroke();
  ctx.fillStyle = '#1e2438';
  ctx.fillRect(x - 8, y - 10, 10, h + 10);
  ctx.fillRect(x + w - 2, y - 10, 10, h + 10);
  ctx.restore();
}

function drawStonePath(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(180,180,200,0.35)';
  const stones = [[640, 668], [600, 686], [680, 686], [560, 694], [720, 694], [640, 652]];
  for (const [x, y] of stones) {
    ctx.beginPath();
    ctx.ellipse(x, y, 34, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFireflies(ctx, state, time) {
  ctx.save();
  for (const fly of state.fireflies) {
    const x = fly.x + Math.sin(time * fly.speed + fly.phase) * 22;
    const y = fly.y + Math.cos(time * fly.speed * 0.8 + fly.phase) * 12;
    const alpha = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.6 + fly.phase * 2));
    ctx.fillStyle = `rgba(220,255,170,${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, fly.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- tower

function paintTower(ctx, state, time) {
  // Stone walls.
  const g = ctx.createLinearGradient(0, 0, 0, 700);
  g.addColorStop(0, '#3a3f5c');
  g.addColorStop(1, '#232640');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 700);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let y = 60; y < 700; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  for (let y = 60; y < 700; y += 64) {
    const offset = ((y / 64) % 2) * 80;
    for (let x = offset; x < 1280; x += 160) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 64);
      ctx.stroke();
    }
  }
  // Floor.
  ctx.fillStyle = '#2e2a3a';
  ctx.fillRect(0, 560, 1280, 140);

  drawRoundWindow(ctx, 230, 220, time);
  drawStairs(ctx, 60, 420);
  drawMechanism(ctx, state, time);
  drawPendulum(ctx, state, time);
  drawCrankSocket(ctx, state, time);
}

function drawRoundWindow(ctx, cx, cy, time) {
  ctx.save();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(cx, cy, 84, 0, Math.PI * 2);
  ctx.fill();
  const g = ctx.createLinearGradient(cx, cy - 80, cx, cy + 80);
  g.addColorStop(0, '#8a94c9');
  g.addColorStop(1, '#3a3f6b');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, 76, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(cx + 24, cy - 26, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - 76, cy);
  ctx.lineTo(cx + 76, cy);
  ctx.moveTo(cx, cy - 76);
  ctx.lineTo(cx, cy + 76);
  ctx.stroke();
  // A beam of moonlight falling across the floor.
  ctx.fillStyle = 'rgba(180,190,255,0.10)';
  ctx.beginPath();
  ctx.moveTo(cx - 50, cy + 60);
  ctx.lineTo(cx + 50, cy + 60);
  ctx.lineTo(cx + 190, 700);
  ctx.lineTo(cx - 90, 700);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawStairs(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = '#4a4a5e';
  for (let i = 0; i < 5; i += 1) {
    ctx.fillRect(x + i * 10, y + i * 44, 120 - i * 10, 44);
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    ctx.strokeRect(x + i * 10, y + i * 44, 120 - i * 10, 44);
  }
  ctx.restore();
}

function drawGear(ctx, cx, cy, radius, teeth, rotation, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.fillStyle = color;
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < teeth; i += 1) {
    const a = (i / teeth) * Math.PI * 2;
    const a2 = ((i + 0.5) / teeth) * Math.PI * 2;
    const r1 = radius;
    const r2 = radius + 14;
    ctx.moveTo(Math.cos(a - 0.12) * r1, Math.sin(a - 0.12) * r1);
    ctx.lineTo(Math.cos(a - 0.08) * r2, Math.sin(a - 0.08) * r2);
    ctx.lineTo(Math.cos(a + 0.08) * r2, Math.sin(a + 0.08) * r2);
    ctx.lineTo(Math.cos(a + 0.12) * r1, Math.sin(a + 0.12) * r1);
    ctx.lineTo(Math.cos(a2) * r1, Math.sin(a2) * r1);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.82, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.2, 0, Math.PI * 2);
  ctx.fillStyle = '#2b2118';
  ctx.fill();
  ctx.restore();
}

function drawMechanism(ctx, state, time) {
  ctx.save();
  // The brass frame that holds the clock's heart.
  ctx.fillStyle = '#2b2118';
  ctx.beginPath();
  ctx.arc(640, 350, 215, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3a22';
  ctx.beginPath();
  ctx.arc(640, 350, 200, 0, Math.PI * 2);
  ctx.fill();

  const wound = state.flags.clockWound;
  const spin = wound ? time * 0.9 : time * 0.04;
  drawGear(ctx, 590, 310, 78, 10, spin, PALETTE.brass);
  drawGear(ctx, 700, 400, 62, 8, -spin * 1.25, '#c98f2e');
  drawGear(ctx, 690, 260, 44, 8, spin * 1.6, PALETTE.brassLight);

  if (!state.flags.gearInstalled) {
    // The empty socket, gear-shaped, waiting.
    ctx.fillStyle = '#14101c';
    ctx.beginPath();
    ctx.arc(560, 430, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(560, 430, 52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = PALETTE.brassLight;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('a gear belongs here', 505, 505);
  } else {
    drawGear(ctx, 560, 430, 48, 8, -spin * 1.1, state.flags.gearsOiled ? '#e8b64c' : '#9a7a35');
  }

  // Oil sheen when the gears are oiled.
  if (state.flags.gearsOiled) {
    ctx.fillStyle = 'rgba(242,201,107,0.25)';
    ctx.beginPath();
    ctx.arc(640, 350, 190, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPendulum(ctx, state, time) {
  ctx.save();
  // The pendulum hangs from a bracket beside the gear cluster, clear of it.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(398, 288, 64, 12);
  const angle = state.flags.clockWound ? 0.28 * Math.sin(time * 2.4) : 0.16 * Math.sin(time * 1.1);
  ctx.translate(430, 300);
  ctx.rotate(angle);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 140);
  ctx.stroke();
  const g = ctx.createRadialGradient(0, 152, 4, 0, 152, 30);
  g.addColorStop(0, PALETTE.brassLight);
  g.addColorStop(1, PALETTE.brassDark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 152, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCrankSocket(ctx, state, time) {
  ctx.save();
  ctx.fillStyle = '#2b2118';
  ctx.beginPath();
  ctx.arc(930, 520, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(930, 520, 50, 0, Math.PI * 2);
  ctx.fill();
  if (!state.flags.crankAttached) {
    ctx.fillStyle = '#14101c';
    ctx.fillRect(918, 508, 24, 24);
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 2;
    ctx.strokeRect(918, 508, 24, 24);
  } else {
    // The crank handle, seated in the socket.
    const turn = state.flags.clockWound ? time * 1.2 : 0.6;
    ctx.save();
    ctx.translate(930, 520);
    ctx.rotate(turn);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(44, 0);
    ctx.stroke();
    ctx.fillStyle = PALETTE.wood;
    ctx.beginPath();
    ctx.arc(50, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(922, 512, 16, 16);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- characters

function drawWren(ctx, state, time) {
  const p = state.player;
  const x = p.x;
  const y = p.y;
  const bob = p.walking ? Math.abs(Math.sin(p.bobPhase)) * 3 : Math.sin(time * 2) * 0.8;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(p.facing, 1);

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, bob, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  const swing = p.walking ? Math.sin(p.bobPhase) * 6 : 0;
  // Boots.
  ctx.fillStyle = '#3d2a16';
  ctx.fillRect(-14 + swing, -16, 12, 16);
  ctx.fillRect(4 - swing, -16, 12, 16);
  // Teal coat.
  ctx.fillStyle = PALETTE.teal;
  ctx.beginPath();
  ctx.moveTo(-16, -78);
  ctx.quadraticCurveTo(0, -84, 16, -78);
  ctx.lineTo(20, -22);
  ctx.lineTo(-20, -22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.tealDark;
  ctx.fillRect(-20, -30, 40, 6);
  // Buttons.
  ctx.fillStyle = PALETTE.brassLight;
  ctx.beginPath();
  ctx.arc(0, -64, 2.5, 0, Math.PI * 2);
  ctx.arc(0, -50, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Arms.
  ctx.strokeStyle = PALETTE.tealDark;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -70);
  ctx.lineTo(-22, -44 + swing);
  ctx.moveTo(14, -70);
  ctx.lineTo(22, -44 - swing);
  ctx.stroke();
  // Red scarf, trailing behind.
  ctx.fillStyle = PALETTE.scarf;
  ctx.fillRect(-16, -80, 32, 8);
  ctx.beginPath();
  ctx.moveTo(-14, -76);
  ctx.quadraticCurveTo(-34, -72 + Math.sin(time * 3) * 3, -40, -60 + Math.sin(time * 3) * 4);
  ctx.lineTo(-30, -56);
  ctx.quadraticCurveTo(-22, -66, -12, -72);
  ctx.closePath();
  ctx.fill();
  // Head and hair.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -92, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.arc(0, -96, 15, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -110, 7, 0, Math.PI * 2);
  ctx.fill();
  // Face: one eye and a smile, in profile.
  ctx.fillStyle = '#2b2118';
  ctx.beginPath();
  ctx.arc(6, -93, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(6, -87, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

function drawOwl(ctx, state, time) {
  const owl = state.owl;
  const blink = owl.blink > 0 ? 0.15 : 1;
  ctx.save();
  ctx.translate(1010, 300);
  ctx.rotate(owl.tilt * 0.12);
  // Tail and wings.
  ctx.fillStyle = '#6b4a2e';
  ctx.beginPath();
  ctx.moveTo(-14, 34);
  ctx.lineTo(0, 62);
  ctx.lineTo(14, 34);
  ctx.closePath();
  ctx.fill();
  // Body: round, brass-feathered.
  const g = ctx.createRadialGradient(-8, -12, 4, 0, 0, 52);
  g.addColorStop(0, '#a8793f');
  g.addColorStop(1, '#6b4a2e');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, 42, 50, 0, 0, Math.PI * 2);
  ctx.fill();
  // Belly.
  ctx.fillStyle = '#e8d9b0';
  ctx.beginPath();
  ctx.ellipse(0, 14, 26, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ear tufts.
  ctx.fillStyle = '#6b4a2e';
  ctx.beginPath();
  ctx.moveTo(-34, -38);
  ctx.lineTo(-26, -58);
  ctx.lineTo(-16, -40);
  ctx.closePath();
  ctx.moveTo(34, -38);
  ctx.lineTo(26, -58);
  ctx.lineTo(16, -40);
  ctx.closePath();
  ctx.fill();
  // Eyes, wide and amber — they narrow when he blinks.
  for (const ex of [-16, 16]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(ex, -16, 11, 12 * blink, 0, 0, Math.PI * 2);
    ctx.fill();
    if (blink > 0.5) {
      ctx.fillStyle = '#2b2118';
      ctx.beginPath();
      ctx.arc(ex, -16, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2c96b';
      ctx.beginPath();
      ctx.arc(ex, -16, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Beak.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(-6, -6);
  ctx.lineTo(6, -6);
  ctx.lineTo(0, 4);
  ctx.closePath();
  ctx.fill();
  // Feet gripping the branch.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-12, 48);
  ctx.lineTo(-12, 56);
  ctx.moveTo(12, 48);
  ctx.lineTo(12, 56);
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- HUD

function drawGlints(ctx, state, time, hover) {
  const scene = SCENES[state.scene];
  if (!scene) return;
  ctx.save();
  scene.hotspots.forEach((hotspot, i) => {
    const pulse = 0.45 + 0.35 * Math.sin(time * 2.6 + i * 1.3);
    const hovered = hover?.hotspot?.id === hotspot.id;
    const size = hovered ? 16 : 10;
    ctx.fillStyle = `rgba(242,201,107,${hovered ? 1 : pulse})`;
    drawSparkle(ctx, hotspot.glint.x, hotspot.glint.y, size);
    if (hovered) {
      ctx.strokeStyle = 'rgba(242,201,107,0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hotspot.glint.x, hotspot.glint.y, 22, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
  ctx.restore();
}

function drawSparkle(ctx, x, y, size) {
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x + size * 0.22, y - size * 0.22, x + size, y);
  ctx.quadraticCurveTo(x + size * 0.22, y + size * 0.22, x, y + size);
  ctx.quadraticCurveTo(x - size * 0.22, y + size * 0.22, x - size, y);
  ctx.quadraticCurveTo(x - size * 0.22, y - size * 0.22, x, y - size);
  ctx.fill();
}

function drawObjective(ctx, state) {
  ctx.save();
  const text = `✦ ${currentObjective(state)}`;
  ctx.font = '15px Georgia, serif';
  const width = Math.min(560, ctx.measureText(text).width + 32);
  ctx.fillStyle = 'rgba(20,16,28,0.72)';
  roundRect(ctx, 16, 14, width, 34, 17);
  ctx.fill();
  ctx.strokeStyle = 'rgba(217,164,65,0.6)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, 16, 14, width, 34, 17);
  ctx.stroke();
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillText(text, 32, 36);
  ctx.restore();
}

function drawSceneName(ctx, state) {
  ctx.save();
  const scene = SCENES[state.scene];
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = 'rgba(244,232,200,0.85)';
  ctx.textAlign = 'right';
  ctx.fillText(scene?.name ?? '', 1264, 36);
  ctx.textAlign = 'left';
  ctx.restore();
}

function drawHoverLabel(ctx, hover) {
  ctx.save();
  const label = hover.hotspot.label;
  ctx.font = 'bold 14px Georgia, serif';
  const width = ctx.measureText(label).width + 24;
  let x = hover.x + 18;
  let y = hover.y - 34;
  if (x + width > 1270) x = hover.x - width - 18;
  if (y < 10) y = hover.y + 24;
  ctx.fillStyle = 'rgba(20,16,28,0.85)';
  roundRect(ctx, x, y, width, 26, 13);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, width, 26, 13);
  ctx.stroke();
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillText(label, x + 12, y + 18);
  ctx.restore();
}

// ---------------------------------------------------------------- title & win

function drawTitle(ctx, time) {
  const fake = { flags: { doorOiled: false, towerOpen: false, petalTaken: false }, fireflies: [] };
  // Reuse the garden painting, then dim it for the title card.
  paintGarden(ctx, fake, time);
  ctx.fillStyle = 'rgba(13,16,32,0.55)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = 'bold 76px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 24;
  ctx.fillText('The Clockwork Garden', 640, 300);
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText('A point-and-click tale of one apprentice, one owl,', 640, 360);
  ctx.fillText('and a clock that forgot how to tick.', 640, 398);
  const blink = Math.floor(time / 0.7) % 2 === 0;
  if (blink) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('— click to begin —', 640, 500);
  }
  ctx.fillStyle = 'rgba(244,232,200,0.7)';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Click to walk · Click things to use them · Click an item, then a thing, to use it there', 640, 640);
  ctx.fillText('M to mute · A complete story in three rooms: workshop, garden, clock tower', 640, 668);
  ctx.restore();
}

function drawWon(ctx, state, time) {
  // Dawn breaks over the garden.
  const g = ctx.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, '#f7b267');
  g.addColorStop(0.55, '#f4845f');
  g.addColorStop(1, '#e85d75');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 800);
  // The rising sun.
  const sun = ctx.createRadialGradient(640, 330, 10, 640, 330, 180);
  sun.addColorStop(0, 'rgba(255,244,200,1)');
  sun.addColorStop(0.4, 'rgba(255,214,130,0.8)');
  sun.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(640, 330, 180, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(640, 330, 58, 0, Math.PI * 2);
  ctx.fill();
  // The garden below, waking.
  ctx.fillStyle = '#3d5a3a';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.quadraticCurveTo(320, 500, 640, 560);
  ctx.quadraticCurveTo(960, 500, 1280, 560);
  ctx.lineTo(1280, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();
  // Blooming flowers.
  for (let i = 0; i < 24; i += 1) {
    const x = (i * 113) % 1280;
    const y = 600 + ((i * 47) % 160);
    ctx.fillStyle = ['#e85d75', '#f2c96b', '#c9b8ff', '#ffffff'][i % 4];
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Falling petals.
  ctx.save();
  for (const petal of state.petals) {
    ctx.fillStyle = petal.color;
    ctx.beginPath();
    ctx.ellipse(petal.x, petal.y, 7, 4, petal.rotation, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // The clock tower, small against the dawn, its hands at six.
  ctx.fillStyle = '#4a4f6a';
  ctx.fillRect(600, 380, 80, 180);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(640, 350, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6ead0';
  ctx.beginPath();
  ctx.arc(640, 350, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 350);
  ctx.lineTo(640, 322);
  ctx.moveTo(640, 350);
  ctx.lineTo(640, 378);
  ctx.stroke();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2b2118';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.shadowColor = 'rgba(255,255,255,0.5)';
  ctx.shadowBlur = 18;
  ctx.fillText('The Great Clock strikes —', 640, 150);
  ctx.fillText('and the garden wakes!', 640, 214);
  ctx.shadowBlur = 0;
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('Bramble hoots the dawn in. Somewhere below, Master Aldous is smiling in his sleep.', 640, 258);
  ctx.font = '18px Georgia, serif';
  const minutes = Math.floor(state.time / 60);
  const seconds = Math.floor(state.time % 60);
  ctx.fillText(
    `Story complete: ${storyProgress(state)} of 8 steps · ${state.clicks} clicks · ${minutes}:${String(seconds).padStart(2, '0')}`,
    640, 730,
  );
  const blink = Math.floor(time / 0.7) % 2 === 0;
  if (blink) {
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('— click to play again —', 640, 770);
  }
  ctx.restore();
}

// Boot and the game loop: title, play and win screens, walking, and the
// click routing that makes a point-and-click game answer at once — click a
// hotspot and Wren walks there and uses it; click the floor and she walks.
import { INVENTORY, SCENE, VIEW, WALK } from './config.js';
import { createState } from './state.js';
import { SCENES, hotspotAt } from './scenes.js';
import { interact } from './puzzles.js';
import {
  advanceDialogue,
  createDialogue,
  dialogueBusy,
  sayMany,
  updateDialogue,
} from './dialogue.js';
import { drawGame } from './render.js';
import { inventorySlotAt } from './inventory.js';
import { attachInput } from './input.js';
import { playClick, playStep, playWinChime, toggleMute, unlockAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const state = createState();
const dialogue = createDialogue();
let hover = { x: -1, y: -1, hotspot: null };
let pendingAction = null; // { hotspotId, itemId } to run when Wren arrives
let stepTimer = 0;
let shotReadySignalled = false;
let lastSpokenLine = '';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
if (shotName) {
  const staged = stageShot(state, dialogue, shotName);
  if (!staged) state.screen = 'title';
}

function startIntro() {
  sayMany(dialogue, [
    ['wren', 'Midnight. Again. The Great Clock hasn’t ticked in a hundred nights — and the whole town is holding its breath.'],
    ['aldous', '“A clock is a promise, Wren. You wind it, and the town believes in tomorrow.”'],
    ['wren', 'Master Aldous is asleep, so it’s down to me. First: find the cogwheel he hid somewhere in this workshop.'],
  ]);
}

function startGame() {
  state.screen = 'play';
  unlockAudio();
  startIntro();
}

function restartGame() {
  const fresh = createState();
  Object.assign(state, fresh);
  dialogue.queue = [];
  dialogue.current = null;
  dialogue.shown = 0;
  dialogue.done = false;
  pendingAction = null;
  hover.hotspot = null;
  state.screen = 'play';
  startIntro();
}

function walkTo(x) {
  const scene = SCENES[state.scene];
  const clamped = Math.max(scene.walkMinX, Math.min(scene.walkMaxX, x));
  state.player.targetX = clamped;
  if (Math.abs(state.player.x - clamped) > WALK.arrive) {
    state.player.facing = clamped > state.player.x ? 1 : -1;
    state.player.walking = true;
  }
}

function clickHotspot(hotspot) {
  const itemId = state.selectedItem;
  state.selectedItem = null;
  const distance = Math.abs(state.player.x - hotspot.approach.x);
  if (distance <= 60) {
    interact(state, dialogue, hotspot.id, itemId);
  } else {
    pendingAction = { hotspotId: hotspot.id, itemId };
    walkTo(hotspot.approach.x);
  }
}

function onClick(x, y) {
  state.clicks += 1;
  unlockAudio();

  if (state.screen === 'title') {
    playClick();
    startGame();
    return;
  }
  if (state.screen === 'won') {
    playClick();
    restartGame();
    return;
  }

  // A line on screen eats the click first: finish it, then step on.
  if (dialogueBusy(dialogue)) {
    advanceDialogue(dialogue);
    return;
  }

  // The inventory strip: pick an item up, or put it back down.
  if (y >= INVENTORY.top) {
    const slot = inventorySlotAt(x, y, state.inventory.length);
    if (slot >= 0) {
      const id = state.inventory[slot];
      state.selectedItem = state.selectedItem === id ? null : id;
      playClick();
    }
    return;
  }

  // The scene itself: a hotspot, or the floor to walk to.
  const hotspot = hotspotAt(state.scene, x, y);
  if (hotspot) {
    playClick();
    clickHotspot(hotspot);
    return;
  }
  if (y < SCENE.bottom) {
    pendingAction = null;
    walkTo(x);
  }
}

function onMove(x, y) {
  hover.x = x;
  hover.y = y;
  hover.hotspot = null;
  if (state.screen === 'play' && !dialogueBusy(dialogue) && y < INVENTORY.top) {
    hover.hotspot = hotspotAt(state.scene, x, y);
  }
  canvas.style.cursor = hover.hotspot ? 'pointer' : 'default';
}

function onMute() {
  state.muted = toggleMute();
}

function onEscape() {
  if (state.selectedItem) state.selectedItem = null;
  else if (dialogueBusy(dialogue)) advanceDialogue(dialogue);
}

attachInput(canvas, { onClick, onMove, onMute, onEscape });

// A read-only handle for play-testing: the state, the dialogue and the rooms.
window.__game = { state, dialogue, scenes: SCENES };

function update(dt) {
  if (state.shotMode) return; // Frozen frame: nothing moves, nothing advances.
  state.time += dt;

  // Wren walks.
  const p = state.player;
  if (p.targetX !== null) {
    const dx = p.targetX - p.x;
    const step = WALK.speed * dt;
    if (Math.abs(dx) <= Math.max(step, WALK.arrive)) {
      p.x = p.targetX;
      p.targetX = null;
      p.walking = false;
      if (pendingAction) {
        const action = pendingAction;
        pendingAction = null;
        interact(state, dialogue, action.hotspotId, action.itemId);
      }
    } else {
      p.x += Math.sign(dx) * step;
      p.facing = dx > 0 ? 1 : -1;
      p.walking = true;
      p.bobPhase += dt * 11;
      stepTimer -= dt;
      if (stepTimer <= 0) {
        playStep();
        stepTimer = 0.28;
      }
    }
  }

  // Bramble blinks and tilts his head, now and then.
  const owl = state.owl;
  owl.nextBlink -= dt;
  if (owl.nextBlink <= 0) {
    owl.blink = 0.14;
    owl.nextBlink = 2 + Math.random() * 3;
  }
  if (owl.blink > 0) owl.blink -= dt;
  owl.tiltTimer -= dt;
  if (owl.tiltTimer <= 0) {
    owl.tiltTarget = Math.random() < 0.5 ? -1 : 1;
    owl.tiltTimer = 3 + Math.random() * 4;
  }
  owl.tilt += (owl.tiltTarget - owl.tilt) * Math.min(1, dt * 2);

  // The dialogue types itself out.
  updateDialogue(dialogue, dt);

  // Petals fall on the win screen.
  for (const petal of state.petals) {
    petal.y += petal.fall * dt;
    petal.x += Math.sin(state.time * 1.5 + petal.sway) * 12 * dt;
    petal.rotation += dt * 0.8;
    if (petal.y > 820) petal.y = -20;
  }

  // The clock is wound and the last line is read: dawn breaks.
  if (state.flags.clockWound && state.screen === 'play' && !dialogueBusy(dialogue)) {
    state.flags.won = true;
    state.screen = 'won';
    playWinChime();
    for (let i = 0; i < 36; i += 1) {
      state.petals.push({
        x: 40 + ((i * 137) % 1200),
        y: (i * 89) % 500 - 200,
        rotation: (i * 0.7) % (Math.PI * 2),
        fall: 14 + ((i * 7) % 22),
        sway: (i * 1.3) % (Math.PI * 2),
        color: ['#e85d75', '#f2c96b', '#c9b8ff', '#ffffff'][i % 4],
      });
    }
  }

  // The screen-reader line follows the dialogue.
  if (dialogue.current && dialogue.current.text !== lastSpokenLine) {
    lastSpokenLine = dialogue.current.text;
    const status = document.getElementById('status');
    if (status) status.textContent = dialogue.current.text;
  }
}

let lastTimestamp = 0;
function frame(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000 || 0);
  lastTimestamp = timestamp;
  update(dt);
  drawGame(ctx, state, dialogue, hover, state.time);
  if (shotName && !shotReadySignalled) {
    shotReadySignalled = true;
    window.__shotReady = true;
    document.documentElement.setAttribute('data-shot-ready', 'true');
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

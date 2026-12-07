// The deterministic screenshot scenes behind ?shot=garden|workshop|tower|dawn.
// Each one stages a real game state — the same flags, inventory and dialogue a
// player would really have at that moment — and freezes time, so the frame is
// what a short game really looks like and the same shot always gives the same frame.
import { addItem } from './state.js';
import { say } from './dialogue.js';

function setFlags(state, flags) {
  Object.assign(state.flags, flags);
}

function showLine(dialogue, speaker, text) {
  say(dialogue, speaker, text);
  if (dialogue.current) {
    dialogue.shown = text.length;
    dialogue.done = true;
  }
}

function stageGarden(state, dialogue) {
  setFlags(state, { keyTaken: true, oilTaken: true, owlMet: true });
  addItem(state, 'brassKey');
  addItem(state, 'oilCan');
  state.scene = 'garden';
  state.player.x = 480;
  state.player.targetX = null;
  state.player.facing = 1;
  showLine(
    dialogue,
    'bramble',
    'A moonpetal, little wick? Bring me something silver-sweet and I’ll tell you the tower’s secret.',
  );
}

function stageWorkshop(state, dialogue) {
  setFlags(state, { keyTaken: true, drawerOpen: true, cogTaken: true });
  addItem(state, 'brassKey');
  addItem(state, 'cogwheel');
  state.scene = 'workshop';
  state.player.x = 520;
  state.player.targetX = null;
  state.player.facing = 1;
  showLine(
    dialogue,
    'wren',
    'There you are. The Great Clock has been missing you for a hundred nights.',
  );
}

function stageTower(state, dialogue) {
  setFlags(state, {
    keyTaken: true,
    drawerOpen: true,
    cogTaken: true,
    oilTaken: true,
    petalTaken: true,
    owlMet: true,
    owlFed: true,
    crankTaken: true,
    doorOiled: true,
    towerOpen: true,
    gearInstalled: true,
    gearsOiled: true,
  });
  addItem(state, 'brassKey');
  addItem(state, 'crankHandle');
  state.scene = 'tower';
  state.player.x = 860;
  state.player.targetX = null;
  state.player.facing = 1;
  showLine(
    dialogue,
    'wren',
    'The gears gleam, oiled and ready. All that’s missing is a way to turn them — a square socket waits for a handle.',
  );
}

function stageDawn(state, dialogue) {
  setFlags(state, {
    keyTaken: true,
    drawerOpen: true,
    cogTaken: true,
    oilTaken: true,
    petalTaken: true,
    owlMet: true,
    owlFed: true,
    crankTaken: true,
    doorOiled: true,
    towerOpen: true,
    gearInstalled: true,
    gearsOiled: true,
    crankAttached: true,
    clockWound: true,
    won: true,
  });
  state.screen = 'won';
  state.time = 42;
  state.clicks = 31;
  for (let i = 0; i < 36; i += 1) {
    // Deterministic scatter, so the same shot always gives the same frame.
    state.petals.push({
      x: 40 + ((i * 137) % 1200),
      y: (i * 89) % 500,
      rotation: ((i * 0.7) % (Math.PI * 2)),
      fall: 14 + ((i * 7) % 22),
      sway: (i * 1.3) % (Math.PI * 2),
      color: ['#e85d75', '#f2c96b', '#c9b8ff', '#ffffff'][i % 4],
    });
  }
}

/** Stage a named shot, or return false when the name is unknown. */
export function stageShot(state, dialogue, name) {
  state.shotMode = true;
  state.screen = 'play';
  state.time = 2.0;
  state.selectedItem = null;
  if (name === 'garden') stageGarden(state, dialogue);
  else if (name === 'workshop') stageWorkshop(state, dialogue);
  else if (name === 'tower') stageTower(state, dialogue);
  else if (name === 'dawn') stageDawn(state, dialogue);
  else return false;
  return true;
}

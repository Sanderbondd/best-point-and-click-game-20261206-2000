// The game's mutable state: where Wren is, what she carries, what the world remembers.
// Nothing here draws or decides; it only holds the truth the other modules read and change.
import { OBJECTIVES } from './config.js';

export function createState() {
  return {
    screen: 'title', // 'title' | 'play' | 'won'
    scene: 'workshop', // 'workshop' | 'garden' | 'tower'
    time: 0, // seconds since the game started (frozen in screenshot mode)
    shotMode: false,
    muted: false,
    clicks: 0,
    moves: 0,

    // Wren, the apprentice.
    player: { x: 640, y: 640, targetX: null, facing: 1, walking: false, bobPhase: 0 },

    // The owl remembers: one flag per thing the world has learned.
    flags: {
      keyTaken: false,
      drawerOpen: false,
      cogTaken: false,
      oilTaken: false,
      petalTaken: false,
      owlMet: false,
      owlFed: false,
      crankTaken: false,
      doorOiled: false,
      towerOpen: false,
      gearInstalled: false,
      gearsOiled: false,
      crankAttached: false,
      clockWound: false,
      won: false,
    },

    inventory: [], // item ids, in the order they were picked up
    selectedItem: null, // item id the player is holding up to use, or null

    // The owl's blink and head-tilt timers, so he feels alive between lines.
    owl: { blink: 0, nextBlink: 2.5, tilt: 0, tiltTarget: 0, tiltTimer: 4 },

    // Fireflies drift over the garden; petals fall when the clock wakes.
    fireflies: makeFireflies(),
    petals: [],

    // The tower pendulum swings while the clock is dead, slower and slower.
    pendulum: { angle: 0.22, velocity: 0 },
  };
}

function makeFireflies() {
  const flies = [];
  for (let i = 0; i < 26; i += 1) {
    flies.push({
      x: 60 + Math.random() * 1160,
      y: 120 + Math.random() * 380,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 0.9,
      size: 1.6 + Math.random() * 1.8,
    });
  }
  return flies;
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item !== id);
  if (state.selectedItem === id) state.selectedItem = null;
}

/** The one line the objective banner shows right now, from what the world knows. */
export function currentObjective(state) {
  const f = state.flags;
  if (f.won) return OBJECTIVES.won;
  if (f.crankAttached) return OBJECTIVES.wind;
  if (f.gearInstalled && !f.gearsOiled) return OBJECTIVES.oil;
  if (f.gearInstalled) return OBJECTIVES.wind;
  if (f.towerOpen) return OBJECTIVES.gear;
  if (f.crankTaken) return OBJECTIVES.crank;
  if (f.owlFed) return OBJECTIVES.crank;
  if (f.owlMet && !f.petalTaken) return OBJECTIVES.owl;
  if (f.doorOiled) return OBJECTIVES.towerOpen;
  if (f.cogTaken) return OBJECTIVES.garden;
  if (f.keyTaken) return OBJECTIVES.start;
  return OBJECTIVES.start;
}

/** How far the story has got, 0 to 8, for the win screen's tally. */
export function storyProgress(state) {
  const f = state.flags;
  const steps = [f.keyTaken, f.cogTaken, f.oilTaken, f.petalTaken, f.owlFed, f.doorOiled, f.gearInstalled, f.crankAttached];
  return steps.filter(Boolean).length;
}

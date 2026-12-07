// Tunables for The Clockwork Garden: the logical stage, the palette and the walk.
// Every number the game draws from lives here, so a tune is one edit, not a hunt.
export const VIEW = { width: 1280, height: 800 };
export const SCENE = { bottom: 700, floorTop: 560 };
export const INVENTORY = { top: 700, height: 100, slotSize: 64, slotGap: 12, firstSlotX: 36 };
export const DIALOGUE = { x: 90, y: 592, width: 1100, height: 96 };

export const WALK = { speed: 270, arrive: 6, bob: 2.2 };

export const PALETTE = {
  nightSkyTop: '#101736',
  nightSkyBottom: '#2b3a6b',
  dawnSkyTop: '#f7b267',
  dawnSkyBottom: '#f4845f',
  woodDark: '#4a3220',
  wood: '#6b4a2e',
  woodLight: '#8a6238',
  brass: '#d9a441',
  brassLight: '#f2c96b',
  brassDark: '#8a6420',
  teal: '#2e7d7b',
  tealDark: '#1e5452',
  scarf: '#c0392b',
  parchment: '#f4e8c8',
  parchmentDark: '#e0cfa0',
  ink: '#2b2118',
  hudBar: '#241a12',
  moon: '#f6ead0',
  petal: '#c9b8ff',
  petalGlow: '#a78bfa',
};

// The objective the banner shows at each stage of the story.
export const OBJECTIVES = {
  start: 'Find the cogwheel Master Aldous hid in the workshop.',
  cog: 'Take the cogwheel to the clock tower in the garden.',
  garden: 'The tower door is rusted shut. Something must oil it.',
  owl: 'Bramble the owl wants a moonpetal — something silver-sweet.',
  crank: 'Fit the crank handle, then wind the Great Clock.',
  gear: 'The clock is missing a gear. Fit the cogwheel.',
  oil: 'The dry gears grind. Oil them before you wind.',
  wind: 'Turn the crank. Wake the Great Clock before dawn.',
  won: 'The Great Clock strikes — the garden wakes!',
};

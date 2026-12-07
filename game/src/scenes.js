// The three rooms of the game and everything in them you can click.
// A hotspot is a label, a shape to hit-test, a place for Wren to walk to, and
// a glint point where a sparkle says "this answers back". What a click *does*
// lives in puzzles.js; this file only says what is *there*.
import { SCENE } from './config.js';

function ellipse(cx, cy, rx, ry) {
  return { kind: 'ellipse', cx, cy, rx, ry };
}

function rect(x, y, w, h) {
  return { kind: 'rect', x, y, w, h };
}

export const SCENES = {
  workshop: {
    name: "Master Aldous's Workshop",
    floorY: 640,
    walkMinX: 90,
    walkMaxX: 1190,
    hotspots: [
      { id: 'flowerpot', label: 'Flowerpot', shape: ellipse(285, 480, 55, 60), approach: { x: 300, y: 640 }, glint: { x: 285, y: 445 } },
      { id: 'drawer', label: 'Desk Drawer', shape: rect(620, 470, 190, 110), approach: { x: 700, y: 640 }, glint: { x: 715, y: 500 } },
      { id: 'oilcan', label: 'Oil Can', shape: ellipse(965, 330, 60, 55), approach: { x: 950, y: 640 }, glint: { x: 965, y: 300 } },
      { id: 'portrait', label: 'Portrait of Master Aldous', shape: rect(1055, 180, 110, 130), approach: { x: 1080, y: 640 }, glint: { x: 1110, y: 200 } },
      { id: 'window', label: 'Workshop Window', shape: rect(120, 170, 130, 170), approach: { x: 190, y: 640 }, glint: { x: 185, y: 190 } },
      { id: 'rug', label: 'Worn Rug', shape: ellipse(520, 668, 150, 26), approach: { x: 520, y: 640 }, glint: { x: 520, y: 650 } },
      { id: 'door', label: 'Door to the Garden', shape: rect(1120, 330, 120, 310), approach: { x: 1130, y: 640 }, glint: { x: 1180, y: 360 } },
    ],
  },
  garden: {
    name: 'The Clockwork Garden',
    floorY: 640,
    walkMinX: 90,
    walkMaxX: 1190,
    hotspots: [
      { id: 'flowerbed', label: 'Moonpetal Bed', shape: ellipse(300, 566, 130, 60), approach: { x: 300, y: 640 }, glint: { x: 300, y: 530 } },
      { id: 'sundial', label: 'Sundial', shape: ellipse(130, 540, 55, 60), approach: { x: 160, y: 640 }, glint: { x: 130, y: 505 } },
      { id: 'owl', label: 'Bramble the Owl', shape: ellipse(1010, 300, 75, 85), approach: { x: 920, y: 640 }, glint: { x: 1010, y: 250 } },
      { id: 'towerDoor', label: 'Tower Door', shape: rect(585, 380, 110, 260), approach: { x: 640, y: 640 }, glint: { x: 640, y: 410 } },
      { id: 'clockface', label: 'The Great Clock', shape: ellipse(640, 235, 105, 105), approach: { x: 640, y: 640 }, glint: { x: 640, y: 160 } },
      { id: 'gate', label: 'Gate to the Workshop', shape: rect(1120, 400, 120, 240), approach: { x: 1130, y: 640 }, glint: { x: 1180, y: 430 } },
    ],
  },
  tower: {
    name: 'Inside the Clock Tower',
    floorY: 640,
    walkMinX: 90,
    walkMaxX: 1190,
    hotspots: [
      { id: 'mechanism', label: 'The Clock Mechanism', shape: ellipse(640, 350, 210, 170), approach: { x: 640, y: 640 }, glint: { x: 640, y: 250 } },
      { id: 'pendulum', label: 'The Pendulum', shape: rect(390, 300, 80, 200), approach: { x: 430, y: 640 }, glint: { x: 430, y: 380 } },
      { id: 'crankSocket', label: 'Crank Socket', shape: ellipse(930, 520, 70, 70), approach: { x: 900, y: 640 }, glint: { x: 930, y: 480 } },
      { id: 'roundWindow', label: 'Round Window', shape: ellipse(230, 220, 80, 80), approach: { x: 260, y: 640 }, glint: { x: 230, y: 170 } },
      { id: 'stairs', label: 'Stairs Down to the Garden', shape: rect(60, 420, 120, 220), approach: { x: 130, y: 640 }, glint: { x: 120, y: 450 } },
    ],
  },
};

export function hotspotAt(sceneId, x, y) {
  const scene = SCENES[sceneId];
  if (!scene) return null;
  for (const hotspot of scene.hotspots) {
    const s = hotspot.shape;
    if (s.kind === 'ellipse') {
      const dx = (x - s.cx) / s.rx;
      const dy = (y - s.cy) / s.ry;
      if (dx * dx + dy * dy <= 1) return hotspot;
    } else if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) {
      return hotspot;
    }
  }
  return null;
}

export function floorY(sceneId) {
  return SCENES[sceneId]?.floorY ?? SCENE.floorTop + 80;
}

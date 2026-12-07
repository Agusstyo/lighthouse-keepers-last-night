// Scene and hotspot tables: where things stand, what they are called,
// and where the keeper walks to use them. Drawing lives in art.js;
// what a hotspot *does* lives in main.js.

export const SCENES = {
  harbor: {
    title: 'I. The Harbor',
    floor: { minY: 470, maxY: 640 },
    hotspots: [
      { id: 'ferran', label: 'Ferran the ferryman', verb: 'Talk to', x: 470, y: 380, w: 110, h: 190, walkX: 430, walkY: 540, ringX: 525, ringY: 505 },
      { id: 'crates', label: 'Supply crates', verb: 'Search', x: 620, y: 430, w: 150, h: 120, walkX: 640, walkY: 560, ringX: 695, ringY: 445 },
      { id: 'boat', label: 'Moored boat', verb: 'Look at', x: 90, y: 400, w: 230, h: 130, walkX: 300, walkY: 545, ringX: 205, ringY: 460 },
      { id: 'door', label: 'Lighthouse door', verb: 'Open', x: 1040, y: 330, w: 130, h: 220, walkX: 1020, walkY: 545, ringX: 1105, ringY: 440 },
    ],
  },
  interior: {
    title: 'II. The Keeper\u2019s Room',
    floor: { minY: 480, maxY: 645 },
    hotspots: [
      { id: 'logbook', label: 'Keeper\u2019s logbook', verb: 'Read', x: 300, y: 350, w: 150, h: 140, walkX: 380, walkY: 540, ringX: 375, ringY: 415 },
      { id: 'chest', label: 'Iron-bound chest', verb: 'Open', x: 540, y: 440, w: 190, h: 120, walkX: 600, walkY: 560, ringX: 635, ringY: 495 },
      { id: 'shelf', label: 'Shelf', verb: 'Take from', x: 800, y: 300, w: 180, h: 110, walkX: 860, walkY: 535, ringX: 890, ringY: 350 },
      { id: 'stairs', label: 'Stairs to the lamp room', verb: 'Climb', x: 1060, y: 260, w: 160, h: 300, walkX: 1040, walkY: 550, ringX: 1140, ringY: 400 },
      { id: 'exit', label: 'Door to the harbor', verb: 'Leave by', x: 60, y: 330, w: 110, h: 230, walkX: 180, walkY: 545, ringX: 115, ringY: 440 },
    ],
  },
  lamp: {
    title: 'III. The Lamp Room',
    floor: { minY: 500, maxY: 645 },
    hotspots: [
      { id: 'lamp', label: 'The great lamp', verb: 'Work on', x: 520, y: 200, w: 240, h: 280, walkX: 500, walkY: 560, ringX: 640, ringY: 505 },
      { id: 'window', label: 'Storm window', verb: 'Look through', x: 900, y: 170, w: 280, h: 260, walkX: 900, walkY: 560, ringX: 1040, ringY: 300 },
      { id: 'stairsDown', label: 'Stairs down', verb: 'Descend', x: 60, y: 320, w: 130, h: 240, walkX: 200, walkY: 560, ringX: 125, ringY: 430 },
    ],
  },
};

export function hotspotsOf(sceneId) {
  return SCENES[sceneId].hotspots;
}

export function hotspotAt(sceneId, x, y) {
  const list = hotspotsOf(sceneId);
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

export function hotspotById(sceneId, id) {
  return hotspotsOf(sceneId).find((h) => h.id === id) ?? null;
}

export function sceneTitle(sceneId) {
  return SCENES[sceneId].title;
}

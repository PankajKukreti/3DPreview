// VERSION v33e
// shapes.js: the product shapes the Studio knows. A design is matched to a shape by the size of its artboard.
import { PANELS, BOX } from './panels.js';
import { CAN_PANELS } from './can.js';
import { BOTTLE_PANELS } from './bottle.js';
import { BOOK, BOOK_PANELS, BOOK_LABEL } from './book.js';
import { DRUM, DRUM_PANELS, DRUM_LABEL, DRUM_KEY } from './drum.js';
import { BOOTH, SLOTS, boothPanels } from './booth.js';

export const SHAPES = {
  box: {
    name: 'Box', noun: 'Box', page: { w: 6543.21, h: 8049.51 }, area: { x: 1340, y: 640, w: 3863, h: 6770 }, scale: 1.5,
    panels: PANELS, size: width => { if (!width) return null; const k = width / BOX.w; return { w: BOX.w * k, d: BOX.d * k, h: BOX.h * k, top: 394.26 * k }; },
  },
  can: {
    name: 'Metal can', noun: 'Can', page: { w: 1827.57, h: 1017.98 }, area: { x: 170.72, y: 127.12, w: 1519.38, h: 708.66 }, scale: 5.35,
    panels: [{ id: 'wrap', pts: [[170.72, 127.12], [1690.1, 127.12], [1690.1, 835.78], [170.72, 835.78]], art: 1 }], label: { w: 536, h: 250, panels: CAN_PANELS }, size: () => ({ w: 166, d: 102, h: 250, top: 102 }),
  },
  bottle: {
    name: 'Handle bottle', noun: 'Bottle', page: { w: 817.66, h: 453.54 }, area: { x: 67.1, y: 47.56, w: 711.5, h: 368.5 }, scale: 11.4,
    panels: [{ id: 'wrap', pts: [[67.1, 47.56], [778.6, 47.56], [778.6, 416.06], [67.1, 416.06]], art: 1 }], label: { w: 251, h: 130, panels: BOTTLE_PANELS }, size: () => ({ w: 138, d: 74, h: 218, top: 74 }),
  },
};
// the book's cover, laid flat: back, spine, front. 72 points = 1 inch
SHAPES.book = {
  name: 'Paperback book', noun: 'Book', unit: 'in', page: { w: 834.264, h: 560.88 }, area: { x: 0, y: 0, w: 834.264, h: 560.88 }, scale: 4.1667,
  panels: [{ id: 'wrap', pts: [[0, 0], [834.264, 0], [834.264, 560.88], [0, 560.88]], art: 1 }], label: { ...BOOK_LABEL, panels: BOOK_PANELS }, size: () => ({ ...BOOK, top: BOOK.d }),
};
// the paint drum: one design all the way round. The die cut line is the edge
{ const { x, y, w, h } = DRUM_KEY; SHAPES.drum = {
  name: 'Paint drum 18 L', noun: 'Drum', page: { w: 2809.63, h: 1203.82 }, area: { x, y, w, h }, scale: 4,
  panels: [{ id: 'wrap', pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], art: 1 }], label: { ...DRUM_LABEL, panels: DRUM_PANELS }, size: () => ({ ...DRUM, top: DRUM.d }),
}; }
// the booth's flat sheet: header above, then left side, front and right side in a row. 72 points = 1 inch, 3 inch margin
SHAPES.booth = {
  name: 'Promotion booth', noun: 'Booth', group: 'booth', unit: 'in', page: { w: 4896, h: 3744 }, area: { x: 216, y: 216, w: 4464, h: 3312 }, scale: 1.6, units: 2.48, flat: p => boothPanels(p.booth),
  panels: SLOTS.map(([id, , x, y, w, h]) => { const a = 216 + x * 72, b = 216 + y * 72; return { id, pts: [[a, b], [a + w * 72, b], [a + w * 72, b + h * 72], [a, b + h * 72]], art: 1 }; }), size: (_, p) => { const s = { ...BOOTH, ...p?.booth }; return { w: s.w, d: s.d, h: s.h, top: s.d }; },
};
export const shapeOf = product => SHAPES[product.shape || 'box'];
const off = (k, w, h) => Math.abs(w / h / (SHAPES[k].page.w / SHAPES[k].page.h) - 1);
export const fits = (k, w, h) => off(k, w, h) < .01 && Object.keys(SHAPES).every(q => off(k, w, h) <= off(q, w, h) + .002);          // two shapes can be close in size: the design belongs to the closest one
export const shapeFor = (w, h) => Object.keys(SHAPES).filter(k => off(k, w, h) < .01).sort((a, b) => off(a, w, h) - off(b, w, h))[0];   // the closest one

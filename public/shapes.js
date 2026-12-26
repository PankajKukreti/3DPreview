// VERSION v34f
// shapes.js: the product shapes the Studio knows. A design is matched to a shape by the size of its artboard.
import { PANELS, BOX } from './panels.js';
import { KINDS } from './kinds.js';

export const SHAPES = {
  box: {
    name: 'Box', noun: 'Box', page: { w: 6543.21, h: 8049.51 }, area: { x: 1340, y: 640, w: 3863, h: 6770 }, scale: 1.5,
    panels: PANELS, size: width => { if (!width) return null; const k = width / BOX.w; return { w: BOX.w * k, d: BOX.d * k, h: BOX.h * k, top: 394.26 * k }; },
  },
};
for (const k in KINDS) SHAPES[k] = KINDS[k].SHAPE;
// a product whose file is broken stays in the list, and only this one cannot be opened
const MISSING = { name: 'Not available right now', noun: 'Product', broken: true, page: { w: 1, h: 1 }, area: { x: 0, y: 0, w: 1, h: 1 }, scale: 1, panels: [], size: () => null };
export const shapeOf = product => SHAPES[product.shape || 'box'] || MISSING;
const off = (k, w, h) => Math.abs(w / h / (SHAPES[k].page.w / SHAPES[k].page.h) - 1);
export const fits = (k, w, h) => off(k, w, h) < .01 && Object.keys(SHAPES).every(q => off(k, w, h) <= off(q, w, h) + .002);          // two shapes can be close in size: the design belongs to the closest one
export const shapeFor = (w, h) => Object.keys(SHAPES).filter(k => off(k, w, h) < .01).sort((a, b) => off(a, w, h) - off(b, w, h))[0];   // the closest one

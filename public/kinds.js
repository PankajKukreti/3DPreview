// VERSION v36
// kinds.js: the list of all kinds of products. A new kind is one file and one line here. The box is in panels.js, because all others use its tools.
import { kindFrom } from './alone.js';
const FILES = {
  can: () => import('./can.js'),
  bottle: () => import('./bottle.js'),
  book: () => import('./book.js'),
  drum: () => import('./drum.js'),
  bucket: () => import('./bucket.js'),
  pouch: () => import('./pouch.js'),
  pouch185: () => import('./pouch185.js'),
  bottle880: () => import('./bottle880.js'),
  booth: () => import('./booth.js'),
};
const NAMES = { can: 'Metal can', bottle: 'Handle bottle', book: 'Paperback book', drum: 'Paint drum', bucket: 'Metal bucket', pouch: 'Zipper pouch', pouch185: 'Pouch 185 × 215 mm', bottle880: 'Bottle 880 ml', booth: 'Promotion booth' };
export const KINDS = Object.fromEntries((await Promise.all(Object.entries(FILES).map(async ([k, load]) => [k, await kindFrom(NAMES[k], load)]))).filter(q => q[1]));
export const kind = k => KINDS[k] || {}, card = k => KINDS[k]?.SHAPE || {};          // card: what a product tells the tool about itself

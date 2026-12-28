// VERSION v34l
// onkeyline.js: opens the page where a picture is placed under the keyline of the open product, and gives back a file that fits.
import { openPlacer, pressUse, leave, where } from './place.js';
export { pressUse, leave, where };
import { keylineSvg } from '../keyline.js';
import { shapeOf } from '../shapes.js';
import { PANELS } from '../panels.js';
import { loadImage, canvas } from '../artwork.js';
import { fullName } from '../sides.js';

const n = (e, k) => +e.getAttribute(k) || 0;
const pathOf = e => e.nodeName === 'rect' ? `M${n(e, 'x')} ${n(e, 'y')}h${n(e, 'width')}v${n(e, 'height')}h${-n(e, 'width')}Z` : e.nodeName === 'line' ? `M${n(e, 'x1')} ${n(e, 'y1')}L${n(e, 'x2')} ${n(e, 'y2')}` : e.getAttribute('d') || '';
const box = ({ x, y, w, h }) => `M${x} ${y}h${w}v${h}h${-w}Z`;

// a box: an edge of one panel is cut, an edge between two panels is a fold
function edges() {
  const all = new Map(); for (const p of PANELS) p.pts.forEach((a, i) => { const b = p.pts[(i + 1) % p.pts.length], id = [a, b].map(q => q.map(Math.round).join()).sort().join('|'), e = all.get(id) || { d: `M${a.join(' ')}L${b.join(' ')}`, n: 0 }; e.n++; all.set(id, e); });
  const L = [...all.values()]; return [L.filter(e => e.n < 2).map(e => e.d), L.filter(e => e.n > 1).map(e => e.d)];
}

// SVG and PDF are drawn once as a picture. JPEG, PNG and WebP stay as they are
async function pictureOf(file) {
  const most = innerWidth <= 900 ? 4000 : 7000;
  if (/\.(pdf|ai)$/i.test(file.name)) {
    const doc = await window.pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise, page = await doc.getPage(1), v = page.getViewport({ scale: 1 }), s = most / Math.max(v.width, v.height), c = canvas(v.width * s, v.height * s);
    await page.render({ canvasContext: c.getContext('2d'), viewport: page.getViewport({ scale: s }) }).promise; return c;
  }
  const url = URL.createObjectURL(file);
  try { const i = await loadImage(url); if (!/\.svg$/i.test(file.name)) return i; const s = most / Math.max(i.naturalWidth, i.naturalHeight), c = canvas(i.naturalWidth * s, i.naturalHeight * s); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c; } finally { URL.revokeObjectURL(url); }
}

// null: he went back. file: the picture on the full keyline page, px: how sharp the printed area really is
// view = { home: where it stands, at: where the image was the last time, ready() it can be moved now }
export async function placeOnKeyline(product, file, view = {}) {
  const own = shapeOf(product), svg = new DOMParser().parseFromString(keylineSvg(product, '', []), 'image/svg+xml').documentElement, [, , W, H] = svg.getAttribute('viewBox').split(' ').map(Number);
  const real = own.size(product.width, product), k = product.shape === 'box' && real ? real.w / 2080 : 25.4 / 72, area = product.shape === 'booth' ? { x: 216, y: 216, w: W - 432, h: H - 432 } : own.area;
  const lines = [...svg.querySelector('#Keyline').children], mm = L => L.map(d => { const p = new Path2D(); p.addPath(new Path2D(d), new DOMMatrix([k, 0, 0, k, 0, 0])); return p; }), dashed = e => e.hasAttribute('stroke-dasharray');
  let cut = lines.filter(e => !dashed(e)).map(pathOf), folds = lines.filter(dashed).map(pathOf);
  if (product.shape === 'box') [cut, folds] = edges(); else if (product.shape === 'can' || product.shape === 'book') { folds = lines.slice(1).map(e => `M${n(e, 'x')} ${n(e, 'y')}v${n(e, 'height')}`); cut = [box(area)]; }
  const inside = product.shape === 'box' ? PANELS.map(p => 'M' + p.pts.map(q => q.join(' ')).join('L') + 'Z') : product.shape === 'bottle' || product.shape === 'booth' ? cut : [box(area)];
  const at = { x: area.x * k, y: area.y * k, w: area.w * k, h: area.h * k }, most = innerWidth <= 900 ? 15e6 : 40e6, longest = Math.min(Math.max(W, H) * own.scale, Math.sqrt(most * Math.max(W, H) / Math.min(W, H)));
  const image = view.image ||= await pictureOf(file); if (view.gone) return null; view.ready?.();
  const got = await openPlacer({ home: view.home, at: view.at, full: view.full, round: product.shape === 'bucket' ? at.w : 0, image, name: fullName(product), page: { w: W * k, h: H * k }, cut: mm(cut), folds: mm(folds), inside: mm(inside), bleed: at, trim: at, maxPixels: Math.round(longest) });
  if (!got) return null; view.at = got.raw; const px = Math.round(got.dpi / 25.4 * at.w);
  return { file: got.same ? file : new File([got.blob], 'placed.webp', { type: 'image/webp' }), dpi: got.dpi, px, zoom: got.zoom, x: got.x, y: got.y };
}

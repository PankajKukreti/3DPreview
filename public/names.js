// VERSION v36
// names.js: the names of the panels, printed on the product in Keyline only. One list for every screen and file.
import { SHAPES } from './shapes.js';
import { rectOf, BOX } from './panels.js';
import { marksOf, drawMarks } from './marks.js';
import { kind } from './kinds.js';
const { boothPanels } = kind('booth');
const BOX_NAMES = { front: 'Front panel', back: 'Back panel', left: 'Left side panel', right: 'Right side panel', top: 'Top panel' };
const tidy = n => Math.round(n * 10) / 10;
export function namesOn(shape, id, { width = 0, booth } = {}) {   // the texts for one printed part: name, size, and where they stand (0 to 1)
  const s = SHAPES[shape], L = s.label;
  if (L) return { ratio: L.w / L.h, texts: L.panels.map(([name, at, w, size, lean], i) => [size || /panel/.test(name) ? name : name + ' panel', size || `${w} × ${L.h} mm`, (at + w * (s.nameAt?.[i] ?? .5)) / L.w, ['drum', 'bucket'].includes(shape) ? .155 : .5, w / L.w, lean]), grey: s.grey, long: L.w, slim: !!s.nameAt };
  if (shape === 'booth') { const p = boothPanels(booth).find(q => q[0] === id); return p && { ratio: p[4] / p[5], texts: [[p[1] + ' panel', `${tidy(p[4])} × ${tidy(p[5])} in`, .5, .5, 1]] }; }
  const p = s.panels.find(q => q.id === id), [a, b, c, d] = rectOf(p), k = width / BOX.w; if (!BOX_NAMES[id]) return null;
  return { ratio: (c - a) / (d - b), turn: id === 'back', texts: [[BOX_NAMES[id], k ? `${Math.round((c - a) * k)} × ${Math.round((d - b) * k)} mm` : '', .5, .5, 1]] };
}
// every panel with its size, front first: for About this pack
const ORDER = ['Header', 'Front', 'Back', 'Spine', 'Left', 'Right', 'Top', 'Bottom'];
export function panelSizes(p) { const s = SHAPES[p.shape || 'box'], all = s.panels.flatMap(q => namesOn(p.shape || 'box', q.id, p)?.texts || []).filter(t => t[1]).map(t => [t[0], t[1]]), at = n => ORDER.findIndex(o => n.startsWith(o)); return all.sort((a, b) => at(a[0]) - at(b[0])); }
export function namesPicture(shape, id, more) {
  const n = namesOn(shape, id, more); if (!n) return null; const big = n.grey || ['can', 'bottle', 'book', 'drum', 'bucket'].includes(shape) ? ['drum', 'bucket'].includes(shape) ? 5120 : 3072 : 1024, c = document.createElement('canvas'), x = c.getContext('2d'), font = (w, s) => `${w} ${s}px system-ui, "Segoe UI", sans-serif`;
  c.width = n.ratio > 1 ? big : Math.round(big * n.ratio); c.height = n.ratio > 1 ? Math.round(big / n.ratio) : big; const marks = marksOf(more && { ...more, shape }); if (marks) drawMarks(x, marks, c.width / marks.width); if (n.grey) { const k = c.width / n.long; x.fillStyle = '#dfe3e0'; for (const [a, b, w, h] of n.grey) x.fillRect(a * k, b * k, w * k, h * k); } x.textAlign = 'center'; x.textBaseline = 'middle';
  for (const [name, all, cx, cy, wide, lean] of n.texts) {
    const size = shape === 'book' && wide < .2 ? all.split(' × ')[0] + ' in' : all;                          // the spine is narrow: only its width
    const W = lean ? c.height * .5 : c.width * wide * (n.slim ? .4 : wide < .25 ? .56 : .66), words = !lean && W < c.height * .42 ? name.replace(' panel', '') : name; let s = Math.min(c.height * .16, 400); x.font = font(600, s); s = Math.min(s, s * W / x.measureText(words).width, ['can', 'bottle', 'book', 'drum', 'bucket'].includes(shape) ? ['drum', 'bucket'].includes(shape) ? 104 : 110 : 96);
    x.save(); x.translate(c.width * cx, c.height * cy); if (n.turn) x.rotate(Math.PI); if (lean) { x.rotate(lean * Math.PI / 180); s = Math.min(s, c.width * wide * .3); } x.font = font(600, s); x.fillStyle = '#1d2320'; x.fillText(words, 0, size ? -s * .45 : 0); if (size) { x.font = font(400, s * .62); x.fillStyle = '#55605a'; x.fillText(size, 0, s * .6); } x.restore();
  }
  return c;
}

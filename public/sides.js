// VERSION v35
// sides.js: the names of the sides, which side faces you, and which sides have a design on them. Used by every screen, the pictures and the PDF.
import { shapeOf } from './shapes.js';
import { rectOf } from './panels.js';
export const SIDE_NAMES = { front: 'Front', angle: '3D view', back: 'Back', left: 'Left side', right: 'Right side', top: 'Top', bottom: 'Bottom' };
export const sideName = (p, id) => id === 'left' && p?.shape === 'book' ? 'Spine' : id === 'top' && ['drum', 'bucket'].includes(p?.shape) ? 'Top view' : SIDE_NAMES[id];
export const fullName = p => [p.name, p.variant].filter(Boolean).join(' ');

export function facing({ p, t }) {                                 // which side is facing right now
  const x = p[0] - t[0], y = p[1] - t[1], z = p[2] - t[2], flat = Math.hypot(x, z); if (y > 1.4 * flat) return 'top'; if (y < -.5 * flat) return 'bottom';
  const a = Math.atan2(x, z) * 180 / Math.PI, b = Math.abs(a); if (b < 12 && y < .22 * flat) return 'front';
  return b <= 62 ? 'angle' : b >= 120 ? 'back' : a > 0 ? 'right' : 'left';
}
// true when nothing can change on this side: the metal top of a can, the open back of a booth
export const bareSide = (p, side) => { const s = shapeOf(p); return side !== 'angle' && (s.label ? side === 'top' : !s.panels.some(q => q.id === side)); };
// where each side lies on the flat design, in the points of the keyline page
function places(p) {
  const s = shapeOf(p), out = {}, L = s.label;
  if (L) for (const [name, at, w] of L.panels) { const id = /back/i.test(name) ? 'back' : /right/i.test(name) ? 'right' : /left|^side|^spine/i.test(name) ? 'left' : ''; if (id) out[id] = [s.area.x + s.area.w * at / L.w, s.area.y, s.area.x + s.area.w * (at + w) / L.w, s.area.y + s.area.h]; }
  else for (const q of s.panels) if (['back', 'left', 'right', 'top'].includes(q.id)) out[q.id] = rectOf(q);
  return out;
}
// a side counts when something is printed on it. An empty side is not shown to the client
export function sidesOf(p, sheet) {
  const s = shapeOf(p), w = sheet.naturalWidth || sheet.width, k = w / s.area.w, spots = places(p), c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = c.height = 80; const base = p.look?.base || '#ffffff';
  return ['back', 'left', 'right', 'top', 'bottom'].filter(id => {
    if (s.sides?.includes(id)) return true;                       // always worth a picture, printed or not
    if (id === 'top' && ['drum', 'bucket'].includes(p.shape)) return true;                       // the lid is worth a picture
    const r = spots[id]; if (!r) return false; const m = .06, W = r[2] - r[0], H = r[3] - r[1]; g.fillStyle = base; g.fillRect(0, 0, 80, 80); const [R, G, B] = g.getImageData(0, 0, 1, 1).data;
    g.drawImage(sheet, (r[0] + W * m - s.area.x) * k, (r[1] + H * m - s.area.y) * k, W * (1 - 2 * m) * k, H * (1 - 2 * m) * k, 0, 0, 80, 80);
    const d = g.getImageData(0, 0, 80, 80).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - R) + Math.abs(d[i + 1] - G) + Math.abs(d[i + 2] - B) > 36) n++; return n > 6400 * .006;
  });
}

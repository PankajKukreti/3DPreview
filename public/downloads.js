// VERSION v35
// downloads.js: pictures and the client PDF. File names and types are chosen here, not by the person.
import { shapeOf } from './shapes.js';
import { fullName } from './sides.js';
export { SIDE_NAMES as VIEW_NAMES } from './sides.js';

export async function saveFile(name, blob) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
const clean = t => t.replace(/[^\p{L}\p{M}\d ._-]/gu, ' ').replace(/\s+/g, ' ').trim();
export const fileName = (p, part) => [p.company, fullName(p), part].map(t => clean(t || '')).filter(Boolean).join(' - ');

export const breathe = () => new Promise(r => setTimeout(r, 40));        // lets the button show its progress
// the soft grey is only for the screen: the picture has no background, unless you chose one yourself
export const clear = p => p.look.background.none || p.look.background.colour?.toLowerCase() === '#e6e6e6';

export const sizeText = p => { const s = shapeOf(p).size(p.width, p); return s ? [['W', s.w], ['H', s.h], [shapeOf(p).third || 'D', s.d]].map(([k, n]) => k + '\u00a0' + (p.shape === 'book' ? n : Math.round(n))).join(' × ') + '\u00a0' + (shapeOf(p).unit || 'mm') : ''; };

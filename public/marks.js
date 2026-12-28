// VERSION v34l
// marks.js: the places on a keyline where no design may go, and the client's logo. One list for every screen, the keyline file and the PDF.
// All numbers are millimetres on the flat design, from the left and from the top.
import { kind } from './kinds.js';
const OWN = { drum: kind('drum').DRUM_MARKS, bucket: kind('bucket').DRUM_MARKS };
export const GREY = '#dfe3e0', LINE = '#e9272a', SOFT = '#6b746f';
// the label boxes and the logo belong to the product; the handle and the bump belong to the drum
export function marksOf(p) { return OWN[p?.shape] ? { boxes: p.areas || [], ...OWN[p.shape], logo: p.logo || null } : null; }
const n = v => Math.round(v * 10) / 10;
export const wordsFor = b => [b.name || 'Label area', `${n(b.w)} × ${n(b.h)} mm`, 'keep free'];
// draws them in any 2D canvas. k = pixels for one millimetre
export function drawMarks(g, m, k) {
  const say = (t, x, y, s, c = SOFT, w = 400) => { g.font = `${w} ${s * k}px system-ui, "Segoe UI", sans-serif`; g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x * k, y * k); };
  g.save(); g.fillStyle = GREY; g.strokeStyle = LINE; g.lineWidth = .6 * k;
  g.fillRect(0, m.bump[0] * k, m.width * k, (m.bump[1] - m.bump[0]) * k); for (const b of m.boxes) g.fillRect(b.x * k, b.y * k, b.w * k, b.h * k);
  for (const [x, y] of m.ears) { g.beginPath(); g.arc(x * k, y * k, m.ear * k, 0, 7); g.fill(); g.stroke(); }
  for (const x of [m.width / 4, m.width * 3 / 4]) say('Bump · no text or logo', x, (m.bump[0] + m.bump[1]) / 2 + .2, 4.6);
  for (const b of m.boxes) { const s = Math.min(8, b.w / 9), [a, c, d] = wordsFor(b), y = b.y + b.h / 2; say(a, b.x + b.w / 2, y - s * 1.4, s, '#1d2320', 600); say(c, b.x + b.w / 2, y, s * .8); say(d, b.x + b.w / 2, y + s * 1.25, s * .8); }
  say('Handle', m.ears[1][0], m.ears[1][1], 5); g.restore(); if (m.logo) drawLogo(g, m.logo, m.logo.x * k, m.logo.y * k, m.logo.w * k, false);
}
export function drawLogo(g, logo, x, y, w, colour) {
  const s = w / logo.box[2]; g.save(); g.translate(x, y); g.scale(s, s); g.translate(-logo.box[0], -logo.box[1]);
  if (colour) { const f = g.createLinearGradient(...logo.line); logo.colours.forEach((c, i, a) => f.addColorStop(i / (a.length - 1), c)); g.fillStyle = f; } else { g.fillStyle = '#fff'; g.strokeStyle = SOFT; g.lineWidth = 4.5; g.lineJoin = 'round'; }
  for (const d of logo.paths) { const p = new Path2D(d); g.fill(p); if (!colour) g.stroke(p); } g.restore();
}

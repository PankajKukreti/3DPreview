// VERSION v36
// maincolour.js: the strongest colour of a picture, for a cap that should match the label. White, grey and black do not count. Nothing found: ''
import { canvas } from '../artwork.js';
// from, to: which part of the width is looked at (0 to 1)
export function mainColour(pic, from = 0, to = 1) {
  const W = pic.naturalWidth || pic.width, H = pic.naturalHeight || pic.height, c = canvas(80, 110), g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, 80, 110); g.drawImage(pic, W * from, 0, W * (to - from), H, 0, 0, 80, 110);
  const d = g.getImageData(0, 0, 80, 110).data, heaps = new Map(); for (let i = 0; i < d.length; i += 4) {
    const r = d[i], a = d[i + 1], b = d[i + 2], hi = Math.max(r, a, b), lo = Math.min(r, a, b); if (hi < 50 || hi - lo < 46) continue;
    const key = (r >> 5) + '_' + (a >> 5) + '_' + (b >> 5), h = heaps.get(key) || [0, 0, 0, 0]; h[0]++; h[1] += r; h[2] += a; h[3] += b; heaps.set(key, h);
  }
  const top = [...heaps.values()].sort((a, b) => b[0] - a[0])[0]; return top && top[0] > 90 ? '#' + top.slice(1).map(v => Math.round(v / top[0]).toString(16).padStart(2, '0')).join('') : '';
}

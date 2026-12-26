// VERSION v34f
// pictures.js: the one place that makes product pictures. Always square, the whole product inside, no background.
import { toBlob, canvas } from './artwork.js';
export const cut = (viewer, size, view) => viewer.draw(size, size, view ? { view, transparent: true } : { fit: true, transparent: true });
export const png = c => toBlob(c, 'image/png');
export async function picture(src) {                                // a picture that does not give up: it tries again by itself, sooner first, then slower
  for (let n = 0; ; n++) {
    const i = new Image(); i.src = n && !/^(data|blob):/.test(src) ? src + '?again=' + n : src;
    if (await Promise.race([new Promise(r => { i.onload = () => r(true); i.onerror = () => r(false); }), new Promise(r => setTimeout(r, 25000))])) { try { await i.decode(); } catch { } return i; }
    await new Promise(r => setTimeout(r, Math.min(8000, 700 * 2 ** n)));
  }
}
export async function asCanvas(src) { const i = await picture(src), c = canvas(i.naturalWidth, i.naturalHeight); c.getContext('2d').drawImage(i, 0, 0); return c; }
export const asPng = async src => png(await asCanvas(src));
// only the product itself, with nothing empty round it
export function trim(img) {
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = Math.min(1, 1400 / w), c = Object.assign(document.createElement('canvas'), { width: Math.round(w * k), height: Math.round(h * k) }), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, c.width, c.height);
  const d = g.getImageData(0, 0, c.width, c.height).data; let a = c.width, b = 0, t = c.height, e = 0; for (let i = 3, n = 0; i < d.length; i += 4, n++) if (d[i] > 190) { const x = n % c.width, y = (n / c.width) | 0; if (x < a) a = x; if (x > b) b = x; if (y < t) t = y; if (y > e) e = y; }
  if (b <= a || e <= t) return null; const o = Object.assign(document.createElement('canvas'), { width: b - a + 1, height: e - t + 1 }); o.getContext('2d').drawImage(c, -a, -t); return o;
}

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


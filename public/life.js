// VERSION v35
// life.js: three real-life pictures for a product. The tool writes the prompt, ChatGPT makes the picture, you add it in the product window.
import { toBlob, loadImage } from './artwork.js';
export const LIFE = [{ id: 'main', name: 'Main picture' }, { id: 'next', name: 'Where used' }, { id: 'use', name: 'In use' }];
export const SHOOT = ['stand', 'tilt', 'above', 'pair'], ALL_LIFE = [...LIFE.map(q => q.id), ...SHOOT];                          // a product shoot, made for the book

const LIKE = [[80, 'an egg cup'], [130, 'a coffee mug'], [250, 'a wine glass'], [380, 'a wine bottle'], [700, 'a kitchen chair seat'], [1e9, 'a standing adult, about 170 cm']];
// the same rules in every prompt: the pack stays as it is in the attached picture, only the scene changes
export function prompt(id, { name, noun, size, place }) {
  const n = (size || '').match(/[\d.]+/g), m = n?.length === 3 && n, k = /in$/.test(size || '') ? 25.4 : 1, high = m && m[1] * k, cm = v => { const c = v * k / 10; return c < 10 ? Math.round(c * 10) / 10 : Math.round(c); };          // width, height, depth, as in sizeText
  const real = m ? `Real size: ${cm(m[1])} cm high, ${cm(m[0])} cm wide, ${/Gusset/.test(size) ? `bottom gusset ${cm(m[2])} cm` : cm(m[2]) + ' cm deep'}. Its height is close to ${LIKE.find(q => high <= q[0])[1]}. Everything around it must be in true proportion to this.` : 'Keep the product in true proportion to everything around it.';
  const booth = noun === 'Promotion booth', where = place || (booth ? 'a shopping mall' : 'the place where this product is normally used');
  const scene = {
    main: `The product is large and in the centre, about 75% of the height, standing on a low round white platform seen from the same camera angle as the product. Plain background in the main colour of the product, a little lighter behind it. Nothing else.`,
    next: `Realistic photo. The product stands in front, on the right. Behind it: ${where}. Camera at the height of the product, natural daylight, background slightly soft.`,
    use: booth ? `Realistic photo in ${where}. One adult stands beside the booth, looking at it. The front faces the camera.` : `Realistic photo. One adult hand holds the product upright, slightly above the surface. Behind it, softly blurred: ${where}. The front is sharp and faces the camera. The hand fits the product naturally. No face.`,
  }[id];
  return `Use the attached product picture. Keep the product exactly as it is: same angle, same shape, colours, logo and text. Do not tilt it and do not open it. Change only the scene.\n\nProduct: ${name}, ${noun.toLowerCase()}.\nSquare picture, high resolution. ${scene}\n\n${real}\n\nOnly one product. No added text, no other brands.`;
}
export async function square(file) {                                      // always square, and never cuts the product
  const url = URL.createObjectURL(file), i = await loadImage(url), S = Math.min(1600, Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, S, S); if (Math.abs(i.width / i.height - 1) > .02) { const k = S / Math.min(i.width, i.height) * 1.1; g.filter = 'blur(40px)'; g.drawImage(i, (S - i.width * k) / 2, (S - i.height * k) / 2, i.width * k, i.height * k); g.filter = 'none'; }
  const k = S / Math.max(i.width, i.height); g.imageSmoothingQuality = 'high'; g.drawImage(i, (S - i.width * k) / 2, (S - i.height * k) / 2, i.width * k, i.height * k); URL.revokeObjectURL(url); return toBlob(c, 'image/jpeg', .9);
}

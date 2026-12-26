// VERSION v34f
// book.js: a closed paperback. One cover goes round it: back, spine, front. The other three sides are plain paper edges. There are no inside pages.
// Sizes are in millimetres and turned into 3D units with U.
import * as THREE from 'three';
import { makeSign } from './panels.js';
const U = .01, IN = 25.4, W = 5.07 * IN, D = 1.447 * IN, H = 7.79 * IN, L = 2 * W + D, N = 560, STEP = L / N, R = 1, ARC = Math.PI * R / 2, MID = Math.round((W + D + W / 2) / STEP);
export const BOOK = { w: 5.07, d: 1.447, h: 7.79 };
export const BOOK_PANELS = [['Back cover', 0, W, '5.07 × 7.79 in'], ['Spine', W, D, '1.447 × 7.79 in'], ['Front cover', W + D, W, '5.07 × 7.79 in']], BOOK_LABEL = { w: L, h: H };
const FOLDS = [W, W + D], heading = s => { let a = 180; for (const c of FOLDS) a -= 90 * Math.min(1, Math.max(0, (s - c + ARC / 2) / ARC)); return a * Math.PI / 180; };
// finer steps at the two folds, so the edges are crisp
const S = [...new Set([...Array.from({ length: N + 1 }, (_, i) => i * STEP), ...FOLDS.flatMap(c => Array.from({ length: 13 }, (_, i) => c - ARC / 2 + ARC * i / 12))])].sort((a, b) => a - b), mid = S.indexOf(MID * STEP);
function path(roll) {                                             // roll 0 = round the book, 1 = flat
  const k = 1 - roll, p = S.map(s => [0, 0, heading(s) * k]); p[mid] = [0, D / 2 * k, p[mid][2]];
  for (let i = mid + 1; i < S.length; i++) { const a = (p[i][2] + p[i - 1][2]) / 2, d = S[i] - S[i - 1]; p[i][0] = p[i - 1][0] + Math.cos(a) * d; p[i][1] = p[i - 1][1] + Math.sin(a) * d; }
  for (let i = mid - 1; i >= 0; i--) { const a = (p[i][2] + p[i + 1][2]) / 2, d = S[i + 1] - S[i]; p[i][0] = p[i + 1][0] - Math.cos(a) * d; p[i][1] = p[i + 1][1] - Math.sin(a) * d; }
  return p;
}
const at = (p, s, y, out) => { let i = 0, j = S.length - 1; while (j - i > 1) { const m = (i + j) >> 1; S[m] <= s ? i = m : j = m; } const t = Math.min(1, Math.max(0, (s - S[i]) / (S[j] - S[i]))), a = p[i], b = p[j], g = a[2] + (b[2] - a[2]) * t; return [(a[0] + (b[0] - a[0]) * t - Math.sin(g) * out) * U, y * U, (a[1] + (b[1] - a[1]) * t + Math.cos(g) * out) * U]; };
function paper() {                                                // the edges of the pages: fine lines, no print
  const c = Object.assign(document.createElement('canvas'), { width: 512, height: 64 }), g = c.getContext('2d'); g.fillStyle = '#efe6d3'; g.fillRect(0, 0, 512, 64); let r = 7; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647;
  for (let x = 0; x < 512; x++) { g.fillStyle = `rgba(${rnd() < .5 ? '120,98,66' : '255,250,238'},${(.05 + rnd() * .26).toFixed(3)})`; g.fillRect(x, 0, 1, 64); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
export function makeBook({ artShader, redMat }) {
  const root = new THREE.Group(), outer = new THREE.MeshPhysicalMaterial({ roughness: .5, clearcoat: .18, clearcoatRoughness: .4, side: THREE.DoubleSide }); outer.onBeforeCompile = artShader(outer);
  const body = new THREE.BufferGeometry(), uv = [], idx = []; S.forEach((s, c) => { uv.push(s / L, 0, s / L, 1); if (c < S.length - 1) { const a = c * 2; idx.push(a, a + 2, a + 3, a, a + 3, a + 1); } });
  for (const n of ['position', 'normal']) body.setAttribute(n, new THREE.Float32BufferAttribute(new Float32Array(S.length * 6), 3)); body.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); body.setIndex(idx);
  const cover = new THREE.Mesh(body, outer); cover.castShadow = cover.receiveShadow = true; cover.frustumCulled = false; root.add(cover);

  // the paper block: a little smaller than the cover
  const map = paper(), pages = new THREE.MeshStandardMaterial({ map, roughness: .95 }), bw = W - 1.3, bh = H - 1.2, bd = D - .6, block = new THREE.BoxGeometry(bw * U, bh * U, bd * U), q = block.attributes.uv;
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const n = f * 4 + i, u = q.getX(n), v = q.getY(n); f === 2 || f === 3 ? q.setXY(n, v, u) : q.setXY(n, u, v); }       // lines run along the pages
  const paperBlock = new THREE.Mesh(block, pages); paperBlock.position.set(-.1 * U, H / 2 * U, 0); paperBlock.castShadow = paperBlock.receiveShadow = true; root.add(paperBlock);

  // red lines: the edges and the two folds
  const strips = []; for (const s of [0, W, W + D, L]) for (let y = 0; y < H; y += H / 8) strips.push([Math.max(0, s - .4), y, Math.min(L, s + .4), y + H / 8]);
  for (const y of [0, H - .8]) for (let i = 0; i < S.length - 1; i++) strips.push([S[i], y, S[i + 1], y + .8]);
  const redGeo = new THREE.BufferGeometry(); redGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(strips.length * 18), 3)); const red = new THREE.Mesh(redGeo, redMat); red.renderOrder = 3; red.frustumCulled = false; root.add(red);
  const names = new THREE.Group(); root.add(names); for (const [name, s, w, size] of BOOK_PANELS) { const sign = makeSign(name, size, .0013); sign.position.set((s + w / 2 - S[mid]) * U, (H + 14) * U, .02); names.add(sign); }

  const bounds = new THREE.Box3(); let rolled = NaN;
  function shape(roll) {
    if (roll === rolled) return; rolled = roll; const p = path(roll), P = body.attributes.position, M = body.attributes.normal; let i = 0;
    for (const [x, z, a] of p) for (const y of [0, H]) { P.setXYZ(i, x * U, y * U, z * U); M.setXYZ(i++, -Math.sin(a), 0, Math.cos(a)); }
    P.needsUpdate = M.needsUpdate = true; i = 0; const Q = redGeo.attributes.position;
    for (const [s0, y0, s1, y1] of strips) for (const [s, y] of [[s0, y0], [s1, y0], [s1, y1], [s0, y0], [s1, y1], [s0, y1]]) Q.setXYZ(i++, ...at(p, s, y, .25));
    Q.needsUpdate = true; body.computeBoundingBox(); bounds.copy(body.boundingBox);
  }
  function outline() { const p = path(rolled), out = [], c = [0, 0]; for (let i = 0; i < S.length - 1; i += 6) { const j = Math.min(S.length - 1, i + 6), a = [p[i][0] * U, 0, p[i][1] * U], b = [p[j][0] * U, 0, p[j][1] * U], h = H * U; out.push(...a, ...b, b[0], h, b[2], ...a, b[0], h, b[2], a[0], h, a[2]); if (rolled < .5) out.push(c[0], 0, c[1], ...a, ...b, c[0], h, c[1], b[0], h, b[2], a[0], h, a[2]); } return out; }
  const PLAIN = new THREE.Color('#ffffff'), INK = new THREE.Color('#ffffff');
  function mix(m) { const o = Math.max(0, 1 - (Number.isNaN(rolled) ? 0 : rolled) * 9); paperBlock.visible = o > .01; pages.opacity = o; pages.transparent = o < .999; pages.depthWrite = o > .95; pages.map = m.white > .5 ? null : map; if (pages.userData.plain !== m.white > .5) { pages.userData.plain = m.white > .5; pages.needsUpdate = true; } pages.color.copy(INK).lerp(PLAIN, m.white); cover.receiveShadow = m.white <= .001; red.visible = m.lines > .01; names.visible = m.labels > .01; names.children.forEach(n => { n.material.opacity = m.labels; }); }
  shape(0); return { root, outer, skins: [], bounds, shape, outline, mix, wide: 1.6, head: .3 };
}
// what the tool needs to know about this product: its keyline page, the design area and its size
// the book's cover, laid flat: back, spine, front. 72 points = 1 inch
export const SHAPE = {
  name: 'Paperback book', noun: 'Book', unit: 'in', page: { w: 834.264, h: 560.88 }, area: { x: 0, y: 0, w: 834.264, h: 560.88 }, scale: 4.1667,
  panels: [{ id: 'wrap', pts: [[0, 0], [834.264, 0], [834.264, 560.88], [0, 560.88]], art: 1 }], label: { ...BOOK_LABEL, panels: BOOK_PANELS }, size: () => ({ ...BOOK, top: BOOK.d }),
};
export const make = makeBook;

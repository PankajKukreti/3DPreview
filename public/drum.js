// VERSION v34f
// drum.js: the 18 litre paint drum. One design goes round a steel body with a raised ring; flower lid, base and handle are metal.
// Sizes are in millimetres and turned into 3D units with U. Real 18 litre drum: 297 mm at the top, 275 mm at the base, 370 mm high.
import * as THREE from 'three';
import { makeSign } from './panels.js';
const U = .01, L = 913.96, H = 355, FACE = 368.28,          // H = the steel, FACE = the design. A square on the design is a square on the drum
  FLAT = L / Math.PI / 2, R = 144, LOW = 136.5, MID = L / 4, N = 228, STEP = L / N, RING = 253, BULGE = 3.4;
export const DRUM = { w: 297, d: 297, h: 370 }, DRUM_LABEL = { w: L, h: FACE };
export const DRUM_PANELS = [['Front panel', 0, L / 2, '457 × 368 mm'], ['Back panel', L / 2, L / 2, '457 × 368 mm']];
export const DRUM_KEY = { x: 105.07, y: 87.91, w: 2590.74, h: 1043.94, ring: [371.68, 392.19], trim: [230.69, 989.08], mid: [752.75, 1400.05, 2048.13], ears: [168.54, 1400.05], earY: 310.47, earR: 29.86 };
// where the handle and the bump sit on the flat design, in millimetres from the left and the top
export const DRUM_MARKS = { width: L, bump: [100.1, 107.33], ears: [[0, 78.5], [L / 2, 78.5], [L, 78.5]], ear: 10.53 };
// how far the steel stands out from an even tube: narrower at the base, and the raised ring
const LEAN = (R - LOW) / H, ring = y => BULGE * Math.exp(-(((y - RING) / 3.8) ** 2)), out = y => LOW - FLAT + LEAN * y + ring(y), slope = y => LEAN + ring(y) * -2 * (y - RING) / 3.8 ** 2;
// how high a point of the drum lies on the design: the narrower the drum, the smaller the design, in both directions
const face = y => FLAT / LEAN * Math.log(1 + LEAN * y / LOW), level = (y, k) => y * k + face(y) * (1 - k);
const ROWS = [0, 70, 140, 200, ...Array.from({ length: 17 }, (_, i) => RING - 10 + i * 1.25), 310, H];
// roll 0 = round the drum, 1 = flat. Returns the place and the way the surface looks
function at(s, k) { const a = (s - MID) / FLAT * k; return k < 1e-4 ? [s - MID, 0, 0] : [FLAT / k * Math.sin(a), FLAT / k * (Math.cos(a) - 1) + FLAT * k, a]; }
const spot = (s, y, o, k) => { const [x, z, a] = at(s, k), r = o + out(y) * k; return [(x + Math.sin(a) * r) * U, level(y, k) * U, (z + Math.cos(a) * r) * U]; };
const lathe = pts => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r * U, y * U)), 144);
const TABS = 14, WIDE = Math.PI * 2 / TABS;
function petals() {                                               // the flower edge: wide tabs that are bent down over the drum
  const cols = TABS * 28, rows = 7, pos = [], idx = [];
  for (let c = 0; c <= cols; c++) {
    const t = c / cols * Math.PI * 2, m = Math.abs(((t / WIDE + 1) % 1) - .5) * 2 * WIDE * R / 2, e = Math.min(1, Math.max(0, (24.5 - m) / 10)), deep = 2.5 + 16 * e * e * (3 - 2 * e);
    for (let i = 0; i <= rows; i++) { const q = i / rows, r = R + 6.8 - 3.2 * Math.sin(q * Math.PI * .8) + deep * q * .24; pos.push(Math.sin(t) * r * U, (H + .5 - deep * q) * U, Math.cos(t) * r * U); if (c < cols && i < rows) { const a = c * (rows + 1) + i, b = a + rows + 1; idx.push(a, a + 1, b + 1, a, b + 1, b); } }
  }
  const g = new THREE.BufferGeometry(), uv = []; for (let c = 0; c <= cols; c++) for (let i = 0; i <= rows; i++) uv.push(c / cols, .2 + .6 * (1 - i / rows)); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const noise = () => { let r = 11; return () => (r = r * 16807 % 2147483647) / 2147483647; };
function picture(w, h, draw, colour = true) { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (colour) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
// light and dark bands of rolled tin, seen round the drum. Baked in: they stay on the metal when it turns
const SHINE = [[0, 232], [.05, 206], [.1, 158], [.15, 196], [.2, 244], [.26, 214], [.33, 150], [.4, 186], [.46, 236], [.52, 210], [.58, 154], [.65, 200], [.71, 247], [.78, 208], [.85, 148], [.92, 194], [1, 232]], tone = v => `rgb(${v},${Math.round(v * .985)},${Math.round(v * .955)})`;
function tin() {
  const rnd = noise(), dust = (g, w, h, a) => { const d = g.getImageData(0, 0, w, h); for (let i = 0; i < d.data.length; i += 4) { const n = (rnd() - .5) * a; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; } g.putImageData(d, 0, 0); };
  const band = picture(2048, 64, (g, w, h) => { const f = g.createLinearGradient(0, 0, w, 0); for (const [p, v] of SHINE) f.addColorStop(p, tone(v)); g.fillStyle = f; g.fillRect(0, 0, w, h); dust(g, w, h, 7); });
  // the lid: one even colour with a soft light across it, no rings and no rays
  const disc = picture(512, 512, (g, w, h) => { const f = g.createLinearGradient(0, h * .1, w, h * .9); for (const [p, v] of [[0, 206], [.3, 224], [.5, 240], [.7, 226], [1, 204]]) f.addColorStop(p, tone(v)); g.fillStyle = f; g.fillRect(0, 0, w, h); dust(g, w, h, 6); });
  return [band, disc];
}
// matte paint: a very fine grain you can feel, no gloss
function paint() { const rnd = noise(), t = picture(512, 512, (g, w, h) => { const d = g.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (rnd() + rnd() - 1) * 110; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }, false); t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 2.7); return t; }
export function makeDrum({ artShader, redMat, scene }) {
  const root = new THREE.Group(), metal = new THREE.Group(); root.add(metal);
  const [band, disc] = tin(), cup = new THREE.MeshStandardMaterial({ color: '#cfccc6', metalness: .9, roughness: .34, side: THREE.DoubleSide }), white = new THREE.MeshStandardMaterial({ color: '#f2f1ee', roughness: .55 }), steel = new THREE.MeshStandardMaterial({ map: band, metalness: .82, roughness: .44, side: THREE.DoubleSide }), wire = new THREE.MeshStandardMaterial({ color: '#c9c6c0', metalness: 1, roughness: .3 }), lidMat = new THREE.MeshStandardMaterial({ map: disc, metalness: .78, roughness: .46, side: THREE.DoubleSide }), dark = new THREE.MeshStandardMaterial({ color: '#2b2726', roughness: .9 }), metals = [steel, wire, lidMat, dark, cup, white];
  for (const m of metals) { m.envMap = scene.environment; m.envMapRotation = scene.environmentRotation; }
  const add = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; metal.add(o); return o; };

  // base, rim and lid
  add(lathe([[LOW - 3, 2.6], [LOW + .7, 3], [LOW + 2.4, 1.2], [LOW + 2.8, -2.2], [LOW + 1.8, -5.4], [LOW - 1, -6.2], [LOW - 4, -5], [LOW - 5, -2], [0, -2]]), steel);
  add(lathe([[R + 6.6, H - .5], [R + 7.6, H + 2], [R + 7.4, H + 5], [R + 5.6, H + 7.6], [R + 2.4, H + 8.6], [R - 1, H + 7.8], [R - 3, H + 5.4], [R - 3.8, H + 1], [R - 4.6, H - 4], [R - 7, H - 5.6]]), steel);
  const lid = add(lathe([[R - 7, H - 5.6], [R - 13, H - 5.8], [R - 16, H - 4.9], [R - 18.5, H - 3.4], [R - 21, H - 3], [R - 60, H - 3], [0, H - 3]]), lidMat); { const P = lid.geometry.attributes.position, q = lid.geometry.attributes.uv; for (let i = 0; i < P.count; i++) q.setXY(i, .5 + P.getX(i) / (2 * R * U), .5 + P.getZ(i) / (2 * R * U)); }
  add(petals(), steel);
  for (let i = 0; i < TABS; i++) { const t = (i + .5) * WIDE, r = R + 8.1, o = add(new THREE.CircleGeometry(2.3 * U, 20), dark); o.position.set(Math.sin(t) * r * U, (H - 9.5) * U, Math.cos(t) * r * U); o.rotation.y = t; }

  // handle: two ears and a wire that hangs down behind
  const earY = 277.7, X = R + 13;
  for (const side of [-1, 1]) add(new THREE.LatheGeometry([[2.5, 2.5], [2.6, 6.6], [3.3, 7.4], [4.8, 7.2], [5.6, 5.6], [8.4, 5], [9.2, 6.2], [10.8, 6.4], [12, 5.2], [12.5, 3], [12.8, -4]].map(([r, y]) => new THREE.Vector2(r * U, y * U)), 48).rotateZ(-side * Math.PI / 2).translate(side * (R - 1.6) * U, earY * U, 0), cup);
  for (const side of [-1, 1]) add(new THREE.CircleGeometry(2.6 * U, 20).rotateY(side * Math.PI / 2).translate(side * (R + 1.2) * U, earY * U, 0), dark);      // the hole the wire goes into
  // seen from the hole: straight out, then away from the drum to the grip. It hangs behind, in one flat plane
  const bow = new THREE.Group(), half = [[0, 0], [6, 0], [11.5, 0], [14.5, 5], [13, 34], [2, 84], [-22, 130], [-58, 164], [-96, 178], [-118, 181], [-155, 182]], drop = .62, side3 = Math.sqrt(1 - drop * drop), pts = [];
  for (const sign of [1, -1]) { const line = half.map(([a, b]) => new THREE.Vector3(sign * (R + a) * U, (earY - b * drop) * U, -b * side3 * 1.26 * U)); pts.push(...(sign > 0 ? line : line.reverse())); }
  const put = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = true; bow.add(o); }; metal.add(bow);
  put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 260, 1.7 * U, 10), wire);
  put(new THREE.LatheGeometry([[1.8, -46], [5.6, -45.4], [6.8, -42], [6.6, -34], [5.7, -25], [6.7, -15], [5.8, -5], [5.8, 5], [6.7, 15], [5.7, 25], [6.6, 34], [6.8, 42], [5.6, 45.4], [1.8, 46]].map(([r, y]) => new THREE.Vector2(r * U, y * U)), 32).rotateZ(Math.PI / 2).translate(0, (earY - 182 * drop) * U, -182 * side3 * 1.26 * U), white);

  // the printed body
  // two halves, front and back. Each has a picture of its own, so small text gets twice the pixels
  const n = ROWS.length, HALF = N / 2, grain = paint(), halves = [0, 1].map(h => {
    const m = new THREE.MeshPhysicalMaterial({ roughness: .62, bumpMap: grain, bumpScale: .4, side: THREE.DoubleSide }), make = artShader(m);
    m.onBeforeCompile = (...q) => { make(...q); q[0].fragmentShader = q[0].fragmentShader.replace('#include <normal_fragment_maps>', 'vec3 plainNormal = normal;\n#include <normal_fragment_maps>\nnormal = normalize(mix(normal, plainNormal, smoothstep(.5, .72, min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b)))));'); };      // no grain on white text, logos and the QR code
    const g = new THREE.BufferGeometry(), uv = [], idx = []; for (let c = 0; c <= HALF; c++) for (let r = 0; r < n; r++) { uv.push(c / HALF, face(ROWS[r]) / FACE); if (c < HALF && r < n - 1) { const a = c * n + r, b = a + n; idx.push(a, b, b + 1, a, b + 1, a + 1); } }
    for (const k of ['position', 'normal']) g.setAttribute(k, new THREE.Float32BufferAttribute(new Float32Array((HALF + 1) * n * 3), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; root.add(o); return { m, g, o, from: h * HALF };
  }), outer = halves[0].m;

  // red lines: the edges, the middle of the drum and the raised ring
  const up = d => LOW / LEAN * (Math.exp((FACE - d) * LEAN / FLAT) - 1);          // millimetres from the top of the design: how high on the steel
  let strips = []; const fixed = strips, box = (a, b, c, d) => strips.push([a, b, c, b, c, d, a, d]);
   for (const s of [0, L / 2, L]) for (let y = 0; y < H; y += H / 24) box(Math.max(0, s - .7), y, Math.min(L, s + .7), y + H / 24);
  for (const y of [0, up(DRUM_MARKS.bump[1]), up(DRUM_MARKS.bump[0]), H - 1.4]) for (let c = 0; c < N; c++) box(c * STEP, y, (c + 1) * STEP, y + 1.2);
  for (const [cx, cy] of DRUM_MARKS.ears) for (let i = 0; i < 48; i++) { const [a, b] = [i, i + 1].map(q => q * Math.PI / 24), at = (t, r) => [cx + Math.sin(t) * r, up(cy - Math.cos(t) * r)], q = [...at(a, DRUM_MARKS.ear - .5), ...at(b, DRUM_MARKS.ear - .5), ...at(b, DRUM_MARKS.ear + .5), ...at(a, DRUM_MARKS.ear + .5)]; if (q.every((v, j) => j % 2 || (v >= 0 && v <= L))) strips.push(q); }
  const redGeo = new THREE.BufferGeometry(), room = () => redGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(strips.length * 18), 3)); room(); const red = new THREE.Mesh(redGeo, redMat); red.renderOrder = 3; red.frustumCulled = false; root.add(red);
  const names = new THREE.Group(); root.add(names); for (const [name, s, w, size] of DRUM_PANELS) { const sign = makeSign(name, size, .0026); sign.position.set((s + w / 2 - MID) * U, (FACE + 28) * U, .02); names.add(sign); }

  const bounds = new THREE.Box3(); let rolled = NaN;
  function shape(roll) {
    if (roll === rolled) return; rolled = roll; const k = 1 - roll; let i = 0; bounds.makeEmpty();
    for (const { g, from } of halves) { const P = g.attributes.position, M = g.attributes.normal; i = 0; for (let c = from; c <= from + HALF; c++) { const a = at(c * STEP, k)[2]; for (const y of ROWS) { const d = -slope(y) * k, l = Math.hypot(1, d); P.setXYZ(i, ...spot(c * STEP, y, 0, k)); M.setXYZ(i++, Math.sin(a) / l, d / l, Math.cos(a) / l); } } P.needsUpdate = M.needsUpdate = true; g.computeBoundingBox(); bounds.union(g.boundingBox); }
    i = 0; const Q = redGeo.attributes.position;
    for (const q of strips) for (const j of [0, 1, 2, 0, 2, 3]) Q.setXYZ(i++, ...spot(q[j * 2], q[j * 2 + 1], .5, k));
    Q.needsUpdate = true; if (roll < .5) { bounds.min.y = -6.2 * U; bounds.max.y = (H + 8.6) * U; bounds.min.x = -(R + 15) * U; bounds.max.x = (R + 15) * U; }
  }
  function marks(boxes) {                                         // the label boxes of this product
    strips = [...fixed]; for (const { x, y, w, h } of boxes) { for (const s of [x, x + w]) for (let i = 0; i < 12; i++) box(s - .5, up(y + h * (i + 1) / 12), s + .5, up(y + h * i / 12)); for (const d of [y, y + h]) { const n = Math.ceil(w / 4); for (let i = 0; i < n; i++) box(x + w * i / n, up(d + .5), x + w * (i + 1) / n, up(d - .5)); } }
    room(); rolled = NaN;
  }
  function outline() {                                            // simple solid for the shadow on the table
    const up = rolled < .5, o = [], top = (up ? H + 8 : FACE) * U, low = (up ? -6.2 : 0) * U, q = s => spot(s, 0, up ? 2 : 0, 1 - rolled);
    for (let c = 0; c < N; c += 4) { const a = q(c * STEP), b = q((c + 4) * STEP); o.push(a[0], low, a[2], b[0], low, b[2], b[0], top, b[2], a[0], low, a[2], b[0], top, b[2], a[0], top, a[2]); if (up) o.push(0, low, 0, a[0], low, a[2], b[0], low, b[2], 0, top, 0, b[0], top, b[2], a[0], top, a[2]); } return o;
  }
  const PLAIN = new THREE.Color('#dddbd6');
  function mix(m, look) {                                         // metal gone while flat
    const o = Math.max(0, 1 - (Number.isNaN(rolled) ? 0 : rolled) * 7); metal.visible = o > .01; for (const x of metals) { x.opacity = o; x.transparent = o < .999; x.depthWrite = o > .95; x.envMapIntensity = .92 * look.light / 100; }
    for (const q of halves) q.o.receiveShadow = m.white <= .001; bow.visible = look.cap; lidMat.color.set(look.capColour).lerp(PLAIN, m.white).multiplyScalar(1.16);  red.visible = m.lines > .01; names.visible = m.labels > .01; names.children.forEach(q => { q.material.opacity = m.labels; });
  }
  shape(0); return { root, outer, two: halves.map(q => q.m), skins: [halves[1].m], bounds, shape, marks, outline, mix, face() { }, extras: () => bow.visible && !(rolled > .5) ? pts.flatMap(p => [p.x, p.y + root.position.y, p.z]) : [], wide: 4.8, head: .6 };
}
// what the tool needs to know about this product: its keyline page, the design area and its size
export const SHAPE = {
  name: 'Paint drum 18 L', noun: 'Drum', page: { w: 2809.63, h: 1203.82 }, area: { x: DRUM_KEY.x, y: DRUM_KEY.y, w: DRUM_KEY.w, h: DRUM_KEY.h }, scale: 4,
  panels: [{ id: 'wrap', pts: (({ x, y, w, h }) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]])(DRUM_KEY), art: 1 }], label: { ...DRUM_LABEL, panels: DRUM_PANELS }, size: () => ({ ...DRUM, top: DRUM.d }),
};
export const make = makeDrum;

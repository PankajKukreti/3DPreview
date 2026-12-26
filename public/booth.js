// VERSION v34f
// booth.js: the promotion booth (counter, two poles, header) with a person beside it and height lines.
// Sizes are in inches from the reference drawing, turned into 3D units with U.
import * as THREE from 'three';
import { makeSign } from './panels.js';

const U = .04, LOW = .8, BOW = 1.4, PERSON = 67;                      // 67 inches = 170 cm
export const BOOTH = { w: 32, d: 15, h: 72, c: 32, hw: 30, hh: 10 };   // width, depth, full height, counter height, header width and height
let W, D, H, TALL, HEAD, FRONT;
export function setBooth(size) { const s = { ...BOOTH, ...size }; W = s.w; D = s.d; H = s.c; TALL = s.h; HEAD = [s.hw, s.hh]; FRONT = D / 2; }
setBooth();
// the panels laid flat: name, its place on the sheet (x, y, width, height)
export function boothPanels(size) { const s = { ...BOOTH, ...size }, y = s.hh + 4; return [['header', 'Header', s.d + s.w / 2 - s.hw / 2, 0, s.hw, s.hh], ['left', 'Left side', 0, y, s.d, s.c], ['front', 'Front', s.d, y, s.w, s.c], ['right', 'Right side', s.d + s.w, y, s.d, s.c]]; }
export const SLOTS = boothPanels();                                  // where the four pictures are kept, whatever the real size

const V = (x, y, z) => [x * U, y * U, z * U], bow = x => BOW * (1 - (x / (W / 2)) ** 2);
// where a point of a panel is: u from its left edge, v from its bottom, roll 0 standing, 1 laid flat
function spot(id, u, v, roll) {
  const a = (1 - roll) * Math.PI / 2, k = 1 - roll;
  if (id === 'header') return V(u - HEAD[0] / 2, v + (TALL - HEAD[1]) * k + (LOW + H + 4) * roll, .5 * k + FRONT * roll);
  if (id === 'front') return V(u - W / 2, v + LOW, FRONT + bow(u - W / 2) * k);
  const d = id === 'left' ? D - u : u, s = id === 'left' ? -1 : 1; return V(s * (W / 2 + d * Math.cos(a)), v + LOW, FRONT - d * Math.sin(a));
}
function slab(grow, r) {                                          // the table top and the base: the counter's outline, a little larger
  const s = new THREE.Shape(), x = W / 2 + grow, z = FRONT + grow, n = 24, p = (a, b) => new THREE.Vector2(a * U, b * U);
  s.moveTo(...p(-x + r, FRONT + grow)); s.quadraticCurveTo(...p(-x, FRONT + grow), ...p(-x, FRONT + grow - r)); s.lineTo(...p(-x, -z + r)); s.quadraticCurveTo(...p(-x, -z), ...p(-x + r, -z)); s.lineTo(...p(x - r, -z)); s.quadraticCurveTo(...p(x, -z), ...p(x, -z + r)); s.lineTo(...p(x, FRONT + grow - r)); s.quadraticCurveTo(...p(x, FRONT + grow), ...p(x - r, FRONT + grow));
  for (let i = 1; i < n; i++) { const q = (x - r) * (1 - 2 * i / n); s.lineTo(...p(q, FRONT + grow + BOW * (1 - (q / (x - r)) ** 2))); } s.closePath(); return s;
}
export const PERSON_HALF = [[4.2, 20], [5, 26], [15, 30.5], [21.5, 36], [24.5, 50], [26.5, 70], [28.5, 88], [28.6, 95], [25, 98], [22.6, 90], [20.4, 71], [17.4, 50], [16, 60], [15.6, 74], [18, 90], [18, 112], [15.4, 131], [14.6, 147], [11.6, 162], [15, 168], [13.4, 170], [4.4, 170], [4.8, 160], [5, 132], [2.2, 96]];   // half of a standing figure, also used by compare.js
function personShape() {                                          // a plain standing figure, 170 units tall
  const half = PERSON_HALF;
  const k = PERSON / 170 * U, p = ([x, y], s) => new THREE.Vector2(s * x * k, (170 - y) * k), s = new THREE.Shape(), all = [...half.map(q => p(q, 1)), ...[...half].reverse().map(q => p(q, -1))];
  s.moveTo(all[0].x, all[0].y); for (let i = 1; i <= all.length; i++) { const a = all[i % all.length], b = all[(i + 1) % all.length]; s.quadraticCurveTo(a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2); }
  const head = new THREE.Shape(); head.absellipse(0, (170 - 11.6) * k, 8.4 * k, 11.6 * k, 0, Math.PI * 2); return [s, head];
}

const tidy = n => Math.round(n * 10) / 10, feet = n => { const t = Math.round(n); return `${Math.floor(t / 12)} ft${t % 12 ? ` ${t % 12} in` : ''}`; };
export function makeBooth({ artShader, redMat, scene }) {
  const PANELS = boothPanels({ w: W, d: D, c: H, h: TALL, hw: HEAD[0], hh: HEAD[1] }), half = W / 2, px = W / 2 - 5.2;
  const root = new THREE.Group(), hard = new THREE.Group(); root.add(hard);
  const white = new THREE.MeshPhysicalMaterial({ color: '#ffffff' }), inside = new THREE.MeshStandardMaterial({ color: '#e9ebea', roughness: .8 }), pole = new THREE.MeshStandardMaterial({ color: '#f3f3f0', roughness: .32, metalness: .15 });
  for (const m of [inside, pole]) { m.envMap = scene.environment; m.envMapRotation = scene.environmentRotation; m.envMapIntensity = scene.userData.fill; }
  const add = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; hard.add(o); return o; };
  const plate = (grow, r, y, h) => add(new THREE.ExtrudeGeometry(slab(grow, r), { depth: h * U, bevelEnabled: true, bevelSize: .25 * U, bevelThickness: .25 * U, bevelSegments: 4, curveSegments: 12 }).rotateX(Math.PI / 2).translate(0, (y + h + .25) * U, 0), white);
  const box = (w, h, d, x, y, z, m) => add(new THREE.BoxGeometry(w * U, h * U, d * U).translate(x * U, y * U, z * U), m);
  plate(.3, 1.2, .1, .5); plate(1.1, 1.8, LOW + H + .15, .8);
  for (const s of [-1, 1]) { box(.4, H - .1, D - .1, s * (W / 2 - .28), LOW + H / 2, 0, inside); add(new THREE.CylinderGeometry(.45 * U, .45 * U, (TALL - LOW - H - 3) * U, 24).translate(s * px * U, (LOW + H + TALL - 1.5) / 2 * U, 0), pole); }
  box(W - .8, H - .1, .3, 0, LOW + H / 2, FRONT - .3, inside); box(W - 1, .6, D - 1, 0, LOW + H * .48, -.2, inside);
  add(new THREE.BoxGeometry(HEAD[0] * U, HEAD[1] * U, .3 * U).translate(0, (TALL - HEAD[1] / 2) * U, .33 * U), white); box(W * .75, .7, .35, 0, TALL - 3.6, 0, pole);

  // the printed panels
  const mats = {}, faces = [];
  for (const [id, , , , w, h] of PANELS) {
    const m = mats[id] = new THREE.MeshPhysicalMaterial({ color: '#ffffff' }); m.onBeforeCompile = artShader(m);
    const cols = id === 'front' ? 32 : 2, g = new THREE.BufferGeometry(), uv = [], idx = [], grid = [];
    for (let c = 0; c <= cols; c++) for (const r of [0, 1]) { grid.push([w * c / cols, h * r]); uv.push(c / cols, r); if (r && c < cols) { const a = c * 2; idx.push(a, a + 2, a + 3, a, a + 3, a + 1); } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(grid.length * 3), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; root.add(o); faces.push({ id, w, h, g, grid, o });
  }
  // red lines round every panel
  const strips = []; for (const { id, w, h } of faces) { const t = .13; for (let i = 0; i < 16; i++) { const a = w * i / 16, b = w * (i + 1) / 16; strips.push([id, a, 0, b, t], [id, a, h - t, b, h]); } strips.push([id, 0, 0, t, h], [id, w - t, 0, w, h]); }
  const redGeo = new THREE.BufferGeometry(); redGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(strips.length * 18), 3));
  const red = new THREE.Mesh(redGeo, redMat); red.renderOrder = 3; red.frustumCulled = false; root.add(red);
  const names = new THREE.Group(); root.add(names);
  for (const [, name, x, y, w, h] of PANELS) { const s = makeSign(name, `${tidy(w)} × ${tidy(h)} in`, .0016); s.position.set((x + w / 2 - D - W / 2) * U, y ? (LOW - 3.2) * U : (LOW + H + 4 + h + 3.2) * U, FRONT * U + .02); names.add(s); }

  // the person and the height lines always face you, and stand clear of the booth from every side
  const helper = new THREE.Group(); root.add(helper);
  const grey = new THREE.MeshBasicMaterial({ color: '#c3cbc7', transparent: true, toneMapped: false, side: THREE.DoubleSide }), ink = new THREE.MeshBasicMaterial({ color: '#59625d', transparent: true, toneMapped: false, side: THREE.DoubleSide }), PX = half + 17, soft = [grey, ink];
  helper.add(new THREE.Mesh(new THREE.ShapeGeometry(personShape(), 10).translate(PX * U, 0, 0), grey));
  const bar = (x, y, w, h) => helper.add(new THREE.Mesh(new THREE.PlaneGeometry(w * U, h * U).translate(x * U, y * U, 0), ink));
  function height(x, top, big, small) {
    bar(x, top / 2, .16, top); bar(x, .08, 2.4, .16); bar(x, top - .08, 2.4, .16);
    const s = makeSign(big, small, .00125); s.position.set(x * U, top * .56 * U, .01); s.renderOrder = 4; helper.add(s); soft.push(s.material);
  }
  height(-half - 9, TALL, feet(TALL), `${tidy(TALL)} in, ${Math.round(TALL * 2.54)} cm`); height(PX + 17, PERSON, '5 ft 7 in', '170 cm');

  // simple solids for the table shadow and for framing
  const parts = [new THREE.ExtrudeGeometry(slab(.3, 1.2), { depth: (LOW + H) * U, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, (LOW + H) * U, 0), new THREE.ExtrudeGeometry(slab(1.3, 1.8), { depth: 1.2 * U, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, (LOW + H + 1.2) * U, 0),
    new THREE.BoxGeometry(HEAD[0] * U, HEAD[1] * U, .5 * U).translate(0, (TALL - HEAD[1] / 2) * U, .3 * U), ...[-1, 1].map(s => new THREE.BoxGeometry(.9 * U, (TALL - H - 10) * U, .9 * U).translate(s * px * U, (TALL + H - 8) / 2 * U, 0))];
  const block = parts.flatMap(g => Array.from((g.index ? g.toNonIndexed() : g).attributes.position.array));

  const bounds = new THREE.Box3(); let rolled = NaN, turned = 0, withPerson = true;
  function shape(roll) {
    if (roll === rolled) return; rolled = roll; bounds.makeEmpty(); const v = new THREE.Vector3();
    for (const f of faces) { const P = f.g.attributes.position; f.grid.forEach(([a, b], i) => { const q = spot(f.id, a, b, roll); P.setXYZ(i, ...q); bounds.expandByPoint(v.set(...q)); }); P.needsUpdate = true; f.g.computeVertexNormals(); }
    const Q = redGeo.attributes.position; let i = 0; for (const [id, x0, y0, x1, y1] of strips) for (const [a, b] of [[x0, y0], [x1, y0], [x1, y1], [x0, y0], [x1, y1], [x0, y1]]) { const q = spot(id, a, b, roll), out = .06 * U; if (id === 'left' && roll < .5) q[0] -= out; else if (id === 'right' && roll < .5) q[0] += out; else q[2] += out; Q.setXYZ(i++, ...q); } Q.needsUpdate = true;
    if (roll < .5) bounds.set(new THREE.Vector3((-half - 1) * U, 0, (-FRONT - 1.5) * U), new THREE.Vector3((half + 1) * U, TALL * U, (FRONT + 2.5) * U));
  }
  function face(around, up) { turned = around; helper.rotation.y = around; helper.userData.up = up; helper.visible = withPerson && up < .75; helper.updateMatrixWorld(true); }
  function extras() { if (!helper.visible) return []; const c = Math.cos(turned), s = Math.sin(turned); return [[-half - 13, 0], [-half - 13, TALL], [PX + 21, 0], [PX + 21, TALL]].flatMap(([x, y]) => V(x * c, y, -x * s)); }
  function mix(m, look) {
    const flat = Number.isNaN(rolled) ? 0 : rolled, shown = Math.max(0, 1 - flat * 7), o = shown; hard.visible = shown > .01;
    for (const x of [white, inside, pole]) { x.opacity = o; x.transparent = o < .999; x.depthWrite = o > .95; } inside.envMapIntensity = pole.envMapIntensity = scene.userData.fill * look.light / 100; white.color.set(look.base);
    red.visible = m.lines > .01;
    withPerson = look.person !== false && shown > .01; helper.visible = withPerson && (helper.userData.up ?? 0) < .75; soft.forEach(x => { x.opacity = shown; });
    names.visible = m.labels > .01; names.children.forEach(n => { n.material.opacity = m.labels; });
  }
  shape(0);
  return { root, mats, outer: mats.front, skins: [mats.header, mats.left, mats.right, white], bounds, shape, outline: () => rolled < .5 ? [...block] : Array.from(faces[2].g.attributes.position.array.slice(0, 9)), mix, face, extras, reach: () => withPerson && rolled < .5 ? (half + 26) * U : 0, wide: (W / 2 + D + 4) * U, head: .25 };
}
// what the tool needs to know about this product: its keyline page, the design area and its size
// the booth's flat sheet: header above, then left side, front and right side in a row. 72 points = 1 inch, 3 inch margin
export const SHAPE = {
  name: 'Promotion booth', noun: 'Booth', group: 'booth', unit: 'in', page: { w: 4896, h: 3744 }, area: { x: 216, y: 216, w: 4464, h: 3312 }, scale: 1.6, units: 2.48, flat: p => boothPanels(p.booth),
  panels: SLOTS.map(([id, , x, y, w, h]) => { const a = 216 + x * 72, b = 216 + y * 72; return { id, pts: [[a, b], [a + w * 72, b], [a + w * 72, b + h * 72], [a, b + h * 72]], art: 1 }; }), size: (_, p) => { const s = { ...BOOTH, ...p?.booth }; return { w: s.w, d: s.d, h: s.h, top: s.d }; },
};
export const make = makeBooth;

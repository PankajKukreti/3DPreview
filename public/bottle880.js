// VERSION v36
// bottle880.js: the 880 ml handle bottle with two stickers, front and back. The shape stands in body880.js, the cut line of the stickers comes from the printer's file.
// Millimetres, turned into 3D units with U. On the keyline both stickers stand side by side, upright.
import * as THREE from 'three';
import { makeSign } from './panels.js';
import { buildBodyGeometry, buildCapGeometry, surfaceZ, STRIP_GLSL } from './body880.js';

const U = .01, L = 193.27, H = 140.30, WIDE = 95.08, BACK = 98.18, LOW = 7.5;          // both stickers together, one sticker, where the back one begins, how high it sits on the bottle
// the cut line of each sticker: mm from the left and from the top
const CUTS = [[[28.18,0.01],[26.62,0.06],[25.02,0.24],[23.41,0.58],[21.8,1.09],[20.22,1.83],[18.67,2.81],[17.19,4.06],[15.79,5.62],[14.49,7.51],[13.3,9.77],[11.49,14.4],[9.69,20.25],[7.92,26.98],[6.24,34.25],[4.7,41.7],[3.33,49.0],[2.19,55.81],[1.32,61.77],[0.77,66.54],[0.57,69.77],[0.57,70.08],[0.56,70.41],[0.55,70.76],[0.53,71.13],[0.51,71.53],[0.49,71.94],[0.46,72.37],[0.43,72.83],[0.4,73.31],[0.37,73.8],[0.15,77.44],[0.0,81.82],[0.03,86.84],[0.38,92.39],[1.16,98.34],[2.49,104.6],[4.49,111.04],[7.3,117.55],[11.03,124.02],[15.79,130.34],[16.91,131.35],[18.37,132.52],[20.19,133.81],[22.36,135.14],[24.9,136.44],[27.79,137.66],[31.05,138.71],[34.68,139.55],[38.67,140.1],[43.04,140.3],[43.86,140.28],[46.85,140.18],[50.56,139.89],[54.89,139.28],[59.7,138.17],[64.88,136.42],[70.29,133.87],[75.82,130.36],[81.34,125.73],[86.74,119.84],[91.88,112.52],[92.01,112.33],[92.33,111.84],[92.79,111.11],[93.33,110.18],[93.88,109.13],[94.39,108.0],[94.8,106.84],[95.05,105.72],[95.08,104.69],[94.84,103.8],[94.7,103.57],[94.53,103.36],[94.33,103.18],[94.1,103.02],[93.84,102.88],[93.55,102.77],[93.23,102.68],[92.87,102.61],[92.49,102.57],[92.08,102.55],[91.81,102.59],[91.53,102.61],[91.23,102.63],[90.92,102.64],[90.59,102.65],[88.26,102.49],[85.51,102.0],[82.43,101.15],[79.1,99.93],[75.58,98.31],[71.97,96.27],[68.33,93.79],[64.75,90.84],[61.31,87.41],[58.08,83.48],[54.62,77.33],[51.85,71.62],[49.7,66.3],[48.08,61.31],[46.92,56.6],[46.15,52.11],[45.68,47.79],[45.44,43.58],[45.35,39.44],[45.34,35.31],[45.34,34.19],[45.35,33.6],[45.37,32.99],[45.4,32.37],[45.44,31.72],[45.48,31.07],[45.54,30.4],[45.6,29.72],[45.66,29.02],[45.73,28.32],[45.8,27.61],[46.1,24.41],[46.31,21.13],[46.35,17.83],[46.11,14.6],[45.49,11.49],[44.4,8.59],[42.74,5.96],[40.41,3.67],[37.31,1.8],[33.36,0.41],[32.9,0.35],[32.42,0.3],[31.93,0.24],[31.43,0.19],[30.92,0.14],[30.39,0.1],[29.85,0.06],[29.3,0.03],[28.75,0.02],[28.18,0.01]],
  [[101.15,102.53],[100.75,102.55],[100.38,102.59],[100.03,102.66],[99.71,102.75],[99.42,102.86],[99.17,103.0],[98.94,103.16],[98.74,103.34],[98.57,103.55],[98.43,103.78],[98.18,104.67],[98.22,105.7],[98.47,106.82],[98.88,107.98],[99.39,109.11],[99.94,110.16],[100.47,111.08],[100.93,111.81],[101.25,112.3],[101.38,112.49],[106.52,119.81],[111.92,125.71],[117.44,130.33],[122.97,133.85],[128.39,136.4],[133.56,138.15],[138.37,139.26],[142.7,139.87],[146.42,140.16],[149.4,140.26],[150.18,140.28],[154.6,140.08],[158.59,139.53],[162.22,138.69],[165.48,137.63],[168.37,136.42],[170.9,135.11],[173.08,133.79],[174.9,132.5],[176.37,131.32],[177.48,130.31],[182.25,123.99],[185.97,117.52],[188.78,111.01],[190.78,104.57],[192.11,98.32],[192.89,92.36],[193.23,86.82],[193.27,81.8],[193.11,77.42],[192.89,73.78],[192.86,73.29],[192.83,72.81],[192.8,72.35],[192.78,71.92],[192.75,71.51],[192.73,71.11],[192.72,70.74],[192.7,70.39],[192.7,70.06],[192.69,69.75],[192.5,66.51],[191.94,61.75],[191.07,55.79],[189.93,48.98],[188.57,41.68],[187.02,34.23],[185.35,26.96],[183.58,20.23],[181.77,14.38],[179.97,9.75],[178.31,6.75],[176.45,4.42],[174.43,2.67],[172.3,1.43],[170.11,0.62],[167.91,0.17],[165.74,0.0],[163.65,0.03],[161.69,0.19],[159.91,0.39],[155.95,1.78],[152.86,3.65],[150.53,5.94],[148.87,8.57],[147.78,11.47],[147.16,14.58],[146.92,17.81],[146.95,21.1],[147.17,24.39],[147.47,27.59],[147.54,28.3],[147.6,29.0],[147.67,29.7],[147.73,30.38],[147.78,31.05],[147.83,31.7],[147.87,32.35],[147.9,32.97],[147.92,33.58],[147.92,34.17],[147.92,35.29],[147.91,39.42],[147.83,43.56],[147.59,47.77],[147.12,52.09],[146.34,56.57],[145.18,61.29],[143.57,66.27],[141.42,71.59],[138.65,77.3],[135.2,83.44],[131.7,87.67],[127.96,91.31],[124.08,94.39],[120.16,96.93],[116.29,98.97],[112.57,100.53],[109.1,101.64],[105.97,102.33],[103.29,102.61],[101.15,102.53]]];
const OFF = [-46.7, -48.4 - BACK];                                 // where a sticker begins on the bottle, seen from its own side. Measured from the real bottle
const ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const inside = (q, x, y) => { let on = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [a, b] = q[i], [c, d] = q[j]; if (b > y !== d > y && x < (c - a) * (y - b) / (d - b) + a) on = !on; } return on; };

// the picture that cuts the stickers out
function mask() {
  const K = 14, c = document.createElement('canvas'); c.width = Math.round(L * K); c.height = Math.round(H * K); const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.scale(K, K); g.fillStyle = '#fff';
  for (const q of CUTS) { g.beginPath(); q.forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); } const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}
function makeBottle({ artShader, redMat }) {
  const root = new THREE.Group(), hard = new THREE.Group(); root.add(hard);
  const skin = new THREE.MeshPhysicalMaterial({ color: '#ffffff' }), capMat = new THREE.MeshPhysicalMaterial({ roughness: .32, clearcoat: .4, clearcoatRoughness: .22 }); const paint = artShader(skin);
  // the level strip is part of the plastic: painted into the surface, no second layer that could cut through
  skin.onBeforeCompile = q => { paint(q); q.fragmentShader = q.fragmentShader.replace('void main() {', STRIP_GLSL + '\nvoid main() {').replace('#include <roughnessmap_fragment>', 'vec4 level = levelStrip(vSpot * 100.); diffuseColor.rgb = mix(diffuseColor.rgb, level.rgb, level.a);\n#include <roughnessmap_fragment>'); };
  const body = buildBodyGeometry(THREE), add = (g, m, shade = true) => { g.scale(U, U, U); const o = new THREE.Mesh(g, m); o.castShadow = shade; o.receiveShadow = true; hard.add(o); return o; };
  add(body, skin); const cap = add(buildCapGeometry(THREE), capMat);

  // the stickers: a fine net over each one, lying on the surface. What is outside the cut line is left out by the mask
  const outer = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, alphaMap: mask(), alphaTest: .5, alphaToCoverage: true }); outer.onBeforeCompile = artShader(outer);
  const spots = [], uv = [], idx = [], NX = 76, NY = 112; CUTS.forEach((q, n) => {
    const from = n ? BACK : 0, first = spots.length; for (let r = 0; r <= NY; r++) for (let c = 0; c <= NX; c++) { const s = from + WIDE * c / NX, t = H * r / NY; spots.push([n, s, t]); uv.push(s / L, 1 - t / H); }
    const near = (s, t) => [[0, 0], [1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4]].some(([a, b]) => inside(q, s + a, t + b));
    for (let r = 0; r < NY; r++) for (let c = 0; c < NX; c++) { const a = first + r * (NX + 1) + c, b = a + NX + 1; if ([a, a + 1, b, b + 1].some(i => near(spots[i][1], spots[i][2]))) idx.push(a, b, b + 1, a, b + 1, a + 1); }
  });
  const face = new THREE.BufferGeometry(); face.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(spots.length * 3), 3)); face.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); face.setIndex(idx);
  const label = new THREE.Mesh(face, outer); label.receiveShadow = true; label.frustumCulled = false; root.add(label);
  // one point of a sticker. roll 0: on the bottle, 1: flat, both beside each other. The back one turns round on the way
  const high = new Map(), deep = (n, s, t) => { const k = n + '_' + s.toFixed(2) + '_' + t.toFixed(2); if (!high.has(k)) { const X = (s + OFF[n]) * (n ? -1 : 1); high.set(k, surfaceZ(X, LOW + H - t)); } return high.get(k); };
  function spot(n, s, t, out, roll) { const e = ease(roll), x = (s + OFF[n]) * (1 - e) + (s - L / 2) * e, z = (deep(n, s, t) + out) * (1 - e) + out * e, a = n ? Math.PI * (1 - e) : 0, c = Math.cos(a), d = Math.sin(a); return [(x * c + z * d) * U, (LOW + H - t) * U, (z * c - x * d) * U]; }

  // the red line: where the sticker is cut
  const lines = []; CUTS.forEach((q, n) => q.forEach((a, i) => { const b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = (b[1] - a[1]) / l * .35, v = (b[0] - a[0]) / l * .35; lines.push([n, [a[0] - u, a[1] + v], [a[0] + u, a[1] - v], [b[0] + u, b[1] - v], [b[0] - u, b[1] + v]]); }));
  const redGeo = new THREE.BufferGeometry(); redGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(lines.length * 18), 3)); const red = new THREE.Mesh(redGeo, redMat); red.renderOrder = 3; red.frustumCulled = false; root.add(red);
  const names = new THREE.Group(); root.add(names); for (const [name, s, w, size] of SHAPE.label.panels) { const sign = makeSign(name, size, .0012); sign.position.set((s + w / 2 - L / 2) * U, (LOW + H + 12) * U, .02); names.add(sign); }

  // the same bottle with few points, for the table shadow and for framing pictures
  const P = body.attributes.position, block = []; for (let a = 0; a < 256; a += 8) for (let b = 0; b < 220; b += 10) for (const [i, j] of [[0, 0], [8, 0], [8, 10], [0, 0], [8, 10], [0, 10]]) { const n = (a + i) * 225 + b + j; block.push(P.getX(n), P.getY(n), P.getZ(n)); }
  const top = new THREE.CylinderGeometry(16.3 * U, 24.5 * U, 60 * U, 24).translate(0, 235 * U, 0).toNonIndexed().attributes.position.array;

  const bounds = new THREE.Box3(), PLAIN = new THREE.Color('#f4f4f2'); let rolled = NaN;
  function shape(roll) {
    if (roll === rolled) return; rolled = roll; const A = face.attributes.position; spots.forEach(([n, s, t], i) => A.setXYZ(i, ...spot(n, s, t, .3, roll))); A.needsUpdate = true; face.computeVertexNormals();
    const Q = redGeo.attributes.position; let i = 0; for (const [n, a, b, c, d] of lines) for (const v of [a, b, c, a, c, d]) Q.setXYZ(i++, ...spot(n, v[0], v[1], .6, roll)); Q.needsUpdate = true;
    if (roll < .5) bounds.set(new THREE.Vector3(-61 * U, 0, -38 * U), new THREE.Vector3(67 * U, 265 * U, 38 * U)); else bounds.set(new THREE.Vector3(-L / 2 * U, LOW * U, -.01), new THREE.Vector3(L / 2 * U, (LOW + H) * U, .01));
  }
  const outline = () => rolled < .5 ? [...block, ...top] : Array.from(face.attributes.position.array.slice(0, 9));
  function mix(m, look) {
    const o = Math.max(0, 1 - (Number.isNaN(rolled) ? 0 : rolled) * 7); hard.visible = o > .01; for (const x of [skin, capMat]) { x.opacity = o; x.transparent = o < .999; x.depthWrite = o > .95; }
    cap.visible = look.cap; capMat.color.set(look.capColour).lerp(PLAIN, m.white); skin.color.set(look.base); red.visible = m.lines > .01; names.visible = m.labels > .01; names.children.forEach(n => { n.material.opacity = m.labels; });
  }
  shape(0); return { root, outer, skins: [skin], bounds, shape, outline, mix, wide: 1.2, head: .24 };
}
// THE PRODUCT CARD: everything the tool needs to know. See NEW PRODUCT.md
const SIZE = '95 × 140 mm', [AX, AY, AW, AH] = [25.512, 20.621, 547.839, 397.702];
export const SHAPE = {
  name: 'Bottle 880 ml', noun: 'Bottle', word: 'bottle', scale: 6,
  page: { w: 597.849, h: 753.456 }, area: { x: AX, y: AY, w: AW, h: AH },                     // the printer's page, and both stickers on it, in points
  panels: [{ id: 'wrap', pts: [[AX, AY], [AX + AW, AY], [AX + AW, AY + AH], [AX, AY + AH]], art: 1 }],
  label: { w: L, h: H, panels: [['Front label', 0, WIDE, SIZE, 0], ['Back label', BACK, WIDE, SIZE, 0]] },          // 0: it already stands upright
  cuts: CUTS, nameAt: [.27, .73], folds: [], grey: [], guides: [], words: [], lineWord: '', greyWord: '', note: 'Red line: where the label is cut. What stands outside it is bleed.', photo: [467, 560],
  sides: ['back', 'left', 'right'], sizeNote: 'Label size: ' + SIZE + ', from the keyline.', capFrom: [0, WIDE],          // the cap takes the main colour of the front label, until you choose one
  feel: { roughness: .36, clearcoat: .3, coat: .28, env: 1 }, view: [-.5, .24, 1], start: { shadowKind: 'soft', cap: true, capOwn: false }, size: () => null,          // the bottle itself is measured from photos only, so no size is shown
};
export const make = makeBottle;

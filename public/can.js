// VERSION v34f
// can.js: the metal can. One label wraps round soft corners; rims, lid, handle and cap are metal.
// Sizes are in millimetres and turned into 3D units with U.
import * as THREE from 'three';
import { makeCap, makeSign } from './panels.js';

const U = .01, H = 250, R = 24, L = 536, MID = 185;               // label height, corner radius, label length, middle of the front
export const CAN_PANELS = [['Left side panel', 0, 102], ['Front panel', 102, 166], ['Right side panel', 268, 102], ['Back panel', 370, 166]];
const CORNERS = [0, 102, 268, 370, 536], ARC = Math.PI * R / 2;

// direction of travel along the label, seen from above. Front = 0.
function heading(s) { let a = 135; for (const c of CORNERS) a -= 90 * Math.min(1, Math.max(0, (s - c + ARC / 2) / ARC)); return (a + 45) * Math.PI / 180; }
const TURN = Array.from({ length: L + 1 }, (_, s) => heading(s));
const DEEP = 102 + (2 * R - ARC);                                  // real outside depth, a little more than the panel
function path(roll) {                                             // roll 0 = wrapped round the can, 1 = flat
  const p = Array.from({ length: L + 1 }, () => [0, 0, 0]), k = 1 - roll; p[MID] = [0, DEEP / 2 * k, TURN[MID] * k];
  for (let s = MID + 1; s <= L; s++) { const a = (TURN[s] + TURN[s - 1]) / 2 * k; p[s] = [p[s - 1][0] + Math.cos(a), p[s - 1][1] + Math.sin(a), TURN[s] * k]; }
  for (let s = MID - 1; s >= 0; s--) { const a = (TURN[s] + TURN[s + 1]) / 2 * k; p[s] = [p[s + 1][0] - Math.cos(a), p[s + 1][1] - Math.sin(a), TURN[s] * k]; }
  return p;
}
const spot = (p, s, y, out) => { const i = Math.min(L - 1, Math.floor(s)), t = s - i, a = p[i], b = p[i + 1], ang = a[2] + (b[2] - a[2]) * t; return [(a[0] + (b[0] - a[0]) * t - Math.sin(ang) * out) * U, y * U, (a[1] + (b[1] - a[1]) * t + Math.cos(ang) * out) * U, ang]; };

function sweep(profile, p, step = 2) {                            // carry a rim shape round the can
  const pos = [], idx = [], n = profile.length, cols = Math.floor(L / step);
  for (let c = 0; c < cols; c++) for (const [o, y] of profile) pos.push(...spot(p, c * step, y, o).slice(0, 3));
  for (let c = 0; c < cols; c++) for (let i = 0; i < n - 1; i++) { const a = c * n + i, b = ((c + 1) % cols) * n + i; idx.push(a, b, b + 1, a, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function plate(p, out, y, hole) {
  const pts = []; for (let s = 0; s < L; s += 2) { const q = spot(p, s, 0, out); pts.push(new THREE.Vector2(q[0], -q[2])); }
  const shape = new THREE.Shape(pts); if (hole) { const h = new THREE.Path(); h.absarc(hole.x * U, -hole.z * U, hole.r * U, 0, Math.PI * 2); shape.holes.push(h); }
  return new THREE.ShapeGeometry(shape, 40).rotateX(-Math.PI / 2).translate(0, y * U, 0);
}
function handleShape() {                                          // side view of the handle, with finger grips
  const s = new THREE.Shape(); s.moveTo(-37, 4); s.lineTo(-38, 30); s.quadraticCurveTo(-37, 38, -28, 43); s.quadraticCurveTo(-22, 47, -14, 47); s.lineTo(14, 47); s.quadraticCurveTo(22, 47, 28, 43); s.quadraticCurveTo(37, 38, 38, 30); s.lineTo(37, 4);
  s.lineTo(30, 4); s.lineTo(31, 27); s.quadraticCurveTo(30, 34, 23, 35); s.quadraticCurveTo(18, 31, 12, 35); s.quadraticCurveTo(6, 38, 0, 34); s.quadraticCurveTo(-6, 38, -12, 35); s.quadraticCurveTo(-18, 31, -23, 35); s.quadraticCurveTo(-30, 34, -31, 27); s.lineTo(-30, 4); s.closePath(); return s;
}

export function makeCan({ artShader, redMat, grain, scene }) {
  const root = new THREE.Group(), metal = new THREE.Group(), closed = path(0); root.add(metal);
  const steel = new THREE.MeshStandardMaterial({ color: '#ece8e0', metalness: 1, roughness: .3, side: THREE.DoubleSide }), lidMat = new THREE.MeshStandardMaterial({ color: '#d3cec5', metalness: 1, roughness: .38, bumpMap: grain, bumpScale: .35, side: THREE.DoubleSide });
  const capMat = new THREE.MeshStandardMaterial({ metalness: .85, roughness: .32 }), metals = [steel, lidMat, capMat]; for (const m of metals) { m.envMap = scene.environment; m.envMapRotation = scene.environmentRotation; }
  const add = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; metal.add(o); return o; };

  // rims and lid
  add(sweep([[-.4, 249], [1, 249.2], [2.2, 250.6], [2.6, 253], [2.1, 255.4], [.8, 256.8], [-.8, 257.2], [-2.2, 256.6], [-3, 255], [-3.4, 250], [-3.8, 243.4], [-5.6, 241.7], [-9, 241.2]], closed), steel);
  add(sweep([[-9, 241.2], [-10.4, 242.3], [-12, 242.5], [-13.6, 241.3], [-15, 241]], closed), lidMat);
  add(plate(closed, -14.8, 241), lidMat);
  add(sweep([[-.4, 1], [1, .6], [2.2, -1], [2.5, -3], [2, -5], [.6, -6.2], [-2, -6.4]], closed), steel); add(plate(closed, -2, -6.4), steel);

  // handle across the middle, on its hinge
  const grip = new THREE.ExtrudeGeometry(handleShape(), { depth: 5, bevelEnabled: true, bevelSize: 1, bevelThickness: 1, bevelSegments: 3, curveSegments: 14 }).translate(0, 0, -2.5).scale(U, U, U).rotateY(Math.PI / 2).translate(0, 243 * U, 0);
  add(grip, steel);
  add(new THREE.CylinderGeometry(3.6 * U, 3.6 * U, 58 * U, 24).rotateX(Math.PI / 2).translate(0, 245.4 * U, 0), steel);
  for (const z of [-22, 22]) add(new THREE.CylinderGeometry(11 * U, 11.4 * U, 1.2 * U, 40).scale(1.25, 1, .95).translate(0, 241.8 * U, z * U), lidMat);

  // pouring hole, closed with a cap
  const at = { x: 52, z: 7 };
  add(new THREE.LatheGeometry([[29, 0], [28, 1.6], [26, 2.2], [24.6, 1.4], [23.6, 1], [22.6, 2.6]].map(([r, y]) => new THREE.Vector2(r * U, y * U)), 80).translate(at.x * U, 241 * U, at.z * U), steel);
  const cap = makeCap(capMat); cap.scale.set(1.3, 1.3, .62); cap.rotation.x = -Math.PI / 2; cap.position.set(at.x * U, 241.8 * U, at.z * U); metal.add(cap);

  // the printed label
  const outer = new THREE.MeshPhysicalMaterial({ roughness: .4, clearcoat: .3, clearcoatRoughness: .35, side: THREE.DoubleSide }); outer.onBeforeCompile = artShader(outer);
  const cols = L / 2, body = new THREE.BufferGeometry(), uv = [], idx = [];
  for (let c = 0; c <= cols; c++) { uv.push(c / cols, 0, c / cols, 1); if (c < cols) { const a = c * 2; idx.push(a, a + 2, a + 3, a, a + 3, a + 1); } }
  body.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((cols + 1) * 6), 3)); body.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array((cols + 1) * 6), 3)); body.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); body.setIndex(idx);
  const label = new THREE.Mesh(body, outer); label.castShadow = label.receiveShadow = true; label.frustumCulled = false; root.add(label);

  // red lines: panel edges, top and bottom
  const strips = []; for (const s of [0, 102, 268, 370, 536]) for (let y = 0; y < H; y += 25) strips.push([Math.max(0, s - .6), y, Math.min(L, s + .6), y + 25]);
  for (const y of [2.4, H - 3.6]) for (let s = 0; s < L; s += 2) strips.push([s, y, s + 2, y + 1.2]);
  const redGeo = new THREE.BufferGeometry(); redGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(strips.length * 18), 3));
  const red = new THREE.Mesh(redGeo, redMat); red.renderOrder = 3; red.frustumCulled = false; root.add(red);

  // names above the flat panels
  const names = new THREE.Group(); root.add(names);
  for (const [name, s, w] of CAN_PANELS) { const sign = makeSign(name, `${w} × ${H} mm`, .0021); sign.position.set((s + w / 2 - MID) * U, (H + 24) * U, .02); names.add(sign); }

  const bounds = new THREE.Box3(); let rolled = NaN;
  function shape(roll) {                                          // wrap or unroll the label
    if (roll === rolled) return; rolled = roll; const p = path(roll), P = body.attributes.position, N = body.attributes.normal; let i = 0;
    for (let c = 0; c <= cols; c++) { const s = c * 2; for (const y of [0, H]) { const q = spot(p, s, y, 0); P.setXYZ(i, q[0], q[1], q[2]); N.setXYZ(i, -Math.sin(q[3]), 0, Math.cos(q[3])); i++; } }
    P.needsUpdate = N.needsUpdate = true; i = 0; const Q = redGeo.attributes.position;
    for (const [s0, y0, s1, y1] of strips) for (const [s, y] of [[s0, y0], [s1, y0], [s1, y1], [s0, y0], [s1, y1], [s0, y1]]) { const q = spot(p, s, y, .35); Q.setXYZ(i++, q[0], q[1], q[2]); }
    Q.needsUpdate = true; body.computeBoundingBox(); bounds.copy(body.boundingBox);
    if (roll < .5) { bounds.min.y = -6.4 * U; bounds.max.y = 291 * U; }
  }
  function outline() {                                            // simple solid used for the table shadow
    const p = path(rolled), out = [], top = rolled < .5 ? 257 : H, low = rolled < .5 ? -6.4 : 0, o = rolled < .5 ? 3 : 0, q = (s, y) => spot(p, s, y, o).slice(0, 3);
    for (let s = 0; s < L; s += 8) { const a = q(s, low), b = q(s + 8 > L ? L : s + 8, low), c = q(s + 8 > L ? L : s + 8, top), d = q(s, top); out.push(...a, ...b, ...c, ...a, ...c, ...d); if (rolled < .5) out.push(0, low * U, 0, ...a, ...b, 0, top * U, 0, ...d, ...c); }
    if (rolled < .5) { const h = [[-38, 243], [38, 243], [38, 290], [-38, 290]].map(([z, y]) => [0, y * U, z * U]); out.push(...h[0], ...h[1], ...h[2], ...h[0], ...h[2], ...h[3]); }
    return out;
  }
  const PLAIN = new THREE.Color('#f4f4f2');
  function mix(m, look) {                                         // metal gone while flat
    const white = m.white, shown = Math.max(0, 1 - (Number.isNaN(rolled) ? 0 : rolled) * 7), o = shown; metal.visible = shown > .01;
    for (const x of metals) { x.opacity = o; x.transparent = o < .999; x.depthWrite = o > .95; } cap.visible = look.cap; capMat.color.set(look.capColour).lerp(PLAIN, m.white); for (const x of metals) x.envMapIntensity = .92 * look.light / 100;
    label.receiveShadow = white <= .001; red.visible = m.lines > .01;
    names.visible = m.labels > .01; names.children.forEach(n => { n.material.opacity = m.labels; });
  }
  shape(0);
  return { root, outer, skins: [], bounds, shape, outline, mix, wide: 2.85, head: .5 };
}
// what the tool needs to know about this product: its keyline page, the design area and its size
export const SHAPE = {
  name: 'Metal can', noun: 'Can', page: { w: 1827.57, h: 1017.98 }, area: { x: 170.72, y: 127.12, w: 1519.38, h: 708.66 }, scale: 5.35,
  panels: [{ id: 'wrap', pts: [[170.72, 127.12], [1690.1, 127.12], [1690.1, 835.78], [170.72, 835.78]], art: 1 }], label: { w: 536, h: 250, panels: CAN_PANELS }, size: () => ({ w: 166, d: 102, h: 250, top: 102 }),
};
export const make = makeCan;

// VERSION v34f
// bottle.js: the handle bottle (1 kg). The body is shaped from photos, the label from its keyline.
// Millimetres, turned into 3D units with U. x: left edge to handle, y: up, z: front.
import * as THREE from 'three';
import { makeSign } from './panels.js';

const U = .01, L = 251, H = 130, LOW = 27, HALF = 37, R = 20, CX = 69;   // label length and height, its height on the bottle, half depth, corner radius
export const BOTTLE_PANELS = [['Back panel', 0, 103], ['Left side panel', 103, 45], ['Front panel', 148, 103]];
// half length of the label at each height, measured from its top (from the keyline)
export const OUTLINE = [[0.0,105.49],[0.08,108.19],[0.31,111.31],[0.7,114.43],[1.25,117.25],[1.95,119.69],[2.8,121.74],[3.8,123.38],[4.95,124.62],[6.24,125.47],[7.68,125.95],[9.25,126.05],[10.95,125.87],[12.79,125.51],[14.75,125.01],[16.84,124.39],[19.04,123.67],[21.35,122.84],[23.76,121.91],[26.28,120.89],[28.89,119.76],[31.58,118.47],[34.36,117.22],[37.21,116.09],[40.13,115.08],[43.1,114.19],[46.13,113.42],[49.21,112.78],[52.32,112.25],[55.46,111.84],[58.63,111.55],[61.81,111.37],[65.0,111.31],[68.19,111.35],[71.37,111.5],[74.54,111.75],[77.68,112.11],[80.79,112.58],[83.87,113.16],[86.9,113.89],[89.87,114.76],[92.79,115.7],[95.64,116.68],[98.42,117.69],[101.11,118.72],[103.72,119.75],[106.24,120.77],[108.65,121.78],[110.96,122.77],[113.16,123.75],[115.25,124.76],[117.21,125.64],[119.05,126.14],[120.75,126.29],[122.32,126.22],[123.76,126.02],[125.05,125.54],[126.2,124.63],[127.2,123.31],[128.05,121.6],[128.75,119.5],[129.3,117.08],[129.69,114.41],[129.92,111.7],[130.0,105.49]];
const FOLDS = [103, 148];

// ---------- the bottle body ----------
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const curve = p => new THREE.CatmullRomCurve3(p.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'centripetal').getPoints(110).map(v => [Math.max(0, v.x), Math.min(180, Math.max(0, v.y))]);
const SIDE = curve([[0, 22], [0, 60], [0, 120], [0, 161], [2.4, 169], [7, 176.4], [14, 180], [40, 180], [74, 180], [100, 180], [114, 175], [125, 163.5], [131.5, 145], [135.5, 118], [138, 86], [137.4, 60], [134.6, 40], [128.6, 23], [120.4, 11.6], [109, 3.6], [97, 0], [70, 0], [40, 0], [15, 0], [7, 3], [2, 11]]);
const HOLE = curve([[113, 131], [120.5, 125], [125.6, 111], [127.4, 92], [125.4, 74], [120, 62], [112.4, 57.6], [105, 63], [100.4, 76], [98.6, 94], [100, 112], [105, 126]]);
function distance(poly, x, y) {                                   // to the line, below 0 inside
  let d = 1e9, inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, ay] = poly[j], [bx, by] = poly[i], ex = bx - ax, ey = by - ay, t = Math.min(1, Math.max(0, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1))), qx = x - ax - ex * t, qy = y - ay - ey * t;
    d = Math.min(d, qx * qx + qy * qy); if (by > y !== ay > y && x < ex * (y - ay) / ey + ax) inside = !inside;
  }
  return inside ? -Math.sqrt(d) : Math.sqrt(d);
}
const slim = (x, y) => smooth(94, 123, x) * (1 - smooth(34, 72, Math.abs(y - 93)));                  // 1 at the handle, 0 on the body
const proud = y => 1.3 * (1 - smooth(LOW - 5, LOW - 1, y) + smooth(LOW + H + 1, LOW + H + 5, y));     // the label sits in a shallow step
const flat = (x, y) => Math.max(distance(SIDE, x, y), -distance(HOLE, x, y));
function at(x, y) { const k = slim(x, y); return [flat(x, y), HALF - 24 * k, R - 15 * k, proud(y)]; }
const solid = ([d, h, r, p], z) => { const a = d + r, b = Math.abs(z) - h + r; return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - r - p; };
const front = (x, y) => { const [d, h, r] = at(x, y), a = Math.min(r, Math.max(0, d + r)); return h - r + Math.sqrt(r * r - a * a); };   // how far the surface stands forward

function bodyGeometry(q = 2.4) {                                         // turn the solid into a smooth surface (surface nets)
  const x0 = -6, y0 = -6, z0 = -43.2, nx = Math.ceil(151 / q) + 1, ny = Math.ceil(194 / q) + 1, nz = Math.round(86.4 / q) + 1, N = (i, j, k) => (k * ny + j) * nx + i, f = new Float32Array(nx * ny * nz);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const c = at(x0 + i * q, y0 + j * q); for (let k = 0; k < nz; k++) f[N(i, j, k)] = solid(c, z0 + k * q); }
  const id = new Int32Array(f.length).fill(-1), pos = [], nor = [], idx = [], edges = [];
  for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) if ([1, 2, 4].includes(a ^ b)) edges.push([a, b]);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = []; let neg = 0; for (let c = 0; c < 8; c++) { v[c] = f[N(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; if (v[c] < 0) neg++; } if (!neg || neg === 8) continue;
    let X = 0, Y = 0, Z = 0, n = 0; for (const [a, b] of edges) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]), g = s => (a >> s & 1) + ((b >> s & 1) - (a >> s & 1)) * t; X += g(0); Y += g(1); Z += g(2); n++; }
    X = x0 + (i + X / n) * q; Y = y0 + (j + Y / n) * q; Z = z0 + (k + Z / n) * q; let g;
    for (let r = 0; r < 3; r++) {                                 // pull the point exactly onto the surface; its slope gives smooth light
      const e = .5, c = at(X, Y), s = solid(c, Z); g = [solid(at(X + e, Y), Z) - solid(at(X - e, Y), Z), solid(at(X, Y + e), Z) - solid(at(X, Y - e), Z), solid(c, Z + e) - solid(c, Z - e)];
      const l = Math.hypot(...g) || 1; g = g.map(w => w / l); if (r < 2) { X -= g[0] * s; Y -= g[1] * s; Z -= g[2] * s; }
    }
    id[N(i, j, k)] = pos.length / 3; pos.push((X - CX) * U, Y * U, Z * U); nor.push(...g);
  }
  const quad = (a, b, c, d, turn) => turn ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d);
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = f[N(i, j, k)] < 0;
    if (s !== f[N(i + 1, j, k)] < 0) quad(id[N(i, j - 1, k - 1)], id[N(i, j, k - 1)], id[N(i, j, k)], id[N(i, j - 1, k)], !s);
    if (s !== f[N(i, j + 1, k)] < 0) quad(id[N(i - 1, j, k - 1)], id[N(i - 1, j, k)], id[N(i, j, k)], id[N(i, j, k - 1)], !s);
    if (s !== f[N(i, j, k + 1)] < 0) quad(id[N(i - 1, j - 1, k)], id[N(i, j - 1, k)], id[N(i, j, k)], id[N(i - 1, j, k)], !s);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}

// ---------- where a point of the label sits: s along the label, y up, roll 0 = on the bottle, 1 = flat ----------
const BEND = R * Math.PI / 2, STRAIGHT = HALF - R;
const heading = s => { const o = s - L / 2, a = Math.min(1, Math.max(0, (Math.abs(o) - STRAIGHT) / BEND)) * Math.PI / 2; return -Math.PI / 2 + Math.sign(o) * a; };   // front 0, left end -90 degrees
function path(roll) {
  const k = 1 - roll, n = L * 2, mid = L, p = [[-CX * k, 0, heading(L / 2) * k]]; const right = [p[0]], left = [p[0]];
  for (let i = 1; i <= mid; i++) for (const [side, d] of [[right, 1], [left, -1]]) { const was = side[i - 1], a = heading((mid + d * i) / 2) * k, m = (a + was[2]) / 2; side.push([was[0] + Math.cos(m) * d / 2, was[1] - Math.sin(m) * d / 2, a]); }
  return s => { const v = (s - L / 2) * 2, arr = v < 0 ? left : right, a = Math.abs(v), i = Math.min(mid - 1, Math.floor(a)), t = a - i, A = arr[i], B = arr[i + 1]; return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]; };
}
const DROP = {};                                                   // near the handle the surface falls back a little
const drop = (x, y) => x < 60 ? 0 : DROP[Math.round(x * 2) + '_' + Math.round(y * 2)] ??= HALF - front(x, y);

export function makeBottle({ artShader, redMat, scene }) {
  const root = new THREE.Group(), hard = new THREE.Group(); root.add(hard);
  const skin = new THREE.MeshPhysicalMaterial({ color: '#ffffff' }), capMat = new THREE.MeshPhysicalMaterial({ roughness: .3, clearcoat: .35, clearcoatRoughness: .3 });
  const cupMat = new THREE.MeshPhysicalMaterial({ color: '#eef4ff', roughness: .08, transparent: true, opacity: .26, side: THREE.DoubleSide, depthWrite: false });
  const add = (g, m, shade = true) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = shade; hard.add(o); return o; };
  add(bodyGeometry(), skin);
  const lathe = (pts, n = 96) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r * U, y * U)), n).translate((38.6 - CX) * U, 0, 0);
  add(lathe([[22.6, 160], [22.6, 180.4], [23.6, 180.8]]), skin);
  const cap = new THREE.Group(); hard.add(cap); const put = (g, m, s = true) => { const o = add(g, m, s); cap.add(o); return o; };
  put(lathe([[0, 180.6], [23.6, 180.6], [24.2, 181.2], [24.4, 182], [24.4, 192.2], [24, 193.4], [22.8, 194], [15.6, 194], [15, 194.6], [14.8, 211], [14.2, 212.6], [12.6, 213.4], [0, 213.6]]), capMat);
  for (let i = 0; i < 30; i++) { const a = i * Math.PI / 15; put(new THREE.CapsuleGeometry(.55 * U, 13 * U, 3, 8).translate((38.6 - CX + Math.cos(a) * 14.9) * U, 203 * U, Math.sin(a) * 14.9 * U), capMat, false); }
  const cup = put(lathe([[16.6, 194.2], [17.6, 194.4], [17.5, 197], [17, 199], [16.4, 216], [15.8, 217.6], [14.4, 218], [0, 218]]), cupMat, false); cup.renderOrder = 2;
  for (const y of [198.6, 201.4]) { const ring = put(new THREE.TorusGeometry(17.2 * U, .35 * U, 8, 80).rotateX(Math.PI / 2 + .05).translate((38.6 - CX) * U, y * U, 0), cupMat, false); ring.renderOrder = 2; }

  // the printed label
  const outer = new THREE.MeshPhysicalMaterial({ roughness: .34, clearcoat: .4, clearcoatRoughness: .3, side: THREE.DoubleSide }); outer.onBeforeCompile = artShader(outer); skin.onBeforeCompile = artShader(skin);
  const cols = 150, rows = OUTLINE.length - 1, grid = [], uv = [], idx = [];
  OUTLINE.forEach(([y, h], r) => { for (let c = 0; c <= cols; c++) { const s = L / 2 - h + 2 * h * c / cols; grid.push([s, H - y]); uv.push(s / L, 1 - y / H); if (r < rows && c < cols) { const a = r * (cols + 1) + c, b = a + cols + 1; idx.push(a, b, b + 1, a, b + 1, a + 1); } } });
  const face = new THREE.BufferGeometry(); face.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(grid.length * 3), 3)); face.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); face.setIndex(idx);
  const label = new THREE.Mesh(face, outer); label.castShadow = label.receiveShadow = true; label.frustumCulled = false; root.add(label);

  // red lines: the label edge, and dashed where it turns the corner
  const strips = [], line = (a, b, w = .6) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1, n = [-y / l * w, x / l * w]; strips.push([[a[0] + n[0], a[1] + n[1]], [a[0] - n[0], a[1] - n[1]], [b[0] - n[0], b[1] - n[1]], [b[0] + n[0], b[1] + n[1]]]); };
  for (let r = 0; r < rows; r++) for (const d of [-1, 1]) line([L / 2 + d * OUTLINE[r][1], H - OUTLINE[r][0]], [L / 2 + d * OUTLINE[r + 1][1], H - OUTLINE[r + 1][0]]);
  for (const [y, h] of [OUTLINE[0], OUTLINE[rows]]) for (let c = 0; c < 80; c++) line([L / 2 - h + h * c / 40, H - y], [L / 2 - h + h * (c + 1) / 40, H - y]);
  for (const s of FOLDS) for (let y = 1; y < H; y += 5) line([s, y], [s, y + 3]);
  const redGeo = new THREE.BufferGeometry(); redGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(strips.length * 18), 3));
  const red = new THREE.Mesh(redGeo, redMat); red.renderOrder = 3; red.frustumCulled = false; root.add(red);

  const names = new THREE.Group(); root.add(names);
  for (const [name, s, w] of BOTTLE_PANELS) { const sign = makeSign(name, `${w} × ${H} mm`, .0012); sign.position.set((s + w / 2 - L / 2) * U, (LOW + H + 14) * U, .02); names.add(sign); }

  // the same bottle with fewer points, for the table shadow and for framing pictures
  const block = bodyGeometry(4.8).toNonIndexed().attributes.position.array, tube = new THREE.CylinderGeometry(17 * U, 24 * U, 38 * U, 24).translate((38.6 - CX) * U, 199 * U, 0).toNonIndexed().attributes.position.array;

  const bounds = new THREE.Box3(); let rolled = NaN;
  function shape(roll) {
    if (roll === rolled) return; rolled = roll; const p = path(roll), k = 1 - roll, centre = p(L / 2), shift = [-centre[0] * roll, -centre[1] * roll];
    const spot = (s, y, out) => { const q = p(s), side = Math.abs(s - L / 2) - STRAIGHT - BEND, fall = side > 0 && k ? drop(R + side, LOW + y) * k : 0, o = out - fall; return [(q[0] + shift[0] + Math.sin(-q[2]) * -o) * U, (LOW + y) * U, (q[1] + shift[1] + Math.cos(q[2]) * o) * U]; };
    const P = face.attributes.position; grid.forEach(([s, y], i) => P.setXYZ(i, ...spot(s, y, .45))); P.needsUpdate = true; face.computeVertexNormals();
    let i = 0; const Q = redGeo.attributes.position; for (const [a, b, c, d] of strips) for (const v of [a, b, c, a, c, d]) Q.setXYZ(i++, ...spot(v[0], v[1], .7)); Q.needsUpdate = true;
    if (roll < .5) bounds.set(new THREE.Vector3(-CX * U, 0, -HALF * U), new THREE.Vector3((138 - CX) * U, 218 * U, HALF * U)); else { face.computeBoundingBox(); bounds.copy(face.boundingBox); }
  }
  const outline = () => rolled < .5 ? [...block, ...tube] : Array.from(face.attributes.position.array.slice(0, 9));
  const PLAIN = new THREE.Color('#f4f4f2');
  function mix(m, look) {
    const shown = Math.max(0, 1 - (Number.isNaN(rolled) ? 0 : rolled) * 7), o = shown; hard.visible = shown > .01;
    for (const x of [skin, capMat]) { x.opacity = o; x.transparent = o < .999; x.depthWrite = o > .95; } cupMat.opacity = .26 * o; cap.visible = look.cap; capMat.color.set(look.capColour).lerp(PLAIN, m.white); skin.color.set(look.base);
    red.visible = m.lines > .01;
    names.visible = m.labels > .01; names.children.forEach(n => { n.material.opacity = m.labels; });
  }
  shape(0);
  return { root, outer, skins: [skin], bounds, shape, outline, mix, wide: 1.5, head: .28 };
}
// what the tool needs to know about this product: its keyline page, the design area and its size
export const SHAPE = {
  name: 'Handle bottle', noun: 'Bottle', page: { w: 817.66, h: 453.54 }, area: { x: 67.1, y: 47.56, w: 711.5, h: 368.5 }, scale: 11.4,
  panels: [{ id: 'wrap', pts: [[67.1, 47.56], [778.6, 47.56], [778.6, 416.06], [67.1, 416.06]], art: 1 }], label: { w: 251, h: 130, panels: BOTTLE_PANELS }, size: () => ({ w: 138, d: 74, h: 218, top: 74 }),
};
export const make = makeBottle;

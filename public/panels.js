// panels.js: the N50 box. Its keyline, panel shapes, red lines and panel names.
import * as THREE from 'three';

// ---------- 1. The keyline, in artboard points (y goes down) ----------
const L0 = 1364.95, L1 = 2231.6, R1 = 4311.6, R0 = 5178.2;      // left side | front | right side
const Y = { flapTop: 655.5, back: 1516.5, slope2: 2966.5, top: 3827.6, slope1: 4221.9, front: 5082.6, base: 6532.6, flapEnd: 7393.7 };
const IN = 235.5, TAB = 197.1;                                   // gusset inset, small tab height
const SLOPE = Y.front - Y.slope1, TOP = Y.slope1 - Y.top, DEPTH = L1 - L0;
export const TILT = Math.asin((DEPTH - TOP) / 2 / SLOPE);               // how far the slopes lean in
export const RISE = Math.cos(TILT);
export const Q = Math.PI / 2;
export const CAP = { x: 3271.6, y: 4590.75, r: 164.84 };

// id, corners, parent, fold line, closed angle, layer (0 = outside), window in the fold, art box
const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
function side(name, inner, outer) {                              // inner = edge touching the front
  const d = Math.sign(outer - inner), a = inner + d * IN, b = outer - d * IN;
  return [
    { id: name, pts: box(inner, Y.front, outer, Y.base), up: 'front', on: [[inner, Y.front], [inner, Y.base]], a: Q, lv: 0, w: [0, .3], art: 1 },
    { id: name + 'Slope', pts: [[inner, Y.front], [outer, Y.front], [b, Y.slope1], [a, Y.slope1]], up: name, on: [[inner, Y.front], [outer, Y.front]], a: 0, lv: 0, w: [0, .3], squash: 1 },
    { id: name + 'Tab', pts: [[a, Y.slope1], [b, Y.slope1], [b, Y.slope1 - TAB], [a, Y.slope1 - TAB]], up: name + 'Slope', on: [[a, Y.slope1], [b, Y.slope1]], a: Q, lv: 1.3, w: [.3, .5] },
    { id: name + 'GussetA', pts: [[inner, Y.front], [a, Y.slope1], [inner, Y.slope1]], up: name + 'Slope', on: [[inner, Y.front], [a, Y.slope1]], a: Q, lv: 1.3, w: [.15, .4] },
    { id: name + 'GussetB', pts: [[outer, Y.front], [b, Y.slope1], [outer, Y.slope1]], up: name + 'Slope', on: [[outer, Y.front], [b, Y.slope1]], a: Q, lv: 1.3, w: [.15, .4] },
    { id: name + 'Flap', pts: [[inner, Y.base], [outer, Y.base], [b, Y.flapEnd], [a, Y.flapEnd]], up: name, on: [[inner, Y.base], [outer, Y.base]], a: Q, lv: 2.6, w: [.3, .5] },
  ];
}
export const FLAT = { x: L0, y: Y.flapTop, w: R0 - L0, h: Y.flapEnd - Y.flapTop };
export const BOX = { w: R1 - L1, d: DEPTH, h: Y.base - Y.front + SLOPE * RISE };   // closed size, in artboard points
export const PANELS = [
  { id: 'front', pts: box(L1, Y.front, R1, Y.base), w: [0, 0], lv: 0, art: 1 },
  { id: 'frontSlope', pts: box(L1, Y.slope1, R1, Y.front), up: 'front', on: [[L1, Y.front], [R1, Y.front]], a: TILT, lv: 0, w: [.45, .65], art: 1 },
  { id: 'top', pts: box(L1, Y.top, R1, Y.slope1), up: 'frontSlope', on: [[L1, Y.slope1], [R1, Y.slope1]], a: Q - TILT, lv: 0, w: [.48, .75], art: 1 },
  { id: 'backSlope', pts: box(L1, Y.slope2, R1, Y.top), up: 'top', on: [[L1, Y.top], [R1, Y.top]], a: Q - TILT, lv: 0, w: [.5, .82], art: 1 },
  { id: 'back', pts: box(L1, Y.back, R1, Y.slope2), up: 'backSlope', on: [[L1, Y.slope2], [R1, Y.slope2]], a: TILT, lv: 0, w: [.52, .85], art: 1 },
  { id: 'backFlap', pts: [[L1, Y.back], [R1, Y.back], [R1 - 237, Y.flapTop], [L1 + 237, Y.flapTop]], up: 'back', on: [[L1, Y.back], [R1, Y.back]], a: Q, lv: 1.3, w: [.8, .93] },
  { id: 'frontFlap', pts: [[L1, Y.base], [R1, Y.base], [R1 - 237, Y.flapEnd], [L1 + 237, Y.flapEnd]], up: 'front', on: [[L1, Y.base], [R1, Y.base]], a: Q, lv: 0, w: [.88, 1] },
  ...side('left', L1, L0), ...side('right', R1, R0),
];
export const rectOf = p => {
  const xs = p.pts.map(q => q[0]), ys = p.pts.map(q => q[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};

// ---------- 2. Shapes ----------
export const K = .001;                                                  // points to 3D units
export const P = ([x, y], z = 0) => new THREE.Vector3((x - 3271.6) * K, (Y.base - y) * K, z);
export const BOARD = { thin: .008, normal: .016, thick: .034 };

function insetPolygon(pts, d) {                                  // move every side inwards by d
  const n = pts.length, lines = pts.map((p, i) => {
    const q = pts[(i + 1) % n], dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy);
    return { x: p.x - dy / l * d, y: p.y + dx / l * d, dx, dy };
  });
  return pts.map((_, i) => {
    const a = lines[(i + n - 1) % n], b = lines[i], det = a.dx * b.dy - a.dy * b.dx;
    const t = ((b.x - a.x) * b.dy - (b.y - a.y) * b.dx) / det;
    return new THREE.Vector3(a.x + a.dx * t, a.y + a.dy * t, -d);
  });
}
export function panelGeometry(panel, th) {
  let o = panel.pts.map(p => P(p));
  let area = 0; o.forEach((p, i) => { const q = o[(i + 1) % o.length]; area += p.x * q.y - q.x * p.y; });
  if (area < 0) o.reverse();                                     // keep corners anticlockwise
  const inn = insetPolygon(o, th), n = o.length;
  const [x0, y0, x1, y1] = rectOf(panel), A = P([x0, y1]), B = P([x1, y0]);
  const pos = [], uv = [], g = new THREE.BufferGeometry();
  const add = (...vs) => vs.forEach(v => { pos.push(v.x, v.y, v.z); uv.push((v.x - A.x) / (B.x - A.x), (v.y - A.y) / (B.y - A.y)); });
  for (let i = 1; i < n - 1; i++) add(o[0], o[i], o[i + 1]);
  const c1 = pos.length / 3;
  for (let i = 1; i < n - 1; i++) add(inn[0], inn[i + 1], inn[i]);
  const c2 = pos.length / 3;
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; add(o[i], inn[i], inn[j], o[i], inn[j], o[j]); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.addGroup(0, c1, 0); g.addGroup(c1, c2 - c1, 1); g.addGroup(c2, pos.length / 3 - c2, 2);
  g.computeVertexNormals();
  return g;
}
export function paperGrain() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'), d = x.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) { const v = 118 + Math.random() * 20; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 5);
  return t;
}
export function makeCap(mat) {
  const g = new THREE.Group(), r = CAP.r * K;
  const flange = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [r, 0], [r, .018], [r * .97, .026], [0, .026]].map(p => new THREE.Vector2(...p)), 96), mat);
  const n = 90, shape = new THREE.Shape();                        // ribbed grip
  for (let i = 0; i <= n * 4; i++) {
    const a = i / (n * 4) * Math.PI * 2, rr = r * .86 + (i % 4 < 2 ? 0 : -.0045);
    shape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr);
  }
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: .125, bevelEnabled: false }), mat);
  body.position.z = .024;
  const lid = new THREE.Mesh(new THREE.LatheGeometry([[r * .865, 0], [r * .865, .016], [r * .845, .026], [r * .8, .031], [r * .72, .031], [r * .7, .027], [0, .027]].map(p => new THREE.Vector2(...p)), 96), mat);
  lid.position.z = .146;
  flange.rotation.x = lid.rotation.x = Q;
  g.add(flange, body, lid);
  g.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; });
  return g;
}

// ---------- 3. Red keyline: solid outside, dashed for the panels that fold inside ----------
export function keyLines() {
  const lines = new Map(), key = (a, b) => [a, b].map(c => c.map(Math.round).join()).sort().join('|');
  for (const p of PANELS) p.pts.forEach((a, i) => {
    const b = p.pts[(i + 1) % p.pts.length], id = key(a, b), onFold = p.on && id === key(...p.on), old = lines.get(id);
    const dash = /Flap/.test(p.id) ? !onFold : /Gusset|Tab/.test(p.id) && onFold;
    lines.set(id, { a, b, dash: dash || old?.dash || false, panel: old?.panel || p.id });
  });
  return [...lines.values()];
}
// thin red strips, so they keep their thickness in large pictures
export function lineGeometry(panelId, width = 11) {
  const pos = [], strip = (a, b) => {
    const A = P(a, .003), B = P(b, .003), n = B.clone().sub(A).normalize().multiplyScalar(width * K / 2), s = new THREE.Vector3(-n.y, n.x, 0);
    A.sub(n); B.add(n); const c = [A.clone().add(s), A.clone().sub(s), B.clone().sub(s), B.clone().add(s)];
    for (const i of [0, 1, 2, 0, 2, 3]) pos.push(c[i].x, c[i].y, c[i].z);
  };
  const draw = (a, b, dash) => {
    if (!dash) return strip(a, b);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(3, Math.round(l / 95)), at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (let i = 0; i < n; i++) strip(at(i / n), at((i + .55) / n));
  };
  for (const l of keyLines()) if (l.panel === panelId) draw(l.a, l.b, l.dash);
  if (panelId === 'frontSlope') for (let i = 0; i < 32; i++) { const at = t => [CAP.x + Math.cos(t * Math.PI / 16) * CAP.r, CAP.y + Math.sin(t * Math.PI / 16) * CAP.r]; strip(at(i), at(i + .55)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); return g;
}

// ---------- 4. Panel names beside the flat design (also used in the PDF) ----------
// panel, name, side (-1 left, 1 right), height on the artboard, show its size
export const LABELS = [
  ['backFlap', 'Folded panel, bottom', -1, 1085, 1], ['back', 'Back panel', -1, 2241, 1], ['top', 'Top panel', -1, 3700, 1],
  ['leftGussetB', 'Folded panels, inside', -1, 4520, 0], ['left', 'Left side panel', -1, 5807, 1], ['leftFlap', 'Folded panel, bottom', -1, 6963, 1],
  ['backSlope', 'Back upper panel', 1, 3000, 1], ['frontSlope', 'Front upper panel', 1, 3830, 1], ['rightGussetB', 'Folded panels, inside', 1, 4520, 0],
  ['right', 'Right side panel', 1, 5240, 1], ['front', 'Front panel', 1, 6000, 1], ['frontFlap', 'Folded panel, bottom', 1, 6963, 1],
];
export function labelSpot(id, side) {                             // where the line touches the panel, and the panel's size
  const [a, b, c, d] = rectOf(PANELS.find(p => p.id === id)), w = c - a, wide = w > 1500;
  return { x: (a + c) / 2 + side * w * (wide ? .47 : id.includes('Gusset') ? 0 : .4), y: (b + d) / 2, w, h: d - b };
}
export function makeSign(name, size, unit = .0033) {                // a small white sign: a name with its size below
  const c = document.createElement('canvas'), x = c.getContext('2d'), big = '600 58px system-ui, "Segoe UI", sans-serif', small = '42px system-ui, "Segoe UI", sans-serif';
  x.font = big; let w = x.measureText(name).width; x.font = small; w = Math.max(w, x.measureText(size).width) + 56; c.width = w; c.height = size ? 164 : 108;
  x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(0, 0, c.width, c.height, 22); x.fill();
  x.fillStyle = '#1d2320'; x.font = big; x.fillText(name, 28, 74); x.fillStyle = '#59625d'; x.font = small; if (size) x.fillText(size, 28, 134);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(c.width * unit, c.height * unit), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); sign.userData.w = c.width * unit; return sign;
}
export function makeLabels(boxWidth) {                             // the same names as small signs in 3D
  const group = new THREE.Group(), mm = boxWidth ? boxWidth / BOX.w : 0, flat = [], dark = new THREE.MeshBasicMaterial({ color: '#59625d', transparent: true, toneMapped: false });
  for (const [id, name, side, y, sized] of LABELS) {
    const s = labelSpot(id, side), sign = makeSign(name, sized && mm ? `${Math.round(s.w * mm)} × ${Math.round(s.h * mm)} mm` : ''), W = sign.userData.w;
    const edge = P([side < 0 ? 1364.95 - 330 : 5178.2 + 330, y], .02), from = P([s.x, s.y], .02);
    sign.position.set(edge.x + side * W / 2, edge.y, .02); group.add(sign); flat.push(sign.material);
    const d = edge.clone().sub(from), line = new THREE.Mesh(new THREE.PlaneGeometry(d.length(), .012), dark); line.position.copy(from).addScaledVector(d, .5); line.rotation.z = Math.atan2(d.y, d.x); group.add(line);
    const dot = new THREE.Mesh(new THREE.CircleGeometry(.04, 20), dark); dot.position.copy(from); dot.position.z = .024; group.add(dot);
  }
  flat.push(dark); group.userData.fade = o => { for (const m of flat) m.opacity = o; group.visible = o > .01; };
  group.userData.free = () => group.traverse(m => { m.geometry?.dispose(); m.material?.map?.dispose(); m.material?.dispose(); });
  return group;
}

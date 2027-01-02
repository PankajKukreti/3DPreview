// VERSION v36
// pouch.js: a stand-up zipper pouch. One film: front, base, back. All numbers are millimetres from its keyline: 620 x 220 mm.
// On the keyline it lies on its side: the top of the front is on the left, the top of the back on the right.
import * as THREE from 'three';
import { makeSign } from './panels.js';
const U = .01, W = 220, H = 260, BASE0 = 262.5, BASE1 = 357.5, LONG = 620, SEAL = 10, OPEN = 35, ZIP = [30, 43];
const step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// how far the film stands out in the middle, from the top (0) to the bottom (260)
const belly = t => t < ZIP[1] ? .08 + 3.02 * step(8, 30, t) : 3.1 + 36 * Math.pow(Math.sin(Math.PI / 2 * Math.min(1, (t - ZIP[1]) / 150)), 1.25) - 4.1 * step(190, 260, t);
const round = u => 1 - Math.pow(Math.min(1, Math.abs(u)), 2.25);
// across: the film keeps its length, so a fuller belly pulls the sides in. Gives x and z for 111 places
const HALF = W / 2, IN = HALF - SEAL, COLS = 110;
function across(d) {
  const line = a => { let L = 0, px = 0, pz = d; const pts = [[0, 0, d]]; for (let i = 1; i <= 120; i++) { const u = i / 120, x = a * u, z = d * round(u); L += Math.hypot(x - px, z - pz); pts.push([L, x, z]); px = x; pz = z; } return pts; };
  let lo = IN * .6, hi = IN, pts; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; pts = line(m); pts.at(-1)[0] > IN ? hi = m : lo = m; }
  const end = pts.at(-1)[1], out = []; for (let c = 0; c <= COLS; c++) {
    const x = (c / COLS - .5) * W, s = Math.abs(x), g = Math.sign(x); if (s >= IN) { out.push([g * (end + s - IN), 0]); continue; }
    let i = 1; while (pts[i][0] < s && i < 120) i++; const a = pts[i - 1], b = pts[i], k = (s - a[0]) / (b[0] - a[0]); out.push([g * (a[1] + (b[1] - a[1]) * k), a[2] + (b[2] - a[2]) * k]);
  } return out;
}
function build() {
  const rows = [], put = (a, b, n) => { for (let i = 0; i <= n; i++) rows.push(a + (b - a) * i / n); };
  const F = 131; put(0, BASE0, F - 1); const B = 48; put(BASE0, BASE1, B - 1); put(BASE1, LONG, F - 1);
  const wall = [], y0 = 0; for (let r = 0; r < F; r++) wall.push(across(belly(Math.min(H, rows[r])))); const low = wall[F - 1][COLS][0];
  // the sides run down in one calm line, as on a real pouch
  wall.forEach((w, r) => { const now = w[COLS][0], k = (now * .3 + (HALF + (low - HALF) * step(-10, 235, rows[r]) ) * .7) / now; w.forEach(q => { q[0] *= k; }); });
  // heights: every line down the film keeps its length as well. The top stays straight
  const high = Array.from({ length: F }, () => []); for (let c = 0; c <= COLS; c++) { let y = y0; high[F - 1][c] = y; for (let r = F - 2; r >= 0; r--) { const ds = rows[r + 1] - rows[r], dz = wall[r + 1][c][1] - wall[r][c][1]; y += Math.sqrt(Math.max(.2, ds * ds - dz * dz)); high[r][c] = y; } }
  const top = (high[0][0] + high[0][COLS / 2]) / 2; for (let c = 0; c <= COLS; c++) { const k = top / high[0][c];          // one straight top edge
    for (let r = 0; r < F; r++) high[r][c] *= k; }
  // a hand-filled film is never perfect: the top moves a little, the sides too
  const sway = (x, y) => .45 * Math.sin(x / 46 + .6) * step(150, 262, y) + .25 * Math.sin(x / 19 + 2.1) * step(222, 262, y) + .8 * Math.sin(y / 37 + x * .004) * step(70, 110, Math.abs(x));
  const pos = [], uv = [], idx = [], n = COLS + 1, gap = .3, foot = wall[F - 1];
  rows.forEach((s, r) => { for (let c = 0; c < n; c++) {
    let x, y, z; uv.push(s / LONG, c / COLS);
    if (r < F) { [x, z] = wall[r][c]; y = high[r][c]; z += (c && c < COLS ? gap * Math.min(1, s / SEAL) : 0) + sway(x, y); if (!r) z = sway(x, y); }          // at the very edge front and back touch: nothing shines through
    else if (r >= F + B) { const q = LONG - s, i = rows.length - 1 - r; [x, z] = wall[i][c]; y = high[i][c]; z = -z * .94 - (c && c < COLS ? gap * Math.min(1, q / SEAL) : 0) + sway(x, y); if (!i) z = sway(x, y); }
    else {                                                        // the base of a filled pouch: an open oval, the film hangs almost down to the edge. Only its two ends are folded up
      const m = (BASE0 + BASE1) / 2, t = Math.abs(s - m), g = s < m ? 1 : -.94, [fx, fz] = foot[c], up = .7 * Math.sqrt(Math.max(0, OPEN * OPEN - fz * fz)); x = fx * .999;
      if (t > OPEN) { y = 47.5 - t; z = g * Math.max(0, fz - .5); } else { const k = t / OPEN; y = 12.5 + up * (.5 + .5 * Math.cos(k * Math.PI)) - 8 * (1 - k * k) * (fz / OPEN); z = g * Math.max(0, fz - .5) * k; } y = Math.max(.3, y); x = wall[Math.max(0, Math.round((BASE0 - y) / BASE0 * (F - 1)))][c][0] * .985; z += s < m ? .12 : -.12; z += sway(x, y);
    }
    pos.push(x * U, y * U, z * U);
  } });
  for (let r = 0; r < rows.length - 1; r++) if (r !== F - 1 && r !== F + B - 1) for (let c = 0; c < COLS; c++) { const a = r * n + c, b = a + n; idx.push(a, b, b + 1, a, b + 1, a + 1); }
  return { rows, pos: Float32Array.from(pos), uv, idx, n };
}
// the small relief: zipper, sealed edges, soft dents. Worked out once as a height in mm, then turned into a picture of slopes
function relief(K = 3) {
  const w = LONG * K, h = W * K, half = Math.ceil(BASE0 * K), A = new Float32Array(half * h), bump = (v, m, s) => Math.exp(-(((v - m) / s) ** 2));
  const DOT = 1.3;                                              // the pressed dots of the seals: 2 pixels larger on the screen than before (was 2), so they stay dots when seen at an angle
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, folds = [];
  // folds: [from top, across, angle, length, width, height]
  const add = (t, x, a, l, b, k) => folds.push([t, x, Math.cos(a), Math.sin(a), l, b, k]);
  for (let i = 0; i < 9; i++) { const x = -82 + i * 20.5 + (rnd() - .5) * 12; add(21 + rnd() * 4, x, (rnd() - .5) * .5, 9 + rnd() * 5, 4 + rnd() * 4, (rnd() < .5 ? -1 : 1) * (.45 + rnd() * .5)); }                       // above the zipper
  for (let i = 0; i < 8; i++) { const x = -84 + i * 24 + (rnd() - .5) * 10, lean = x / 110 * .75; add(56 + rnd() * 8, x, -lean + (rnd() - .5) * .2, 14 + rnd() * 12, 5 + rnd() * 5, (i % 2 ? -1 : 1) * (.5 + rnd() * .6)); }    // below the zipper
  for (const g of [-1, 1]) { add(70, g * 78, -g * .62, 44, 7, 1.5); add(64, g * 90, -g * .42, 30, 4.5, -1.2); add(92, g * 84, -g * .3, 50, 6, .9);                 // from the corners of the zipper to the belly
    for (let i = 0; i < 11; i++) add(78 + i * 16 + rnd() * 9, g * (90 - rnd() * 5), Math.PI / 2 - g * (.1 + rnd() * .35), 9 + rnd() * 10, 2.4 + rnd() * 2.6, (rnd() < .5 ? -1 : 1) * (.25 + rnd() * .4));         // small ones along the sealed sides
    add(232, g * 82, g * .8, 30, 5.5, 1.5); add(243, g * 76, g * .95, 24, 3.6, -1.1); }             // the lower corners
  for (let i = 0; i < half; i++) { const t = i / K; for (let j = 0; j < h; j++) {
    const x = j / K - HALF, e = HALF - Math.abs(x); let z = 0;
    const seal = Math.max(step(SEAL + .5, SEAL - .5, e), step(H - SEAL - .5, H - SEAL + .5, t), step(SEAL + .4, SEAL - .4, t));
    z -= .6 * seal; if (e < SEAL - .6 && t > SEAL) z += .37 * Math.sin((t + x) * DOT) * Math.sin((t - x) * DOT);
    z += .3 * (step(ZIP[0], ZIP[0] + .7, t) - step(ZIP[1] - .7, ZIP[1], t)) + .85 * (bump(t, 31.6, .9) + bump(t, 41.4, .9)) + 1.35 * (bump(t, 35.2, 1) + bump(t, 38, 1));
    const inside = step(SEAL, SEAL + 7, e) * step(SEAL, SEAL + 6, t) * step(H - SEAL, H - SEAL - 6, t), calm = 1 - .88 * (step(27, 30, t) - step(43, 47, t));
    let f = 0; for (const [a, b, c, s, l, q, k] of folds) { const dt = t - a, dx = x - b, u = dt * c + dx * s, v = dx * c - dt * s; if (Math.abs(u) < l * 2.4 && Math.abs(v) < q * 3) f += k * Math.exp(-((u / l) ** 2) - ((v / q) ** 2)); }
    f += .35 * Math.sin(t / 23 + x / 31) * Math.sin(x / 27 + 1.3) + .22 * Math.sin(t / 11 - x / 17 + 2);
    A[i * h + j] = z + f * inside * calm;
  } }
  const d = new Uint8Array(w * h * 4), at = (i, j) => A[Math.min(half - 1, Math.max(0, i)) * h + Math.min(h - 1, Math.max(0, j))];
  for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) {
    const back = i >= w - half, m = back ? w - 1 - i : i, o = (j * w + i) * 4; let a = 0, b = 0; if (m < half) { const q = back ? h - 1 - j : j, e = back ? -1 : 1; a = (at(m + 1, q) - at(m - 1, q)) * K / 2 * e; b = (at(m, q + 1) - at(m, q - 1)) * K / 2 * e; }
    else { const s = i / K, x = j / K, f = (s - 310) / 1.6, mid = Math.abs(s - 310); a = -.55 * f * Math.exp(-f * f); if (mid > 35.5) { a += .42 * Math.cos((s + x) * DOT) * Math.sin((s - x) * DOT); b += .42 * Math.sin((s + x) * DOT) * Math.cos((s - x) * DOT); } else if (mid > 33.5) a += Math.sign(s - 310) * .3; }          // the base: one soft fold across the middle and the sealed edge
    const l = Math.hypot(a, b, 1); d[o] = Math.min(255, Math.max(0, 127.5 - a / l * 127.5 + rnd() - .5)); d[o + 1] = Math.min(255, Math.max(0, 127.5 - b / l * 127.5 + rnd() - .5));          // a very fine grain, so a soft shine has no rings
    d[o + 2] = 127.5 + 127.5 / l; d[o + 3] = 255;
  }
  const t = new THREE.DataTexture(d, w, h); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
// what is cut away: round corners, tear cuts, and the hanging hole when it is on
function cuts(hole) {
  const K = 8, c = document.createElement('canvas'); c.width = LONG * K; c.height = W * K; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.scale(K, K); g.fillStyle = '#fff';
  g.beginPath(); g.roundRect(0, 0, LONG, W, 6); g.fill(); g.fillStyle = '#000';
  for (const s of [27, LONG - 27]) for (const y of [0, W]) { g.beginPath(); g.moveTo(s - 1.7, y); g.lineTo(s, y ? y - 2.6 : 2.6); g.lineTo(s + 1.7, y); g.fill(); }
  for (const s of [BASE0, BASE1]) for (const y of [0, W]) for (const e of [-1, 1]) { const r = 6; g.beginPath(); g.moveTo(s, y); g.lineTo(s + e * r, y); g.arcTo(s, y, s, y ? y - r : r, r); g.lineTo(s, y); g.fill(); }
  if (hole) for (const e of [0, 1]) { const X = v => e ? LONG - v : v; g.beginPath(); g.roundRect(Math.min(X(9), X(17)), HALF - 17, 8, 34, 4); g.fill(); g.beginPath(); g.arc(X(10), HALF, 4.6, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}

function makePouch({ artShader, redMat }) {
  const root = new THREE.Group(), { rows, pos, uv, idx, n } = build(), count = rows.length * n, whole = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1), cut = {}; whole.needsUpdate = true;
  const outer = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, normalMap: relief(), alphaMap: whole, alphaTest: .5, alphaToCoverage: true, dithering: true }); outer.onBeforeCompile = artShader(outer);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos.slice(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const film = new THREE.Mesh(g, outer); film.castShadow = film.receiveShadow = true; film.frustumCulled = false; root.add(film);

  // from standing to flat: first the base and the back fold down, then the film lies there upright: front at the top, so it can be read
  const spot = [0, 0, 0], now = new Float32Array(count * 3), N = new Float32Array(count * 3);
  function hinge(s, x, t) { if (s <= BASE0) { spot[1] = H - s; spot[2] = 0; } else { const q = t * Math.PI / 2, a = Math.min(s, BASE1) - BASE0, b = Math.max(0, s - BASE1); spot[1] = H - BASE0 - Math.cos(q) * a - Math.cos(2 * q) * b; spot[2] = -Math.sin(q) * a - Math.sin(2 * q) * b; } spot[0] = x; }
  function lay(roll) {
    const open = step(0, .62, roll), mid = -50 * step(.45, 1, roll);
    for (let r = 0, i = 0; r < rows.length; r++) for (let k = 0; k < n; k++, i += 3) {
      if (!roll) { now[i] = pos[i]; now[i + 1] = pos[i + 1]; now[i + 2] = pos[i + 2]; continue; }
      const x = (k / COLS - .5) * W; hinge(rows[r], x, 1); const a = pos[i] / U - spot[0], b = pos[i + 1] / U - spot[1], d = pos[i + 2] / U - spot[2]; hinge(rows[r], x, 1 - open);
      const X = spot[0] + a * (1 - open), Y = spot[1] + b * (1 - open) - mid, Z = spot[2] + d * (1 - open); now[i] = X * U; now[i + 1] = Y * U; now[i + 2] = Z * U;
    }
  }
  // the red lines: a point of the keyline, on the film as it lies now
  const at = (s, y, top) => { let r = 0; while (r < rows.length - 2 && (top ? rows[r + 1] <= s : rows[r + 1] < s)) r++; const t = Math.min(1, Math.max(0, (s - rows[r]) / (rows[r + 1] - rows[r] || 1))), p = (W - y) / W * COLS, k = Math.min(COLS - 1, Math.floor(p)), f = p - k, A = (r * n + k) * 3, B = A + n * 3; return [0, 1, 2].map(j => { const m = V => (V[A + j] * (1 - f) + V[A + 3 + j] * f) * (1 - t) + (V[B + j] * (1 - f) + V[B + 3 + j] * f) * t; return m(now) + m(N) * .5 * U; }); };
  // real edges are solid. Everything else comes from the one list `guides` in the card, dashed
  const strips = []; for (const s of [0, LONG]) for (let i = 0; i < 44; i++) strips.push([Math.max(0, s - .6), i * 5, Math.min(LONG, s + .6), i * 5 + 5]);
  for (const y of [0, W]) for (const [a, b] of [[0, BASE0], [BASE0, BASE1], [BASE1, LONG]]) { const m = Math.round((b - a) / 5); for (let i = 0; i < m; i++) strips.push([a + (b - a) * i / m, Math.max(0, y - .6), a + (b - a) * (i + 1) / m, Math.min(W, y + .6)]); }
  const dashes = [], dash = (pts, round2, into = dashes) => { let run = 0; for (let i = 0; i < pts.length - (round2 ? 0 : 1); i++) { const [a, b] = pts[i], [c, e] = pts[(i + 1) % pts.length], l = Math.hypot(c - a, e - b); if (!l) continue; const u = (c - a) / l, v = (e - b) / l; for (let p = 0; p < l;) { const on = run % 6 < 3.6, to = Math.min(l, p + (on ? 3.6 - run % 6 : 6 - run % 6) + .001), w = round2 ? .55 : .35; if (on) into.push([[a + u * p - v * w, b + v * p + u * w], [a + u * to - v * w, b + v * to + u * w], [a + u * to + v * w, b + v * to - u * w], [a + u * p + v * w, b + v * p - u * w]].map(([x, y]) => [Math.min(LONG, Math.max(0, x)), Math.min(W, Math.max(0, y))])); run += to - p; p = to; } } };
  SHAPE.guides.forEach(({ pts }, n) => dash(pts, !n)); for (const s of SHAPE.folds) dash([[s, 0], [s, W]]);
  const holes = []; for (const pts of SHAPE.holeLines) dash(pts, true, holes); let holeOn = false;          // the hanging hole, only when it is on
  const redGeo = new THREE.BufferGeometry(); redGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((strips.length + dashes.length + holes.length) * 18), 3)); const red = new THREE.Mesh(redGeo, redMat); red.renderOrder = 3; red.frustumCulled = false; root.add(red);
  const names = new THREE.Group(); root.add(names); for (const [name, s, w, size] of SHAPE.label.panels) { const sign = makeSign(name, size, .0034); sign.userData.at = [(W / 2 + 14) * U + sign.userData.w / 2, (LONG / 2 - s - w / 2) * U]; names.add(sign); }
  // the whole film turned half round, to read the back. The names stay upright at its right side
  let half2 = 0; function turn(v = half2) { half2 = v; const a = Math.PI * v * step(.6, 1, rolled || 0), c = Math.cos(a), s = Math.sin(a); root.rotation.z = a; for (const q of names.children) { const [x, y] = q.userData.at, Y = y * c; q.position.set(x * c + Y * s, Y * c - x * s, .02); q.rotation.z = -a; } }

  const bounds = new THREE.Box3(); let rolled = NaN, old = true;
  function lines() { old = false; let i = 0; const Q = redGeo.attributes.position; for (const [a, b, c, d] of strips) { const p = [at(a, b, 1), at(c, b), at(c, d), at(a, d, 1)]; for (const j of [0, 1, 2, 0, 2, 3]) Q.setXYZ(i++, ...p[j]); } for (const q of dashes) { const p = q.map(v => at(v[0], v[1])); for (const j of [0, 1, 2, 0, 2, 3]) Q.setXYZ(i++, ...p[j]); } for (const q of holes) { const p = holeOn ? q.map(v => at(v[0], v[1])) : [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (const j of [0, 1, 2, 0, 2, 3]) Q.setXYZ(i++, ...p[j]); } Q.needsUpdate = true; }
  function shape(roll) {
    if (roll === rolled) return; rolled = roll; lay(roll); g.attributes.position.array.set(now); g.attributes.position.needsUpdate = true; g.computeVertexNormals(); N.set(g.attributes.normal.array); g.computeBoundingBox(); bounds.copy(g.boundingBox); old = true; if (red.visible) lines(); turn();
    const k = 1.55 * Math.max(0, 1 - roll * 1.6); outer.normalScale.set(k, k);
  }
  function outline() { const o = [], put = (r, k) => { const i = (r * n + k) * 3; o.push(now[i], now[i + 1], now[i + 2]); }; for (const [a, b] of [[0, 130], [131, 178], [179, 309]]) for (let r = a; r < b; r += 10) { const e = Math.min(b, r + 10); for (let k = 0; k < COLS; k += 10) { put(r, k); put(e, k); put(e, k + 10); put(r, k); put(e, k + 10); put(r, k + 10); } } return o; }
  function mix(m, look) {
    if (holeOn !== !!look.cap) { holeOn = !!look.cap; old = true; }
    outer.alphaMap = rolled > .5 ? whole : cut[look.cap ? 1 : 0] ??= cuts(look.cap); film.receiveShadow = m.white <= .001; red.visible = m.lines > .01; if (red.visible && old) lines(); names.visible = m.labels > .01; names.children.forEach(q => { q.material.opacity = m.labels; });
  }
  shape(0); return { root, outer, skins: [], bounds, shape, outline, mix, turn, half: () => half2, wide: 2.9, beside: 1.85 };
}
// what stands on no cutting line, only to imagine it: [points in mm on the keyline, a word, where it stands]
const OVAL = Array.from({ length: 41 }, (_, i) => i / 20 - 1).map(u => [OPEN * round(u), HALF + u * IN]), MID = (BASE0 + BASE1) / 2;
// the hanging hole: a slot with a round top, on the front and the back
const arc = (x, y, r, a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const q = a + (b - a) * i / n; return [x + Math.cos(q) * r, y + Math.sin(q) * r]; }), Q4 = Math.PI / 2, WIDE = Math.acos(-1 / 4.6);
const HOLE = [...arc(13, HALF + 13, 4, 0, Math.PI), ...arc(10, HALF, 4.6, WIDE, 2 * Math.PI - WIDE), ...arc(13, HALF - 13, 4, Math.PI, 4 * Q4)];
// THE PRODUCT CARD: everything the tool needs to know. See NEW PRODUCT.md
export const SHAPE = {
  name: 'Zipper pouch', family: 'Pouch', choice: '220 × 260 mm, zipper', noun: 'Pouch', word: 'pouch', scale: 4.55,
  page: { w: 1842.52, h: 765.354 }, area: { x: 57.461, y: 128.38, w: 1757.48, h: 623.622 },                     // the keyline page and the film on it, in points
  panels: [{ id: 'wrap', pts: [[57.461, 128.38], [1814.941, 128.38], [1814.941, 752.002], [57.461, 752.002]], art: 1 }],
  label: { w: LONG, h: W, panels: [['Front panel', 0, BASE0, '220 × 260 mm', -90], ['Bottom', BASE0, 95, '220 × 90 mm', -90], ['Back panel', BASE1, BASE0, '220 × 260 mm', 90]] },      // name, from the left, width, size, which way it is turned
  folds: [BASE0, BASE1], grey: [[0, 0, LONG, SEAL], [0, W - SEAL, LONG, SEAL], ...[[0, 10], [30, 13], [250, 25], [345, 25], [577, 13], [610, 10]].map(([x, w]) => [x, SEAL, w, W - 2 * SEAL])], greyWord: 'Sealed edges and zipper',
  trade: { Bottom: 'Bottom gusset' }, words: [[5, 110, 'Top seal', -90], [36.5, 110, 'Zipper', -90], [583.5, 110, 'Zipper', 90], [615, 110, 'Top seal', 90], [150, 5, 'Side seal'], [150, 215, 'Side seal'], [470, 5, 'Side seal'], [470, 215, 'Side seal']],          // the printer's words, only on the keyline file
  guides: [{ pts: [...OVAL.map(([d, y]) => [MID - d, y]), ...[...OVAL].reverse().map(([d, y]) => [MID + d, y])] }, { pts: [[MID, 0], [MID, W]] }, ...[10, 30, 43, 250, LONG - 250, LONG - 43, LONG - 30, LONG - 10].map(s => ({ pts: [[s, SEAL], [s, W - SEAL]] })), ...[275, 345].map(s => ({ pts: [[s, 0], [s, W]] })), ...[SEAL, W - SEAL].map(y => ({ pts: [[0, y], [LONG, y]] }))],
  guideWord: 'Seen when filled', guideAt: [MID - 17, HALF],
  holeLines: [HOLE, HOLE.map(([s, y]) => [LONG - s, y])],
  sides: ['left', 'right', 'bottom'], below: true, hole: [93, 5.4, 34, 11.6],
  feel: { film: 1, lamps: 1, roughness: .42, clearcoat: .12, coat: .3, env: 1.04 }, view: [-.42, .17, 1], views: { bottom: [0, -1, .09] }, start: { shadowKind: 'soft', cap: false }, option: 'Hanging hole', third: 'Gusset', size: () => ({ w: W, h: H, d: 45 }), real: { bottom: [W, 90] },          // from the keyline: 260 x 220 x 45, the base is 90 deep. The two sides are seams, they have no size
};
export const make = makePouch;

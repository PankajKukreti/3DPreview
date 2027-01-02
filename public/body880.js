// VERSION v36
// body880.js: only the shape of the 880 ml handle bottle: body and cap, in millimetres. y 0 is the table, x 0 the middle of the cap, the front looks to +z.
// surfaceZ(x, y) tells how far the front stands forward. The label uses the same numbers, so it lies exactly on the bottle. STRIP_GLSL paints the level strip into the surface.
// ---------------------------------------------------------------------------
// 1. Exported GLSL shader module for the integrated level strip
// ---------------------------------------------------------------------------
export const STRIP_GLSL = /* glsl */ `
// Liquid level viewing strip integrated into the body plastic (-x side, opposite handle).
// p: object-space position in mm.
// Returns vec4(rgb, a): rgb in linear space for Three.js PBR, a coverage in [0, 1].
vec4 levelStrip(vec3 p) {
  // Exact capsule bounds: y = 4.0 .. 167.0 mm with fully round semicircular ends
  const float Y_BOT = 4.0;
  const float Y_TOP = 167.0;
  const float R_BOT = 4.00;   // 8.0 mm wide at lower end (center at y = 8.0)
  const float R_TOP = 3.25;   // 6.5 mm wide near top   (center at y = 163.75)

  float yc = clamp(p.y, Y_BOT + R_BOT, Y_TOP - R_TOP);

  // Smooth half-width profile along y:
  //   y =   8.0 -> 4.00 mm (8.0 mm wide)
  //   y =  26.0 -> 4.75 mm (9.5 mm wide)
  //   y =  85.0 -> 4.30 mm (8.6 mm wide)
  //   y = 163.75 -> 3.25 mm (6.5 mm wide)
  float hw = mix(R_BOT, 4.75, smoothstep(8.0, 26.0, yc));
  hw = mix(hw, 4.30, smoothstep(26.0, 85.0, yc));
  hw = mix(hw, R_TOP, smoothstep(85.0, 163.75, yc));

  // Signed distance to variable-width vertical capsule in (z, y)
  float d = length(vec2(p.z, p.y - yc)) - hw;

  // Soft milky-plastic edge (~0.4 mm total feather)
  float edge = 1.0 - smoothstep(-0.20, 0.20, d);

  // Strictly on the -x side opposite the handle (never bleeds onto front/back or handle)
  float sideMask = smoothstep(-24.0, -34.0, p.x);
  float a = edge * sideMask;

  // Exact product colours converted sRGB -> linear for Three.js PBR:
  //   top    #375D74 -> vec3(0.0382, 0.1095, 0.1746)
  //   middle #224259 -> vec3(0.0160, 0.0545, 0.0999)
  //   lower  #465E71 -> vec3(0.0612, 0.1119, 0.1651)
  //   bottom #748AA2 -> vec3(0.1746, 0.2542, 0.3613) (last 20 mm fade)
  vec3 cTop = vec3(0.0382, 0.1095, 0.1746);
  vec3 cMid = vec3(0.0160, 0.0545, 0.0999);
  vec3 cLow = vec3(0.0612, 0.1119, 0.1651);
  vec3 cBot = vec3(0.1746, 0.2542, 0.3613);

  vec3 col = mix(cBot, cLow, smoothstep(4.0, 24.0, p.y));
  col = mix(col, cMid, smoothstep(24.0, 82.0, p.y));
  col = mix(col, cTop, smoothstep(92.0, 162.0, p.y));

  // Subtle milky plastic wall lightening right along the outer 0.55 mm rim
  float rimLight = smoothstep(-0.60, -0.04, d);
  col = mix(col, cBot, rimLight * 0.14);

  return vec4(col, a);
}
`;

// ---------------------------------------------------------------------------
// 2. Monotone cubic Hermite interpolation (Fritsch-Carlson) for smooth curves
// ---------------------------------------------------------------------------
function makeSpline(pts) {
  const n = pts.length;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const dxs = new Array(n - 1);
  const ms = new Array(n - 1);
  for (let i = 0; i < n - 1; i++) {
    dxs[i] = xs[i + 1] - xs[i];
    ms[i] = (ys[i + 1] - ys[i]) / dxs[i];
  }
  const tangs = new Array(n);
  tangs[0] = ms[0];
  tangs[n - 1] = ms[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (ms[i - 1] * ms[i] <= 0) {
      tangs[i] = 0;
    } else {
      tangs[i] = (ms[i - 1] + ms[i]) * 0.5;
    }
  }
  for (let i = 0; i < n - 1; i++) {
    if (Math.abs(ms[i]) < 1e-9) {
      tangs[i] = 0;
      tangs[i + 1] = 0;
    } else {
      const a = tangs[i] / ms[i];
      const b = tangs[i + 1] / ms[i];
      const s = a * a + b * b;
      if (s > 9) {
        const t = 3 / Math.sqrt(s);
        tangs[i] = t * a * ms[i];
        tangs[i + 1] = t * b * ms[i];
      }
    }
  }
  return function evalSpline(x) {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let lo = 0;
    let hi = n - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (xs[mid] <= x) lo = mid;
      else hi = mid;
    }
    const h = dxs[lo];
    const t = (x - xs[lo]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * ys[lo] +
      (t3 - 2 * t2 + t) * h * tangs[lo] +
      (-2 * t3 + 3 * t2) * ys[lo + 1] +
      (t3 - t2) * h * tangs[lo + 1]
    );
  };
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

function smootherstep(e0, e1, v) {
  const t = clamp((v - e0) / (e1 - e0), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function smoothMax(a, b, k) {
  const h = clamp(0.5 + (0.5 * (a - b)) / k, 0.0, 1.0);
  return b * (1.0 - h) + a * h + k * h * (1.0 - h);
}

function smoothMin(a, b, k) {
  return -smoothMax(-a, -b, k);
}

// ---------------------------------------------------------------------------
// 3. Measured silhouette & depth curves (mm)
// ---------------------------------------------------------------------------
const BODY_H = 205.0;
const HOLE_Y_MIN = 77.0;
const HOLE_Y_MAX = 148.0;
const HOLE_CX = 33.4;
const HOLE_CY = 112.5;
const NECK_R = 25.0;

// Left outer edge x(y) on -x side (strip side) — kept unchanged
const OUTER_LEFT_PTS = [
  [0.0, -38.0],
  [0.7, -41.3],
  [2.0, -44.2],
  [5.0, -48.3],
  [10.0, -51.2],
  [15.0, -53.3],
  [20.0, -54.4],
  [25.0, -55.5],
  [35.0, -57.3],
  [45.0, -58.9],
  [55.0, -59.9],
  [70.0, -60.9],
  [85.0, -60.8],
  [100.0, -59.9],
  [115.0, -57.8],
  [130.0, -55.0],
  [145.0, -51.5],
  [160.0, -46.9],
  [175.0, -41.3],
  [190.0, -34.1],
  [198.0, -29.8],
  [202.0, -27.2],
  [205.0, -NECK_R],
];

// Right outer edge x(y) on +x side (handle side) — kept unchanged
const OUTER_RIGHT_PTS = [
  [0.0, 33.5],
  [0.7, 36.6],
  [2.0, 39.4],
  [5.0, 43.0],
  [10.0, 45.9],
  [15.0, 48.4],
  [20.0, 50.5],
  [25.0, 52.5],
  [35.0, 56.3],
  [45.0, 59.6],
  [55.0, 61.9],
  [70.0, 64.5],
  [85.0, 66.2],
  [95.0, 66.8],
  [105.0, 66.5],
  [115.0, 65.7],
  [125.0, 64.2],
  [135.0, 61.9],
  [145.0, 59.1],
  [155.0, 55.5],
  [165.0, 51.2],
  [175.0, 46.1],
  [185.0, 40.0],
  [195.0, 32.6],
  [200.0, 28.6],
  [202.5, 26.6],
  [205.0, NECK_R],
];

// Body half-depth z(y), thickest point kept at 37.05 mm at y = 75 mm
const HALF_DEPTH_PTS = [
  [0.0, 25.80], [0.5, 26.70], [1.0, 27.30], [2.0, 28.20], [3.0, 29.05],
  [5.0, 30.50], [7.5, 32.00], [10.0, 33.20], [15.0, 34.85], [20.0, 35.60],
  [30.0, 36.20], [45.0, 36.75], [60.0, 37.00], [75.0, 37.05], [90.0, 36.80],
  [105.0, 36.25], [120.0, 35.50], [135.0, 34.65], [150.0, 33.80],
  [165.0, 32.50], [180.0, 30.70], [195.0, 28.20], [200.0, 27.10], [205.0, 25.80],
];

// Handle hole center x(y) and half-width scale factor — kept unchanged
const HOLE_CX_PTS = [
  [77.0, 38.6],
  [84.0, 37.5],
  [92.0, 35.7],
  [104.0, 33.5],
  [116.0, 32.2],
  [128.0, 31.6],
  [136.0, 31.7],
  [144.0, 32.1],
  [148.0, 32.1],
];

const HOLE_HW_PTS = [
  [77.0, 12.8],
  [84.0, 14.8],
  [92.0, 15.1],
  [104.0, 14.3],
  [116.0, 14.2],
  [128.0, 14.0],
  [136.0, 14.0],
  [144.0, 14.8],
  [148.0, 13.8],
];

const outerLeftBase = makeSpline(OUTER_LEFT_PTS);
const outerRightBase = makeSpline(OUTER_RIGHT_PTS);
const halfDepthFn = makeSpline(HALF_DEPTH_PTS);
const holeCxFn = makeSpline(HOLE_CX_PTS);
const holeHwScaleFn = makeSpline(HOLE_HW_PTS);

// Thin rounded step all around directly below the cap (y = 201.0 .. 205.0 mm).
// Shared identically by outerLeft, outerRight, and halfDepth so it wraps 360 deg
// around front, back, strip side, and handle side while keeping surfaceZ exact.
function neckStepAdd(y) {
  if (y <= 201.0 || y >= BODY_H) return 0.0;
  const rise = smootherstep(201.0, 202.8, y);
  const tuck = 1.0 - smootherstep(204.2, BODY_H, y);
  return 1.05 * rise * tuck;
}

function outerLeft(y) {
  const yc = clamp(y, 0, BODY_H);
  return outerLeftBase(yc) - neckStepAdd(yc);
}

function outerRight(y) {
  const yc = clamp(y, 0, BODY_H);
  return outerRightBase(yc) + neckStepAdd(yc);
}

function halfDepth(y) {
  const yc = clamp(y, 0, BODY_H);
  return halfDepthFn(yc) + neckStepAdd(yc);
}

function holeBounds(y) {
  if (y < HOLE_Y_MIN || y > HOLE_Y_MAX) return null;
  const hMid = 0.5 * (HOLE_Y_MIN + HOLE_Y_MAX);
  const hRad = 0.5 * (HOLE_Y_MAX - HOLE_Y_MIN);
  const t = clamp((y - hMid) / hRad, -1, 1);
  const ell = Math.sqrt(Math.max(0, 1 - t * t));
  const hw = holeHwScaleFn(y) * ell;
  const cx = holeCxFn(y);
  return { left: cx - hw, right: cx + hw, cx, hw };
}

function isInsideHole(x, y) {
  const b = holeBounds(y);
  if (!b) return false;
  return x > b.left && x < b.right;
}

function getHolePointByAngle(u) {
  const hMid = 0.5 * (HOLE_Y_MIN + HOLE_Y_MAX);
  const hRad = 0.5 * (HOLE_Y_MAX - HOLE_Y_MIN);
  const y = hMid + hRad * Math.sin(u);
  const ell = Math.abs(Math.cos(u));
  const hw = holeHwScaleFn(y) * ell;
  const cx = holeCxFn(y);
  const x = cx + (Math.cos(u) >= 0 ? hw : -hw);
  return { x, y };
}

// Precompute smooth closed handle-hole segments for exact Euclidean distance.
// Using true distance to the actual hole contour eliminates the concentric
// wavy ripples caused by mismatched elliptical approximations.
const HOLE_SEG_COUNT = 96;
const HOLE_SEGS = [];
{
  const pts = new Array(HOLE_SEG_COUNT);
  for (let i = 0; i < HOLE_SEG_COUNT; i++) {
    pts[i] = getHolePointByAngle((i / HOLE_SEG_COUNT) * Math.PI * 2);
  }
  for (let i = 0; i < HOLE_SEG_COUNT; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % HOLE_SEG_COUNT];
    const sx = b.x - a.x;
    const sy = b.y - a.y;
    const len2 = sx * sx + sy * sy || 1;
    HOLE_SEGS.push({ ax: a.x, ay: a.y, sx, sy, invLen2: 1 / len2 });
  }
}

function distToHole(x, y) {
  let minD2 = Infinity;
  for (let i = 0; i < HOLE_SEG_COUNT; i++) {
    const s = HOLE_SEGS[i];
    const t = clamp(((x - s.ax) * s.sx + (y - s.ay) * s.sy) * s.invLen2, 0.0, 1.0);
    const dx = x - (s.ax + s.sx * t);
    const dy = y - (s.ay + s.sy * t);
    const d2 = dx * dx + dy * dy;
    if (d2 < minD2) minD2 = d2;
  }
  return Math.sqrt(minD2);
}

// Tiny shallow foot notch centered directly below the level strip (x < -29, z = 0).
// Carved strictly at the very bottom edge (y <= 1.15 mm) so the blue strip bottom
// (y = 4.0 mm) stays surrounded by clean white plastic and the base remains flat.
function footNotchLift(px, pz) {
  const xMask = smootherstep(-29.0, -36.5, px);
  if (xMask <= 0.0) return 0.0;
  const zt = Math.abs(pz) / 5.2;
  if (zt >= 1.0) return 0.0;
  const arch = Math.pow(1.0 - zt * zt, 1.15);
  return 1.15 * arch * xMask;
}

// Single continuous pillowed cross-section (no flat slab, no sharp bend at label edge):
//   - p = 2.0 produces one smooth soft swell highest at x = 0.
//   - q = 4.6 drops ~4.5-4.8 mm by |x| = 41 mm (label edge) while keeping the
//     -x strip side broad and nearly flat (not a box, not an egg).
//   - Smoothly blends into a true ellipse (2, 2) under the cap (y -> 205 mm).
function swellExponents(y) {
  const neckBlend = smootherstep(154.0, 204.0, y);
  const footSoft = 0.25 * (1.0 - smootherstep(0.0, 18.0, y));
  const qBody = 4.6 - footSoft;
  return {
    p: 2.0,
    q: qBody + (2.0 - qBody) * neckBlend,
  };
}

function cornerRatio(t, p, q) {
  return Math.pow(Math.max(0.0, 1.0 - Math.pow(t, p)), 1.0 / q);
}

function invCornerRatio(zRatio, p, q) {
  return Math.pow(Math.max(0.0, 1.0 - Math.pow(clamp(zRatio, 0.0, 1.0), q)), 1.0 / p);
}

function evalHalfWidth(x, xL, xR) {
  const wL = Math.max(-xL, 1e-4);
  const wR = Math.max(xR, 1e-4);
  const sSide = smootherstep(-18.0, 18.0, x);
  return wL + (wR - wL) * sSide;
}

// ---------------------------------------------------------------------------
// 4. Exact front surface z = surfaceZ(x, y) — used directly by body mesh
// ---------------------------------------------------------------------------
/**
 * Returns the front surface Z coordinate (in mm, >= 0) for a given (x, y)
 * in the bottle's front view coordinate space.
 * Returns 0 outside the outer silhouette or strictly inside the handle hole.
 */
export function surfaceZ(x, y) {
  if (y < 0 || y > BODY_H) return 0;
  const xL = outerLeft(y);
  const xR = outerRight(y);
  if (x <= xL || x >= xR) return 0;
  if (isInsideHole(x, y)) return 0;

  const D = halfDepth(y);
  const { p, q } = swellExponents(y);

  // One continuous soft swell across the entire width [xL, xR], peaking at x = 0.
  const halfW = evalHalfWidth(x, xL, xR);
  const u = clamp(Math.abs(x) / halfW, 0.0, 1.0);
  let zBody = D * cornerRatio(u, p, q);

  // -------------------------------------------------------------------------
  // Shelf under the handle: lower body stays full up to y ~ 56 mm, then steps
  // softly into the recessed, rounded handle bar. Completely 0 below y = 56 mm
  // so no soft vertical line runs down toward the base.
  // -------------------------------------------------------------------------
  const shelfBot = smootherstep(56.0, 78.0, y);
  if (shelfBot > 0.0) {
    const barTop = 1.0 - smootherstep(130.0, 174.0, y);
    const barX = smootherstep(28.0, 52.0, x);
    const barMask = barX * shelfBot * barTop;
    if (barMask > 0.0) {
      // Lower body stands out like a small rounded shelf proud of the handle bar
      // while the bar keeps a comfortable rounded ergonomic thickness
      const barDepthScale = 0.65 + 0.05 * smoothstep(98.0, 145.0, y);
      zBody *= 1.0 - (1.0 - barDepthScale) * barMask;
    }
  }

  // -------------------------------------------------------------------------
  // Wide, deep, smooth crescent bowl around the handle hole with a clear soft
  // edge starting cleanly outside the label area (x > ~3 mm at mid-height).
  // Kept tighter on the outer handle bar side so the bar stays softly rounded.
  // -------------------------------------------------------------------------
  const dHole = distToHole(x, y);
  const topWiden = smootherstep(128.0, 160.0, y);
  const rightSide = smootherstep(28.0, 48.0, x);
  const bowlW = 14.2 + 2.8 * topWiden - 5.8 * rightSide;

  // Fade the bowl cleanly to 0 above y = 56 mm so the lower right flank stays unbroken
  const bowlYGate = smootherstep(56.0, 71.0, y);
  if (dHole < bowlW && bowlYGate > 0.0) {
    const t = clamp(1.0 - dHole / bowlW, 0.0, 1.0);
    // Clear soft shoulder ridge turning smoothly inward, flattening cleanly at the hole lip
    const s = smootherstep(0.0, 1.0, t);
    const bowlBlend = Math.pow(s, 0.80) * bowlYGate;

    // Gentle rim depth: ~11.2 mm inside the scoop, slightly fuller (~12.4 mm) on top/bottom & bar
    const yRelH = clamp((y - HOLE_CY) / (0.5 * (HOLE_Y_MAX - HOLE_Y_MIN)), -1.0, 1.0);
    const zHoleRim = 11.2 + 1.4 * yRelH * yRelH + 0.8 * rightSide;
    const targetRim = smoothMin(zBody, zHoleRim, 4.2);
    zBody = zBody * (1.0 - bowlBlend) + targetRim * bowlBlend;
  }

  return Math.max(0, zBody);
}

// ---------------------------------------------------------------------------
// 5. Ray-cast star-shaped outer polygon from hole center
// ---------------------------------------------------------------------------
function buildOuterPolygon() {
  const poly = [];
  const stepsSide = 112;
  for (let i = 0; i <= stepsSide; i++) {
    const y = (i / stepsSide) * (BODY_H - 5.5);
    poly.push({ x: outerRight(y), y });
  }
  // Fine vertical sampling across the thin rounded neck step (y = 199.5 .. 205.0)
  for (let i = 1; i <= 14; i++) {
    const y = BODY_H - 5.5 + (i / 14) * 5.5;
    poly.push({ x: outerRight(y), y });
  }
  const stepsTop = 24;
  for (let i = 1; i < stepsTop; i++) {
    const t = i / stepsTop;
    poly.push({ x: NECK_R * (1 - 2 * t), y: BODY_H });
  }
  for (let i = 14; i >= 0; i--) {
    const y = BODY_H - 5.5 + (i / 14) * 5.5;
    poly.push({ x: outerLeft(y), y });
  }
  for (let i = stepsSide - 1; i >= 0; i--) {
    const y = (i / stepsSide) * (BODY_H - 5.5);
    poly.push({ x: outerLeft(y), y });
  }
  const stepsBot = 32;
  const bL = outerLeft(0);
  const bR = outerRight(0);
  for (let i = 1; i < stepsBot; i++) {
    const t = i / stepsBot;
    poly.push({ x: bL + (bR - bL) * t, y: 0 });
  }
  return poly;
}

const OUTER_POLY = buildOuterPolygon();

function intersectRayOuter(cx, cy, dx, dy) {
  let bestT = Infinity;
  let bestX = cx + dx;
  let bestY = cy + dy;
  const n = OUTER_POLY.length;
  for (let i = 0; i < n; i++) {
    const a = OUTER_POLY[i];
    const b = OUTER_POLY[(i + 1) % n];
    const sx = b.x - a.x;
    const sy = b.y - a.y;
    const denom = dx * sy - dy * sx;
    if (Math.abs(denom) < 1e-10) continue;
    const qpx = a.x - cx;
    const qpy = a.y - cy;
    const t = (qpx * sy - qpy * sx) / denom;
    const u = (qpx * dy - qpy * dx) / denom;
    if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6 && t < bestT) {
      bestT = t;
      bestX = cx + dx * t;
      bestY = cy + dy * t;
    }
  }
  return { x: bestX, y: bestY };
}

// ---------------------------------------------------------------------------
// 6. Merge helper & tactile handle dimples (kept unchanged)
// ---------------------------------------------------------------------------
function mergeRawBuffers(THREE, parts) {
  let totalVerts = 0;
  let totalIndices = 0;
  for (const p of parts) {
    totalVerts += p.positions.length / 3;
    totalIndices += p.indices.length;
  }
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const indices = new Uint32Array(totalIndices);
  let vOff = 0;
  let iOff = 0;
  for (const p of parts) {
    positions.set(p.positions, vOff * 3);
    uvs.set(p.uvs, vOff * 2);
    if (p.normals) {
      normals.set(p.normals, vOff * 3);
    }
    for (let i = 0; i < p.indices.length; i++) {
      indices[iOff + i] = p.indices[i] + vOff;
    }
    vOff += p.positions.length / 3;
    iOff += p.indices.length;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(new THREE.BufferAttribute(indices, 1));
  if (parts.every((p) => Boolean(p.normals))) {
    geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  } else {
    geo.computeVertexNormals();
  }
  return geo;
}

// Compute smooth unit vertex normals for an indexed raw mesh buffer
function computeRawNormals(positions, indices) {
  const normals = new Float32Array(positions.length);
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i] * 3;
    const b = indices[i + 1] * 3;
    const c = indices[i + 2] * 3;
    const ax = positions[a], ay = positions[a + 1], az = positions[a + 2];
    const abx = positions[b] - ax, aby = positions[b + 1] - ay, abz = positions[b + 2] - az;
    const acx = positions[c] - ax, acy = positions[c + 1] - ay, acz = positions[c + 2] - az;
    const nx = aby * acz - abz * acy;
    const ny = abz * acx - abx * acz;
    const nz = abx * acy - aby * acx;
    normals[a] += nx; normals[a + 1] += ny; normals[a + 2] += nz;
    normals[b] += nx; normals[b + 1] += ny; normals[b + 2] += nz;
    normals[c] += nx; normals[c + 1] += ny; normals[c + 2] += nz;
  }
  for (let i = 0; i < normals.length; i += 3) {
    const len = Math.hypot(normals[i], normals[i + 1], normals[i + 2]) || 1;
    normals[i] /= len;
    normals[i + 1] /= len;
    normals[i + 2] /= len;
  }
  return normals;
}

// Shared hole-lip tunnel parameters so body mesh and grip dots share the exact same wall.
const HOLE_ARCH = 1.15;
function holeLipInset(rayLen) {
  return smoothMin(3.4, rayLen * 0.16, 0.9);
}

// Smooth circular-oval raised grip bumps: 3 vertical columns x 10 rows molded flush
// along the curved inner wall of the handle tunnel.
function buildHandleDimplesRaw() {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];
  const rows = 10;
  const cols = [-6.1, 0.0, 6.1];
  const segLat = 8;
  const segLon = 14;
  const hMid = 0.5 * (HOLE_Y_MIN + HOLE_Y_MAX);
  const hRad = 0.5 * (HOLE_Y_MAX - HOLE_Y_MIN);
  let baseV = 0;

  for (let r = 0; r < rows; r++) {
    const ty = (r + 0.5) / rows;
    const y = 84.5 + ty * (138.5 - 84.5);
    const b = holeBounds(y);
    if (!b) continue;

    // Exact tunnel-lip ray at this height on the right (+x) side of the hole
    const sinU = clamp((y - hMid) / hRad, -0.999, 0.999);
    const u = Math.asin(sinU);
    const pIn = getHolePointByAngle(u);
    const dxRaw = pIn.x - HOLE_CX;
    const dyRaw = pIn.y - HOLE_CY;
    const lenRaw = Math.hypot(dxRaw, dyRaw) || 1;
    const pOut = intersectRayOuter(HOLE_CX, HOLE_CY, dxRaw / lenRaw, dyRaw / lenRaw);
    const dirX = pOut.x - pIn.x;
    const dirY = pOut.y - pIn.y;
    const rayLen = Math.hypot(dirX, dirY) || 1;
    const ux = dirX / rayLen;
    const uy = dirY / rayLen;
    const lipInset = holeLipInset(rayLen);
    const pLipX = pIn.x + ux * lipInset;
    const pLipY = pIn.y + uy * lipInset;
    const zLip = Math.max(surfaceZ(pLipX, pLipY), 6.0);
    const tunnelA = lipInset + HOLE_ARCH;

    // Curve slope dx/dy along the inner right wall of the handle hole
    const bUp = holeBounds(Math.min(y + 1.0, HOLE_Y_MAX - 0.1));
    const bDn = holeBounds(Math.max(y - 1.0, HOLE_Y_MIN + 0.1));
    const slope = bUp && bDn ? (bUp.right - bDn.right) / 2.0 : 0;
    const invLen = 1 / Math.hypot(1, slope);
    const hx = -invLen;
    const hy = slope * invLen;
    // Unit tangent going up along the hole wall
    const tVx = slope * invLen;
    const tVy = invLen;

    for (const cz of cols) {
      const cosA = clamp(cz / zLip, -0.82, 0.82);
      const inFrac = Math.sqrt(Math.max(0.0, 1.0 - cosA * cosA));
      const baseX = pLipX - ux * tunnelA * inFrac;
      const baseY = pLipY - uy * tunnelA * inFrac;
      const baseZ = cz;

      // Exact inward normal of the elliptical tunnel cross-section (pointing into the hole)
      const nRx = hx * (inFrac / tunnelA);
      const nRy = hy * (inFrac / tunnelA);
      const nRz = -cosA / zLip;
      const nLen = Math.hypot(nRx, nRy, nRz) || 1;
      const nx = nRx / nLen;
      const ny = nRy / nLen;
      const nz = nRz / nLen;

      // Orthonormal tangent basis (tu x tv = n)
      let tUx = tVy * nz;
      let tUy = -tVx * nz;
      let tUz = tVx * ny - tVy * nx;
      const tuLen = Math.hypot(tUx, tUy, tUz) || 1;
      tUx /= tuLen;
      tUy /= tuLen;
      tUz /= tuLen;
      const vX = ny * tUz - nz * tUy;
      const vY = nz * tUx - nx * tUz;
      const vZ = nx * tUy - ny * tUx;

      // Softer, rounder button-like oval domes (matching real 3-column grip dots)
      const rU = 1.62;
      const rV = 1.68;
      const rH = 0.56;
      const tuck = -0.08; // slightly rooted inside tunnel wall so zero gap ever shows

      const vStart = baseV;
      for (let i = 0; i < segLat; i++) {
        const phi = (i / segLat) * (Math.PI * 0.5);
        const sinP = Math.sin(phi);
        const cosP = Math.cos(phi);
        // Smooth cosine-dome height falloff (no sharp peg shoulder)
        const domeH = tuck + (rH - tuck) * Math.pow(sinP, 0.88);
        for (let j = 0; j <= segLon; j++) {
          const th = (j / segLon) * Math.PI * 2;
          const lu = rU * cosP * Math.cos(th);
          const lv = rV * cosP * Math.sin(th);
          const px = baseX + tUx * lu + vX * lv + nx * domeH;
          const py = baseY + tUy * lu + vY * lv + ny * domeH;
          const pz = baseZ + tUz * lu + vZ * lv + nz * domeH;
          positions.push(px, py, pz);

          // Analytical smooth dome normal (guaranteed unit-length, zero degenerate poles)
          const gU = (cosP * Math.cos(th)) / rU;
          const gV = (cosP * Math.sin(th)) / rV;
          const gH = Math.max(0.08, sinP) / rH;
          const wnX = tUx * gU + vX * gV + nx * gH;
          const wnY = tUy * gU + vY * gV + ny * gH;
          const wnZ = tUz * gU + vZ * gV + nz * gH;
          const wnL = Math.hypot(wnX, wnY, wnZ) || 1;
          normals.push(wnX / wnL, wnY / wnL, wnZ / wnL);

          uvs.push(j / segLon, i / segLat);
          baseV++;
        }
      }

      // Single apex vertex with exact normal (eliminates all zero-length pole normals)
      const apexIdx = baseV;
      positions.push(baseX + nx * rH, baseY + ny * rH, baseZ + nz * rH);
      normals.push(nx, ny, nz);
      uvs.push(0.5, 1.0);
      baseV++;

      const stride = segLon + 1;
      for (let i = 0; i < segLat - 1; i++) {
        for (let j = 0; j < segLon; j++) {
          const a = vStart + i * stride + j;
          const d = a + 1;
          const bIdx = a + stride;
          const c = bIdx + 1;
          // Outward CCW winding facing along +n
          indices.push(a, d, bIdx, d, c, bIdx);
        }
      }
      const lastRow = vStart + (segLat - 1) * stride;
      for (let j = 0; j < segLon; j++) {
        const a = lastRow + j;
        const d = a + 1;
        indices.push(a, d, apexIdx);
      }
    }
  }
  return {
    positions: new Float32Array(positions),
    uvs: new Float32Array(uvs),
    indices: new Uint32Array(indices),
    normals: new Float32Array(normals),
  };
}

// ---------------------------------------------------------------------------
// 7. Build watertight outward-facing genus-1 torus BufferGeometry for "body"
// ---------------------------------------------------------------------------
export function buildBodyGeometry(THREE) {
  const N_U = 256; // high angular resolution for razor-smooth bowl, collar & strip shading
  const N_F = 64;  // smooth radial rings across front/back swell and bowl scoop
  const N_E = 64;  // dense wrap across outer side wall & tiny central foot notch
  const N_I = 32;  // smooth wrap through rounded inner hole tunnel

  const TOTAL_V = N_F + N_E + N_F + N_I;

  function radialT(i, n) {
    const u = i / n;
    return 0.5 - 0.5 * Math.cos(Math.PI * u);
  }

  const positions = new Float32Array((N_U + 1) * (TOTAL_V + 1) * 3);
  const uvs = new Float32Array((N_U + 1) * (TOTAL_V + 1) * 2);
  const indices = [];

  for (let iu = 0; iu <= N_U; iu++) {
    const u = (iu / N_U) * Math.PI * 2;
    const pIn = getHolePointByAngle(u);

    const dxRaw = pIn.x - HOLE_CX;
    const dyRaw = pIn.y - HOLE_CY;
    const lenRaw = Math.hypot(dxRaw, dyRaw) || 1;
    const pOut = intersectRayOuter(HOLE_CX, HOLE_CY, dxRaw / lenRaw, dyRaw / lenRaw);

    const dirX = pOut.x - pIn.x;
    const dirY = pOut.y - pIn.y;
    const rayLen = Math.hypot(dirX, dirY) || 1;
    const ux = dirX / rayLen;
    const uy = dirY / rayLen;

    // Detect flat standing base (y = 0) and top cap rim (y = BODY_H)
    const isFloor = 1.0 - smootherstep(0.15, 7.0, pOut.y);
    const isTopCap = 1.0 - smootherstep(0.15, 8.0, BODY_H - pOut.y);

    // Smooth lip inset (shared with grip dots) and smooth outer wall wrap inset
    const lipInset = holeLipInset(rayLen);
    const sideInset = smoothMin(2.4, rayLen * 0.08, 0.6);
    const edgeInset = sideInset * (1.0 - isFloor) * (1.0 - isTopCap);

    const usableStart = lipInset / rayLen;
    const usableEnd = 1.0 - edgeInset / rayLen;

    const pLipX = pIn.x + dirX * usableStart;
    const pLipY = pIn.y + dirY * usableStart;
    const zLip = Math.max(surfaceZ(pLipX, pLipY), 6.0);

    const pEdgeX = pIn.x + dirX * usableEnd;
    const pEdgeY = pIn.y + dirY * usableEnd;
    const zEdge = Math.max(surfaceZ(pEdgeX, pEdgeY), 0.0);

    // Evaluate true floor / top edge depths when edgeInset collapses to 0
    const floorX = clamp(pOut.x, outerLeft(0) + 0.05, outerRight(0) - 0.05);
    const topX = clamp(pOut.x, outerLeft(BODY_H) + 0.05, outerRight(BODY_H) - 0.05);
    let zWrapMax = zEdge;
    if (pOut.y <= 0.05) zWrapMax = surfaceZ(floorX, 0.0);
    else if (pOut.y >= BODY_H - 0.05) zWrapMax = surfaceZ(topX, BODY_H);

    // Exact invertible pillowed cross-section parameters at pEdge
    const yWall = clamp(pEdgeY, 0, BODY_H);
    const xLw = outerLeft(yWall);
    const xRw = outerRight(yWall);
    const DWall = halfDepth(yWall);
    const { p: pWall, q: qWall } = swellExponents(yWall);
    const halfWEdge = evalHalfWidth(pEdgeX, xLw, xRw);
    const uEdge = clamp(Math.abs(pEdgeX) / halfWEdge, 0.0, 1.0);

    // Smooth constant rounded arch bulge inside the hole tunnel (shared with grip dots)
    const holeArch = HOLE_ARCH;

    for (let iv = 0; iv <= TOTAL_V; iv++) {
      let px = 0;
      let py = 0;
      let pz = 0;

      if (iv <= N_F) {
        // Front face: lip start -> outer edge start (exact surfaceZ(x, y))
        const t = usableStart + (usableEnd - usableStart) * radialT(iv, N_F);
        px = pIn.x + dirX * t;
        py = pIn.y + dirY * t;
        pz = surfaceZ(px, py);
      } else if (iv <= N_F + N_E) {
        // Outer side wall / flat standing bottom / top cap seat (+z -> 0 -> -z)
        const f = (iv - N_F) / N_E;
        const ang = f * Math.PI;
        const cosA = Math.cos(ang);
        pz = zWrapMax * cosA;

        const wallActive = (1.0 - isFloor) * (1.0 - isTopCap);
        let outFrac = 0.0;
        if (edgeInset > 1e-4 && wallActive > 0.0) {
          const zRatio = clamp(Math.abs(pz) / Math.max(DWall, 1e-4), 0.0, 1.0);
          const uExact = invCornerRatio(zRatio, pWall, qWall);
          outFrac =
            1.0 - uEdge > 1e-4
              ? clamp((uExact - uEdge) / (1.0 - uEdge), 0.0, 1.0)
              : Math.sin(ang);
          outFrac *= wallActive;
        }
        px = pEdgeX + ux * edgeInset * outFrac;
        py = pEdgeY + uy * edgeInset * outFrac;
      } else if (iv <= N_F + N_E + N_F) {
        // Back face: outer edge start -> lip start (exact -surfaceZ(x, y))
        const k = iv - (N_F + N_E);
        const t = usableEnd - (usableEnd - usableStart) * radialT(k, N_F);
        px = pIn.x + dirX * t;
        py = pIn.y + dirY * t;
        pz = -surfaceZ(px, py);
      } else {
        // Inner handle hole tunnel wrap (-z -> 0 -> +z), smooth rounded lip
        const f = (iv - (N_F + N_E + N_F)) / N_I;
        const ang = Math.PI + f * Math.PI;
        const inFrac = -Math.sin(ang);
        px = pLipX - ux * (lipInset + holeArch) * inFrac;
        py = pLipY - uy * (lipInset + holeArch) * inFrac;
        pz = zLip * Math.cos(ang);
      }

      if (py < 0) py = 0;

      // Carve only the bottom table edge upward to the tiny notch height (never lifts
      // the curved lower wall above 1.15 mm or touches the blue strip at y >= 4.0 mm)
      const notch = footNotchLift(px, pz);
      if (notch > py) {
        py = notch;
      }

      const idx = iu * (TOTAL_V + 1) + iv;
      positions[idx * 3] = px;
      positions[idx * 3 + 1] = py;
      positions[idx * 3 + 2] = pz;

      uvs[idx * 2] = (px + 65) / 135;
      uvs[idx * 2 + 1] = py / BODY_H;
    }
  }

  // Outward-facing CCW winding
  const stride = TOTAL_V + 1;
  for (let iu = 0; iu < N_U; iu++) {
    for (let iv = 0; iv < TOTAL_V; iv++) {
      const a = iu * stride + iv;
      const b = (iu + 1) * stride + iv;
      const c = (iu + 1) * stride + (iv + 1);
      const d = iu * stride + (iv + 1);
      indices.push(a, d, b);
      indices.push(d, c, b);
    }
  }

  const idxArr = new Uint32Array(indices);
  const normals = computeRawNormals(positions, idxArr);

  // Weld vertex normals across the angular loop seam (iu = 0 and iu = N_U)
  for (let iv = 0; iv <= TOTAL_V; iv++) {
    const i0 = iv * 3;
    const i1 = (N_U * stride + iv) * 3;
    const nx = normals[i0] + normals[i1];
    const ny = normals[i0 + 1] + normals[i1 + 1];
    const nz = normals[i0 + 2] + normals[i1 + 2];
    const len = Math.hypot(nx, ny, nz) || 1;
    normals[i0] = normals[i1] = nx / len;
    normals[i0 + 1] = normals[i1 + 1] = ny / len;
    normals[i0 + 2] = normals[i1 + 2] = nz / len;
  }

  // Smooth vertex normals radially across side-wall wraps AND hole-lip seams
  // (with cyclic wrap across iv = 0 / TOTAL_V) so there are zero thin wavy lines
  // around the handle hole and zero vertical seams on the flanks.
  const tmpN = new Float32Array(normals);
  const holeLipStart = N_F + N_E + N_F;

  for (let pass = 0; pass < 4; pass++) {
    tmpN.set(normals);
    for (let iu = 0; iu <= N_U; iu++) {
      const base = iu * stride;

      // Side-wall wrap smoothing bands (front->side, side->back)
      for (const center of [N_F, N_F + N_E]) {
        for (let dv = -6; dv <= 6; dv++) {
          const iv = center + dv;
          if (iv <= 1 || iv >= TOTAL_V - 1) continue;
          const vIdx = (base + iv) * 3;
          // Keep crisp standing floor edge and top cap seat un-smeared
          if (positions[vIdx + 1] < 0.35 && footNotchLift(positions[vIdx], positions[vIdx + 2]) < 0.1) continue;
          if (positions[vIdx + 1] > BODY_H - 0.25) continue;
          const pIdx = (base + iv - 1) * 3;
          const nIdx = (base + iv + 1) * 3;
          const nx = tmpN[vIdx] * 0.5 + (tmpN[pIdx] + tmpN[nIdx]) * 0.25;
          const ny = tmpN[vIdx + 1] * 0.5 + (tmpN[pIdx + 1] + tmpN[nIdx + 1]) * 0.25;
          const nz = tmpN[vIdx + 2] * 0.5 + (tmpN[pIdx + 2] + tmpN[nIdx + 2]) * 0.25;
          const len = Math.hypot(nx, ny, nz) || 1;
          normals[vIdx] = nx / len;
          normals[vIdx + 1] = ny / len;
          normals[vIdx + 2] = nz / len;
        }
      }

      // Hole-lip smoothing bands (front lip wrapped seamlessly to tunnel end, and back lip)
      for (let dv = -7; dv <= 7; dv++) {
        const ivA = (holeLipStart + dv + TOTAL_V) % TOTAL_V;
        const ivB = (dv + TOTAL_V) % TOTAL_V;
        for (const iv of [ivA, ivB]) {
          const ivPrev = (iv - 1 + TOTAL_V) % TOTAL_V;
          const ivNext = (iv + 1) % TOTAL_V;
          const vIdx = (base + iv) * 3;
          const pIdx = (base + ivPrev) * 3;
          const nIdx = (base + ivNext) * 3;
          const nx = tmpN[vIdx] * 0.5 + (tmpN[pIdx] + tmpN[nIdx]) * 0.25;
          const ny = tmpN[vIdx + 1] * 0.5 + (tmpN[pIdx + 1] + tmpN[nIdx + 1]) * 0.25;
          const nz = tmpN[vIdx + 2] * 0.5 + (tmpN[pIdx + 2] + tmpN[nIdx + 2]) * 0.25;
          const len = Math.hypot(nx, ny, nz) || 1;
          normals[vIdx] = nx / len;
          normals[vIdx + 1] = ny / len;
          normals[vIdx + 2] = nz / len;
        }
      }
    }
    // Keep iv = 0 and iv = TOTAL_V strictly welded
    for (let iu = 0; iu <= N_U; iu++) {
      const i0 = iu * stride * 3;
      const iEnd = (iu * stride + TOTAL_V) * 3;
      normals[iEnd] = normals[i0];
      normals[iEnd + 1] = normals[i0 + 1];
      normals[iEnd + 2] = normals[i0 + 2];
    }
  }

  // Gentle angular smoothing right inside the hole-lip collar to wipe out any subtle ripple
  for (let pass = 0; pass < 2; pass++) {
    tmpN.set(normals);
    for (let iu = 0; iu < N_U; iu++) {
      const iuP = (iu - 1 + N_U) % N_U;
      const iuN = (iu + 1) % N_U;
      for (let dv = -6; dv <= 6; dv++) {
        const ivA = (holeLipStart + dv + TOTAL_V) % TOTAL_V;
        const ivB = (dv + TOTAL_V) % TOTAL_V;
        for (const iv of [ivA, ivB]) {
          const vIdx = (iu * stride + iv) * 3;
          const pIdx = (iuP * stride + iv) * 3;
          const nIdx = (iuN * stride + iv) * 3;
          const nx = tmpN[vIdx] * 0.5 + (tmpN[pIdx] + tmpN[nIdx]) * 0.25;
          const ny = tmpN[vIdx + 1] * 0.5 + (tmpN[pIdx + 1] + tmpN[nIdx + 1]) * 0.25;
          const nz = tmpN[vIdx + 2] * 0.5 + (tmpN[pIdx + 2] + tmpN[nIdx + 2]) * 0.25;
          const len = Math.hypot(nx, ny, nz) || 1;
          normals[vIdx] = nx / len;
          normals[vIdx + 1] = ny / len;
          normals[vIdx + 2] = nz / len;
        }
      }
    }
    // Re-weld iu = N_U and iv = TOTAL_V
    for (let iv = 0; iv <= TOTAL_V; iv++) {
      const i0 = iv * 3;
      const i1 = (N_U * stride + iv) * 3;
      normals[i1] = normals[i0];
      normals[i1 + 1] = normals[i0 + 1];
      normals[i1 + 2] = normals[i0 + 2];
    }
    for (let iu = 0; iu <= N_U; iu++) {
      const i0 = iu * stride * 3;
      const iEnd = (iu * stride + TOTAL_V) * 3;
      normals[iEnd] = normals[i0];
      normals[iEnd + 1] = normals[i0 + 1];
      normals[iEnd + 2] = normals[i0 + 2];
    }
  }

  // Neck closing ellipse under cap at y = 204.9 mm (matches D(205) = 25.8, normal +y)
  const capSeatPos = [];
  const capSeatUv = [];
  const capSeatIdx = [];
  const seatSeg = 48;
  const seatRz = halfDepth(BODY_H);
  capSeatPos.push(0, BODY_H - 0.1, 0);
  capSeatUv.push(0.5, 0.5);
  for (let i = 0; i <= seatSeg; i++) {
    const th = (i / seatSeg) * Math.PI * 2;
    capSeatPos.push(Math.cos(th) * NECK_R, BODY_H - 0.1, Math.sin(th) * seatRz);
    capSeatUv.push(0.5 + 0.5 * Math.cos(th), 0.5 + 0.5 * Math.sin(th));
  }
  for (let i = 1; i <= seatSeg; i++) {
    capSeatIdx.push(0, i + 1, i);
  }
  const seatPosArr = new Float32Array(capSeatPos);
  const seatUvArr = new Float32Array(capSeatUv);
  const seatIdxArr = new Uint32Array(capSeatIdx);

  // Two-ring standing floor pad closing y = 0 flush with surfaceZ(x, 0) (normal -y),
  // rising strictly around the central foot notch on the -x strip side so the notch
  // stays cleanly hollowed out while the entire rest of the foot sits flat at y = 0.
  const botPos = [];
  const botUv = [];
  const botIdx = [];
  const botSeg = 128;
  const xBL = outerLeft(0);
  const xBR = outerRight(0);
  const botCx = 0.5 * (xBL + xBR);
  const botRx = 0.5 * (xBR - xBL);
  // Center vertex (0)
  botPos.push(botCx, 0.0, 0);
  botUv.push(0.5, 0.5);
  // Ring 1 (inner flat pad, r = 0.62) — stays strictly at y = 0
  for (let i = 0; i <= botSeg; i++) {
    const th = (i / botSeg) * Math.PI * 2;
    const c = Math.cos(th);
    const s = Math.sin(th);
    const px = botCx + c * botRx * 0.62;
    const zMax = surfaceZ(clamp(botCx + c * botRx, xBL + 0.05, xBR - 0.05), 0.0);
    const pz = s * zMax * 0.62;
    botPos.push(px, 0.0, pz);
    botUv.push(0.5 + 0.31 * c, 0.5 + 0.31 * s);
  }
  // Ring 2 (outer contour matching wall edge + central foot notch lift)
  for (let i = 0; i <= botSeg; i++) {
    const th = (i / botSeg) * Math.PI * 2;
    const c = Math.cos(th);
    const s = Math.sin(th);
    const px = botCx + c * botRx;
    const zMax = surfaceZ(clamp(px, xBL + 0.05, xBR - 0.05), 0.0);
    const pz = s * zMax;
    const py = footNotchLift(px, pz);
    botPos.push(px, py, pz);
    botUv.push(0.5 + 0.5 * c, 0.5 + 0.5 * s);
  }
  const r1Off = 1;
  const r2Off = 1 + (botSeg + 1);
  for (let i = 0; i < botSeg; i++) {
    // Inner fan (normal -y)
    botIdx.push(0, r1Off + i, r1Off + i + 1);
    // Outer ring quad (normal -y)
    const a = r1Off + i;
    const b = r1Off + i + 1;
    const c = r2Off + i + 1;
    const d = r2Off + i;
    botIdx.push(a, d, b, b, d, c);
  }
  const botPosArr = new Float32Array(botPos);
  const botUvArr = new Float32Array(botUv);
  const botIdxArr = new Uint32Array(botIdx);

  const dimples = buildHandleDimplesRaw();

  return mergeRawBuffers(THREE, [
    { positions, normals, uvs, indices: idxArr },
    {
      positions: seatPosArr,
      normals: computeRawNormals(seatPosArr, seatIdxArr),
      uvs: seatUvArr,
      indices: seatIdxArr,
    },
    {
      positions: botPosArr,
      normals: computeRawNormals(botPosArr, botIdxArr),
      uvs: botUvArr,
      indices: botIdxArr,
    },
    dimples,
  ]);
}

// ---------------------------------------------------------------------------
// 8. Build three-step solid cap ("cap") in one crisp high-res BufferGeometry
//    Matches the real cap: uniform fine bottom ribs (no aliasing), flatter
//    middle collar shoulder with crisp parting line, 18 narrow shallow top
//    grooves separated by wide flat bands, and a crisper rounded top rim.
// ---------------------------------------------------------------------------
export function buildCapGeometry(THREE) {
  // 540 segments = exact integer 5 seg/rib (108 bottom ribs) and 30 seg/flute (18 top grooves)
  const N_TH = 540;
  const rings = [];

  function addRing(y, rFn) {
    rings.push({ y, rFn });
  }

  const constR = (r) => () => r;

  // Step 1: Fine uniform ribbed base ring (108 crisp vertical ribs, slightly conical)
  const ribCount = 108;
  const ribbedR = (rBase, amp) => (th) => rBase + amp * Math.cos(th * ribCount);

  addRing(204.8, constR(23.5));
  addRing(205.0, constR(24.75));
  addRing(205.35, ribbedR(24.92, 0.36));
  addRing(208.0, ribbedR(24.66, 0.36));
  addRing(211.0, ribbedR(24.36, 0.36));
  addRing(213.6, ribbedR(24.08, 0.34));
  // Crisp flat top shoulder of bottom ribbed ring stepping cleanly into groove
  addRing(214.05, constR(23.85));
  addRing(214.25, constR(23.35));
  addRing(214.55, constR(21.75));

  // Crisp narrow dark shadow groove separating ring & smooth collar
  addRing(214.9, constR(20.95));
  addRing(215.65, constR(20.95));
  addRing(216.05, constR(22.18));

  // Step 2: Smooth glossy collar with crisp lower molding/parting line & flatter top ledge
  addRing(216.45, constR(22.42));
  addRing(221.05, constR(22.34));
  addRing(221.25, constR(21.92));
  addRing(221.55, constR(21.92));
  addRing(221.8, constR(22.30));
  addRing(226.5, constR(22.12));
  addRing(231.5, constR(21.88));
  // Crisp outer shoulder corner into broad, flat horizontal collar ledge
  addRing(232.55, constR(21.65));
  addRing(233.15, constR(21.05));
  addRing(233.55, constR(19.65));
  addRing(233.85, constR(17.75));
  // Crisp small concave fillet rising into top grip cylinder
  addRing(234.25, constR(16.82));
  addRing(234.95, constR(16.40));
  addRing(235.85, constR(16.30));

  // Step 3: Top grip cylinder — 18 narrow, shallow recessed vertical channels
  // separated by wide smooth flat cylindrical bands (~68% band / ~32% groove).
  const fluteCount = 18;
  const fluteR = (rBase, depth) => (th) => {
    const wave = Math.cos(th * fluteCount);
    const groove = smoothstep(0.55, 0.90, wave);
    return rBase - depth * groove;
  };

  addRing(236.7, constR(16.28));
  addRing(237.4, fluteR(16.28, 0.28));
  addRing(238.1, fluteR(16.26, 0.54));
  addRing(244.0, fluteR(16.17, 0.54));
  addRing(250.0, fluteR(16.06, 0.54));
  addRing(256.0, fluteR(15.96, 0.54));
  addRing(260.7, fluteR(15.88, 0.54));
  addRing(261.4, fluteR(15.86, 0.26));
  addRing(262.1, constR(15.82));

  // Crisper, flatter top edge closing cleanly at y = 265.0
  addRing(263.1, constR(15.72));
  addRing(263.85, constR(15.42));
  addRing(264.45, constR(14.82));
  addRing(264.85, constR(13.95));
  addRing(265.0, constR(12.80));
  addRing(265.0, constR(0.0));

  const nR = rings.length;
  const positions = new Float32Array(nR * (N_TH + 1) * 3);
  const uvs = new Float32Array(nR * (N_TH + 1) * 2);
  const indices = [];

  for (let ir = 0; ir < nR; ir++) {
    const ring = rings[ir];
    for (let it = 0; it <= N_TH; it++) {
      const u = it / N_TH;
      const th = u * Math.PI * 2;
      const r = ring.rFn(th);
      const idx = ir * (N_TH + 1) + it;
      positions[idx * 3] = Math.cos(th) * r;
      positions[idx * 3 + 1] = ring.y;
      positions[idx * 3 + 2] = Math.sin(th) * r;
      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = (ring.y - 205.0) / 60.0;
    }
  }

  const stride = N_TH + 1;
  for (let ir = 0; ir < nR - 1; ir++) {
    for (let it = 0; it < N_TH; it++) {
      const a = ir * stride + it;
      const b = a + 1;
      const c = a + stride + 1;
      const d = a + stride;
      indices.push(a, d, b, b, d, c);
    }
  }

  const idxArr = new Uint32Array(indices);
  const normals = computeRawNormals(positions, idxArr);

  // Weld seam normals across th = 0 and th = 2*PI so no vertical seam line appears
  for (let ir = 0; ir < nR; ir++) {
    const i0 = ir * stride * 3;
    const i1 = (ir * stride + N_TH) * 3;
    if (ir === nR - 1) {
      // Exact upward normal at top center apex
      for (let it = 0; it <= N_TH; it++) {
        const idx = (ir * stride + it) * 3;
        normals[idx] = 0;
        normals[idx + 1] = 1;
        normals[idx + 2] = 0;
      }
      continue;
    }
    const nx = normals[i0] + normals[i1];
    const ny = normals[i0 + 1] + normals[i1 + 1];
    const nz = normals[i0 + 2] + normals[i1 + 2];
    const len = Math.hypot(nx, ny, nz) || 1;
    normals[i0] = normals[i1] = nx / len;
    normals[i0 + 1] = normals[i1 + 1] = ny / len;
    normals[i0 + 2] = normals[i1 + 2] = nz / len;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(new THREE.BufferAttribute(idxArr, 1));
  return geo;
}

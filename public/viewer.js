// VERSION v35
// viewer.js: lights the product, folds or unrolls it, and draws it. The shapes are in panels.js (box) and can.js.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { PANELS, CAP, RISE, Q, K, P, BOARD, panelGeometry, paperGrain, makeCap, lineGeometry, makeLabels } from './panels.js';
import { KINDS, kind, card } from './kinds.js';
import { studioRoom } from './studiolight.js';
import { applyMaterial, feelShader, metalParts, TIN } from './materials.js';
import { paintBackground } from './backgrounds.js';
import { tableShadow, tableMirror } from './shadow.js';

// ---------- 1. Poses: how far each fold is closed (0 flat, 1 closed) ----------
const pose = f => Object.fromEntries(PANELS.map(p => [p.id, f(p)]));
const LID = { frontSlope: 0, top: .16, backSlope: .1, back: .4, backFlap: .35 };
const POSES = {
  flat: pose(() => 0),
  closed: pose(() => 1),
  open: pose(p => p.id in LID ? LID[p.id] : /Gusset|Tab/.test(p.id) ? .3 : 1),
};
const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);

// ---------- 2. What each choice at the top right shows ----------
// white: plain white product, lines: red keyline, labels: panel names, ground: shadow on the table
const MODES = {
  design: { white: 0, lines: 0, labels: 0, ground: 1 },
  keyline: { white: 1, lines: 1, labels: 0, ground: 1 },
  flat: { white: 0, lines: 1, labels: 1, ground: 0 },
};

// ---------- 3. The viewer ----------
export const DEFAULT_LOOK = {
  background: { colour: '#e6e6e6' }, base: '#ffffff', board: 'normal', cap: true, capColour: '#f4f4f2',
  light: 100, lightAngle: -30, shadow: 100, shadowKind: 'none', material: 'standard', person: true, pose: 'closed', fold: 100, opens: false,
};

const halfOf = (s, i) => { const W = s.naturalWidth || s.width, H = s.naturalHeight || s.height, c = Object.assign(document.createElement('canvas'), { width: Math.round(W / 2), height: H }); c.getContext('2d').drawImage(s, i * W / 2, 0, W / 2, H, 0, 0, c.width, H); return c; };          // one half of a long design
export function createViewer(host, { look = {}, maxTexture = innerWidth < 800 ? 4096 : 8192, onMove, onDrag, onLost, client = false } = {}) {
  const S = { ...DEFAULT_LOOK, ...look };
  const back = document.createElement('canvas'), renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  back.className = 'bg'; host.append(back, renderer.domElement);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.setClearColor(0, 0); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(20, 1, .1, 90);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = studioRoom(pm); scene.userData.strips = studioRoom(pm, true); scene.userData.fill = .73;
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = .08; controls.minDistance = 1.6; controls.maxDistance = client ? 22 : 36; controls.enablePan = false; controls.maxPolarAngle = Q - .015;

  // lights: five close together make one light with a soft edge
  const lamps = [[0, 0], [1, .5], [-1, .6], [.6, -1], [-.6, -.9]].map(o => {
    const l = new THREE.DirectionalLight(0xffffff, 1); l.userData.o = o; l.castShadow = true;
    l.shadow.mapSize.set(1024, 1024); l.shadow.radius = 4; l.shadow.bias = -.0012; l.shadow.normalBias = .06;
    Object.assign(l.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: .5, far: 24 });
    scene.add(l, l.target); return l;
  });
  const ground = tableShadow(renderer), mirror = tableMirror(renderer); ground.plane.userData.floor = mirror.plane.userData.floor = true; scene.add(ground.plane, mirror.plane); let edge = new Float32Array(3);

  // panels
  const grain = paperGrain(), root = new THREE.Group(), parts = {}; scene.add(root);
  const noNames = new THREE.DataTexture(new Uint8Array(4), 1, 1); noNames.needsUpdate = true;
  const uWhite = { value: 0 }, uFlat = { value: 0 },               // uFlat 1: laid flat, exactly the colours of the design, no light on it
     artShader = m => s => {             // sharper small print, and a fade to plain white
    s.uniforms.uWhite = uWhite; s.uniforms.uFlat = uFlat; s.uniforms.uNames = m.userData.names ??= { value: noNames }; feelShader(s, m);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uWhite, uFlat;\nuniform sampler2D uNames;').replace('#include <tonemapping_fragment>', '#include <tonemapping_fragment>\n gl_FragColor.rgb = mix(gl_FragColor.rgb, diffuseColor.rgb, uFlat);').replace('#include <map_fragment>', '#ifdef USE_MAP\n diffuseColor *= texture2D(map, vMapUv, -0.75);\n#endif\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.), uWhite);\n#ifdef USE_MAP\n vec4 panelName = texture2D(uNames, vMapUv); diffuseColor.rgb = mix(diffuseColor.rgb, panelName.rgb, panelName.a * uWhite);\n#endif');
  };
  const redMat = new THREE.MeshBasicMaterial({ color: '#e9272a', side: THREE.DoubleSide, transparent: true, depthWrite: false, toneMapped: false });
  const insideMat = new THREE.MeshStandardMaterial({ roughness: .95, bumpMap: grain, bumpScale: .6 });
  const edgeMat = new THREE.MeshStandardMaterial({ roughness: .95 });
  for (const p of PANELS) {
    const outer = new THREE.MeshPhysicalMaterial({ color: '#ffffff', }); outer.onBeforeCompile = artShader(outer);
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), [outer, insideMat, edgeMat]);
    mesh.castShadow = mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; root.add(mesh);
    const red = new THREE.Mesh(lineGeometry(p.id), redMat); red.matrixAutoUpdate = false; red.renderOrder = 3; root.add(red);
    const part = parts[p.id] = { p, mesh, red, outer, m: new THREE.Matrix4(), f: 0 };
    if (p.on) {                                                  // turn the panel away from the viewer
      const a = P(p.on[0]), axis = P(p.on[1]).sub(a).normalize();
      const mid = p.pts.reduce((v, q) => v.add(P(q)), new THREE.Vector3()).divideScalar(p.pts.length).sub(a);
      if (axis.clone().cross(mid).z > 0) axis.negate();
      Object.assign(part, { a, axis });
    }
  }
  const capMat = new THREE.MeshPhysicalMaterial({ roughness: .38, clearcoat: .25, clearcoatRoughness: .4 });
  const cap = makeCap(capMat); cap.matrixAutoUpdate = false; root.add(cap);

  let labels = makeLabels(0); root.add(labels);
  const MAKE = Object.fromEntries(Object.entries(KINDS).map(([k, f]) => [k, f.make])), solids = {};    // made the first time they are needed
  const solid = () => solids[shape] ??= (o => { scene.add(o.root); if (TIN.includes(shape)) metalParts(o.root, scene); return o; })(MAKE[shape]({ artShader, redMat, grain, scene }));
  let shape = 'box', roll = 0; const isRound = () => shape !== 'box';   // roll: 0 the label is on the product, 1 it lies flat

  let th = 0, dirty = true, tween = null, camTween = null, bgImage = null, mode = 'design', mixTween = null, tableAngle = NaN;
  const mix = { ...MODES.design };
  const T = new THREE.Matrix4(), M = new THREE.Matrix4(), bounds = new THREE.Box3();

  function setBoard() {
    if (BOARD[S.board] === th) return;
    th = BOARD[S.board];
    for (const k in parts) { const q = parts[k]; q.mesh.geometry.dispose(); q.mesh.geometry = panelGeometry(q.p, th); }
  }
  function fold() {
    if (!isRound()) return foldBox();
    solid().shape(roll); solid().mix(mix, S); bounds.copy(solid().bounds); solid().root.position.y = -bounds.min.y; bounds.translate(solid().root.position); solid().root.updateMatrixWorld(true);
    const o = solid().outline(); for (let i = 1; i < o.length; i += 3) o[i] += solid().root.position.y;
    edge = new Float32Array(o); ground.shape(edge, bounds); renderer.shadowMap.needsUpdate = dirty = true;
  }
  function foldBox() {                                           // place every panel for the current folds
    bounds.makeEmpty(); const v = new THREE.Vector3();
    for (const p of PANELS) {
      const q = parts[p.id];
      q.m.identity();
      if (p.up) {
        q.m.copy(parts[p.up].m).multiply(T.makeTranslation(q.a)).multiply(M.makeRotationAxis(q.axis, p.a * q.f));
        if (p.squash) q.m.multiply(M.makeScale(1, 1 + (RISE - 1) * parts.frontSlope.f, 1));
        q.m.multiply(T.makeTranslation(-q.a.x, -q.a.y, -q.a.z));
      }
      q.mesh.matrix.copy(q.m).multiply(T.makeTranslation(0, 0, -p.lv * th * Math.min(1, q.f * 2)));
      q.red.matrix.copy(q.mesh.matrix);
      for (const c of p.pts) bounds.expandByPoint(v.copy(P(c)).applyMatrix4(q.mesh.matrix));
    }
    const show = S.cap ? ease((parts.frontSlope.f + (S.pose === 'open' ? 1 : 0) - .3) / .5) * (1 - mix.white) : 0;
    cap.visible = show > .01;
    cap.matrix.copy(parts.frontSlope.m).multiply(T.makeTranslation(P([CAP.x, CAP.y]))).multiply(M.makeScale(show || .01, show || .01, show || .01));
    root.position.set(0, -bounds.min.y, -(bounds.min.z + bounds.max.z) / 2); 
    bounds.translate(root.position); root.updateMatrixWorld(true);
    // the outline of every panel, standing on the table, for the shadow
    const tri = [], put = (c, m) => { v.copy(c).applyMatrix4(m).add(root.position); tri.push(v.x, v.y, v.z); };
    for (const p of PANELS) for (let i = 1; i < p.pts.length - 1; i++) for (const c of [p.pts[0], p.pts[i], p.pts[i + 1]]) put(P(c), parts[p.id].mesh.matrix);
    if (cap.visible) for (let i = 0; i < 20; i++) { const rr = CAP.r * K * .9, at = (t, z) => new THREE.Vector3(Math.cos(t * Math.PI / 10) * rr, Math.sin(t * Math.PI / 10) * rr, z); for (const c of [at(i, 0), at(i + 1, 0), at(i, .17), at(i + 1, 0), at(i + 1, .17), at(i, .17), at(i, .17), at(i + 1, .17), new THREE.Vector3(0, 0, .17)]) put(c, cap.matrix); }
    edge = new Float32Array(tri); ground.shape(edge, bounds);
    renderer.shadowMap.needsUpdate = dirty = true;
  }
  function applyMix() {                                            // how white and lined the box is right now
    uWhite.value = mix.white; uFlat.value = mix.labels; redMat.opacity = mix.lines; labels.userData.fade(mix.labels); ground.kind = S.shadowKind; ground.tint = S.background.colour || S.background.gradient?.at(-1) || '#8a8a8a'; ground.strength = S.shadow / 100 * mix.ground; mirror.on = S.shadowKind === 'reflection'; mirror.strength = S.shadow / 100 * mix.ground;
    const see = mix.white > .001;
    for (const k in parts) { const q = parts[k]; q.red.visible = mix.lines > .01; q.mesh.receiveShadow = !see; }
        if (isRound()) solid().mix(mix, S);
    dirty = true;
  }
  // how far the product is folded: one number for the can, one per panel for the box
  const getFolds = () => isRound() ? roll : pose(p => parts[p.id].f);
  const setFolds = f => { if (isRound()) roll = f; else PANELS.forEach(p => { parts[p.id].f = f[p.id]; }); fold(); };
  const foldsFor = name => isRound() ? (name === 'flat' ? 1 : 0) : POSES[name];
  const fitDistance = (b, aspect = camera.aspect) => {
    const s = b.getSize(new THREE.Vector3()), t = Math.tan(camera.fov * Math.PI / 360);
    const far = mode !== 'flat' && isRound() && solid().reach?.() || 0, wide = Math.max(Math.hypot(s.x, s.z) * .5, far), tall = s.y * .5 + wide * .22;
    return Math.max(tall / t, (far ? far * 1.3 : wide) / (t * aspect)) * (client && !far ? 1.14 : 1.2) + wide * .4;
  };
  const withLabels = b => { if (isRound() && solid().beside) b.max.x += solid().beside; else if (isRound()) b.max.y += solid().head; else { b.min.x -= 2.35; b.max.x += 2.35; } return b; };
  // on a phone the product is the hero: it fills about 90% of the picture, and stays whole from every side
  const fillPhone = (b, phi) => {
    const s = b.getSize(new THREE.Vector3()), t = Math.tan(camera.fov * Math.PI / 360), wide = Math.hypot(s.x, s.z) * .5; let d = wide / (t * camera.aspect * .76) + wide * .3;
    for (let a = 0; a < Math.PI; a += Math.PI / 12) {
      const u = new THREE.Vector3().setFromSphericalCoords(1, phi, a), up = new THREE.Vector3(0, 1, 0).addScaledVector(u, -u.y).normalize();
      for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { const c = new THREE.Vector3(x * s.x / 2, y * s.y / 2, z * s.z / 2); d = Math.max(d, c.dot(u) + Math.abs(c.dot(up)) / (t * .92)); }
    } const now = innerHeight - 286, was = Math.max(284, now - (document.body.classList.contains('seeing') ? 96 : 48)); return level ? d : d * Math.max(1, now / was);          // a taller area gives more space round the product, not a larger product
  };
  const lowest = () => card(shape).below ? Math.PI - .05 : shape === 'bucket' ? Q : Q - .015;          // how far down you may look
  function moveCamera(dir, instant, folds, delay = 0) { sway = null; controls.minPolarAngle = 0; controls.maxPolarAngle = lowest();          // glide to a direction, framed on the box
    let b = bounds.clone();
    if (folds !== undefined) { const keep = getFolds(), was = S.pose; setFolds(folds); b = bounds.clone(); S.pose = was; setFolds(keep); }
    if (mode === 'flat') withLabels(b); else if (S.shadowKind === 'reflection') b.min.y -= (b.max.y - b.min.y) * .32;                       // room for the reflection
    const target = b.getCenter(new THREE.Vector3()), d = fitDistance(b) * (mode === 'flat' ? isRound() ? .95 : .8 : 1);
    const from = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    const to = dir ? new THREE.Spherical().setFromVector3(dir) : camTween ? camTween.to.clone() : from.clone();      // still on its way: the space may change, the side stays
    to.phi = Math.min(lowest(), Math.max(.02, to.phi)); to.radius = innerWidth <= 900 && mode !== 'flat' && !(isRound() && solid().reach?.()) ? fillPhone(b, to.phi) : d;
    while (to.theta - from.theta > Math.PI) to.theta -= 2 * Math.PI;
    while (to.theta - from.theta < -Math.PI) to.theta += 2 * Math.PI;
    camTween = { from, to, t0: performance.now() + delay, ms: instant || level ? 0 : folds !== undefined ? 1800 : 800, c0: controls.target.clone(), c1: target };
  }
  function aimLights() {                                          // the light turns with the view, like a product on a turntable
    const a = S.lightAngle * Math.PI / 180 + Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z);
    if (isRound() && solid().face) { const v = camera.position.clone().sub(controls.target).normalize(); solid().face(Math.atan2(v.x, v.z), v.y); }
    if (Math.abs(a - aimLights.a) < .004) return; aimLights.a = a;
    for (const l of lamps) {
      const [x, z] = l.userData.o, px = x, pz = 5.6 + z;
      l.position.set(Math.sin(a) * pz + Math.cos(a) * px, 8.5 + z * .4, Math.cos(a) * pz - Math.sin(a) * px); l.target.position.set(0, .8, 0);
    }
    ground.aim(a); scene.environmentRotation.y = a; renderer.shadowMap.needsUpdate = true;
  }
  function applyLook() {
    setBoard();
    insideMat.color.set(S.base); edgeMat.color.set(S.base).multiplyScalar(.92); capMat.color.set(S.capColour);
    const k = S.light / 100, feel = S.material; aimLights.a = NaN;
    for (const m of isRound() ? [solid().outer, ...solid().skins] : Object.values(parts).map(q => q.outer)) applyMaterial(m, feel, shape, scene, k);
    for (const l of lamps) l.intensity = .22 * k;
    scene.environmentIntensity = scene.userData.fill * k;
    renderer.shadowMap.needsUpdate = true; applyMix(); paint(); fold();
  }
  // where the floor meets a wall standing behind the box, as seen by the camera
  function wallLine() {
    if (mode === 'flat') return 1.4;
    camera.updateMatrixWorld(); const d = new THREE.Vector3(controls.target.x - camera.position.x, 0, controls.target.z - camera.position.z); if (d.length() < .01) return -.6;
    const p = d.normalize().multiplyScalar(4.2).setY(0), ahead = p.clone().sub(camera.position).dot(camera.getWorldDirection(new THREE.Vector3()));
    return ahead < .1 ? 1.6 : (1 - p.project(camera).y) / 2;
  }
  let line = NaN;
  function paint() { line = wallLine(); paintBackground(back.getContext('2d'), back.width, back.height, S.background, bgImage, line); dirty = true; }
  const draw = () => {
    aimLights(); if (ground.stale) ground.update();
    if (S.background.ready === 'wall') { const l = wallLine(); if (!(Math.abs(l - line) < .002)) { paint(); dirty = false; } }
    const d = renderer.getDrawingBufferSize(new THREE.Vector2()); picture(d.x, d.y);
  };
  const picture = (w, h) => { const g = ground.plane, on = g.visible; if (camera.position.y < 0) g.visible = false; mirror.render(scene, camera, w, h, isRound() ? [solid().root] : [root], lamps, bounds); renderer.render(scene, camera); g.visible = on; };          // from below there is no table
  const sharp = () => Math.min(2.5, Math.max(devicePixelRatio, innerWidth < 800 ? 1 : 2));   // draw finer than the screen, for clean small text
  function resize() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    const first = !camera.userData.ok, r = Math.min(devicePixelRatio, 2);
    renderer.setPixelRatio(sharp()); renderer.setSize(w, h, false); back.width = w * r; back.height = h * r;
    const same = Math.abs(camera.aspect - w / h) < .001; camera.aspect = w / h; camera.updateProjectionMatrix(); paint();
    camera.userData.ok = true;
    if (!first) { if (!same) moveCamera(null, true); frame(performance.now()); }   // drawn at once, so it never blinks while the space changes
  }
  let sway = null;                                                // the little turn left and right, when the 3D is ready
  function frame(now) {
    if (mixTween) {
      let busy = false;
      for (const k in mixTween) { const m = mixTween[k], t = (now - m.t0) / m.ms; mix[k] = m.from + (m.to - m.from) * ease(t); if (t < 1) busy = true; }
      if (!busy) mixTween = null; applyMix(); if (!tween) fold();
    }
    if (tween && now >= tween.t0) {
      const t = Math.min(1, (now - tween.t0) / tween.ms);
      if (isRound()) roll = tween.from + (tween.to - tween.from) * ease(t);
      else for (const p of PANELS) {
        const [a, b] = p.w, x = tween.closing ? (t - a) / (b - a || 1) : (t - (1 - b)) / (b - a || 1);
        parts[p.id].f = tween.from[p.id] + (tween.to[p.id] - tween.from[p.id]) * ease(x);
      }
      if (t >= 1) { setFolds(tween.to); tween = null; }
      fold();
    }
    if (halfTween) { const t = Math.min(1, (now - halfTween.t0) / 1000); solid().turn?.(halfTween.from + (halfTween.to - halfTween.from) * ease(t)); dirty = true; if (t >= 1) halfTween = null; }
    if (camTween && now >= camTween.t0) {
      const c = camTween, t = c.ms ? Math.min(1, (now - c.t0) / c.ms) : 1, e = ease(t);
      const s = new THREE.Spherical(c.from.radius + (c.to.radius - c.from.radius) * e, c.from.phi + (c.to.phi - c.from.phi) * e, c.from.theta + (c.to.theta - c.from.theta) * e);
      controls.target.lerpVectors(c.c0, c.c1, e); camera.position.setFromSpherical(s).add(controls.target);
      if (t >= 1) { camTween = null; if (c.ms) onMove?.(); } dirty = true;
    }
    if (sway) { const t = Math.min(1, (now - sway.t0) / 3200), u = ease(t), s = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)); s.theta = sway.from + .42 * Math.sin(2 * Math.PI * u); camera.position.setFromSpherical(s).add(controls.target); dirty = true; if (t >= 1) sway = null; }
    if (controls.update()) dirty = true;
    if (dirty) { dirty = false; draw(); }
  }
  let moved = false;
  renderer.domElement.addEventListener('pointerdown', () => { sway = null; }); controls.addEventListener('start', () => { if (level) controls.minPolarAngle = controls.maxPolarAngle = controls.getPolarAngle(); camTween = null; moved = false; });
  controls.addEventListener('change', () => { if (!moved && !camTween && controls.enabled && pressed) { moved = true; onDrag?.(); } });
  let pressed = false; renderer.domElement.addEventListener('pointerdown', () => { pressed = true; }); addEventListener('pointerup', () => { pressed = false; });
  controls.addEventListener('end', () => onMove?.());
  renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); onLost?.(); });
  controls.addEventListener('change', () => { dirty = true; });

  const VIEWS = { angle: [.62, .42, 1], angleL: [-.6, .36, 1], angleR: [.6, .36, 1], front: [0, .07, 1], back: [0, .07, -1], left: [-1, .07, 0], right: [1, .07, 0], top: [0, 1, .02], bottom: [0, -1, .02], inside: [.8, .5, -1], straight: [0, .0151, 1] };
  const STRAIGHT = { front: [0, 0, 1], back: [0, 0, -1], left: [-1, 0, 0], right: [1, 0, 0] };
  const viewOf = name => new THREE.Vector3(...(shape === 'bucket' && STRAIGHT[name] ? STRAIGHT[name] : card(shape).views?.[name] ? card(shape).views[name] : name === 'angle' && card(shape).view ? card(shape).view : name === 'angle' && isRound() ? shape === 'bottle' ? [-.5, .3, 1] : shape === 'booth' ? [.55, .2, 1] : shape === 'book' ? [-.62, .26, 1] : ['drum', 'bucket'].includes(shape) ? [.3, .15, 1] : [.62, .5, 1] : VIEWS[name]));
  const LEFT = { turn: THREE.MOUSE.ROTATE, move: THREE.MOUSE.PAN }; let hand = false;
  let finger = false, level = false; const ray = new THREE.Raycaster();
  const quiet = () => innerWidth <= 900 && matchMedia('(pointer:coarse)').matches && !finger;          // on a phone a finger beside the product swipes and scrolls. On the product it turns, see phone/rail.js
  const hold = () => { controls.touches.TWO = quiet() || innerWidth <= 900 && mode === 'design' ? -1 : THREE.TOUCH.DOLLY_PAN; controls.mouseButtons.LEFT = mode === 'flat' ? LEFT.move : LEFT.turn; controls.touches.ONE = quiet() ? -1 : mode === 'flat' ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE; controls.enableRotate = mode !== 'flat'; controls.enablePan = mode === 'flat'; };
  const setMix = (key, to, wait = 0) => { mixTween ??= {}; mixTween[key] = { from: mix[key], to, t0: performance.now() + wait, ms: 480 }; };
  const size = () => new THREE.Vector2(host.clientWidth, host.clientHeight);

  let halfTween = null;                                            // the flat film on its way round, to read the back
  const api = {
    look: S,
    setLook(change) { Object.assign(S, change); applyLook(); },
    setBackground(bg, image) { S.background = bg; line = NaN; bgImage = image || null; applyMix(); paint(); },
    setPose(name, instant, wait = 0, dir) {
      const from = getFolds(), to = foldsFor(name), sum = o => Object.values(o).reduce((a, b) => a + b, 0);
      S.pose = name;
      if (instant) { setFolds(to); return moveCamera(null, true); }
      tween = isRound() ? { from, to, t0: performance.now() + wait, ms: 2200 } : { from, to, closing: sum(to) >= sum(from), t0: performance.now() + wait, ms: name === 'flat' || sum(from) < 1 ? 3400 : 1900 };
      moveCamera(dir || viewOf(name === 'flat' ? 'straight' : name === 'open' ? 'inside' : 'angle'), false, to, wait);
    },
    // Design, Keyline or Flat. The box folds or opens in between; pose is what to fold back to.
    setMode(next, pose = 'closed', dir) {
      if (next === mode) return; const was = mode, m = MODES[next], opens = next === 'flat', folds = was === 'flat', long = isRound() ? 2100 : 3000;
      if (opens && isRound()) { halfTween = null; solid().turn?.(0); }
      if (opens) this.back = camera.position.clone().sub(controls.target);
      mode = next; hold();
      setMix('white', m.white, opens ? long : 0); setMix('lines', m.lines, folds && next === 'design' ? long : 0); setMix('labels', m.labels, opens ? long + 200 : 0); setMix('ground', m.ground, folds ? 700 : 0);
      if (opens) this.setPose('flat'); else if (folds) this.setPose(pose, false, 450, dir || this.back || undefined); else dirty = true;
      line = NaN; paint();
    },
    mode: () => mode,
    canTurn: () => mode === 'flat' && isRound() && !!solid().turn, turned: () => isRound() && (halfTween ? halfTween.to : solid().half?.() || 0) > .5,
    turnFilm(on) { if (isRound() && solid().turn) halfTween = { from: solid().half(), to: on ? 1 : 0, t0: performance.now() }; },
    setFold(n) { S.fold = n; S.pose = n === 100 ? 'closed' : 'part'; tween = null; if (isRound()) return; for (const p of PANELS) { const [a, b] = p.w; parts[p.id].f = ease((n / 100 - a) / (b - a || 1)); } fold(); },
    moving: () => !!(tween || mixTween || camTween),
    setHand(on) { hand = on; hold(); },
    // how close you may zoom before the design would look soft. px = picture points across one unit of the pack
    setDetail(px) { controls.minDistance = Math.max(1.2, host.clientHeight * Math.max(1, devicePixelRatio) / (2 * Math.tan(camera.fov * Math.PI / 360)) / px / 1.35 + (isRound() ? .4 : .5)); },
    centre() { moveCamera(mode === 'flat' ? viewOf('straight') : null); },
    direction: viewOf,
    nod() { if (mode !== 'design' || matchMedia('(prefers-reduced-motion:reduce)').matches) return; const go = () => { sway = { t0: performance.now(), from: new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)).theta }; }; if (camTween) setTimeout(() => { if (!camTween && !sway && mode === 'design') go(); }, 900); else go(); },
    // is the product under this point of the screen? A little room round it, because a finger is wide
    hit(x, y) {
      const r = renderer.domElement.getBoundingClientRect(), body = isRound() ? solid().root : root;
      return [[0, 0], [-14, 0], [14, 0], [0, -14], [0, 14]].some(([a, b]) => { ray.setFromCamera(new THREE.Vector2((x + a - r.left) / r.width * 2 - 1, 1 - (y + b - r.top) / r.height * 2), camera); return ray.intersectObject(body, true).length > 0; });
    },
    finger(on) { finger = on; hold(); },
    level(on) { level = on; },                                      // the store page: only left and right
    setShape(next, size) {
      const key = next === 'booth' ? JSON.stringify(size || {}) : ''; if (key && key !== this.boothKey) { if (solids.booth) { scene.remove(solids.booth.root); solids.booth.root.traverse(o => o.geometry?.dispose()); delete solids.booth; } kind('booth').setBooth(size); this.boothKey = key; }
      const was = shape; shape = next; if (isRound()) try { solid(); } catch (e) { shape = was; throw e; }                       // a kind that cannot be built leaves the one before it standing
      root.visible = !isRound(); for (const k in solids) solids[k].root.visible = false; if (isRound()) solid().root.visible = true; tween = camTween = mixTween = halfTween = null; roll = 0; },
    setWidth(mm) { root.remove(labels); labels.userData.free(); labels = makeLabels(mm); root.add(labels); applyMix(); fold(); },
    camera: () => ({ f: 20, p: camera.position.toArray().map(n => +n.toFixed(3)), t: controls.target.toArray().map(n => +n.toFixed(3)) }),
    // show a saved product at once: its look, its fold and the angle it was left at
    restore(look, image, cam, was = 'design', view = 'angle') {
      Object.assign(S, DEFAULT_LOOK, look); bgImage = image || null; tween = camTween = mixTween = halfTween = null; if (isRound()) solid().turn?.(0); mode = was; Object.assign(mix, MODES[mode]); hold(); line = NaN;
      const to = foldsFor(mode === 'flat' ? 'flat' : S.pose); if (isRound()) roll = to; else for (const p of PANELS) { const [a, b] = p.w; parts[p.id].f = to ? to[p.id] : ease((S.fold / 100 - a) / (b - a || 1)); }
      applyLook();
      if (cam?.f === 20) { camera.position.fromArray(cam.p); controls.target.fromArray(cam.t); controls.update(); dirty = true; }
      else moveCamera(viewOf(mode === 'flat' ? 'straight' : view), true);
    },
    setView(name, instant) { moveCamera(viewOf(name), instant); },
    async setArt(id, source) {                                    // source: canvas, image or bitmap
      if (isRound() && solid().two) { for (const [i, m] of solid().two.entries()) await this.dress(m, halfOf(source, i)); return; }
      return this.dress(!isRound() ? parts[id].outer : solid().mats?.[id] || solid().outer, source);
    },
    async dress(m, source) {
      let s = source; const big = Math.max(s.width, s.height), max = Math.min(maxTexture, renderer.capabilities.maxTextureSize);
      if (big > max) { const c = document.createElement('canvas'); c.width = s.width * max / big; c.height = s.height * max / big; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, c.width, c.height); s = c; }
      const t = new THREE.Texture(s); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.needsUpdate = true;
      m.map?.dispose(); m.map = t; m.needsUpdate = true; dirty = true;
    },
    setMarks(boxes) { if (isRound() && solid().marks) { solid().marks(boxes); fold(); } },
    // the names of the panels, printed on the product in Keyline only
    setNames(id, canvas) { if (isRound() && solid().two) return solid().two.forEach((m, i) => this.name(m, canvas && halfOf(canvas, i))); this.name(!isRound() ? parts[id].outer : solid().mats?.[id] || solid().outer, canvas); },
    name(m, canvas) { const slot = m.userData.names ??= { value: noNames }; if (slot.value !== noNames) slot.value.dispose(); const t = canvas && new THREE.CanvasTexture(canvas); if (t) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); } slot.value = t || noNames; dirty = true; },
    // Draws the view on screen, or a named view of the closed pack, at any size, in tiles.
    // Named views are framed by the real outline: always the whole pack, centred, the same height for every product and side.
    draw(W, H, { view, transparent, background, mode: as = 'design', kind, focus, person, white, fit } = {}) {
      const fine = Math.max(W, H) <= 1800 ? 2 : 1, w = W * fine, h = H * fine;
      const out = document.createElement('canvas'); out.width = w; out.height = h;
      const x = out.getContext('2d'); if (!x) throw new Error('size');
      const old = size(), asp = camera.aspect, fov = camera.fov, near = camera.near, ratio = w / h, pos = camera.position.clone(), aim = controls.target.clone(), turn = camera.quaternion.clone();
      const folds = getFolds(), wasPose = S.pose, wasMode = mode, wasMix = { ...mix }, tile = Math.min(2048, Math.max(w, h)), wasKind = S.shadowKind, wasPerson = S.person; if (person !== undefined) S.person = person;
      let full = [w, h], off = [0, 0]; if (fit && !view && mode !== 'flat') view = 'here';                       // the side you see now, but the whole product fits inside
      if (kind) S.shadowKind = kind;
      if (view) {
        if (view !== 'here') { mode = as; Object.assign(mix, MODES[as]); S.pose = 'closed'; setFolds(foldsFor('closed')); }
        const c = bounds.getCenter(new THREE.Vector3()), v = new THREE.Vector3(), flatOn = !/^(angle|here)/.test(view); camera.fov = flatOn ? 10 : 20; camera.near = 1;
        controls.target.copy(c); camera.position.copy((view === 'here' ? pos.clone().sub(aim) : viewOf(view)).setLength(bounds.getSize(v).length() / 2 / Math.sin(camera.fov * Math.PI / 360) * 1.15)).add(c); camera.lookAt(c);
        camera.aspect = ratio; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
        let a = 9, b = -9, d = 9, e = -9, all = edge; if (isRound() && solid().extras) { solid().mix(mix, S); const q = camera.position.clone().sub(c).normalize(); solid().face(Math.atan2(q.x, q.z), q.y); all = [...edge, ...solid().extras()]; }
        for (let i = 0; i < all.length; i += 3) { v.set(all[i], all[i + 1], all[i + 2]).project(camera); a = Math.min(a, v.x); b = Math.max(b, v.x); d = Math.min(d, v.y); e = Math.max(e, v.y); }
        const lift = S.shadowKind === 'reflection' ? .09 : S.shadowKind === 'none' || !S.shadowKind ? 0 : .03, fill = lift ? .85 - lift * 1.4 : .87;
        let z = Math.min(fill * 2 / (b - a), fill * 2 / (e - d)), mx = (a + b) / 2, my = (d + e) / 2 - lift / z * 1.2;
        if (focus) { z *= focus.zoom; mx = a + (b - a) * focus.x; my = e - (e - d) * focus.y; }
        full = [w * z, h * z]; off = [(mx * .5 + .5) * w * z - w / 2, (.5 - my * .5) * h * z - h / 2];
      } else if (asp < ratio) camera.fov = 2 * Math.atan(Math.tan(fov * Math.PI / 360) * asp / ratio) * 180 / Math.PI;
      if (!view && mode === 'flat') {                             // keep the panel names inside the picture when they are on screen
        const d = pos.distanceTo(aim), need = Math.min(isRound() ? solid().wide : 4.35, d * Math.tan(fov * Math.PI / 360) * asp), has = d * Math.tan(camera.fov * Math.PI / 360) * ratio;
        if (has < need) camera.fov = 2 * Math.atan(need / d / ratio) * 180 / Math.PI;
      }
      const wasBg = S.background; if (background) S.background = background; applyMix();
      renderer.setPixelRatio(1); renderer.setSize(tile, tile, false); camera.aspect = ratio; camera.updateProjectionMatrix(); aimLights(); if (ground.stale) ground.update();
      if (!transparent) paintBackground(x, w, h, S.background, background ? null : bgImage, (wallLine() * full[1] - off[1]) / h);
      for (let ty = 0; ty < h; ty += tile) for (let tx = 0; tx < w; tx += tile) {
        camera.setViewOffset(full[0], full[1], off[0] + tx, off[1] + ty, tile, tile); picture(tile, tile); x.drawImage(renderer.domElement, tx, ty);
      }
      S.background = wasBg; S.shadowKind = wasKind; S.person = wasPerson; camera.near = near; camera.clearViewOffset(); camera.fov = fov; camera.aspect = asp; camera.position.copy(pos); camera.quaternion.copy(turn); controls.target.copy(aim); camera.updateProjectionMatrix();
      if (view && view !== 'here') { mode = wasMode; Object.assign(mix, wasMix); S.pose = wasPose; setFolds(folds); }
      applyMix(); renderer.setPixelRatio(sharp()); renderer.setSize(old.x, old.y, false); draw();
      if (white) { const c = document.createElement('canvas'); c.width = w; c.height = h; const y = c.getContext('2d'); y.filter = 'brightness(1.035)'; y.drawImage(out, 0, 0); if (fine === 1) return c; x.drawImage(c, 0, 0); }   // white parts come closer to white, but the pack keeps its edge
      if (fine === 1) return out;
      const small = document.createElement('canvas'); small.width = W; small.height = H; const y = small.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(out, 0, 0, W, H); return small;
    },
  };
  applyLook(); camera.position.set(...VIEWS.angle).multiplyScalar(6); resize();
  api.setPose(S.pose, true); applyLook(); moveCamera(new THREE.Vector3(...VIEWS.angle), true);
  new ResizeObserver(resize).observe(host);
  renderer.setAnimationLoop(frame);
  return api;
}


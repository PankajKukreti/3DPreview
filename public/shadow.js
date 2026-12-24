// shadow.js: the shadow and the reflection on the table.
// The real shape of the pack is flattened onto the floor about 500 times, once from each point of a large light, and the results are added up.
// So the shadow always follows the shape, the light and the angle.
import * as THREE from 'three';

export const SHADOWS = [['none', 'None'], ['soft', 'Soft'], ['natural', 'Natural'], ['reflection', 'Reflection']];
const KIND = {                                                     // side: falls away from the light, room: soft all round, touch: thin dark line at the base
  none: [0, 0, 0], soft: [0, .27, .2], natural: [.34, .13, .2], reflection: [0, .1, .16],
};
const golden = Math.PI * (3 - Math.sqrt(5)), SIZE = 1024;
function samples() {                                              // sideways slant (x, z), share, spread, group (0 side, 1 room, 2 touch)
  const s = [];
  for (let i = 0; i < 180; i++) { const r = Math.sqrt((i + .5) / 180) * .42, a = i * golden; s.push([Math.cos(a) * r, -.62 + Math.sin(a) * r, 1 / 180, 0, 0]); }
  for (let i = 0; i < 300; i++) { const u = (i + .5) / 300 * .62, t = Math.sqrt(u / (1 - u)), a = i * golden + 1; s.push([Math.cos(a) * t * .48, Math.sin(a) * t * .48, 1 / 300, 0, 1]); }
  for (let i = 0; i < 32; i++) { const r = Math.sqrt((i + .5) / 32) * .05, a = i * golden; s.push([Math.cos(a) * r, Math.sin(a) * r, 1 / 32, 1, 2]); }
  return s;
}

export function tableShadow(renderer) {
  const list = samples(), n = list.length, target = new THREE.WebGLRenderTarget(SIZE, SIZE, { type: THREE.HalfFloatType });
  const geo = new THREE.InstancedBufferGeometry(); geo.instanceCount = n;
  const slant = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); geo.setAttribute('slant', slant);
  geo.setAttribute('layer', new THREE.InstancedBufferAttribute(Float32Array.from(list, (_, i) => 1 - 2 * (i + 1) / (n + 1)), 1));
  const area = { value: new THREE.Vector4(0, 0, 5, 0) };
  const mat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { area },
    vertexShader: 'attribute vec4 slant; attribute float layer; uniform vec4 area; varying float v; void main(){ v = slant.z; vec2 p = position.xz + slant.xy * mix(max(position.y, 0.), 1., slant.w); gl_Position = vec4((p - area.xy) / area.z, layer, 1.); }',
    fragmentShader: 'varying float v; void main(){ gl_FragColor = vec4(v); }',
  });
  const mesh = new THREE.Mesh(geo, mat), scene = new THREE.Scene(), cam = new THREE.Camera(); mesh.frustumCulled = false; scene.add(mesh);
  const strength = { value: 1 }, tint = { value: new THREE.Color(.04, .04, .045) };
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { map: { value: target.texture }, strength, tint },
    vertexShader: 'varying vec2 u; void main(){ u = position.xz * .5 + .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D map; uniform float strength; uniform vec3 tint; varying vec2 u;
      void main(){ float s = texture2D(map, u).r * 2., w = 2.;
        for (int i = 0; i < 28; i++) { float a = float(i) * 2.39996, r = sqrt((float(i) + .5) / 28.) * 8. / ${SIZE}.; s += texture2D(map, u + vec2(cos(a), sin(a)) * r).r; w += 1.; }
        vec2 e = smoothstep(vec2(0.), vec2(.2), u) * smoothstep(vec2(0.), vec2(.2), 1. - u);
        gl_FragColor = vec4(tint, clamp(s / w * strength * e.x * e.y, 0., .9)); }`,
  }));
  plane.renderOrder = -1; plane.position.y = .001;

  let angle = NaN, kind = 'none';
  return {
    plane, stale: true,
    set strength(v) { strength.value = v; plane.visible = v > .01 && kind !== 'none'; },
    set kind(k) { if (k !== kind) { kind = KIND[k] ? k : 'none'; this.stale = true; } plane.visible = strength.value > .01 && kind !== 'none'; },
    set tint(c) { tint.value.set(c || '#888888').multiplyScalar(.12); },   // a shadow keeps a little of the colour it falls on
    aim(a) { angle = a; this.stale = true; },
    shape(positions, box) {                                       // triangles of the real pack, standing on the table
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const h = box.max.y - box.min.y, half = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / 2 + Math.min(4.4, h * 1.5);
      area.value.set((box.min.x + box.max.x) / 2, (box.min.z + box.max.z) / 2, half, 0);
      plane.position.set(area.value.x, .001, area.value.y); plane.scale.set(half, 1, half); this.stale = true;
    },
    update() {
      if (kind === 'none') return; this.stale = false; const s = Math.sin(angle), c = Math.cos(angle), k = KIND[kind];
      list.forEach(([x, z, w, near, g], i) => slant.setXYZW(i, g ? x : x * c + z * s, g ? z : z * c - x * s, w * k[g], near)); slant.needsUpdate = true;
      const was = renderer.getRenderTarget(), clear = renderer.getClearAlpha(), auto = renderer.shadowMap.needsUpdate;
      renderer.shadowMap.needsUpdate = false; renderer.setClearAlpha(0); renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, cam);
      renderer.setRenderTarget(was); renderer.setClearAlpha(clear); renderer.shadowMap.needsUpdate = auto;
    },
  };
}

// a faint mirror image below the pack: the scene is drawn upside down first, then faded with height
export function tableMirror(renderer) {
  let target = null; const map = { value: null }, size = { value: new THREE.Vector2() }, foot = { value: new THREE.Vector4() }, tall = { value: 1 }, strength = { value: 1 };
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { map, size, foot, tall, strength },
    vertexShader: 'varying vec3 p; void main(){ p = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D map; uniform vec2 size; uniform vec4 foot; uniform float tall, strength; varying vec3 p;
      void main(){ vec4 c = texture2D(map, gl_FragCoord.xy / size); vec3 v = p - cameraPosition; vec2 q = max(abs(p.xz - foot.xy) - foot.zw, 0.);
        float up = length(q) * abs(v.y) / max(length(v.xz), .001) / tall;
        gl_FragColor = vec4(c.rgb / max(c.a, .001), c.a * strength * .34 * pow(1. - smoothstep(0., .42, up), 1.6));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })); plane.renderOrder = -2; plane.position.y = .0005; plane.visible = false;
  return {
    plane, on: false,
    set strength(v) { strength.value = v; },
    render(scene, camera, w, h, items, lamps, box) {
      plane.visible = false; if (!this.on || strength.value < .01) return;
      if (!target || target.width !== w || target.height !== h) { target?.dispose(); target = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 }); map.value = target.texture; size.value.set(w, h); }
      foot.value.set((box.min.x + box.max.x) / 2, (box.min.z + box.max.z) / 2, (box.max.x - box.min.x) / 2, (box.max.z - box.min.z) / 2); tall.value = box.max.y - box.min.y;
      const flip = new THREE.Matrix4().makeScale(1, -1, 1), group = new THREE.Group(), kept = lamps.map(l => l.shadow.matrix.clone()), auto = renderer.shadowMap.needsUpdate;
      if (auto) { renderer.setRenderTarget(target); renderer.render(scene, camera); lamps.forEach((l, i) => kept[i].copy(l.shadow.matrix)); }
      renderer.shadowMap.needsUpdate = false; const parents = items.map(o => o.parent); group.scale.y = -1; scene.add(group); items.forEach(o => group.add(o));
      lamps.forEach((l, i) => { l.position.y *= -1; l.target.position.y *= -1; l.shadow.matrix.copy(kept[i]).multiply(flip); });
      const hidden = scene.children.filter(o => o.userData.floor && o.visible); hidden.forEach(o => { o.visible = false; });
      renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, camera); renderer.setRenderTarget(null);
      hidden.forEach(o => { o.visible = true; }); items.forEach((o, i) => parents[i].add(o)); scene.remove(group);
      lamps.forEach((l, i) => { l.position.y *= -1; l.target.position.y *= -1; l.shadow.matrix.copy(kept[i]); }); plane.visible = true;
    },
  };
}

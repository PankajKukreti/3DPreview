// VERSION v33e
// materials.js: what the pack is made of. Standard is the clean look every product starts with.
export const MATERIALS = [['standard', 'Standard'], ['card', 'Matt card'], ['gloss', 'Glossy card'], ['plastic', 'Plastic'], ['metal', 'Metal']];
const STANDARD = { box: { roughness: .62, clearcoat: 0, env: 1 }, can: { roughness: .42, clearcoat: .22, coat: .3, env: 1 }, drum: { roughness: .62, clearcoat: 0, env: 1 }, booth: { roughness: .46, clearcoat: .15, coat: .3, env: 1 }, bottle: { roughness: .36, clearcoat: .3, coat: .28, env: 1 } };
const FEEL = {                                                     // paper: fibres you can see, the same on every side
  card: { roughness: 1, clearcoat: 0, env: .95, paper: 1 },
  gloss: { roughness: .5, clearcoat: 1, coat: .04, env: 1.15 },
  plastic: { roughness: .28, clearcoat: .5, coat: .2, env: 1.05 },
  metal: { roughness: .22, metalness: .62, clearcoat: .7, coat: .08, env: 1.25 },
};
export function applyMaterial(m, name, shape, scene, light = 1) {
  const f = FEEL[name] || STANDARD[shape] || STANDARD.box; m.roughness = f.roughness; m.metalness = f.metalness || 0; m.clearcoat = f.clearcoat; m.clearcoatRoughness = f.coat ?? .25;
  if (!m.envMap) { m.envMap = scene.environment; m.envMapRotation = scene.environmentRotation; m.needsUpdate = true; } m.envMapIntensity = scene.userData.fill * f.env * light;
  m.userData.paper ??= { value: 0 }; m.userData.paper.value = f.paper || 0;
}
export function feelShader(s, m) {                                 // paper fibres, added after the light so bright sides show them too
  s.uniforms.uPaper = m.userData.paper ??= { value: 0 };
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSpot;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSpot = position;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
    uniform float uPaper; varying vec3 vSpot;
    float dots(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
    float fibre(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(dots(i), dots(i + vec3(1,0,0)), f.x), mix(dots(i + vec3(0,1,0)), dots(i + vec3(1,1,0)), f.x), f.y), mix(mix(dots(i + vec3(0,0,1)), dots(i + vec3(1,0,1)), f.x), mix(dots(i + vec3(0,1,1)), dots(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
    .replace('#include <opaque_fragment>', `if (uPaper > 0.) { float n = fibre(vSpot * vec3(60., 260., 150.)) * .4 + fibre(vSpot * vec3(240., 80., 120.) + 9.) * .35 + fibre(vSpot * 230.) * .25; outgoingLight = min(outgoingLight, vec3(.8)) * (1. - uPaper * .13 * smoothstep(.3, .75, n)); }
    #include <opaque_fragment>`);
}

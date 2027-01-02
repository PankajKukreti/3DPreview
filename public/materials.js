// VERSION v35
// materials.js: what the pack is made of. Standard is the clean look every product starts with.
import { card } from './kinds.js';
export const MATERIALS = [['standard', 'Standard'], ['card', 'Matt card'], ['gloss', 'Glossy card'], ['plastic', 'Plastic'], ['metal', 'Metal']];
const STANDARD = { box: { roughness: .62, clearcoat: 0, env: 1 }, can: { tin: 1, roughness: .42, clearcoat: .22, coat: .3, env: 1 }, drum: { tin: 1, roughness: .62, clearcoat: 0, env: 1 }, bucket: { tin: 1, roughness: .42, metalness: .15, clearcoat: .3, coat: .32, env: 1.02 }, booth: { roughness: .46, clearcoat: .15, coat: .3, env: 1 }, bottle: { roughness: .36, clearcoat: .3, coat: .28, env: 1 } };
const FEEL = {                                                     // paper: fibres you can see, the same on every side
  card: { roughness: 1, clearcoat: 0, env: .95, paper: 1 },
  gloss: { roughness: .5, clearcoat: 1, coat: .04, env: 1.15 },
  plastic: { roughness: .28, clearcoat: .5, coat: .2, env: 1.05 },
  metal: { tin: 1, roughness: .22, metalness: .62, clearcoat: .7, coat: .08, env: 1.25 },
};
// THE LIGHT RULE, for every product, old and new. Nothing about shine or edges stands in a product's own file.
// 1. how smooth is the surface? The material says it: rough = no shine, smooth = more, metal = most.   2. is it curved? The surface is measured while it is drawn: curved = soft dark edges and two lamps, flat = none
// 28 December 2026: switched on for everything made of metal (tin: 1). Plastic, card and board keep their light until they have a bright studio of their own
const RULE = `{ vec3 n = normalize(vNormal), look = normalize(vViewPosition); if (dot(n, look) < 0.) n = -n;
  float curved = uMetal * smoothstep(.06, .22, length(fwidth(n)) / max(length(fwidth(vViewPosition)), 1e-5)), facing = clamp(dot(n, look), 0., 1.);
  float x = n.x + n.y * .4, wide = smoothstep(-.9, -.72, x) * (1. - smoothstep(-.62, -.34, x)), thin = smoothstep(.64, .74, x) * (1. - smoothstep(.78, .89, x)), ends = 1.;
  #ifdef USE_MAP
  ends = smoothstep(.05, .17, vMapUv.y) * (1. - smoothstep(.8, .94, vMapUv.y));
  #endif
  gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.), (wide * .13 + thin * .09) * ends * uShine * curved);
  gl_FragColor.rgb *= mix(1., (.96 + .06 * pow(facing, 4.)) * (1. - .42 * pow(1. - facing, 2.6)), curved); }`;
// the base stands in its own shadow, so there the print itself is shown. Two soft lines of light stand where the film turns away: beside the seals and on the folds
// film of a pouch or sachet: soft light from the left above, so folds and belly are seen on a white design too. Shiny film has reflections of its own, so it gets less
const FILM = `if (uFilm > 0.) { float lit = dot(normal, normalize(vec3(-.5, .5, .7))); gl_FragColor.rgb *= mix(1., .87 + .17 * smoothstep(-.1, .95, lit), uFilm);
  float under = smoothstep(.5, .85, -dot(normalize(vNormal) * sign(dot(vNormal, vViewPosition)), (viewMatrix * vec4(0., 1., 0., 0.)).xyz)) * uFilm; gl_FragColor.rgb = mix(gl_FragColor.rgb, diffuseColor.rgb * (.7 + .3 * clamp(dot(normal, normalize(vec3(-.3, .35, .9))), 0., 1.)), under * .9);
  vec3 body = normalize(vNormal); if (dot(body, normal) < 0.) body = -body; float x = mix(body.x, normal.x, .6), left = exp(-pow((x + .5) / .085, 2.)), right = exp(-pow((x - .56) / .06, 2.));
  float pale = smoothstep(.04, .6, dot(diffuseColor.rgb, vec3(.3, .59, .11)));          // on a dark design the shine is the same colour, only lighter. White light only on a light design
  gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * 1.5 + .22 * mix(diffuseColor.rgb * 1.5, vec3(1.), pale), (left * .42 + right * .3) * uFilm); }`;
const END = '#include <tonemapping_fragment>', smooth = f => f.paper ? 0 : Math.min(2, Math.max(0, (.62 - f.roughness) * 2.8 + f.clearcoat + (f.metalness || 0)));
export const TIN = Object.keys(STANDARD).filter(k => STANDARD[k].tin);
// bare metal parts of any product: lid, rim, handle, base, pole. Found by themselves
export function metalParts(root, scene) {
  const seen = new Set(); root.traverse(o => { for (const m of [o.material].flat()) if (m?.metalness > .6 && !seen.has(m)) { seen.add(m); m.envMap = scene.userData.strips; m.envMapRotation = scene.environmentRotation; if (!Object.hasOwn(m, 'onBeforeCompile')) m.onBeforeCompile = metalEdge; m.needsUpdate = true; } });
}
const metalEdge = s => { s.fragmentShader = s.fragmentShader.replace(END, '{ float facing = abs(dot(normalize(vNormal), normalize(vViewPosition))); gl_FragColor.rgb *= (.96 + .06 * pow(facing, 4.)) * (1. - .5 * pow(1. - facing, 2.)); }\n' + END); };
export function applyMaterial(m, name, shape, scene, light = 1) {
  const own = card(shape).feel, f = FEEL[name] || STANDARD[shape] || own || STANDARD.box; m.roughness = f.roughness; m.metalness = f.metalness || 0; m.clearcoat = f.clearcoat; m.clearcoatRoughness = f.coat ?? .25; if (own?.film) m.specularIntensity = f === own ? .4 : 1;          // less haze, so dark colours stay deep
  const shine = f.tin ? smooth(f) : 0, room = (shine > .7 || f.lamps) && scene.userData.strips || scene.environment;          // lamps: a shiny film stands between the same tall lamps as the metal bucket
  (m.userData.shine ??= { value: 0 }).value = shine; (m.userData.metal ??= { value: 0 }).value = f.tin || 0;
  if (m.envMap !== room) { m.envMap = room; m.envMapRotation = scene.environmentRotation; m.needsUpdate = true; } m.envMapIntensity = scene.userData.fill * f.env * light;
  (m.userData.film ??= { value: 0 }).value = own?.film ? f === own ? 1 : .6 : 0; m.userData.paper ??= { value: 0 }; m.userData.paper.value = f.paper || 0;
}
export function feelShader(s, m) {                                 // paper fibres, added after the light so bright sides show them too
  s.uniforms.uPaper = m.userData.paper ??= { value: 0 }; s.uniforms.uFilm = m.userData.film ??= { value: 0 }; s.uniforms.uShine = m.userData.shine ??= { value: 0 }; s.uniforms.uMetal = m.userData.metal ??= { value: 0 };
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSpot;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSpot = position;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
    uniform float uFilm, uPaper, uShine, uMetal; varying vec3 vSpot;
    float dots(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
    float fibre(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(dots(i), dots(i + vec3(1,0,0)), f.x), mix(dots(i + vec3(0,1,0)), dots(i + vec3(1,1,0)), f.x), f.y), mix(mix(dots(i + vec3(0,0,1)), dots(i + vec3(1,0,1)), f.x), mix(dots(i + vec3(0,1,1)), dots(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
    .replace('#include <opaque_fragment>', `if (uPaper > 0.) { float n = fibre(vSpot * vec3(60., 260., 150.)) * .4 + fibre(vSpot * vec3(240., 80., 120.) + 9.) * .35 + fibre(vSpot * 230.) * .25; outgoingLight = min(outgoingLight, vec3(.8)) * (1. - uPaper * .13 * smoothstep(.3, .75, n)); }
    #include <opaque_fragment>`).replace(END, RULE + '\n' + FILM + '\n' + END);
}

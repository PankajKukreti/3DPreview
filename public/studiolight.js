// studiolight.js: the room of light around the pack (what shines and reflects on it), and the small light control in More settings.
import * as THREE from 'three';

// a smooth white studio: one large soft light at the front left, a softer one at the right, no dark corners
export function studioRoom(pmrem, strips) {
  const g = new THREE.SphereGeometry(10, strips ? 240 : 96, 64), p = g.attributes.position, c = [], v = new THREE.Vector3();
  const lobe = (x, y, z, tight, power) => { const d = new THREE.Vector3(x, y, z).normalize(); return () => power * Math.exp((v.dot(d) - 1) * tight); };
  const lights = [lobe(-.35, .55, 1, 5, 1.5), lobe(1, .35, .35, 9, .9), lobe(0, 1, 0, 3, .5)];
  // tall soft lamps round the pack: they draw the bright lines down a metal bucket. [turn, half width, strength]
  const soft = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, LAMPS = [[-45, 8, 5.2], [134, 8, 5], [-115, 8, 4]],      // measured on a real studio HDR: lamps about 6 times brighter than the average, the room round them nearly dark. The total light is the same as before
    real = [lobe(.4, .45, .95, 2.6, 1.6), lobe(0, 1, 0, 6, 1.2)];
  const tall = () => { const turn = Math.atan2(v.x, v.z) * 180 / Math.PI, up = Math.asin(v.y) * 180 / Math.PI, high = soft(-40, -22, up) * (1 - soft(52, 70, up)); return LAMPS.reduce((t, [a, w, k]) => t + k * high * (1 - soft(w - 3, w + 4, Math.abs((turn - a + 540) % 360 - 180))), 0); };
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const b = strips ? .1 + .05 * v.y + real.reduce((t, l) => t + l(), 0) + tall() : .62 + .16 * v.y + lights.reduce((t, l) => t + l(), 0); c.push(b, b, b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  const s = new THREE.Scene(); s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, toneMapped: false }))); return pmrem.fromScene(s, .02).texture;
}

// the pack seen from above: drag the light round it
export function lightDial(box, onTurn) {
  box.innerHTML = '<svg viewBox="-60 -60 120 120" role="slider" tabindex="0" aria-label="Light position" aria-valuemin="-180" aria-valuemax="180"><circle r="42" fill="none" stroke="#cdd4d0" stroke-width="1.5" stroke-dasharray="3 4"/><path id="beam" fill="#ffd34d55"/><rect x="-14" y="-10" width="28" height="20" rx="3" fill="#fff" stroke="#7f8983" stroke-width="1.5"/><text y="57" text-anchor="middle" font-size="10" fill="#55605a">Front</text><circle id="sun" r="9" fill="#ffc400" stroke="#fff" stroke-width="2.5"/></svg>';
  const svg = box.firstChild, sun = svg.querySelector('#sun'), beam = svg.querySelector('#beam'); let angle = 0;
  const show = a => { angle = a; const r = a * Math.PI / 180, x = Math.sin(r) * 42, y = Math.cos(r) * 42; sun.setAttribute('cx', x); sun.setAttribute('cy', y); beam.setAttribute('d', `M${x} ${y}L${y * .4} ${-x * .4}L${-y * .4} ${x * .4}Z`); svg.setAttribute('aria-valuenow', Math.round(a)); };
  const turn = a => { a = Math.round(((a + 540) % 360) - 180); show(a); onTurn(a); };
  const at = e => { const r = svg.getBoundingClientRect(); turn(Math.atan2(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) * 180 / Math.PI); };
  svg.onpointerdown = e => { svg.setPointerCapture(e.pointerId); at(e); }; svg.onpointermove = e => { if (svg.hasPointerCapture(e.pointerId)) at(e); };
  svg.onkeydown = e => { const d = { ArrowLeft: -5, ArrowRight: 5 }[e.key]; if (d) { e.preventDefault(); turn(angle + d); } }; return show;
}

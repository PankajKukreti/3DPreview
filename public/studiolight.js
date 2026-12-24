// studiolight.js: the room of light around the pack (what shines and reflects on it), and the small light control in More settings.
import * as THREE from 'three';

// a smooth white studio: one large soft light at the front left, a softer one at the right, no dark corners
export function studioRoom(pmrem) {
  const g = new THREE.SphereGeometry(10, 96, 64), p = g.attributes.position, c = [], v = new THREE.Vector3();
  const lobe = (x, y, z, tight, power) => { const d = new THREE.Vector3(x, y, z).normalize(); return () => power * Math.exp((v.dot(d) - 1) * tight); };
  const lights = [lobe(-.35, .55, 1, 5, 1.5), lobe(1, .35, .35, 9, .9), lobe(0, 1, 0, 3, .5)];
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const b = .62 + .16 * v.y + lights.reduce((t, l) => t + l(), 0); c.push(b, b, b); }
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

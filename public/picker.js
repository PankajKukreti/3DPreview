// picker.js: the colour picker (square, rainbow strip, code). Opens for every colour box in the tool.
const $ = id => document.getElementById(id), clamp = (n, hi = 1) => Math.min(hi, Math.max(0, n));
let input, before, h = 0, s = 0, v = 0;                             // hue 0 to 360, saturation and brightness 0 to 1

const toRgb = (h, s, v) => [5, 3, 1].map(n => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))); });
const toHex = rgb => '#' + rgb.map(n => n.toString(16).padStart(2, '0')).join('');
const fromHex = t => { t = t.trim().replace('#', ''); if (/^[\da-f]{3}$/i.test(t)) t = t.replace(/./g, '$&$&'); return /^[\da-f]{6}$/i.test(t) ? [0, 2, 4].map(i => parseInt(t.slice(i, i + 2), 16)) : null; };
function read([r, g, b]) {
  const hi = Math.max(r, g, b), d = hi - Math.min(r, g, b);
  if (d) h = 60 * (hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4);   // greys keep the last hue
  s = hi ? d / hi : 0; v = hi / 255;
}
function show(send = true, from) {
  const rgb = toRgb(h, s, v), code = toHex(rgb);
  $('pkSquare').style.backgroundColor = toHex(toRgb(h, 1, 1)); $('pkDot').style.cssText = `left:${s * 100}%;top:${(1 - v) * 100}%;background:${code}`;
  $('pkMark').style.top = h / 3.6 + '%'; $('pkNew').style.background = code;
  $('pkSquare').setAttribute('aria-valuetext', code); $('pkHue').setAttribute('aria-valuenow', Math.round(h));
  if (from !== 'code') $('pkCode').value = code.toUpperCase();
  if (from !== 'rgb') ['pkR', 'pkG', 'pkB'].forEach((id, i) => { $(id).value = rgb[i]; });
  if (send && input.value !== code) { input.value = code; input.dispatchEvent(new Event('input', { bubbles: true })); }
}
function open(e) {
  input = e; before = e.value; read(fromHex(before)); $('pkOld').style.background = before; show(false);
  const p = $('picker'), r = e.getBoundingClientRect(); p.hidden = false;
  p.style.left = Math.max(8, Math.min(r.left - p.offsetWidth - 14, innerWidth - p.offsetWidth - 8)) + 'px'; p.style.top = Math.max(8, Math.min(r.top - 40, innerHeight - p.offsetHeight - 8)) + 'px';
  $('pkSquare').focus({ preventScroll: true });
}
function close(keep) { if ($('picker').hidden) return; if (!keep) { read(fromHex(before)); show(); } $('picker').hidden = true; input.focus({ preventScroll: true }); }

function drag(id, move) {
  const e = $(id), at = q => { const r = e.getBoundingClientRect(); move(clamp((q.clientX - r.left) / r.width), clamp((q.clientY - r.top) / r.height)); show(); };
  e.onpointerdown = q => { e.setPointerCapture(q.pointerId); at(q); }; e.onpointermove = q => { if (e.hasPointerCapture(q.pointerId)) at(q); };
}
export function startPicker() {
  document.addEventListener('click', e => { if (e.target.matches?.('input[type=color]')) { e.preventDefault(); open(e.target); } });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('#picker')) close(true); });
  drag('pkSquare', (x, y) => { s = x; v = 1 - y; }); drag('pkHue', (x, y) => { h = Math.min(359.9, y * 360); });
  $('pkSquare').onkeydown = e => { const m = { ArrowLeft: [-.01, 0], ArrowRight: [.01, 0], ArrowUp: [0, .01], ArrowDown: [0, -.01] }[e.key]; if (m) { e.preventDefault(); s = clamp(s + m[0]); v = clamp(v + m[1]); show(); } };
  $('pkHue').onkeydown = e => { const m = { ArrowUp: -2, ArrowDown: 2 }[e.key]; if (m) { e.preventDefault(); h = clamp(h + m, 359.9); show(); } };
  $('pkCode').oninput = e => { const c = fromHex(e.target.value); if (c) { read(c); show(true, 'code'); } }; $('pkCode').onchange = () => show(false);
  for (const id of ['pkR', 'pkG', 'pkB']) { $(id).oninput = () => { read(['pkR', 'pkG', 'pkB'].map(i => clamp(Math.round(+$(i).value || 0), 255))); show(true, 'rgb'); }; $(id).onchange = () => show(false); }
  $('picker').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') close(false); if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); close(true); } });
  $('pkOk').onclick = () => close(true); $('pkCancel').onclick = () => close(false);
  if ('EyeDropper' in window) { $('pkScreen').hidden = false; $('pkScreen').onclick = async () => { try { read(fromHex((await new EyeDropper().open()).sRGBHex)); show(); } catch { /* closed without picking */ } }; }
}

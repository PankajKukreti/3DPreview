// VERSION v32c
// pixel.js: the only way to pick your own colour. The pixels of the product, enlarged, one frame in the middle, and OK.
// Tap outside or Back: nothing changes.
import { paintBackground } from '../backgrounds.js';
import { layer, back } from '../phone/back.js';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const N = 13, SIZE = 130, STYLE = `#pixel{position:absolute;inset:0;z-index:8;touch-action:none;cursor:crosshair;animation:pixIn .2s ease-out}@keyframes pixIn{from{opacity:0}}
#pixel canvas{position:absolute;width:${SIZE}px;height:${SIZE}px;border-radius:14px;border:3px solid #fff;box-shadow:0 4px 18px #0004;box-sizing:content-box;pointer-events:none}#pixel u{position:absolute;width:14px;height:14px;margin:-7px;border-radius:4px;border:2px solid #fff;box-shadow:0 0 0 1px #1d2320;box-sizing:border-box;pointer-events:none}#gstage:has(#pixel) #mode{visibility:hidden}
#pixel>div{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);display:flex;align-items:center;gap:12px;background:#fff;border-radius:22px;padding:4px 4px 4px 14px;box-shadow:0 1px 6px #0002;cursor:default}
#pixel s{width:26px;height:26px;border-radius:50%;border:1px solid var(--line);flex:none}#pixel b{width:74px;font-size:14px;font-weight:500;color:var(--ink);transition:opacity .2s}#pixel b.wait{opacity:0;transition:none}
#pixel button{width:auto;min-height:38px;padding:0 22px;border:0;border-radius:18px;background:var(--pick);color:var(--ink);font-size:14px;font-weight:600}`;

// on = { background() what is behind the product now, chosen(colour) }
export function makePixel($, on) {
  let spot = null, live = null;
  // what is on the screen now, as one picture
  function shot() {
    const s = $('gstage'), r = s.getBoundingClientRect(), k = Math.min(3, Math.max(2, devicePixelRatio || 1)), c = el('canvas', { width: Math.round(r.width * k), height: Math.round(r.height * k) }), g = c.getContext('2d', { willReadFrequently: true });
    const bg = on.background(); if (bg.none) { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); } else paintBackground(g, c.width, c.height, bg);
    for (const p of s.querySelectorAll('canvas,img')) {
      if (p.closest('.bg')) continue; const q = p.getBoundingClientRect(); let o = 1; for (let e = p; e && e !== s; e = e.parentElement) o *= +getComputedStyle(e).opacity;
      if (o < .5 || !q.width || q.right <= r.left || q.left >= r.right) continue; try { g.drawImage(p, (q.left - r.left) * k, (q.top - r.top) * k, q.width * k, q.height * k); } catch { }
    }
    return { c, g, k, w: r.width, h: r.height };
  }
  function open(old) {
    if (live) return; const s = $('gstage'); if (s.getBoundingClientRect().top < 40 && innerWidth <= 900) s.scrollIntoView({ block: 'start' });
    const pic = shot(), lens = el('canvas', { width: SIZE * 2, height: SIZE * 2 }), x = lens.getContext('2d'), dot = el('s'), ring = el('u'), code = el('b'), ok = el('button', { textContent: 'OK' }), bar = el('div', {}, dot, code, ok), box = el('div', { id: 'pixel' }, el('style', { textContent: STYLE }), lens, ring, bar); let colour = old, t;
    const say = () => { code.textContent = colour.toUpperCase(); code.classList.remove('wait'); };
    function look(px, py, pick) {
      px = Math.min(pic.w - 1, Math.max(0, px)); py = Math.min(pic.h - 1, Math.max(0, py)); spot = [px / pic.w, py / pic.h]; const cx = Math.round(px * pic.k), cy = Math.round(py * pic.k), m = (N - 1) / 2, z = SIZE * 2 / N;
      x.imageSmoothingEnabled = false; x.fillStyle = '#fff'; x.fillRect(0, 0, SIZE * 2, SIZE * 2); x.drawImage(pic.c, cx - m, cy - m, N, N, 0, 0, SIZE * 2, SIZE * 2);
      x.lineWidth = 3; x.strokeStyle = '#fff'; x.strokeRect(m * z - 2, m * z - 2, z + 4, z + 4); x.strokeStyle = '#1d2320'; x.strokeRect(m * z + 1, m * z + 1, z - 2, z - 2);
      const left = px > pic.w / 2; lens.style.left = left ? '12px' : pic.w - SIZE - 18 + 'px'; lens.style.top = '12px'; ring.style.left = px + 'px'; ring.style.top = py + 'px';   // in the upper corner away from the finger
      if (pick) { const d = pic.g.getImageData(Math.min(pic.c.width - 1, cx), Math.min(pic.c.height - 1, cy), 1, 1).data; colour = '#' + [d[0], d[1], d[2]].map(n => n.toString(16).padStart(2, '0')).join(''); dot.style.background = colour; code.classList.add('wait'); clearTimeout(t); t = setTimeout(say, 350); }
    }
    const at = e => { const r = box.getBoundingClientRect(); look(e.clientX - r.left, e.clientY - r.top, true); };
    box.onpointerdown = e => { e.stopPropagation(); if (bar.contains(e.target)) return; box.setPointerCapture(e.pointerId); at(e); }; box.onpointermove = e => { if (box.hasPointerCapture(e.pointerId)) at(e); };
    const outside = e => { if (!e.composedPath().includes(box)) back(); }, key = e => { if (e.key === 'Escape') { e.stopPropagation(); back(); } };
    const close = () => { live = null; clearTimeout(t); box.remove(); removeEventListener('pointerdown', outside, true); removeEventListener('keydown', key, true); };
    live = box; layer(close); setTimeout(() => { addEventListener('pointerdown', outside, true); addEventListener('keydown', key, true); });
    ok.onclick = e => { e.stopPropagation(); const c = colour; back(); on.chosen(c); };
    box.onclick = e => e.stopPropagation(); s.append(box); dot.style.background = colour; say(); look((spot?.[0] ?? .5) * pic.w, (spot?.[1] ?? .45) * pic.h, !spot);
  }
  return { open };
}

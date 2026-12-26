// VERSION v34a
// pixel.js: the only way to pick your own colour. The pixels of the product, enlarged, one frame in the middle, and OK.
// The pixels, the hex code and OK are one unit. You drag it, and it stands exactly on the colour it shows. It never moves by itself. A tap on another place: it glides there.
// Tap outside or Back: nothing changes.
import { paintBackground } from '../backgrounds.js';
import { layer, back } from '../phone/back.js';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const N = 13, SIZE = 164, STYLE = `#pixel{position:absolute;inset:0;z-index:8;touch-action:none;cursor:grab;animation:pixIn .2s ease-out}@keyframes pixIn{from{opacity:0}}
#pixel.held{cursor:grabbing}#pixel .unit{position:absolute;width:${SIZE}px;height:${SIZE}px;margin:${-SIZE/2}px;filter:drop-shadow(0 4px 12px #0004)}#pixel canvas{display:block;width:100%;height:100%;border-radius:14px;border:3px solid #fff;pointer-events:none;box-sizing:border-box}px;width:${SIZE}px;height:${SIZE}px;border-radius:14px;border:3px solid #fff;box-shadow:0 4px 18px #0004;box-sizing:content-box;pointer-events:none}#gstage:has(#pixel) #mode{visibility:hidden}
#pixel .code{position:absolute;left:0;top:calc(100% - 14px);width:100%;height:52px;box-sizing:border-box;display:flex;align-items:center;gap:8px;background:#fff;border-radius:0 0 14px 14px;padding:4px 5px 4px 10px;cursor:default;z-index:1}#pixel .up .code{top:auto;bottom:calc(100% - 14px);border-radius:14px 14px 0 0}
#pixel s{width:20px;height:20px;border-radius:50%;border:1px solid var(--line);flex:none}#pixel b{flex:1;font-size:13px;font-weight:500;color:var(--ink);transition:opacity .2s}#pixel b.wait{opacity:0;transition:none}
#pixel button{width:auto;min-height:40px;padding:0 13px;border:0;border-radius:10px;background:var(--pick);color:var(--ink);font-size:14px;font-weight:600}`;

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
    const pic = shot(), lens = el('canvas', { width: SIZE * 2, height: SIZE * 2 }), x = lens.getContext('2d'), dot = el('s'), code = el('b'), ok = el('button', { textContent: 'OK' }), bar = el('div', { className: 'code' }, dot, code, ok), unit = el('div', { className: 'unit' }, lens, bar), box = el('div', { id: 'pixel' }, el('style', { textContent: STYLE }), unit); let colour = old, t;
    const say = () => { code.textContent = colour.toUpperCase(); code.classList.remove('wait'); };
    function look(px, py, pick) {
      px = Math.min(pic.w - 1, Math.max(0, px)); py = Math.min(pic.h - 1, Math.max(0, py)); spot = [px / pic.w, py / pic.h]; const cx = Math.round(px * pic.k), cy = Math.round(py * pic.k), m = (N - 1) / 2, z = SIZE * 2 / N;
      x.imageSmoothingEnabled = false; x.fillStyle = '#fff'; x.fillRect(0, 0, SIZE * 2, SIZE * 2); x.drawImage(pic.c, cx - m, cy - m, N, N, 0, 0, SIZE * 2, SIZE * 2);
      x.lineWidth = 3; x.strokeStyle = '#fff'; x.strokeRect(m * z - 2, m * z - 2, z + 4, z + 4); x.strokeStyle = '#1d2320'; x.strokeRect(m * z + 1, m * z + 1, z - 2, z - 2);
      unit.style.left = px + 'px'; unit.style.top = py + 'px'; unit.classList.toggle('up', py + SIZE / 2 + 44 > pic.h);          // one unit: the pixels, the code and OK. At the bottom edge the code stands above
      if (pick) { const d = pic.g.getImageData(Math.min(pic.c.width - 1, cx), Math.min(pic.c.height - 1, cy), 1, 1).data; colour = '#' + [d[0], d[1], d[2]].map(n => n.toString(16).padStart(2, '0')).join(''); dot.style.background = colour; code.classList.add('wait'); clearTimeout(t); t = setTimeout(say, 350); }
    }
    // where you take it does not matter: it moves exactly as far as your hand, so nothing jumps
    let hold = null, move = 0; const here = () => [spot[0] * pic.w, spot[1] * pic.h];
    const glide = (tx, ty) => { const [ax, ay] = here(), t0 = performance.now(), step = now => { const q = Math.min(1, (now - t0) / 220), k = 1 - (1 - q) ** 3; if (live !== box || hold) return; look(ax + (tx - ax) * k, ay + (ty - ay) * k, true); if (q < 1) move = requestAnimationFrame(step); }; cancelAnimationFrame(move); move = requestAnimationFrame(step); };
    box.onpointerdown = e => { e.stopPropagation(); if (bar.contains(e.target)) return; e.preventDefault(); box.setPointerCapture(e.pointerId); cancelAnimationFrame(move); hold = { x: e.clientX, y: e.clientY, at: here(), far: 0 }; box.classList.add('held'); };
    box.onpointermove = e => { if (!hold) return; const dx = e.clientX - hold.x, dy = e.clientY - hold.y; hold.far = Math.max(hold.far, Math.hypot(dx, dy)); if (hold.far > 3) look(hold.at[0] + dx, hold.at[1] + dy, true); };
    box.onpointerup = box.onpointercancel = e => { const h = hold; hold = null; box.classList.remove('held'); if (!h || h.far > 3 || e.type === 'pointercancel') return; const q = box.getBoundingClientRect(), x2 = e.clientX - q.left, y2 = e.clientY - q.top; if (Math.max(Math.abs(x2 - h.at[0]), Math.abs(y2 - h.at[1])) > SIZE / 2) glide(x2, y2); };
    const outside = e => { if (!e.composedPath().includes(box)) back(); }, key = e => { if (e.key === 'Escape') { e.stopPropagation(); back(); } };
    const close = () => { live = null; clearTimeout(t); box.remove(); removeEventListener('pointerdown', outside, true); removeEventListener('keydown', key, true); };
    live = box; layer(close); setTimeout(() => { addEventListener('pointerdown', outside, true); addEventListener('keydown', key, true); });
    ok.onclick = e => { e.stopPropagation(); const c = colour; back(); on.chosen(c); };
    box.onclick = e => e.stopPropagation(); s.append(box); dot.style.background = colour; say(); look((spot?.[0] ?? .5) * pic.w, (spot?.[1] ?? .45) * pic.h, !spot);
  }
  return { open };
}

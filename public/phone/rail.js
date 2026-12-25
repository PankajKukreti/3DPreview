// rail.js: the pictures on a phone. The phone does the swipe itself. The first one is the real 3D, the last one is Compare size.
import { trim } from '../parts/compare.js';
const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);
const HOLD = 450;

// on = { product(), ids(), hasCompare(), picture(id), compare(), seen(id), tap(id, quick), turn(x, y), live(), mode(), changed() }
export function makeRail($, on) {
  const stage = $('gstage'), three = $('stage'), side = $('compare'), small = matchMedia('(max-width:900px)');
  const rail = el('div', { id: 'rail' }), dots = el('div', { id: 'dots' }), first = el('div', { className: 'slide' });
  let active = false, ids = [], at = 0, key = '', own = null; const slides = new Map();
  rail.append(first); stage.append(rail, dots);

  function place() {
    if (small.matches === active) return false;
    active = small.matches; key = '';
    if (active) first.append(three, $('soon')); else { stage.prepend(three); three.after($('soon')); stage.append(side); side.classList.remove('on'); }
    return true;
  }
  small.addEventListener('change', () => { if (place()) on.changed(); });

  function put(id, pic, life) {
    const s = slides.get(id), c = life ? pic : trim(pic); if (!s || !c) return;
    c.className = 'pic' + (life ? ' life' : ''); c.draggable = false; s.replaceChildren(c);
  }
  async function load(id) {
    const s = slides.get(id), p = on.product(); if (!s || s.full || id === 'angle') return; s.full = true;
    if (id === 'compare') { s.append(side); if (!await on.compare()) s.full = false; return; }
    try { const pic = await on.picture(id); if (pic && p === on.product() && slides.get(id) === s) put(id, pic, !!p.life[id]); else s.full = false; } catch (e) { s.full = false; console.warn(e); }
  }
  async function quick(id, src) {
    const s = slides.get(id); if (!s || s.quick || s.full || !src) return; s.quick = true;
    const i = new Image(); i.src = src; try { await i.decode(); if (!s.firstChild) put(id, i, false); } catch { }
  }
  const near = () => { for (const i of [at, at + 1, at - 1]) if (ids[i]) load(ids[i]); };
  const light = () => { [...dots.children].forEach((d, i) => d.classList.toggle('on', i === at)); };

  rail.addEventListener('scroll', () => {
    const i = Math.round(rail.scrollLeft / (rail.clientWidth || 1)); if (i === at || !ids[i]) return;
    at = i; light(); near(); on.seen(ids[at]);
  }, { passive: true });

  // hold half a second: the product wakes and turns with the finger. A quick swipe stays a swipe
  let timer = 0, held = false, x = 0, y = 0, end = 0;
  const free = () => { clearTimeout(timer); if (held) end = Date.now(); held = false; three.classList.remove('held'); };
  first.addEventListener('touchstart', e => {
    free(); if (e.touches.length > 1 || on.mode() !== 'design' || !on.live()) return;
    x = e.touches[0].clientX; y = e.touches[0].clientY;
    timer = setTimeout(() => { held = true; three.classList.add('held'); navigator.vibrate?.(12); on.woke(); }, HOLD);
  }, { passive: true });
  first.addEventListener('touchmove', e => {
    const t = e.touches[0], a = t.clientX - x, b = t.clientY - y;
    if (!held) { if (Math.hypot(a, b) > 8) clearTimeout(timer); return; }
    e.preventDefault(); x = t.clientX; y = t.clientY; on.turn(a, b);
  }, { passive: false });
  for (const n of ['touchend', 'touchcancel']) first.addEventListener(n, free);
  rail.addEventListener('contextmenu', e => e.preventDefault());

  let down = null; rail.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  rail.addEventListener('click', e => {
    if (on.mode() !== 'design' || Date.now() - end < 400 || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return;
    on.tap(ids[at], slides.get(ids[at])?.querySelector('.pic'));
  });

  place();
  return {
    on: () => active,
    fill() {
      if (!active) return; const p = on.product(); ids = [...on.ids(), ...(on.hasCompare() ? ['compare'] : [])]; const now = p.id + p.version + ids;
      if (now !== key || own !== p) {
        key = now; own = p; slides.clear(); stage.append(side);
        rail.replaceChildren(first, ...ids.slice(1).map(id => { const s = el('div', { className: 'slide' }); slides.set(id, s); return s; }));
        dots.replaceChildren(...ids.map(() => el('u'))); at = Math.min(at, ids.length - 1);
      }
      for (const id of ids) if (!p.life[id]) quick(id, p.thumbs[id]); light(); if (on.live()) near();
    },
    fresh() { for (const s of slides.values()) s.full = false; near(); },
    go(id, soft) { const i = Math.max(0, ids.indexOf(id)); rail.scrollTo({ left: i * rail.clientWidth, behavior: soft ? 'smooth' : 'instant' }); if (!soft) { at = i; light(); } },
  };
}

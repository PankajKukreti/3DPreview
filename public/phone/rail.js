// VERSION v34h
// rail.js: the pictures on a phone, in one row. One of them is the real 3D.
// A finger on the product turns it. A finger on the strip beside it, or on any photo, swipes to the next picture. The phone does the swipe itself.
import { trim } from '../pictures.js';
const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

// on = { product(), ids(), hasCompare(), picture(id), compare(), seen(id), tap(id, pic), finger(true) gives the finger to the 3D, live(), changed(), level: turns only left and right }
export function makeRail($, on) {
  const stage = $('gstage'), three = $('stage'), side = $('compare'), small = matchMedia('(max-width:900px)');
  const rail = el('div', { id: 'rail' }), first = el('div', { className: 'slide' });
  let active = false, aim = -1, ids = [], at = 0, key = '', own = null, base = 0, held = false, calmT; const slides = new Map();
  rail.append(first); stage.append(rail);

  // An endless row: the picture you see is moved quietly to the middle, so there is always one before it and one after it.
  // Nothing is made twice. base = the picture that stands first in the row now
  const wide = () => rail.clientWidth || 1, spot = i => (i - base + ids.length) % ids.length, here = () => ids.length ? (Math.round(rail.scrollLeft / wide()) + base) % ids.length : 0;
  const jump = i => rail.scrollTo({ left: spot(i) * wide(), behavior: 'instant' });
  function middle() { const n = ids.length; base = n > 2 ? (at - (n >> 1) + n) % n : 0; ids.forEach((id, i) => { (slides.get(id) || first).style.order = spot(i); }); jump(at); }
  function rest() { clearTimeout(calmT); calmT = setTimeout(() => { if (!active || held || aim >= 0 || ids.length < 3) return; const off = rail.scrollLeft - spot(at) * wide(); if (Math.abs(off) > 2) return rest(); if (spot(at) !== ids.length >> 1) middle(); }, 90); }
  new ResizeObserver(() => { if (active && ids.length) jump(aim >= 0 ? aim : at); }).observe(rail);

  function place() {
    if (small.matches === active) return false;
    active = small.matches; key = ''; stage.classList.toggle('railed', active);
    if (active) first.append(three, $('soon'));
    else { stage.prepend(three); three.after($('soon')); stage.append(side); side.classList.remove('on'); }
    grip(); return true;
  }
  small.addEventListener('change', () => { if (place()) on.changed(); });

  function put(id, pic, life) {
    const s = slides.get(id), c = life ? pic : trim(pic); if (!s || !c) return;
    c.className = 'pic' + (life ? ' life' : ''); c.draggable = false; s.replaceChildren(c);
  }
  async function load(id) {
    const s = slides.get(id), p = on.product(); if (!s || s.full || id === 'angle') return; s.full = true;
    if (id === 'compare') { s.append(side); if (!await on.compare()) s.full = false; return; }
    try {
      const pic = await on.picture(id);
      if (pic && p === on.product() && slides.get(id) === s) put(id, pic, !!p.life[id]); else s.full = false;
    } catch (e) { s.full = false; console.warn(e); }
  }
  async function quick(id, src) {
    const s = slides.get(id); if (!s || s.quick || s.full || !src) return; s.quick = true;
    const i = new Image(); i.src = src; try { await i.decode(); if (!s.firstChild) put(id, i, false); } catch { }
  }
  const near = () => { const n = ids.length; if (n) for (const i of [at, (at + 1) % n, (at - 1 + n) % n]) if (ids[i] === 'compare' && i !== at) setTimeout(load, 1500, 'compare'); else load(ids[i]); };

  rail.addEventListener('scroll', () => {
    rest(); const i = here(); if (aim >= 0) { if (i !== aim) return; aim = -1; }          // on the way to a tapped picture the ones in between stay quiet
    if (i === at || !ids[i]) return;
    at = i; near(); on.seen(ids[at]);
  }, { passive: true });

  rail.addEventListener('touchstart', e => { aim = -1; held = true; if (e.touches.length === 2 && !on.flat?.()) on.tap(ids[at], slides.get(ids[at])?.querySelector('.pic')); }, { passive: true }); for (const t of ['touchend', 'touchcancel']) rail.addEventListener(t, e => { held = !!e.touches.length; rest(); }, { passive: true });

  // The browser itself knows what the finger does, nothing is worked out while you touch.
  // On the product: it only turns. On the online store page nothing turns: the 3D is only a picture there.
  // On the two strips beside it: the phone swipes to the next picture.
  const grip = () => { if (active) three.style.setProperty('touch-action', on.level ? 'pan-y' : 'none', 'important'); else three.style.removeProperty('touch-action'); };
  const give = () => { if (active && on.live()) on.finger(true); };
  for (const edge of ['left', 'right']) {
    const strip = el('div', { className: 'strip' });
    strip.style.cssText = `position:absolute;top:0;bottom:0;${edge}:0;width:13%;z-index:3;touch-action:pan-x pan-y`;
    first.append(strip);
  }
  rail.addEventListener('contextmenu', e => e.preventDefault());
  let down = null; rail.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  rail.addEventListener('click', e => {
    if (on.level || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return;
    if (e.target.classList.contains('strip')) return;
    on.tap(ids[at], slides.get(ids[at])?.querySelector('.pic'));
  });

  place();
  return {
    on: () => active,
    all: () => ids,
    fill() {
      if (!active) return; const p = on.product(); ids = [...on.ids(), ...(on.hasCompare() ? ['compare'] : [])]; const now = p.id + p.version + ids;
      if (now !== key || own !== p) {
        const was = ids.indexOf('angle'); key = now; own = p; slides.clear(); stage.append(side);
        rail.replaceChildren(...ids.map((id, i) => { if (i === was) return first; const s = el('div', { className: 'slide' }); slides.set(id, s); return s; }));
        if (aim >= 0) { at = aim; aim = -1; } at = Math.max(0, Math.min(at, ids.length - 1)); middle();
      }
      for (const id of ids) if (!p.life[id]) quick(id, p.thumbs[id]); if (on.live()) { near(); give(); }
    },
    fresh() { for (const s of slides.values()) s.full = false; near(); give(); },
    go(id, soft) { const i = Math.max(0, ids.indexOf(id)); aim = soft && i !== here() ? i : -1; if (!soft) { at = i; middle(); } else { if (ids[i]) load(ids[i]); rail.scrollTo({ left: spot(i) * wide(), behavior: 'smooth' }); } near(); },
  };
}

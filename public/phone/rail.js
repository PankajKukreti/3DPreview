// rail.js: the pictures on a phone, in one row. One of them is the real 3D.
// The smart part: a finger ON the product turns it. A finger BESIDE it swipes to the next picture or scrolls the page. The phone does the swipe itself.
import { trim } from '../parts/compare.js';
const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

// on = { product(), ids(), hasCompare(), picture(id), compare(), seen(id), tap(id, pic), hit(x, y) is the product there, finger(yes), live(), changed(), level: turns only left and right }
export function makeRail($, on) {
  const stage = $('gstage'), three = $('stage'), side = $('compare'), small = matchMedia('(max-width:900px)');
  const rail = el('div', { id: 'rail' }), first = el('div', { className: 'slide' });
  let active = false, ids = [], at = 0, key = '', own = null; const slides = new Map();
  rail.append(first); stage.append(rail);

  function place() {
    if (small.matches === active) return false;
    active = small.matches; key = ''; stage.classList.toggle('railed', active);
    if (active) first.append(three, $('soon'));
    else { stage.prepend(three); three.after($('soon')); stage.append(side); side.classList.remove('on'); }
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
    try {
      const pic = await on.picture(id);
      if (pic && p === on.product() && slides.get(id) === s) put(id, pic, !!p.life[id]); else s.full = false;
    } catch (e) { s.full = false; console.warn(e); }
  }
  async function quick(id, src) {
    const s = slides.get(id); if (!s || s.quick || s.full || !src) return; s.quick = true;
    const i = new Image(); i.src = src; try { await i.decode(); if (!s.firstChild) put(id, i, false); } catch { }
  }
  const near = () => { for (const i of [at, at + 1, at - 1]) if (ids[i]) load(ids[i]); };

  rail.addEventListener('scroll', () => {
    const i = Math.round(rail.scrollLeft / (rail.clientWidth || 1)); if (i === at || !ids[i]) return;
    at = i; near(); on.seen(ids[at]);
  }, { passive: true });

  // where the finger starts decides what it does
  let mine = false, turning = false, x = 0, y = 0, t0 = 0, quiet = 0;
  first.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch') return;
    if (!e.isPrimary) return;                                       // the second finger belongs to the first one
    mine = on.live() && on.hit(e.clientX, e.clientY); turning = mine && !on.level; on.finger(mine);
  }, true);
  first.addEventListener('touchstart', e => {
    if (e.touches.length === 1) { x = e.touches[0].clientX; y = e.touches[0].clientY; t0 = Date.now(); }
    if (turning) e.preventDefault();
  }, { passive: false });
  first.addEventListener('touchmove', e => {
    if (!mine) return; if (turning) return e.preventDefault();
    const a = Math.abs(e.touches[0].clientX - x), b = Math.abs(e.touches[0].clientY - y);        // on the store page: sideways turns, up and down scrolls
    if (a > b) { turning = true; e.preventDefault(); } else if (b > 4) mine = false;
  }, { passive: false });
  first.addEventListener('touchend', e => {
    const q = e.changedTouches[0], still = Math.hypot(q.clientX - x, q.clientY - y) < 8 && Date.now() - t0 < 300;
    if (turning && !on.level && still && !e.touches.length) { quiet = Date.now(); on.tap('angle'); }
    if (!e.touches.length) mine = turning = false;
  });
  rail.addEventListener('contextmenu', e => e.preventDefault());
  let down = null; rail.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  rail.addEventListener('click', e => {
    if (on.level || Date.now() - quiet < 500 || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return;
    if (ids[at] === 'angle' && !on.hit(e.clientX, e.clientY)) return;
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
        at = Math.max(0, Math.min(at, ids.length - 1)); rail.scrollTo({ left: at * rail.clientWidth, behavior: 'instant' });
      }
      for (const id of ids) if (!p.life[id]) quick(id, p.thumbs[id]); if (on.live()) near();
    },
    fresh() { for (const s of slides.values()) s.full = false; near(); },
    go(id, soft) { const i = Math.max(0, ids.indexOf(id)); if (!soft) at = i; rail.scrollTo({ left: i * rail.clientWidth, behavior: soft ? 'smooth' : 'instant' }); near(); },
  };
}

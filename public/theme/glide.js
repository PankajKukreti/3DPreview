// VERSION v34a
// glide.js: one movement for everything you can choose. The mark glides from the old choice to the new one, and its frame breathes a little with it.
const EASE = 'cubic-bezier(.25,.8,.3,1)', calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

// the white frame grows 6 pixels on each side and settles back
export function breathe(bar) {
  if (calm()) return; let f = bar.querySelector(':scope>.frame');
  if (!f) { f = document.createElement('i'); f.className = 'frame'; bar.prepend(f); }
  f.getAnimations().forEach(a => a.cancel());
  f.animate([{ left: 0, right: 0 }, { left: '-6px', right: '-6px', offset: .4 }, { left: 0, right: 0 }], { duration: 300, easing: 'ease-in-out' });
}

// a small tilt left and right, once: you can touch me
export const wobble = (e, delay = 0) => { if (e && !calm()) e.animate([{ rotate: '0deg' }, { rotate: '-7deg' }, { rotate: '6deg' }, { rotate: '-3deg' }, { rotate: '0deg' }], { duration: 520, delay, easing: 'ease-in-out' }); };

// row = where the choices are, part = what carries the mark inside a choice (empty: the choice itself), frame = the row breathes too
export function glideIn(row, { part = '', frame = false } = {}) {
  const chosen = () => row.querySelector('[aria-pressed=true]'), mark = b => part && b.querySelector(part) || b; let old = chosen(), ghost = null;
  new MutationObserver(() => {
    const now = chosen(), was = old; if (now === was) return; old = now;
    if (!now || !was?.isConnected || !now.offsetWidth || !was.offsetWidth || calm()) return;
    const r = row.getBoundingClientRect(), at = b => { const q = mark(b).getBoundingClientRect(); return { left: q.left - r.left - row.clientLeft + row.scrollLeft + 'px', top: q.top - r.top - row.clientTop + row.scrollTop + 'px', width: q.width + 'px', height: q.height + 'px' }; };
    ghost?.remove(); const g = ghost = document.createElement('i'); g.className = 'ghost'; g.style.borderRadius = getComputedStyle(mark(now)).borderRadius; row.append(g); row.classList.add('gliding');
    const end = () => { g.remove(); if (ghost === g) { ghost = null; row.classList.remove('gliding'); } };
    g.animate([at(was), at(now)], { duration: 250, easing: EASE, fill: 'forwards' }).finished.then(end, end); if (frame) { breathe(row); wobble(now.querySelector('svg'), 180); }
  }).observe(row, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-pressed'] });
}

// VERSION v34h
// about.js: what the product is, its sizes, the date and who designed it.
import { ICON } from '../icons.js';
import { fullName } from '../sides.js';
import { panelSizes } from '../names.js';
import { longDate, thing } from '../words.js';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
export const ABOUT = `<div class="pick" id="sizes" hidden></div><div class="part" id="fresh" hidden><h2>What changed</h2><p></p></div><div class="part" id="olderPart" hidden><button class="btn" id="older">See before and after</button></div><div class="part" id="aboutPart"><h2 class="withIcon"><button id="aboutGo" aria-expanded="false" aria-controls="aboutMore"><span id="aboutName">About this product</span></button><button id="copySize" title="Copy all sizes" aria-label="Copy all sizes">${ICON.copy}</button></h2><div id="aboutMore"><div><dl id="about"></dl><p id="rgbLine">RGB view. Colours may differ in print.</p></div></div></div>`;

// give = { product(), full() the whole product, shape(p), kind(p), size(p), date(p), designer(), say(text) }
export function makeAbout($, give) {
  const sizes = p => [['Full size', give.size(p)], ...panelSizes(give.full?.() || p)];
  $('copySize').onclick = async () => { const p = give.product(), b = $('copySize'), words = [fullName(p), ...sizes(p).map(q => q.join(': '))].join('\n'); let ok = true; try { await navigator.clipboard.writeText(words); } catch { const a = el('textarea', { value: words, style: 'position:fixed;opacity:0;min-height:0;height:1px' }); b.after(a); a.select(); ok = document.execCommand('copy'); a.remove(); } b.innerHTML = ok ? ICON.tick : ICON.copy; give.say(ok ? 'All sizes copied' : 'Copy did not work here'); setTimeout(() => { b.innerHTML = ICON.copy; }, 1800); };
  // closed: one line with the full size. Open: every panel, the date and the designer
  $('aboutMore').inert = true; $('aboutGo').onclick = () => { const on = $('aboutPart').classList.toggle('open'); $('aboutGo').setAttribute('aria-expanded', on); $('aboutMore').inert = !on; };
  $('older').onclick = e => give.oldNew(e.currentTarget);
  return {
    fill() {
      const p = give.product(); if (!p) return; $('olderPart').hidden = !give.older?.(); $('aboutName').textContent = 'About this ' + thing(give.shape(p)); $('copySize').hidden = !give.size(p); $('fresh').hidden = !p.whatChanged || !give.older?.(); $('fresh').lastElementChild.textContent = p.whatChanged || ''; const size = give.size(p) ? sizes(p) : [], full = size.shift();
      $('about').replaceChildren(...[[full, ['Type', give.kind(p)]], size, [['Updated', longDate(give.date(p))], ['Design by', give.designer()]]].map(g => g.filter(q => q?.[1])).filter(g => g.length).flatMap((g, n) => g.flatMap(([a, b], i) => { const c = (n && !i ? 'cut' : '') + (a === 'Full size' ? ' full' : ''); return [el('dt', { textContent: a, className: c }), el('dd', { textContent: b, className: c })]; })));
    },
  };
}

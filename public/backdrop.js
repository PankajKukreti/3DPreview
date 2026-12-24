// backdrop.js: the background. Five choices, the same on Edit and on the client page. It is only for the screen you are on: nothing is saved and nobody else sees it.
import { paintBackground, designGradients } from './backgrounds.js';
import { canvas } from './artwork.js';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const GREY = '#e6e6e6', NOTE = { clear: 'Without background', white: 'With white background', black: 'With black background', gradient: 'With your gradient', own: 'With your colour' };
export const BACKDROP = '<section id="bgPart"><h2>Background</h2><div id="bgs"></div></section>';
const bright = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return r * .3 + g * .59 + b * .11; };

// on = { viewer() or null, sheet() the flat design, changed() }
export function makeBackdrop($, on) {
  let kind = 'clear', turn = 180, own = '#f2c94c', two = ['#dfe6e1', '#8fa69a'], known = null; const b = {};
  const bg = () => kind === 'white' ? { colour: '#ffffff' } : kind === 'black' ? { colour: '#111111' } : kind === 'gradient' ? { gradient: two, turn } : kind === 'own' ? { colour: own } : { colour: GREY };
  const css = () => `linear-gradient(${turn}deg,${two})`, arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.500 9A7.500 7.500 0 1 0 19.500 13M19 4v5h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>', plus = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const add = (id, name, tag = 'button') => { const i = el('i'), e = el(tag, {}, i, el('span', { textContent: name })); e.dataset.b = id; b[id] = e; $('bgs').append(e); return e; };
  add('clear', 'Transparent').onclick = () => pick('clear'); add('white', 'White').onclick = () => pick('white'); add('black', 'Black').onclick = () => pick('black');
  add('gradient', 'Gradient').onclick = () => { if (kind === 'gradient') turn = (turn + 45) % 360; pick('gradient'); };          // click again: it turns a little
  const colour = el('input', { type: 'color', value: own }); colour.setAttribute('aria-label', 'Own colour'); add('own', 'Own colour', 'label').firstChild.after(colour); colour.oninput = () => { own = colour.value; pick('own'); };
  async function pick(k) { kind = k; if (k === 'gradient') await learn(); apply(); on.changed(); }
  async function learn() { try { const s = await on.sheet(); if (!s || s === known) return; known = s; const [g] = designGradients(s); if (g) two = [g[0], g.at(-1)]; } catch { } }                    // the two strongest colours of the pack
  function draw() {
    for (const k in b) k === 'own' ? b[k].classList.toggle('on', kind === k) : b[k].setAttribute('aria-pressed', kind === k); const g = b.gradient, lit = kind === 'gradient';
    g.firstChild.style.background = css(); g.firstChild.style.color = bright(two[0]) + bright(two[1]) > 300 ? '#1d2320' : '#fff'; g.firstChild.innerHTML = lit ? arrow : ''; g.lastChild.textContent = lit ? 'Turn' : 'Gradient'; g.title = lit ? 'Click to turn the gradient' : 'Gradient from the pack colours';
    b.own.firstChild.style.background = kind === 'own' ? own : ''; b.own.firstChild.innerHTML = kind === 'own' ? '' : plus; $('allNote').textContent = NOTE[kind];
  }
  function apply() {
    const now = bg(), v = on.viewer(); v?.setBackground(now); $('gstage').style.background = kind === 'gradient' ? css() : kind === 'clear' ? '' : now.colour; $('gstage').classList.toggle('night', kind === 'gradient' ? bright(two[0]) < 175 : bright(now.colour) < 130); draw();
  }
  draw();
  return {
    apply, clear: () => kind === 'clear', bg,
    async reset() { kind = 'clear'; turn = 180; apply(); await learn(); draw(); },                    // every opening starts without a background
    // puts the chosen background behind a picture that has none
    on(pic) { if (kind === 'clear') return pic; const c = canvas(pic.width, pic.height), x = c.getContext('2d'); paintBackground(x, c.width, c.height, bg()); x.drawImage(pic, 0, 0); return c; },
  };
}

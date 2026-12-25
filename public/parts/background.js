// background.js: six backgrounds, the most used first. What is selected is what you see and what you download.
// It is only for the screen you are on: nothing is saved and nobody else sees it.
import { paintBackground, designGradients } from '../backgrounds.js';
import { canvas } from '../artwork.js';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const PLAIN = { grey: '#e6e6e6', white: '#ffffff', black: '#111111' };
const light = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return r * .3 + g * .59 + b * .11; };
const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`, TURN = icon('M18.500 9A7.500 7.500 0 1 0 19.500 13M19 4v5h-5'), PLUS = icon('M12 5v14M5 12h14');

// on = { viewer() or null, sheet() the flat design, changed() }
export function makeBackground($, on) {
  let kind = 'grey', turn = 180, own = '#f2c94c', two = ['#dfe6e1', '#8fa69a'], known = null; const b = {};
  const css = () => `linear-gradient(${turn}deg,${two})`, bg = () => kind === 'clear' ? { none: true } : kind === 'gradient' ? { gradient: two, turn } : { colour: PLAIN[kind] || own };
  const add = (id, name, tag = 'button') => { const e = el(tag, {}, el('i'), el('span', { textContent: name })); e.dataset.b = id; b[id] = e; $('bgs').append(e); return e; };
  add('grey', 'Grey').onclick = () => pick('grey'); add('white', 'White').onclick = () => pick('white'); add('clear', 'Transparent').onclick = () => pick('clear');
  add('gradient', 'Gradient').onclick = () => { if (kind === 'gradient') turn = (turn + 45) % 360; pick('gradient'); };          // click again: it turns a little
  add('black', 'Black').onclick = () => pick('black');
  const colour = el('input', { type: 'color', value: own }); colour.setAttribute('aria-label', 'Own colour'); add('own', 'Own colour', 'label').firstChild.after(colour); colour.oninput = () => { own = colour.value; pick('own'); };
  async function pick(k) { kind = k; if (k === 'gradient') await learn(); apply(); on.changed(); }
  async function learn() { try { const s = await on.sheet(); if (!s || s === known) return; known = s; const [g] = designGradients(s); if (g) two = [g[0], g.at(-1)]; } catch { } }                    // the two strongest colours of the design
  function draw() {
    for (const k in b) k === 'own' ? b[k].classList.toggle('on', kind === k) : b[k].setAttribute('aria-pressed', kind === k); const g = b.gradient, lit = kind === 'gradient';
    g.firstChild.style.background = css(); g.firstChild.style.color = light(two[0]) + light(two[1]) > 300 ? '#1d2320' : '#fff'; g.firstChild.innerHTML = lit ? TURN : ''; g.lastChild.textContent = lit ? 'Turn' : 'Gradient'; g.title = lit ? 'Click to turn the gradient' : 'Gradient from the design colours';
    b.own.firstChild.style.background = kind === 'own' ? own : ''; b.own.firstChild.innerHTML = kind === 'own' ? '' : PLUS;
  }
  function apply() {
    const now = bg(), s = $('gstage'); on.viewer()?.setBackground(now); s.classList.toggle('clear', kind === 'clear'); s.style.background = kind === 'gradient' ? css() : kind === 'grey' || kind === 'clear' ? '' : now.colour; 
    // the two small texts on the product area stay readable: white on dark, grey on light, also on a turned gradient
    const r = turn * Math.PI / 180, x = Math.sin(r), y = Math.cos(r), at = side => { const t = (-.5 * x + side * .5 * y) / (Math.abs(x) + Math.abs(y)) + .5; return light(two[0]) * (1 - t) + light(two[1]) * t; }, dark = side => kind === 'gradient' ? at(side) < 175 : kind !== 'clear' && light(now.colour) < 130;
    s.classList.toggle('darkTop', dark(1)); s.classList.toggle('darkBottom', dark(-1)); draw();
  }
  draw();
  const tone = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo; if (d < 28) return hi > 235 ? 'White' : hi < 50 ? 'Black' : 'Grey';
    const h = 60 * (hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4), dim = hi < 140; return h < 14 || h >= 345 ? (lo > 130 ? 'Pink' : 'Red') : h < 42 ? dim ? 'Brown' : 'Orange' : h < 68 ? 'Yellow' : h < 165 ? 'Green' : h < 192 ? 'Turquoise' : h < 256 ? 'Blue' : h < 292 ? 'Purple' : 'Pink'; };
  const WORD = { grey: 'Grey', white: 'White', black: 'Black', gradient: 'Gradient', clear: 'No' };
  return {
    // what is chosen, in simple words: for the message and the file name
    now() { const w = WORD[kind] || tone(own); return { name: w + ' background', word: w + ' background', dot: kind === 'gradient' ? css() : kind === 'clear' ? 'repeating-conic-gradient(#aaa 0 25%,#fff 0 50%) 0 0/7px 7px' : PLAIN[kind] || own }; },
    isDark: () => $('gstage').classList.contains('darkTop'),
    apply, async reset() { kind = 'grey'; turn = 180; apply(); await learn(); draw(); },                  // every opening starts on the soft grey
    behind(pic) { if (kind === 'clear') return pic; const c = canvas(pic.width, pic.height), x = c.getContext('2d'); paintBackground(x, c.width, c.height, bg()); x.drawImage(pic, 0, 0); return c; },
  };
}

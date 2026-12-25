// chip.js: the one message, bottom centre. A small colour circle and a honey line while something is saved.
const el = tag => document.createElement(tag);
// chip(text, { dot: a colour, part: 0 to 1, stay: true, tap: what a tap does, ms })
export function makeChip(box) {
  let timer = 0; box.classList.add('chip');
  return (text, { dot, part, stay, tap, ms = 3000 } = {}) => {
    let b = box.querySelector('b'), s = box.querySelector('s'); if (!b || !s) { box.replaceChildren(b = el('b'), s = el('s')); }
    b.textContent = text; if (dot) { const i = el('i'); i.style.background = dot; b.prepend(i); }
    if (part === undefined) { s.style.transition = 'none'; s.style.width = 0; } else { s.style.transition = ''; s.style.width = part * 100 + '%'; }
    clearTimeout(timer); const off = () => { box.classList.remove('on', 'tap'); };
    box.classList.toggle('tap', !!tap); box.onclick = tap ? () => { off(); tap(); } : null; box.classList.add('on');
    if (!stay && !tap) timer = setTimeout(off, ms);
  };
}

// chip.js: the one message, bottom centre: what it is about, and what is happening. It never jumps: the same message changes its words.
const el = tag => document.createElement(tag);
// chip(title, { sub: second line, part: 0 to 1, stay: until the next one, tap: what a tap does })
export function makeChip(box) {
  let timer = 0; box.classList.add('chip');
  return (title, { sub = '', part, stay, tap } = {}) => {
    let b = box.querySelector('b'), p = box.querySelector('small'), s = box.querySelector('s');
    if (!b || !p || !s) box.replaceChildren(b = el('b'), p = el('small'), s = el('s'));
    b.textContent = title; p.textContent = sub; p.hidden = !sub;
    s.style.opacity = part === undefined ? 0 : 1; if (part !== undefined) s.style.width = part * 100 + '%'; else setTimeout(() => { if (s.style.opacity === '0') s.style.width = 0; }, 300);
    clearTimeout(timer); const off = () => box.classList.remove('on', 'tap');
    box.classList.toggle('tap', !!tap); box.onclick = tap ? () => { off(); tap(); } : null; box.classList.add('on');
    if (!stay && !tap) timer = setTimeout(off, sub ? 6000 : 4000);
  };
}

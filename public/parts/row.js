// VERSION v34g
// row.js: one product in a list. The picture, the name and small lines under it. Edit, Client page, the phone and the client's link all use this one.
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const PLAIN = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"/%3E';
// look: 'item' = with a large picture, 'line' = one line on a phone
export function productRow({ src, name, lines = [], open, title = '', on, look = 'item' }) {
  const b = el('button', { className: look, title, onclick: open }, el('img', { src: src || PLAIN, alt: '', draggable: false }), el('span', {}, el('b', { textContent: name }), ...lines.filter(t => t && t !== name).map(t => el('small', { textContent: t }))));
  if (on) b.setAttribute('aria-current', 'true'); return b;
}

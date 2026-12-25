// sheet.js: a small panel that comes up from the bottom of the phone with a few choices. A tap outside or Back closes it.
import { layer, back } from './back.js';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
export function makeSheet(home) {
  const box = el('div', { id: 'sheet' }), shade = el('div', { id: 'sheetShade' }); home.append(shade, box); box.inert = true;
  const shut = () => { box.classList.remove('on'); shade.classList.remove('on'); box.inert = true; };
  shade.onclick = () => { if (box.classList.contains('on')) back(); };
  // choices: [icon, name, small words, what to do]
  return (title, choices) => {
    box.replaceChildren(el('h3', { textContent: title }), ...choices.map(([icon, name, words, job]) => el('button', { innerHTML: icon, onclick: () => { back(); setTimeout(job, 60); } }, el('span', {}, el('b', { textContent: name }), el('small', { textContent: words })))));
    box.inert = false; box.classList.add('on'); shade.classList.add('on'); layer(shut);
  };
}

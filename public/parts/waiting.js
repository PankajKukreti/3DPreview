// waiting.js: the tab on Edit when a client answered. Yellow: a change is asked. Green: approved. It stays, whatever product is open, until you press the button on it.
import { ICON } from '../icons.js';
import { isOn } from '../parts.js';
import { fullName } from '../sides.js';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

// on = { now(), waiting() products with a new answer, changes first, yes(p) true when it is an approval, open(p), done(p) }
export function makeWaiting($, on) {
  const tab = $('changeTab');
  return { draw() {
    const all = isOn('waiting') ? on.waiting() : [], here = all.find(p => p === on.now()), p = here || all[0]; tab.classList.toggle('on', !!p); tab.inert = !p; if (!p) return;
    const n = all.length, ok = all.filter(on.yes).length, yes = on.yes(p), one = yes ? 'Approved' : 'Change asked', first = n < 2 ? one : !ok ? n + ' changes waiting' : ok === n ? n + ' approved' : `${n} answers waiting · ${one}`, words = first + ' · ' + fullName(p); tab.classList.toggle('yes', yes);
    tab.replaceChildren(here ? el('span', { textContent: words }) : el('button', { innerHTML: '<span></span>' + ICON.next, title: 'Open this product', onclick: () => on.open(p) }), ...(here ? [el('button', { className: 'did', innerHTML: ICON.tick + `<span>${yes ? 'OK, seen' : 'Mark as done'}</span>`, onclick: () => on.done(p) })] : []));
    if (!here) tab.querySelector('span').textContent = words;
  } };
}

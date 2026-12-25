// shell.js: what stands around the photo on a phone: the menu behind the three lines, and the share icon.
import { ICON } from '../icons.js';
import { LOGO } from '../loader.js';
import { layer, back } from './back.js';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

// on = { home (the page), menu() is there more than one product, link(share now) the address, title(), say(text) }
export function makeShell($, on) {
  const bar = $('titleBox').parentElement, left = on.home.querySelector('aside.l');
  const menu = el('button', { id: 'menuGo', innerHTML: ICON.menu }), send = el('button', { id: 'shareGo', innerHTML: ICON.share }), shade = el('div', { id: 'shade' });
  menu.setAttribute('aria-label', 'Products'); send.setAttribute('aria-label', 'Share');
  bar.prepend(menu); bar.append(send); on.home.append(shade);
  left.prepend(el('div', { id: 'menuLogo', innerHTML: `<img src="${LOGO}" width="30" height="30" alt=""><b>Real 3D Preview</b>` }));
  const shut = () => on.home.classList.remove('menu'), isOpen = () => on.home.classList.contains('menu');
  menu.onclick = () => { if (isOpen()) return; on.home.classList.add('menu'); layer(shut); };
  shade.onclick = () => { if (isOpen()) back(); };
  let busy = false;
  send.onclick = async () => {
    if (busy) return; const url = on.link(); if (!url) return; busy = true;
    try {
      if (navigator.share) await navigator.share({ title: on.title(), url });
      else { await navigator.clipboard.writeText(url); on.say('Link copied'); }
    } catch (e) { if (e?.name !== 'AbortError') on.say("Didn't work. Try again"); }
    busy = false;
  };
  // the lines at the bottom of the menu: on a phone in the menu, on a computer in the right column
  const foot = $('foot'), small = matchMedia('(max-width:900px)');
  if (foot) { const right = foot.parentElement, move = () => (small.matches ? left : right).append(foot); move(); small.addEventListener('change', move); }
  return { fresh() { menu.hidden = !on.menu(); }, close() { if (isOpen()) back(); } };
}

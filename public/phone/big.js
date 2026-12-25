// big.js: a tap on the photo shows it large on a dark screen. Two fingers zoom, two taps too. Close: the cross, a swipe up or down, or Back.
import { ICON } from '../icons.js';
import { layer, back } from './back.js';
const meta = document.querySelector('meta[name=viewport]'), plain = 'width=device-width,initial-scale=1';
const zoomOut = () => { meta.content = plain + ',maximum-scale=1'; setTimeout(() => { meta.content = plain; }, 150); };

export function makeBig(home) {
  const box = document.createElement('div'), img = new Image(), x = document.createElement('button');
  let turn = 0, last = 0, from = null;
  box.id = 'big'; x.innerHTML = ICON.x; x.setAttribute('aria-label', 'Close'); box.append(img, x); home.append(box);
  const near = on => { box.classList.toggle('near', on); if (on) box.scrollTo((box.scrollWidth - box.clientWidth) / 2, (box.scrollHeight - box.clientHeight) / 2); };
  const shut = () => { turn++; box.classList.remove('on'); near(false); zoomOut(); };
  x.onclick = e => { e.stopPropagation(); back(); };
  box.onclick = () => {
    const now = Date.now(), twice = now - last < 350; last = twice ? 0 : now;
    if (twice) near(!box.classList.contains('near'));
  };
  box.addEventListener('touchstart', e => { from = e.touches.length === 1 ? e.touches[0].clientY : null; }, { passive: true });
  box.addEventListener('touchend', e => {
    const far = from === null ? 0 : Math.abs(e.changedTouches[0].clientY - from);
    if (far > 70 && !box.classList.contains('near') && (window.visualViewport?.scale || 1) < 1.05) back();
  }, { passive: true });
  // quick: what is on the screen now. full: the sharp picture, when it is ready
  return async (quick, full) => {
    if (box.classList.contains('on')) return;
    const mine = ++turn; last = 0; img.src = quick; box.classList.add('on'); layer(shut);
    try { const b = await full(); if (mine === turn) img.src = URL.createObjectURL(b); } catch (e) { console.warn(e); }
  };
}

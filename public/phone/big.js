// VERSION v34
// big.js: a tap on the photo shows it large on a dark screen. Two fingers zoom, two taps too. Close: the cross, a swipe up or down, or Back.
import { ICON } from '../icons.js';
import { layer, back } from './back.js';
const meta = document.querySelector('meta[name=viewport]'), plain = 'width=device-width,initial-scale=1';
const zoomOut = () => { meta.content = plain + ',maximum-scale=1'; setTimeout(() => { meta.content = plain; }, 150); };

export function makeBig(home) {
  const box = document.createElement('div'), img = new Image(), x = document.createElement('button');
  let turn = 0, last = 0, from = null, id = '', on = null;
  box.id = 'big'; x.innerHTML = ICON.x; x.setAttribute('aria-label', 'Close'); box.append(img, x); home.append(box);
  const near = on => { box.classList.toggle('near', on); if (on) box.scrollTo((box.scrollWidth - box.clientWidth) / 2, (box.scrollHeight - box.clientHeight) / 2); };
  const shut = () => { turn++; box.classList.remove('on'); near(false); zoomOut(); };
  x.onclick = e => { e.stopPropagation(); back(); };
  box.onclick = () => {
    const now = Date.now(), twice = now - last < 350; last = twice ? 0 : now;
    if (twice) near(!box.classList.contains('near'));
  };
  box.addEventListener('touchstart', e => { from = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  box.addEventListener('touchend', e => {
    if (!from) return; const x = e.changedTouches[0].clientX - from[0], far = Math.abs(e.changedTouches[0].clientY - from[1]), calm = !box.classList.contains('near') && (window.visualViewport?.scale || 1) < 1.05;
    if (calm && Math.abs(x) > 45 && Math.abs(x) > 1.4 * far) return next(x < 0 ? 1 : -1);
    if (far > 70 && !box.classList.contains('near') && (window.visualViewport?.scale || 1) < 1.05) back();
  }, { passive: true });
  // quick: what is on the screen now. full: the sharp picture, when it is ready
  async function put(quick) { const mine = ++turn, x = id; last = 0; if (quick) img.src = quick; try { const b = await on.full(x); if (mine === turn) img.src = URL.createObjectURL(b); } catch (e) { console.warn(e); } }
  // a swipe to the side shows the next picture. After the last one comes the first again
  function next(dir) { const L = on.ids(), n = L[(Math.max(0, L.indexOf(id)) + dir + L.length) % L.length]; if (n === id) return; id = n; img.animate?.([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 40}px)` }], 130).finished.catch(() => { }).then(() => { if (id !== n) return; put(on.quick(n)); img.animate([{ opacity: 0, transform: `translateX(${dir * 40}px)` }, { opacity: 1, transform: 'none' }], 200); on.show(n); }); }
  // on = { stage(), ids(), show(id), quick(id), full(id) }
  return (first, pic, give) => {
    if (box.classList.contains('on')) return; id = first; on = give; box.classList.add('on'); layer(shut);
    put(pic?.src || (pic || on.stage().querySelector('canvas:not(.bg)')).toDataURL());
  };
}

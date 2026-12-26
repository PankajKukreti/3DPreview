// VERSION v34h
// big.js: a tap on the photo shows it large on a dark screen. Two fingers zoom, two taps too. Close: the cross, a swipe up or down, or Back.
import { ICON } from '../icons.js';
import { layer, back } from './back.js';
// the last touch: when two fingers opened the photo, the same two fingers go on zooming it
let first2 = null; addEventListener('touchstart', e => { first2 = e.touches.length === 2 ? e : null; }, { capture: true, passive: true });

export function makeBig(home) {
  const box = document.createElement('div'), img = new Image(), x = document.createElement('button');
  let turn = 0, last = 0, from = null, id = '', on = null, s = 1, X = 0, Y = 0, two = null, pinched = false;
  box.id = 'big'; x.innerHTML = ICON.x; x.setAttribute('aria-label', 'Close'); img.draggable = false; box.append(img, x); home.append(box);
  // only the picture gets larger. The cross and everything else keep their place and size
  const open = () => box.classList.contains('on'), room = () => [Math.max(0, (img.clientWidth * s - innerWidth) / 2), Math.max(0, (img.clientHeight * s - innerHeight) / 2)];
  const paint = soft => { const [a, b] = room(); X = Math.max(-a, Math.min(a, X)); Y = Math.max(-b, Math.min(b, Y)); img.style.transition = soft ? 'transform .25s ease-out' : 'none'; img.style.transform = s === 1 ? '' : `translate(${X}px,${Y}px) scale(${s})`; };
  const plain = soft => { s = 1; X = Y = 0; two = from = null; paint(soft); };
  const pair = t => { const [a, b] = t; return { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1, x: (a.clientX + b.clientX) / 2 - innerWidth / 2, y: (a.clientY + b.clientY) / 2 - innerHeight / 2 }; };
  const begin = e => { if (e.touches.length === 2) { two = { ...pair(e.touches), s, X, Y }; pinched = true; from = null; } else if (e.touches.length === 1) { two = null; from = [e.touches[0].clientX, e.touches[0].clientY, X, Y]; } };
  const shut = () => { turn++; box.classList.remove('on'); setTimeout(() => plain(), 260); };
  x.onclick = e => { e.stopPropagation(); back(); };
  box.onclick = e => {
    const now = Date.now(), twice = now - last < 350; last = twice ? 0 : now; if (!twice) return;
    if (s > 1) return plain(true); s = 2.5; X = -(e.clientX - innerWidth / 2) * 1.5; Y = -(e.clientY - innerHeight / 2) * 1.5; paint(true);
  };
  addEventListener('touchstart', e => { if (!open()) return; if (e.touches.length === 1) pinched = false; begin(e); }, { capture: true, passive: true });
  addEventListener('touchmove', e => {
    if (!open()) return; if (e.cancelable) e.preventDefault();
    if (e.touches.length === 2 && two) { const n = pair(e.touches), k = Math.max(1, Math.min(5, two.s * n.d / two.d)); X = n.x - (two.x - two.X) * k / two.s; Y = n.y - (two.y - two.Y) * k / two.s; s = k; paint(); }
    else if (e.touches.length === 1 && s > 1 && from) { X = from[2] + e.touches[0].clientX - from[0]; Y = from[3] + e.touches[0].clientY - from[1]; paint(); }
  }, { capture: true, passive: false });
  addEventListener('touchend', e => {
    if (!open()) return; if (e.touches.length) return begin(e); two = null; if (s < 1.05) { s = 1; paint(true); }
    if (!from || s > 1 || pinched) return; const x = e.changedTouches[0].clientX - from[0], far = Math.abs(e.changedTouches[0].clientY - from[1]);
    if (Math.abs(x) > 45 && Math.abs(x) > 1.4 * far) return next(x < 0 ? 1 : -1);
    if (far > 70) back();
  }, { capture: true, passive: true });
  // quick: what is on the screen now. full: the sharp picture, when it is ready
  async function put(quick) { const mine = ++turn, x = id; last = 0; if (quick) img.src = quick; try { const b = await on.full(x); if (mine === turn) img.src = URL.createObjectURL(b); } catch (e) { console.warn(e); } }
  // a swipe to the side shows the next picture. After the last one comes the first again
  function next(dir) { const L = on.ids(), n = L[(Math.max(0, L.indexOf(id)) + dir + L.length) % L.length]; if (n === id) return; id = n; img.animate?.([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 40}px)` }], 130).finished.catch(() => { }).then(() => { if (id !== n) return; put(on.quick(n)); img.animate([{ opacity: 0, transform: `translateX(${dir * 40}px)` }, { opacity: 1, transform: 'none' }], 200); on.show(n); }); }
  // on = { stage(), ids(), show(id), quick(id), full(id) }
  return (first, pic, give) => {
    if (box.classList.contains('on')) return; id = first; on = give; box.classList.add('on'); layer(shut); plain(); if (first2) begin(first2);
    put(pic?.src || (pic || on.stage().querySelector('canvas:not(.bg)')).toDataURL());
  };
}

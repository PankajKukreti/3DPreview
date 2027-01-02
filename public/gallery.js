// VERSION v35
// gallery.js: the middle of both screens. Left column: only photos of the product. Top right, small: Flat view, Keyline, Compare size.
// Your tool and the client page use this same piece, so they cannot differ. Nothing here changes unless you click it.
import { ALL_LIFE } from './life.js';
import { sideName, SIDE_NAMES, facing, fullName } from './sides.js';
import { picture } from './pictures.js';
import { trim } from './pictures.js';
import { part } from './alone.js';
const { makeCompare } = await part('compare', 'Compare size', () => import('./parts/compare.js'));
import { isOn } from './parts.js';
import { ICON } from './icons.js';
import { breathe, wobble } from './theme/glide.js';
import { makeRail } from './phone/rail.js';
export const LIFE_IDS = ALL_LIFE, NAME = { ...SIDE_NAMES, '3d': 'Front', compare: 'Compare size', keyline: 'Keyline', flat: 'Flat view', main: 'Main picture', next: 'Where used', use: 'In use', stand: 'Front and spine', tilt: 'Tilted', above: 'From above', pair: 'Front and back' };
// a book shows its plain sides first and the photos last
export const inOrder = (p, photos, sides) => p.shape === 'book' ? [...sides, ...photos] : [...photos, ...sides];
export const viewOf = id => id === '3d' ? 'front' : id;
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

// on = { product(), ids(), viewer(), live(), setMode(mode, direction), one(name, id, free), bare(side), size(), front(), say(text) }
export function makeGallery($, on) {
  const stage = $('gstage'), got = {}; let rail = null; const phone = () => !!rail?.on(); let showing = 'angle', free = false, turn = 0, mode = 'design', tipT, compare = null;
  const beside = () => !phone() && !!compare?.on(), life = id => LIFE_IDS.includes(id), in3d = id => on.live() && !life(id), round = () => mode === 'design' && (free || showing === 'angle' || showing === '3d');          // the round mouse only where you turn it. A still side has the normal arrow
  const inSight = () => { if (innerWidth <= 900 && stage.getBoundingClientRect().top < 40) stage.scrollIntoView({ behavior: 'smooth', block: 'start' }); };          // on a phone the small pictures are below: go up, so the change is seen
  function thumbs() {
    const p = on.product(); if (!p) return; const all = on.ids(); rail?.fill(); setTimeout(more); $('thumbs').style.setProperty('--n', all.length);
    NAME.left = sideName(p, 'left'); $('printNote').textContent = 'RGB view. Colours may differ in print.' + (['drum', 'bucket'].includes(p.shape) ? ' Sizes are approximate.' : '');
    // the same pictures as before: the row stays, only a picture that is new changes
    const have = [...$('thumbs').querySelectorAll('button')], same = have.filter(b => b.dataset.id !== 'compare'); if (mine === p && same.length === all.length && same.every((b, i) => b.dataset.id === all[i])) { for (const b of same) { const src = p.life[b.dataset.id] || p.thumbs[b.dataset.id], i = b.querySelector('img'); if (!src) continue; if (!i) { b.append(el('img', { src, alt: '', draggable: false })); b.classList.remove('wait'); } else if (i.getAttribute('src') !== src) i.src = src; } return lit(); } mine = p;
    $('thumbs').replaceChildren(...all.map(id => { const src = p.life[id] || p.thumbs[id], b = el('button', { title: NAME[id], onclick: () => { show(id); inSight(); } }); b.setAttribute('aria-label', b.title); if (src) b.append(el('img', { src, alt: '', draggable: false })); else b.classList.add('wait'); b.dataset.id = id; return b; })); lit();
  }
  // on a phone Compare size is one of the small pictures. Everywhere the open one is in sight
  function more() { if (phone() && hasCompare() && !$('thumbs').querySelector('[data-id=compare]')) { const b = el('button', { title: NAME.compare, innerHTML: ICON.size, onclick: () => show('compare') }); b.setAttribute('aria-label', NAME.compare); b.dataset.id = 'compare'; $('thumbs').append(b); } glide(); }
  // the yellow behind the chosen view glides to the next one, and its icon grows in while the old one goes
  const bar = $('mode'), pill = el('i', { className: 'pill' }); bar.prepend(pill);
  let mine = null, greeted = null, back3d = 0, lastView = null;
  const views = () => [...bar.querySelectorAll('button')];
  function glide() {
    const on2 = views().find(b => !b.hidden && b.getAttribute('aria-pressed') === 'true'); pill.style.opacity = on2 ? 1 : 0; const small = phone(); if (on2 && lastView && lastView !== on2) { breathe(bar); wobble(on2.querySelector('svg'), 180); } lastView = on2 || lastView;
    if (small) { const L = views().filter(b => b.dataset.m !== 'compare' && b.offsetWidth), w = b => b.lastElementChild.offsetWidth + 36; if (!L.length) return; bar.style.width = L.reduce((n, b) => n + w(b), 0) + 23 + 8 + 'px'; if (on2) { let x = 4; for (const b of L) { if (b === on2) break; x += w(b); } Object.assign(pill.style, { left: x + 'px', width: w(on2) + 23 + 'px' }); } }
    else { bar.style.width = ''; if (on2) Object.assign(pill.style, { left: on2.offsetLeft + 'px', width: on2.offsetWidth + 'px' }); }
  }
  addEventListener('resize', () => requestAnimationFrame(glide));
  // when a product stands there, its small pictures wobble once, one after the other. In Flat view and Keyline the 3D view does it, once per visit
  function hello() { const p = on.product(); if (greeted === p) return; greeted = p; setTimeout(() => { if (on.product() === p) [...$('thumbs').querySelectorAll('button')].forEach((b, i) => wobble(b, i * 110)); }, 1300); }
  function wayBack() { if (back3d || mode === 'design') return; back3d = setTimeout(() => { if (mode === 'design') { back3d = 0; return; } const b = views().find(b => b.dataset.m === 'design'); wobble(b?.lastElementChild); }, 3000); }
  function lit() {
    const now = life(showing) ? showing : mode !== 'design' ? '' : free ? 'angle' : showing;                    // 3D view on the right and the photo on the left always agree
    for (const b of $('thumbs').children) b.setAttribute('aria-pressed', !beside() && b.dataset.id === now);
    $('mode').hidden = !on.live(); for (const b of views()) { if (b.dataset.m === 'compare') { b.hidden = !on.size() || !isOn('compare'); b.setAttribute('aria-pressed', beside()); } else b.setAttribute('aria-pressed', !beside() && !life(showing) && b.dataset.m === mode); } stage.classList.toggle('flat', mode === 'flat' && !life(showing)); stage.classList.toggle('is3d', in3d(showing)); stage.classList.toggle('calm', in3d(showing) && !round()); back2(); if (phone()) { for (const b of views()) b.setAttribute('aria-pressed', showing === 'angle' && b.dataset.m === mode); for (const b of $('thumbs').children) { const on2 = b.dataset.id === showing; b.setAttribute('aria-pressed', on2); if (on2 && $('thumbs').scrollWidth > $('thumbs').clientWidth) $('thumbs').scrollTo({ left: b.offsetLeft - $('thumbs').clientWidth / 2 + 24, behavior: 'smooth' }); } } for (const b of views()) b.classList.toggle('back', b.dataset.m === 'design' && !views().some(q => !q.hidden && q.getAttribute('aria-pressed') === 'true')); glide(); wayBack();          // back = a photo is open, and this button brings the 3D again
    const name = beside() || mode !== 'design' && !life(showing) ? '' : NAME[now]; if (name) $('sideName').textContent = name; $('sideName').classList.toggle('on', !!name);              // the name of the side you see, top left
  }
  // Flat view of a film that stands on its head at the back: one button turns it round
  const over = el('button', { id: 'readBack', hidden: true, onclick: () => { const v = on.viewer(); v.turnFilm(!v.turned()); back2(); } }); $('readBack')?.remove(); stage.append(over);
  function back2() { const v = on.live() && on.viewer(); over.hidden = !(v && mode === 'flat' && !life(showing) && !beside() && v.canTurn?.()); if (!over.hidden) over.textContent = v.turned() ? 'Read the front' : 'Read the back'; }
  // help for moving the product: only the first time, never again
  const words = () => `Drag to ${mode === 'flat' ? 'move' : 'turn'}, ${matchMedia('(pointer:coarse)').matches ? 'pinch' : 'scroll'} to zoom`;
  const tip = (t, stay = 4500) => { clearTimeout(tipT); if (t) $('tip').textContent = t; $('tip').classList.toggle('on', !!t); if (t) tipT = setTimeout(() => $('tip').classList.remove('on'), stay); };
  function firstTip() { if (on.level) return; if (phone()) { try { if (localStorage.getItem('packstudio-turned')) return; } catch { } return on.say('Turn it with your finger'); } try { if (localStorage.getItem('packstudio-hint')) return; localStorage.setItem('packstudio-hint', '1'); } catch { } tip(words(), 7000); }

  // ---------- pictures: one at a time, over the 3D ----------
  const near = { z: 1, x: 0, y: 0 }, place = () => { const m = k => Math.max(0, (Math.min(stage.clientWidth, stage.clientHeight) * near.z - stage[k]) / 2); near.x = Math.max(-m('clientWidth'), Math.min(m('clientWidth'), near.x)); near.y = Math.max(-m('clientHeight'), Math.min(m('clientHeight'), near.y)); $('pictures').style.transform = near.z > 1 ? `translate(${near.x}px,${near.y}px) scale(${near.z})` : ''; }, whole = () => { Object.assign(near, { z: 1, x: 0, y: 0 }); place(); };
  function put(img, small) { const old = [...$('pictures').children].filter(o => o !== img); img.className = (small ? 'small ' : '') + (life(showing) ? 'life' : ''); img.alt = `${fullName(on.product())}, ${NAME[showing]}`; img.draggable = false; $('pictures').append(img); void img.offsetWidth; img.classList.add('on'); setTimeout(() => { if (img.classList.contains('on') && img.isConnected) for (const o of old) o.remove(); }, life(showing) ? 520 : 0); }
  async function still(id, mine) { const p = on.product(), src = p.life[id] || p.pics?.[id], quick = p.thumbs[id] || p.life[id] || (id === 'angle' && p.cover); if (!got[src] && quick) put(el('img', { src: quick }), true); if (!src) return; got[src] ??= await picture(src); if (mine === turn && p === on.product()) put(got[src]); }
  async function show(id) {
    if (phone()) return slide(id);
    compare.close(true); const mine = ++turn, was = mode; showing = id; free = false; whole(); tip();
    if (in3d(id)) { if (was !== 'design') { mode = 'design'; on.setMode(mode, was === 'flat' ? on.viewer().direction(viewOf(id)) : undefined); } if (was !== 'flat') on.viewer().setView(viewOf(id)); lit(); on.shown?.(); return; }
    if (was !== 'design' && on.live()) { mode = 'design'; on.setMode(mode); } lit(); await still(id, mine);
  }
  // on a phone every picture has its place in the row; the 3D is the first
  function slide(id) {
    const was = mode, back = id === 'angle' && (showing !== 'angle' || mode !== 'design'); turn++; showing = id; free = false; rail.go(id, true);
    if (was !== 'design' && on.live()) { mode = 'design'; on.setMode(mode, was === 'flat' ? on.viewer().direction('angle') : undefined); if (was !== 'flat') on.viewer().setView('angle'); } else if (id === 'angle' && on.live()) on.viewer().setView('angle');
    lit(); if (back) nod(); on.shown?.();
  }
  const nod = () => { if (!on.level && on.live() && showing === 'angle' && mode === 'design') on.viewer().nod(); };
  function setMode(m) { if (phone()) { rail.go('angle', true); showing = 'angle'; if (m !== mode) { mode = m; on.setMode(m); } return lit(); } compare.close(true); if (life(showing)) { showing = 'angle'; turn++; } if (m === mode) return lit(); const bare = on.live() && m !== 'flat' && mode !== 'flat' && on.bare(facing(on.viewer().camera())); mode = m; on.setMode(m);
    if (bare) { showing = 'angle'; free = false; on.viewer().setView('angle'); } lit();                        // a click always shows a change: from a side with no printing it turns to the corner
  }
  for (const b of views()) b.onclick = () => { if (!phone()) inSight(); return b.dataset.m === 'compare' ? compare.open() : b.dataset.m === 'design' ? show('angle') : setMode(b.dataset.m); };            // 3D view always comes back to the same view
  let g = null; stage.addEventListener('pointerdown', e => { if (phone() || e.target.closest('button') || beside() || (in3d(showing) && !on.swipe?.())) return; g = { x: e.clientX, y: e.clientY, a: near.x, b: near.y, far: 0 }; if (near.z > 1) stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', e => { if (!g) return; g.far = Math.max(g.far, Math.hypot(e.clientX - g.x, e.clientY - g.y)); if (near.z > 1) { $('pictures').classList.add('held'); near.x = g.a + e.clientX - g.x; near.y = g.b + e.clientY - g.y; place(); } });
  stage.addEventListener('pointerup', e => { const q = g; g = null; $('pictures').classList.remove('held'); const dx = q && e.clientX - q.x; if (q && near.z === 1 && Math.abs(dx) > 40 && Math.abs(dx) > 1.5 * Math.abs(e.clientY - q.y)) { const ids = on.ids(), to = ids[(Math.max(0, ids.indexOf(showing)) + (dx < 0 ? 1 : -1) + ids.length) % ids.length]; if (to) show(to); return; } if (!q || q.far > 6 || in3d(showing)) return; if (!$('gallery').classList.contains('large')) return large(true); const r = stage.getBoundingClientRect(), k = 1.8; Object.assign(near, near.z > 1 ? { z: 1, x: 0, y: 0 } : { z: k, x: (r.left + r.width / 2 - e.clientX) * (k - 1), y: (r.top + r.height / 2 - e.clientY) * (k - 1) }); place(); });
  stage.addEventListener('pointercancel', () => { g = null; });
  const large = open => { $('gallery').classList.toggle('large', open); whole(); }; $('grow').onclick = () => large(!$('gallery').classList.contains('large'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && $('gallery').classList.contains('large')) { e.stopPropagation(); large(false); } }, true);

  compare = makeCompare($, { ...on, phone, closed: () => show('angle'), opened: lit });
  const hasCompare = () => !on.level && !!on.size() && isOn('compare');
  if (on.rail) rail = makeRail($, { flat: () => mode !== 'design', product: on.product, ids: on.ids, live: on.live, hasCompare, picture: on.picture, compare: () => compare.fresh(), level: on.level, hit: (x, y) => on.viewer().hit(x, y), finger: yes => on.viewer()?.finger(yes), tap: (id, pic) => on.tap(id, pic, free),
    seen: id => { const was = showing; showing = id; lit(); if (id === 'angle' && was !== id) nod(); }, changed: () => { compare.close(true); showing = 'angle'; mode === 'design' || on.setMode(mode = 'design'); thumbs(); if (!phone()) still('angle', ++turn); } });
  // where the product stands on this screen, kept on this device for the next time
  const fits = () => { try { return JSON.parse(localStorage.getItem('packstudio-fit')) || {}; } catch { return {}; } };
  function measure() {
    const p = on.product(), c = $('stage').querySelector('canvas:not(.bg)'); if (!p?.id || !c?.width || !on.live() || mode !== 'design' || free) return; const W = 200, H = Math.round(200 * c.height / c.width), t = document.createElement('canvas'); t.width = W; t.height = H; const x = t.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0, W, H);
    const d = x.getImageData(0, 0, W, H).data; let l = W, r = 0, u = H, b = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) { const n = (i - 3) / 4, X = n % W, Y = n / W | 0; l = Math.min(l, X); r = Math.max(r, X + 1); u = Math.min(u, Y); b = Math.max(b, Y + 1); } if (b <= u) return;
    const q = $('stage').getBoundingClientRect(), g = stage.getBoundingClientRect(), k = q.height / g.height, all = fits(); all[p.id + (phone() ? 'p' : 'c')] = { h: +((b - u) / H * k).toFixed(4), x: +(((l + r) / 2 / W * q.width + q.left - g.left) / g.width).toFixed(4), y: +(((u + b) / 2 / H * q.height + q.top - g.top) / g.height).toFixed(4) };
    // one size for the product: the 3D sets it, the pictures beside it stay within 10 percent
    if (phone()) stage.style.setProperty('--tall', Math.round(all[p.id + 'p'].h * g.height * .95) + 'px');
    try { localStorage.setItem('packstudio-fit', JSON.stringify(all)); } catch { }
  }
  // what you see now, in words, for the file name
  const seen = () => beside() ? NAME.compare : mode !== 'design' && !life(showing) ? NAME[mode] : NAME[free && in3d(showing) ? facing(on.viewer().camera()) : showing];
  if ($('one')) $('one').onclick = () => on.one(seen(), showing, beside() ? compare.picture : free || (mode !== 'design' && !life(showing)));
  return {
    thumbs, lit, show, setMode, tip, firstTip, large, still: () => still(showing, turn), mode: () => mode, showing: () => showing, plain: () => in3d(showing),
    phone, nod, hasCompare,
    compareFile: dark => compare.file(dark),
    // the product is getting ready: its picture, soft, with a line. off: the 3D comes in and turns a little
    // sharp: a finished picture of the product. It stands exactly where the 3D will stand, so nothing jumps
    soon(src, sharp, q) { const s = $('soon'), p = q || on.product(), same = () => q || on.product() === p; stage.classList.remove('ready'); s.className = 'on' + (sharp ? ' sharp' : ''); const b = document.createElement('b'), l = document.createElement('s'); b.textContent = 'Loading ' + fullName(p); s.replaceChildren(b, l); return new Promise(shown => { if (!src) return shown(); const i = new Image(); i.onerror = shown; i.onload = () => { const c = same() && s.classList.contains('on') && trim(i); if (c && s.isConnected) { s.querySelector('canvas')?.remove(); if (sharp) { const f = fits()[p.id + (phone() ? 'p' : 'c')] || { h: .68, x: .5, y: .48 }; c.style.cssText = `height:${f.h * 100}%;left:${f.x * 100}%;top:${f.y * 100}%`; } s.prepend(c); } requestAnimationFrame(() => requestAnimationFrame(shown)); }; i.src = src; }); },
    here() { stage.classList.add('ready'); $('soon').className = ''; rail?.fresh(); requestAnimationFrame(() => requestAnimationFrame(measure)); setTimeout(nod, 450); hello(); },
    onlyPicture() { $('soon').className = phone() ? 'on still' : ''; },
    turned() { if (phone()) try { localStorage.setItem('packstudio-turned', '1'); } catch { } if (!free) { free = true; lit(); } tip(); },         // you turned it by hand: no side is lit, and nothing else changes
    reset() { compare.close(true); rail?.go('angle'); showing = 'angle'; free = false; mode = 'design'; turn++; whole(); large(false); $('pictures').replaceChildren(); thumbs(); },
  };
}

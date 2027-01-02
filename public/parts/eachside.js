// VERSION v36
// eachside.js: one screen for a product with sides. The sides are small at the top, the chosen one is large below.
// It knows no product: the product brings its list of sides (label.panels in its card). A change here is a change for every product with sides.
import { placeOnSide, pictureOf, intoSheet, outOfSheet, leave, where } from './onkeyline.js';
import { canvas, loadImage } from '../artwork.js';
import { ICON } from '../icons.js';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
export const blank = pic => { const c = canvas(24, 24), g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, 24, 24); g.drawImage(pic, 0, 0, 24, 24); return g.getImageData(0, 0, 24, 24).data.every(v => v > 250); };
const white = (w, h) => { const c = canvas(w, h), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); return c; };
const kept = new Map();                                          // the pictures as you gave them, for this visit: picture id -> image

// give = { shape, sides [[number, name, needed]], start, product() for the lines, sheet() the big picture or null, parts { side: { art, at } },
//          upload(blob), fileUrl(id), choose() opens the file window, save(sheet, parts) keeps it, picked(side), state(left) }
export function eachSide(give) {
  const S = give.shape, L = S.label, size = i => L.panels[i][4] === 0 ? [L.panels[i][2], L.h] : [L.h, L.panels[i][2]], name = i => give.sides.find(q => q[0] === i)[1];
  let now = give.start, parts = { ...give.parts }, sheet = null, open = true, turn = 0, image = null, at = null, changed = false, timer = 0, saving = Promise.resolve(), begun = null; const mem = new Map();          // mem: what you did on this screen, also before it is saved
  const row = el('div', { className: 'sideRow' }), home = el('div', { className: 'room line' }), host = el('div', { className: 'sideStage' }, home);
  const cards = new Map(give.sides.map(([i, word, need]) => {
    const [w, h] = size(i), pic = canvas(w * .62, h * .62), state = el('small'), b = el('button', { className: 'sideChip', title: 'Show the ' + word.toLowerCase(), onclick: () => pick(i) }, pic, el('span', {}, el('b', { textContent: word }), state)), off = el('button', { className: 'off', innerHTML: ICON.x, title: 'Remove this picture', hidden: true, onclick: () => remove(i) }); off.setAttribute('aria-label', 'Remove the picture of the ' + word.toLowerCase());
    const card = el('div', { className: 'sideCard' }, b, off); card.ondragover = e => { e.preventDefault(); e.stopPropagation(); card.classList.add('over'); }; card.ondragleave = () => card.classList.remove('over'); card.ondrop = async e => { e.preventDefault(); e.stopPropagation(); card.classList.remove('over'); const f = e.dataTransfer.files[0]; await pick(i); if (f && open) give.take(f); };
    row.append(card); return [i, { card, b, pic, state, off, need, full: false }];
  }));
  // how the side looks at this moment, any size
  const cut = (i, k) => { const [w, h] = size(i), c = canvas(w * k, h * k), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; const W = (image.naturalWidth || image.width) * at[0], H = (image.naturalHeight || image.height) * at[0]; g.drawImage(image, (at[1] - W / 2) * k, (at[2] - H / 2) * k, W * k, H * k); return c; };
  function thumb(i, src) { const q = cards.get(i), g = q.pic.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, q.pic.width, q.pic.height); g.imageSmoothingQuality = 'high'; if (src) g.drawImage(src, 0, 0, q.pic.width, q.pic.height); q.full = !!src && !blank(q.pic); }
  function marks() {
    const left = give.sides.find(([i, , need]) => need && !cards.get(i).full);
    for (const [i, q] of cards) { q.b.setAttribute('aria-pressed', i === now); q.state.innerHTML = q.full ? ICON.tick : ''; q.state.append(q.full ? 'Done' : q.need ? 'No image yet' : 'Optional'); q.off.hidden = !q.full; q.card.classList.toggle('left', !!left && left[0] === i); }
    give.full(cards.get(now).full); give.state(give.sides.filter(([i, , need]) => need && !cards.get(i).full).map(q => q[1].toLowerCase()), left ? { side: left[0], word: left[1].toLowerCase(), here: left[0] === now } : null);
  }
  // ---------- the large one ----------
  async function load(i) {                                        // the picture as you gave it, or the side as it is in the big picture
    if (mem.has(i)) return mem.get(i); const p = parts[i]; if (p?.art) try { if (!kept.has(p.art)) { if (kept.size > 5) kept.delete(kept.keys().next().value); kept.set(p.art, await loadImage(await give.fileUrl(p.art))); } return [kept.get(p.art), p.at]; } catch (e) { console.warn(e); }
    if (!sheet || !cards.get(i).full) return [null, null]; const [w, h] = size(i), c = outOfSheet(S, i, sheet, Math.round(h * Math.min(14, (sheet.naturalWidth || sheet.width) / L.w))); return [c, [w / c.width, w / 2, h / 2]];
  }
  async function pick(i, again) {
    if (!open || i === now && !again) return; const mine = ++turn; if (!again) keep(); clearInterval(timer); leave(); now = i; image = at = null; give.picked(i); marks(); const [pic, spot] = await load(i); if (mine !== turn || !open) return; image = pic; at = spot; stand();
  }
  function stand() {
    clearInterval(timer); leave(); const [w, h] = size(now); home.animate([{ opacity: .3 }, { opacity: 1 }], 220);
    if (!image) { const word = name(now).toLowerCase(), drop = el('button', { className: 'drop', onclick: () => give.choose() }, el('b', { textContent: 'Drop the picture for the ' + word + ' here' }), el('span', { textContent: `or click to choose. SVG, PDF, JPEG or PNG. ${L.panels[now][3]}` }), ...(cards.get(now).need ? [] : [el('span', { textContent: 'Optional. It stays plain white without a picture.' })])); drop.style.aspectRatio = w + '/' + h; home.replaceChildren(el('div', { className: 'sideEmpty' }, drop)); return; }
    home.replaceChildren(); placeOnSide(give.product(), null, { home, part: now, image, at }).catch(e => console.warn(e));
    const mine = turn; at ??= where(); timer = setInterval(() => { const q = where(); if (mine !== turn || !q) return; if (q.some((v, n) => Math.abs(v - at[n]) > (n ? .02 : 1e-6))) { at = q; changed = true; thumb(now, cut(now, .62)); } }, 120);
  }
  // ---------- keeping it: only when you leave the side, and only when something changed ----------
  function keep() {
    if (!changed || !image || !at) return saving; changed = false; const i = now, pic = image, spot = [...at]; mem.set(i, [pic, spot]); const side = cut(i, S.area.w * S.scale / L.w); sheet = intoSheet(S, i, side, sheet); const mine = sheet;
    return saving = saving.then(async () => {
      let art = parts[i]?.art; if (!art || kept.get(art) !== pic) { const c = pic instanceof HTMLCanvasElement ? pic : canvas(pic.naturalWidth, pic.naturalHeight); if (c !== pic) c.getContext('2d').drawImage(pic, 0, 0); art = await give.upload(await new Promise(ok => c.toBlob(ok, 'image/webp', .95))); kept.set(art, pic); }
      parts = { ...parts, [i]: { art, at: spot } }; await give.save(mine, parts);
    });
  }
  async function remove(i) {
    await begun; if (!open) return; i === now ? changed = false : keep(); const { [i]: gone, ...rest } = parts, c = white(8, 8); parts = rest; mem.delete(i); sheet = intoSheet(S, i, c, sheet); thumb(i, null); const mine = sheet; saving = saving.then(() => give.save(mine, rest)); now = i; await pick(i, true);
  }
  return {
    host, row, now: () => now,
    start() { return begun = (async () => {
      try { sheet = await give.sheet(); } catch (e) { console.warn(e); } if (!open) return; if (sheet) for (const [i, q] of cards) thumb(i, outOfSheet(S, i, sheet, q.pic.height)); await pick(now, true);
    })(); },
    // a new picture for the side you are on: it fills the side at once, then you can move it
    async add(file) {
      await begun; const pic = await pictureOf(file); if (!open) return; const [w, h] = size(now), W = pic.naturalWidth || pic.width, H = pic.naturalHeight || pic.height; image = pic; at = [Math.max(w / W, h / H), w / 2, h / 2]; changed = true; turn++; thumb(now, cut(now, .62)); marks(); stand(); await keep();
    },
    pick, changed: () => changed, drop() { changed = false; },
    async close() { if (!open) return saving; const last = keep(); open = false; turn++; clearInterval(timer); leave(); try { await last; } catch (e) { console.warn(e); } },
  };
}

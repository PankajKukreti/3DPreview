// VERSION v34e
// client.js: the page a client opens by link. It is put together from the same pieces as your tool.
import { look, CSS, BODY, ICON, STORE_PHONE } from './page.js';
import { THEME } from '../theme/theme.js';
import { PHONE, RAIL } from '../phone/look.js';
import { makeSheet } from '../phone/sheet.js';
import { COMPUTER } from '../computer/look.js';
import { makeShell } from '../phone/shell.js';
import { makeBig } from '../phone/big.js';
import { makeChip } from '../parts/chip.js';
import { makeFeedback } from '../parts/feedback.js';
import { fullName } from '../sides.js';
import * as real from './real3d.js';
import { cut, png, asPng, asCanvas, picture } from '../pictures.js';
import { makeBackground } from '../parts/background.js';
import { makeStore, storeTab } from '../parts/onlinestore.js';
import { hidden } from '../parts.js';
import { makeGallery, inOrder, LIFE_IDS, viewOf } from '../gallery.js';
import { makeDownloads } from '../parts/downloads.js';
import { makeAbout } from '../parts/about.js';
import { makeAnswer } from '../parts/answer.js';
import { productRow } from '../parts/row.js';
import { bareSide } from '../sides.js';
import { intoView } from '../words.js';
export { picture };
const wait = ms => new Promise(r => setTimeout(r, ms)), el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; }, keyOf = p => p.group || p.id;

const open_ = url => window.open(url, '_blank');

// give = { client, designer, maker, products, answer(p), send(p, a) }. A product brings: sheet(), life {id: address}, thumbs, pics, sides, pdf()
export function mount(host, give) {
  const root = host.shadowRoot || host.attachShadow({ mode: 'open' }); root.innerHTML = `<style>${look()}</style><style>${CSS}${THEME}${COMPUTER}${storeTab ? STORE_PHONE + `@media(max-width:900px){${PHONE.match(/^#thumbs.*$/gm).join('')}}` + RAIL : PHONE + RAIL}${hidden()}</style>${BODY}`; const $ = id => root.getElementById(id);
  let now = null, live = false, viewer = null, able = null, again = 0, checkT;
  const asStore = () => !!storeTab;                                  // the store shows the same pictures as the client page, only the straight front comes first
  const ids = () => asStore() ? ['3d', 'angle', ...inOrder(now, LIFE_IDS.filter(id => now.life[id]), (now.sides || []).filter(id => live || !now.pics || now.pics[id]))] : ['angle', '3d', ...inOrder(now, LIFE_IDS.filter(id => now.life[id]), (now.sides || []).filter(id => live || !now.pics || now.pics[id]))];
  const chip = makeChip($('say')), say = t => { $('tip').classList.remove('on'); chip(t); };
  const link = () => location.origin + location.pathname + (now.id === give.products[0].id ? '' : '?p=' + now.id), all = () => [...ids(), ...(gallery.hasCompare() ? ['compare'] : [])], big = makeBig($('page'));
  const image = async id => id === 'compare' ? png(backdrop.behind(await gallery.compareFile(backdrop.isDark()))) : now.life[id] ? asPng(now.life[id]) : png(backdrop.behind(now.pics?.[id] ? await asCanvas(now.pics[id]) : cut(viewer, 2000, viewOf(id))));
  const get = makeDownloads($, { product: () => now, ids: all, image, ready: () => !!now.pics || live, client: () => give.client, chip, sheet: storeTab ? null : makeSheet($('page')), background: () => backdrop.now(), pdf: async () => { if (now.pdf) return now.pdf(); if (!live) throw new Error('Please wait a moment, then try again.'); const { savePdf } = await import('../pdf.js'); return savePdf(viewer, now, await now.sheet(), { ...give.maker, blob: true }, () => { }); } });
  const gallery = makeGallery($, { rail: true, level: asStore(), picture: async id => now.life[id] ? picture(now.life[id]) : now.pics?.[id] ? asCanvas(now.pics[id]) : live ? cut(viewer, 1000, viewOf(id)) : null, tap: (id, pic) => big(id, pic, { stage: () => $('stage'), ids, show: x => gallery.show(x), quick: x => now.life[x] || now.thumbs[x], full: async x => x === 'compare' ? png(await gallery.compareFile(true)) : now.life[x] ? asPng(now.life[x]) : png(x === 'angle' && live ? cut(viewer, 1600) : now.pics?.[x] ? await asCanvas(now.pics[x]) : cut(viewer, 1600, viewOf(x))) }), product: () => now, ids, swipe: () => false, viewer: () => viewer, live: () => live, setMode: (m, dir) => viewer.setMode(m, 'closed', dir), one: (name, id, free) => get.one(name, async () => free?.call ? png(backdrop.behind(await free())) : free ? png(backdrop.behind(cut(viewer, 2000))) : image(id)), shown: check, bare: side => bareSide(now, side), size: () => now.size, person: () => !live && now.shape === 'booth' && now.look?.person !== false, front: async () => live ? viewer.draw(1400, 1400, { view: 'front', transparent: true, person: false }) : picture(now.pics['3d']), say });
  const backdrop = makeBackground($, { viewer: () => live ? viewer : null, sheet: () => now?.sheet(), changed: () => { if (LIFE_IDS.includes(gallery.showing())) gallery.show('angle'); } });
  // the design before, and the design now, one over the other
  async function oldNew(b) { const p = now, t = b.textContent; b.disabled = true; b.textContent = 'Loading both designs…'; try { const [{ openCompare, leave }, a, c] = await Promise.all([import('../parts/oldnew.js'), asCanvas(p.old.pic), asCanvas(p.pics.angle)]); b.textContent = t; b.disabled = false; $('thumbs').addEventListener('pointerdown', leave, { once: true, capture: true }); await openCompare({ home: $('gstage'), back: true, name: fullName(p), oldImage: a, newImage: c, oldLabel: 'Version ' + p.old.version, newLabel: 'Version ' + p.version }); } catch (e) { console.warn(e); say('The two designs could not open. Please try again.'); } b.textContent = t; b.disabled = false; }
  const about = makeAbout($, { product: () => now, shape: p => p.shape, say, designer: () => give.designer, kind: p => p.kind, size: p => p.size, date: p => p.date, older: () => !!now.old && !!now.pics?.angle && !storeTab, oldNew }), answer = makeAnswer($, { product: () => now, answer: give.answer, send: give.send, say, designer: () => give.designer });
  const mail = makeFeedback($, { product: () => fullName(now), link, maker: () => give.maker || { name: give.designer }, say }), shell = storeTab ? null : makeShell($, { home: $('page'), menu: () => $('items').children.length > 1, link, title: () => fullName(now), say });
  const shop = makeStore($, { root, product: () => ({ ...now, company: give.client }), tab: p => open_(`${location.pathname}?store=${p.id}`) });
  const hooks = { onLost: () => { able = live = false; gallery.soon(now.pics?.angle || now.thumbs.angle); gallery.onlyPicture(); gallery.reset(); gallery.still(); }, onMove: () => gallery.turned() }; real.show($('stage'), hooks);

  // never an empty page: if the 3D shows nothing, it is started once more, and if that fails the picture takes its place
  const inked = () => { const c = $('stage').querySelector('canvas:not(.bg)'); if (!c?.width) return false; const t = document.createElement('canvas'); t.width = t.height = 32; const x = t.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0, 32, 32); return x.getImageData(0, 0, 32, 32).data.some((v, i) => i % 4 === 3 && v > 20); };
  function check() { clearTimeout(checkT); checkT = setTimeout(() => { if (!live || !gallery.plain() || gallery.mode() !== 'design') return; if (!$('stage').querySelector('canvas')) real.show($('stage'), hooks); if (inked()) return; live = false; gallery.lit(); gallery.still(); if (again++ < 1) bring(now); else able = false; }, 1200); }
  async function bring(p) {                                        // the 3D gets ready quietly behind the picture. If it cannot run, the pictures stay
    able ??= real.canShow(); if (!able) return gallery.onlyPicture();
    await real.use(async () => { if (p !== now) return; try { viewer = await real.start(); if (p !== now || !await real.put(p) || p !== now) return; live = true; viewer.level?.(asStore()); backdrop.apply(); gallery.here(); gallery.thumbs(); if (gallery.plain()) viewer.setView(viewOf(gallery.showing())); gallery.firstTip(); check(); } catch (e) { console.warn('3D is not available here, showing pictures', e?.message); able = false; gallery.onlyPicture(); } });
  }

  function items() {
    const m = new Map(); for (const p of give.products) m.set(keyOf(p), [...(m.get(keyOf(p)) || []), p]); $('page').classList.toggle('alone', m.size < 2);
    $('items').replaceChildren(...[...m.values()].map(list => { const on = list.includes(now), p = on ? now : list[0], b = productRow({ src: p.thumbs.angle || p.thumbs['3d'], name: p.name, lines: list.length > 1 ? [list.length + ' variants'] : [p.kind, p.size], open: () => { shell?.close(); if (!list.includes(now)) open(p); }, on }); return el('li', { className: on ? 'on' : '' }, b); })); intoView($('items').querySelector('[aria-current]'));
    const mates = give.products.filter(q => keyOf(q) === keyOf(now)); $('sizes').hidden = mates.length < 2; $('sizes').replaceChildren(...mates.map(q => { const b = el('button', { textContent: q.variant, onclick: () => q === now || open(q) }); b.setAttribute('aria-pressed', q === now); return b; }));
  }
  async function open(p) {
    answer.leave(); const first = !now; now = p; live = false; try { sessionStorage.setItem('open-' + window.CLIENT_LINK, p.id); } catch { } if (!first) { $('page').classList.add('swap'); await wait(200); if (now !== p) return; }
    items(); shell?.fresh(); mail.fill(); $('title').textContent = $('title').title = p.name; $('subtitle').textContent = [give.client, 'Version ' + p.version].filter(Boolean).join(' · '); gallery.reset(); gallery.soon(asStore() ? p.thumbs.angle || p.pics?.angle : p.pics?.angle || p.thumbs.angle, !asStore() && !!p.pics?.angle); backdrop.reset(); if (!gallery.phone()) gallery.still(); get.count(); about.fill(); answer.fill(); shop.fresh(); if (asStore()) gallery.show('3d'); if (!first) host.scrollTo({ top: 0, behavior: 'smooth' }); $('page').classList.remove('swap'); bring(p);
  }
  open(give.products.find(p => p.id === give.first) || give.products[0]);
  return {
    say,
    // a new version arrived while the page is open: it changes softly, and what the client was typing stays
    renew(list, client) { for (const p of list) { const was = give.products.find(q => q.id === p.id); if (was) Object.assign(p, { draft: was.draft, writing: was.writing }); } give.products = list; give.client = client; open(list.find(p => p.id === now?.id) || list[0]); },
  };
}
// the page a client sees when the link is off. It never looks broken, and it tells nothing about the design
export function closedPage(box, on, designer, link, tell) {
  if (on && !box.firstChild) { const mail = 'hi@pankajkukreti.com', copy = el('button', { className: 'btn mail', innerHTML: mail + ICON.copy }); copy.onclick = async () => { try { await navigator.clipboard.writeText(mail); copy.innerHTML = mail + ICON.tick; } catch { tell?.('Copy did not work here'); } setTimeout(() => { copy.innerHTML = mail + ICON.copy; }, 1800); };
    box.append(el('strong', { textContent: '404' }), el('h1', { textContent: 'Something went wrong' }), el('p', { textContent: `This page is not available right now. Please write to ${designer}.` }), copy, el('a', { className: 'btn dark', textContent: 'Ask to see it again', href: `mailto:${mail}?subject=${encodeURIComponent('Please open the design again: ' + link)}&body=${encodeURIComponent(`Hello,\n\nPlease turn the link ${link} on again. I would like to see the design.\n\nThank you`)}` })); }
  box.classList.toggle('on', on); box.inert = !on;
}

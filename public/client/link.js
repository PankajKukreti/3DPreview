// VERSION v34i
// link.js: opens the client page from a shared link, and keeps it up to date by itself.
import { keepFresh } from '../theme/fresh.js';
import { ALL_LIFE } from '../life.js';
import { mount, closedPage } from './client.js';
import { look, CSS } from './page.js';
import { THEME } from '../theme/theme.js';
import { makeLoader } from '../loader.js';
import { picture } from '../pictures.js';
import { openStore } from '../store.js';
import { storeTab } from '../parts/onlinestore.js';
// a newer version loads by itself, but never while the client is writing
keepFresh(() => { const page = [...document.querySelectorAll('*')].find(e => e.shadowRoot)?.shadowRoot; return ![...(page?.querySelectorAll('textarea') || [])].some(f => f.value.trim()); });
const host = document.createElement('div'), cover = document.createElement('div'); for (const e of [...document.body.children]) if (e.tagName !== 'SCRIPT') e.remove(); document.documentElement.className = ''; document.body.style.cssText = 'margin:0;display:block'; document.body.append(host, cover);
const root = cover.attachShadow({ mode: 'open' }); root.innerHTML = `<style>${look()}</style><style>${CSS}${THEME}:host{z-index:60}:host(.gone){opacity:0;pointer-events:none;transition:opacity var(--soft-move)}#wait{position:fixed}</style><div id="wait"></div><div id="closed"></div>`;
const loader = makeLoader(root.getElementById('wait')), closed = root.getElementById('closed'), wait = ms => new Promise(r => setTimeout(r, ms)), LIFE = ALL_LIFE;
// the product itself from the first moment: the store page knows it from the tab before, a link brings its picture and name with the page
let known = null; try { known = storeTab && JSON.parse(localStorage.getItem('packstudio-store')); } catch { }
const card = document.querySelector('meta[property="og:image"]')?.content; if (card && !known) root.getElementById('wait').style.background = '#e6e6e6';
const LOAD = known ? { src: known.src, title: 'Loading ' + known.name, key: 'link', usual: 4 } : card ? { src: card, title: 'Loading ' + document.title, key: 'link', usual: 4 } : { title: 'Loading your designs', key: 'link', usual: 4 }; loader.start(LOAD);
let LINK = window.CLIENT_LINK; const key = 'client-' + LINK; let mine = {}; try { mine = JSON.parse(localStorage.getItem(key)) || {}; } catch { }
let store = null, page = null, shown = '', sheets = {};
const asked = new URLSearchParams(location.search), WHICH = asked.get('p') || asked.get('store');                  // one link shows one product
const idOf = p => p.id + '-v' + p.version, isOff = d => !d || d.off || d.on === false;
const read = async () => { store ??= await openStore(); return store.get('shares/' + LINK + (WHICH ? '?p=' + encodeURIComponent(WHICH) : '')); };
const build = d => Promise.all(d.products.map(async p => {
  const pics = {}, life = {}; for (const k in p.pics) (LIFE.includes(k) ? life : pics)[k] = await store.fileUrl(p.pics[k]); if (pics.angle && !p.sides) pics['3d'] = pics.front || pics['3d']; const design = await store.fileUrl(p.design), pdf = p.pdf;
  return { ...p, date: p.date || p.sent, sides: p.sides || ['back', 'left', 'right', 'top'], thumbs: { ...p.thumbs }, old: p.old ? { shown: p.old.shown, pic: await store.fileUrl(p.old.pic) } : null, pics, life, sheet: () => sheets[design] ??= picture(design), pdf: pdf ? async () => (await fetch(await store.fileUrl(pdf))).blob() : null };
}));
async function show(d) {
  if (d?.moved) { LINK = d.moved; return show(await read()); }                       // the link got a better name
  if (isOff(d)) { loader.off(); cover.className = ''; closedPage(closed, true, d?.designer || 'the designer', LINK); return; }
  if (!d.products?.length) { closedPage(closed, false); cover.className = ''; if (!loader.on()) loader.start(LOAD); return; }                 // pictures still on their way
  if (shown !== d.made) {
    const list = await build(d); document.title = d.client + ' · Real 3D Preview';
    if (page) { page.renew(list, d.client); }
    else page = mount(host, { client: d.client, first: storeTab || asked.get('p') || sessionStorage.getItem('open-' + LINK), designer: d.designer, maker: d.maker, products: list, answer: p => mine[idOf(p)] || (p.status === 'approved' ? { is: 'approved', at: p.approvedOn || p.date } : null), send: async (p, a) => { if (!navigator.onLine) throw new Error('offline'); await store.set(`answers/${LINK}_${idOf(p)}`, { link: LINK, product: p.id, version: p.version, name: p.name, client: d.client, ...a }); mine = { ...mine, [idOf(p)]: a }; try { localStorage.setItem(key, JSON.stringify(mine)); } catch { } } });
    shown = d.made;
  }
  closedPage(closed, false); if (loader.on()) await loader.done(); cover.className = 'gone';
}
// your own Client page opened the store in a new tab: the product comes from that tab, and stays for a refresh
async function own() {
  let t = ''; try { t = await window.opener.storePage(); sessionStorage.setItem('own-store', t); } catch { try { t = sessionStorage.getItem('own-store'); } catch { } } if (!t) return location.replace('/');
  const d = JSON.parse(t), p = d.product, sheet = picture(p.design); page = mount(host, { ...d, first: p.id, products: [{ ...p, pics: null, pdf: null, sheet: () => sheet }], answer: () => null, send: async () => { } }); await loader.done(); cover.className = 'gone';
}
if (LINK === 'own-store') await own(); else for (let n = 0; ; n++) {                                           // looks again every few seconds: link on or off, and new versions
  let ok = false; try { await show(await read()); ok = true; } catch (e) { console.warn('Trying again', e?.message); }
  await wait(!ok ? Math.min(8000, 1000 * 1.6 ** Math.min(n, 5)) : shown ? 8000 : 3000); while (document.hidden) await wait(500);
}

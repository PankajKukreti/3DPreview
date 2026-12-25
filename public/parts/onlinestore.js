// onlinestore.js: how the product looks in an online store. It is the client page itself: same photos, same product, same buttons.
// Only the right side changes, so this page has no style of its own. The price, stars and text are dummy.
import { isOn } from '../parts.js';
import { ICON } from '../icons.js';
import { fullName } from '../sides.js';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const LOREM = ['Lorem ipsum dolor sit amet, consectetur adipiscing elit.', 'Sed do eiusmod tempor incididunt ut labore et dolore magna.', 'Ut enim ad minim veniam, quis nostrud exercitation ullamco.', 'Duis aute irure dolor in reprehenderit in voluptate velit.'];
const STAR = 'M12 2.500l2.900 6.300 6.900.800-5.100 4.700 1.400 6.800L12 17.700l-6.100 3.400 1.400-6.800L2.200 9.600l6.900-.8z';
const STARS = `<span class="stars" role="img" aria-label="4 out of 5 stars">${[1, 1, 1, 1, 0].map(on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR}" fill="${on ? '#f7b500' : '#d5dad7'}"/></svg>`).join('')}</span>`;

// on = { root (the page it lives in), product(), tab() opens it in a new tab }. ?store=id in the address means: this tab is the store page
export const storeTab = new URLSearchParams(location.search).get('store');
export function makeStore($, on) {
  const line = $('storeLine'); if (!isOn('store') || !line) { if (line) line.hidden = true; return { fresh() { } }; }
  line.firstElementChild.onclick = () => on.tab(on.product()); line.querySelector('.cardStars').innerHTML = STARS;
  if (!storeTab) return { fresh() { const yes = on.product().shape !== 'booth'; line.classList.toggle('on', yes); line.inert = !yes; const p = on.product(), src = p.thumbs?.angle || p.cover; if (src) line.querySelector('.cardPic').innerHTML = `<img src="${src}" alt="">`; } };             // a booth is not sold online, so it has no store page
  const page = $('page'), side = on.root.querySelector('aside.r'), shop = el('section', { id: 'shop' }), back = el('button', { id: 'shopBack', innerHTML: ICON.x + '<span>Close</span>', title: 'Close this tab' }); side.append(shop); $('gstage').append(back, el('div', { id: 'shopTag', textContent: 'Demo page' }));
  // the 3D page is still open in its own tab. If the browser does not close this one, it becomes the normal page
  back.onclick = () => { window.close(); setTimeout(() => location.replace(location.pathname === '/own-store' ? '/' : location.pathname), 250); };
  function fill() {
    const p = on.product(), all = $('all'), n = $('thumbs').children.length, get = el('button', { className: 'btn dark', innerHTML: `${ICON.down}<span>Download all ${n} images</span>` }), t = get.lastChild;
    get.onclick = async () => { const was = t.textContent, wait = ms => new Promise(f => setTimeout(f, ms)); if (all.disabled) return; get.disabled = true; t.textContent = 'Making your images…'; all.click(); await wait(300); while (all.disabled) await wait(200); t.textContent = was; get.disabled = false; };
    const facts = [['Brand', p.company], ['Type', p.kind], ['Size', p.size]].filter(q => q[1]).flatMap(([a, b]) => [el('dt', { textContent: a }), el('dd', { textContent: b })]);
    shop.replaceChildren(
      el('div', {}, el('h1', { textContent: fullName(p) }), el('div', { className: 'rate', innerHTML: STARS + '<span>000 ratings</span><i>Dummy</i>' })),
      el('div', { className: 'price', innerHTML: '<b>₹000</b><i>Dummy price</i>' }), el('dl', {}, ...facts),
      el('div', {}, el('h2', { textContent: 'About this item' }), el('ul', {}, ...LOREM.map(w => el('li', { textContent: w })))), el('div', { className: 'end' }, get));
  }
  return { fresh() { fill(); page.classList.add('instore'); const top = $('shopTop') || el('div', { id: 'shopTop' }); top.replaceChildren(...[...shop.firstElementChild.children].map(c => c.cloneNode(true))); $('mid').prepend(top); document.title = fullName(on.product()) + ' · Online store'; } };
}

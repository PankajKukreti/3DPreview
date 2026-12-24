// onlinestore.js: how the product would look in an online store. A demo page: only the pictures, the name and the facts are real.
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
import { NAME } from '../gallery.js';
import { isOn } from '../parts.js';
import { fullName } from '../sides.js';
const LOREM = ['Lorem ipsum dolor sit amet, consectetur adipiscing elit.', 'Sed do eiusmod tempor incididunt ut labore et dolore magna.', 'Ut enim ad minim veniam, quis nostrud exercitation ullamco.', 'Duis aute irure dolor in reprehenderit in voluptate velit.'];
const STARS = n => `<span class="stars" role="img" aria-label="${n} out of 5 stars">${[1, 2, 3, 4, 5].map(i => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6.300 6.900.800-5.100 4.700 1.400 6.800L12 17.700l-6.100 3.400 1.400-6.800L2.200 9.600l6.900-.8z" fill="${i <= n ? '#f7b500' : '#dde1de'}"/></svg>`).join('')}</span>`;
const LOOK = `
#shop{position:fixed;inset:0;z-index:33;background:#fff;color:var(--ink);overflow:auto;opacity:0;visibility:hidden;transition:opacity var(--soft-move),visibility var(--soft-move);font-size:15px;line-height:1.45}#shop.on{opacity:1;visibility:visible}#shop *{box-sizing:border-box}#shop p{margin:0}
#shop .demo{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:16px;background:#fff8e1;border-bottom:1px solid #e0ae1c;padding:8px 24px}#shop .demo span{flex:1;font-size:14px}#shop .demo button{width:auto;min-height:40px;padding:0 16px;font-weight:600}
#shop .bar{display:grid;grid-template-columns:auto minmax(0,1fr);gap:24px;align-items:center;background:var(--ink);color:#fff;padding:12px 24px}#shop .bar b{font-size:20px;letter-spacing:-.02em}#shop .find{background:#fff;color:#6b756f;border-radius:8px;padding:9px 14px;font-size:14px}
#shop .in{max-width:1400px;margin:0 auto;padding:16px 24px}#shop .crumb{font-size:13px;color:var(--soft);margin-bottom:16px}
#shop .main{display:grid;grid-template-columns:64px minmax(0,1.15fr) minmax(0,1fr) 264px;gap:24px;align-items:start}#shop .small{display:grid;gap:10px}#shop .small button{width:min(64px,calc((100dvh - 200px)/var(--n,6) - 10px));height:auto;aspect-ratio:1;min-height:0;padding:3px;border:1px solid var(--edge);border-radius:8px;background:#fff}#shop .small [aria-pressed=true]{border:2px solid var(--ink);padding:2px}#shop .small img{display:block;width:100%;height:100%;object-fit:contain;border-radius:5px}#shop .big{aspect-ratio:1;max-height:calc(100dvh - 185px);width:100%;display:grid;place-items:center;overflow:hidden}#shop .big img{max-width:100%;max-height:100%;width:100%;height:100%;object-fit:contain;transition:opacity .25s;min-height:0}
#shop h1{font-size:24px;line-height:1.25;white-space:normal;font-weight:600;margin:0}#shop h2{font-size:18px;margin:0 0 10px}#shop .by{color:var(--go);font-size:14px;margin:4px 0 8px}#shop .rate{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:14px;padding-bottom:14px;border-bottom:1px solid var(--line)}#shop .stars{display:inline-flex}#shop .stars svg{width:17px;height:17px}#shop .tag{background:#fff1c9;border-radius:6px;padding:2px 8px;font-size:13px;color:#5c4a10}
#shop .price{display:flex;align-items:baseline;flex-wrap:wrap;gap:10px;margin:14px 0 2px}#shop .price b{font-size:28px;letter-spacing:-.02em}#shop .soft{color:var(--soft);font-size:13px}#shop dl{display:grid;grid-template-columns:110px minmax(0,1fr);gap:7px 12px;margin:16px 0;padding:14px 0;border:solid var(--line);border-width:1px 0}#shop dt{font-weight:600;color:var(--ink)}#shop dd{margin:0;padding:0;text-align:left;border:0}#shop ul{margin:0;padding-left:18px;display:grid;gap:6px}
#shop .side{border:1px solid var(--edge);border-radius:12px;padding:18px;display:grid;gap:12px}#shop .side b{font-size:16px}#shop .side p{color:var(--soft);font-size:14px}#shop .side button{min-height:46px;border-radius:8px;font-weight:600}
@media(max-width:1100px){#shop .main{grid-template-columns:64px minmax(0,1fr) minmax(0,1fr)}#shop .side{grid-column:3}}
@media(max-width:800px){#shop .demo,#shop .bar{padding-left:16px;padding-right:16px}#shop .bar{grid-template-columns:auto minmax(0,1fr)}#shop .in{padding:12px 16px 40px}#shop .main{grid-template-columns:minmax(0,1fr);gap:16px}#shop .big{order:1;max-height:none}#shop .small button{width:64px}#shop .small{order:2;grid-auto-flow:column;justify-content:start;overflow:auto hidden}#shop .info{order:3}#shop .side{order:4;grid-column:auto}#shop h1{font-size:21px}}`;

// on = { root (the page it lives in), product(), ids(), image(id) an address of a large picture, closed() }
export function makeStore($, on) {
  const line = $('storeLine'); if (!isOn('store') || !line) { if (line) line.hidden = true; return { fresh() { } }; }
  const root = on.root || document.body, page = el('div', { id: 'shop' }), style = el('style', { textContent: LOOK }); page.setAttribute('role', 'dialog'); page.setAttribute('aria-label', 'Online store demo'); page.inert = true; root.append(style, page); let turn = 0, big, small; const kept = {};
  const shut = () => { if (page.inert) return; page.classList.remove('on'); page.inert = true; turn++; on.closed(); };
  async function look(id) { const mine = ++turn; for (const b of small.children) b.setAttribute('aria-pressed', b.dataset.id === id); const p = on.product(), key = p.id + p.version + id; if (!kept[key]) big.src = p.life[id] || p.thumbs[id] || ''; const src = kept[key] ??= await on.image(id); if (mine !== turn) return; big.src = src; big.alt = `${fullName(p)}, ${NAME[id]}`; }
  function open() {
    const p = on.product(), name = fullName(p), ids = on.ids();
    small = el('div', { className: 'small' }, ...ids.map(id => { const b = el('button', { title: NAME[id], onclick: () => look(id) }, el('img', { src: p.life[id] || p.thumbs[id] || '', alt: '' })); b.setAttribute('aria-label', NAME[id]); b.dataset.id = id; return b; })); big = el('img', { alt: '' }); small.style.setProperty('--n', ids.length);
    const back = el('button', { textContent: '← Back to 3D view', onclick: shut }), html = (tag, cls, inner) => el(tag, { className: cls, innerHTML: inner });
    const facts = [['Brand', p.company], ['Type', p.kind], ['Size', p.size]].filter(q => q[1]).flatMap(([a, b]) => [el('dt', { textContent: a }), el('dd', { textContent: b })]);
    const rate = html('div', 'rate', `<b>4.0</b>${STARS(4)}<span>000 ratings</span><span class="tag">Dummy</span>`), price = html('div', 'price', '<b>₹000</b><span class="tag">Dummy price</span>');
    // the one button of this page is real: it downloads the pictures
    const get = el('button', { className: 'dark', textContent: `Download all ${ids.length} images`, onclick: async () => { const all = $('all'), was = get.textContent; if (all.disabled) return; get.disabled = true; get.textContent = 'Making your images…'; all.click(); await new Promise(f => setTimeout(f, 300)); while (all.disabled) await new Promise(f => setTimeout(f, 200)); get.textContent = 'Downloaded'; await new Promise(f => setTimeout(f, 1800)); get.textContent = was; get.disabled = false; } });
    const side = el('div', { className: 'side' }, el('b', { textContent: 'Only a preview' }), el('p', { textContent: 'This shows how your product can look in an online store.' }), get);
    page.replaceChildren(el('div', { className: 'demo' }, el('span', {}, el('b', { textContent: 'Demo page. ' }), 'The pictures and the name are real. The price, stars and text are dummy.'), back),
      el('div', { className: 'bar' }, el('b', { textContent: 'Demo Store' }), el('div', { className: 'find', textContent: 'Search in Demo Store' })),
      el('div', { className: 'in' }, el('p', { className: 'crumb', textContent: 'Home  ›  Sample category  ›  ' + p.kind }), el('div', { className: 'main' }, small, el('div', { className: 'big' }, big), el('div', { className: 'info' }, el('h1', { textContent: name }), el('p', { className: 'by', textContent: 'By ' + p.company }), rate, price, el('dl', {}, ...facts), el('h2', { textContent: 'About this item' }), el('ul', {}, ...LOREM.map(t => el('li', { textContent: t })))), side)));
    page.scrollTop = 0; page.inert = false; page.classList.add('on'); back.focus({ preventScroll: true }); look(ids[0]);
  }
  addEventListener('keydown', e => { if (e.key === 'Escape' && !page.inert) { e.stopPropagation(); shut(); } }, true);
  line.firstElementChild.onclick = open;
  // a booth is not sold online, so it has no store page
  return { fresh() { const yes = on.product().shape !== 'booth'; line.classList.toggle('on', yes); line.inert = !yes; } };
}

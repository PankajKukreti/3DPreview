// products.js: the left side. One folder per client; products and folders can be dragged into any order.
import { shapeOf } from './shapes.js';
import { sizeText } from './downloads.js';
import { ICON } from './icons.js';
import { intoView } from './words.js';
import { fullName } from './sides.js';
import { isOn } from './parts.js';

const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const OTHER = 'Other products', PLAIN = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"/%3E';
const groupOf = p => shapeOf(p).group === 'booth' ? 'Booths' : 'Products';          // sorted by itself inside every folder
export const folderOf = p => p.company?.trim() || OTHER;

// ask = { products(), now(), open(p), edit(p, job), copyOf(p), remove(p), order(), setOrder(list) }
export function startProducts(ask) {
  let soft = false, opened = null, renaming = null, dragging = null;
  const live = () => ask.products().filter(p => !p.deleted).sort((a, b) => a.order - b.order);
  const folders = () => { const have = [...new Set(live().map(folderOf))], saved = ask.order().filter(f => have.includes(f)); return [...saved, ...have.filter(f => !saved.includes(f))]; };
  const inside = f => live().filter(p => folderOf(p) === f);

  // ---------- the small menu behind the three dots ----------
  const closeMenu = () => { $('menu').hidden = true; };
  function menu(at, items) {
    $('menu').replaceChildren(...items.map(([name, job, red]) => el('button', { textContent: name, className: red ? 'red' : '', onclick: () => { closeMenu(); job(); } })));
    const r = at.getBoundingClientRect(); $('menu').hidden = false; $('menu').style.left = Math.min(r.left, innerWidth - 220) + 'px'; $('menu').style.top = Math.min(r.bottom + 4, innerHeight - $('menu').offsetHeight - 8) + 'px'; $('menu').firstChild.focus();
  }
  document.addEventListener('pointerdown', e => { if (!e.target.closest('#menu') && !e.target.closest('.dots')) closeMenu(); }); addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  const dots = (name, items) => { const b = el('button', { className: 'dots', textContent: '⋯', title: 'More', onclick: e => { e.stopPropagation(); menu(b, items()); } }); b.setAttribute('aria-label', 'More for ' + name); return b; };

  function field(value, label, done) {
    const i = el('input', { value, maxLength: 60, placeholder: label }); let over = false; i.setAttribute('aria-label', label);
    const end = ok => { if (over) return; over = true; renaming = null; const v = i.value.trim(); if (ok && v && v !== value) done(v); draw(); };
    i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') end(true); if (e.key === 'Escape') end(false); }; i.onblur = () => end(true); setTimeout(() => { i.focus(); i.select(); }); return i;
  }

  // on the client page the list is only for choosing: nothing can be added, renamed or moved there
  const only = () => ask.seeing(), rename = what => { if (only()) return; renaming = what; draw(); };

  // ---------- drag and drop ----------
  function dragged(e, what) { e.draggable = true; e.ondragstart = v => { dragging = what; v.dataTransfer.effectAllowed = 'move'; v.dataTransfer.setData('text/plain', ''); v.stopPropagation(); setTimeout(() => e.classList.add('lifted')); }; e.ondragend = () => { dragging = null; draw(); }; }
  function landing(e, fits, drop) {
    const half = v => { const r = e.getBoundingClientRect(); return v.clientY > r.top + r.height / 2; }, clear = () => e.classList.remove('above', 'below', 'into');
    e.ondragover = v => { if (!dragging || !fits(dragging)) return; v.preventDefault(); v.stopPropagation(); clear(); e.classList.add(half(v) ? 'below' : 'above'); }; e.ondragleave = clear;
    e.ondrop = v => { if (!dragging || !fits(dragging)) return; v.preventDefault(); v.stopPropagation(); const d = dragging, below = half(v); dragging = null; drop(d, below); draw(); };
  }
  function place(p, target, below) {                              // put p just before or after another product
    if (p === target) return; const list = inside(folderOf(target)).filter(q => mates(q)[0] === q && q !== p && groupOf(q) === groupOf(p)); list.splice(list.indexOf(target) + (below ? 1 : 0), 0, p);
    list.forEach((q, i) => { for (const m of mates(q)) if (m.order !== i + 1) ask.edit(m, () => { m.order = i + 1; }); });
  }

  const mates = p => live().filter(q => (q.group || q.id) === (p.group || p.id)).sort((a, b) => (a.sizeAt || 0) - (b.sizeAt || 0)), leads = items => items.filter(p => mates(p)[0] === p);
  // the client's answer: only the colour of the card. Light green when approved, light yellow when a change is asked
  const told = all => { if (!isOn('answer')) return ''; const a = all.map(ask.answer); return a.includes('change') ? ' no' : a.length && a.every(x => x === 'approved') ? ' yes' : ''; }, WORDS = { '': '', ' yes': 'Approved', ' no': 'Client asked for a change' };
  // one row for a product. Its variants show below it when it is open
  function row(p) {
    const all = mates(p), many = all.length > 1, now = ask.now(), on = all.includes(now), shown = on ? now : p, says = told(all), li = el('li', { className: 'card' + (on ? ' on' : '') + says }); li.dataset.id = shown.id;
    if (renaming === p) { li.append(field(p.name, 'Product name', v => ask.rename(p, v))); return [li]; }
    const b = el('button', { className: 'item', title: WORDS[says] || (only() ? '' : 'Double-click to rename, drag to change the order'), onclick: () => { if (!on) ask.open(p); }, ondblclick: () => rename(p) }, el('img', { src: shown.thumb || PLAIN, alt: '', draggable: false }), el('span', {}, el('b', { textContent: p.name }), ...(many ? [all.length + ' variants'] : [shapeOf(p).name, sizeText(p)]).filter(Boolean).map(t => el('small', { textContent: t })))); if (on) b.setAttribute('aria-current', 'true');
    const d = dots(p.name, () => [['Rename', () => { renaming = p; draw(); }], ['Make a copy', () => ask.copyOf(p)], ...(leads(live()).length > 1 ? [[many ? 'Delete with all variants' : 'Delete', () => ask.remove(p), 1]] : [])]);
    li.append(b); if (!only()) { li.append(d); dragged(li, p); } landing(li, x => x.id && groupOf(x) === groupOf(p) && folderOf(x) === folderOf(p), (x, below) => place(x, p, below)); if (!on || (only() && !many)) return [li];
    const kids = el('li', { className: 'sizes' + says }, ...(many ? all : []).flatMap(q => {
      if (renaming === q.id) return field(q.variant, 'Variant', v => ask.edit(q, () => { q.variant = v; }));
      const s = el('button', { textContent: q.variant, title: only() ? '' : 'Double-click to rename', onclick: () => { if (q !== ask.now()) ask.open(q); }, ondblclick: () => rename(q.id) }); s.setAttribute('aria-pressed', q === now); return s; }), ...(only() ? [] : [el('button', { className: 'plus', textContent: '+ Add variant', onclick: () => ask.addSize(shown) })]), ...(many && !only() ? [dots('this variant', () => [['Rename this variant', () => { renaming = shown.id; draw(); }], ['Delete this variant', () => ask.remove(shown, true), 1]])] : []));
    return [li, kids];
  }
  // the client page: only small round pictures, a thin line between clients. The name shows when you point at one
  const wideRow = () => { const b = el('button', { className: 'wideGo', innerHTML: ICON.more }), say = () => { const on = document.body.classList.contains('wide'); b.setAttribute('aria-expanded', on); b.title = on ? 'Show only pictures' : 'Show full names'; b.setAttribute('aria-label', b.title); }; b.onclick = () => { document.body.classList.toggle('wide'); say(); }; say(); return el('li', { className: 'wideRow' }, b); };
  function circles() {
    const now = ask.now(); $('list').replaceChildren(wideRow(), ...folders().flatMap((f, n) => [...(n ? [el('li', { className: 'between' })] : []), ...inside(f).map(p => {
      const says = told([p]), b = el('button', { className: 'round' + says, title: [fullName(p), f, WORDS[says]].filter(Boolean).join(' · '), onclick: () => p !== ask.now() && ask.open(p) }, el('img', { src: p.thumb || PLAIN, alt: '', draggable: false }), el('span', {}, fullName(p), el('small', { textContent: f }))); b.dataset.id = p.id; b.setAttribute('aria-label', b.title); if (p === now) b.setAttribute('aria-current', 'true'); return el('li', {}, b); })])); intoView($('list').querySelector('[aria-current]'));
  }
  // on a phone: the client as a heading, one line for each product. The three dots stand only at the open one, on Edit
  function lines() {
    const now = ask.now(); $('list').replaceChildren(...folders().flatMap(f => [el('li', { className: 'head2', textContent: f }), ...inside(f).map(p => {
      const li = el('li'), many = mates(p).length > 1; if (renaming === p) { li.append(field(p.name, 'Product name', v => ask.rename(p, v))); return li; }
      const b = el('button', { className: 'line', onclick: () => ask.open(p) }, el('img', { src: p.thumb || PLAIN, alt: '' }), el('span', { textContent: fullName(p) })); b.dataset.id = p.id; li.append(b);
      if (p === now) { b.setAttribute('aria-current', 'true'); if (!only()) li.append(dots(p.name, () => [['Rename', () => { renaming = p; draw(); }], ['Add variant', () => ask.addSize(p)], ['Make a copy', () => ask.copyOf(p)], ...(leads(live()).length > 1 ? [[many ? 'Delete with all variants' : 'Delete', () => ask.remove(p), 1]] : [])])); } return li; })]));
  }
  matchMedia('(max-width:900px)').addEventListener('change', () => draw());
  function draw() {
    if (dragging || !ask.now()) return; if (innerWidth <= 900) return lines(); if (only()) return circles(); const all = folders(), gone = ask.products().filter(p => p.deleted); opened ??= folderOf(ask.now());
    $('list').replaceChildren(...all.map(f => {
      const items = inside(f), open = f === opened, box = el('li', { className: 'folder' + (open ? ' open' : told(items) === ' no' ? ' no' : '') });
      if (renaming === f) box.append(field(f, 'Folder name', v => { const list = all.map(q => q === f ? v : q); items.forEach(p => ask.edit(p, () => { p.company = v; })); opened = v; ask.setOrder(list); }));
      else {
        const head = el('div', { className: 'head' }), b = el('button', { className: 'fold', onclick: () => { opened = open ? '' : f; soft = !open; draw(); soft = false; }, ondblclick: () => f !== OTHER && rename(f) }, el('span', { className: 'arrow' }), el('b', { textContent: f }), el('small', { textContent: leads(items).length })); b.setAttribute('aria-expanded', open); head.dataset.f = f;
        head.append(b); if (f !== OTHER && !only()) head.append(dots(f, () => [['Rename folder', () => { renaming = f; draw(); }]]));
        if (!only()) dragged(head, { folder: f }); landing(head, x => x.folder && x.folder !== f, (x, below) => { { const list = all.filter(q => q !== x.folder); list.splice(list.indexOf(f) + (below ? 1 : 0), 0, x.folder); ask.setOrder(list); } });
        box.append(head);
      }
      if (open) { const groups = ['Products', 'Booths'].map(g => [g, leads(items).filter(p => groupOf(p) === g)]).filter(g => g[1].length), named = groups.some(g => g[0] === 'Booths'); box.append(el('ul', { className: soft ? 'soft' : '' }, ...groups.flatMap(([g, list]) => [...(named ? [el('li', { className: 'group', textContent: g })] : []), ...list.flatMap(row)]))); } return box;
    }));
    $('gone').classList.toggle('hide', !gone.length);
    $('goneList').replaceChildren(...gone.map(p => el('div', {}, el('span', { textContent: fullName(p) }), el('button', { className: 'link', textContent: 'Bring back', onclick: () => { ask.edit(p, () => { p.deleted = false; }); draw(); } }))));
  }
  return { draw, folders: () => folders().filter(f => f !== OTHER), reveal: p => { opened = folderOf(p); }, folder: () => opened && opened !== OTHER ? opened : '', thumb: p => { const i = $('list').querySelector(`[data-id="${p.id}"] img`); if (i) i.src = p.thumb; } };
}

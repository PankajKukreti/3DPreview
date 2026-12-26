// VERSION v34d
// share.js: one link for each client, kept up to date by itself. Sharing starts with the product you have open.
// Pictures are made with the second 3D, so your tool stays free. A link always shows the last complete version.
import { layer, back } from '../phone/back.js';
import { toBlob, canvas } from '../artwork.js';
import { savePdf } from '../pdf.js';
import { ALL_LIFE } from '../life.js';
import { ICON } from '../icons.js';
import * as real from '../client/real3d.js';
import { cut, asCanvas } from '../pictures.js';
import { viewOf } from '../gallery.js';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
// a link people can read: the first word of the client, and six random numbers so nobody can guess it
const plainText = s => String(s || '').normalize('NFKD').toLowerCase().replace(/[^a-z0-9 ]+/g, '');
const nameLink = client => (plainText(client).trim().split(/ +/)[0] || 'design').slice(0, 16) + '-' + (100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000);
const linkOf = id => location.origin + '/' + id;
// the same text for the same settings, in whatever order they were saved
const steady = v => Array.isArray(v) ? '[' + v.map(steady) + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().filter(k => v[k] !== undefined && v[k] !== null && v[k] !== '').map(k => k + ':' + steady(v[k])) + '}' : String(v);

const wait = ms => new Promise(r => setTimeout(r, ms));

// ask also: loader (over the product), draw() the list, seeing() true while you look at the client's side
export function startShare(ask) {
  let shares = null, timer = 0, working = null, fresh = false, tries = 0, sharing = false; const $ = id => document.getElementById(id);
  const all = () => ask.products(), mine = c => all().filter(p => p.company === c).sort((a, b) => a.order - b.order || (a.sizeAt || 0) - (b.sizeAt || 0));
  const wants = s => s.want || (s.products || []).map(p => p.id), picked = s => all().filter(p => wants(s).includes(p.id)).sort((a, b) => a.order - b.order || (a.sizeAt || 0) - (b.sizeAt || 0));
  const newest = L => L.filter(s => !s.off && !s.moved && s.id).sort((a, b) => a.made < b.made ? 1 : -1)[0];
  const shareOf = c => shares && (newest(shares.filter(s => s.client === c)) || newest(shares.filter(s => mine(c).some(p => wants(s).includes(p.id)) && !all().some(p => p.company === s.client))));      // the client's folder may have a new name
  const isOn = s => s && s.on !== false;
  // what the client would notice. The background you try out is not part of it
  const mark = p => { const { background, pose, fold, ...look } = ask.lookOf(p), t = steady([p.name, p.variant, p.group, p.version, p.art, p.adjust, p.booth, p.width, look, ask.lifeOf(p), p.whatChanged, p.status, p.approvedBy, p.company, ...(p.history?.[0]?.art ? ['old and new'] : [])]); let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return 'b' + h.toString(36) + t.length; };
  const late = s => { const L = picked(s), have = s.products || []; return L.length !== have.length || L.some((p, i) => have[i].id !== p.id || have[i].mark !== mark(p) || !have[i].card); };
  const plain = p => ({ areas: p.areas, logo: p.logo, id: p.id, group: p.group || '', variant: p.variant || '', shape: p.shape || 'box', name: p.name, company: p.company, kind: ask.shape(p).name, version: p.version, date: new Date(p.at || Date.now()).toISOString(), size: ask.size(p), changed: p.whatChanged || '', whatChanged: p.whatChanged || '', width: p.width || 0, px: p.px || 0, adjust: p.adjust, booth: p.booth || null, look: { ...ask.lookOf(p), background: { colour: '#e6e6e6' } }, status: p.status || 'sent', approvedBy: p.approvedBy || '', approvedOn: p.approvedOn || '', sides: p.sides || null });
  const forReal = p => ({ ...p, look: ask.lookOf(p), sheet: () => ask.sheetOf(p) });

  // the picture WhatsApp shows with the link: small, on the soft grey
  const cardOf = async pic => { const c = canvas(800, 800), g = c.getContext('2d'); g.fillStyle = '#e6e6e6'; g.fillRect(0, 0, 800, 800); g.imageSmoothingQuality = 'high'; g.drawImage(pic, 0, 0, 800, 800); return ask.store().upload(await toBlob(c, 'image/jpeg', .86)); };
  async function pack(p, had, tick) {                              // everything the client's page needs for one product
    const m = mark(p), store = ask.store(); p.sides = await ask.sides(p); const v = await real.start(); let old = null; const h = p.history?.find(q => q.art && q.version < p.version); if (h) try { await real.put({ ...forReal(p), adjust: h.adjust || p.adjust, booth: h.booth || p.booth, sheet: () => ask.sheetOf({ art: h.art, name: p.name }) }); old = { version: h.version, pic: await store.upload(await toBlob(cut(v, 1600, 'angle'), 'image/webp', .95)) }; } catch (e) { console.warn('No old design for the client', e?.message); } await real.put(forReal(p)); const pics = {}, small = {}, files = [], doc = plain(p), ids = ['3d', 'angle', ...p.sides], have = ask.lifeOf(p);
    for (const id of ids) { await wait(60); const c = cut(v, 1600, viewOf(id)); const t = canvas(180, 180), g = t.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, 180, 180); small[id] = t.toDataURL('image/webp', .8); files.push(toBlob(c, 'image/webp', .95).then(b => store.upload(b)).then(f => { pics[id] = f; tick(1 / (ids.length + 2)); })); }
    for (const q of ALL_LIFE.map(id => ({ id }))) if (have[q.id]) { if (have[q.id][0] !== '@') pics[q.id] = have[q.id]; else { const i = new Image(); i.src = await ask.fileUrl(have[q.id]); await i.decode(); const c = canvas(i.naturalWidth, i.naturalHeight); c.getContext('2d').drawImage(i, 0, 0); files.push(toBlob(c, 'image/jpeg', .92).then(b => store.upload(b)).then(f => { pics[q.id] = f; })); } }
    const card = await cardOf(cut(v, 800, viewOf('angle'))); let design = had?.design; const from = p.art || 'first';
    if (!design || had.from !== from) { const s = await ask.sheetOf(p), k = Math.min(1, (p.shape === 'drum' ? 6000 : 4096) / s.width, Math.sqrt(14.5e6 / (s.width * s.height))), c = canvas(s.width * k, s.height * k), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, c.width, c.height); design = await store.upload(await toBlob(c, 'image/webp', .9)); }
    tick(1 / (ids.length + 2)); const pdf = window.LIVE ? await store.upload(await savePdf(v, p, await ask.sheetOf(p), { ...ask.maker(), blob: true }, () => { })) : null; await Promise.all(files); tick(1 / (ids.length + 2));
    return JSON.parse(JSON.stringify({ ...doc, sides: p.sides, mark: m, from, design, card, old, pics, thumbs: small, pdf }));
  }
  const save = async (id, change) => { const s = { ...shares.find(q => q.id === id), ...change }, { id: _, ...doc } = s; await ask.store().set('shares/' + id, JSON.parse(JSON.stringify(doc))); shares = shares.map(q => q.id === id ? s : q); };

  // ---------- the link follows your work by itself ----------
  const later = (ms = 5000) => { clearTimeout(timer); timer = setTimeout(sync, ms); }, client = () => ask.now()?.company, groupOf = p => all().filter(q => (q.group || q.id) === (p.group || p.id));
  async function sync() {
    clearTimeout(timer); if (working || !shares) return; if (ask.busy()) return later(1500);
    const s = [...new Set(all().map(p => p.company))].map(shareOf).find(q => isOn(q) && wants(q).length && late(q)); if (!s) return box();
    working = s.id; const list = picked(s), todo = list.filter(p => !(s.products || []).some(q => q.id === p.id && q.mark === mark(p))), first = fresh; let good = false, part = 0; fresh = false;
    if (first) ask.loader.start({ src: todo[0]?.thumb, title: 'Updating the link', key: 'share', usual: 8 * Math.max(1, todo.length) });
    try {
      await real.use(async () => {
        const out = []; for (const p of list) { const had = (s.products || []).find(q => q.id === p.id); if (had && had.mark === mark(p)) out.push(had.card ? had : { ...had, card: await cardOf(await asCanvas(await ask.store().fileUrl(had.pics.angle))) }); else out.push(await pack(p, had, n => { part += n / todo.length; if (first) ask.loader.step(part * .95); })); }
        const m = ask.maker(), name = list[0]?.company || s.client; await save(s.id, { client: name, designer: m.name, maker: { name: m.name, site: m.site }, products: out, want: wants(shares.find(q => q.id === s.id)), made: new Date().toISOString() });
      }); good = true; tries = 0;
    } catch (e) { console.warn('The link waits', e); tries++; }
    working = null; if (first) { if (good) await ask.loader.done('Link copied. Ready to send', 1300); else { ask.loader.off(); ask.say('The internet is slow. It will try again by itself.'); } } box(); later(good ? 800 : Math.min(60000, 5000 * 2 ** tries));
  }
  // it starts with the product you have open, with all its variants. Two clients never share one link
  async function share(quiet) {
    if (sharing || !shares || shareOf(client())) return; sharing = true; const c = client(), list = groupOf(ask.now()), m = ask.maker(); let id; do id = nameLink(c); while (shares.some(s => s.id === id)); if (!quiet) copy(linkOf(id));
    const doc = { client: c, designer: m.name, maker: { name: m.name, site: m.site }, on: true, since: new Date().toISOString(), made: new Date().toISOString(), want: list.map(p => p.id), products: [] }; shares = [{ ...doc, id }, ...shares]; fresh = quiet !== true; sharing = false; box(true);
    try { await ask.store().set('shares/' + id, doc); } catch { } sync();
  }
  // the phone's share icon: the address is known at once, the pictures follow quietly
  function link() {
    if (!shares) { ask.say('One moment, please try again'); return ''; } const p = ask.now(); let s = shareOf(client());
    if (!s) { share(true); s = shareOf(client()); } else if (!groupOf(p).some(q => wants(s).includes(q.id))) pick(groupOf(p), true); if (!s) return '';
    if (!isOn(s)) { shares = shares.map(q => q.id === s.id ? { ...q, on: true } : q); save(s.id, { on: true }).catch(() => { }).then(sync); box(); }
    return linkOf(s.id) + (picked(s)[0]?.id === p.id ? '' : '?p=' + p.id);
  }
  async function copy(text) { try { await navigator.clipboard.writeText(text); } catch { const a = el('input', { value: text }); document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); if (!ok) return false; } return true; }

  // ---------- the share part. Only you see it, and only when it has something to show ----------
  // The window in the middle. Opening it for a new client makes the link, so there is nothing to press first
  const win = $('shareWin'), shut = () => { win.classList.remove('on'); win.inert = true; };
  function open() { if (!ask.now()) return; if (!shares) return ask.say('One moment, please try again'); if (!shareOf(client())) share(true); box(); win.inert = false; win.classList.add('on'); layer(shut); setTimeout(() => $('share').querySelector('.copyLink')?.focus(), 60); }
  const closeIt = () => { if (win.classList.contains('on')) back(); };
  win.onclick = e => { if (e.target === win) closeIt(); }; addEventListener('keydown', e => { if (e.key === 'Escape' && win.classList.contains('on')) { e.stopPropagation(); closeIt(); } }, true);
  for (const id of ['shareTop', 'shareRow']) $(id).onclick = open;
  function box() {
    const b = $('share'); ask.draw(); if (!ask.now()) return; const s = shareOf(client()), now = ask.now(); if (!s) return;
    const on = isOn(s), sw = el('input', { type: 'checkbox', className: 'sw', checked: on, title: on ? 'Link is on' : 'Link is off' }), url = linkOf(s.id), short = url.replace(/^https?:\/\//, ''), code = el('button', { className: 'copyLink', innerHTML: ICON.copy + 'Copy link' });
    sw.onchange = () => { const to = sw.checked, put = v => { shares = shares.map(q => q.id === s.id ? { ...q, on: v } : q); box(); }; put(to); ask.say(to ? 'Your client can see the page again.' : 'The page closes for your client in a few seconds.'); save(s.id, { on: to }).catch(() => { put(!to); ask.say('This could not be saved. Please try again.'); }).then(sync); };
    code.onclick = async () => { const ok = await copy(linkOf(s.id)); ok ? ask.chip('Link copied ✓', { sub: short }) : ask.say('Copy did not work here'); };
    const link2 = more => el('a', { href: url, target: '_blank', rel: 'noopener', ...more }), go = link2({ className: 'openLink', innerHTML: ICON.out + 'Open link' });
    const x = el('button', { innerHTML: ICON.x, onclick: closeIt }); x.setAttribute('aria-label', 'Close'); const ready = (s.products || []).length > 0;
    b.replaceChildren(el('div', { className: 'shareHead' }, el('h2', { textContent: 'Share with ' + (client() || 'your client') }), x), ...allOf(s), el('label', { className: 'linkOn' }, el('b', { textContent: 'Client link' }), sw), ...(on ? [link2({ className: 'address', textContent: short }), el('div', { className: 'linkRow' }, code, go), ...(ready ? [] : [el('p', { className: 'note', textContent: 'The pictures are getting ready. You can copy the link now.' })])] : [el('p', { className: 'note', textContent: 'The link is off. Your client cannot see the page.' })]));
  }
  // a client with several products: tick exactly the ones this link shows. One always stays; the switch closes the whole link
  function allOf(s) {
    const every = [...new Map(mine(client()).map(p => [p.group || p.id, p])).values()], isIn = p => groupOf(p).some(q => wants(s).includes(q.id)); if (every.length < 2) return [];
    return [el('div', { className: 'inLink' }, el('b', { textContent: 'Products in this link' }), ...every.map(p => { const t = el('input', { type: 'checkbox', checked: isIn(p) }); t.onchange = () => { if (!t.checked && every.filter(isIn).length < 2) { t.checked = true; return ask.say('One product has to stay. Use the switch to close the link.'); } pick(groupOf(p), t.checked); }; return el('label', {}, t, el('img', { src: p.thumb || `shape-${p.shape || 'box'}.jpg`, alt: '' }), el('span', { textContent: p.name })); }))];
  }
  let pickT; function pick(list, on) { const s = shareOf(client()); if (!s) return; const w = new Set(wants(s)); for (const p of list) on ? w.add(p.id) : w.delete(p.id); shares = shares.map(q => q.id === s.id ? { ...q, want: [...w] } : q); box(); clearTimeout(pickT); pickT = setTimeout(() => save(s.id, {}).catch(() => { }).then(sync), 1200); }
  // longer links made before get a short one. The old address leads to the new one
  async function rename() {
    for (const c of new Set(all().map(p => p.company))) { const s = shareOf(c); if (!s || /-\d{6}$/.test(s.id)) continue; const id = nameLink(c), { id: old, ...doc } = s;
      try { await ask.store().set('shares/' + id, JSON.parse(JSON.stringify(doc))); await ask.store().set('shares/' + old, { moved: id, made: s.made || '' }); shares = [{ ...doc, id }, ...shares.filter(q => q.id !== old)]; } catch (e) { console.warn('The link keeps its old name', e); } }
  }
  let loading = null; const load = () => loading ??= ask.store().all('shares').then(async a => { shares = a; await rename(); }).catch(() => { loading = null; });
  return {
    plain, link, open, address: () => { const s = shareOf(client()); return s && isOn(s) ? linkOf(s.id) : ''; },
    touched: () => later(), working: () => !!working, box, start: () => load().then(() => { box(); later(6000); }),
    // a new variant of a shared product is shared too
    joined(p) { const s = shareOf(p.company); if (s && picked(s).some(q => (q.group || q.id) === p.group)) { shares = shares.map(q => q.id === s.id ? { ...q, want: [...wants(s), p.id] } : q); later(1500); } },
  };
}

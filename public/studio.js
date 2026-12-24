// studio.js: joins the screen to the box. One product is open at a time and every change saves itself.
import { note, say, quiet, crash, Friendly } from './report.js';
import { createViewer, DEFAULT_LOOK } from './viewer.js';
import { READY, GRADIENTS, styleOf, placeOf, paintBackground, kindOf, designGradients } from './backgrounds.js';
import { VERSIONS, VERSION, NEXT } from './history.js';
import { openStore } from './store.js';
import { canvas, loadImage, readDesign, toBlob, wrap, nameParts } from './artwork.js';
import { saveFile, fileName, sizeText, clear } from './downloads.js';
import { cut, png, asPng } from './pictures.js';
import { makeGallery, LIFE_IDS, viewOf } from './gallery.js';
import { makeDownloads, makePanel, PANEL, longDate } from './panel.js';
import { ICON } from './icons.js';
import { savePdf } from './pdf.js';
import { startProducts, folderOf } from './products.js';
import { lightDial } from './studiolight.js';
import { SHADOWS } from './shadow.js';
import { shapeOf } from './shapes.js';
import { K } from './panels.js';
import { keylineSvg } from './keyline.js';
import { startPicker } from './picker.js';
import { MATERIALS } from './materials.js';
import { BOOTH as BOOTH_SIZE } from './booth.js';
import { LIFE } from './life.js';
import { startProductWindow, smallOf } from './product.js';
import { makeLoader } from './loader.js';
import { makeBackup, readBackup, putBack } from './backup.js';
import { sidesOf, fullName, bareSide } from './sides.js';
import { startShare } from './share.js';
startPicker();

const $ = id => document.getElementById(id), copy = o => structuredClone(o);
const press = (box, on) => { for (const b of $(box).querySelectorAll('button')) b.setAttribute('aria-pressed', b === on); };
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const pause = ms => new Promise(r => setTimeout(r, ms));

const FIRST = { name: '', company: '', version: 1, width: 0, file: '', art: '', order: 0, look: DEFAULT_LOOK, adjust: { dx: 0, dy: 0, scale: 100 }, shape: 'box', thumb: '', thumbV: 0 };
const READY_MADE = {};                                             // online the tool starts empty: your products come from your backup
const madeFrom = p => READY_MADE[p.id] || READY_MADE[p.from];
const MAKER = { name: 'Pankaj Kukreti', site: 'pankajkukreti.com' };
let share = null, store, state = {}, products = [], now = null, sheet = null, photo = null, busy = false;
let viewer;
const sheets = {};                                                // designs already opened, by file id

// ---------- one job at a time, with progress in one place ----------
async function run(text, job, opening) {                          // opening = the loading screen says it, not the small message
  if (busy) return; busy = true; note(text); if (!opening) say(text, true); lock();
  let done = false;
  try { await pause(40); const tip = await job(); done = true; tip ? say(tip) : quiet(); }
  catch (e) { if (loader.on()) loader.fail(e instanceof Friendly ? e.message : 'It could not open this time.'); e instanceof Friendly ? say(e.message) : crash(e, () => run(text, job, opening)); }
  busy = false; lock(); return done;
}
const lock = () => { for (const id of ['add', 'client', 'update', 'agree', 'all', 'pdf', 'one']) $(id).disabled = busy || (!now && id !== 'add'); };

// ---------- autosave ----------
const dirty = new Set(); let saving = null, timer;
const savedText = () => '';                                       // it speaks only while saving, or when something is wrong
function changed(p = now, picture = true) { p.stale ||= picture; dirty.add(p); $('saved').textContent = 'Saving…'; clearTimeout(timer); timer = setTimeout(flush, 900); share?.touched(); }
let paused = false; function flush() { if (paused) return Promise.resolve(); return saving ??= write().finally(() => { saving = null; if (dirty.size) { clearTimeout(timer); timer = setTimeout(flush, 900); } }); }
async function write() {
  for (const p of [...dirty]) {
    dirty.delete(p);
    if (p.stale && p === now && !busy) picture(p);
    const { id, stale, ...doc } = p;
    try { await store.save(id, JSON.parse(JSON.stringify(doc))); }
    catch (e) { dirty.add(p); note('save failed ' + (e?.code || e?.message)); $('saved').textContent = e?.code === 'quota_exceeded' ? 'Storage is full' : 'Not saved yet, trying again'; await pause(5000); return; }
  }
  if (!dirty.size) $('saved').textContent = savedText();
}
addEventListener('visibilitychange', () => { if (document.hidden && dirty.size) flush(); });
addEventListener('beforeunload', e => { if (!paused && (dirty.size || saving || busy || share?.working())) { flush(); e.preventDefault(); e.returnValue = ''; } });   // closing too early asks first

function picture(p) { p.stale = false; p.thumb = viewer.draw(300, 300, { view: 'angle', kind: 'none', person: false, background: { colour: '#ffffff' } }).toDataURL('image/jpeg', .85); p.thumbV = 3; list.thumb(p); lastSeen(p); if (p === now) sideImages(true); }

// ---------- undo ----------
let past = [], held = null;
const keep = () => copy({ name: now.name, company: now.company, version: now.version, width: now.width, file: now.file, art: now.art, look: now.look, clientLook: now.clientLook || null, adjust: now.adjust, status: now.status || 'sent', whatChanged: now.whatChanged || '', px: now.px || 0, booth: now.booth || null, approvedBy: now.approvedBy || '', approvedOn: now.approvedOn || '', variant: now.variant || '', life: now.life || null, lifeFor: now.lifeFor || {}, history: now.history || [], soft: now.soft || '', words: now.words || [] });
function change(job, picture = true, name = 'Changed') {                            // every edit passes through here
  const before = held || keep(); clearTimeout(change.t); held = before; job();
  change.t = setTimeout(() => { held = null; }, 600);             // typing or dragging a colour counts as one step
  if (past[past.length - 1] !== before) { past.push(before); if (past.length > 40) past.shift(); }
  now.at = Date.now(); changed(now, picture); lock(); fillTry(); if (name) offerUndo(name);
}
// after a change, a small bar offers Undo for four seconds. Ctrl + Z goes on working after that
let undoT; const undoOff = () => { clearTimeout(undoT); $('undoBar').classList.remove('on'); $('undoBar').inert = true; }, undoWait = () => { clearTimeout(undoT); undoT = setTimeout(undoOff, 4000); };
function offerUndo(name) { $('undoWhat').textContent = name; $('undoBar').inert = false; $('undoBar').classList.add('on'); undoWait(); }
$('undoBar').onpointerenter = () => clearTimeout(undoT); $('undoBar').onpointerleave = undoWait;
const undo = () => { const p = past.pop(); undoOff(); if (!p || busy) return; held = null; run('Going back one step…', async () => { const name = now.name; Object.assign(now, copy(p)); now.at = Date.now(); if (name !== now.name) for (const q of whole(now)) if (q !== now) { q.name = now.name; changed(q, false); } await show(false); changed(); }); };
$('undoGo').onclick = undo;
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !/^(text|number|)$/.test(e.target.type ?? 'x') && !e.target.isContentEditable) { e.preventDefault(); if (!win?.isOpen()) undo(); } });

// ---------- showing a product ----------
async function getSheet(p) {
  const first = '', key = p.art; if (!key) throw new Friendly('The design of ' + p.name + ' is missing. Please add it again with Update design.');
  if (!sheets[key]) { for (const k in sheets) if (Object.keys(sheets).length > 2) delete sheets[k]; sheets[key] = await loadImage(p.art ? await store.fileUrl(p.art) : first); }
  return sheets[key];
}
// the sides that have a design on them, worked out once for each design
async function sides(p) { const key = JSON.stringify([p.art || '', p.adjust, p.look.base]); if (p.sides && p.sidesOf === key) return p.sides; p.sides = sidesOf({ ...p }, await getSheet(p)); p.sidesOf = key; return p.sides; }
async function show(moveCamera = true) {
  const p = now; sheet = await getSheet(p); photo = p.look.background.asset ? await loadImage(await store.fileUrl(p.look.background.asset)) : null;
  $('stage').classList.add('away'); await pause(280);
  viewer.setShape(p.shape || 'box', p.booth); await wrap(viewer, shapeOf(p), sheet, p.adjust, p.look.base);
  viewer.setWidth(p.width); viewer.restore(copy(seeing ? lookOf(p) : p.look), photo, moveCamera || p.mode === 'flat' ? null : viewer.camera(), p.mode); await sides(p);
  const L = shapeOf(p).label, px = p.px || sheet.width; viewer.setDetail(shapeOf(p).units ? px / (.04 * (2 * (p.booth?.d || 15) + (p.booth?.w || 32))) : L ? px * 100 / L.w : px / shapeOf(p).area.w / K);
  nameParts(viewer, p.shape || 'box', shapeOf(p), p); await makeCard(p); if (moveCamera) gallery.reset(); fill(); $('stage').classList.remove('away');
}
// what the middle and the client's panel show: the real-life pictures and a small image of every side
let card = null; const small = {};
async function makeCard(p) { const have = lifeOf(p), life = {}; for (const id of LIFE_IDS) if (have[id]) try { life[id] = await fileUrl(have[id]); } catch { } card = { id: p.id, name: p.name, variant: p.variant, version: p.version, whatChanged: p.whatChanged, life, cover: p.thumb, thumbs: small[p.id] ??= {}, sides: p.sides }; }
const clientIds = () => ['3d', ...LIFE_IDS.filter(id => card.life[id]), 'angle', ...(card.sides || [])], ids = clientIds;
let imagesT; function sideImages(again) {
  clearTimeout(imagesT); imagesT = setTimeout(async () => { const p = now, mine = card; let first = !again; for (const id of ['3d', 'angle', ...(mine.sides || [])]) { if (mine.thumbs[id] && !again) continue; while (viewer.moving() && p === now) await pause(120); if (p !== now || mine !== card) return; mine.thumbs[id] = cut(viewer, 180, viewOf(id)).toDataURL('image/webp', .85); gallery.thumbs(); await pause(40); }
    if (p === now && mine === card && !viewer.moving()) { mine.story = null; storyOf(); } }, 250);
}
const remember = more => { state = { ...state, ...more }; return store.saveState(state); };
const lastSeen = p => { try { localStorage.setItem('packstudio-last', JSON.stringify({ name: p.name, thumb: p.thumb })); } catch { } };
const loader = makeLoader($('load'));
function loading(p) {                                             // it ends only when the 3D is ready
  let was = null; if (!p) try { was = JSON.parse(localStorage.getItem('packstudio-last')); } catch { }
  loader.start({ src: p?.thumb, title: p ? p.title || 'Opening ' + fullName(p) : was ? 'Opening ' + was.name : 'Opening your products', key: ready ? p?.id : 'start', usual: ready ? 5 : 8, again: () => location.reload() }); document.querySelector('.r').classList.add('wait');
}
const loaded = () => { loader.done(); document.querySelector('.r').classList.remove('wait'); };
const inTime = job => Promise.race([job, new Promise((_, no) => setTimeout(() => no(new Error('Opening took longer than 60 seconds. Check your internet.')), 60000))]);
let ready = null;                                                 // the product that is fully on the screen
const openIt = p => run('Opening ' + p.name + '…', () => openProduct(p), true);
// effects you try on Edit stay on Edit. The client sees the clean look, or the one you chose with Use for client
const CLEAN = { light: 100, lightAngle: -30, shadow: 100, shadowKind: 'none', material: 'standard', person: false }, effects = l => Object.fromEntries(Object.keys(CLEAN).map(k => [k, l[k] ?? CLEAN[k]])), clientLook = p => ({ ...CLEAN, ...p.clientLook }), lookOf = p => ({ ...p.look, ...clientLook(p) }), same = (a, b) => Object.keys(CLEAN).every(k => a[k] === b[k]), trying = p => !same(effects(p.look), clientLook(p));
function fillTry() { const a = !same(effects(now.look), CLEAN), b = trying(now); $('tryLook').classList.toggle('hide', !a && !b); $('lookReset').hidden = !a; $('lookUse').hidden = !b; $('lookUse').textContent = a ? 'Use for client' : 'Reset for client too'; }
const GREY = { colour: '#e6e6e6' }, calm = p => { p.look.background = copy(GREY); p.look.pose = 'closed'; p.look.fold = 100; p.look.person = clientLook(p).person; p.mode = 'design'; delete p.camera; delete p.view; };          // every product opens the same way: 3D view, front, soft grey. Nothing is kept from last time
async function openProduct(p) {
  if (p === ready) return; loading(p); if (dirty.size) await flush();
  now = p; calm(p); past = []; held = null; undoOff(); list.reveal(p); list.draw(); fillTitle();
  await inTime(show()); ready = p; sideImages(); share.box(); const fresh = p.thumbV !== 3; if (fresh) picture(p); loaded(); lastSeen(p); if (fresh) changed(p, false); await remember({ open: p.id });
}

// ---------- left: my products ----------
const whole = p => products.filter(q => !q.deleted && (q.group || q.id) === (p.group || p.id));                                   // a product with all its sizes
const remove = (p, one) => run('Deleting…', async () => { const gone = one ? [p] : whole(p); for (const q of gone) { q.deleted = true; changed(q, false); } if (gone.includes(now)) await openProduct(products.filter(q => !q.deleted).sort((a, b) => a.order - b.order)[0]); else list.draw(); return (one ? fullName(p) : p.name) + ' deleted. You can bring it back from Deleted products.'; }, now.deleted || p === now);
function copyOf(p) {
  const mates = whole(p), group = mates.length > 1 ? 'g' + Date.now().toString(36) : '', all = mates.map((q, i) => { const { stale, camera, view: v, ...doc } = q; return { ...copy(doc), id: 'p' + Date.now().toString(36) + (i || ''), group, from: READY_MADE[q.id] ? q.id : q.from || '', name: (q.name + ' copy').slice(0, 60), order: q.order + .5, status: 'sent', at: Date.now() }; });
  products.push(...all); for (const q of all) changed(q, false); openIt(all[0]);
}
const list = startProducts({
  products: () => products, now: () => now, open: p => openIt(p), copyOf, remove, order: () => state.folders || [], setOrder: f => { remember({ folders: f }); },
  addSize: p => win.open('size', p), rename: (p, name) => rename(p, name, p.company),
  edit: (p, job) => { job(); changed(p, false); fillTitle(); }, seeing: () => document.body.classList.contains('seeing'),
  answer: p => p.status === 'approved' ? 'approved' : answerOf(p)?.is || '',
});

function rename(p, name, company) { const set = () => { for (const q of whole(p)) { q.name = name; q.company = company; if (q !== now) changed(q, false); } }; whole(p).includes(now) ? change(set, false, 'Name changed') : set(); list.reveal(p); list.draw(); fillTitle(); if (now) { card && (card.name = now.name); share.box(); } }
// ---------- top left: the open product, click to rename ----------
function fillTitle() { heard(); if (!now || $('titleBox').querySelector('input')) return; $('title').textContent = $('title').title = now.name; $('title').title += '. Click to rename'; $('subtitle').textContent = [now.company, 'Version ' + now.version].filter(Boolean).join(' · '); }
$('title').onclick = () => {
  if (!now || busy || seeing) return; const i = el('input', { value: now.name, maxLength: 60 }); let over = false; i.setAttribute('aria-label', 'Product name');
  const end = ok => { if (over) return; over = true; const v = i.value.trim(); i.remove(); $('title').classList.remove('hide'); $('subtitle').classList.remove('hide'); if (ok && v && v !== now.name) rename(now, v, now.company); fillTitle(); };
  i.onkeydown = e => { if (e.key === 'Enter') end(true); if (e.key === 'Escape') end(false); }; i.onblur = () => end(true); $('title').classList.add('hide'); $('subtitle').classList.add('hide'); $('titleBox').append(i); i.select();
};

// ---------- right: design ----------
async function takeDesign(file, want, size) { const { sheet: s, tip, shape, px, words, checks, size: booth } = await readDesign(file, want, size); const art = await store.upload(await toBlob(s)); sheets[art] = s; return { art, tip, shape, px: px || 0, words, booth, checks, sheet: s }; }
const artOf = p => p.art || '';
const win = startProductWindow({
  say, read: takeDesign, sheet: (art, shape) => getSheet({ art, shape }), upload: b => store.upload(b), fileUrl: id => fileUrl(id), lifeOf: p => lifeOf(p), size: sizeText,
  folders: () => list.folders(), folder: () => list.folder() || now?.company || '', look: shape => ({ ...copy((products.find(q => (q.shape || 'box') === shape) || FIRST).look), ...CLEAN, background: copy(GREY) }),
  kept: key => state.drafts?.[key], keep: (key, d) => { const drafts = { ...state.drafts }; if (d) drafts[key] = d; else delete drafts[key]; state = { ...state, drafts }; clearTimeout(win.t); win.t = setTimeout(() => remember({}).catch(() => { }), 700); },
  addLife: (p, id, file) => { const job = () => setLife(p, { [id]: file }, artOf(p)); p === now ? (change(job, false, 'Picture added'), makeCard(p).then(() => gallery.thumbs())) : (job(), changed(p, false)); }, place: d => { if (d.kind === 'update') { now.place = d.place; changed(now, false); } }, rename: (p, name, company) => rename(p, name, company), closed: () => { list.draw(); share.touched(); }, sheetOf: p => getSheet(p), picture: (p, blob) => saveFile(fileName(p, 'Product picture') + '.png', blob),
  details: (p, more) => { const set = () => Object.assign(p, more); if (p !== now) { set(); return changed(p, false); } change(set, false, 'Details changed'); viewer.setWidth(p.width); nameParts(viewer, p.shape || 'box', shapeOf(p), p); card.whatChanged = p.whatChanged; fill(); gallery.lit(); },
  keyline: async p => { try { await makeKeyline(p); } catch (e) { say(e instanceof Friendly ? e.message : 'The keyline could not download. Please try again.'); } }, finish: (d, from) => finish(d, from),
});
$('add').onclick = () => win.open('new'); $('update').onclick = () => win.open('update', now);
const setLife = (p, more, art) => { p.life = { ...(p.life || madeFrom(p)?.life || {}), ...more }; p.lifeFor = { ...p.lifeFor, ...Object.fromEntries(Object.keys(more).map(k => [k, art])) }; };
function finish(d, from) {
  if (d.kind === 'update') return run('Updating the design…', async () => {
    loading({ ...now, title: 'Updating ' + fullName(now) }); try {
      const old = { art: artOf(now), px: now.px || 0, words: now.words || [], booth: now.booth || null, file: now.file, adjust: copy(now.adjust), version: now.version, small: smallOf(await getSheet(now)) }, { small, checks, ...n } = d.d;
      change(() => { Object.assign(now, { art: n.art, px: n.px, words: n.words || [], booth: n.booth || now.booth, soft: n.soft || '', file: n.file, adjust: n.adjust || { dx: 0, dy: 0, scale: 100 }, history: [old, ...(now.history || [])].slice(0, 5), version: now.version + 1, status: 'sent', approvedBy: '', approvedOn: '', whatChanged: (d.changed || '').trim(), width: d.width || 0, place: d.place }); if (Object.keys(d.life).length) setLife(now, d.life, n.art); }, true, `This is now Version ${now.version + 1}`);
      await show(); picture(now);
    } finally { loaded(); }
  }, true);
  run('Adding ' + d.name + '…', async () => {
    loading({ title: 'Adding ' + d.name, thumb: `shape-${d.shape}.jpg` });
    try {
      const { small, checks, ...n } = d.d, base = products.find(q => (q.shape || 'box') === d.shape) || FIRST, p = { ...copy(FIRST), id: 'p' + Date.now().toString(36), shape: d.shape, width: d.width || 0, words: n.words || [], booth: n.booth || null, px: n.px, soft: n.soft || '', thumb: '', thumbV: 0, name: d.name.trim(), company: d.company.trim(), look: { ...copy(base.look), ...CLEAN, pose: 'closed', fold: 100 }, clientLook: null, file: n.file, art: n.art, life: {}, lifeFor: {}, place: d.place || '', order: Math.max(0, ...products.map(q => q.order)) + 1, at: Date.now() };
      setLife(p, d.life, n.art);
      if (d.kind === 'size') { if (!from.variant) from.variant = d.firstVariant.trim(); from.group ||= from.id; Object.assign(p, { group: from.group, variant: d.variant.trim(), sizeAt: Date.now(), order: from.order, name: from.name, company: from.company }); changed(from, false); }
      products.push(p); await openProduct(p); changed(p, false); if (d.kind === 'size') share.joined(p);
    } catch (x) { loaded(); throw x; }
  }, true);
}
async function makeKeyline(p) {
  let photo; if (p.id === now?.id) photo = viewer.draw(700, 700, { view: 'angle', person: false, background: { colour: '#e9ebe9' } }).toDataURL('image/jpeg', .85); else { const i = await loadImage(`shape-${p.shape}.jpg`), c = canvas(700, 700); c.getContext('2d').drawImage(i, 0, 0, 700, 700); photo = c.toDataURL('image/jpeg', .85); }
  const size = sizeText(p); await saveFile(fileName(p, 'Keyline') + '.svg', new Blob([keylineSvg(p, photo, [p.company, size && `${shapeOf(p).noun} size ${size}`, 'Version ' + p.version])], { type: 'image/svg+xml' }));
}

// ---------- right: background (every choice shows on the box at once) ----------
const setBg = (bg, image = null) => { photo = image; change(() => { now.look.background = bg; viewer.setBackground(bg, image); }, true, ''); fillBackground(); };
$('bgGrey').onclick = () => setBg(copy(GREY));
let noteClosed = false; $('bgHide').onclick = () => { noteClosed = true; $('bgNote').classList.remove('on'); };          // closed until the next refresh. The colour stays, and the refresh brings the grey back
const hex = t => { let h = t.trim().replace(/^#?/, '#').toLowerCase(); if (/^#[\da-f]{3}$/.test(h)) h = '#' + [...h.slice(1)].map(c => c + c).join(''); return /^#[\da-f]{6}$/.test(h) ? h : null; };
const wrong = () => { say('Colour codes look like #1D4F3A.'); fillBackground(); };
const last = {};                                                  // what each kind showed last, so switching back brings it back
const START = { colour: () => ({ colour: '#e6e6e6' }), gradient: () => matched() || { gradient: ['#dfe6e1', '#8fa69a'], style: 'down' }, image: () => ({ ready: 'wall' }), none: () => ({ none: true }) };
const rgb = c => [1, 3, 5].map(n => parseInt(c.slice(n, n + 2), 16)), mean = g => [0, 1, 2].map(i => g.reduce((t, c) => t + rgb(c)[i], 0) / g.length);
const ideas = () => {                                             // your brand's gradient first, then the ones that stand out most from the pack
  const brand = !now.art && madeFrom(now)?.brand, g = designGradients(sheet), main = g.main && rgb(g.main), far = q => Math.hypot(...mean(q).map((v, i) => v - main[i])); if (main) g.sort((a, b) => far(b) - far(a)); return (brand ? [brand, ...g] : g).slice(0, 3);
};
const matched = () => { const [c] = ideas(); return c && { gradient: c, style: 'down' }; };
for (const b of $('bgKind').children) b.onclick = () => { const k = b.dataset.k; if (k === kindOf(now.look.background)) return; const [bg, image] = last[k] || [START[k]()]; setBg(copy(bg), image); };
$('bgPick').oninput = e => setBg({ colour: e.target.value });
$('bgHex').onchange = e => { const h = hex(e.target.value); h ? setBg({ colour: h }) : wrong(); };
const stops = job => { const bg = copy(now.look.background); job(bg); setBg(bg); };
// one bar with small colour points: click a point to change it, drag it to move it, pull it away to remove it
const blend = (bg, t) => { const at = placeOf(bg), i = Math.max(0, at.findIndex(a => a >= t) - 1), k = Math.min(1, Math.max(0, (t - at[i]) / (at[i + 1] - at[i] || 1))), a = rgb(bg.gradient[i]), b = rgb(bg.gradient[i + 1]); return '#' + a.map((v, n) => Math.round(v + (b[n] - v) * k).toString(16).padStart(2, '0')).join(''); };
const drop = (bg, i) => { const at = [...placeOf(bg)]; bg.gradient.splice(i, 1); at.splice(i, 1); bg.at = at; };
const slide = (bg, i, t) => { const at = [...placeOf(bg)]; at[i] = Math.round(Math.min((at[i + 1] ?? 1.04) - .04, Math.max((at[i - 1] ?? -.04) + .04, t)) * 1000) / 1000; bg.at = at; };
for (let i = 0; i < 4; i++) {
  const pt = el('input', { type: 'color', title: 'Click to change the colour, drag to move it', oninput: e => stops(bg => { bg.gradient[i] = e.target.value; }) }); pt.setAttribute('aria-label', 'Gradient colour ' + (i + 1)); $('points').append(pt);
  let from = null, dragged = false;
  pt.onpointerdown = e => { pt.setPointerCapture(e.pointerId); from = [e.clientX, e.clientY]; dragged = false; };
  pt.onpointermove = e => { if (!from) return; if (!dragged && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 4) return; dragged = true; const r = $('points').getBoundingClientRect(); pt.style.opacity = now.look.background.gradient.length > 2 && e.clientY > r.bottom + 24 ? .3 : 1; stops(bg => slide(bg, i, (e.clientX - r.left) / r.width)); };
  pt.onpointerup = () => { if (pt.style.opacity === '0.3') stops(bg => drop(bg, i)); pt.style.opacity = 1; from = null; };
  pt.addEventListener('click', e => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } });
  pt.onkeydown = e => { const d = { ArrowLeft: -.02, ArrowRight: .02 }[e.key]; if (d) { e.preventDefault(); stops(bg => slide(bg, i, placeOf(bg)[i] + d)); } if (e.key === 'Delete' && now.look.background.gradient.length > 2) stops(bg => drop(bg, i)); };
}
$('bar').onclick = e => { const bg = now.look.background; if (bg.gradient.length > 3) return say('A gradient can have up to four colours.'); const r = $('bar').getBoundingClientRect(), t = Math.min(.98, Math.max(.02, (e.clientX - r.left) / r.width)); stops(b => { const at = [...placeOf(b)], c = blend(b, t); let i = at.findIndex(a => a > t); if (i < 0) i = at.length; at.splice(i, 0, t); b.gradient.splice(i, 0, c); b.at = at; }); };
for (const [style, name] of GRADIENTS) { const b = el('button', { title: name, onclick: () => stops(bg => { bg.style = style; }) }, canvas(60, 48)); b.dataset.s = style; b.setAttribute('aria-label', name); $('turns').append(b); }
{ const b = el('button', { title: 'Flip', id: 'flip', onclick: () => stops(bg => { bg.style = styleOf(bg); bg.at = placeOf(bg).map(a => 1 - a).reverse(); bg.gradient.reverse(); }) }); b.setAttribute('aria-label', 'Flip'); b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 20V5M4 9l4-4 4 4M16 4v15M12 15l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'; $('turns').append(b); }
let ideasFor = null;
function fillGradient(bg) {
  if (ideasFor !== sheet) { ideasFor = sheet; const all = ideas(); $('fromDesign').classList.toggle('hide', !all.length); $('ready').replaceChildren(...all.map((g, i) => { const b = el('button', { onclick: () => setBg({ gradient: [...g], style: now.look.background.gradient ? styleOf(now.look.background) : 'down' }) }); b.setAttribute('aria-label', 'Design gradient ' + (i + 1)); b.dataset.g = g; return b; })); }
  const at = placeOf(bg), css = d => { const c = bg.gradient.map((q, i) => `${q} ${at[i] * 100}%`).join(','); return `linear-gradient(${d},${c})`; }; $('bar').style.background = css('90deg');
  [...$('points').children].forEach((p, i) => { const on = i < bg.gradient.length; p.classList.toggle('hide', !on); if (on) { p.value = bg.gradient[i]; p.style.left = at[i] * 100 + '%'; } });
  for (const b of $('ready').children) { b.style.background = `linear-gradient(180deg,${b.dataset.g})`; b.setAttribute('aria-pressed', !bg.at && b.dataset.g === String(bg.gradient)); }
  for (const b of $('turns').querySelectorAll('[data-s]')) { paintBackground(b.firstChild.getContext('2d'), 60, 48, { ...bg, style: b.dataset.s }); b.setAttribute('aria-pressed', b.dataset.s === styleOf(bg)); }
}
for (const r of READY) { const c = canvas(120, 120), b = el('button', { title: r.name, onclick: () => setBg({ ready: r.id }) }, c); r.paint(c.getContext('2d'), 120, 120); b.dataset.r = r.id; b.setAttribute('aria-label', r.name); $('images').append(b); }
$('images').append(el('button', { textContent: 'Upload', id: 'bgOwn', onclick: () => $('bgFile').click() }));
$('bgFile').onchange = e => { const f = e.target.files[0]; if (!f) return; run('Adding your image…', async () => {
  const u = URL.createObjectURL(f), i = await loadImage(u), k = Math.min(1, 3500 / Math.max(i.width, i.height)), c = canvas(i.width * k, i.height * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
  setBg({ asset: await store.upload(await toBlob(c, 'image/webp', .9)) }, c); }); e.target.value = ''; };
function fillBackground() {
  const bg = now.look.background, k = kindOf(bg); $('bgNote').classList.toggle('on', !noteClosed && !seeing && bg.colour?.toLowerCase() !== GREY.colour); last[k] = [copy(bg), photo];
  press('bgKind', $('bgKind').querySelector(`[data-k=${k}]`)); for (const d of $('kinds').children) d.inert = d.dataset.k !== k;
  $('stage').classList.toggle('none', k === 'none');
  if (k === 'colour') { $('bgPick').value = bg.colour; $('bgHex').value = bg.colour.toUpperCase(); }
  if (k === 'gradient') fillGradient(bg);
  press('images', $('images').querySelector(bg.asset ? '#bgOwn' : `[data-r="${bg.ready}"]`)); $('bgOwn').textContent = bg.asset ? 'Yours' : 'Upload';
}

// ---------- right: download (each button does its job and shows its own progress) ----------
async function download(id, job) {
  if (busy) return; const b = $(id), name = b.textContent, show = t => { b.textContent = t; }; busy = true; note(name); lock(); show('Making…');
  try { while (viewer.moving()) await pause(80); await job(show); show('Downloaded ✓'); await pause(1800); }
  catch (e) { e instanceof Friendly ? say(e.message) : crash(e, () => download(id, job)); }
  show(name); busy = false; lock();
}
// a quick check before anything goes to a client
function problems(pdf) {
  const p = now, L = [];
  if (p.soft || (p.px && p.px < 3000)) L.push('The design came from a small picture, so close-ups may look soft. Add the SVG or PDF.');
  if (pdf && !sizeText(p)) L.push('No size yet. Type the box width in Update design, Shape.');
  return L;
}
function checked(pdf) {
  const L = problems(pdf); if (!L.length) return Promise.resolve(true); $('askList').replaceChildren(...L.map(t => el('li', { textContent: t }))); $('ask').inert = false; $('ask').classList.add('on'); $('askFix').focus();
  return new Promise(ok => { const end = v => { $('ask').classList.remove('on'); $('ask').inert = true; ok(v); }; $('askFix').onclick = () => end(false); $('askGo').onclick = () => end(true); $('ask').onclick = e => { if (e.target === $('ask')) end(false); }; $('ask').onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); end(false); } }; });
}
// ---------- the middle, the downloads and the client's side: the same pieces as on the client's page ----------
let seeing = false; const settle = async () => { while (viewer.moving()) await pause(80); };          // seeing: you look at what the client sees
const gallery = makeGallery($, { product: () => card, ids, viewer: () => viewer, live: () => !!card, setMode: (m, dir) => { now.mode = m; viewer.setMode(m, now.look.pose === 'flat' ? 'closed' : now.look.pose, dir); },
  one: (name, id, free) => get.one(name, async () => { if (LIFE_IDS.includes(id)) return asPng(card.life[id]); await settle(); const n = seeing ? 2000 : +$('size').value || 4000; return png(viewer.draw(n, n, { ...(free ? { fit: true } : { view: viewOf(id) }), transparent: seeing || clear(now) })); }),
  bare: side => bareSide(now, side), size: () => sizeText(now), sized: () => !seeing || !!sizeText(now), noSize: () => win.open('update', now, 'shape'), front: async () => { await settle(); return viewer.draw(1400, 1400, { view: 'front', transparent: true, person: false }); }, say });
const get = makeDownloads($, { product: () => card, ids: clientIds, ready: () => !busy && !!card, client: () => now.company, say, image: async id => { if (card.life[id]) return asPng(card.life[id]); await settle(); return png(cut(viewer, 2000, viewOf(id))); }, before: () => checked(true), pdf: async tell => { await settle(); return savePdf(viewer, now, sheet, { ...maker(), blob: true }, tell); } });
$('clientSide').innerHTML = PANEL; const panel = makePanel($, { owner: true, full: () => now, product: () => card, answer: () => now.status === 'approved' ? { is: 'approved', at: now.approvedOn || Date.now() } : answerOf(now), say, designer: () => maker().name, kind: () => shapeOf(now).name, size: () => sizeText(now), date: () => now.at || Date.now() });
// two screens, one job each. Edit: make changes. Client page: check and send
const asClient = job => { const t = trying(now) && !seeing; if (t) viewer.setLook(clientLook(now)); try { return job(); } finally { if (t) viewer.setLook(effects(now.look)); } };        // drawn with the client's look, then back at once
let want = false, moving = false; const pressed = () => { $('edit').setAttribute('aria-pressed', !want); $('client').setAttribute('aria-pressed', want); };
const toEdit = makeLoader($('back')), storyOf = () => card.story ??= asClient(() => ['keyline', 'design'].map(m => viewer.draw(520, 520, { view: 'angle', mode: m, transparent: true, person: false }).toDataURL('image/webp', .9)));       // the same pack twice: its keyline, and the finished design
async function screen(client) {
  if (!now || !card) return; want = client; pressed(); if (moving) return; moving = true; const c = $('change');
  try { while (want !== seeing) { const to = want; if (!to) { toEdit.start({ src: now.thumb, title: 'Opening Edit', usual: .9 }); await pause(300); swap(false); await pause(600); await toEdit.done(); continue; }
    const two = storyOf(), pics = [...$('story').children]; pics.forEach((p, i) => { p.src = two[i]; }); await Promise.all(pics.map(p => p.decode().catch(() => { }))); c.lastElementChild.textContent = 'Client page'; c.className = ''; void c.offsetWidth; c.className = 'on client'; await pause(300); swap(to); await pause(850); c.classList.remove('on'); await pause(260); } } catch (e) { console.warn(e); if (want !== seeing) swap(want); } finally { c.className = ''; toEdit.off(); moving = false; }
}
function swap(client) {
  undoOff(); seeing = client; document.body.classList.toggle('seeing', seeing); if (seeing && now.look.background.colour?.toLowerCase() !== GREY.colour) setBg(copy(GREY)); $('title').title = seeing ? now.name : now.name + '. Click to rename'; $('toolSide').hidden = seeing; $('clientSide').hidden = !seeing;
  if (trying(now)) { viewer.setLook(seeing ? clientLook(now) : effects(now.look)); if (seeing) sideImages(true); viewer.centre(); }
  panel.leave(); panel.fill(); fillBackground(); gallery.thumbs(); if (!seeing && LIFE_IDS.includes(gallery.showing())) gallery.show('3d'); share.box();
}
$('client').onclick = () => screen(true); $('edit').onclick = () => screen(false);

// the logo is home: always back to the tool, product from the front
{ const home = $('tool'), go = () => { screen(false); if (now && !busy) gallery.show('3d'); }; home.classList.add('home'); home.tabIndex = 0; home.title = 'Home'; home.setAttribute('role', 'button'); home.onclick = go; home.onkeydown = e => { if (e.key === 'Enter') go(); }; }

// ---------- real-life pictures, and the link for a client ----------
const fileUrl = id => id[0] === '@' ? id.slice(1) : store.fileUrl(id);   // @ = a picture that came with the tool
// a product shows only its own pictures, and only those made for the design it has now
function lifeOf(p) {
  const own = Object.values(madeFrom(p)?.life || {}), have = p.life || madeFrom(p)?.life || {}, out = {};
  for (const { id } of LIFE) { const f = have[id]; if (f && (f[0] === '@' ? own.includes(f) && !p.art : (p.lifeFor?.[id] ?? artOf(p)) === artOf(p))) out[id] = f; } return out;
}
let answers = []; const answerOf = p => answers.filter(q => q.product === p.id && q.is && (q.version || 1) === p.version).sort((x, y) => x.at < y.at ? 1 : -1)[0];
share = startShare({ lookOf, now: () => now, products: () => products.filter(p => !p.deleted), store: () => store, sheetOf: p => getSheet(p), sides, maker: () => maker(), lifeOf, fileUrl, say, seeing: () => seeing, draw: () => list.draw(), loader: makeLoader($('wait')), busy: () => busy || win.isOpen() || paused, shape: shapeOf, size: sizeText, answer: q => answerOf(q) });
function heard() {                                                // the approval, in one place: green when approved, yellow when a change is asked
  const a = now && answerOf(now), yes = now?.status === 'approved', no = !yes && a?.is === 'change'; $('heard').classList.toggle('hide', !yes && !no); $('agree').hidden = yes; if (!yes && !no) return;
  $('heard').querySelector('.done').className = 'done ' + (yes ? 'yes' : 'no'); $('heardMark').innerHTML = yes ? ICON.tick : ICON.note; $('heardWhat').textContent = yes ? 'Approved' : 'Client wants a change'; $('heardSaid').textContent = yes ? longDate(now.approvedOn || Date.now()) : [a.said, longDate(a.at)].filter(Boolean).join('\n'); $('heardUndo').hidden = !yes; $('heardBy').hidden = !yes; $('approvedBy').value = now.approvedBy || '';
}
function hear(all) {                                              // the client's answer fills the approval by itself
  answers = all; for (const p of products) { const a = answerOf(p); if (!a || a.at === p.ignored) continue;
    if (a.is === 'approved' && p.status !== 'approved') { Object.assign(p, { status: 'approved', approvedBy: a.client || p.company, approvedOn: a.at.slice(0, 10), approvedFrom: 'client' }); changed(p, false); } if (a.is === 'change' && p.status === 'approved' && p.approvedFrom === 'client') { p.status = 'sent'; changed(p, false); } }
  heard(); list.draw(); if (seeing) panel.answer();
}
$('agree').onclick = () => { change(() => Object.assign(now, { status: 'approved', approvedBy: now.approvedBy || '', approvedOn: new Date().toLocaleDateString('en-CA'), approvedFrom: 'you' }), false, 'Marked as approved'); heard(); list.draw(); };
$('heardUndo').onclick = () => { change(() => Object.assign(now, { status: 'sent', approvedBy: '', approvedOn: '', ignored: answerOf(now)?.at || '' }), false, 'Approval removed'); heard(); list.draw(); };

// ---------- the box: views, Design / Keyline / Flat, and moving it ----------
const press3d = () => { if (gallery.mode() !== 'design') gallery.setMode('design'); };
const setPose = p => { change(() => { now.look.pose = p; now.look.fold = 100; viewer.setPose(p); }, false, ''); fillPose(); };
$('open').onclick = () => { press3d(); setPose(now.look.pose === 'open' ? 'closed' : 'open'); };
function fillPose() { const l = now.look; $('fold').value = l.fold ?? 100; $('open').classList.toggle('hide', !l.opens); $('open').textContent = l.pose === 'open' ? 'Close box' : 'Open box'; }

const dragged = () => { if (!space) gallery.turned(); };
let space = false, over = false; const hand = on => { space = on; viewer?.setHand(on); $('stage').classList.toggle('hand', on); };
$('stage').addEventListener('pointerenter', () => { over = true; }); $('stage').addEventListener('pointerleave', () => { over = false; });
$('stage').addEventListener('pointerdown', () => document.activeElement?.blur());
$('stage').addEventListener('dblclick', () => viewer.centre());
addEventListener('keydown', e => { if (e.code === 'Space' && over && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); if (!space) hand(true); } });
addEventListener('keyup', e => { if (e.code === 'Space' && space) { e.preventDefault(); hand(false); } }); addEventListener('blur', () => space && hand(false));

// ---------- version and what's new ----------
$('versionName').textContent = 'Version history · ' + VERSION.split(' ')[0];
$('newsList').append(...VERSIONS.map(v => el('div', {}, el('h3', { textContent: v.name }), el('p', { className: 'note', style: 'margin:0', textContent: v.why }), el('ul', {}, ...v.changes.map(c => el('li', { textContent: c }))))));
$('newsNext').querySelector('ol').append(...NEXT.map(t => el('li', { textContent: t })));
const news = on => { $('news').classList.toggle('on', on); $('news').inert = !on; if (on) $('newsClose').focus(); else $('versionName').focus(); };
$('versionName').onclick = () => news(true); $('newsClose').onclick = () => news(false);
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('news').inert) news(false); });

// ---------- more settings ----------
const number = (id, job, picture = true, name) => { $(id).onchange = e => { const i = e.target, lo = i.min === '' ? -5000 : +i.min, hi = i.max === '' ? 5000 : +i.max; if (i.value === '' || !isFinite(+i.value)) return fill(); i.value = Math.min(hi, Math.max(lo, +i.value)); if (job) change(() => job(+i.value), picture, name); }; };
for (const id of ['light', 'shadow']) number(id, n => { now.look[id] = n; viewer.setLook({ [id]: n }); }, true, id === 'light' ? 'Light changed' : 'Shadow changed');
$('capColour').oninput = e => change(() => { now.look.capColour = e.target.value; viewer.setLook({ capColour: e.target.value }); }, true, 'Cap colour changed');
$('base').oninput = e => { change(() => { now.look.base = e.target.value; viewer.setLook({ base: e.target.value }); }, true, 'Base colour changed'); clearTimeout(number.t); number.t = setTimeout(() => wrap(viewer, shapeOf(now), sheet, now.adjust, now.look.base), 250); };
for (const k of ['w', 'd', 'h', 'c']) $('booth_' + k).onchange = e => {     // the booth's real size
  const s = { ...BOOTH_SIZE, ...now.booth }, v = Math.round(+e.target.value * 10) / 10; if (!v || busy) return fill(); s[k] = Math.min(+e.target.max, Math.max(+e.target.min, v)); if (k === 'w') s.hw = Math.max(10, s.w - 2); s.h = Math.max(s.h, s.c + s.hh + 8);
  run('Changing the size…', async () => { change(() => { now.booth = s; }, true, 'Size changed'); await show(); });
};
$('person').onchange = e => change(() => { now.look.person = e.target.checked; viewer.setLook({ person: e.target.checked }); viewer.centre(); }, false, e.target.checked ? 'Person shown' : 'Person hidden');
$('board').onchange = e => change(() => { now.look.board = e.target.value; viewer.setLook({ board: e.target.value }); }, true, 'Board changed');
$('cap').onchange = e => change(() => { now.look.cap = e.target.checked; viewer.setLook({ cap: e.target.checked }); }, true, e.target.checked ? 'Cap shown' : 'Cap hidden');
$('opens').onchange = e => { change(() => { now.look.opens = e.target.checked; }, false, ''); if (!now.look.opens && now.look.pose === 'open') setPose('closed'); fillPose(); };
number('fold', n => { now.look.pose = n === 100 ? 'closed' : 'part'; now.look.fold = n; press3d(); viewer.setFold(n); fillPose(); }, false, 'Fold changed');
const MM = 25.4 / 72;                                             // the design is measured in points inside, in mm on the screen
for (const id of ['dx', 'dy', 'scale']) number(id, n => { now.adjust[id] = id === 'scale' ? n : n / MM; wrap(viewer, shapeOf(now), sheet, now.adjust, now.look.base); }, true, id === 'scale' ? 'Design size changed' : 'Design moved');
number('size');
for (const [id, name] of SHADOWS) { const b = el('button', { textContent: name, onclick: () => { change(() => { now.look.shadowKind = id; viewer.setLook({ shadowKind: id }); viewer.centre(); }, true, 'Shadow changed'); fillShadow(); } }); b.dataset.s = id; $('shadows').append(b); }
const dial = lightDial($('dial'), a => change(() => { now.look.lightAngle = a; viewer.setLook({ lightAngle: a }); }, true, 'Light moved'));
const fillShadow = () => { const k = now.look.shadowKind || 'none'; press('shadows', $('shadows').querySelector(`[data-s=${k}]`)); $('shadowBox').classList.toggle('hide', k === 'none'); };
$('lookReset').onclick = () => { change(() => { Object.assign(now.look, CLEAN); viewer.setLook({ ...CLEAN }); viewer.centre(); }, true, 'Effects reset'); fill(); };
$('lookUse').onclick = () => { change(() => { now.clientLook = effects(now.look); }, false, 'The client sees this look now'); fill(); sideImages(true); };
let oldLooks = null; const LOOK = ['light', 'lightAngle', 'shadow', 'shadowKind'], mates = () => products.filter(p => !p.deleted && p !== now && folderOf(p) === folderOf(now));
const fillLook = () => { const n = mates().length; $('useLook').disabled = !n && !oldLooks; $('useLook').textContent = oldLooks ? 'Put the old looks back' : n ? `Use this look for the whole folder (${n + 1})` : 'Only one product in this folder'; };
$('useLook').onclick = () => {
  if (oldLooks) { for (const [p, l] of oldLooks) { p.look = l; changed(p, false); } oldLooks = null; fillLook(); return say('The old looks are back.'); }
  oldLooks = mates().map(p => [p, copy(p.look)]); for (const [p] of oldLooks) { for (const k of LOOK) p.look[k] = copy(now.look[k]); changed(p, false); } say(`Done. ${oldLooks.length} more in this folder now have this look.`); fillLook();
};
$('approvedBy').onchange = e => change(() => { now.approvedBy = e.target.value.trim(); }, false, 'Name changed');

const maker = () => state.maker || MAKER;
for (const [id, key] of [['maker', 'name'], ['site', 'site']]) $(id).onchange = async e => { $('saved').textContent = 'Saving…'; try { await remember({ maker: { ...maker(), [key]: e.target.value.trim() } }); $('saved').textContent = savedText(); } catch (x) { crash(x); } };

function fill() {                                                 // put the open product's values on the screen
  const p = now, l = p.look; oldLooks = null;
  for (const id of ['light', 'shadow', 'base', 'capColour', 'board']) $(id).value = l[id];
  $('cap').checked = l.cap; $('opens').checked = l.opens; for (const id of ['dx', 'dy', 'scale']) $(id).value = id === 'scale' ? p.adjust[id] : Math.round(p.adjust[id] * MM * 10) / 10; $('foldBox').classList.toggle('hide', !l.opens);
  if (!$('size').value) $('size').value = 4000;
  const can = (p.shape || 'box') !== 'box'; for (const e of document.querySelectorAll('.only-box')) e.classList.toggle('hide', can); const booth = p.shape === 'booth';
  for (const e of document.querySelectorAll('.only-booth')) e.classList.toggle('hide', !booth); for (const e of document.querySelectorAll('.no-booth')) e.classList.toggle('hide', booth); $('person').checked = l.person !== false; const size = { ...BOOTH_SIZE, ...p.booth }; for (const k of ['w', 'd', 'h', 'c']) $('booth_' + k).value = size[k];
  $('sizeNote').textContent = can ? shapeOf(p).noun + ' size: ' + sizeText(p) + (p.shape === 'bottle' ? ', measured from photos.' : p.shape === 'booth' ? '. Change it below.' : ', from the keyline.') : p.width ? 'Box size: ' + sizeText(p) + ', worked out from the keyline.' : 'Type the real width and the PDF will show the box size.';
  $('maker').value = maker().name; $('site').value = maker().site; dial(l.lightAngle); fillMaterial(); fillShadow(); fillTry(); fillLook(); fillBackground(); fillPose(); fillTitle(); list.draw(); get.count(); if (seeing) panel.fill(); share.box();
}
const fillMaterial = () => press('materials', $('materials').querySelector(`[data-m=${now.look.material || 'standard'}]`));
const balls = (box, job) => { for (const [id, name] of MATERIALS) { const ball = el('i'), b = el('button', { onclick: () => job(id) }, ball, el('span', { textContent: name })); ball.dataset.b = b.dataset.m = id; $(box).append(b); } };
balls('materials', id => { change(() => { now.look.material = id; viewer.setLook({ material: id }); }, true, 'Material changed'); fillMaterial(); });


// ---------- one tab at a time: the newest one works, the older one waits ----------
let line = null; try { line = new BroadcastChannel('packstudio-tab'); } catch { }
function onlyTab() {
  if (!line) return; return new Promise(ok => { let t = setTimeout(ok, 250);
    line.onmessage = async e => {
      if (e.data === 'wait') { clearTimeout(t); t = setTimeout(ok, 4000); } if (e.data === 'go') { clearTimeout(t); ok(); }
      if (e.data === 'hello' && !paused) { line.postMessage('wait'); clearTimeout(timer); if (dirty.size || saving) await flush(); paused = true; line.postMessage('go'); $('paused').inert = false; $('paused').classList.add('on'); $('here').focus(); }
    }; line.postMessage('hello'); });
}
$('here').onclick = () => location.reload();

// ---------- backup ----------
$('backup').onclick = () => download('backup', async show => { const { file, lost } = await makeBackup(products.filter(p => !p.deleted), state, id => store.fileUrl(id), show); await saveFile(`Real 3D Preview backup ${new Date().toLocaleDateString('en-CA')}.zip`, file); await remember({ backupAt: Date.now() }); remindBackup(); if (lost) say(`${lost} old picture${lost > 1 ? 's' : ''} could not be read and ${lost > 1 ? 'are' : 'is'} not in the backup.`); });
$('restore').onclick = () => $('restoreFile').click();
$('restoreFile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) run('Reading the backup…', async () => {
  const b = await readBackup(f); let n = 0; for (const q of b.products) { const have = products.find(p => p.id === q.id); if (have && !have.deleted) continue; const p = await putBack(q, b.blob, x => store.upload(x)); p.deleted = false; if (have) Object.assign(have, p); else products.push(p); changed(have || p, false); n++; }
  if (!now && n) { await flush(); location.reload(); return new Promise(() => { }); } list.draw(); return n ? `${n} product${n > 1 ? 's' : ''} brought back. The others were not touched.` : 'Nothing is missing. All the products in this backup are already here.';
}); };
function remindBackup() { const from = state.backupAt || state.backupFrom; if (!from) { remember({ backupFrom: Date.now() }).catch(() => { }); } const days = from ? Math.floor((Date.now() - from) / 864e5) : 0; $('remind').classList.toggle('hide', days < 7); $('remindText').textContent = state.backupAt ? `Last backup: ${days} days ago` : 'No backup yet'; }
$('remindGo').onclick = () => { $('backupSet').open = true; $('backupSet').scrollIntoView({ behavior: 'smooth' }); $('backup').click(); };

// ---------- start ----------
async function start() {
  try { viewer = window.viewer ??= createViewer($('stage'), { onDrag: dragged, onLost: () => crash(new Error('The 3D picture stopped (graphics card reset)')) }); }
  catch (e) { throw new Friendly('This browser cannot show 3D. Please open Real 3D Preview in Chrome on a computer.'); }
  await onlyTab(); store = await openStore(); products = await store.list(); state = { ...await store.state() };
  for (const p of products) { p.look = { ...copy(DEFAULT_LOOK), ...p.look }; if (p.look.pose === 'flat') Object.assign(p, { mode: 'flat', look: { ...p.look, pose: 'closed', fold: 100 } }); }
  for (const p of products) if (READY_MADE[p.id] && !p.px && READY_MADE[p.id].px && !p.art) p.px = READY_MADE[p.id].px;
  for (const p of products) if (READY_MADE[p.id] && !p.art && p.thumbV !== 3) Object.assign(p, { thumb: READY_MADE[p.id].thumb, thumbV: 3 });
  for (const id in READY_MADE) if (!products.some(p => p.id === id)) products.push({ ...copy(READY_MADE[id]), id });
  for (const p of products) if (p.life && !p.lifeFor) p.lifeFor = Object.fromEntries(Object.keys(p.life).map(k => [k, artOf(p)]));                // older pictures belong to the design they were made for
  if (!state.homes) {                                             // products moved to another client by accident go back home, once
    for (const p of products) { const home = READY_MADE[p.id]?.company, away = Object.values(READY_MADE).some(q => q.company === p.company); if (home && away && p.company !== home) { p.company = home; dirty.add(p); } } state = { ...state, homes: 1 }; await remember({});
  }
  const live = products.filter(p => !p.deleted); now = null;
  const p = live.find(q => q.id === state.open) || live[0]; if (!p) return empty(); now = p; calm(p); loading(p);
  if (dirty.size) flush();
  await inTime(show()); ready = p; loaded(); if (p.thumbV !== 3) changed(p); else $('saved').textContent = savedText();
  sideImages(); gallery.firstTip(); lastSeen(p); const ears = () => { if (!document.hidden && !paused) store.all('answers').then(hear).catch(() => { }); }; ears(); setInterval(ears, 45000); share.start(); remindBackup();
  setTimeout(async () => { for (const q of products) if (!q.deleted && q !== now) { try { const u = await store.fileUrl(q.art); await new Promise(ok => { const i = new Image(); i.onload = i.onerror = ok; i.src = u; }); } catch { } } }, 1500);   // bring the others in quietly
}
// nothing here yet: bring your products back, or add the first one
function empty() {
  loader.off(); document.querySelector('.r').classList.remove('wait'); document.body.classList.add('nothing'); $('title').textContent = 'Welcome'; const b = el('button', { className: 'btn dark', textContent: 'Bring back from a backup', onclick: () => $('restoreFile').click() }), c = el('button', { className: 'btn', textContent: 'Add product', onclick: () => $('add').click() });
  $('mid').append(el('div', { id: 'empty' }, el('h2', { textContent: 'No products yet' }), b, c)); const t = setInterval(() => { if (now && now === ready) { clearInterval(t); document.body.classList.remove('nothing'); $('empty').remove(); share.start(); } }, 300);
}
$('signOut').onclick = async () => { if (dirty.size) await flush(); if (!await window.signOut()) say('No internet, so you are still signed in. Please try again.'); };
loading(); run('Opening your products…', start, true);

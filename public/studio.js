// VERSION v36
// studio.js: joins the screen to the box. One product is open at a time and every change saves itself.
import { glideIn } from './theme/glide.js';
import { keepFresh } from './theme/fresh.js';
import { note, say, quiet, crash, Friendly, cancelled } from './report.js';
import { createViewer, DEFAULT_LOOK } from './viewer.js';
import { makeBackground } from './parts/background.js';
import { hidden } from './parts.js';
import { VERSIONS, VERSION, NEXT } from './history.js';
import { openStore } from './store.js';
import { canvas, loadImage, readDesign, toBlob, wrap, nameParts } from './artwork.js';
import { saveFile, fileName, sizeText } from './downloads.js';
import { cut, png, asPng } from './pictures.js';
import { makeGallery, inOrder, LIFE_IDS, viewOf } from './gallery.js';
import { longDate } from './words.js';
import { ICON } from './icons.js';
import { THEME } from './theme/theme.js';
import { PHONE, RAIL } from './phone/look.js';
import { COMPUTER } from './computer/look.js';
import { makeShell } from './phone/shell.js';
import { makeChip } from './parts/chip.js';
import { startProducts, folderOf } from './products.js';
import { shapeOf } from './shapes.js';
import { K } from './panels.js';
import { ALL_LIFE } from './life.js';
import { makeLoader } from './loader.js';
import { sidesOf, fullName, bareSide } from './sides.js';
import * as real from './client/real3d.js';
import { part, job, broken } from './alone.js';
// every part is loaded on its own. A broken one is hidden, all others go on working (alone.js)
const [{ startSettings }, { makeWaiting }, { makeStore }, { makeDownloads }, { makeAbout, ABOUT }, { makeAnswer, ANSWER }, { makeFeedback, FEEDBACK }, { startShare }, { startPicker }, { makeSheet }, { makeBig }, { startProductWindow, smallOf }, { savePdf }, { keylineSvg, sideKeylineSvg }, { makeBackup, readBackup, putBack }] = await Promise.all([
  part('moreSettings', 'More settings', () => import('./parts/settings.js')),
  part('waiting', 'Answers', () => import('./parts/waiting.js')),
  part('store', 'The online store page', () => import('./parts/onlinestore.js')),
  part('downloads', 'Downloads', () => import('./parts/downloads.js')),
  part('about', 'About', () => import('./parts/about.js')),
  part('answer', 'Answers', () => import('./parts/answer.js')),
  part('feedback', 'Send feedback', () => import('./parts/feedback.js')),
  part('share', 'Share', () => import('./parts/share.js')),
  part('', 'Own colour', () => import('./picker.js')),
  part('', 'The menu', () => import('./phone/sheet.js')),
  part('', 'Full screen', () => import('./phone/big.js')),
  part('', 'Add product and Update design', () => import('./product.js')),
  job('Download detailed PDF', () => import('./pdf.js')),
  job('Download keyline', () => import('./keyline.js')),
  job('Backup', () => import('./backup.js')),
]);
startPicker(); document.head.append(Object.assign(document.createElement('style'), { textContent: THEME + COMPUTER + PHONE + RAIL + hidden() }));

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
  catch (e) { toolReady(); $('load').classList.remove('soft'); $('soon').className = ''; if (loader.on()) loader.fail(e instanceof Friendly ? e.message : 'It could not open this time.'); e instanceof Friendly ? say(e.message) : crash(e, () => run(text, job, opening)); }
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
    catch (e) { dirty.add(p); note('save failed ' + (e?.code || e?.message)); $('saved').textContent = e?.code === 'quota_exceeded' ? 'Storage is full' : 'Not saved yet, trying again'; if (innerWidth <= 900) say($('saved').textContent); await pause(5000); return; }
  }
  if (!dirty.size) $('saved').textContent = savedText();
}
addEventListener('visibilitychange', () => { if (document.hidden && dirty.size) flush(); });
glideIn($('screens'), { frame: true }); keepFresh(() => !paused && !dirty.size && !saving && !busy && !share?.working() && !document.querySelector('#product.on') && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName));
addEventListener('beforeunload', e => { if (!paused && (dirty.size || saving || busy || share?.working())) { flush(); e.preventDefault(); e.returnValue = ''; } });   // closing too early asks first

function picture(p) { p.stale = false; p.thumb = viewer.draw(300, 300, { view: 'angle', kind: 'none', person: false, background: { colour: '#ffffff' } }).toDataURL('image/jpeg', .85); p.thumbV = 3; p.lit = 4; list.thumb(p); lastSeen(p); if (p === now) { sideImages(true); covers(p); } }

// ---------- undo ----------
let past = [], held = null;
const keep = () => copy({ name: now.name, company: now.company, version: now.version, width: now.width, file: now.file, art: now.art, look: now.look, clientLook: now.clientLook || null, adjust: now.adjust, status: now.status || 'sent', whatChanged: now.whatChanged || '', px: now.px || 0, booth: now.booth || null, approvedBy: now.approvedBy || '', approvedOn: now.approvedOn || '', variant: now.variant || '', life: now.life || null, lifeFor: now.lifeFor || {}, history: now.history || [], before: now.before || null, base: now.base || null, soft: now.soft || '', words: now.words || [] });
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
// a phone takes a smaller copy of a very large design. No screen that size can show more, and it needs a quarter of the memory
const onPhone = () => Math.min(window.screen.width, window.screen.height) <= 600, sized = (p, sheet) => { const s = shapeOf(p); return onPhone() && p.lite?.of === p.art ? { ...s, scale: Math.min(s.scale, (sheet.naturalWidth || sheet.width) / s.area.w) } : s; };
// the finished picture that stands there while the 3D gets ready. It is made once for each design, kept online, and the browser keeps it on this device
const METAL = ['can', 'drum', 'bucket'];                           // their pictures are drawn again once, for the new light
const coverKey = p => { const l = p.look || {}; return JSON.stringify([...(METAL.includes(p.shape) ? ['light 4'] : []), p.art, p.adjust, p.width, p.booth, l.base, l.cap, l.capColour, l.material, l.light, l.lightAngle, l.opens, l.board]); };
let coverT; function covers(p) { clearTimeout(coverT); coverT = setTimeout(async () => {
  try {
    while (viewer.moving() || busy || win.isOpen()) await pause(400); if (p !== now || p !== ready) return; const key = coverKey(p); let did = false;
    if (p.cover?.of !== key) { const c = viewer.draw(900, 900, { view: 'angle', kind: 'none', person: false, transparent: true }); p.cover = { of: key, id: await store.upload(await toBlob(c, 'image/webp', .88)) }; did = true; }
    const w = sheet.naturalWidth || sheet.width, h = sheet.naturalHeight || sheet.height; if (!onPhone() && w * h > 14e6 && p.lite?.of !== p.art && p === now) { const art = p.art, k = Math.sqrt(12e6 / (w * h)), c = canvas(w * k, h * k), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(sheet, 0, 0, c.width, c.height); p.lite = { of: art, id: await store.upload(await toBlob(c, 'image/webp', .9)) }; did = true; }
    if (did) changed(p, false);
  } catch (e) { console.warn('No picture for the next time', e?.message); } }, 2500); }
// what the client may see of an update. Off: only the new design. On: Before and after, compared with the last design he was shown, not with the corrections in between
const shownTo = (p, old, n, show) => { const from = p.base || p.history?.findLast(h => h.art) || old; return show ? { before: from, base: { art: n.art, adjust: copy(n.adjust || { dx: 0, dy: 0, scale: 100 }), booth: n.booth || p.booth || null } } : { before: null, base: from }; };
async function getSheet(p) {
  const first = '', key = onPhone() && p.lite?.of === p.art ? p.lite.id : p.art; if (!key) throw new Friendly('The design of ' + p.name + ' is missing. Please add it again with Update design.');
  if (!sheets[key]) { for (const k in sheets) if (Object.keys(sheets).length > 2) delete sheets[k]; sheets[key] = await loadImage(key ? await store.fileUrl(key) : first); }
  return sheets[key];
}
// the sides that have a design on them, worked out once for each design
async function sides(p) { const key = JSON.stringify([p.art || '', p.adjust, p.look.base]); if (p.sides && p.sidesOf === key) return p.sides; p.sides = sidesOf({ ...p }, await getSheet(p)); p.sidesOf = key; return p.sides; }
async function show(moveCamera = true) {
  await Promise.race([drawn, pause(900)]);                         // first the picture is on the screen, then the heavy work begins
  const p = now; if (shapeOf(p).broken) throw new Friendly(fullName(p) + ' cannot open right now. Your other products work.'); sheet = await getSheet(p); photo = p.look.background.asset ? await loadImage(await store.fileUrl(p.look.background.asset)) : null;
  $('stage').classList.add('away'); await pause(280);
  viewer.setShape(p.shape || 'box', p.booth); await wrap(viewer, sized(p, sheet), sheet, p.adjust, p.look.base);
  viewer.setWidth(p.width); viewer.restore(copy(seeing ? lookOf(p) : p.look), photo, moveCamera || p.mode === 'flat' ? null : viewer.camera(), p.mode); await sides(p);
  const L = shapeOf(p).label, px = p.px || sheet.width; viewer.setDetail(shapeOf(p).units ? px / (.04 * (2 * (p.booth?.d || 15) + (p.booth?.w || 32))) : L ? px * 100 / L.w : px / shapeOf(p).area.w / K);
  nameParts(viewer, p.shape || 'box', shapeOf(p), p); await makeCard(p); if (moveCamera) { gallery.reset(); backdrop.reset(); shop.fresh(); } else backdrop.apply(); fill(); $('stage').classList.remove('away');
}
// what the middle and the client's panel show: the real-life pictures and a small image of every side
let card = null; const small = {};
async function makeCard(p) { const have = lifeOf(p), life = {}; for (const id of LIFE_IDS) if (have[id]) try { life[id] = await fileUrl(have[id]); } catch { } card = { id: p.id, shape: p.shape, name: p.name, variant: p.variant, version: p.version, whatChanged: p.whatChanged, life, cover: p.thumb, thumbs: small[p.id] ??= {}, sides: p.sides }; }
const clientIds = () => ['angle', '3d', ...inOrder(now, LIFE_IDS.filter(id => card.life[id]), card.sides || [])], ids = clientIds;
let imagesT; function sideImages(again) {
  clearTimeout(imagesT); imagesT = setTimeout(async () => { const p = now, mine = card; let first = !again; for (const id of ['angle', '3d', ...(mine.sides || [])]) { if (mine.thumbs[id] && !again) continue; while (viewer.moving() && p === now) await pause(120); if (p !== now || mine !== card) return; mine.thumbs[id] = cut(viewer, 180, viewOf(id)).toDataURL('image/webp', .85); gallery.thumbs(); await pause(40); }
    if (p === now && mine === card && !viewer.moving()) mine.story = null; }, 250);
}
const remember = more => { state = { ...state, ...more }; return store.saveState(state); };
const lastSeen = p => { try { localStorage.setItem('packstudio-last', JSON.stringify({ name: p.name, thumb: p.thumb })); } catch { } };
const loader = makeLoader($('load')); let drawn = Promise.resolve();
function loading(p) {                                             // it ends only when the 3D is ready
  let was = null; if (!p) try { was = JSON.parse(localStorage.getItem('packstudio-last')); } catch { }
  loader.start({ src: p?.thumb, title: p?.title || (p ? 'Loading ' + fullName(p) : was?.name ? 'Loading ' + was.name : 'Loading your products'), key: ready ? p?.id : 'start', usual: ready ? 5 : 8, again: () => location.reload() }); document.querySelector('.r').classList.add('wait');
  // the finished picture, when there is one, stands there instead
  const c = p?.cover, soft = !!c && !p.title && c.of === coverKey(p) && !!store; $('load').classList.toggle('soft', soft); drawn = soft ? store.fileUrl(c.id).then(u => gallery.soon(u, true, p)).then(toolReady).catch(() => { }) : Promise.resolve();
}
const toolReady = () => dispatchEvent(new Event('tool-ready'));                       // the first screen may go now
const loaded = () => { loader.done().then(toolReady); gallery.here(); document.querySelector('.r').classList.remove('wait'); };
const inTime = job => Promise.race([job, new Promise((_, no) => setTimeout(() => no(new Error('Opening took longer than 60 seconds. Check your internet.')), 60000))]);
let ready = null;                                                 // the product that is fully on the screen
const openIt = p => { shell.close(); if (p === now) return; document.documentElement.scrollTo({ top: 0, behavior: 'smooth' }); return run('Opening ' + p.name + '…', () => openProduct(p), true); };          // on a phone the list is below the picture: go up, so the opened product is seen
// effects you try on Edit stay on Edit. The client sees the clean look, or the one you chose with Use for client
const CLEAN = { light: 100, lightAngle: -30, shadow: 100, shadowKind: 'none', material: 'standard', person: false }, effects = l => Object.fromEntries(Object.keys(CLEAN).map(k => [k, l[k] ?? CLEAN[k]])), clientLook = p => ({ ...CLEAN, ...p.clientLook }), lookOf = p => ({ ...p.look, ...clientLook(p) }), same = (a, b) => Object.keys(CLEAN).every(k => a[k] === b[k]), trying = p => !same(effects(p.look), clientLook(p));
function fillTry() { const a = !same(effects(now.look), CLEAN), b = trying(now); $('tryLook').classList.toggle('hide', !a && !b); $('lookReset').hidden = !a; $('lookUse').hidden = !b; $('lookUse').textContent = a ? 'Use for client' : 'Reset for client too'; }
const GREY = { colour: '#e6e6e6' }, calm = p => { p.look.background = copy(GREY); p.look.pose = 'closed'; p.look.fold = 100; p.look.person = clientLook(p).person; p.mode = 'design'; delete p.camera; delete p.view; };          // every product opens the same way: 3D view, front, soft grey. Nothing is kept from last time
async function openProduct(p) {
  if (p === ready && p === now) return; loading(p); if (dirty.size) await flush();
  now = p; calm(p); past = []; held = null; undoOff(); list.reveal(p); list.draw(); fillTitle();
  await inTime(show()); ready = p; sideImages(); share.box(); const fresh = p.thumbV !== 3 || METAL.includes(p.shape) && p.lit !== 4; if (fresh) picture(p); loaded(); lastSeen(p); if (fresh) changed(p, false); covers(p); await remember({ open: p.id });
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
  answer: p => p.status === 'approved' ? 'approved' : isDone(p) ? '' : answerOf(p)?.is || '',
});

function rename(p, name, company) { const set = () => { for (const q of whole(p)) { q.name = name; q.company = company; if (q !== now) changed(q, false); } }; whole(p).includes(now) ? change(set, false, 'Name changed') : set(); list.reveal(p); list.draw(); fillTitle(); if (now) { card && (card.name = now.name); share.box(); } }
// ---------- top left: the open product, click to rename ----------
function fillTitle() { heard(); if (!now || $('titleBox').querySelector('input')) return; $('title').textContent = $('title').title = now.name; $('title').title += '. Click to rename'; $('subtitle').replaceChildren(...(now.company ? [Object.assign(document.createElement('span'), { textContent: now.company })] : [])); }
$('title').onclick = () => {
  if (!now || busy || seeing) return; const i = el('input', { value: now.name, maxLength: 60 }); let over = false; i.setAttribute('aria-label', 'Product name');
  const end = ok => { if (over) return; over = true; const v = i.value.trim(); i.remove(); $('title').classList.remove('hide'); $('subtitle').classList.remove('hide'); if (ok && v && v !== now.name) rename(now, v, now.company); fillTitle(); };
  i.onkeydown = e => { if (e.key === 'Enter') end(true); if (e.key === 'Escape') end(false); }; i.onblur = () => end(true); $('title').classList.add('hide'); $('subtitle').classList.add('hide'); $('titleBox').append(i); i.select();
};

// ---------- right: design ----------
async function takeDesign(file, want, size) { const { sheet: s, tip, shape, px, words, checks, size: booth } = await readDesign(file, want, size); const art = await store.upload(await toBlob(s)); sheets[art] = s; return { art, tip, shape, px: px || 0, words, booth, checks, sheet: s }; }
const artOf = p => p.art || '';
let zipIn = false;          // the file came from Add product: the window closes and the product opens
const win = startProductWindow({
  say, read: takeDesign, sheet: (art, shape) => getSheet({ art, shape }), upload: b => store.upload(b), fileUrl: id => fileUrl(id), lifeOf: p => lifeOf(p), size: sizeText,
  folders: () => list.folders(), folder: () => list.folder() || now?.company || '', look: shape => ({ ...copy((products.find(q => (q.shape || 'box') === shape) || FIRST).look), ...CLEAN, background: copy(GREY) }),
  kept: key => state.drafts?.[key], keep: (key, d) => { const drafts = { ...state.drafts }; if (d) drafts[key] = d; else delete drafts[key]; state = { ...state, drafts }; clearTimeout(win.t); win.t = setTimeout(() => remember({}).catch(() => { }), 700); },
  same: (shape, width) => { const size = sizeText({ shape, width }); return size && shape !== 'booth' && products.find(p => !p.deleted && (p.shape || 'box') === shape && sizeText(p) === size); },
  more: p => { const all = whole(p), n = Math.max(1, ...all.map(q => +(/^Design (\d+)$/.exec(q.variant || '') || [])[1] || 0)) + 1; if (!p.variant) p.variant = 'Design 1'; p.group ||= p.id; const { stale, camera, view, id, history, before, base, whatChanged, ...doc } = p, q = { ...copy(doc), id: 'p' + Date.now().toString(36), variant: 'Design ' + n, sizeAt: Date.now(), version: 1, status: 'sent', approvedBy: '', approvedOn: '', at: Date.now() }; products.push(q); changed(p, false); changed(q, false); list.draw(); share.joined(q); return q; },
  less: p => { p.deleted = true; changed(p, false); list.draw(); share.touched(); say(fullName(p) + ' deleted. You can bring it back from Deleted products.'); },
  clientOf: shape => { const L = [...new Set(products.filter(p => !p.deleted && (p.shape || 'box') === shape).map(p => p.company))]; return L.length === 1 ? L[0] : ''; }, addLife: (p, id, file) => { const job = () => setLife(p, { [id]: file }, artOf(p)); p === now ? (change(job, false, 'Picture added'), makeCard(p).then(() => gallery.thumbs())) : (job(), changed(p, false)); }, place: d => { if (d.kind === 'update') { now.place = d.place; changed(now, false); } }, rename: (p, name, company) => rename(p, name, company), closed: () => { list.draw(); share.touched(); }, sheetOf: p => getSheet(p), renew: (p, n) => { Object.assign(p, { ...n, words: [], logo: null, lite: null, version: (p.version || 1) + 1, status: 'sent', approvedBy: '', approvedOn: '' }); changed(p); flush(); }, parts: (p, parts) => { p.parts = parts; changed(p); }, fresh: (p, n) => { if (n.cap && !p.look.capOwn) p.look.capColour = n.cap; Object.assign(p, { full: '', art: n.art, px: n.px, file: n.file, words: n.words || [], areas: [], logo: null, lite: null, adjust: { dx: 0, dy: 0, scale: 100 } }); changed(p); }, move: (p, adjust) => { p.adjust = adjust; changed(p); }, landed: p => p === now ? run('Updating ' + fullName(p) + '…', async () => { await show(); picture(p); }, true) : openIt(p), mates: p => whole(p).sort((a, b) => (a.sizeAt || 0) - (b.sizeAt || 0)), open: p => openIt(p), lookOf: p => lookOf(p), picture: (p, blob) => saveFile(fileName(p, 'Front') + '.png', blob),
  details: (p, more) => { const set = () => Object.assign(p, more); if (p !== now) { set(); return changed(p, false); } change(set, false, 'Details changed'); viewer.setWidth(p.width); nameParts(viewer, p.shape || 'box', shapeOf(p), p); card.whatChanged = p.whatChanged; fill(); gallery.lit(); },
  keyline: async (p, part) => { try { await makeKeyline(p, part); } catch (e) { say(cancelled(e) ? 'Download cancelled' : e instanceof Friendly ? e.message : 'The keyline could not download. Please try again.'); } }, finish: (d, from) => finish(d, from), zip: () => { zipIn = true; $('restoreFile').click(); },
});
$('pdf').querySelector('span').textContent = 'Open detailed PDF';
$('add').onclick = () => win.open('new'); $('update').onclick = () => win.open('update', now); $('heard').querySelector('.done').onclick = e => { if (e.currentTarget.classList.contains('no')) $('update').click(); };          // the next step after a change is the corrected design
const setLife = (p, more, art) => { p.life = { ...(p.life || madeFrom(p)?.life || {}), ...more }; p.lifeFor = { ...p.lifeFor, ...Object.fromEntries(Object.keys(more).map(k => [k, art])) }; };
function finish(d, from) {
  if (d.kind === 'update') return run('Updating the design…', async () => {
    loading({ ...now, title: 'Updating ' + fullName(now) }); try {
      const old = { art: artOf(now), px: now.px || 0, words: now.words || [], booth: now.booth || null, file: now.file, adjust: copy(now.adjust), version: now.version, small: smallOf(await getSheet(now)) }, { small, checks, ...n } = d.d;
      change(() => { Object.assign(now, { art: n.art, px: n.px, words: n.words || [], booth: n.booth || now.booth, soft: n.soft || '', file: n.file, adjust: n.adjust || { dx: 0, dy: 0, scale: 100 }, history: [old, ...(now.history || [])].slice(0, 5), ...shownTo(now, old, n, d.show), version: now.version + 1, status: 'sent', approvedBy: '', approvedOn: '', whatChanged: d.show ? (d.changed || '').trim() : '', width: d.width || 0, place: d.place }); if (Object.keys(d.life).length) setLife(now, d.life, n.art); }, true, 'Design updated');
      await show(); picture(now);
    } finally { loaded(); }
  }, true);
  run('Adding ' + d.name + '…', async () => {
    loading({ title: 'Adding ' + d.name, thumb: `shape-${d.shape}.jpg` });
    try {
      const { small, checks, ...n } = d.d, base = products.find(q => (q.shape || 'box') === d.shape) || FIRST, p = { ...copy(FIRST), id: 'p' + Date.now().toString(36), shape: d.shape, width: d.width || 0, words: n.words || [], full: n.full || '', fullTrim: !!n.fullTrim, booth: n.booth || null, parts: d.parts || null, px: n.px, soft: n.soft || '', thumb: '', thumbV: 0, name: d.name.trim(), company: d.company.trim(), look: { ...copy(base.look), ...CLEAN, pose: 'closed', fold: 100, ...(d.shape === 'bucket' ? { shadowKind: 'soft' } : {}), ...shapeOf(d).start, ...(n.cap ? { capColour: n.cap } : {}) }, clientLook: null, file: n.file, art: n.art, life: {}, lifeFor: {}, place: d.place || '', order: Math.max(0, ...products.map(q => q.order)) + 1, at: Date.now() };
      setLife(p, d.life, n.art);
      if (d.kind === 'size') { if (!from.variant) from.variant = d.firstVariant.trim(); from.group ||= from.id; Object.assign(p, { group: from.group, variant: d.variant.trim(), sizeAt: Date.now(), order: from.order, name: from.name, company: from.company }); changed(from, false); }
      products.push(p); await openProduct(p); changed(p, false); if (d.kind === 'size') share.joined(p);
    } catch (x) { loaded(); throw x; }
  }, true);
}
async function makeKeyline(p, part) {
  if (part !== undefined) return saveFile(fileName(p, shapeOf(p).label.panels[part][0].replace(' panel', '') + ' keyline') + '.svg', new Blob([sideKeylineSvg(p, part)], { type: 'image/svg+xml' }));
  let photo; if (p.id === now?.id) photo = viewer.draw(700, 700, { view: 'angle', person: false, background: { colour: '#e9ebe9' } }).toDataURL('image/jpeg', .85); else { const i = await loadImage(`shape-${p.shape}.jpg`), c = canvas(700, 700); c.getContext('2d').drawImage(i, 0, 0, 700, 700); photo = c.toDataURL('image/jpeg', .85); }
  const size = sizeText(p); await saveFile(fileName(p, 'Keyline') + '.svg', new Blob([keylineSvg(p, photo, [p.company, size && `${shapeOf(p).noun} size ${size}`])], { type: 'image/svg+xml' }));
}

// ---------- right: background ----------
const backdrop = makeBackground($, { viewer: () => viewer, sheet: () => sheet, changed: () => { if (LIFE_IDS.includes(gallery.showing())) gallery.show('angle'); } });

// ---------- right: download (each button does its job and shows its own progress) ----------
async function download(id, job) {
  if (busy) return; const b = $(id), name = b.textContent, show = t => { b.textContent = t;  }; busy = true; note(name); lock(); show('Making…');
  try { while (viewer.moving()) await pause(80); await job(show); show('Downloaded ✓'); await pause(1800); }
  catch (e) { cancelled(e) ? say('Download cancelled') : e instanceof Friendly ? say(e.message) : crash(e, () => download(id, job)); }
  show(name); busy = false; lock();
}
// ---------- old and new design, one over the other ----------
const older = p => p?.before?.art ? p.before : null;                  // only a change he decided to show
async function oldNew(b) {
  const p = now, h = older(p), t = b.textContent; if (!h || busy) return; b.disabled = true; b.textContent = 'Loading both designs…';
  try { const [{ openCompare, leave }, pics] = await Promise.all([import('./parts/oldnew.js'), real.use(async () => { const q = { ...p, look: lookOf(p) }; await real.put({ ...q, adjust: h.adjust || p.adjust, booth: h.booth || p.booth, sheet: () => getSheet({ art: h.art, name: p.name }) }); const v = await real.start(), a = cut(v, 1400, 'angle'); await real.put({ ...q, sheet: () => getSheet({ ...p, lite: null }) }); return [a, cut(v, 1400, 'angle')]; })]); b.textContent = t; b.disabled = false; for (const q of ['thumbs', 'mode']) $(q).addEventListener('pointerdown', leave, { once: true, capture: true }); await openCompare({ home: $('gstage'), bar: true, name: fullName(p), oldImage: pics[0], newImage: pics[1] }); }
  catch (e) { console.warn(e); say('The two designs could not open. Please try again.'); } b.textContent = t; b.disabled = false;
}
// ---------- the middle, the downloads and the client's side: the same pieces as on the client's page ----------
let seeing = false; const settle = async () => { while (viewer.moving()) await pause(80); };          // seeing: you look at what the client sees
const big = makeBig(document.body), chip = makeChip($('msg')), allIds = () => [...clientIds(), ...(gallery.hasCompare() ? ['compare'] : [])], front = async () => { await settle(); return viewer.draw(1400, 1400, { view: 'front', transparent: true, person: false }); };
const gallery = makeGallery($, { rail: true, picture: async id => { if (card.life[id]) return loadImage(card.life[id]); await settle(); return cut(viewer, 1000, viewOf(id)); }, tap: (id, pic) => big(id, pic, { stage: () => $('stage'), ids, show: x => gallery.show(x), quick: x => card.life[x] || card.thumbs[x], full: async x => x === 'compare' ? png(await gallery.compareFile(true)) : card.life[x] ? asPng(card.life[x]) : png(x === 'angle' ? cut(viewer, 1600) : cut(viewer, 1600, viewOf(x))) }), product: () => card, ids, viewer: () => viewer, live: () => !!card, setMode: (m, dir) => { now.mode = m; viewer.setMode(m, now.look.pose === 'flat' ? 'closed' : now.look.pose, dir); },
  one: (name, id, free) => get.one(name, async () => { if (free?.call) return png(backdrop.behind(await free())); if (LIFE_IDS.includes(id)) return asPng(card.life[id]); await settle(); const n = seeing ? 2000 : +$('size').value || 4000; return png(backdrop.behind(viewer.draw(n, n, { ...(free ? { fit: true } : { view: viewOf(id) }), transparent: true }))); }),
  bare: side => bareSide(now, side), size: () => sizeText(now), front, say });
const get = makeDownloads($, { product: () => card, ids: allIds, ready: () => !busy && !!card, client: () => now.company, chip, sheet: makeSheet(document.body), background: () => backdrop.now(), look: true, pdfName: () => (now.shape === 'bucket' || shapeOf(now).guides) && whole(now).length > 1 ? now.name + ' all designs' : '', image: async id => { if (id === 'compare') return png(backdrop.behind(await gallery.compareFile(backdrop.isDark()))); if (card.life[id]) return asPng(card.life[id]); await settle(); return png(backdrop.behind(cut(viewer, 2000, viewOf(id)))); }, before: () => Promise.resolve(true), pdf: async tell => { await settle(); const all = whole(now).sort((a, b) => (a.sizeAt || 0) - (b.sizeAt || 0)); if ((now.shape === 'bucket' || shapeOf(now).guides) && all.length > 1) return (await import('./parts/allpdf.js')).saveAllPdf(await Promise.all(all.map(async p => ({ ...p, full: p.full ? await fileUrl(p.full) : '', look: lookOf(p), sheet: () => getSheet({ name: p.name, art: p.lite?.of === p.art ? p.lite.id : p.art }) }))), maker(), tell); return savePdf(viewer, now, await getSheet({ ...now, lite: null }), { ...maker(), blob: true }, tell); } });
$('clientSide').innerHTML = ABOUT; $('answerSide').innerHTML = ANSWER + FEEDBACK; const mail = makeFeedback($, { product: () => fullName(now), link: () => share.address() || location.origin, maker: () => maker(), say }), shell = makeShell($, { home: document.body, menu: () => true, link: () => share.link(), title: () => fullName(now), say }); $('toClient').onclick = () => $('client').click(); $('toEdit').onclick = () => $('edit').click(); const about = makeAbout($, { product: () => card, full: () => now, shape: () => now.shape, say, designer: () => maker().name, kind: () => shapeOf(now).name, size: () => sizeText(now), date: () => now.at || Date.now(), older: () => !!older(now), oldNew });
// Approve and Ask for a change really work here too: the answer is saved and shows on Edit at once
const answer = makeAnswer($, { product: () => card, answer: () => now.status === 'approved' ? { is: 'approved', at: now.approvedOn || Date.now() } : answerOf(now), say, designer: () => maker().name, sent: () => 'Saved. You will see it on Edit too.', send: async (_, a) => { const p = now, id = `own_${p.id}-v${p.version}`, doc = { link: 'own', product: p.id, version: p.version, name: p.name, client: p.company, ...a }; await store.set('answers/' + id, doc); if (a.is === 'change' && p.status === 'approved') { p.status = 'sent'; changed(p, false); } hear([...answers.filter(q => q.id !== id), { ...doc, id }]); } });
const panel = { fill() { mail.fill(); about.fill(); answer.fill(); }, answer: () => answer.fill(), leave: () => answer.leave() };
// two screens, one job each. Edit: make changes. Client page: check and send
const asClient = job => { const t = trying(now) && !seeing; if (t) viewer.setLook(clientLook(now)); try { return job(); } finally { if (t) viewer.setLook(effects(now.look)); } };        // drawn with the client's look, then back at once
let want = false, moving = false; const pressed = () => { $('edit').setAttribute('aria-pressed', !want); $('client').setAttribute('aria-pressed', want); };
// nothing comes in between: the yellow glides, and the columns change softly
async function screen(client) {
  if (!now || !card) return; want = client; pressed(); if (moving) return; moving = true; const soft = on => document.body.classList.toggle('turning', on);
  try { while (want !== seeing) { soft(true); await pause(170); swap(want); await pause(60); soft(false); await pause(200); } } finally { soft(false); moving = false; }
  // you see at once where you are, and on Edit what to tap
  if (innerWidth <= 900) document.documentElement.scrollTo({ top: 0, behavior: 'smooth' }); if (!client) $('update').animate([{}, { background: '#f5dc8c' }, {}, { background: '#f5dc8c' }, {}], { duration: 1800, delay: 250, easing: 'ease-in-out' });
}
function swap(client) {
  undoOff(); seeing = client; document.body.classList.toggle('seeing', seeing); backdrop.reset(); shop.fresh(); $('title').title = seeing ? now.name : now.name + '. Click to rename'; $('toolSide').hidden = seeing; $('clientSide').hidden = $('answerSide').hidden = $('toEdit').hidden = !seeing;
  if (trying(now)) { viewer.setLook(seeing ? clientLook(now) : effects(now.look)); if (seeing) sideImages(true); viewer.centre(); }
  panel.leave(); panel.fill(); gallery.thumbs(); gallery.show('angle'); share.box();
}
$('client').onclick = () => screen(true); $('edit').onclick = () => screen(false);

// the logo is home: always back to the tool, product in the first view
{ const home = $('tool'), go = () => { screen(false); if (now && !busy) gallery.show('angle'); }; home.classList.add('home'); home.tabIndex = 0; home.title = 'Home'; home.setAttribute('role', 'button'); home.onclick = go; home.onkeydown = e => { if (e.key === 'Enter') go(); }; }

// ---------- real-life pictures, and the link for a client ----------
const fileUrl = id => id[0] === '@' ? id.slice(1) : store.fileUrl(id);   // @ = a picture that came with the tool
// a product shows only its own pictures, and only those made for the design it has now
function lifeOf(p) {
  const own = Object.values(madeFrom(p)?.life || {}), have = p.life || madeFrom(p)?.life || {}, out = {};
  for (const id of ALL_LIFE) { const f = have[id]; if (f && (f[0] === '@' ? own.includes(f) && !p.art : (p.lifeFor?.[id] ?? artOf(p)) === artOf(p))) out[id] = f; } return out;
}
let answers = []; const answerOf = p => answers.filter(q => q.product === p.id && q.is && (q.version || 1) === p.version).sort((x, y) => x.at < y.at ? 1 : -1)[0];
share = startShare({ lookOf, gone: id => products.some(p => p.id === id && p.deleted), now: () => now, products: () => products.filter(p => !p.deleted), store: () => store, sheetOf: p => getSheet({ ...p, lite: null }), sides, maker: () => maker(), lifeOf, fileUrl, say, chip, seeing: () => seeing, draw: () => list.draw(), loader: makeLoader($('wait')), busy: () => busy || win.isOpen() || paused, shape: shapeOf, size: sizeText, answer: q => answerOf(q) });
// a change you marked as done is finished. If the client writes again, it is new and shows again
const isDone = p => { const a = answerOf(p); return a?.is === 'change' && a.at === p.doneAt; };
const approvedNew = p => p.status === 'approved' && p.approvedFrom === 'client' && answerOf(p)?.is === 'approved' && answerOf(p).at !== p.doneAt, changeNew = p => p.status !== 'approved' && answerOf(p)?.is === 'change' && !isDone(p);
const waiting = makeWaiting($, { now: () => now, open: p => openIt(p), yes: approvedNew, waiting: () => products.filter(p => !p.deleted && (changeNew(p) || approvedNew(p))).sort((x, y) => approvedNew(x) - approvedNew(y) || (answerOf(x).at < answerOf(y).at ? 1 : -1)), done: p => { const at = p.at, yes = approvedNew(p); change(() => { p.doneAt = answerOf(p).at; }, false, yes ? 'Seen' : 'Marked as done'); p.at = at; heard(); list.draw(); } });
function heard() { waiting.draw();                                                // the approval, in one place: green when approved, yellow when a change is asked
  const a = now && answerOf(now), yes = now?.status === 'approved', no = !yes && a?.is === 'change' && !isDone(now); $('heard').classList.toggle('hide', !yes && !no); $('agree').hidden = yes; if (!yes && !no) return;
  $('heard').querySelector('.done').className = 'done ' + (yes ? 'yes' : 'no'); $('heardMark').innerHTML = yes ? ICON.tick : ICON.note; $('heardWhat').textContent = yes ? 'Approved' : 'Client wants a change'; $('heardSaid').textContent = yes ? longDate(now.approvedOn || Date.now()) : a.said ? `“${a.said}”` : ''; $('heardWhere').hidden = $('heardNext').hidden = !no; if (no) $('heardWhere').textContent = [now.company, fullName(now), 'Version ' + now.version].filter(Boolean).join(' · ') + '\n' + longDate(a.at) + ', ' + new Date(a.at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }); $('heardUndo').hidden = !yes; $('heardBy').hidden = !yes; $('approvedBy').value = now.approvedBy || '';
}
function hear(all) {                                              // the client's answer fills the approval by itself
  answers = all; for (const p of products) { const a = answerOf(p); if (!a || a.at === p.ignored) continue;
    if (a.is === 'approved' && p.status !== 'approved') { Object.assign(p, { status: 'approved', approvedBy: a.client || p.company, approvedOn: new Date(a.at).toLocaleDateString('en-CA'), approvedFrom: 'client' }); changed(p, false); } if (a.is === 'change' && p.status === 'approved' && p.approvedFrom === 'client') { p.status = 'sent'; changed(p, false); } }
  heard(); list.draw(); if (seeing) panel.answer();
}
$('agree').onclick = () => { change(() => Object.assign(now, { status: 'approved', approvedBy: now.approvedBy || '', approvedOn: new Date().toLocaleDateString('en-CA'), approvedFrom: 'you' }), false, 'Marked as approved'); heard(); list.draw(); };
$('heardUndo').onclick = () => { change(() => Object.assign(now, { status: 'sent', approvedBy: '', approvedOn: '', ignored: answerOf(now)?.at || '' }), false, 'Approval removed'); heard(); list.draw(); };

// ---------- the box: views, Design / Keyline / Flat, and moving it ----------
const press3d = () => { if (gallery.mode() !== 'design') gallery.setMode('design'); };
const setPose = p => { change(() => { now.look.pose = p; now.look.fold = 100; viewer.setPose(p); }, false, ''); fillPose(); };
$('open').onclick = () => { press3d(); setPose(now.look.pose === 'open' ? 'closed' : 'open'); };
function fillPose() { const l = now.look; $('fold').value = l.fold ?? 100; $('open').classList.toggle('hide', !l.opens); $('open').textContent = l.pose === 'open' ? 'Close box' : 'Open box'; }

const dragged = () => gallery.turned();
$('stage').addEventListener('pointerdown', () => document.activeElement?.blur());
$('stage').addEventListener('dblclick', () => viewer.centre());

// ---------- version and what's new ----------
window.VERSION_NAME = VERSION; $('versionName').innerHTML = ICON.clock + '<span></span>'; $('versionName').lastChild.textContent = 'Version history'; $('versionName').lastChild.append(el('em', { textContent: ' · ' + VERSION.split(' ')[0], style: 'font-style:normal' })); $('signOut').innerHTML = ICON.leave + '<span>Sign out</span>';
$('newsList').append(...VERSIONS.map(v => el('div', {}, el('h3', { textContent: v.name }), el('p', { className: 'note', style: 'margin:0', textContent: v.why }), el('ul', {}, ...v.changes.map(c => el('li', { textContent: c }))))));
$('newsNext').querySelector('ol').append(...NEXT.map(t => el('li', { textContent: t })));
const news = on => { $('news').classList.toggle('on', on); $('news').inert = !on; if (on) $('newsClose').focus(); else $('versionName').focus(); };
$('versionName').onclick = () => news(true); $('newsClose').onclick = () => news(false);
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('news').inert) news(false); });

$('approvedBy').onchange = e => change(() => { now.approvedBy = e.target.value.trim(); }, false, 'Name changed');

const maker = () => state.maker || MAKER;
function fill() {  settings.fill(); fillPose(); fillTitle(); list.draw(); get.count(); if (seeing) panel.fill(); share.box(); }                    // put the open product's values on the screen
const settings = startSettings({ now: () => now, viewer: () => viewer, sheet: () => sheet, shape: () => sized(now, sheet), busy: () => busy, products: () => products, change, changed, run, show, say, crash, sideImages, remember, maker, effects, CLEAN, fillTry, press3d, setPose, fillPose, lit: () => gallery.lit() });
const shop = makeStore($, { product: () => ({ ...card, shape: now.shape, company: now.company, kind: shapeOf(now).name, size: sizeText(now) }), tab: () => {              // your own page has no link of its own, so the new tab gets the product from here
  const p = now, made = share.plain(p), life = {}; window.storePage = async () => { for (const [k, v] of Object.entries(lifeOf(p))) life[k] = await fileUrl(v); return JSON.stringify({ client: p.company, designer: maker().name, maker: maker(), product: { ...made, sides: await sides(p), life, thumbs: { ...card.thumbs }, design: await store.fileUrl(p.art) } }); };
  window.open('/own-store?store=' + p.id, '_blank');
} });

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
$('restore').onclick = () => { zipIn = false; $('restoreFile').click(); };
$('restoreFile').onchange = e => { const f = e.target.files[0], go = zipIn; zipIn = false; e.target.value = ''; if (f && go) win.close(); if (f) run(go ? 'Reading the product…' : 'Reading the backup…', async () => { if (!now) loader.start({ title: 'Loading your products', key: 'restore', usual: 25, again: () => location.reload() }); else if (go) loading({ id: 'zip', title: 'Adding ' + f.name.replace(/\.zip$/i, '').replace(/_+/g, ' ') });
  try {
  const b = await readBackup(f); let n = 0, i = 0; for (const q of b.products) { if (!now) loader.step(i++ / b.products.length); const have = products.find(p => p.id === q.id); if (have && !have.deleted) continue; const p = await putBack(q, b.blob, x => store.upload(x)); p.deleted = false; if (have) Object.assign(have, p); else products.push(p); changed(have || p, false); n++; }
  if (!now && n) { await flush(); location.reload(); return new Promise(() => { }); } list.draw(); if (go) { const p = products.find(q => !q.deleted && b.products.some(x => x.id === q.id)); if (p && p !== now) await openProduct(p); else if (now) loaded(); } return n ? go ? `${n} product${n > 1 ? 's' : ''} added` : `${n} product${n > 1 ? 's' : ''} brought back. The others were not touched.` : go ? 'This product is already here.' : 'Nothing is missing. All the products in this backup are already here.';
  } catch (e) { if (go && now) loaded(); throw e; }
}, go); };
function remindBackup() { const from = state.backupAt || state.backupFrom; if (!from) { remember({ backupFrom: Date.now() }).catch(() => { }); } const days = from ? Math.floor((Date.now() - from) / 864e5) : 0; $('remind').classList.toggle('hide', days < 7); $('remindText').textContent = state.backupAt ? `Last backup: ${days} days ago` : 'No backup yet'; }
$('remindGo').onclick = () => { $('moreSet').open = $('backupSet').open = true; $('backupSet').scrollIntoView({ behavior: 'smooth' }); $('backup').click(); };

// ---------- start ----------
async function start() {
  try { viewer = window.viewer ??= createViewer($('stage'), { onDrag: dragged, onLost: () => crash(new Error('The 3D picture stopped (graphics card reset)')) }); }
  catch (e) { throw new Friendly('This browser cannot show 3D. Please update your browser or try another one.'); }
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
  const first = live.find(q => q.id === state.open) || live[0]; if (!first) return empty(); if (dirty.size) flush();
  // the last product opens. If exactly this one is broken, the next kind of product opens instead
  let p = null; for (const q of [first, ...live.filter((x, i) => x !== first && live.findIndex(y => (y.shape || 'box') === (x.shape || 'box')) === i)]) {
    now = q; calm(q); loading(q); list.draw(); $('title').textContent = fullName(q);
    try { await inTime(show()); p = q; break; } catch (e) { console.error(e); if (q === live.at(-1) || live.length === 1) throw e; broken.push(fullName(q)); }
  } if (!p) throw new Friendly('Your products could not open right now.');
  ready = p; loaded(); if (p.thumbV !== 3) changed(p); else $('saved').textContent = savedText();
  sideImages(); covers(p); gallery.firstTip(); lastSeen(p); const ears = () => { if (!document.hidden && !paused) store.all('answers').then(hear).catch(() => { }); }; ears(); setInterval(ears, 10000); addEventListener('focus', ears); document.addEventListener('visibilitychange', ears); share.start(); remindBackup(); if (broken.length) setTimeout(() => say('Not working right now: ' + broken.join(', ') + '. Everything else works.'), 1200);
  setTimeout(async () => { for (const q of products) for (const id of [q.cover?.id, onPhone() ? '' : q.art]) if (id && !q.deleted && q !== now) { try { const u = await store.fileUrl(id); await new Promise(ok => { const i = new Image(); i.onload = i.onerror = ok; i.src = u; }); } catch { } } }, 1500);   // bring the others in quietly
}
// nothing here yet: bring your products back, or add the first one
function empty() {
  toolReady(); loader.off(); document.querySelector('.r').classList.remove('wait'); document.body.classList.add('nothing'); $('title').textContent = 'Welcome'; const b = el('button', { className: 'btn dark', textContent: 'Bring back from a backup', onclick: () => $('restoreFile').click() }), c = el('button', { className: 'btn', textContent: 'Add product', onclick: () => $('add').click() });
  $('mid').append(el('div', { id: 'empty' }, el('h2', { textContent: 'No products yet' }), b, c)); const t = setInterval(() => { if (now && now === ready) { clearInterval(t); document.body.classList.remove('nothing'); $('empty').remove(); share.start(); } }, 300);
}
let sureOut = 0; $('signOut').onclick = async () => {
  const word = $('signOut').lastElementChild; if (innerWidth <= 900 && !sureOut) { word.textContent = 'Tap again to sign out'; sureOut = setTimeout(() => { sureOut = 0; word.textContent = 'Sign out'; }, 4000); return; } if (dirty.size) await flush(); if (!await window.signOut()) say('No internet, so you are still signed in. Please try again.'); };
loading(); run('Loading your products…', start, true);

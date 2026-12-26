// VERSION v34k
// product.js: the one window for adding a product, updating its design and adding a size.
// Left: a checklist that ticks itself and says what is left. Right: only the step you are on.
import { Friendly } from './report.js';
import { SHAPES } from './shapes.js';
import { follow } from './phone/back.js';
import { LIFE, prompt, square } from './life.js';
import { loadImage, canvas } from './artwork.js';
import { ICON } from './icons.js';
import * as real from './client/real3d.js';
import { fullName, sidesOf } from './sides.js';
import { middle } from './parts/middle.js';
import { cut, png } from './pictures.js';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const $ = id => document.getElementById(id), copy = o => structuredClone(o), DESIGN = /\.(svg|pdf|ai)$/i, PIC = /\.(png|jpe?g|webp)$/i;
const nice = f => f.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
export const smallOf = s => { const k = 130 / Math.max(s.width, s.height), c = canvas(s.width * k, s.height * k), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .75); };

export function startProductWindow(ask) {
  let d = null, base = null, step = 'shape', working = '', wrong = null, turn = 0; const box = $('product'), left = $('steps'), right = $('stepBody'), foot = $('stepFoot'); 
  const STEPS = [['shape', 'Shape'], ['name', 'Name and client'], ['design', 'Flat design'], ['check', 'Check in 3D'], ['life', 'Real-life pictures']];
  let place = null, busyOn = null;          // place = the picture on the keyline: { file, view }. busyOn = its result, when Next is pressed
  const steps = () => update() && (d.d || place) ? [...STEPS, ['both', 'Before and after']] : STEPS;
  const update = () => d.kind === 'update', needFirst = () => d.kind === 'size' && !base.variant;
  const done = { shape: () => !!d.shape && d.shape !== 'other', name: () => !!(d.name.trim() && d.company.trim()) && (d.kind !== 'size' || !!d.variant.trim() && (!needFirst() || !!d.firstVariant.trim())), design: () => !!d.d || (update() && !place), check: () => d.seen || (update() && !d.d && !place), life: () => LIFE.every(q => d.life[q.id]), both: () => !!d.both };
  const leftOver = () => STEPS.filter(([id]) => id !== 'life' && !done[id]()).map(q => q[0] === 'name' && d.kind === 'size' ? 'Variant name' : q[1]);
  const keep = () => { if (d.kind !== 'update' || d.d) ask.keep(d.key, JSON.parse(JSON.stringify(d))); };

  // ---------- left: the checklist ----------
  function draw() {
    const rest = leftOver(), n = LIFE.filter(q => d.life[q.id]).length, bad = !working && ( d.d?.checks?.some(c => !c[0]) || (wrong && !d.d));
    const bare = false, small = { shape: bare ? 'Box · Size missing' : SHAPES[d.shape]?.name || 'Choose one', name: d.kind === 'size' ? d.variant || 'Type the variant' : [d.name, d.company].filter(Boolean).join(' · ') || 'Type both', both: d.show ? 'Your client sees it' : 'Only you see it', design: working || (place && !d.d ? 'Move it, zoom it, then Next' : '') || (wrong && !d.d ? 'This file did not fit' : d.d ? bad ? 'Works, but look at the red points' : d.d.file : update() ? 'The design you have now' : 'SVG, PDF or JPEG'), check: d.seen ? 'Checked' : update() && !d.d && !place ? 'Nothing new to check' : 'After the design', life: n ? `${n} of 3 added` : 'Can be added later' };
    left.replaceChildren(...steps().map(([id, name]) => { const ok = done[id]() && !(id === 'shape' && bare), red = id === 'design' && bad; return el('li', {}, Object.assign(el('button', { className: 'stepRow' + (id === step ? ' on' : '') + (ok ? ' ok' : '') + (red ? ' bad' : ''), onclick: () => go(id) }, el('i', { innerHTML: red ? '!' : ok ? ICON.tick : '' }), el('span', {}, el('b', { textContent: id === 'name' && d.kind === 'size' ? 'Variant name' : name }), el('small', { textContent: small[id] }))))); }), ...(d.kind === 'new' ? [el('li', { className: 'zipIn' }, el('button', { className: 'stepRow', onclick: () => ask.zip() }, el('i', { innerHTML: ICON.zip }), el('span', {}, el('b', { textContent: 'Upload ZIP' }), el('small', { textContent: 'A finished product, ready to use' }))))] : []));
    $('stepLeft').textContent = working || (rest.length ? `${rest.length} thing${rest.length > 1 ? 's' : ''} left` : update() ? d.d ? 'Ready to update' : bare ? 'Size missing' : 'Everything is up to date' : bare ? 'Ready. Size can be added later' : 'Everything needed is ready');
    const last = $('stepEnd'); last.textContent = update() ? d.d || place ? 'Update design' : 'Done' : d.kind === 'size' ? 'Add variant' : 'Add product'; last.disabled = !!rest.length || !!working; last.className = rest.length || (update() && !d.d) ? '' : 'dark'; $('stepEnd').hidden = step === 'both'; $('stepAgain').hidden = !(d.kind === 'new' && (d.d || d.name || d.shape));
  }
  // one next-step button at the bottom right. It is grey, and says why, until the step is done
  function next(text, to, ok = true, why = '') { const all = !leftOver().length, b = el('button', { className: 'dark', textContent: text, disabled: !ok || !!working, onclick: () => { if (!quick()) go(to); } }); if (all && to !== 'check') b.className = ''; foot.replaceChildren(el('span', { className: 'note', textContent: ok ? '' : why }), b); }

  // ---------- right: one step at a time ----------
  const head = (title, words) => [el('h2', { textContent: title }), ...(words ? [el('p', { className: 'note', style: 'margin:-4px 0 16px', textContent: words })] : [])];
  const keylineButton = () => el('button', { className: 'plain btn', innerHTML: ICON.down + 'Download keyline', onclick: async e => { const b = e.currentTarget; if (b.disabled) return; b.disabled = true; await ask.keyline(d.d || update() ? { ...base, ...asProduct() } : asProduct()); b.disabled = false; } });
  const asProduct = () => ({ shape: d.shape, name: d.name || 'New product', company: d.company, variant: d.variant || '', version: update() ? base.version : 1, booth: d.d?.booth || base?.booth || null, width: d.width || 0 });
  // the box has no fixed size, so it asks for its width. The other shapes know their own size
  const widthField = () => d.shape !== 'box' ? '' : el('label', { className: 'narrow', textContent: 'Box width in mm. The other sizes follow by themselves' }, el('input', { type: 'number', min: 10, max: 3000, value: d.width || '', oninput: e => { d.width = Math.max(0, Math.min(3000, +e.target.value || 0)); keep(); draw(); } }));
  const forReal = () => ({ ...asProduct(), px: d.d ? d.d.px : base?.px, adjust: (d.d ? d.d.adjust : base?.adjust) || { dx: 0, dy: 0, scale: 100 }, look: update() ? base.look : ask.look(d.shape), sheet: () => d.d ? ask.sheet(d.d.art, d.shape) : ask.sheetOf(base) });
  const PANES = {
    shape() {
      if (d.shape === 'other') {
        // the prompt lives in one file, new-product.txt. When it learns something, this box shows it too
        const box = el('textarea', { className: 'shapeWords', readOnly: true, value: 'Loading the prompt…', rows: 14 }), b = el('button', { className: 'plain btn dark', disabled: true, innerHTML: ICON.copy + '<span>Copy the prompt</span>' }); box.setAttribute('aria-label', 'The prompt'); let words = '';
        const load = async () => { try { const r = await fetch('./new-product.txt', { cache: 'no-cache' }), t = r.ok ? await r.text() : ''; if (!t || /^\s*</.test(t)) throw new Error('no prompt'); words = box.value = t; b.lastChild.textContent = 'Copy the prompt'; } catch (e) { console.warn(e); box.value = 'The prompt could not load. Check your internet and try again.'; b.lastChild.textContent = 'Try again'; } b.disabled = false; };
        b.onclick = async () => { if (!words) { b.disabled = true; box.value = 'Loading the prompt…'; return load(); } let ok = true; try { await navigator.clipboard.writeText(words); } catch { ok = false; box.select(); } b.lastChild.textContent = ok ? 'Copied' : 'Please copy the marked text'; setTimeout(() => { b.lastChild.textContent = 'Copy the prompt'; }, 2500); }; load();
        foot.replaceChildren(el('button', { textContent: '← Back to the shapes', onclick: () => { d.shape = ''; go('shape'); } }));
        return right.replaceChildren(...head('Add a new shape', 'Every new shape is made once. After that you can use it for any design.'), el('ol', { className: 'askShape' }, ...['Copy this prompt.', 'Paste it into Google AI Studio.', 'Write the product name, add your photos, and send.'].map(t => el('li', { textContent: t }))), b, box);
      }
      if (update()) { next('Next', 'design'); return right.replaceChildren(...head('Shape', 'The shape of a product stays the same.'), el('div', { className: 'shapeOne' }, el('img', { src: `shape-${d.shape}.jpg`, alt: '' }), el('div', {}, el('b', { textContent: SHAPES[d.shape].name }), widthField(), keylineButton()))); }
      const pick = k => { if (d.shape !== k) { d.shape = k; d.d = null; place = null; d.seen = false; wrong = null; const c = ask.clientOf(k); if (c) d.company = c; } keep(); go('shape'); };
      right.replaceChildren(...head('Which shape is it?'), el('div', { className: 'shapeAll' }, ...Object.keys(SHAPES).map(k => { const b = el('button', { onclick: () => pick(k) }, el('img', { src: `shape-${k}.jpg`, alt: '' }), el('b', { textContent: SHAPES[k].name })); b.setAttribute('aria-pressed', d.shape === k); return b; })), widthField(), el('button', { className: 'plain', textContent: 'My shape is not here', onclick: () => { d.shape = 'other'; go('shape'); } }));
      next('Next', done.name() || (d.kind === 'new' && ask.clientOf(d.shape) === d.company && d.company) ? 'design' : 'name', !!d.shape, 'Choose a shape first.');
    },
    name() {
      const field = (key, label, hint, more = {}) => { const i = el('input', { value: d[key], maxLength: 60, placeholder: hint || '', autocomplete: 'off', ...more }); i.oninput = () => { d[key] = i.value; keep(); draw(); foots(); }; i.onkeydown = e => { if (e.key === 'Enter' && done.name()) go('design'); }; return el('label', { textContent: label }, i); };
      const chips = el('div', { className: 'chips' }), pickClient = n => { d.company = n; d.fresh = false; keep(); draw(); foots(); marks(); };
      const marks = () => { const have = ask.folders(), own = d.company && !have.includes(d.company) && !d.fresh ? [d.company] : [], add = el('button', { textContent: '+ New client', onclick: () => { d.fresh = true; d.company = ''; draw(); foots(); marks(); chips.querySelector('input')?.focus(); } }), i = el('input', { value: d.company, maxLength: 60, placeholder: 'Client name', autocomplete: 'off' }); i.setAttribute('aria-label', 'Client name'); i.oninput = () => { const v = i.value.trim(); d.company = have.find(f => f.toLowerCase() === v.toLowerCase()) || v; keep(); draw(); foots(); }; i.onkeydown = e => { if (e.key === 'Enter' && d.company) pickClient(d.company); };
        chips.replaceChildren(...[...have, ...own].map(f => { const b = el('button', { textContent: f, onclick: () => pickClient(f) }); b.setAttribute('aria-pressed', !d.fresh && f === d.company); return b; }), d.fresh ? i : add); };
      const foots = () => next('Next', 'design', done.name(), d.kind === 'size' ? 'Type a name for each variant.' : !d.name.trim() ? 'Type the product name.' : 'Choose a client.');
      if (d.kind === 'size') right.replaceChildren(...head('Which variant is this?', `Another size, colour or fragrance of ${base.name}.`), field('variant', 'The new one', 'For example: 80 ml'), ...(needFirst() ? [field('firstVariant', 'The one you already have', 'For example: 1 kg')] : []));
      else right.replaceChildren(...head('Name and client'), field('name', 'Product name', 'For example: Lemon Soap'), el('h3', { textContent: 'Client' }), chips);
      marks(); foots(); right.querySelector('input')?.focus();
    },
    design() {
      if (place && !working) return keylinePane();
      const art = d.d, zone = el('button', { className: 'drop' + (art ? ' has' : ''), onclick: () => $('productFile').click() }), old = update() ? (base.history || []) : [];
      if (working) zone.append(el('b', { textContent: working })); else if (art) zone.append(el('img', { src: art.small, alt: '' }), el('span', { textContent: 'Click or drop another file to change it' })); else zone.append(el('b', { textContent: update() ? 'Drop the new design here' : 'Drop the flat design here' }), el('span', { textContent: 'or click to choose. SVG, PDF, JPEG or PNG. A picture opens on the keyline, so you can move and zoom it.' }));
      const checks = el('ul', { className: 'checks' }, ...(wrong && !art ? [[false, '', wrong.message]] : art?.checks || []).map(([ok, name, fix]) => el('li', { className: ok ? 'ok' : 'bad' }, el('i', { innerHTML: ok ? ICON.tick : '!' }), el('span', { textContent: ok ? name : fix || name }))));
      const swap = wrong?.shape && !update() && !art ? el('button', { className: 'plain', textContent: 'Change the shape to ' + SHAPES[wrong.shape].name, onclick: () => { d.shape = wrong.shape; const f = wrong.file; wrong = null; take([f]); } }) : '';
      const said = update() && !art ? changedField() : '';
      right.replaceChildren(...head('Flat design'), zone, checks, swap, said, ...(!art ? [keylineButton()] : []), ...(old.length && !art ? [el('h3', { textContent: 'Earlier designs' }), el('div', { className: 'olds' }, ...old.map(h => el('button', { title: 'Bring back', onclick: () => { d.d = { ...copy(h), checks: [[true, 'Earlier design, brought back']] }; d.seen = false; keep(); go('check'); } }, el('img', { src: h.small, alt: '' }), el('span', { textContent: 'Earlier design' }), el('small', { textContent: 'Bring back' }))))] : []));
      next('Next', update() && !art ? 'life' : 'check', done.design(), 'Add the design first.');
    },
    async check() {
      const mine = ++turn; if (!d.d) { next('Next', update() ? 'life' : 'design', update(), 'Add the design first.'); return right.replaceChildren(...head('Check in 3D', update() ? 'This opens when you add a new design.' : 'Add the flat design first. Then you see it here on the product.')); }
      const m = room(); right.replaceChildren(el('h2', { textContent: 'Turn it and look at every side' }), m.host); if (!waiting) m.wait(asProduct(), photo()); waiting = false; next('Next', after(), false, ''); shut = m.leave;
      const onward = () => { if (mine !== turn || step !== 'check') return; next('Next', after(), true); foot.querySelector('button').onclick = () => { if (quick() || !d) return; d.seen = true; keep(); go(after()); }; };
      try { const p = forReal(); if (!await m.show(p, sidesOf(p, await p.sheet()))) return; } catch (e) { console.warn(e); if (mine === turn && step === 'check') right.append(el('p', { textContent: 'The 3D could not open here. You can go on and check it in the tool.' })); } onward();
    },
    async life() {
      const mine = ++turn, place = el('input', { value: d.place || '', maxLength: 120, placeholder: 'For example: kitchen, beside an open dishwasher', onchange: e => { d.place = e.target.value.trim(); keep(); ask.place?.(d); } });
      const getPicture = el('button', { className: 'btn plain', innerHTML: ICON.down + '<span>Download product picture</span>' }); getPicture.onclick = async () => { getPicture.disabled = true; const s = getPicture.lastChild; s.textContent = 'Making…'; try { await ask.picture(asProduct(), await real.use(async () => { await real.put(forReal()); return png(cut(await real.start(), 2000, 'angle')); })); s.textContent = 'Downloaded ✓'; } catch (e) { console.warn(e); s.textContent = 'Try again'; } setTimeout(() => { s.textContent = 'Download product picture'; getPicture.disabled = false; }, 1800); };
      const cards = await Promise.all(LIFE.map(async q => {
        let src = ''; if (d.life[q.id]) try { src = await ask.fileUrl(d.life[q.id]); } catch { }
        const pic = el('button', { className: 'lifePic' + (src ? ' has' : ''), title: src ? 'Click to change this picture' : '', onclick: () => { slot = q.id; $('productFile').click(); } }, src ? el('img', { src, alt: q.name }) : 'Add picture'); pic.ondragover = e => e.preventDefault(); pic.ondrop = e => { e.preventDefault(); e.stopPropagation(); slot = q.id; take([...e.dataTransfer.files]); };
        const b = el('button', { textContent: 'Copy prompt' }); b.onclick = async () => { const p = asProduct(), t = prompt(q.id, { name: fullName(p), noun: SHAPES[d.shape].name, size: ask.size(p), place: d.place }); let ok = true; try { await navigator.clipboard.writeText(t); } catch { const a = el('textarea', { value: t }); box.append(a); a.select(); ok = document.execCommand('copy'); a.remove(); } b.textContent = ok ? 'Copied ✓' : 'Copy did not work'; setTimeout(() => { b.textContent = 'Copy prompt'; }, 1800); };
        return el('div', { className: 'lifeCard' }, el('h3', { textContent: q.name }), b, pic);
      }));
      if (mine !== turn || step !== 'life') return; right.replaceChildren(...head('Real-life pictures'), el('ol', { className: 'how' }, ...['Copy a prompt', 'Paste it in ChatGPT with the product picture', 'Add the square result here'].map(t => el('li', { textContent: t }))), getPicture, el('label', { textContent: 'Where is it used?' }, place), el('div', { id: 'lifeCards' }, ...cards)); if (update() && d.d) next('Next', 'both'); else foot.replaceChildren(el('span', { className: 'note', textContent: working }));
    },
    // the last step of an update: the design you have now, and the new one. Only here, because only now there are two
    async both() {
      const mine = ++turn, m = room(); d.both = true; draw(); right.replaceChildren(...head('Before and after'), m.host, showField()); m.wait(asProduct(), photo()); shut = m.leave;
      foot.replaceChildren(el('button', { className: 'dark', textContent: 'Update design', onclick: () => $('stepEnd').click() }));
      try {
        const now = forReal(), was = { ...now, adjust: base.adjust, px: base.px, look: base.look, booth: base.booth || null, sheet: () => ask.sheetOf(base) };
        const [page, pics] = await Promise.all([import('./parts/oldnew.js'), real.use(async () => { await real.put(was); const v = await real.start(), a = cut(v, 1400, 'angle'); await real.put(now); return [a, cut(v, 1400, 'angle')]; })]);
        if (mine !== turn || step !== 'both') return; shut = () => { page.leave(); m.leave(); }; m.ready(); page.openCompare({ home: m.area(), name: fullName(base), oldImage: pics[0], newImage: pics[1] });
      } catch (e) { console.warn(e); if (mine === turn) { m.ready(); right.append(el('p', { textContent: 'The two designs could not open here. You can still update.' })); } }
    },
  };
  const after = () => update() && d.d ? 'both' : 'life';
  // his own correction is told to nobody. Only with this switch the client gets Before and after
  const showField = () => { const more = changedField(), sw = el('input', { type: 'checkbox', className: 'sw', checked: !!d.show, onchange: e => { d.show = e.target.checked; more.hidden = !d.show; keep(); draw(); } }), l = el('label', { textContent: 'Show this change to the client' }, sw); more.hidden = !d.show; l.style.cssText = 'display:flex;align-items:center;gap:12px;margin-top:16px'; return el('div', {}, l, more); };
  const changedField = () => { const l = el('label', { textContent: 'What changed? (optional)' }, el('input', { value: d.changed || '', maxLength: 140, placeholder: 'For example: bigger name, new green', oninput: e => { d.changed = e.target.value; keep(); } })); l.style.marginTop = '16px'; return l; };
  const room = () => middle(ask.say), photo = () => (update() && base.thumb) || `shape-${d.shape}.jpg`; let waiting = false;          // waiting: the loading already stands there, from the click on Next
  let shut = null;                                                 // closes what stands inside the panel
  // the picture under the keyline, inside the panel. Next puts it on the product
  function keylinePane() {
    const home = el('div', { className: 'room line' }), other = el('button', { className: 'plain btn', textContent: 'Choose another image', onclick: () => $('productFile').click() }), v = place.view; v.home = home; v.gone = false;
    right.replaceChildren(...head('Flat design'), home, el('div', { className: 'under' }, other, keylineButton())); foot.replaceChildren(el('button', { className: 'dark', textContent: 'Next', onclick: () => { if (!quick()) go('check'); } }));
    busyOn = import('./parts/onkeyline.js').then(m => { shut = m.leave; press = m.pressUse; return m.placeOnKeyline({ ...base, ...asProduct() }, place.file, v); }); busyOn.catch(e => { console.warn(e); if (!place) return; place = null; busyOn = null; wrong = new Friendly('This file could not be read. Please export it again.'); go('design'); });
  }
  let press = null;
  async function settle() {
    const job = busyOn, file = place.file, mine = d; busyOn = null; working = 'Loading ' + fullName(asProduct()); draw(); for (const b of foot.querySelectorAll('button')) b.disabled = true; press?.(); const got = await job; if (mine !== d) return false;
    try {
      if (!got) throw new Friendly('Please choose the image again.'); const r = await ask.read(got.file, d.shape, base && update() ? base.booth : null), sharp = got.dpi >= 200, soft = `May look blurry in print, ${got.dpi} dpi. 200 or more is sharp.`; if (mine !== d) return false;
      fits({ ...r, px: got.px || r.px, tip: sharp ? '' : soft, checks: [[true, 'Placed on the keyline at ' + got.zoom + '%'], [sharp, `Sharp enough for print, ${got.dpi} dpi`, soft]] }, file);
    } catch (e) { console.warn(e); place = null; d.d = null; wrong = e instanceof Friendly ? e : new Friendly('This file could not be read. Please export it again.'); }
    working = ''; keep(); return !!d.d;
  }
  function fits(r, file) { d.shape = r.shape; d.d = { art: r.art, px: r.px, words: r.words || [], booth: r.booth || null, file: file.name, soft: r.tip || '', checks: r.checks, small: smallOf(r.sheet) }; d.seen = false; d.both = false; if (!d.name) d.name = nice(file.name); if (!d.company) d.company = ask.clientOf(d.shape) || ''; if (update()) d.life = {}; }
  let slot = null;
  // a picture stands under the keyline first, so it can be moved and zoomed. An SVG or PDF only when its size does not fit. null = it stands there now
  async function readIt(file) {
    const shape = d.shape && d.shape !== 'other' ? d.shape : undefined, booth = base && update() ? base.booth : null;
    if (!shape || DESIGN.test(file.name)) try { return await ask.read(file, shape, booth); } catch (e) { if (!shape || !e.size) throw e; }
    d.d = null; place = { file, view: {} }; return null;
  }
  let moved = 0; const quick = () => Date.now() - moved < 350;                    // the second half of a double click never presses the next step
  function go(id) { if (!d) return; if (busyOn && step === 'design' && id !== 'design') { const m = room(); settle().then(ok => { if (d) go(ok ? id : 'design'); }); waiting = true; shut = null; m.wait(asProduct(), photo()); right.replaceChildren(el('h2', { textContent: 'Turn it and look at every side' }), m.host); return; } if (shut) { busyOn = null; shut(); shut = null; } moved = Date.now(); if (step === 'check' && id !== 'check') turn++; if (id !== 'check') waiting = false; step = id; turn++; draw(); foot.replaceChildren(); right.scrollTop = 0; right.classList.remove('soft'); void right.offsetWidth; if (!waiting) right.classList.add('soft'); PANES[id](); }

  // ---------- files: one or many, each goes to its own place ----------
  async function take(files) {
    if (working) return; const want = slot; slot = null; files = files.filter(Boolean); if (!files.length) return;
    let design = want ? null : files.find(f => DESIGN.test(f.name)), pics = files.filter(f => PIC.test(f.name) || /^image\/(png|jpe?g|webp)/.test(f.type)); pics = pics.filter(f => f !== design);
    if (!design && !want) for (const f of pics) { const u = URL.createObjectURL(f), i = await loadImage(u).catch(() => null); URL.revokeObjectURL(u); const s = d.shape && SHAPES[d.shape]?.page; if (i && (Object.values(SHAPES).some(q => Math.abs(i.width / i.height / (q.page.w / q.page.h) - 1) < .01 && (!s || q.page === s || Math.abs(i.width / i.height - 1) > .05)) || (step === 'design' && files.length === 1))) { design = f; pics = pics.filter(q => q !== f); break; } }
    if (!design && !pics.length) { wrong = new Friendly('This kind of file cannot be read. Use SVG, PDF, JPEG or PNG.'); return go('design'); }
    const gone = !d; if (gone) return; const mine = d;
    if (design) {
      if (shut) { busyOn = null; shut(); shut = null; } place = null; if (update()) d.changed = ''; working = 'Loading ' + nice(design.name); wrong = null; if (step !== 'design') go('design'); else { draw(); PANES.design(); }
      try { const r = await readIt(design); if (mine !== d) return; if (!r) { working = ''; return go('design'); } fits(r, design); }
      catch (e) { if (mine !== d) return; d.d = null; wrong = e instanceof Friendly ? Object.assign(e, { file: design }) : new Friendly('This file could not be read. Please export it again.'); if (!(e instanceof Friendly)) console.error(e); }
      working = ''; keep(); if (step === 'design') go('design'); else draw();
    }
    if (pics.length) {
      working = 'Adding the picture…'; draw(); let at = want ? [want] : LIFE.map(q => q.id).filter(id => !d.life[id]); if (!at.length) at = [LIFE[0].id];
      try { for (const f of pics.slice(0, want ? 1 : at.length)) { const id = at.shift(), file = await ask.upload(await square(f)); if (mine !== d) return; d.life[id] = file; if (update() && !d.d) ask.addLife(base, id, file); } } catch (e) { console.warn(e); ask.say('This picture could not be added. Please try again.'); }
      working = ''; keep(); if (step === 'life') PANES.life(); else if (!design) go('life'); draw();
    }
  }
  $('productFile').onchange = e => { const f = [...e.target.files]; e.target.value = ''; take(f); };
  box.ondragover = e => { e.preventDefault(); box.classList.add('over'); }; box.ondragleave = e => { if (!box.contains(e.relatedTarget)) box.classList.remove('over'); }; box.ondrop = e => { e.preventDefault(); box.classList.remove('over'); slot = null; take([...e.dataTransfer.files]); };

  // ---------- open, close, finish ----------
  function open(kind, product, at) {
    if (d) return;
    base = product || null; const key = kind === 'new' ? 'new' : kind + '-' + product.id, saved = ask.kept(key); wrong = null; working = ''; slot = null; place = busyOn = null;
    d = saved ? copy(saved) : { key, kind, shape: kind === 'new' ? '' : product.shape || 'box', name: kind === 'new' ? '' : product.name, company: kind === 'new' ? ask.folder() : product.company, variant: kind === 'update' ? product.variant || '' : '', firstVariant: '', d: null, seen: false, life: kind === 'update' ? { ...ask.lifeOf(product) } : {}, place: product?.place || '', width: kind === 'new' ? 0 : product.width || 0, changed: kind === 'update' ? product.whatChanged || '' : '' };
    $('productTitle').textContent = kind === 'new' ? 'Add product' : kind === 'size' ? `Add a variant of ${product.name}` : `Update ${fullName(product)}`; box.inert = false; box.classList.add('on');
    go(at || (saved ? done.design() ? done.check() ? 'life' : 'check' : 'design' : kind === 'new' ? 'shape' : kind === 'size' ? 'name' : 'design'));
    if (at === 'shape') setTimeout(() => right.querySelector('input[type=number]')?.focus(), 520);                    // + Add size: ready to type
  }
  function close() { againOff(); if (!d) return; turn++; busyOn = null; shut?.(); shut = null; place = null; if (step === 'check') real.hide(); if (update() && !d.d) edited(); step = ''; d = null; box.classList.remove('on'); box.inert = true; ask.closed(); }
  const edited = () => { if (d.name.trim() && d.company.trim() && (d.name !== base.name || d.company !== base.company)) ask.rename(base, d.name.trim(), d.company.trim()); if (!d.d && ((d.width || 0) !== (base.width || 0) || (d.changed || '').trim() !== (base.whatChanged || ''))) ask.details(base, { width: d.width || 0, whatChanged: (d.changed || '').trim() }); };
  $('productClose').onclick = close; let before = null, againT; const againOff = () => { clearTimeout(againT); $('againBar').classList.remove('on'); $('againBar').inert = true; };
  $('stepAgain').onclick = () => { if (!d || working) return; before = JSON.parse(JSON.stringify(d)); if (step === 'check') real.hide(); ask.keep('new', null); d = null; open('new'); $('againBar').inert = false; $('againBar').classList.add('on'); clearTimeout(againT); againT = setTimeout(againOff, 4000); };
  $('againUndo').onclick = () => { againOff(); if (!before) return; ask.keep('new', before); d = null; open('new'); before = null; }; box.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') close(); }; box.onclick = e => { if (e.target === box) close(); };
  $('stepEnd').onclick = () => { if (!d || quick() || leftOver().length || working) return; const mine = d, from = base; if (update() && !d.d) return close(); busyOn = null; shut?.(); shut = null; place = null; if (update()) edited(); turn++; real.hide(); step = ''; d = null; box.classList.remove('on'); box.inert = true; ask.keep(mine.key, null); ask.finish(mine, from); ask.closed(); };
  follow(box, close);
  return { open, close, isOpen: () => !!d };
}

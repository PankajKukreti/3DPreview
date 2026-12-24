// panel.js: the right side the client uses, and the two downloads. The same piece in your tool and on the client's page.
import { ICON } from './icons.js';
import { zip } from './client/zip.js';
import { saveFile } from './downloads.js';
import { fullName } from './sides.js';
import { NAME } from './gallery.js';
import { panelSizes } from './names.js';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; }, wait = ms => new Promise(r => setTimeout(r, ms));
export const longDate = d => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
export const safeName = (...parts) => parts.filter(Boolean).join(' - ').replace(/[^\p{L}\p{M}\d ._-]/gu, ' ').replace(/\s+/g, ' ').trim();
export const PANEL = `<div class="pick" id="sizes" hidden></div><div class="part" id="fresh" hidden><h2>What changed in this version</h2><p></p></div><div class="part"><h2 class="withIcon">About this pack<button id="copySize" title="Copy all sizes" aria-label="Copy all sizes">${ICON.copy}</button></h2><dl id="about"></dl></div>`;
export const ANSWER = '<section id="answerPart"><div id="answer" aria-live="polite"></div><p class="fine">Colours may differ in print.</p></section>';

// give = { product(), ids(), image(id), pdf(), ready(), client(), say(text), before() }
export function makeDownloads($, give) {
  async function job(b, name, make) {
    const t = b.lastElementChild, was = t.innerHTML, busy = on => { for (const x of ['all', 'pdf', 'one']) if ($(x)) $(x).disabled = on; }; busy(true); const tell = s => { if (b.id !== 'one') t.textContent = s; else give.say(s); }; tell(b.id === 'one' ? 'Downloading…' : 'Making…'); await wait(40);
    try { await saveFile(name, await make(tell)); give.say('Downloaded ✓'); } catch (e) { console.warn(e); give.say(e?.code === 'declined' ? 'Download cancelled' : /cancelled|wait|smaller/.test(e?.message) ? e.message : 'It could not download. Please try again.'); } if (b.id !== 'one') t.innerHTML = was; busy(false);
  }
  const ready = () => give.ready() || (give.say('Still getting ready. Please try again in a moment.'), false);
  $('all').onclick = () => { if (!ready()) return; const p = give.product(), all = give.ids(); job($('all'), safeName(fullName(p), 'All images', give.client()) + '.zip', async tell => { const files = []; for (const id of all) { tell(`Making ${files.length + 1} of ${all.length}…`); await wait(20); files.push([safeName(`${files.length + 1}`, fullName(p), NAME[id]) + '.png', new Uint8Array(await (await give.image(id)).arrayBuffer())]); } return zip(files); }); };
  $('pdf').onclick = async () => { if (!ready() || (give.before && !await give.before())) return; const p = give.product(); job($('pdf'), safeName(fullName(p), 'Version ' + p.version, 'Detailed PDF', give.client()) + '.pdf', tell => give.pdf(tell)); };
  return { one: (name, make) => ready() && job($('one'), safeName(fullName(give.product()), name, give.client()) + '.png', make), count: () => { const n = give.ids().length; $('all').lastElementChild.innerHTML = `<span class="long">Download all </span>${n} images`; } };
}

// give also: owner, answer(p), send(p, answer), designer()
export function makePanel($, give) {
  let pending = null; const tickIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="drawn" d="M5 12.500l4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const settled = on => $('answer').parentElement.classList.toggle('settled', on);          // approved: nothing more to ask
  const card = (kind, title, lines, ...more) => el('div', { className: 'done ' + kind }, el('span', { className: 'mark', innerHTML: kind === 'yes' ? tickIcon : ICON.note }), el('div', {}, el('b', { textContent: title }), ...lines.filter(Boolean).map(t => el('p', { textContent: t }))), ...more);
  function answer() {
    if (pending) return; const p = give.product(), a = give.answer(p), box = $('answer'); settled(a?.is === 'approved' && !p.redo);
    if (a?.is && !p.redo) return box.replaceChildren(a.is === 'approved' ? card('yes', 'Approved', [longDate(a.at)]) : card('no', 'Change asked', [a.said, longDate(a.at)]), give.owner ? '' : el('button', { className: 'link', textContent: 'Change my answer', onclick: () => { p.redo = true; answer(); } }));
    const yes = el('button', { className: 'btn yesSoft', innerHTML: ICON.tick + 'Approve design', onclick: approve }), no = el('button', { className: 'btn ask', innerHTML: 'Ask for a change' }), text = el('textarea', { rows: 5, placeholder: 'For example: make the name bigger', value: p.draft || '' }), note = el('p', { id: 'askNote' }), send = el('button', { className: 'btn dark', textContent: 'Send' }), write = el('div', { id: 'write' }, el('div', {}, text, note, send)); note.setAttribute('role', 'alert'); text.setAttribute('aria-label', 'What should change?');
    const wide = on => { p.writing = on; write.classList.toggle('on', on); write.firstChild.inert = !on; no.setAttribute('aria-pressed', on); }; wide(!!p.writing);
    no.onclick = () => { wide(!p.writing); if (p.writing) { text.focus({ preventScroll: true }); setTimeout(() => send.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 540); } };
    text.oninput = () => { p.draft = text.value; note.textContent = ''; text.style.height = 'auto'; text.style.height = Math.max(132, text.scrollHeight + 3) + 'px'; };
    send.onclick = async () => {
      const said = text.value.trim(); if (!said) { note.textContent = 'Please write what to change first.'; return text.focus(); }
      if (give.owner) return trial(card('no', 'Change asked', [said])); send.disabled = true; send.textContent = 'Sending…';
      try { await give.send(p, { is: 'change', said, at: new Date().toISOString() }); p.draft = ''; p.redo = p.writing = false; answer(); give.say('Sent to ' + give.designer()); } catch { note.textContent = 'Not sent, there is no internet. Your words are kept. Please try again.'; send.disabled = false; send.textContent = 'Send'; }
    };
    box.replaceChildren(yes, no, write);
  }
  // in your own tool nothing is sent: you see what the client would see, and it goes back by itself
  function trial(c) { const p = give.product(); pending = { now() { pending = null; clearTimeout(t); if (give.product() === p) answer(); } }; const t = setTimeout(() => pending?.now(), 3500); $('answer').replaceChildren(c); give.say('Only a preview. Your client sends the real answer.'); }
  function approve() {                                             // five seconds to undo, then it is sent
    if (give.owner) return trial(card('yes', 'Approved', [])); const p = give.product(), t0 = Date.now(), left = el('span'), undo = el('button', {}, 'Undo ', left);
    const end = () => { clearInterval(timer); pending = null; }, finish = async () => { end(); try { await give.send(p, { is: 'approved', said: '', at: new Date().toISOString() }); p.redo = false; } catch { give.say('No internet. Please tap Approve design again.'); } if (give.product() === p) answer(); };
    const count = () => { const s = 5 - Math.floor((Date.now() - t0) / 1000); if (s < 1) return finish(); left.textContent = s; }, timer = setInterval(count, 200); pending = { now: finish }; undo.onclick = () => { if (Date.now() - t0 < 500) return; end(); answer(); }; count();
    $('answer').replaceChildren(card('yes', 'Approved', [], undo)); undo.focus({ preventScroll: true });
  }
  const sizes = p => [['Full size', give.size(p)], ...panelSizes(give.full?.() || p)];
  $('copySize').onclick = async () => { const p = give.product(), b = $('copySize'), words = [fullName(p), ...sizes(p).map(q => q.join(': '))].join('\n'); let ok = true; try { await navigator.clipboard.writeText(words); } catch { const a = el('textarea', { value: words, style: 'position:fixed;opacity:0;min-height:0;height:1px' }); b.after(a); a.select(); ok = document.execCommand('copy'); a.remove(); } b.innerHTML = ok ? ICON.tick : ICON.copy; give.say(ok ? 'All sizes copied' : 'Copy did not work here'); setTimeout(() => { b.innerHTML = ICON.copy; }, 1800); };
  addEventListener('pagehide', () => pending?.now());
  return {
    answer, leave: () => pending?.now(),
    fill() { const p = give.product(); if (!p) return; $('copySize').hidden = !give.size(p); $('fresh').hidden = !p.whatChanged; $('fresh').lastElementChild.textContent = p.whatChanged || ''; const size = give.size(p) ? sizes(p) : [], full = size.shift();
      $('about').replaceChildren(...[[['Type', give.kind(p)], full], size, [['Updated', longDate(give.date(p))], ['Design by', give.designer()]]].map(g => g.filter(q => q?.[1])).filter(g => g.length).flatMap((g, n) => g.flatMap(([a, b], i) => { const c = (n && !i ? 'cut' : '') + (a === 'Full size' ? ' full' : ''); return [el('dt', { textContent: a, className: c }), el('dd', { textContent: b, className: c })]; }))); answer(); },
  };
}

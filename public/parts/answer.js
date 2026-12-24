// answer.js: Approve design or Ask for a change. Every button here really works, on your screen and on the client's.
import { ICON } from '../icons.js';
import { longDate } from '../words.js';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
export const ANSWER = '<section id="answerPart"><div id="answer" aria-live="polite"></div></section>';

// give = { product(), answer(p), send(p, answer), designer(), say(text), sent() }
export function makeAnswer($, give) {
  let pending = null; const tickIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="drawn" d="M5 12.500l4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const settled = on => $('answer').parentElement.classList.toggle('settled', on);          // approved: nothing more to ask
  const card = (kind, title, lines, ...more) => el('div', { className: 'done ' + kind }, el('span', { className: 'mark', innerHTML: kind === 'yes' ? tickIcon : ICON.note }), el('div', {}, el('b', { textContent: title }), ...lines.filter(Boolean).map(t => el('p', { textContent: t }))), ...more);
  function answer() {
    if (pending) return; const p = give.product(), a = give.answer(p), box = $('answer'); settled(a?.is === 'approved' && !p.redo);
    if (a?.is && !p.redo) return box.replaceChildren(a.is === 'approved' ? card('yes', 'Approved', [longDate(a.at)]) : card('no', 'Change asked', [a.said, longDate(a.at)]), el('button', { className: 'link', textContent: 'Change my answer', onclick: () => { p.redo = true; answer(); } }));
    const yes = el('button', { className: 'btn yesSoft', innerHTML: ICON.tick + 'Approve design', onclick: approve }), no = el('button', { className: 'btn ask', innerHTML: 'Ask for a change' }), text = el('textarea', { rows: 5, placeholder: 'For example: make the name bigger', value: p.draft || '' }), note = el('p', { id: 'askNote' }), title = el('b', { className: 'askTitle', textContent: 'What should we change?' }), send = el('button', { className: 'btn dark', textContent: 'Send' }), write = el('div', { id: 'write' }, el('div', {}, title, text, note, send)); note.setAttribute('role', 'alert'); text.setAttribute('aria-label', 'What should change?');
    const wide = on => { p.writing = on; write.classList.toggle('on', on); write.firstChild.inert = !on; no.setAttribute('aria-pressed', on); yes.classList.toggle('quiet', on); no.textContent = on ? 'Close, no change needed' : 'Ask for a change'; no.classList.toggle('shut', on); title.hidden = !on; }; wide(!!p.writing);
    no.onclick = () => { wide(!p.writing); if (p.writing) { text.focus({ preventScroll: true }); setTimeout(() => send.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 540); } };
    text.oninput = () => { p.draft = text.value; note.textContent = ''; text.style.height = 'auto'; text.style.height = Math.max(132, text.scrollHeight + 3) + 'px'; };
    send.onclick = async () => {
      const said = text.value.trim(); if (!said) { note.textContent = 'Please write what to change first.'; return text.focus(); }
      send.disabled = true; send.textContent = 'Sending…';
      try { await give.send(p, { is: 'change', said, at: new Date().toISOString() }); p.draft = ''; p.redo = p.writing = false; answer(); give.say(give.sent?.() || 'Sent to ' + give.designer()); } catch { note.textContent = 'Not sent, there is no internet. Your words are kept. Please try again.'; send.disabled = false; send.textContent = 'Send'; }
    };
    box.replaceChildren(yes, write, no);
  }
  function approve() {                                             // five seconds to undo, then it is sent
    const p = give.product(), t0 = Date.now(), left = el('span'), undo = el('button', {}, 'Undo ', left);
    const end = () => { clearInterval(timer); pending = null; }, finish = async () => { end(); try { await give.send(p, { is: 'approved', said: '', at: new Date().toISOString() }); p.redo = false; } catch { give.say('No internet. Please tap Approve design again.'); } if (give.product() === p) answer(); };
    const count = () => { const s = 5 - Math.floor((Date.now() - t0) / 1000); if (s < 1) return finish(); left.textContent = s; }, timer = setInterval(count, 200); pending = { now: finish }; undo.onclick = () => { if (Date.now() - t0 < 500) return; end(); answer(); }; count();
    $('answer').replaceChildren(card('yes', 'Approved', [], undo)); undo.focus({ preventScroll: true });
  }
  addEventListener('pagehide', () => pending?.now());
  return { fill: answer, leave: () => pending?.now() };
}

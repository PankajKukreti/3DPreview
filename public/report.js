// VERSION v35
// report.js: messages, progress and the crash report. Nothing is sent anywhere by itself.
const $ = id => document.getElementById(id);
const steps = [];
export const note = step => { steps.push(new Date().toTimeString().slice(0, 8) + ' ' + step); if (steps.length > 12) steps.shift(); };

export class Friendly extends Error {}                            // a mistake the person can fix, such as a wrong file

let timer;
export function say(text, stay) {
  $('tip')?.classList.remove('on'); $('msg').onclick = null; $('msg').classList.remove('tap'); $('msg').textContent = text; $('msg').classList.add('on'); clearTimeout(timer);
  if (!stay) timer = setTimeout(quiet, 6000);
}
export const quiet = () => { clearTimeout(timer); $('msg').classList.remove('on'); };

let again = null;
export function crash(error, retry) {
  console.error(error); quiet(); again = retry || (() => location.reload());
  $('crashText').value = ['Real 3D Preview ' + (window.VERSION_NAME || ''), 'Problem: ' + (error?.message || error?.code || error), 'Last steps:', ...steps, 'Browser: ' + navigator.userAgent, 'Window: ' + innerWidth + ' x ' + innerHeight, String(error?.stack || '').split('\n').slice(0, 6).join('\n')].join('\n');
  $('crashCopy').textContent = 'Copy report'; $('crash').classList.add('on'); $('crash').inert = false;
}
const close = () => { $('crash').classList.remove('on'); $('crash').inert = true; };
if ($('crashAgain')) $('crashAgain').onclick = () => { close(); again(); };
if ($('crashClose')) $('crashClose').onclick = close;
if ($('crashCopy')) $('crashCopy').onclick = async () => {
  try { await navigator.clipboard.writeText($('crashText').value); }
  catch { $('crashText').select(); document.execCommand('copy'); }
  $('crashCopy').textContent = 'Copied. Paste it in the chat';
};
addEventListener('error', e => { if (e.error) crash(e.error); });
export const cancelled = e => e?.name === 'AbortError' || e?.code === 'declined';          // you closed the save window: nothing is wrong
addEventListener('unhandledrejection', e => { if (!cancelled(e.reason)) crash(e.reason); });

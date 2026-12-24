// door.js: the door of the tool on the internet. You come in with your Google account, a friend with a link you made. Nothing of the tool is loaded before that.
const box = document.getElementById('door'), $ = q => box.querySelector(q), ask = (path, body) => fetch('/api/' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined);
let started = false; const tabs = new BroadcastChannel('r3d-door'), tell = t => { $('p').textContent = t; };
async function enter() { box.classList.add('gone'); box.inert = true; if (!started) { started = true; await import('../studio.js'); const me = await (await ask('me')).json().catch(() => ({})); const { isOn } = await import('../parts.js'); if (me.owner && isOn('invite')) (await import('../parts/invite.js')).start(); if (isOn('install')) (await import('../parts/install.js')).start(); } }
// a friend comes with a link you made. It works once, so it waits for a click
const token = (location.hash.match(/^#join-([\w.-]+)$/) || [])[1];
function invited() {
  tell('You are invited to try this tool. Please open it on a computer, because this link works only once.'); const b = Object.assign(document.createElement('button'), { className: 'btn dark', textContent: 'Open the tool' }); $('#google').replaceChildren(b);
  b.onclick = async () => { b.disabled = true; tell('Opening…'); const a = await ask('join', { token }).catch(() => null); if (a?.ok) { history.replaceState(null, '', '/'); $('#google').replaceChildren(); return enter(); } b.disabled = false; tell(a ? 'This link was already used. Please ask for a new one.' : 'No internet. Please try again.'); };
}
async function open() {
  let me; try { me = await (await ask('me')).json(); } catch { tell('No internet. It will try again by itself.'); return setTimeout(open, 3000); }
  if (me.in) { if (token) history.replaceState(null, '', '/'); return enter(); } if (me.error || me.missing?.length) return tell('Setup is not finished: ' + (me.missing || ['server']).join(', '));
  box.classList.remove('gone'); box.inert = false; if (token) return invited(); tell('Sign in with your Google account');
  if (!window.google?.accounts) try { await new Promise((ok, no) => document.head.append(Object.assign(document.createElement('script'), { src: 'https://accounts.google.com/gsi/client', onload: ok, onerror: no }))); } catch { return tell('Google sign in could not open. Please refresh the page.'); }
  google.accounts.id.initialize({ client_id: me.google, callback: async r => { tell('Signing in…'); const a = await ask('signin', { credential: r.credential }).catch(() => null); if (a?.ok) return enter(); tell(a?.status === 403 ? 'This account cannot open the tool. Please use your own.' : 'It did not work. Please try again.'); } });
  $('#google').replaceChildren(); google.accounts.id.renderButton($('#google'), { theme: 'outline', size: 'large', text: 'signin_with', width: 260 });
}
// signing out hides everything on this computer, in every open tab. Client links keep working
function forget() { try { for (const k of Object.keys(localStorage)) if (k.startsWith('packstudio')) localStorage.removeItem(k); } catch { } box.classList.remove('gone'); location.reload(); }
window.signOut = async () => { try { if (!(await ask('signout', {})).ok) return false; } catch { return false; } tabs.postMessage('out'); forget(); return true; };
tabs.onmessage = () => forget(); addEventListener('signin', () => { if (box.inert) { box.inert = false; open(); } });
open();

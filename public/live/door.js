// VERSION v34e
// door.js: the door of the tool on the internet. You come in with your Google account, a friend with a link you made. Nothing of the tool is loaded before that.
const box = document.getElementById('door'), $ = q => box.querySelector(q), ask = (path, body) => fetch('/api/' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined);
let started = false; const tabs = new BroadcastChannel('r3d-door'), tell = t => { $('p').textContent = t; };
// one screen from the first moment until the product stands there. If there is a newer version, it says so here and loads behind it
async function newer() { try { const v = (await (await fetch('/theme/version.txt', { cache: 'no-store' })).text()).trim().slice(0, 20), had = localStorage.getItem('packstudio-version'); if (!/^v\d+[a-z]?$/.test(v)) return ''; localStorage.setItem('packstudio-version', v); return had && had !== v ? 'Updating to ' + v + '…' : ''; } catch { return ''; } }
async function enter() { box.inert = true; if (started) box.classList.add('gone'); else { started = true; window.OWN_FILES?.(); $('#google').replaceChildren(); const ready = new Promise(ok => { addEventListener('tool-ready', ok, { once: true }); setTimeout(ok, 25000); }); tell(await newer() || 'Loading your products…'); try { await import('../studio.js'); } catch (e) { started = false; console.error(e); tell('It could not open. It will try again by itself.'); setTimeout(() => location.reload(), 4000); return; } ready.then(() => box.classList.add('gone')); const me = await (await ask('me')).json().catch(() => ({})); const { isOn } = await import('../parts.js'); if (me.owner && isOn('invite')) (await import('../parts/invite.js')).start(); if (isOn('install')) (await import('../parts/install.js')).start(); } }
// a friend comes with a link you made. It always opens, until you remove the person
const token = (location.hash.match(/^#join-([\w.-]+)$/) || [])[1];
async function invited() {
  tell('Opening the tool for you…'); const a = await ask('join', { token }).catch(() => null); if (a?.ok) { history.replaceState(null, '', '/'); return enter(); }
  tell(!a ? 'No internet. Please try again.' : a.status === 429 ? 'Too many tries. Please wait ten minutes.' : 'This link is closed. Please ask for a new one.'); const b = Object.assign(document.createElement('button'), { className: 'btn', textContent: 'Try again', onclick: () => { $('#google').replaceChildren(); invited(); } }); $('#google').replaceChildren(b);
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

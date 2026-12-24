// install.js: Install app. Chrome and Edge can put the tool on the desktop with its own icon. The line shows only when that is possible.
export function start() {
  document.head.append(Object.assign(document.createElement('link'), { rel: 'manifest', href: '/app.webmanifest' })); let ask = null;
  const line = Object.assign(document.createElement('button'), { id: 'installOpen', className: 'link', textContent: 'Install app', hidden: true }); document.getElementById('signOut').before(line);
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; line.hidden = false; }); addEventListener('appinstalled', () => { line.hidden = true; });
  line.onclick = async () => { if (!ask) return; ask.prompt(); await ask.userChoice; ask = null; line.hidden = true; };
}

// VERSION v34
// fresh.js: when you come back to the page and there is a newer version, it loads by itself. Never while something is not saved or being written.
const read = async () => { try { const r = await fetch('/theme/version.txt', { cache: 'no-store' }); return r.ok ? (await r.text()).trim().slice(0, 20) : ''; } catch { return ''; } };
const LETTER = /^v\d+[a-z]?$/;
export async function keepFresh(free = () => true) {
  let mine = await read(), left = 0;
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden) left = Date.now(); else look();
  });
  addEventListener('blur', () => { left ||= Date.now(); }); addEventListener('focus', () => look());          // the installed app on a computer is seldom hidden, only behind another window
  async function look() {
    const gone = left; left = 0; if (!gone || Date.now() - gone < 60000) return;
    const now = await read(); if (!LETTER.test(now)) return; if (!LETTER.test(mine)) { mine = now; return; }
    if (now === mine || document.hidden || !free()) return; const door = document.getElementById('door');
    if (door) { door.querySelector('p').textContent = 'Updating to ' + now + '…'; door.classList.remove('gone'); await new Promise(r => setTimeout(r, 700)); } location.reload();           // one calm screen, from here until the tool is ready
  }
}

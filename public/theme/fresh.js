// VERSION v32b
// fresh.js: when you come back to the page and there is a newer version, it loads by itself. Never while something is not saved or being written.
const read = async () => { try { const r = await fetch('/theme/version.txt', { cache: 'no-store' }); return r.ok ? (await r.text()).trim().slice(0, 20) : ''; } catch { return ''; } };
const LETTER = /^v\d+[a-z]?$/;
export async function keepFresh(free = () => true) {
  let mine = await read(), left = 0;
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden) { left = Date.now(); return; } if (!left || Date.now() - left < 60000) return;
    const now = await read(); if (!LETTER.test(now)) return; if (!LETTER.test(mine)) { mine = now; return; }
    if (now !== mine && !document.hidden && free()) location.reload();
  });
}

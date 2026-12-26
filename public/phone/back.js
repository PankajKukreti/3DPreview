// VERSION v34h
// back.js: the Back button of the phone closes what is open: the menu or the large photo.
const open = [];
addEventListener('popstate', () => open.pop()?.());
export const layer = close => { open.push(close); history.pushState({ open: open.length }, ''); };
// a window with the class "on": the Back button closes it, and closing it by hand takes its step back
export function follow(box, shut) { let on = false; new MutationObserver(() => { const now = box.classList.contains('on'); if (now === on) return; on = now; if (on) layer(() => { if (on) { on = false; shut(); } }); else back(); }).observe(box, { attributes: true, attributeFilter: ['class'] }); }
export const back = () => { if (open.length) history.back(); };

// back.js: the Back button of the phone closes what is open: the menu or the large photo.
const open = [];
addEventListener('popstate', () => open.pop()?.());
export const layer = close => { open.push(close); history.pushState({ open: open.length }, ''); };
export const back = () => { if (open.length) history.back(); };

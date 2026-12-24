// store.js: keeps products and pictures in your own space online.

function browserStore() {                                         // used on a normal website
  const open = new Promise((ok, no) => { const r = indexedDB.open('packaging-studio', 1); r.onupgradeneeded = () => { r.result.createObjectStore('docs'); r.result.createObjectStore('files'); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const run = async (box, mode, job) => { const db = await open; return new Promise((ok, no) => { const q = job(db.transaction(box, mode).objectStore(box)); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); };
  return {
    online: false,
    async list() { const [ids, docs] = await Promise.all([run('docs', 'readonly', s => s.getAllKeys()), run('docs', 'readonly', s => s.getAll())]); return ids.map((id, i) => ({ ...docs[i], id })).filter(d => d.id !== 'state' && !d.id.includes('/')); },
    all: async col => { const [ids, docs] = await Promise.all([run('docs', 'readonly', s => s.getAllKeys()), run('docs', 'readonly', s => s.getAll())]); return ids.map((id, i) => [id, docs[i]]).filter(q => String(q[0]).startsWith(col + '/')).map(([id, d]) => ({ ...d, id: id.slice(col.length + 1) })); },
    get: async path => await run('docs', 'readonly', s => s.get(path)) || null,
    set: (path, doc) => run('docs', 'readwrite', s => s.put(doc, path)),
    state: async () => await run('docs', 'readonly', s => s.get('state')) || {},
    save: (id, doc) => run('docs', 'readwrite', s => s.put(doc, id)),
    saveState: doc => run('docs', 'readwrite', s => s.put(doc, 'state')),
    async upload(blob) { const id = crypto.randomUUID(); await run('files', 'readwrite', s => s.put(blob, id)); return id; },
    async fileUrl(id) { const b = await run('files', 'readonly', s => s.get(id)); if (!b) throw new Error('A saved picture is missing'); return URL.createObjectURL(b); },
  };
}
// your own space on the internet. A client's page can only read its own link and send an answer
function liveStore() {
  const ask = async (path, init) => { for (let n = 0; ; n++) { let r = null; try { r = await fetch('/api/' + path, init); } catch (e) { if (n > 2) throw e; } if (r?.ok) return r.json(); if (r?.status === 401) { dispatchEvent(new Event('signin')); throw Object.assign(new Error('Please sign in'), { code: 'signin' }); } if (r && r.status < 500 || n > 2) throw new Error('The server said ' + r?.status); await new Promise(f => setTimeout(f, 700 * 2 ** n)); } };
  const send = (method, o) => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o) }), set = (path, doc) => ask('docs/' + path, send('PUT', doc));
  return {
    online: true, list: () => ask('docs/products'), all: col => ask('docs/' + col), state: async () => await ask('docs/studio/state') || {}, save: (id, doc) => set('products/' + id, doc), saveState: doc => set('studio/state', doc),
    get: path => window.CLIENT_LINK ? ask('link/' + path.split('/')[1]) : ask('docs/' + path), set: (path, doc) => window.CLIENT_LINK ? ask('link', send('POST', doc)) : set(path, doc),
    upload: async b => (await ask('files', { method: 'POST', headers: { 'Content-Type': b.type || 'image/webp' }, body: b })).id, fileUrl: async id => '/api/files/' + id,
  };
}
export async function openStore() { return window.LIVE ? liveStore() : browserStore(); }

// VERSION v35
// backup.js: every product, design and picture in one file, and the way back from that file.
import { zip } from './client/zip.js';
import { blobOf } from './artwork.js';
import { Friendly } from './report.js';
const FILES = p => [p.art, p.full, p.look?.background?.asset, ...Object.values(p.life || {}), ...Object.values(p.parts || {}).map(q => q?.art), ...[...(p.history || []), p.before, p.base].map(h => h?.art)].filter(f => f && f[0] !== '@');
export async function makeBackup(products, state, fileUrl, tell) {
  const ids = [...new Set(products.flatMap(FILES))], out = [], bytes = async b => new Uint8Array(await b.arrayBuffer()), lost = [];
  for (const [i, id] of ids.entries()) { tell(`Saving file ${i + 1} of ${ids.length}…`); try { out.push(['files/' + id, await bytes(await blobOf(await fileUrl(id)))]); } catch { lost.push(id); } }
  if (lost.length && lost.length === ids.length) throw new Friendly('The designs could not be read. Check your internet and try again.');
  out.unshift(['products.json', new TextEncoder().encode(JSON.stringify({ tool: 'Real 3D Preview', made: new Date().toISOString(), products: products.map(({ stale, cover, lite, ...p }) => p), folders: state.folders || [], maker: state.maker || null }))]);
  return { file: zip(out), lost: lost.length };
}
export async function readBackup(file) {                           // our own files are stored plain, so reading them back is simple
  const d = new Uint8Array(await file.arrayBuffer()), v = new DataView(d.buffer), got = new Map(); let at = 0;
  while (at + 30 < d.length && v.getUint32(at, true) === 0x04034b50) { const size = v.getUint32(at + 18, true), n = v.getUint16(at + 26, true), x = v.getUint16(at + 28, true), name = new TextDecoder().decode(d.subarray(at + 30, at + 30 + n)), from = at + 30 + n + x; got.set(name, d.subarray(from, from + size)); at = from + size; }
  let info; try { info = JSON.parse(new TextDecoder().decode(got.get('products.json'))); } catch { } if (!info?.products) throw new Friendly('This is not a backup of Real 3D Preview.');
  return { ...info, blob: id => got.has('files/' + id) ? new Blob([got.get('files/' + id)], { type: 'image/webp' }) : null };
}
export async function putBack(p, blob, upload) {                   // the pictures are saved again and get new addresses
  const now = {}, move = async id => { if (!id || id[0] === '@') return id; if (now[id]) return now[id]; const b = blob(id); return now[id] = b ? await upload(b) : ''; };
  const q = structuredClone(p); q.art = await move(p.art); if (p.full) q.full = await move(p.full); if (q.look?.background?.asset) q.look.background = { colour: '#e6e6e6' }; for (const k in q.life || {}) { q.life[k] = await move(q.life[k]); if (!q.life[k]) delete q.life[k]; } for (const k in q.parts || {}) { q.parts[k].art = await move(q.parts[k].art); if (!q.parts[k].art) delete q.parts[k]; } for (const h of [...(q.history || []), q.before, q.base]) if (h) h.art = await move(h.art);
  for (const k in q.lifeFor || {}) q.lifeFor[k] = now[q.lifeFor[k]] || q.lifeFor[k]; if (p.art && !q.art) throw new Friendly(p.name + ' has no design in this backup.'); return q;
}

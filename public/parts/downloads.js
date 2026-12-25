// downloads.js: Download images, Download detailed PDF, and only the picture you see. A computer gets a zip, a phone one picture after the other.
import { zip } from '../client/zip.js';
import { saveFile } from '../downloads.js';
import { fullName } from '../sides.js';
import { NAME, LIFE_IDS } from '../gallery.js';
import { safeName } from '../words.js';
const wait = ms => new Promise(r => setTimeout(r, ms));
const phone = () => innerWidth <= 900, apple = () => /iPhone|iPad/.test(navigator.userAgent);

// give = { product(), ids(), image(id), pdf(), ready(), client(), chip(text, how), background() { name, dot, word }, before() }
export function makeDownloads($, give) {
  let busy = false;
  const lock = on => { busy = on; for (const id of ['all', 'pdf', 'one']) if ($(id)) $(id).disabled = on; };
  async function job(work, again) {
    if (busy) return; if (!give.ready()) return give.chip('Still getting ready. One moment');
    lock(true); give.chip('Download started', { stay: true, part: .04 }); await wait(350);
    try { await work(); } catch (e) {
      console.warn(e); const off = !navigator.onLine;
      if (e?.name === 'AbortError' || e?.code === 'declined') give.chip('Download cancelled'); else give.chip(off ? 'No internet. Try again' : "Didn't work. Try again", { tap: again });
    }
    lock(false);
  }
  // an iPhone shows its own save window. It needs a fresh tap when making the pictures took long
  async function appleSave(files) {
    const list = files.map(([n, b]) => new File([b], n, { type: 'image/png' })), done = () => give.chip(`${list.length} images saved ✓`), send = async () => { await navigator.share({ files: list }); done(); };
    try { await send(); } catch (e) { if (e?.name !== 'NotAllowedError') throw e; give.chip(`${list.length} images are ready. Tap to save`, { tap: () => send().catch(() => { }) }); }
  }
  const all = () => job(async () => {
    const p = give.product(), ids = give.ids(), files = [], one = phone() && !(apple() && navigator.canShare);
    for (const id of ids) {
      const bg = LIFE_IDS.includes(id) ? null : give.background(), n = files.length + 1;
      give.chip(`Saving ${n} of ${ids.length}${bg ? ' · ' + bg.name : ''}`, { dot: bg?.dot, part: (n - .5) / ids.length, stay: true }); await wait(30);
      const name = safeName(`${n}`, fullName(p), NAME[id], bg?.word) + '.png', b = await give.image(id); files.push([name, b]);
      if (one) { await saveFile(name, b); await wait(500); }
    }
    if (phone() && !one) return appleSave(files);
    if (!one) await saveFile(safeName(fullName(p), 'All images', give.background().word, give.client()) + '.zip', await zip(await Promise.all(files.map(async ([n, b]) => [n, new Uint8Array(await b.arrayBuffer())]))));
    give.chip(`${ids.length} images saved ✓`);
  }, all);
  const pdf = async () => {
    if (busy || (give.ready() && give.before && !await give.before())) return; const p = give.product();
    job(async () => { give.chip('Saving the PDF', { part: .7, stay: true }); await wait(60); await saveFile(safeName(fullName(p), 'Version ' + p.version, 'Detailed PDF', give.client()) + '.pdf', await give.pdf(() => { })); give.chip('PDF saved ✓'); }, pdf);
  };
  $('all').onclick = all; $('pdf').onclick = pdf;
  const one = (name, make) => job(async () => { const b = await make(); await saveFile(safeName(fullName(give.product()), name, give.background().word, give.client()) + '.png', b); give.chip('Picture saved ✓'); }, () => one(name, make));
  return { one, count: () => { const n = give.ids().length; $('all').lastElementChild.innerHTML = `<span class="long">Download all </span><span class="short">Download </span>${n} images`; } };
}

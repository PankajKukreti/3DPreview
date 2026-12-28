// VERSION v34l
// downloads.js: Download images, Download detailed PDF, and only the picture you see. Every step says which product and what is happening.
import { zip } from '../client/zip.js';
import { saveFile } from '../downloads.js';
import { fullName } from '../sides.js';
import { NAME, LIFE_IDS } from '../gallery.js';
import { safeName } from '../words.js';
import { ICON } from '../icons.js';
const wait = ms => new Promise(r => setTimeout(r, ms));
const phone = () => innerWidth <= 900, apple = () => /iPhone|iPad/.test(navigator.userAgent), PLACE = 'In your Downloads';

// give = { product(), ids(), image(id), pdf(), ready(), client(), chip(title, how), background() { name, word }, before(), sheet(title, choices) }
export function makeDownloads($, give) {
  let busy = false;
  const lock = on => { busy = on; for (const id of ['all', 'pdf', 'one']) if ($(id)) $(id).disabled = on; };
  async function job(sub, work, again) {
    if (busy) return; const name = fullName(give.product());
    if (!give.ready()) return give.chip(name, { sub: 'Still getting ready. One moment' });
    lock(true); give.chip(name, { sub, stay: true, part: .06 }); await wait(300);
    try { await work(name); } catch (e) {
      console.warn(e);
      if (e?.name === 'AbortError' || e?.code === 'declined') give.chip('Download cancelled');
      else give.chip(navigator.onLine ? "Didn't work" : 'No internet', { sub: 'Tap to try again', tap: again });
    }
    lock(false);
  }
  // an iPhone shows its own save window. It needs a fresh tap when making the pictures took long
  async function appleSave(files) {
    const list = files.map(([n, b]) => new File([b], n, { type: 'image/png' })), send = async () => { await navigator.share({ files: list }); give.chip(`${list.length} images saved ✓`); };
    try { await send(); } catch (e) { if (e?.name !== 'NotAllowedError') throw e; give.chip(`${list.length} images are ready`, { sub: 'Tap to save them', tap: () => send().catch(() => { }) }); }
  }
  const images = packed => job(packed ? 'Packing the images' : 'Getting the images', async title => {
    const p = give.product(), ids = give.ids(), files = [], one = !packed && !(apple() && navigator.canShare);
    for (const id of ids) {
      const bg = LIFE_IDS.includes(id) ? null : give.background(), n = files.length + 1;
      give.chip(title, { sub: `${packed ? 'Packing' : 'Image'} ${n} of ${ids.length} · ${NAME[id]}${bg ? ' · ' + bg.name.replace(/^(?!No)(.*) background$/, '$1') : ''}`, part: (n - .4) / ids.length, stay: true }); await wait(30);
      const name = safeName(`${n}`, fullName(p), NAME[id], bg?.word) + '.png', b = await give.image(id); files.push([name, b]);
      if (one) { await saveFile(name, b); await wait(500); }
    }
    if (!packed && !one) return appleSave(files);
    if (packed) await saveFile(safeName(fullName(p), 'All images', give.background().word, give.client()) + '.zip', await zip(await Promise.all(files.map(async ([n, b]) => [n, new Uint8Array(await b.arrayBuffer())]))));
    give.chip(packed ? `Zip with ${ids.length} images saved ✓` : `${ids.length} images saved ✓`, { sub: PLACE });
  }, () => images(packed));
  const all = () => {
    if (busy) return; if (!phone() || !give.sheet) return images(true); const n = give.ids().length;
    give.sheet(`Download ${n} images`, [[ICON.image, 'Separate images', 'To your phone, one by one', () => images(false)], [ICON.zip, 'One zip file', `All ${n} in one file`, () => images(true)]]);
  };
  const pdf = async () => {
    if (busy || (give.ready() && give.before && !await give.before())) return; const p = give.product();
    job('Making the detailed PDF', async title => {
      give.chip(title, { sub: 'Making the detailed PDF', part: .75, stay: true }); await wait(60);
const own = give.pdfName?.(), name = safeName(own || fullName(p), own ? 'Preview' : 'Detailed PDF', give.client()) + '.pdf', blob = await give.pdf(() => { });
      if (!give.look) { await saveFile(name, blob); return give.chip('Detailed PDF saved ✓', { sub: PLACE }); }
      give.chip('The PDF is ready ✓'); const { seePdf } = await import('./seepdf.js'); seePdf(blob, () => saveFile(name, blob)).catch(async e => { console.warn(e); await saveFile(name, blob); });      // look first, download when it is right
    }, pdf);
  };
  $('all').onclick = all; $('pdf').onclick = pdf;
  const one = (name, make) => job(`Saving this picture · ${name}`, async () => { const b = await make(); await saveFile(safeName(fullName(give.product()), name, give.background().word, give.client()) + '.png', b); give.chip('Picture saved ✓', { sub: PLACE }); }, () => one(name, make));
  return { one, count: () => { const n = give.ids().length; $('all').lastElementChild.innerHTML = `<span class="long">Download all </span><span class="short">Download </span>${n} images`; } };
}

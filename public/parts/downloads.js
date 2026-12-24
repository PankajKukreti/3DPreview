// downloads.js: Download all images, Detailed PDF, and only the picture you see.
import { zip } from '../client/zip.js';
import { saveFile } from '../downloads.js';
import { fullName } from '../sides.js';
import { NAME } from '../gallery.js';
import { safeName } from '../words.js';
const wait = ms => new Promise(r => setTimeout(r, ms));
// give = { product(), ids(), image(id), pdf(), ready(), client(), say(text), before() }
export function makeDownloads($, give) {
  async function job(b, name, make) {
    const t = b.lastElementChild, was = t.innerHTML, busy = on => { for (const x of ['all', 'pdf', 'one']) if ($(x)) $(x).disabled = on; }; busy(true); const tell = s => { if (b.id !== 'one') t.textContent = s; else give.say(s); }; tell(b.id === 'one' ? 'Downloading…' : 'Making…'); await wait(40);
    try { await saveFile(name, await make(tell)); give.say('Downloaded ✓'); } catch (e) { console.warn(e); give.say(e?.code === 'declined' ? 'Download cancelled' : /cancelled|wait|smaller/.test(e?.message) ? e.message : 'It could not download. Please try again.'); } if (b.id !== 'one') t.innerHTML = was; busy(false);
  }
  const ready = () => give.ready() || (give.say('Still getting ready. Please try again in a moment.'), false);
  $('all').onclick = () => { if (!ready()) return; const p = give.product(), all = give.ids(); job($('all'), safeName(fullName(p), 'All images', give.client()) + '.zip', async tell => { const files = []; for (const id of all) { tell(`Making ${files.length + 1} of ${all.length}…`); await wait(20); files.push([safeName(`${files.length + 1}`, fullName(p), NAME[id]) + '.png', new Uint8Array(await (await give.image(id)).arrayBuffer())]); } return zip(files); }); };
  $('pdf').onclick = async () => { if (!ready() || (give.before && !await give.before())) return; const p = give.product(); job($('pdf'), safeName(fullName(p), 'Version ' + p.version, 'Detailed PDF', give.client()) + '.pdf', tell => give.pdf(tell)); };
  return { one: (name, make) => ready() && job($('one'), safeName(fullName(give.product()), name, give.client()) + '.png', make), count: () => { const n = give.ids().length; $('all').lastElementChild.innerHTML = `<span class="long">Download all </span>${n} images`; } };
}


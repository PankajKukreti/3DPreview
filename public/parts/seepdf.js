// VERSION v34l
// seepdf.js: shows a finished PDF on the screen first. Download only when it is right.
import { loadScript } from '../artwork.js';
let open = null;
const make = (tag, css, more = {}) => { const e = Object.assign(document.createElement(tag), more); e.style.cssText = css; return e; };
export async function seePdf(blob, save) {
  open?.(); const button = 'width:auto;min-height:40px;padding:0 18px;font-size:15px;border-radius:8px;cursor:pointer;';
  const back = make('div', 'position:fixed;inset:0;z-index:9998;background:#e6e6e6;display:flex;flex-direction:column;opacity:0;transition:opacity .25s', { tabIndex: -1 }); back.setAttribute('role', 'dialog'); back.setAttribute('aria-label', 'PDF');
  const bar = make('div', 'flex:none;display:flex;align-items:center;gap:12px;padding:10px 20px;background:#fff;border-bottom:1px solid #d4d6d4'), title = make('b', 'flex:1;font-size:16px;color:#1d2320', { textContent: 'Opening the PDF…' });
  const down = make('button', button + 'background:#f5dc8c;border:1px solid #e3c25a;color:#1d2320', { textContent: 'Download' }), shut = make('button', button + 'background:#fff;border:1px solid #a9afab;color:#1d2320', { textContent: 'Close' });
  const list = make('div', 'flex:1;overflow:auto;padding:20px;text-align:center'); bar.append(title, down, shut); back.append(bar, list); document.body.append(back); requestAnimationFrame(() => { back.style.opacity = 1; back.focus(); });
  let gone = false; const close = open = () => { if (gone) return; gone = true; open = null; removeEventListener('keydown', key, true); back.style.opacity = 0; setTimeout(() => back.remove(), 260); }, key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } }; addEventListener('keydown', key, true);
  shut.onclick = close; down.onclick = async () => { down.disabled = true; try { await save(); down.textContent = 'Downloaded ✓'; } catch (e) { console.warn(e); down.textContent = 'Download'; } setTimeout(() => { down.textContent = 'Download'; down.disabled = false; }, 1800); };
  await loadScript('pdfjs-dist@3.11.174/legacy/build/pdf.min.js'); await loadScript('pdfjs-dist@3.11.174/legacy/build/pdf.worker.min.js');
  const doc = await window.pdfjsLib.getDocument({ data: await blob.arrayBuffer() }).promise;
  for (let n = 1; n <= doc.numPages && !gone; n++) {
    title.textContent = `Opening page ${n} of ${doc.numPages}…`; const page = await doc.getPage(n), v = page.getViewport({ scale: 1 }), s = 2600 / v.width, c = make('canvas', 'display:block;margin:0 auto 20px;background:#fff;box-shadow:0 2px 12px #0002;cursor:zoom-in;width:min(1200px,100%)', { width: 2600, height: Math.round(v.height * s), title: 'Click to read it bigger' });
    let big = false; c.onclick = e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; big = !big; c.style.width = big ? '2600px' : 'min(1200px,100%)'; c.style.cursor = big ? 'zoom-out' : 'zoom-in'; const q = c.getBoundingClientRect(), b = list.getBoundingClientRect(); list.scrollBy(q.left + q.width * x - b.left - b.width / 2, q.top + q.height * y - b.top - b.height / 2); };
    await page.render({ canvasContext: c.getContext('2d'), viewport: page.getViewport({ scale: s }) }).promise; if (!gone) list.append(c); page.cleanup();
  }
  title.textContent = `${doc.numPages} pages. Click a page to read it bigger`;
}

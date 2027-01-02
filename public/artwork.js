// VERSION v35
// artwork.js: reads a design file and cuts it into panels along the keyline.
import { rectOf } from './panels.js';
import { SHAPES, shapeFor, fits } from './shapes.js';
import { kind } from './kinds.js';
const { BOOTH, SLOTS, boothPanels } = kind('booth');
let boothSize = null;                                                // the size of the open booth, while its new design is read
import { Friendly } from './report.js';
import { namesPicture } from './names.js';
import { marksOf } from './marks.js';

export const KEYLINE = /key|die|cut|crease|fold|guide|measure|extra|photo|no[ _]?print|^names|^layer[ _]2$/i;   // layer names that never print
const CDN = 'https://cdn.jsdelivr.net/npm/';

export function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; }
export const loadImage = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Friendly('This picture could not be read. Please export it again and retry.')); i.src = src; });
const scripts = {};
export const loadScript = path => scripts[path] ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = CDN + path; s.onload = ok; s.onerror = () => { delete scripts[path]; no(new Friendly('A part of Real 3D Preview did not load. Check your internet and try again.')); }; document.head.append(s); });

// which shape is this design for? want = the shape of the open product, or nothing for a new one
function pick(w, h, want) {
  if (want === 'booth' && boothSize) {
    const flat = boothPanels(boothSize), a = Math.max(...flat.map(q => q[2] + q[4])), b = Math.max(...flat.map(q => q[3] + q[5]));
    if (Math.abs(w / h / ((a + 6) / (b + 6)) - 1) < .01) return { key: 'booth', ...SHAPES.booth, page: { w: (a + 6) * 72, h: (b + 6) * 72 }, area: { x: 216, y: 216, w: a * 72, h: b * 72 }, scale: 1.6 };
  }
  const key = want && fits(want, w, h) ? want : shapeFor(w, h);
  if (!key || (want && key !== want && !shapeFor(w, h))) throw Object.assign(new Friendly(want ? `This file does not have the size of the ${SHAPES[want].name.toLowerCase()} keyline page. Export the full page of the keyline, not only the product or one side.` : 'This file does not match any keyline here. Export the full page of the keyline.'), { size: true });
  if (want && key !== want) throw Object.assign(new Friendly(`This design fits the ${SHAPES[key].name.toLowerCase()}, not the ${SHAPES[want].name.toLowerCase()}.`), { shape: key });
  return { key, ...SHAPES[key] };
}
function place(image, { page, area, scale }) {                    // keep only the printed area of a full-artboard picture
  const c = canvas(area.w * scale, area.h * scale), k = page.w * scale / image.width, g = c.getContext('2d');
  g.imageSmoothingQuality = 'high'; g.drawImage(image, -area.x * scale, -area.y * scale, image.width * k, image.height * k);
  return c;
}
function isBlank(c) { const s = canvas(200, 350), g = s.getContext('2d'); g.drawImage(c, 0, 0, 200, 350); return !g.getImageData(0, 0, 200, 350).data.some((v, i) => i % 4 === 3 && v > 8); }
async function readSvg(file, want) {
  const doc = new DOMParser().parseFromString(await file.text(), 'image/svg+xml'), svg = doc.documentElement;
  if (svg.nodeName !== 'svg') throw new Friendly('This SVG could not be read. Please export it again.');
  const box = (svg.getAttribute('viewBox') || `0 0 ${parseFloat(svg.getAttribute('width'))} ${parseFloat(svg.getAttribute('height'))}`).split(/[\s,]+/).map(Number);
  const shape = pick(box[2], box[3], want);
  for (const g of svg.querySelectorAll('g[id]')) if (KEYLINE.test(g.getAttribute('data-name') || g.id)) g.remove();
  if (shape.key === 'can') for (const q of svg.querySelectorAll('rect')) if (Math.abs(q.getAttribute('height') / box[3] - .6961) < .001 && +q.getAttribute('width') > box[2] * .15) q.remove();   // the panel boxes are guides
  const liveText = !!svg.querySelector('text'), words = [...svg.querySelectorAll('text')].flatMap(t => { const s = [...t.querySelectorAll('tspan')].filter(q => !q.querySelector('tspan')), L = {}; if (!s.length) return [t.textContent]; for (const q of s) (L[q.getAttribute('y') || 0] ??= []).push(q.textContent); return Object.values(L).map(a => a.join('')); });
  svg.setAttribute('viewBox', box.join(' ')); svg.setAttribute('width', shape.page.w * shape.scale); svg.setAttribute('height', shape.page.h * shape.scale);
  const draw = async () => { const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' })); try { return place(await loadImage(url), shape); } finally { URL.revokeObjectURL(url); } };
  let sheet = await draw();
  if (isBlank(sheet)) {                                           // Illustrator can save the design layer switched off: switch it on
    for (const g of svg.querySelectorAll('svg > g, svg > g > g[id]')) g.style.display = 'inline';
    for (const st of svg.querySelectorAll('style')) st.textContent = st.textContent.replace(/display:\s*none/g, 'display: inline');
    sheet = await draw(); if (isBlank(sheet)) throw new Friendly('This SVG holds only the keyline. Please upload the file that has your design.');
  }
  const small = await smallPhoto(svg, shape);
  const lost = [...svg.querySelectorAll('image')].filter(q => { const h = q.getAttribute('href') || q.getAttributeNS('http://www.w3.org/1999/xlink', 'href') || ''; return h && !h.startsWith('data:'); }).length;
  return { sheet, shape: shape.key, words, checks: [[!small, 'Photos are sharp', small], [!liveText, 'Text is in outlines', 'Some text is not in outlines, so its font may look different. In Illustrator: Type, Create Outlines.'], [!lost, 'All pictures are inside the file', `${lost} linked picture${lost > 1 ? 's are' : ' is'} missing. In Illustrator, embed the pictures, then export again.`]], tip: small || liveText ? small || 'The text in this SVG is still live, so some fonts may look different. Upload a PNG, or convert the text to outlines.' : '' };
}
// the softest photo inside an SVG, compared with how large it is printed
async function smallPhoto(svg, shape) {
  const box = document.createElement('div'); box.style.cssText = 'position:absolute;left:-99999px;top:0;opacity:0'; svg.setAttribute('width', shape.page.w); svg.setAttribute('height', shape.page.h); box.append(document.importNode(svg, true)); document.body.append(box);
  try {
    let worst = null;
    for (const e of box.querySelectorAll('image')) {
      const wide = e.getBoundingClientRect().width * shape.scale, src = e.href?.baseVal; if (wide < shape.page.w * shape.scale * .12 || !src) continue;
      const i = new Image(); if (!await new Promise(ok => { i.onload = () => ok(1); i.onerror = () => ok(0); i.src = src; })) continue;
      const share = i.naturalWidth / wide; if (share < .5 && (!worst || share < worst[0])) worst = [share, i.naturalWidth, wide];
    }
    return worst ? `A photo inside this design is only ${worst[1]} px wide, so it may look soft in close-ups. About ${Math.ceil(worst[2] * .8 / 100) * 100} px would be sharp.` : '';
  } finally { box.remove(); }
}
async function readPdf(file, want) {
  await loadScript('pdfjs-dist@3.11.174/legacy/build/pdf.min.js'); await loadScript('pdfjs-dist@3.11.174/legacy/build/pdf.worker.min.js');
  let doc; try { doc = await window.pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise; } catch { throw new Friendly('This file could not be read. Save it from Illustrator as a PDF, or export a PNG.'); }
  if (doc.numPages > 1) { const booth = await readBooth(doc, want); if (booth) return booth; }
  const page = await doc.getPage(1), base = page.getViewport({ scale: 1 }), shape = pick(base.width, base.height, want), { area, scale } = shape;
  const layers = await doc.getOptionalContentConfig(), all = Object.entries(layers.getGroups() || {});
  if (all.length > 1) for (const [id, g] of all) if (KEYLINE.test(g.name)) layers.setVisibility(id, false);
  const c = canvas(area.w * scale, area.h * scale), viewport = page.getViewport({ scale: shape.page.w / base.width * scale, offsetX: -area.x * scale, offsetY: -area.y * scale });
  await page.render({ canvasContext: c.getContext('2d'), viewport, optionalContentConfigPromise: Promise.resolve(layers) }).promise;
  return { sheet: c, shape: shape.key, words: await wordsOf([page]), checks: [[true, 'Sharp enough']], tip: '' };
}
// a booth file with one page for each panel. The widest page is the header, the narrow ones are the sides, the other is the front.
async function readBooth(doc, want) {
  const pages = []; for (let i = 1; i <= Math.min(doc.numPages, 4); i++) { const page = await doc.getPage(i), v = page.getViewport({ scale: 1 }); pages.push({ page, v, r: v.width / v.height, w: v.width / 72, h: v.height / 72 }); }
  const byShape = [...pages].sort((a, b) => b.r - a.r), [header, front] = byShape, sides = pages.filter(p => p !== header && p !== front); if (!front || header.r < 1.8 || header.r < front.r * 1.5 || front.r > 2 || sides.some(p => p.r > front.r * .85)) return null;
  if (want && want !== 'booth') throw Object.assign(new Friendly('This design fits the promotion booth, not this shape.'), { shape: 'booth' });
  const real = front.w >= 15 && front.w <= 90, k = real ? 1 : 32 / front.w, r = n => Math.round(n * k * 10) / 10, size = { w: r(front.w), c: r(front.h), d: sides[0] ? r(sides[0].w) : 15, hw: r(header.w), hh: r(header.h), h: Math.max(72, r(front.h + header.h) + 20) };
  const sheet = canvas(62 * 115.2, 46 * 115.2), g = sheet.getContext('2d'), found = { header, front, left: sides[0], right: sides[1] }; g.fillStyle = '#fff'; g.fillRect(0, 0, sheet.width, sheet.height);
  for (const [id, , x, y, w, h] of SLOTS) {
    const p = found[id]; if (!p) continue; const s = Math.max(w * 115.2 / p.v.width, h * 115.2 / p.v.height), c = canvas(p.v.width * s, p.v.height * s);
    await p.page.render({ canvasContext: c.getContext('2d'), viewport: p.page.getViewport({ scale: s }) }).promise; g.drawImage(c, x * 115.2, y * 115.2, w * 115.2, h * 115.2);
  }
  const missing = [['left', 'left side'], ['right', 'right side']].filter(([id]) => !found[id]).map(q => q[1]);
  return { sheet, shape: 'booth', size, slots: true, words: await wordsOf(pages.map(p => p.page)), checks: [[!missing.length, 'Every panel is there', `Not found in this file: ${missing.join(' and ')}. That side stays white.`]], tip: missing.length ? `Not found in this file: ${missing.join(' and ')}. That side stays white.` : '' };
}
function toSlots(sheet, size) {                                   // a one-page booth design of another size: move each panel to its usual place
  const flat = boothPanels(size), k = sheet.width / Math.max(...flat.map(q => q[2] + q[4])), out = canvas(62 * 115.2, 46 * 115.2), g = out.getContext('2d'); g.imageSmoothingQuality = 'high';
  flat.forEach(([, , x, y, w, h], i) => { const [, , a, b, c, d] = SLOTS[i]; g.drawImage(sheet, x * k, y * k, w * k, h * k, a * 115.2, b * 115.2, c * 115.2, d * 115.2); }); return out;
}
// text that is still editable in the file, line by line
async function wordsOf(pages) { const L = []; for (const p of pages) { let line = ''; for (const i of (await p.getTextContent()).items) { line += i.str; if (i.hasEOL) { L.push(line); line = ''; } } L.push(line); } return L; }
async function readPicture(file, want) {
  const url = URL.createObjectURL(file);
  try { const i = await loadImage(url), shape = pick(i.width, i.height, want); return { sheet: place(i, shape), shape: shape.key, px: Math.round(i.width * shape.area.w / shape.page.w), tip: i.width < shape.page.w * shape.scale * .6 ? `This picture is ${i.width} px wide, so close-ups will look soft. Add the SVG or PDF, or a picture at least ${Math.ceil(shape.page.w * shape.scale * .8 / 100) * 100} px wide.` : '' }; }
  finally { URL.revokeObjectURL(url); }
}
export async function readDesign(file, want, size) {
  boothSize = want === 'booth' ? { ...BOOTH, ...size } : null; let r;
  if (/\.svg$/i.test(file.name)) r = await readSvg(file, want); else if (/\.(pdf|ai)$/i.test(file.name)) r = await readPdf(file, want); else if (/\.(png|jpe?g|webp)$/i.test(file.name)) r = await readPicture(file, want);
  else throw new Friendly('This kind of file cannot be read. Use SVG, PDF, PNG or JPG.');
  if (r.shape === 'booth' && boothSize && !r.slots) r.sheet = toSlots(r.sheet, boothSize);
  r.checks = [[true, 'Fits the ' + SHAPES[r.shape].name.toLowerCase()], ...(r.checks || [[!r.tip, 'Sharp enough', r.tip]])];
  r.words = (r.words || []).map(t => t.replace(/\s+/g, ' ').trim()).filter(t => /^[A-Z0-9]/.test(t) && t.split(' ').length >= 3 && t.length >= 14 && t.length <= 70 && !/batch|expiry|manufactur|address|phone|email|www|@|p\.?o\.? box/i.test(t)).slice(0, 4); return r;
}
export const toBlob = (c, type = 'image/webp', q = .92) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Friendly('This device could not make that size. Try a smaller size.')), type, q));

// ---------- cutting ----------
export function cutPanel(shape, panel, sheet, { dx = 0, dy = 0, scale = 100 } = {}, base = '#ffffff') {
  const { page, area } = shape, [x0, y0, x1, y1] = rectOf(panel), s = panel.art ? shape.scale : shape.scale / 2, k = scale / 100, cx = page.w / 2, cy = page.h / 2;
  const c = canvas((x1 - x0) * s, (y1 - y0) * s), g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high';
  const W = area.w * k, X = cx + (area.x - cx) * k + dx - x0, Y = (cy + (area.y - cy) * k + dy - y0) * s, put = x => g.drawImage(sheet, x * s, Y, W * s, area.h * k * s);
  if (shape.noun === 'Bucket' && dx) { const m = Math.round((((X % W) + W) % W) * s) / s; for (let x = m - W; x < x1 - x0; x += W) put(x); } else put(X);      // round the drum: what leaves on one side comes back on the other
  return c;
}
// the panel names for Keyline only
export function nameParts(viewer, key, shape, p) { for (const q of shape.panels) viewer.setNames(q.id, namesPicture(key, q.id, p)); viewer.setMarks(marksOf(p)?.boxes || []); }
export async function wrap(viewer, shape, sheet, adjust, base) { for (const p of shape.panels) await viewer.setArt(p.id, cutPanel(shape, p, sheet, adjust, base)); }
// a saved picture as a file, for the backup and for copies
export async function blobOf(src) { try { const r = await fetch(src); if (r.ok) return await r.blob(); } catch { } const i = await loadImage(src), c = canvas(i.naturalWidth, i.naturalHeight); c.getContext('2d').drawImage(i, 0, 0); return toBlob(c, 'image/webp', .95); }

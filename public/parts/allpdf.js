// VERSION v35
// allpdf.js: one client PDF for all designs of a bucket or a pouch. Two pages for each design: the product from every side, then the flat design with its lines.
import { loadScript, loadImage, canvas } from '../artwork.js';
import { shapeOf } from '../shapes.js';
import { sideName } from '../sides.js';
import { longDate, filmSides } from '../pdf.js';
import { sizeText } from '../downloads.js';
import * as real from '../client/real3d.js';
const INK = '#1d2320', SOFT = '#59625d', PAPER = { colour: '#e6e6e6' }, DOTS = 110 / 25.4;      // a preview for the screen, not for print

export async function saveAllPdf(items, maker, tell) {
  await loadScript('jspdf@2.5.2/dist/jspdf.umd.min.js');
  const pdf = new window.jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4', compress: true });
  const text = (t, x, y, pt, { bold, align = 'center', colour = INK } = {}) => { if (!t) return; pdf.setFont('helvetica', bold ? 'bold' : 'normal'); pdf.setFontSize(pt); pdf.setTextColor(colour); pdf.text(t, x, y, { align }); };
  function head(p, what) {
    const S = shapeOf(p).size(p.width, p) || {}; text('Design options', 12, 15, 11, { bold: true, align: 'left' }); text(longDate(Date.now()), 285, 15, 10, { align: 'right', colour: SOFT });
    text([p.name, p.variant].filter(Boolean).join('  ·  '), 148.5, 16, 20, { bold: true });
    text([p.company, what, what === 'Metal bucket' && S.w && `about ${Math.round(S.w)} mm wide × ${Math.round(S.h)} mm high`, what === shapeOf(p).name && sizeText(p)].filter(Boolean).join('  ·  '), 148.5, 24, 11, { colour: SOFT });
  }
  function foot(n) {
    pdf.setDrawColor('#c9cfcb'); pdf.setLineWidth(.15); pdf.line(12, 193, 285, 193); text(maker.name && 'Crafted by ' + maker.name.split(' ')[0], 12, 199, 9, { align: 'left', colour: SOFT });
    text(n % 2 ? '3D preview. Printed colours may differ slightly.' : 'Preview, not for print. Printed colours may differ slightly.', 148.5, 199, 9, { colour: SOFT }); text(`Page ${n} of ${items.length * 2}`, 285, 199, 9, { align: 'right', colour: SOFT });
  }
  // the image exactly as it was given, end to end, with the lines of the keyline (920 x 274 mm page, in points)
  async function flat(p) {
    const own = !!p.full, bleed = own && !p.fullTrim, X = 34, Y = 58, k = 251 / 2607.87; let pic;
    if (own) try { const r = await fetch(p.full); if (r.ok) pic = new Uint8Array(await r.arrayBuffer()); if (pic?.[0] !== 255) pic = null; } catch { }      // the file as it is: full size, nothing made again
    if (!pic) { const i = own ? await loadImage(p.full) : await p.sheet(), w = i.naturalWidth || i.width, h = i.naturalHeight || i.height, c = canvas(w, h); c.getContext('2d').drawImage(i, 0, 0); pic = c.toDataURL('image/jpeg', .88); }
    const [x, y, w, h] = bleed ? [0, 0, 2607.87, 776.69] : [8.76, 9.15, 2590.74, 758.39]; pdf.addImage(pic, 'JPEG', X + x * k, Y + y * k, w * k, h * k, undefined, 'NONE');
    pdf.setLineWidth(.1); pdf.setDrawColor('#e9272a'); pdf.rect(X + 8.76 * k, Y + 9.15 * k, 2590.74 * k, 758.39 * k);
    pdf.setDrawColor('#d9700f'); pdf.setLineDashPattern([1.2, 1], 0); for (const v of [150.14, 170.64]) pdf.line(X + 8.76 * k, Y + v * k, X + 2599.5 * k, Y + v * k); pdf.setLineDashPattern([], 0);
    // a small name with a thin arrow to its line
    const arrow = (name, colour, at) => { text(name, 12, at + 1.2, 9.5, { align: 'left', colour }); const from = 13.5 + pdf.getTextWidth(name), to = X + 8.76 * k; pdf.setDrawColor(colour); pdf.setFillColor(colour); pdf.setLineWidth(.15); pdf.line(from, at, to - 1.4, at); pdf.triangle(to, at, to - 1.8, at - .7, to - 1.8, at + .7, 'F'); };
    arrow('Metal ring', '#d9700f', Y + 160.4 * k); arrow('Cut line', '#e9272a', Y + 460 * k);
  }
  await real.use(async () => {
    for (const [i, p] of items.entries()) {
      tell?.(`Making design ${i + 1} of ${items.length}…`); if (i) pdf.addPage(); await real.put(p); const v = await real.start();
      const film = !!shapeOf(p).guides; head(p, film ? shapeOf(p).name : 'Metal bucket');
      const cell = (view, x, y, w, h, pt) => {
        text(view === 'front' ? 'Front' : sideName(p, view), x + w / 2, y - 2.8, pt, { bold: true });
        const c = v.draw(Math.round(w * DOTS), Math.round(h * DOTS), { view, background: PAPER, person: false, kind: 'soft' });
        pdf.addImage(c.toDataURL('image/jpeg', .88), 'JPEG', x, y, w, h, undefined, 'NONE');
      };
      cell('front', 12, 39, 166, 148, 14); cell('back', 183, 39, 49, 70, 11); cell(shapeOf(p).sides?.includes('bottom') ? 'bottom' : 'top', 236, 39, 49, 70, 11); cell('left', 183, 117, 49, 70, 11); cell('right', 236, 117, 49, 70, 11);
      foot(i * 2 + 1); pdf.addPage(); head(p, film ? 'Design, every side' : 'Full design'); if (film) filmSides(pdf, text, p, await p.sheet(), 50); else await flat(p); foot(i * 2 + 2);
      await new Promise(r => setTimeout(r, 0));
    }
  });
  return pdf.output('blob');
}

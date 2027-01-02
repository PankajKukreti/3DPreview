// VERSION v36
// pdf.js: the client PDF. A4 landscape: 1 the product, 2 the design on its keyline, 3 the keyline only.
import { marksOf, wordsFor, drawLogo } from './marks.js';
import { PANELS, FLAT, BOX, LABELS, labelSpot, keyLines, rectOf } from './panels.js';
import { shapeOf } from './shapes.js';
import { kind } from './kinds.js';
const { OUTLINE } = kind('bottle');
import { canvas, cutPanel, loadScript } from './artwork.js';
import { fullName, sideName, SIDE_NAMES } from './sides.js';
import { saveFile, fileName, sizeText, breathe } from './downloads.js';

const INK = '#1d2320', SOFT = '#59625d', LINE = '#e9272a', GREY = '#dfe3e0';
export const longDate = d => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export async function savePdf(viewer, product, sheet, maker, progress) {
  progress('Making page 1 of 3…'); await breathe();
  await loadScript('jspdf@2.5.2/dist/jspdf.umd.min.js');
  const pdf = new window.jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4', compress: true });
  const shape = shapeOf(product), S = shape.size(product.width, product) || {}, mm = (a, b) => a && b ? `${product.shape === 'book' ? a : Math.round(a)} × ${product.shape === 'book' ? b : Math.round(b)} ${shape.unit || 'mm'}` : '';
  function text(t, x, y, pt, { bold, align = 'center', colour = INK } = {}) {
    if (!t) return;
    if (/^[\x20-\x7e\xa0-\xff]*$/.test(t)) { pdf.setFont('helvetica', bold ? 'bold' : 'normal'); pdf.setFontSize(pt); pdf.setTextColor(colour); return pdf.text(t, x, y, { align }); }
    const c = canvas(10, 10), g = c.getContext('2d'), font = `${bold ? 700 : 400} 100px system-ui, sans-serif`;   // names in Hindi and other scripts
    g.font = font; c.width = g.measureText(t).width + 8; c.height = 150; g.font = font; g.fillStyle = colour; g.fillText(t, 4, 108);
    const h = pt * .3528 * 1.5, w = h * c.width / c.height; pdf.addImage(c.toDataURL('image/png'), 'PNG', align === 'center' ? x - w / 2 : align === 'right' ? x - w : x, y - h * .72, w, h);
  }
  const stroke = (colour, w) => { pdf.setDrawColor(colour); pdf.setLineWidth(w); };
  function frame(section, page) {                                 // the same top and bottom on every page
    const done = product.status === 'approved', name = product.approvedBy;
    pdf.setFillColor(done ? '#1d9a55' : '#f08a24'); pdf.circle(13.4, 13.6, 1.4, 'F');
    text(done ? name ? 'Approved by ' + name : 'Approved' : 'Sent for approval', 17, 14.8, 11, { bold: true, align: 'left' });
    if (done) text(longDate(product.approvedOn || Date.now()), 17, 19.6, 9, { align: 'left', colour: SOFT });
    text(longDate(Date.now()), 285, 14.8, 10, { align: 'right', colour: SOFT });
    const title = fullName(product); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(20); text(title, 148.5, 16, Math.min(20, 20 * 150 / Math.max(150, pdf.getTextWidth(title))), { bold: true });
    text([product.company, section, sizeText(product) && `${shape.noun} size ${sizeText(product)}`].filter(Boolean).join('  ·  '), 148.5, 25, 11, { colour: SOFT });
    if (page === 1 && product.before && product.whatChanged) text('Changed: ' + product.whatChanged, 148.5, 31, 9.5);
    text('Please note: sizes are approximate. Please check a printed sample before production.', 12, 192.5, 9, { align: 'left' });
    stroke('#c9cfcb', .15); pdf.line(12, 197, 285, 197);
    text([maker.name && 'Designed by ' + maker.name, maker.site].filter(Boolean).join('  ·  '), 12, 202, 8.5, { align: 'left', colour: SOFT });
    text('RGB preview, for visual presentation only. CMYK print colours may differ slightly.', 148.5, 202, 8.5, { colour: SOFT }); text(`Page ${page} of 3`, 285, 202, 8.5, { align: 'right', colour: SOFT });
  }
  const paper = { colour: '#e6e6e6' };                              // the PDF always has the same quiet paper
  function cell(view, name, size, x, y, w, h, more) {
    text(name, x + w / 2, y - 2.6, 12, { bold: true });
    const c = viewer.draw(Math.round(w * 11.81), Math.round(h * 11.81), { view, background: paper, person: false, ...more });   // 300 dots per inch
    pdf.addImage(c.toDataURL('image/jpeg', .94), 'JPEG', x, y, w, h, undefined, 'NONE'); stroke('#d5dad7', .15); pdf.rect(x, y, w, h);
    text(size, x + w / 2, y + h + 4.4, 9, { colour: SOFT });
  }

  // ---------- page 1: the finished pack ----------
  frame('Product view', 1);
  cell('angle', SIDE_NAMES.angle, '', 12, 41, 121, 140, { person: product.look.person !== false });
  const sides = ['front', ...(product.sides || ['back', 'left', 'right', 'top'])], n = sides.length, rows = n < 3 ? [n] : [n === 3 ? 1 : 2, n === 3 ? 2 : n - 2], real = { front: [S.w, S.h], back: [S.w, S.h], left: [S.d, S.h], right: [S.d, S.h], top: [S.w, S.top], bottom: [S.w, S.d], ...(shape.third ? { left: [], right: [] } : {}), ...shape.real }; let at = 0;   // only the sides with a design, filling the page
  rows.forEach((many, row) => { const w = (146 - 4 * (many - 1)) / many, h = rows.length > 1 ? 62 : 140; for (let i = 0; i < many; i++) { const id = sides[at++]; cell(id, sideName(product, id), mm(...real[id]), 139 + i * (w + 4), 41 + row * 78, w, h); } });

  // ---------- pages 2 and 3 ----------
  progress('Making page 2 of 3…'); await breathe(); pdf.addPage(); frame(shape.guides ? 'Design, every side' : 'Design on keyline', 2);
  if (shape.guides) filmSides(pdf, text, product, sheet, 54); else if (shape.flat) sheets(148.5, 41, 183, true); else if (shape.label) label(22.5, 252, 110, true); else box(148.5, 36, 140, true);
  progress('Making page 3 of 3…'); await breathe(); pdf.addPage(); frame('Keyline only', 3);
  if (shape.flat) sheets(101, 46, 176, false); else if (shape.label) label(12, 178, 106, false); else box(96, 36, 146, false);
  cell('angle', 'Lines on the product', '', 200, 46, 85, 104, { mode: 'keyline', background: { colour: '#f3f5f4' }, kind: 'none' });
  // what the lines mean, under the picture of the lines, one below the other
  const folds = product.shape !== 'can' && product.shape !== 'book' && !['drum', 'bucket'].includes(product.shape) && !shape.flat && !shape.grey, key = [[shape.label || shape.flat ? 'Edge of the panel' : 'Edge or fold between panels', y => { stroke(LINE, .35); pdf.line(200, y, 212, y); }]];
  if (folds) key.push([shape.label ? 'Turns the corner' : 'Folds inside', y => { stroke(LINE, .35); pdf.setLineDashPattern([1.2, .9], 0); pdf.line(200, y, 212, y); pdf.setLineDashPattern([], 0); }], [shape.label ? 'Price and batch' : 'No print', y => { pdf.setFillColor(GREY); pdf.rect(200, y - 1.8, 12, 3.6, 'F'); }]);
  if (shape.cuts) key[0][0] = 'Edge of the label, cut here'; if (shape.grey && !shape.cuts) key.push([shape.lineWord || 'Fold, seal and zipper', y => { stroke(LINE, .25); pdf.setLineDashPattern([1.2, .9], 0); pdf.line(200, y, 212, y); pdf.setLineDashPattern([], 0); }], ['Oval: ' + shape.guideWord.toLowerCase(), y => { stroke(SOFT, .3); pdf.setLineDashPattern([1.2, .9], 0); pdf.ellipse(206, y, 6, 2); pdf.setLineDashPattern([], 0); }], [shape.greyWord, y => { pdf.setFillColor(GREY); pdf.rect(200, y - 1.8, 12, 3.6, 'F'); }]);
  key.forEach(([name, mark], i) => { const y = 160 + i * 7; mark(y); text(name, 216, y + 1.1, 10, { align: 'left', colour: SOFT }); });
  if (maker.blob) return pdf.output('blob');
  await saveFile(fileName(product, 'Preview') + '.pdf', pdf.output('blob'));

  // a wrap-round label, laid flat. A film is shown side by side, see filmSides
  function label(X0, W0, H0, art) {
    const L = shape.label, W = Math.min(W0, H0 * L.w / L.h), H = W * L.h / L.w, X = X0 + (W0 - W) / 2, Y = art ? 50 : 110 - H / 2, s = W / L.w, curved = product.shape === 'bottle';
    const EDGE = curved ? [...OUTLINE.map(([y, h]) => [L.w / 2 + h, y]), ...[...OUTLINE].reverse().map(([y, h]) => [L.w / 2 - h, y])] : [[0, 0], [L.w, 0], [L.w, L.h], [0, L.h]];
    if (art) {
      const c = cutPanel(shape, shape.panels[0], sheet, product.adjust, product.look.base), g = c.getContext('2d'), k = c.width / L.w;
      g.globalCompositeOperation = 'destination-in'; g.beginPath(); for (const [x, y] of EDGE) g.lineTo(x * k, y * k); g.closePath(); g.fill(); g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      pdf.addImage(c.toDataURL('image/jpeg', .94), 'JPEG', X, Y, W, H, undefined, 'NONE');
    } else if (curved) { pdf.setFillColor(GREY); pdf.roundedRect(X + 107.2 * s, Y + 106.5 * s, 36.8 * s, 18.8 * s, 1, 1, 'F'); }
    if (!art && shape.grey) { pdf.setFillColor(GREY); for (const [a, b, w, h] of shape.grey) pdf.rect(X + a * s, Y + b * s, w * s, h * s, 'F'); }
    stroke(LINE, art ? .15 : .3); for (const edge of shape.cuts || [[...EDGE]]) edge.forEach((q, i) => { const n = edge[(i + 1) % edge.length]; pdf.line(X + q[0] * s, Y + q[1] * s, X + n[0] * s, Y + n[1] * s); });
    if (shape.guides) { pdf.setLineDashPattern([1.2, .9], 0); shape.guides.forEach(({ pts }, n) => { stroke(n ? LINE : art ? INK : SOFT, n ? .12 : .3); for (let i = 0; i < pts.length - (n ? 1 : 0); i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; pdf.line(X + a[0] * s, Y + a[1] * s, X + b[0] * s, Y + b[1] * s); } }); pdf.setLineDashPattern([], 0); stroke(LINE, art ? .15 : .3); if (art) text('Dashed lines: fold, seals and zipper. The oval in the bottom is what you see when the pouch is filled.', X + W / 2, Y + H + 14, 9, { colour: SOFT }); }          // helper lines, never a cutting line
    const m = marksOf(product); if (m) {                          // label boxes, handle and bump, and the logo in colour at the top
      const half = X + W / 2, put = (t, x, y, z, more) => text(t, x, y, z, { colour: SOFT, ...more });
      if (!art) { pdf.setFillColor(GREY); pdf.rect(X, Y + m.bump[0] * s, W, (m.bump[1] - m.bump[0]) * s, 'F'); for (const b of m.boxes) pdf.rect(X + b.x * s, Y + b.y * s, b.w * s, b.h * s, 'F'); pdf.circle(half, Y + m.ears[1][1] * s, m.ear * s, 'F'); }
      for (const d of m.bump) pdf.line(X, Y + d * s, X + W, Y + d * s); for (const b of m.boxes) pdf.rect(X + b.x * s, Y + b.y * s, b.w * s, b.h * s);
      for (const [ex, ey] of m.ears) { const from = ex === 0 ? 0 : -Math.PI, to = ex === 0 ? Math.PI : ex === L.w ? 0 : Math.PI; for (let i = 0, n = 32; i < n; i++) { const p = q => { const a = from + (to - from) * q / n; return [X + (ex + Math.sin(a) * m.ear) * s, Y + (ey - Math.cos(a) * m.ear) * s]; }; pdf.line(...p(i), ...p(i + 1)); } }
      if (!art) { for (const b of m.boxes) wordsFor(b).forEach((t, i) => put(t, X + (b.x + b.w / 2) * s, Y + (b.y + b.h / 2) * s - 1.8 + i * 2.6, b.w * s < 14 ? i ? 4.4 : 5 : i ? 5.5 : 6.5, i ? {} : { bold: true, colour: INK })); put('Grey: keep free. Label boxes, handle and bump', X + W / 2, Y + H + 5, 9);
        if (m.logo) { const c = canvas(2400, 2400 * m.logo.box[3] / m.logo.box[2]); drawLogo(c.getContext('2d'), m.logo, 0, 0, c.width, true); const lw = 46; pdf.addImage(c.toDataURL('image/png'), 'PNG', X + W / 2 - lw / 2, 42, lw, lw * c.height / c.width, undefined, 'FAST'); } }
    }
    for (const [i, [name, at, w, size]] of L.panels.entries()) {
      const x = X + at * s, mid = x + w * s * (shape.nameAt?.[i] ?? .5), full = size || /panel/.test(name) ? name : name + ' panel', y = art ? Y - 3.5 : Y + H * (['drum', 'bucket'].includes(product.shape) ? .09 : .5);
      if (at && !shape.cuts) { if (curved || shape.guides) pdf.setLineDashPattern([1.2, .9], 0); pdf.line(x, Y, x, Y + H); pdf.setLineDashPattern([], 0); }
      if (!art && w * s < 34 && !size) full.split(' panel')[0].split(' ').forEach((t, i, all) => text(t, mid, y - (all.length - i) * 5, 12, { bold: true })), text('panel', mid, y, 12, { bold: true }); else text(full, mid, y, 13, { bold: true });
      text(size && w * s < 34 && !shape.grey ? size.split(' × ')[0] + ' in' : size || mm(w, L.h), mid, art ? Y + H + 6 : y + 6, 10, { colour: SOFT });
    }
  }
  // the booth's four panels, laid side by side
  function sheets(cx, Y, W, art) {
    const flat = shape.flat(product), all = Math.max(...flat.map(q => q[2] + q[4])), tidy = n => Math.round(n * 10) / 10;
    const s = Math.min(W / all, (art ? 136 : 130) / Math.max(...flat.map(q => q[3] + q[5]))), X = cx - all * s / 2;
    flat.forEach(([, name, x, y, w, h], i) => {
      const a = X + x * s, b = Y + y * s; if (art) pdf.addImage(cutPanel(shape, shape.panels[i], sheet, product.adjust, product.look.base).toDataURL('image/jpeg', .93), 'JPEG', a, b, w * s, h * s, undefined, 'NONE');
      stroke(LINE, art ? .15 : .3); pdf.rect(a, b, w * s, h * s); const mid = a + w * s / 2, size = `${tidy(w)} × ${tidy(h)} in`;
      if (!art) { text(name, mid, b + h * s / 2, 13, { bold: true }); text(size, mid, b + h * s / 2 + 5.5, 10, { colour: SOFT }); }
      else if (y) text(name + '  ·  ' + size, mid, b + h * s + 5, 10); else text(name + '  ·  ' + size, mid, b - 2.5, 10);
    });
  }
  // a box, laid flat, with names beside it
  function box(cx, Y, H, art) {
    const k = product.width / BOX.w, s = H / FLAT.h, W = FLAT.w * s, X = cx - W / 2, at = ([x, y]) => [X + (x - FLAT.x) * s, Y + (y - FLAT.y) * s];
    if (art) {
      const R = 11.81 * 1.6 * s, flat = canvas(FLAT.w * R, FLAT.h * R), g = flat.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, flat.width, flat.height);
      for (const p of PANELS) {
        const [x0, y0, x1, y1] = rectOf(p); g.save(); g.beginPath(); p.pts.forEach(([x, y]) => g.lineTo((x - FLAT.x) * R, (y - FLAT.y) * R)); g.closePath(); g.clip();
        g.drawImage(cutPanel(shape, p, sheet, product.adjust, product.look.base), (x0 - FLAT.x) * R, (y0 - FLAT.y) * R, (x1 - x0) * R, (y1 - y0) * R); g.restore();
      }
      pdf.addImage(flat.toDataURL('image/jpeg', .94), 'JPEG', X, Y, W, H, undefined, 'NONE');
    } else { pdf.setFillColor(GREY); for (const p of PANELS) if (/Flap|Gusset|Tab/.test(p.id) || /^(left|right)Slope$/.test(p.id)) { const q = p.pts.map(at); pdf.lines(q.slice(1).map((v, i) => [v[0] - q[i][0], v[1] - q[i][1]]), ...q[0], [1, 1], 'F', true); } }
    stroke(LINE, art ? .12 : .25); for (const { a, b, dash } of keyLines()) { pdf.setLineDashPattern(dash ? [1.2, .9] : [], 0); pdf.line(...at(a), ...at(b)); } pdf.setLineDashPattern([], 0);
    // on the empty keyline the main panels carry their own name inside, the same words as on the 3D beside it
    const INSIDE = { front: 'Front panel', back: 'Back panel', left: 'Left side', right: 'Right side', top: 'Top panel' };
    if (!art) for (const p of PANELS) if (INSIDE[p.id]) { const [x0, y0, x1, y1] = rectOf(p), [cx0, cy0] = at([(x0 + x1) / 2, (y0 + y1) / 2]); text(INSIDE[p.id], cx0, cy0 + 1.4, p.id === 'top' ? 10 : p.id === 'left' || p.id === 'right' ? 9 : 15, { bold: true }); }
    for (const [id, name, side, y, sized] of LABELS) {            // names joined to their panel by a thin line
      if (!art && INSIDE[id]) continue;
      const spot = labelSpot(id, side), edge = at([spot.x, spot.y]), ty = at([0, y])[1], tx = cx + side * (W / 2 + 12), align = side < 0 ? 'right' : 'left';
      stroke(SOFT, .15); pdf.setFillColor(INK); pdf.lines([[tx - side * 6 - edge[0], ty - 1.4 - edge[1]], [side * 4, 0]], ...edge); pdf.setDrawColor('#ffffff'); pdf.circle(...edge, .8, 'FD');
      text(name, tx, ty, art ? 12 : 10, { bold: true, align }); if (sized && k) text(mm(spot.w * k, spot.h * k), tx, ty + 4.6, 9, { align, colour: SOFT });
    }
    if (art) text('Dashed lines mark the panels that fold inside.', 148.5, 182, 9, { colour: SOFT });
  }
}

// a film (pouch): front, bottom and back beside each other, all upright and in the same scale, so nobody has to turn his head
export function filmSides(pdf, text, product, sheet, Y0) {
  const shape = shapeOf(product), L = shape.label, up = L.panels[0][4] === 0, s = up ? 114 / L.h : 84.5 / L.h, W = (up ? L.panels[0][2] : L.h) * s, gap = up ? 40 : (273 - L.panels.length * W) / (L.panels.length - 1), X0 = up ? 148.5 - (L.panels.length * W + (L.panels.length - 1) * gap) / 2 : 12, tall = up ? L.h * s : Math.max(...L.panels.map(q => q[2])) * s;          // up: the sides already stand upright on the keyline
  const film = cutPanel(shape, shape.panels[0], sheet, product.adjust, product.look?.base), k = film.width / L.w, lines = [...shape.guides.map((q, n) => [q.pts, !n]), ...(product.look?.cap ? (shape.holeLines || []).map(q => [q, true]) : [])];
  L.panels.forEach(([name, at, wide, size, lean], i) => {
    const X = X0 + i * (W + gap), H = (up ? L.h : wide) * s, Y = Y0 + (tall - H) / 2, c = up ? canvas(Math.round(wide * k), Math.round(L.h * k)) : canvas(Math.round(L.h * k), Math.round(wide * k)), g = c.getContext('2d'), down = lean > 0;          // down: this side stands on its head on the film
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); const cut = shape.cuts?.[i]; if (cut) { g.beginPath(); for (const [a, b] of cut) g.lineTo((a - at) * k, b * k); g.closePath(); g.clip(); } if (up) g.setTransform(1, 0, 0, 1, -at * k, 0); else if (down) g.setTransform(0, -1, 1, 0, 0, (at + wide) * k); else g.setTransform(0, 1, -1, 0, L.h * k, -at * k); g.drawImage(film, 0, 0);
    pdf.addImage(c.toDataURL('image/jpeg', .94), 'JPEG', X, Y, W, H, undefined, 'NONE'); pdf.setDrawColor(LINE); pdf.setLineWidth(.15); pdf.setLineDashPattern([], 0); if (cut) cut.forEach((a, j) => { const b = cut[(j + 1) % cut.length]; pdf.line(X + (a[0] - at) * s, Y + a[1] * s, X + (b[0] - at) * s, Y + b[1] * s); }); else pdf.rect(X, Y, W, H);
    const spot = ([a, b]) => { const q = Math.min(at + wide, Math.max(at, a)); return down ? [X + b * s, Y + (at + wide - q) * s] : [X + (L.h - b) * s, Y + (q - at) * s]; };
    pdf.setLineDashPattern([1.2, .9], 0);
    for (const [pts, round] of lines) { pdf.setDrawColor(round ? INK : LINE); pdf.setLineWidth(round ? .3 : .12); for (let j = 0; j < pts.length - (round ? 0 : 1); j++) { const a = pts[j], b = pts[(j + 1) % pts.length]; if (Math.max(a[0], b[0]) < at || Math.min(a[0], b[0]) > at + wide) continue; pdf.line(...spot(a), ...spot(b)); } }
    pdf.setLineDashPattern([], 0); text(name.replace(' panel', ''), X + W / 2, Y - 3.6, 14, { bold: true }); text(size, X + W / 2, Y + H + 6, 10, { colour: SOFT });
  });
  text(shape.note || 'Dashed lines: fold, seals and zipper. The oval in the bottom is what you see when the pouch is filled.', 148.5, Y0 + tall + 17, 9.5, { colour: SOFT });
}

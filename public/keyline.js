// VERSION v34l
// keyline.js: the keyline file for Illustrator. Red lines, panel names, no-print areas and the photo are separate named groups.
// Every group here is left out again when the finished design is imported.
import { PANELS, CAP, keyLines, rectOf } from './panels.js';
import { kind } from './kinds.js';
const { CAN_PANELS } = kind('can'), { BOTTLE_PANELS, OUTLINE } = kind('bottle'), { BOOK_PANELS } = kind('book'), PAILS = { drum: kind('drum'), bucket: kind('bucket') }, { boothPanels } = kind('booth');
import { marksOf, wordsFor } from './marks.js';
import { shapeOf } from './shapes.js';

const esc = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);
const RED = '#e9272a', INK = '#1d2320', SOFT = '#6b746f';
const NAMES = {                                                    // panel: name, upside down on the flat sheet?
  front: ['Front panel'], frontSlope: ['Front upper panel'], top: ['Top panel'], back: ['Back panel', 1], backSlope: ['Back upper panel', 1], left: ['Left side panel'], right: ['Right side panel'],
};

export function keylineSvg(product, photo, facts) {
  const { DRUM_PANELS, DRUM_KEY } = PAILS[product.shape] || {}, drum = !!DRUM_KEY, flat = product.shape === 'booth' && boothPanels(product.booth), page = flat ? { w: (Math.max(...flat.map(q => q[2] + q[4])) + 6) * 72, h: (Math.max(...flat.map(q => q[3] + q[5])) + 6) * 72 } : shapeOf(product).page, bottle = product.shape === 'bottle', can = product.shape === 'can' || bottle, u = bottle ? .6 : can || product.shape === 'book' ? 1 : drum ? 1.7 : 5;   // u: text and line size for this artboard
  const text = (t, x, y, size, { bold, colour = INK, turn, anchor = 'middle' } = {}) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-family="Arial, Helvetica, sans-serif" font-size="${(size * u).toFixed(1)}"${bold ? ' font-weight="700"' : ''} fill="${colour}" text-anchor="${anchor}"${turn ? ` transform="rotate(180 ${x.toFixed(1)} ${y.toFixed(1)})"` : ''}>${esc(t)}</text>`;
  const names = [], areas = [], lines = []; let logo = '';

  if (product.shape === 'booth') {
    for (const [, name, x, y, w, h] of flat) {
      const X = 216 + x * 72, Y = 216 + y * 72, mid = X + w * 36, at = Y + h * 36; lines.push(`<rect x="${X}" y="${Y}" width="${w * 72}" height="${h * 72}"/>`);
      names.push(text(name, mid, at, 24, { bold: true }), text(`${w} × ${h} in`, mid, at + 130, 15, { colour: SOFT }));
    }
  } else if (product.shape === 'book') {
    for (const [name, s, w, size] of BOOK_PANELS) { const x = s * 72 / 25.4, W = w * 72 / 25.4; lines.push(`<rect x="${x.toFixed(2)}" y="0" width="${W.toFixed(2)}" height="${page.h}"/>`); names.push(text(name, x + W / 2, page.h / 2, 22, { bold: true }), text(size, x + W / 2, page.h / 2 + 22, 13, { colour: SOFT })); }
  } else if (drum) {
    const { x, y, w, h, ring, mid, earY, earR } = DRUM_KEY, box = (o, more = '') => `<rect x="${(x - o).toFixed(2)}" y="${(y - o).toFixed(2)}" width="${(w + 2 * o).toFixed(2)}" height="${(h + 2 * o).toFixed(2)}"${more}/>`, dash = ' stroke-dasharray="8 6"';
    lines.push(...DRUM_KEY.trim.map(q => `<line x1="${x}" y1="${q}" x2="${x + w}" y2="${q}" stroke-dasharray="2 6"/>`), box(8.5), box(0, ' stroke-width="2.5"'), box(-8.5, dash), ...ring.map(r => `<line x1="${x}" y1="${r}" x2="${x + w}" y2="${r}"${dash}/>`), ...mid.map(m => `<line x1="${m}" y1="${y - 46}" x2="${m}" y2="${y + h + 46}"${dash}/>`)); const mm = 72 / 25.4, X = v => (x + v * mm).toFixed(2), Y = v => (y + v * mm).toFixed(2), marks = marksOf(product), grey = 'fill="#dfe3e0"';
    areas.push(`<rect x="${x}" y="${ring[0]}" width="${w}" height="${(ring[1] - ring[0]).toFixed(2)}" ${grey}/>`, text('Bump · no text or logo', x + w * .25, (ring[0] + ring[1]) / 2 + 5, 8.5, { colour: SOFT }), text('Bump · no text or logo', x + w * .75, (ring[0] + ring[1]) / 2 + 5, 8.5, { colour: SOFT }));
    const r = earR, at = [`M${x} ${earY - r}A${r} ${r} 0 0 1 ${x} ${earY + r}Z`, `M${x + w / 2} ${earY - r}A${r} ${r} 0 0 1 ${x + w / 2} ${earY + r}A${r} ${r} 0 0 1 ${x + w / 2} ${earY - r}Z`, `M${x + w} ${earY - r}A${r} ${r} 0 0 0 ${x + w} ${earY + r}Z`]; for (const d of at) { areas.push(`<path d="${d}" ${grey}/>`); lines.push(`<path d="${d}"/>`); } areas.push(text('Handle', x + w / 2, earY + 5, 9, { colour: SOFT }));
    for (const b of marks.boxes) { const size = `x="${X(b.x)}" y="${Y(b.y)}" width="${(b.w * mm).toFixed(2)}" height="${(b.h * mm).toFixed(2)}"`, cx = +X(b.x + b.w / 2), cy = +Y(b.y + b.h / 2); areas.push(`<rect ${size} ${grey}/>`, ...wordsFor(b).map((t, i) => text(t, cx, cy - 14 + i * 26, i ? 11 : 13, { bold: !i, colour: i ? SOFT : INK }))); lines.push(`<rect ${size}/>`); }
    if (marks.logo) { const L = marks.logo, s = L.w * mm / L.box[2]; logo = `<g id="Logo_guide" transform="translate(${X(L.x)} ${Y(L.y)}) scale(${s.toFixed(5)}) translate(${-L.box[0]} ${-L.box[1]})" fill="#ffffff" stroke="${SOFT}" stroke-width="4.5" stroke-linejoin="round">${L.paths.map(d => `<path d="${d}"/>`).join('')}</g>\n`; }
    names.push(text('Your design: 913.957 × 267.544 mm. ' + (product.shape === 'bucket' ? 'Add 3 mm on every side' : 'Above and below only background'), x + w / 2, DRUM_KEY.trim[0] - 12, 11, { colour: SOFT }));
    for (const [name, s, W, size] of DRUM_PANELS) { const m = x + (s + W / 2) * 72 / 25.4; names.push(text(name, m, y + h * .088 - 4, 24, { bold: true }), text(size, m, y + h * .088 + 32, 14, { colour: SOFT })); }
  } else if (bottle) {
    const X = 67.1, Y = 47.56, mm = 72 / 25.4, at = (s, y) => `${(X + s * mm).toFixed(2)} ${(Y + y * mm).toFixed(2)}`, H = 368.5;
    const right = OUTLINE.map(([y, h]) => at(125.7 + h, y)), left = OUTLINE.map(([y, h]) => at(125.3 - h, y)).reverse();
    lines.push(`<path d="M${[...right, ...left].join('L')}Z"/>`);
    for (const s of [103, 148]) lines.push(`<line x1="${X + s * mm}" y1="${Y}" x2="${X + s * mm}" y2="${Y + H}" stroke-dasharray="4 3"/>`);
    for (const [name, s, w] of BOTTLE_PANELS) { const mid = X + (s + w / 2) * mm; names.push(...(w < 60 ? [text(name.replace(' panel', ''), mid, Y + H / 2 - 8, 18, { bold: true }), text('panel', mid, Y + H / 2 + 1, 18, { bold: true })] : [text(name, mid, Y + H / 2, 22, { bold: true })]), text(`${w} × 130 mm`, mid, Y + H / 2 + 15, 15, { colour: SOFT })); }
    const bx = X + 107.2 * mm, by = Y + 106.5 * mm, bw = 36.8 * mm, bh = 18.8 * mm;
    areas.push(`<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="5" fill="#dfe3e0"/>`, text('Price and batch printed here', bx + bw / 2, by + bh / 2, 11.5, { colour: SOFT }), text('keep empty', bx + bw / 2, by + bh / 2 + 10, 11.5, { colour: SOFT }));
  } else if (can) {
    const X = 170.72, Y = 127.12, H = 708.66, mm = 72 / 25.4;
    for (const [name, at, w] of CAN_PANELS) {
      const x = X + at * mm, W = w * mm, mid = x + W / 2;
      lines.push(`<rect x="${x.toFixed(2)}" y="${Y}" width="${W.toFixed(2)}" height="${H}"/>`);
      names.push(text(name, mid, Y + H / 2, 22, { bold: true }), text(`${w} × 250 mm`, mid, Y + H / 2 + 24, 14, { colour: SOFT }));
    }
  } else {
    const real = shapeOf(product).size(product.width, product), k = real ? real.w / 2080 : 0;
    for (const p of PANELS) {
      const [x0, y0, x1, y1] = rectOf(p); let y = (y0 + y1) / 2; const x = (x0 + x1) / 2, n = NAMES[p.id];
      if (n) {
        if (p.id === 'frontSlope') y += 270;                       // below the cap
        names.push(text(n[0], x, y, /top|left|right/.test(p.id) ? 19 : 24, { bold: true, turn: n[1] }));
        const small = [k && `${Math.round((x1 - x0) * k)} × ${Math.round((y1 - y0) * k)} mm`, n[1] && 'place the design upside down here'].filter(Boolean).join(' · ');
        if (small) names.push(text(small, x, y + (n[1] ? -28 : 28) * u, 13, { colour: SOFT, turn: n[1] }));
      } else {
        areas.push(`<polygon points="${p.pts.map(q => q.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="#dfe3e0"/>`);
        if (/Flap/.test(p.id)) areas.push(text(/^(left|right)/.test(p.id) ? 'No print' : 'Folds inside · no print', x, y, 15, { colour: SOFT }));
      }
      if (/Slope$/.test(p.id) && !n) areas.push(text('Folds inside', x, y, 13, { colour: SOFT }), text('no print', x, y + 16 * u, 13, { colour: SOFT }));
    }
    for (const { a, b, dash } of keyLines()) lines.push(`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"${dash ? ' stroke-dasharray="24 18"' : ''}/>`);
    lines.push(`<circle cx="${CAP.x}" cy="${CAP.y}" r="${CAP.r}" stroke-dasharray="24 18"/>`); names.push(text('Cap', CAP.x, CAP.y + 6 * u, 15, { colour: SOFT }));
  }

  // top right: small photo with the product's name
  const booth = product.shape === 'booth', size = bottle ? 40 : can ? 106 : drum ? 150 : booth ? 560 : 1450, px = page.w - size - (bottle ? 6 : can ? 24 : drum ? 150 : booth ? 330 : 190), py = bottle ? 3 : can ? 10 : product.shape === 'bucket' ? 626 : drum ? 912 : booth ? 60 : 190, info = [];
  if (product.shape !== 'book') info.push(`<image x="${px}" y="${py}" width="${size}" height="${size}" xlink:href="${photo}"/>`);
  const tx = can ? px - (bottle ? 8 : 14) : drum ? px - 20 : px + size / 2, ty = bottle ? 15 : drum ? py + 60 : can ? py + 30 : booth ? py + size + 95 : py + size + 34 * u, anchor = can || drum ? 'end' : 'middle', step = bottle ? 10 : can ? 20 : 26 * u;
  if (product.shape !== 'book') info.push(text(product.name, tx, ty, can ? 20 : booth ? 17 : 24, { bold: true, anchor }), ...(bottle ? [facts.filter(Boolean).join('  ·  ')] : facts.filter(Boolean)).map((f, i) => text(f, tx, ty + step * (i + 1), 13, { colour: SOFT, anchor })));

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${page.w} ${page.h}" width="${page.w}pt" height="${page.h}pt">
<title>${esc(product.name)} keyline</title>
<g id="Photo">${info.join('')}</g>
<g id="No_print_area">${areas.length ? areas.join('') : ''}</g>
${logo}<g id="Names">${names.join('')}</g>
<g id="Keyline" fill="none" stroke="${RED}" stroke-width="${bottle ? .7 : can || drum || product.shape === 'book' ? 1 : 4}">${lines.join('')}</g>
</svg>`.replace('<g id="No_print_area"></g>\n', '');
}

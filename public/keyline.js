// VERSION v33
// keyline.js: the keyline file for Illustrator. Red lines, panel names, no-print areas and the photo are separate named groups.
// Every group here is left out again when the finished design is imported.
import { PANELS, CAP, keyLines, rectOf } from './panels.js';
import { CAN_PANELS } from './can.js';
import { BOTTLE_PANELS, OUTLINE } from './bottle.js';
import { BOOK_PANELS } from './book.js';
import { boothPanels } from './booth.js';
import { shapeOf } from './shapes.js';

const esc = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);
const RED = '#e9272a', INK = '#1d2320', SOFT = '#6b746f';
const NAMES = {                                                    // panel: name, upside down on the flat sheet?
  front: ['Front panel'], frontSlope: ['Front upper panel'], top: ['Top panel'], back: ['Back panel', 1], backSlope: ['Back upper panel', 1], left: ['Left side panel'], right: ['Right side panel'],
};

export function keylineSvg(product, photo, facts) {
  const flat = product.shape === 'booth' && boothPanels(product.booth), page = flat ? { w: (Math.max(...flat.map(q => q[2] + q[4])) + 6) * 72, h: (Math.max(...flat.map(q => q[3] + q[5])) + 6) * 72 } : shapeOf(product).page, bottle = product.shape === 'bottle', can = product.shape === 'can' || bottle, u = bottle ? .6 : can || product.shape === 'book' ? 1 : 5;   // u: text and line size for this artboard
  const text = (t, x, y, size, { bold, colour = INK, turn, anchor = 'middle' } = {}) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-family="Arial, Helvetica, sans-serif" font-size="${(size * u).toFixed(1)}"${bold ? ' font-weight="700"' : ''} fill="${colour}" text-anchor="${anchor}"${turn ? ` transform="rotate(180 ${x.toFixed(1)} ${y.toFixed(1)})"` : ''}>${esc(t)}</text>`;
  const names = [], areas = [], lines = [];

  if (product.shape === 'booth') {
    for (const [, name, x, y, w, h] of flat) {
      const X = 216 + x * 72, Y = 216 + y * 72, mid = X + w * 36, at = Y + h * 36; lines.push(`<rect x="${X}" y="${Y}" width="${w * 72}" height="${h * 72}"/>`);
      names.push(text(name, mid, at, 24, { bold: true }), text(`${w} × ${h} in`, mid, at + 130, 15, { colour: SOFT }));
    }
  } else if (product.shape === 'book') {
    for (const [name, s, w, size] of BOOK_PANELS) { const x = s * 72 / 25.4, W = w * 72 / 25.4; lines.push(`<rect x="${x.toFixed(2)}" y="0" width="${W.toFixed(2)}" height="${page.h}"/>`); names.push(text(name, x + W / 2, page.h / 2, 22, { bold: true }), text(size, x + W / 2, page.h / 2 + 22, 13, { colour: SOFT })); }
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
  const booth = product.shape === 'booth', size = bottle ? 40 : can ? 106 : booth ? 560 : 1450, px = page.w - size - (bottle ? 6 : can ? 24 : booth ? 330 : 190), py = bottle ? 3 : can ? 10 : booth ? 60 : 190, info = [];
  if (product.shape !== 'book') info.push(`<image x="${px}" y="${py}" width="${size}" height="${size}" xlink:href="${photo}"/>`);
  const tx = can ? px - (bottle ? 8 : 14) : px + size / 2, ty = bottle ? 15 : can ? py + 30 : booth ? py + size + 95 : py + size + 34 * u, anchor = can ? 'end' : 'middle', step = bottle ? 10 : can ? 20 : 26 * u;
  if (product.shape !== 'book') info.push(text(product.name, tx, ty, can ? 20 : booth ? 17 : 24, { bold: true, anchor }), ...(bottle ? [facts.filter(Boolean).join('  ·  ')] : facts.filter(Boolean)).map((f, i) => text(f, tx, ty + step * (i + 1), 13, { colour: SOFT, anchor })));

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${page.w} ${page.h}" width="${page.w}pt" height="${page.h}pt">
<title>${esc(product.name)} keyline</title>
<g id="Photo">${info.join('')}</g>
<g id="No_print_area">${areas.length ? areas.join('') : ''}</g>
<g id="Names">${names.join('')}</g>
<g id="Keyline" fill="none" stroke="${RED}" stroke-width="${bottle ? .7 : can || product.shape === 'book' ? 1 : 4}">${lines.join('')}</g>
</svg>`.replace('<g id="No_print_area"></g>\n', '');
}

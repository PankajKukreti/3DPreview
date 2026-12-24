// backgrounds.js: colour, gradient, ready images, own image or nothing, painted the same on screen and in downloads.
const shade = (x, w, h, a, b, dir = [0, 0, 0, 1]) => { const g = x.createLinearGradient(dir[0] * w, dir[1] * h, dir[2] * w, dir[3] * h); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, w, h); };

// line = where the wall meets the floor, from 0 (top) to 1 (bottom). It moves with the view.
export const READY = [
  { id: 'wall', name: 'Studio wall', paint(x, w, h, line = .6) {
    const y = h * Math.max(-.6, Math.min(1.6, line)), soft = h * .09;
    const wall = x.createLinearGradient(0, y - h, 0, y); wall.addColorStop(0, '#d3d1cb'); wall.addColorStop(1, '#e7e5e0'); x.fillStyle = wall; x.fillRect(0, 0, w, h);
    if (y < h) { const f = x.createLinearGradient(0, y, 0, y + h * .8); f.addColorStop(0, '#cfccc5'); f.addColorStop(1, '#e6e3dd'); x.fillStyle = f; x.fillRect(0, Math.max(0, y), w, h - Math.max(0, y)); }
    const g = x.createLinearGradient(0, y - soft, 0, y + soft); g.addColorStop(0, '#e7e5e000'); g.addColorStop(.5, '#dbd8d2'); g.addColorStop(1, '#cfccc500'); x.fillStyle = g; x.fillRect(0, y - soft, w, soft * 2);
  } },
  { id: 'window', name: 'Window light', paint(x, w, h) {
    shade(x, w, h, '#d8cbb8', '#c3b39c', [0, 0, 1, 1]);
    const s = Math.max(w, h); x.save(); x.filter = `blur(${s * .009}px)`; x.fillStyle = '#fff3dcb0'; x.transform(1, .16, -.42, 1, w * .5, h * .02);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) x.fillRect((i * .23 - .1) * s, j * .2 * s, .2 * s, .175 * s);
    x.restore();
  } },
  { id: 'leaves', name: 'Leaf shadow', paint(x, w, h) {
    shade(x, w, h, '#dfe5d8', '#c6d0bb', [0, 0, 1, 1]);
    const s = Math.max(w, h); x.save(); x.filter = `blur(${s * .006}px)`; x.fillStyle = '#5d705338';
    for (const [px, py, turn, size] of [[0, .02, .55, 1], [.05, .5, -.1, .8], [1, .04, 2.5, .95], [.98, .62, 3.3, .8]]) {
      x.save(); x.translate(px * w, py * h); x.rotate(turn); x.scale(size * s, size * s);
      x.beginPath(); x.moveTo(0, -.004); x.quadraticCurveTo(.25, .03, .5, .1); x.quadraticCurveTo(.25, .036, 0, .004); x.fill();
      for (let i = 1; i < 15; i++) for (const d of [-1, 1]) { const t = i / 15, l = .19 * Math.sin(Math.PI * (.2 + t * .75)) + .02; x.save(); x.translate(t * .5, t * t * .1); x.rotate(d * (1 - t * .5) + t * .35); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * .45, -.016, l, 0); x.quadraticCurveTo(l * .45, .016, 0, 0); x.fill(); x.restore(); }
      x.restore();
    }
    x.restore();
  } },
];
export const kindOf = bg => bg.none ? 'none' : bg.gradient ? 'gradient' : bg.ready || bg.asset ? 'image' : 'colour';

export const GRADIENTS = [['down', 'Top to bottom'], ['diagonal', 'Diagonal'], ['circle', 'Circle']];
export const styleOf = bg => bg.style || (Math.abs((bg.angle ?? 180) - 180) < 23 ? 'down' : 'diagonal');   // older designs saved an angle

export const placeOf = bg => bg.at?.length === bg.gradient.length ? bg.at : bg.gradient.map((_, i) => i / (bg.gradient.length - 1));   // where each colour sits, 0 to 1

// bg is { colour } or { gradient: [..], style } or { ready: id } or { asset: id } or { none: true }
export function paintBackground(x, w, h, bg, image, line) {
  x.clearRect(0, 0, w, h);
  if (bg.none) return;
  if (bg.gradient) {
    const style = styleOf(bg), stops = g => { bg.gradient.forEach((c, i) => g.addColorStop(placeOf(bg)[i], c)); x.fillStyle = g; x.fillRect(0, 0, w, h); };
    if (style === 'circle') return stops(x.createRadialGradient(w / 2, h * .48, 0, w / 2, h * .48, Math.hypot(w, h) * .52));
    const a = (bg.turn ?? (style === 'down' ? 180 : 135)) * Math.PI / 180, l = (Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a))) / 2, dx = Math.sin(a) * l, dy = -Math.cos(a) * l;
    return stops(x.createLinearGradient(w / 2 - dx, h / 2 - dy, w / 2 + dx, h / 2 + dy));
  }
  const ready = bg.ready && READY.find(r => r.id === bg.ready);
  if (ready) return ready.paint(x, w, h, line);
  if (bg.asset && image) {
    const s = Math.max(w / image.width, h / image.height), iw = image.width * s, ih = image.height * s;
    x.imageSmoothingQuality = 'high'; return x.drawImage(image, (w - iw) / 2, (h - ih) / 2, iw, ih);
  }
  x.fillStyle = bg.colour || '#dcdddb'; x.fillRect(0, 0, w, h);
}

// up to three gradients made from the strongest colours of a design
export function designGradients(sheet) {
  const c = document.createElement('canvas'); c.width = 96; c.height = 168; const x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = '#fff'; x.fillRect(0, 0, 96, 168); x.drawImage(sheet, 0, 0, 96, 168);
  const d = x.getImageData(0, 0, 96, 168).data, bins = new Map();
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2], hi = Math.max(r, g, b), lo = Math.min(r, g, b); if (hi - lo < 28 || hi < 45) continue;
    const k = (r >> 5) * 64 + (g >> 5) * 8 + (b >> 5), o = bins.get(k) || { n: 0, r: 0, g: 0, b: 0 }, w = (hi - lo) / 255; o.n += w; o.r += r * w; o.g += g * w; o.b += b * w; bins.set(k, o);
  }
  const all = [...bins.values()].map(o => ({ n: o.n, c: [o.r / o.n, o.g / o.n, o.b / o.n] })).sort((a, b) => b.n - a.n), pick = [];
  for (const o of all) if (o.n > all[0].n * .02 && pick.every(p => Math.hypot(...p.map((v, i) => v - o.c[i])) > 85)) { pick.push(o.c); if (pick.length === 4) break; }
  if (!pick.length) return [];
  const light = c => c[0] * .3 + c[1] * .59 + c[2] * .11, code = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''), mixed = (c, to, k) => c.map(v => v + (to - v) * k);
  const main = pick[0], sorted = c => [...c].sort((a, b) => light(b) - light(a)).map(code), out = [sorted(pick.length > 1 ? pick.slice(0, 2) : [mixed(main, 255, .6), main])];
  out.push([mixed(main, 255, .82), mixed(main, 255, .35)].map(code)); out.push(pick.length > 2 ? sorted(pick.slice(1, 4)) : [main, mixed(main, 0, .55)].map(code)); out.main = code(main); return out;
}

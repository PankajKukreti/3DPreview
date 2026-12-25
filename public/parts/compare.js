// VERSION v32c
// compare.js: the product beside something everybody knows, both at their true size. A hand for small packs, a person for big ones.
import { PERSON_HALF } from '../booth.js';
import { fullName } from '../sides.js';
const HAND = 190, PERSON = 1700, LINE = 'fill="#f6f7f6" stroke="#4a544e" stroke-width="2" vector-effect="non-scaling-stroke"';                     // millimetres
// both stand on the ground line at 0 and go up. 1 unit = 1 mm
const hand = () => `<path transform="translate(0 -190)" ${LINE} stroke-linejoin="round" d="M29 190C29 176 22 164 19 148C16 131 13 117 11 104L1 61C-1 48 11 45 14 57L25 98C26 103 30 103 30 98L25 22C24 9 39 8 41 20L48 90C49 95 53 95 53 90L52 9C52 -3 68 -3 68 9L70 90C70 95 74 95 75 90L83 26C85 14 99 15 98 28L94 90C93 105 95 118 98 127C100 132 104 130 107 126C114 116 122 110 134 103C146 96 155 106 147 113C137 123 131 136 122 148C111 162 94 172 92 190Z"/>`;
const person = () => { const h = PERSON_HALF, all = [...h, ...[...h].reverse().map(([x, y]) => [-x, y])]; let d = `M${all[0]}`; all.forEach((_, i) => { const a = all[(i + 1) % all.length], b = all[(i + 2) % all.length]; d += `Q${a} ${(a[0] + b[0]) / 2},${(a[1] + b[1]) / 2}`; }); return `<g transform="translate(320 -1700) scale(10)"><path d="${d}Z" ${LINE}/><ellipse cy="11.6" rx="8.4" ry="11.6" ${LINE}/></g>`; };

// only the product itself, with nothing empty round it
export function trim(img) {
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = Math.min(1, 1400 / w), c = Object.assign(document.createElement('canvas'), { width: Math.round(w * k), height: Math.round(h * k) }), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, c.width, c.height);
  const d = g.getImageData(0, 0, c.width, c.height).data; let a = c.width, b = 0, t = c.height, e = 0; for (let i = 3, n = 0; i < d.length; i += 4, n++) if (d[i] > 190) { const x = n % c.width, y = (n / c.width) | 0; if (x < a) a = x; if (x > b) b = x; if (y < t) t = y; if (y > e) e = y; }
  if (b <= a || e <= t) return null; const o = Object.assign(document.createElement('canvas'), { width: b - a + 1, height: e - t + 1 }); o.getContext('2d').drawImage(c, -a, -t); return o;
}

// on = { product(), size() in words, front() the picture from the front, person() true when a person is already in that picture, say(text) }
export function makeCompare($, on) {
  let shown = null, turn = 0; const box = $('compare'); box.onclick = () => { if (!on.phone?.()) close(); }; box.title = 'Click to go back to 3D view';
  const sizeOf = () => { const t = on.size() || '', n = (t.match(/[\d.]+/g) || []).map(Number), inch = /in$/.test(t), k = inch ? 25.4 : 1; return n.length === 3 && { w: n[0] * k, h: n[2] * k, say: inch ? `${n[2]} in, ${Math.round(n[2] * 2.54)} cm` : `${n[2]} mm`, inch }; };
  function draw(W = box.clientWidth, H = box.clientHeight) {
    if (!shown) return; const { pic, src, z, name, alone } = shown, big = z.h > 600, other = big ? { w: 640, h: PERSON, say: '170 cm', name: 'Person', art: person() } : { w: 150, h: HAND, say: '190 mm', name: 'Adult hand', art: hand() };
    if (alone) { const k = Math.min((W - 40) / pic.width, (H - 150) / pic.height); box.querySelector('svg').outerHTML = `<svg width="${W}" height="${H}"><image href="${src}" x="${(W - pic.width * k) / 2}" y="${(H - pic.height * k) / 2}" width="${pic.width * k}" height="${pic.height * k}"/></svg>`; return; }
    const mm = z.inch ? z.h / pic.height : z.w / pic.width, pw = pic.width * mm, ph = pic.height * mm, side = W < 600 ? 84 : 110, gap = W < 600 ? 20 : 90, air = W < 600 ? 74 : 190, foot = W < 600 ? 54 : 90, s = Math.min((H - air) / Math.max(ph, other.h), (W - side * 2 - gap) / (pw + other.w)), low = H - foot - Math.max(0, (H - air - Math.max(ph, other.h) * s) / 2), x = (W - (pw + other.w) * s - gap) / 2, x2 = x + pw * s + gap;
    const line = (at, h, text, right) => { const y = low - h * s, d = right ? 1 : -1; return `<path d="M${at - 6} ${y}H${at + 6}M${at - 6} ${low}H${at + 6}M${at} ${y}V${low}" stroke="currentColor" stroke-opacity=".75" stroke-width="1.5"/>${text.split(', ').map((t, i, all) => `<text x="${at + d * 10}" y="${(y + low) / 2 + 5 + (i - (all.length - 1) / 2) * 20}" text-anchor="${right ? 'start' : 'end'}">${t}</text>`).join('')}`; };
    const lines = name.split(' ').reduce((L, w) => { const last = L[L.length - 1]; W < 600 && last && (last + ' ' + w).length > 14 ? L.push(w) : L[Math.max(0, L.length - 1)] = [last, w].filter(Boolean).join(' '); return L; }, []);          // a long name takes two lines on a phone
    const safe = t => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
    box.querySelector('svg').outerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${safe(name)} beside ${other.name.toLowerCase()}" font-family="system-ui,'Segoe UI',sans-serif" font-size="${W < 600 ? 13 : 15}" fill="currentColor"><path d="M${Math.max(12, x - side)} ${low}H${Math.min(W - 12, x2 + other.w * s + side)}" stroke="currentColor" stroke-opacity=".35" stroke-width="1.5"/><image href="${src}" x="${x}" y="${low - ph * s}" width="${pw * s}" height="${ph * s}"/><g transform="translate(${x2} ${low}) scale(${s})">${other.art}</g>${line(x - 16, z.h, z.say)}${line(x2 + other.w * s + 16, other.h, other.say, true)}<g font-weight="600" text-anchor="middle">${lines.map((l, i) => `<text x="${x + pw * s / 2}" y="${low + 30 + i * 19}">${safe(l)}</text>`).join('')}<text x="${x2 + other.w * s / 2}" y="${low + 30}">${other.name}</text></g></svg>`;
  }
  async function open() {
    const z = sizeOf(), mine = ++turn; if (!z || shown) return; 
    try { const pic = trim(await on.front()); if (mine !== turn || !pic) return; shown = { pic, src: pic.toDataURL('image/png'), z, name: fullName(on.product()), alone: on.person?.() }; draw(); box.classList.add('on'); box.inert = false; on.opened?.(); } catch (e) { console.warn(e); on.say('Please try again in a moment.'); }
  }
  const make = async () => { const z = sizeOf(), pic = z && trim(await on.front()); if (!pic) return false; shown = { pic, src: pic.toDataURL('image/png'), z, name: fullName(on.product()), alone: on.person?.() }; return true; };
  // on a phone it is one of the pictures: drawn quietly, always there
  async function fresh() { const mine = ++turn; try { if (!await make() || mine !== turn) return false; draw(); box.classList.add('on'); box.inert = false; return true; } catch (e) { console.warn(e); return false; } }
  // for the download: always the same large picture, whatever is open
  async function file(dark) { const was = shown, size = [1100, 1100], colour = box.style.color; if (!shown && !await make()) return null; draw(...size); box.style.color = dark ? '#fff' : '#1d2320'; const c = await picture(); box.style.color = colour; shown = was; if (was) draw(); return c; }
  function close(quiet) { turn++; if (!shown) return; shown = null; if (quiet !== true) on.closed?.(); box.classList.remove('on'); box.inert = true; }
  addEventListener('resize', () => draw()); addEventListener('keydown', e => { if (e.key === 'Escape' && shown) { e.stopPropagation(); close(); } }, true);
  // the comparison as a picture, twice as sharp as on the screen, still without a background
  async function picture() {
    const s = box.querySelector('svg').cloneNode(true), w = +s.getAttribute('width'), h = +s.getAttribute('height'), k = Math.max(1, 2400 / w); s.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.setAttribute('width', w * k); s.setAttribute('height', h * k); s.style.color = getComputedStyle(box).color;
    const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(s)); await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: Math.round(w * k), height: Math.round(h * k) }); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c;
  }
  return { open, fresh, file, close, picture, on: () => !!shown };
}

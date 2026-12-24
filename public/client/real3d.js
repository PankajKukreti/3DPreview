// real3d.js: the second 3D, for the client page, for checking a new design, and for making the client's pictures.
// The main tool keeps its own 3D, so nothing you do there is disturbed. One user at a time.
export function canShow() {
  try { const c = document.createElement('canvas'), g = c.getContext('webgl2', { failIfMajorPerformanceCaveat: true }); if (!g) return false; const ok = g.getParameter(g.MAX_TEXTURE_SIZE) >= 4096; g.getExtension('WEBGL_lose_context')?.loseContext(); return ok; } catch { return false; }
}
const LOOK = { background: { colour: '#e6e6e6' }, pose: 'closed', fold: 100, opens: false }, wait = ms => new Promise(r => setTimeout(r, ms));
let viewer = null, SHAPES = null, cutPanel = null, nameParts = null, ask = {};
const park = Object.assign(document.createElement('div'), { style: 'position:fixed;left:-900px;top:0;width:600px;height:600px;overflow:hidden;visibility:hidden;pointer-events:none' }), box = Object.assign(document.createElement('div'), { style: 'position:absolute;inset:0' }); park.append(box);
export function show(home, on = {}) { ask = on; home.append(box); }
export function hide() { ask = {}; if (!park.isConnected) document.body.append(park); park.append(box); }
export async function start() {
  if (viewer) return viewer; if (!box.isConnected) hide();
  const [v, s, a] = await Promise.all([import('../viewer.js'), import('../shapes.js'), import('../artwork.js')]); SHAPES = s.SHAPES; cutPanel = a.cutPanel; nameParts = a.nameParts;
  return viewer ??= v.createViewer(box, { look: LOOK, maxTexture: 4096, onLost: () => { viewer = null; box.replaceChildren(); ask.onLost?.(); }, onDrag: () => ask.onMove?.(), client: true });
}
export async function put(p) {                                     // one shape, one keyline: only the picture changes
  await start(); const own = SHAPES[p.shape || 'box'], art = await p.sheet(); if (!art) return false;
  const wide = art.naturalWidth || art.width, shape = { ...own, scale: wide / own.area.w }; viewer.setShape(p.shape || 'box', p.booth);
  for (const q of shape.panels) { await viewer.setArt(q.id, cutPanel(shape, q, art, p.adjust, p.look.base)); await wait(0); }
  nameParts(viewer, p.shape || 'box', shape, p); const px = Math.min(p.px || 1e9, wide); viewer.setWidth(p.width || 0); viewer.setDetail(shape.units ? px / (.04 * (2 * (p.booth?.d || 15) + (p.booth?.w || 32))) : shape.label ? px * 100 / shape.label.w : px / shape.area.w * 1000);
  viewer.restore({ ...p.look, ...LOOK }, null, null); await Promise.race([new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), wait(200)]); return true;
}
// taking turns: whoever is using this 3D finishes first
let turn = Promise.resolve();
export function use(job) { const mine = turn.then(job); turn = mine.catch(() => { }); return mine; }

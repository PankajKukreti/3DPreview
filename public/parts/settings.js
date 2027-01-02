// VERSION v36
// settings.js: More settings on Edit. Product, light and shadow, picture and PDF. Backup is in studio.js.
import { wrap, nameParts } from '../artwork.js';
import { sizeText } from '../downloads.js';
import { shapeOf } from '../shapes.js';
import { folderOf } from '../products.js';
import { lightDial } from '../studiolight.js';
import { SHADOWS } from '../shadow.js';
import { MATERIALS } from '../materials.js';
import { kind } from '../kinds.js';
const BOOTH_SIZE = kind('booth').BOOTH;
const $ = id => document.getElementById(id), copy = o => structuredClone(o);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const press = (box, on) => { for (const b of $(box).querySelectorAll('button')) b.setAttribute('aria-pressed', b === on); };

// on = what the tool lends: now(), viewer(), sheet(), busy(), products(), change, changed, run, show, say, crash, sideImages, remember, maker, effects, CLEAN, fillTry, press3d, setPose, fillPose, lit
export function startSettings(on) {
  const { change, changed, run, show, say, crash, sideImages, remember, maker, effects, CLEAN, fillTry } = on;
const number = (id, job, picture = true, name) => { $(id).onchange = e => { const i = e.target, lo = i.min === '' ? -5000 : +i.min, hi = i.max === '' ? 5000 : +i.max; if (i.value === '' || !isFinite(+i.value)) return fill(); i.value = Math.min(hi, Math.max(lo, +i.value)); if (job) change(() => job(+i.value), picture, name); }; };
for (const id of ['light', 'shadow']) number(id, n => { on.now().look[id] = n; on.viewer().setLook({ [id]: n }); }, true, id === 'light' ? 'Light changed' : 'Shadow changed');
$('capColour').oninput = e => change(() => { on.now().look.capColour = e.target.value; on.now().look.capOwn = true; on.viewer().setLook({ capColour: e.target.value }); }, true, 'Cap colour changed');
$('base').oninput = e => { change(() => { on.now().look.base = e.target.value; on.viewer().setLook({ base: e.target.value }); }, true, 'Base colour changed'); clearTimeout(number.t); number.t = setTimeout(() => wrap(on.viewer(), on.shape(), on.sheet(), on.now().adjust, on.now().look.base), 250); };
for (const k of ['w', 'd', 'h', 'c']) $('booth_' + k).onchange = e => {     // the booth's real size
  const s = { ...BOOTH_SIZE, ...on.now().booth }, v = Math.round(+e.target.value * 10) / 10; if (!v || on.busy()) return fill(); s[k] = Math.min(+e.target.max, Math.max(+e.target.min, v)); if (k === 'w') s.hw = Math.max(10, s.w - 2); s.h = Math.max(s.h, s.c + s.hh + 8);
  run('Changing the size…', async () => { change(() => { on.now().booth = s; }, true, 'Size changed'); await show(); });
};
$('person').onchange = e => change(() => { on.now().look.person = e.target.checked; on.viewer().setLook({ person: e.target.checked }); on.viewer().centre(); }, false, e.target.checked ? 'Person shown' : 'Person hidden');
$('board').onchange = e => change(() => { on.now().look.board = e.target.value; on.viewer().setLook({ board: e.target.value }); }, true, 'Board changed');
$('cap').onchange = e => change(() => { on.now().look.cap = e.target.checked; on.viewer().setLook({ cap: e.target.checked }); }, true, e.target.checked ? 'Cap shown' : 'Cap hidden');
$('opens').onchange = e => { change(() => { on.now().look.opens = e.target.checked; }, false, ''); if (!on.now().look.opens && on.now().look.pose === 'open') on.setPose('closed'); on.fillPose(); };
number('fold', n => { on.now().look.pose = n === 100 ? 'closed' : 'part'; on.now().look.fold = n; on.press3d(); on.viewer().setFold(n); on.fillPose(); }, false, 'Fold changed');
const MM = 25.4 / 72;                                             // the design is measured in points inside, in mm on the screen
for (const id of ['dx', 'dy', 'scale']) number(id, n => { on.now().adjust[id] = id === 'scale' ? n : n / MM; wrap(on.viewer(), on.shape(), on.sheet(), on.now().adjust, on.now().look.base); }, true, id === 'scale' ? 'Design size changed' : 'Design moved');
number('size');
for (const [id, name] of SHADOWS) { const b = el('button', { textContent: name, onclick: () => { change(() => { on.now().look.shadowKind = id; on.viewer().setLook({ shadowKind: id }); on.viewer().centre(); }, true, 'Shadow changed'); fillShadow(); } }); b.dataset.s = id; $('shadows').append(b); }
const dial = lightDial($('dial'), a => change(() => { on.now().look.lightAngle = a; on.viewer().setLook({ lightAngle: a }); }, true, 'Light moved'));
const fillShadow = () => { const k = on.now().look.shadowKind || 'none'; press('shadows', $('shadows').querySelector(`[data-s=${k}]`)); $('shadowBox').classList.toggle('hide', k === 'none'); };
$('lookReset').onclick = () => { change(() => { Object.assign(on.now().look, CLEAN); on.viewer().setLook({ ...CLEAN }); on.viewer().centre(); }, true, 'Effects reset'); fill(); };
$('lookUse').onclick = () => { change(() => { on.now().clientLook = effects(on.now().look); }, false, 'The client sees this look now'); fill(); sideImages(true); };
let oldLooks = null; const LOOK = ['light', 'lightAngle', 'shadow', 'shadowKind'], mates = () => on.products().filter(p => !p.deleted && p !== on.now() && folderOf(p) === folderOf(on.now()));
const fillLook = () => { const n = mates().length; $('useLook').disabled = !n && !oldLooks; $('useLook').textContent = oldLooks ? 'Put the old looks back' : n ? `Use this look for the whole folder (${n + 1})` : 'Only one product in this folder'; };
$('useLook').onclick = () => {
  if (oldLooks) { for (const [p, l] of oldLooks) { p.look = l; changed(p, false); } oldLooks = null; fillLook(); return say('The old looks are back.'); }
  oldLooks = mates().map(p => [p, copy(p.look)]); for (const [p] of oldLooks) { for (const k of LOOK) p.look[k] = copy(on.now().look[k]); changed(p, false); } say(`Done. ${oldLooks.length} more in this folder on.now() have this look.`); fillLook();
};

for (const [id, key] of [['maker', 'name'], ['site', 'site']]) $(id).onchange = async e => { $('saved').textContent = 'Saving…'; try { await remember({ maker: { ...maker(), [key]: e.target.value.trim() } }); $('saved').textContent = ''; } catch (x) { crash(x); } };


const fillMaterial = () => press('materials', $('materials').querySelector(`[data-m=${on.now().look.material || 'standard'}]`));
const balls = (box, job) => { for (const [id, name] of MATERIALS) { const ball = el('i'), b = el('button', { onclick: () => job(id) }, ball, el('span', { textContent: name })); ball.dataset.b = b.dataset.m = id; $(box).append(b); } };
balls('materials', id => { change(() => { on.now().look.material = id; on.viewer().setLook({ material: id }); }, true, 'Finish changed'); fillMaterial(); });



  $('boxWidth').onchange = e => { const w = Math.max(0, Math.min(3000, +e.target.value || 0)); change(() => { on.now().width = w; on.viewer().setWidth(w); nameParts(on.viewer(), 'box', shapeOf(on.now()), on.now()); }, false, w ? 'Size added' : 'Size removed'); fill(); on.lit(); };
  function fill() {
    const p = on.now(), l = p.look; oldLooks = null;
  for (const id of ['light', 'shadow', 'base', 'capColour', 'board']) $(id).value = l[id];
  $('moreSet').classList.toggle('isFilm', !!(shapeOf(p).feel?.film || shapeOf(p).cuts));          // a pouch is film: no card, and each side is moved on its own
  $('cap').checked = l.cap; $('cap').nextSibling.data = ['drum', 'bucket'].includes(p.shape) ? 'Show handle' : shapeOf(p).option || 'Show cap'; $('opens').checked = l.opens; for (const id of ['dx', 'dy', 'scale']) $(id).value = id === 'scale' ? p.adjust[id] : Math.round(p.adjust[id] * MM * 10) / 10; $('foldBox').classList.toggle('hide', !l.opens);
  if (!$('size').value) $('size').value = 4000;
  const can = (p.shape || 'box') !== 'box'; for (const e of document.querySelectorAll('.only-box')) e.classList.toggle('hide', can); const booth = p.shape === 'booth';
  $('capColour').closest('label').style.display = shapeOf(p).option || shapeOf(p).plain ? 'none' : ''; $('cap').closest('label').style.display = shapeOf(p).plain ? 'none' : '';
  for (const e of document.querySelectorAll('.only-booth')) e.classList.toggle('hide', !booth); for (const e of document.querySelectorAll('.no-booth')) e.classList.toggle('hide', booth); $('person').checked = l.person !== false; const size = { ...BOOTH_SIZE, ...p.booth }; for (const k of ['w', 'd', 'h', 'c']) $('booth_' + k).value = size[k];
  $('sizeNote').textContent = shapeOf(p).sizeNote ? shapeOf(p).sizeNote : can ? shapeOf(p).noun + ' size: ' + sizeText(p) + (p.shape === 'bottle' ? ', measured from photos.' : p.shape === 'booth' ? '. Change it below.' : ', from the keyline.') : p.width ? 'Box size: ' + sizeText(p) + ', worked out from the keyline.' : 'If you know the box width, type it here. It is not needed.';
  $('maker').value = maker().name; $('site').value = maker().site; dial(l.lightAngle); fillMaterial(); fillShadow(); fillTry(); fillLook();
    $('boxWidth').value = p.width || '';
  }
  return { fill };
}

// VERSION v35
// middle.js: the middle of the tool (small pictures, grey area, view bar, loading) for use inside a window. It is a copy of the page's own parts, driven by gallery.js. Nothing is drawn new here.
import { shapeOf } from '../shapes.js';
import { makeGallery, viewOf } from '../gallery.js';
import { cut } from '../pictures.js';
import { bareSide } from '../sides.js';
import { THEME } from '../theme/theme.js';
import { hidden } from '../parts.js';
import * as real from '../client/real3d.js';
const HERE = `:host{display:block;position:relative;flex:1 1 auto!important;min-height:280px;color:var(--ink);font:15px/1.45 system-ui,"Segoe UI",sans-serif}#mid{position:absolute!important;inset:0;grid-template-columns:96px minmax(0,1fr)!important}#mid.bare{grid-template-columns:0 minmax(0,1fr)!important}#mid.bare #thumbs{visibility:hidden}#thumbs{padding:0 16px 0 0!important;visibility:visible!important}#gallery{padding:0!important}#printNote{bottom:14px!important;max-width:none!important;white-space:nowrap}#soon{mix-blend-mode:multiply}#mid.bare :is(#printNote,#sideName){display:none}#mode,#tip{display:none!important}#stage{pointer-events:none!important}
@media(max-width:760px){#mid,#mid.bare{display:flex!important;flex-direction:column}#mid.bare #thumbs{display:none}#gallery{order:1;flex:1;min-height:0}#thumbs{order:2;flex-direction:row!important;padding:10px 0 0!important;gap:8px!important;overflow:auto hidden!important}#thumbs button{width:52px!important}#sideName{display:none!important}#printNote{display:none!important}#mode[hidden]{display:none!important}#stage{inset:0 0 56px!important}#mode svg{display:none}#mode button{flex:none;padding:0 16px!important;min-height:32px!important;font-size:14px}}`;
let one = null;
export function middle(say) { return one ??= make(say); }

function make(say) {
  const host = document.createElement('div'), root = host.attachShadow({ mode: 'open' }), $ = id => root.getElementById(id), box = document.createElement('main'); box.id = 'mid';
  const thumbs = document.getElementById('thumbs').cloneNode(false), g = document.getElementById('gallery').cloneNode(true); g.className = '';
  { const area = g.querySelector('#gstage'), q = id => g.querySelector('#' + id); area.prepend(q('stage'), q('pictures'), q('soon')); area.append(q('compare')); }          // on a phone they stand in the row of pictures
  g.querySelectorAll('canvas,.pill,.frame,.ghost,#rail').forEach(e => e.remove()); for (const id of ['pictures', 'soon', 'stage']) { const e = g.querySelector('#' + id); e.replaceChildren(); e.className = ''; e.removeAttribute('style'); } g.querySelector('#gstage').className = ''; g.querySelector('#mode').removeAttribute('style'); for (const e of g.querySelectorAll('.on')) e.classList.remove('on');
  for (const e of g.querySelectorAll('[aria-pressed]')) e.setAttribute('aria-pressed', false); box.append(thumbs, g);
  const css = document.createElement('style'); css.textContent = document.getElementById('look').textContent.replaceAll(':root', ':host') + THEME + hidden() + HERE; root.append(css, box);
  for (const t of ['pointerdown', 'wheel']) host.addEventListener(t, e => e.stopPropagation(), { passive: true });
  let now = null, live = false, viewer = null, fixed = null, side = '3d', turn = 0;          // fixed: the same viewer, but every side stands still at once
  const gallery = makeGallery($, { product: () => now, ids: () => ['3d', ...(now?.sides || [])], viewer: () => fixed, live: () => live, picture: async () => null, setMode: (m, dir) => viewer.setMode(m, 'closed', dir), bare: side => !!viewer && bareSide(now, side), size: () => '', say });
  return {
    host, area: () => $('gstage'),
    // the product stands there softly, with its name, from the click until something else is ready
    wait(p, src) { turn++; live = false; box.className = 'bare'; now = { life: {}, thumbs: {}, pics: null, sides: [], ...p }; gallery.reset(); gallery.soon(src); $('soon').className = 'on'; },
    ready() { gallery.here(); },
    // the design on the product, with every side
    async show(p, sides, same) {                     // same: another design, seen from the side you were looking at
      const mine = turn; if (p.shape === 'bucket') sides = ['back', 'left', 'right', 'top']; if (shapeOf(p).sides) sides = ['back', ...shapeOf(p).sides]; return real.use(async () => {
        if (mine !== turn) return false; real.show($('stage'), { onMove: () => gallery.turned() }); viewer = await real.start(); if (mine !== turn || !await real.put(p) || mine !== turn) return false;
        now = { ...now, ...p, life: {}, pics: null, thumbs: {}, sides }; live = true; box.className = ''; gallery.reset(); gallery.here(); fixed = Object.create(viewer, { setView: { value: n => { viewer.setView(n, true); $('stage').animate([{ opacity: .2 }, { opacity: 1 }], 220); } } }); const at = same && sides.includes(side) ? side : '3d'; gallery.show(at); viewer.setView(viewOf(at), true);
        for (const id of ['3d', ...sides]) { await new Promise(r => setTimeout(r, 0)); while (viewer.moving()) await new Promise(r => setTimeout(r, 80)); if (mine !== turn) return true; now.thumbs[id] = cut(viewer, 180, viewOf(id)).toDataURL('image/webp', .85); gallery.thumbs(); }
        return true;
      });
    },
    leave() { side = live ? gallery.showing() : side; turn++; live = false; real.hide(); },
  };
}

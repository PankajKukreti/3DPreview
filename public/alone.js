// VERSION v34f
// alone.js: every part and every kind of product stands on its own. If one of them breaks, it is taken off the screen and all others go on working.
import { PARTS } from './parts.js';
import { Friendly } from './report.js';
export const broken = [];                                         // the names of what does not work right now
const still = new Proxy({}, { get: (_, k) => k === 'then' || typeof k === 'symbol' ? undefined : () => undefined });              // stands where a broken part would stand, and does nothing
const DRAWS = /^(fill|draw|box|fresh|apply|reset|leave|touched|joined|start|plain)$/;                                              // what a part does while a product opens. A fault there must not stop the product
function off(key, name, e) {
  console.error('Not working: ' + name, e); if (broken.includes(name)) return; broken.push(name); const s = PARTS[key]?.shows;
  if (s) document.head.append(Object.assign(document.createElement('style'), { textContent: s.map(q => q + '{display:none!important}').join('') }));
  dispatchEvent(new CustomEvent('part-off', { detail: name }));
}
// a kind of product, or nothing when its file is broken
export async function kindFrom(name, load) { try { return await load(); } catch (e) { off('', name, e); return null; } }
// a part of the screen. key = its line in parts.js, name = the word people read
export async function part(key, name, load) {
  let file; try { file = await load(); } catch (e) { off(key, name, e); return new Proxy({}, { get: (_, k) => k === 'then' ? undefined : /^[A-Z_]+$/.test(String(k)) ? '' : () => still }); }
  const safe = {}; for (const [k, f] of Object.entries(file)) safe[k] = typeof f !== 'function' || !/^(make|start)/.test(k) ? f : (...a) => {
    let made; try { made = f(...a); } catch (e) { off(key, name, e); return still; } if (!made || typeof made !== 'object' || made instanceof Promise) return made;
    return new Proxy(made, { get(o, q) { const v = o[q]; return typeof v === 'function' && DRAWS.test(String(q)) ? (...b) => { try { const r = v.apply(o, b); return r instanceof Promise ? r.catch(e => off(key, name, e)) : r; } catch (e) { off(key, name, e); } } : v; } });
  }; return safe;
}
// a job you start with a button, such as the PDF. It is loaded with the tool, and says so in plain words when it cannot run
export async function job(name, load) { try { return await load(); } catch (e) { off('', name, e); return new Proxy({}, { get: (_, k) => k === 'then' ? undefined : () => { throw new Friendly('Not working right now: ' + name + '. Everything else works.'); } }); } }

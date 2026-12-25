// loader.js: the one loading picture for every screen. The product, one big line, a bar with the time on its right, and one small line to read.
const FACTS = ['Boxes are printed flat, then folded.', 'The light follows your product.', '3D shapes are made of tiny triangles.', 'The keyline shows where to cut and fold.', 'Screens use light. Printers use ink.', 'Drag the product to turn it.'];
export const LOGO = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-80 -80 160 160"><path fill="#f7b500" d="M0-50L0 0-43.300 25-43.300-25z"/><path fill="#ffd74a" d="M0-50L43.300-25 43.300 25 0 0z"/><path fill="#d98f00" d="M0 0L43.300 25 0 50-43.300 25z"/><path fill="#fff" d="M0-22L24.200-8 0 6-24.200-8z"/><path fill="#e9272a" d="M-24.200-8L0 6 0 34-24.200 20z"/><path fill="#b3161a" d="M24.200-8L0 6 0 34 24.200 20z"/></svg>')}`;
const times = () => { try { return JSON.parse(localStorage.getItem('packstudio-times')) || {}; } catch { return {}; } };

export function makeLoader(box) {
  box.classList.add('loader'); box.setAttribute('role', 'status');
  box.innerHTML = '<div class="loadTile"><img alt=""></div><b></b><div class="loadRow"><div class="loadBar"><i></i></div><small></small></div><p class="loadFact"></p><button class="dark" hidden>Try again</button>';
  const [tile, name, row, fact, again] = box.children, pic = tile.firstChild, fill = row.firstChild.firstChild, left = row.lastChild; pic.src = LOGO; let timer = 0, facts = 0, at = 0, shown = 0, real = 0, job = {}, n = Math.floor(Math.random() * FACTS.length);
  let note = ''; const next = () => { if (note) { fact.textContent = note; fact.classList.add('need'); return; } fact.style.opacity = 0; setTimeout(() => { fact.textContent = FACTS[n++ % FACTS.length]; fact.style.opacity = 1; }, 250); };
  const stop = () => { clearInterval(timer); clearInterval(facts); timer = facts = 0; };
  function tick() {
    const t = (Date.now() - at) / 1000, k = t / job.usual, guess = k < 1 ? 88 * k : 88 + 10 * (1 - Math.exp(1 - k)), want = Math.max(real, guess); shown += (want - shown) * .12; fill.style.width = shown + '%';
    const s = real > 30 ? Math.min(job.usual * 2, t / real * (100 - real)) : job.usual - t; left.textContent = s > 1 ? `${Math.ceil(s)} sec left` : 'Almost done'; if (t > job.usual + 15) { clearInterval(facts); facts = 0; fact.textContent = 'Taking longer than usual. Your work is safe.'; fact.classList.add('need'); } again.hidden = !job.again || t < job.usual + 25;
  }
  return {
    on: () => box.classList.contains('on'),
    // key: the time is learned under this name on your own computer.
    start({ src, title, key, usual = 6, again: job2, note: job2note = '' }) {
      if (!timer) { at = Date.now(); shown = real = 0; } job = { key, usual: times()[key] || usual, again: job2 }; pic.src = src || LOGO; name.textContent = title; note = job2note; again.hidden = true; again.onclick = job2; box.classList.add('on'); box.inert = false; stop(); fact.classList.toggle('need', !!note); fact.textContent = note; next(); facts = setInterval(next, 4500); tick(); timer = setInterval(tick, 80);
    },
    step(share) { real = Math.max(real, share * 97); },
    async done(words, wait = 220) {
      if (timer && job.key) { const t = (Date.now() - at) / 1000, all = times(); all[job.key] = Math.max(1, Math.round((all[job.key] ? (all[job.key] + t) / 2 : t) * 10) / 10); try { localStorage.setItem('packstudio-times', JSON.stringify(all)); } catch { } }
      stop(); fill.style.width = '100%'; if (words) name.textContent = words; left.textContent = 'Done'; again.hidden = true; await new Promise(r => setTimeout(r, wait)); if (!timer) { box.classList.remove('on'); box.inert = true; }
    },
    fail(why) { stop(); fill.style.width = '0'; name.textContent = why; left.textContent = ''; fact.textContent = 'Your saved work is safe.'; fact.classList.add('need'); again.hidden = !job.again; },
    off() { stop(); box.classList.remove('on'); box.inert = true; },
  };
}

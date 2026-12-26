// The only server file. It keeps your products (D1, called DB) and pictures (KV, called FILES), checks who is signed in, and gives a client only their own link.
// Settings in Cloudflare: DB, FILES, ADMIN_EMAIL (your Google email), GOOGLE_CLIENT_ID. No password or secret is ever written in the code.
const MINE = ['products', 'shares', 'answers', 'studio'], DAYS = 30, COOKIE = '__Host-r3d', text = new TextEncoder();
const HEAD = { 'X-Robots-Tag': 'noindex, nofollow', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin' };
const json = (o, status = 200, more = {}) => new Response(JSON.stringify(o), { status, headers: { ...HEAD, 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...more } });
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
const un64 = s => Uint8Array.from(atob(s.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0));

let ready = null;
const setup = db => ready ??= db.batch([db.prepare('CREATE TABLE IF NOT EXISTS docs (path TEXT PRIMARY KEY, body TEXT NOT NULL)'), db.prepare('CREATE TABLE IF NOT EXISTS tries (who TEXT PRIMARY KEY, slot INTEGER, n INTEGER)')]).catch(e => { ready = null; throw e; });
const get = async (db, path) => { const r = await db.prepare('SELECT body FROM docs WHERE path = ?').bind(path).first(); return r ? JSON.parse(r.body) : null; };
const put = (db, path, doc) => db.prepare('INSERT INTO docs (path, body) VALUES (?1, ?2) ON CONFLICT(path) DO UPDATE SET body = ?2').bind(path, JSON.stringify(doc)).run();

// ---------- who is signed in ----------
let secret = null;
async function key(db) {                                           // made once by itself, kept only in your database
  if (!secret) { await db.prepare('INSERT OR IGNORE INTO docs (path, body) VALUES (?1, ?2)').bind('private/key', JSON.stringify(b64(crypto.getRandomValues(new Uint8Array(32))))).run(); secret = await get(db, 'private/key'); }
  return crypto.subtle.importKey('raw', un64(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}
const same = (a, b) => !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase();
async function signedIn(request, env) {
  // gives back 'owner' (you), 'friend' (somebody you invited) or false
  const c = (request.headers.get('Cookie') || '').split(/; */).find(q => q.startsWith(COOKIE + '=')); if (!c) return false;
  try { const [a, b] = c.slice(COOKIE.length + 1).split('.'); if (!await crypto.subtle.verify('HMAC', await key(env.DB), un64(b), text.encode(a))) return false; const who = JSON.parse(new TextDecoder().decode(un64(a))); if (!(who.until > Date.now())) return false; if (who.friend) { const f = await get(env.DB, 'friends/' + who.friend); return !!f && f.key === who.key && 'friend'; } return same(who.email, env.ADMIN_EMAIL) && 'owner'; } catch { return false; }
}
async function google(token, env) {                                // the answer from Google, checked with Google's own public keys
  const [h, p, s] = String(token).split('.'), read = x => JSON.parse(new TextDecoder().decode(un64(x))), head = read(h), who = read(p);
  const { keys } = await (await fetch('https://www.googleapis.com/oauth2/v3/certs', { cf: { cacheTtl: 3600 } })).json(), k = keys.find(q => q.kid === head.kid); if (!k || head.alg !== 'RS256') return null;
  const pub = await crypto.subtle.importKey('jwk', { kty: k.kty, n: k.n, e: k.e }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const good = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', pub, un64(s), text.encode(h + '.' + p)), now = Date.now() / 1000;
  return good && who.aud === env.GOOGLE_CLIENT_ID && ['accounts.google.com', 'https://accounts.google.com'].includes(who.iss) && who.exp > now && who.email_verified === true ? who.email : null;
}

// a signed-in browser is remembered for 30 days. A friend you remove is out at once
async function enter(who, env) { const a = b64(text.encode(JSON.stringify({ ...who, until: Date.now() + DAYS * 864e5 }))), sign = b64(await crypto.subtle.sign('HMAC', await key(env.DB), text.encode(a))); return json({ in: true }, 200, { 'Set-Cookie': `${COOKIE}=${a}.${sign}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Lax` }); }
const hash = async t => b64(await crypto.subtle.digest('SHA-256', text.encode(t))), long = () => b64(crypto.getRandomValues(new Uint8Array(24)));
// ---------- friends: one link for each person. It always opens, on every device, until you remove the person ----------
async function join(request, env) {
  const db = env.DB; if (await tooMany(request, db)) return json({ error: 'wait' }, 429);
  const { token } = await request.json().catch(() => ({})), [id, code] = String(token || '').split('.'), at = 'friends/' + id, row = /^[0-9a-f]{12}$/.test(id) && code ? await db.prepare('SELECT body FROM docs WHERE path = ?').bind(at).first() : null, f = row && JSON.parse(row.body);
  if (!f || !f.code || f.code !== await hash(code)) { await wrong(request, db); return json({ error: 'closed' }, 403); }
  if (!f.key) {                                                    // the first time: a key for this person, the same for all their devices
    await db.prepare('UPDATE docs SET body = ?1 WHERE path = ?2 AND body = ?3').bind(JSON.stringify({ ...f, used: Date.now(), key: long() }), at, row.body).run(); f.key = (await get(db, at))?.key; if (!f.key) return json({ error: 'closed' }, 403);
  }
  return enter({ friend: id, key: f.key }, env);
}
async function friends(request, env, id) {                         // only you
  const db = env.DB;
  if (request.method === 'GET') { const { results } = await db.prepare('SELECT path, body FROM docs WHERE path >= ?1 AND path < ?2').bind('friends/', 'friends0').all(); return json(results.map(r => { const f = JSON.parse(r.body); return { id: r.path.slice(8), name: f.name, made: f.made, used: f.used || 0, token: f.open ? r.path.slice(8) + '.' + f.open : '' }; }).sort((a, b) => a.made - b.made)); }
  if (request.method === 'POST') { const { name } = await request.json(), n = String(name || '').trim().slice(0, 80); if (!n) return json({ error: 'name' }, 400); const id = crypto.randomUUID().replaceAll('-', '').slice(0, 12), code = long(); await put(db, 'friends/' + id, { name: n, made: Date.now(), used: 0, code: await hash(code), open: code }); return json({ id, token: id + '.' + code }); }
  if (request.method === 'DELETE' && /^[0-9a-f]{12}$/.test(id || '')) { await db.prepare('DELETE FROM docs WHERE path = ?').bind('friends/' + id).run(); return json({ ok: true }); }
  return json({ error: 'wrong' }, 405);
}

// ---------- nobody can guess links: after 20 wrong tries it waits ten minutes ----------
const slot = () => Math.floor(Date.now() / 6e5), whoIs = r => r.headers.get('CF-Connecting-IP') || 'unknown';
const tooMany = async (r, db) => { const t = await db.prepare('SELECT slot, n FROM tries WHERE who = ?').bind(whoIs(r)).first(); return !!t && t.slot === slot() && t.n >= 20; };
const wrong = (r, db) => db.prepare('INSERT INTO tries (who, slot, n) VALUES (?1, ?2, 1) ON CONFLICT(who) DO UPDATE SET n = CASE WHEN slot = ?2 THEN n + 1 ELSE 1 END, slot = ?2').bind(whoIs(r), slot()).run();

// ---------- an email to you when a client answers. It needs MAIL_KEY in Cloudflare; without it nothing is sent and everything else works ----------
async function mail(env, home, a, p, s) {
  if (!env.MAIL_KEY || !env.ADMIN_EMAIL) return; const db = env.DB, who = 'mail ' + a.link, t = await db.prepare('SELECT slot, n FROM tries WHERE who = ?').bind(who).first(); if (t && t.slot === slot() && t.n >= 10) return;       // never a flood from one link
  await db.prepare('INSERT INTO tries (who, slot, n) VALUES (?1, ?2, 1) ON CONFLICT(who) DO UPDATE SET n = CASE WHEN slot = ?2 THEN n + 1 ELSE 1 END, slot = ?2').bind(who, slot()).run();
  const line = q => String(q || '').replace(/\s+/g, ' ').slice(0, 120), yes = a.is === 'approved', said = String(a.said || '').slice(0, 2000);
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + env.MAIL_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: env.MAIL_FROM || 'Real 3D Preview <onboarding@resend.dev>', to: [env.ADMIN_EMAIL.split(',')[0].trim()], subject: `${line(s.client)} ${yes ? 'approved' : 'asked for a change'}: ${line(p.name)}`, text: [`Client: ${line(s.client)}`, `Product: ${line(p.name)}, version ${p.version}`, yes ? 'Answer: Approved' : `Change: ${said}`, '', `Open the tool: ${home}/`, `Client link: ${home}/${a.link}`].join('\n') }) });
  if (!r.ok) console.error('email', r.status, await r.text());
}

const LINK = /^[a-z0-9-]{6,60}$/, isOff = s => !s || s.off || s.on === false;
// one link shows one product, with its variants. An older link with several shows the one it was sent for, else its first. What was changed goes out only when you decided to show it
function onlyOne(s, which) {
  const all = s.products || [], p = all.find(q => q.id === which) || all[0], key = q => q.group || q.id;
  return all.filter(q => key(q) === key(p)).map(({ mark, from, old, changed, whatChanged, ...q }) => old?.shown ? { ...q, old, changed, whatChanged } : q);
}
async function client(request, env, path, later) {                        // what anybody with a link may do: see that one page, and answer
  const db = env.DB; if (await tooMany(request, db)) return json({ error: 'wait' }, 429);
  if (request.method === 'GET') {
    const id = path[1] || '', s = LINK.test(id) ? await get(db, 'shares/' + id) : null; if (!s) { await wrong(request, db); return json(null); }
    if (s.moved) return json({ moved: s.moved }); if (isOff(s)) return json({ on: false, designer: s.designer });
    return json({ client: s.client, designer: s.designer, maker: s.maker, on: true, made: s.made, products: onlyOne(s, new URL(request.url).searchParams.get('p')) });
  }
  if (request.method === 'POST') {
    if (+request.headers.get('Content-Length') > 20000) return json({ error: 'long' }, 413);
    const a = await request.json().catch(() => null); if (!a || !LINK.test(a.link || '')) return json({ error: 'wrong' }, 400);
    const s = await get(db, 'shares/' + a.link), p = !isOff(s) && (s.products || []).find(q => q.id === a.product && q.version === a.version); if (!p || !['approved', 'change'].includes(a.is)) { await wrong(request, db); return json({ error: 'wrong' }, 400); }
    await put(db, `answers/${a.link}_${p.id}-v${p.version}`, { link: a.link, product: p.id, version: p.version, name: p.name, client: s.client, is: a.is, said: String(a.said || '').slice(0, 2000), at: new Date().toISOString() }); later(mail(env, new URL(request.url).origin, a, p, s).catch(e => console.error('email', e))); return json({ ok: true });
  }
  return json({ error: 'wrong' }, 405);
}

// ---------- the picture and the name WhatsApp shows with a client's link. The page itself stays the same ----------
const GUARDED = ['/studio.js', '/history.js', '/products.js', '/product.js', '/backup.js', '/share.js', '/parts/share.js', '/parts/settings.js', '/parts/invite.js'];
const safe = t => String(t || '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
async function card(request, env, url, id, page) {
  if (page.status !== 200 || !/html/.test(page.headers.get('Content-Type') || '') || await tooMany(request, env.DB)) return page;
  let s = await get(env.DB, 'shares/' + id); if (!s) return page; if (s.moved) s = await get(env.DB, 'shares/' + s.moved); if (isOff(s)) return page;
  const which = url.searchParams.get('p') || url.searchParams.get('store'), p = which ? (s.products || []).find(q => q.id === which) : (s.products || [])[0]; if (!p) return page;                  // never the picture of another product
  const name = safe([p.name, p.variant].filter(Boolean).join(' · ')), pic = p.card && `${url.origin}/api/files/${p.card}`, html = await page.text(), headers = new Headers(page.headers); for (const h of ['ETag', 'Content-Length', 'Last-Modified']) headers.delete(h); headers.set('Cache-Control', 'no-cache');
  const tags = `<title>${name}</title><meta property="og:title" content="${name}"><meta property="og:type" content="website"><meta property="og:url" content="${safe(url.href)}">` + (pic ? `<meta property="og:image" content="${pic}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="800"><meta property="og:image:height" content="800">` : '');
  return new Response(html.replace('/icon-192-v4.png', '/logo-link.png').replace(/<title>[^<]*<\/title>/, () => tags), { status: 200, headers });
}

export async function onRequest({ request, env, next, waitUntil }) {
  const url = new URL(request.url), path = url.pathname.split('/').filter(Boolean);
  let clean = ''; try { clean = '/' + decodeURIComponent(url.pathname).split('/').filter(Boolean).join('/').toLowerCase(); } catch { }
  if (clean && path[0] !== 'api' && !GUARDED.includes(clean)) {                  // a normal page or file: open for everybody
    const page = await next(); if (path.length !== 1 || !LINK.test(path[0]) || path[0] === 'own-store' || request.method !== 'GET' || !env.DB) return page;
    try { await setup(env.DB); return await card(request, env, url, path[0], page.clone()); } catch (e) { console.error(e); return page; }
  }
  if (!env.DB || !env.FILES) return json({ error: 'setup', missing: ['DB', 'FILES'].filter(k => !env[k]) }, path[0] === 'api' ? 503 : 401);
  try {
    if (!['GET', 'HEAD'].includes(request.method) && request.headers.get('Origin') !== url.origin) return json({ error: 'wrong' }, 403);
    if (path[0] === 'api' && path[1] === 'files' && request.method === 'GET') {        // a picture: its address is a long random number
      const id = path[2] || '', f = /^[0-9a-f-]{36}$/.test(id) ? await env.FILES.getWithMetadata(id, 'stream') : null; if (!f?.value) return new Response('Not found', { status: 404, headers: HEAD });
      return new Response(f.value, { headers: { ...HEAD, 'Content-Type': f.metadata?.type || 'application/octet-stream', 'Cache-Control': 'private, max-age=31536000, immutable', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox" } });
    }
    await setup(env.DB);
    if (path[0] === 'api' && path[1] === 'link') return client(request, env, path.slice(1), p => waitUntil ? waitUntil(p) : p);
    const me = await signedIn(request, env);
    if (path[0] !== 'api') { if (!me) return new Response('Please sign in', { status: 401, headers: { ...HEAD, 'Cache-Control': 'no-store' } }); const n = await next(), r = new Response(n.body, n); r.headers.set('Cache-Control', 'private, no-cache'); return r; }
    if (path[1] === 'me') return json({ in: !!me, owner: me === 'owner', google: env.GOOGLE_CLIENT_ID || '', missing: ['ADMIN_EMAIL', 'GOOGLE_CLIENT_ID'].filter(k => !env[k]) });
    if (path[1] === 'signin' && request.method === 'POST') {
      const { credential } = await request.json(), email = await google(credential, env).catch(() => null); if (!same(email, env.ADMIN_EMAIL)) return json({ error: 'not you' }, 403);
      return enter({ email }, env);
    }
    if (path[1] === 'join' && request.method === 'POST') return join(request, env);
    if (path[1] === 'signout' && request.method === 'POST') return json({ in: false }, 200, { 'Set-Cookie': `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`, 'Clear-Site-Data': '"cache"' });
    if (!me) return json({ error: 'signin' }, 401);
    if (path[1] === 'friends') return me === 'owner' ? friends(request, env, path[2]) : json({ error: 'owner' }, 403);
    // ---------- from here you and the friends you invited ----------
    if (path[1] === 'files' && request.method === 'POST') {
      const type = request.headers.get('Content-Type') || '', d = await request.arrayBuffer(); if (!/^(image\/[a-z+]+|application\/pdf)$/.test(type)) return json({ error: 'type' }, 415); if (!d.byteLength || d.byteLength > 24e6) return json({ error: 'size' }, 413);
      const id = crypto.randomUUID(); await env.FILES.put(id, d, { metadata: { type } }); return json({ id });
    }
    if (path[1] === 'docs' && MINE.includes(path[2])) {
      if (path.length === 3 && request.method === 'GET') { const { results } = await env.DB.prepare('SELECT path, body FROM docs WHERE path >= ?1 AND path < ?2').bind(path[2] + '/', path[2] + '0').all(); return json(results.map(r => ({ ...JSON.parse(r.body), id: r.path.slice(path[2].length + 1) }))); }
      if (path.length === 4 && /^[\w-]{1,120}$/.test(path[3])) { const at = path[2] + '/' + path[3]; if (request.method === 'GET') return json(await get(env.DB, at)); if (request.method === 'PUT') { const body = await request.text(); if (body.length > 1.8e6) return json({ error: 'size' }, 413); await put(env.DB, at, JSON.parse(body)); return json({ ok: true }); } }
    }
    return json({ error: 'wrong' }, 404);
  } catch (e) { console.error(e); return json({ error: 'again' }, 500); }
}

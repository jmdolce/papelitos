/* Avisos de Papelitos: guarda suscripciones y manda notificaciones push (RFC 8291 y VAPID). */
const enc = new TextEncoder();
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
const de64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const unir = (...l) => { const r = new Uint8Array(l.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of l) { r.set(x, i); i += x.length; } return r; };
const publica = j => unir(new Uint8Array([4]), de64(j.x), de64(j.y));
const okCod = c => /^[a-z0-9]{24}$/.test(c || ''), okUid = u => /^[a-z0-9]{10}$/.test(u || '');
/* Solo servicios de notificaciones conocidos, para que nadie use esto para pegarle a otra dirección. */
const okDestino = u => { try { const x = new URL(u); return x.protocol === 'https:' && /(^|\.)(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/.test(x.hostname); } catch { return false; } };

async function hkdf(salt, ikm, info, n) {
  const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, n * 8));
}
async function cifrar(sub, texto) {
  const EC = { name: 'ECDH', namedCurve: 'P-256' }, ua = de64(sub.keys.p256dh), auth = de64(sub.keys.auth);
  const par = await crypto.subtle.generateKey(EC, true, ['deriveBits']);
  const as = new Uint8Array(await crypto.subtle.exportKey('raw', par.publicKey));
  const secreto = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', ua, EC, false, []) }, par.privateKey, 256));
  const ikm = await hkdf(auth, secreto, unir(enc.encode('WebPush: info\0'), ua, as), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16), iv = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const k = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, unir(enc.encode(texto), new Uint8Array([2]))));
  return unir(salt, new Uint8Array([0, 0, 16, 0, 65]), as, c);
}
async function mandar(env, clave, aviso) {
  const sub = await env.SUBS.get(clave, 'json');
  if (!sub) return false;
  const j = JSON.parse(env.VAPID), EC = { name: 'ECDSA', namedCurve: 'P-256' };
  const k = await crypto.subtle.importKey('jwk', { kty: j.kty, crv: j.crv, x: j.x, y: j.y, d: j.d }, EC, false, ['sign']);
  const p = o => b64(enc.encode(JSON.stringify(o)));
  const t = p({ typ: 'JWT', alg: 'ES256' }) + '.' + p({ aud: new URL(sub.endpoint).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: env.ORIGEN });
  const f = b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, enc.encode(t)));
  const r = await fetch(sub.endpoint, { method: 'POST', body: await cifrar(sub, JSON.stringify(aviso)), headers: { Authorization: `vapid t=${t}.${f}, k=${b64(publica(j))}`, 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '43200', Urgency: 'high' } });
  if (r.status === 404 || r.status === 410) await env.SUBS.delete(clave);
  else if (!r.ok) console.error('push', r.status, await r.text());
  return r.ok;
}
const leer = async (env, cod) => { const r = await fetch(env.BASE + cod + '.json'); if (!r.ok) throw Error('base ' + r.status); return r.json(); };
const corto = s => String(s || '').slice(0, 200);

/* El texto se arma acá con lo que dice la base: el celu solo manda el tipo. */
function redactar(d, uid, tipo) {
  const quien = d.m[uid].n, P = d.p || {};
  if (tipo === 'sorteo' && d.s?.i) return { t: `${quien} sacó ${d.s.i.length > 1 ? 'un combo' : 'un papelito'}`, b: corto(d.s.i.map(x => P[x.id]?.t).join(' + ')) + '. ¿Va o lo vetás?', k: 'sorteo' };
  const l = Object.values(P);
  if (tipo === 'plan') { const u = Math.max(0, ...l.filter(p => p.e === 'p').map(p => p.st)); if (u) return { t: 'Hay plan', b: corto(l.filter(p => p.e === 'p' && p.st === u).map(p => p.t).join(' + ')), k: 'sorteo' }; }
  if (tipo === 'sorpresa' && l.some(p => p.o && !p.e && p.by === uid)) return { t: `${quien} metió una sorpresa`, b: 'La vas a leer cuando salga.', k: 'sorpresa' };
  return null;
}
function liberado(d, uid, hoy) {
  const l = [];
  for (const f of Object.values(d.f || {})) if (f.z && f.d === hoy) l.push('Se abrió el frasco ' + f.n);
  for (const p of Object.values(d.p || {})) if (!p.e && p.q?.t === 'fecha' && p.q.f === hoy) l.push(p.o && p.by !== uid ? 'Una sorpresa' : p.t);
  return l.length ? { t: 'Ya se puede', b: corto(l.join(' · ')), k: 'liberado' } : null;
}

export default {
  async fetch(req, env) {
    const cab = { 'Access-Control-Allow-Origin': env.ORIGEN, Vary: 'Origin' }, di = (t, status = 200) => new Response(t, { status, headers: cab }), ruta = new URL(req.url).pathname;
    try {
      if (req.method === 'GET' && ruta === '/clave') return di(b64(publica(JSON.parse(env.VAPID))));
      if (req.method !== 'POST' || req.headers.get('Origin') !== env.ORIGEN) return di('no', 403);
      const txt = await req.text(); if (txt.length > 3000) return di('largo', 413);
      let b; try { b = JSON.parse(txt); } catch { return di('mal', 400); }
      if (!okCod(b?.cod) || !okUid(b.uid)) return di('mal', 400);
      const clave = b.cod + ':' + b.uid;
      if (ruta === '/baja') { await env.SUBS.delete(clave); return di('ok'); }
      const d = await leer(env, b.cod); if (!d?.m?.[b.uid]) return di('no', 403);
      if (ruta === '/suscribir') {
        const s = b.sub; if (!okDestino(s?.endpoint) || typeof s.keys?.p256dh !== 'string' || typeof s.keys?.auth !== 'string') return di('mal', 400);
        await env.SUBS.put(clave, JSON.stringify({ endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } })); return di('ok');
      }
      if (ruta === '/avisar') {
        const a = redactar(d, b.uid, b.tipo); if (!a) return di('nada');
        for (const u of Object.keys(d.m)) if (u !== b.uid) await mandar(env, b.cod + ':' + u, a);
        return di('ok');
      }
      return di('no', 404);
    } catch (e) { console.error(e); return di('error', 500); }
  },
  async scheduled(_, env) {
    const hoy = new Date(Date.now() - 108e5).toISOString().slice(0, 10), datos = {};
    let cursor;
    do {
      const l = await env.SUBS.list({ cursor }); cursor = l.list_complete ? null : l.cursor;
      for (const { name } of l.keys) try {
        const [cod, uid] = name.split(':'), d = datos[cod] ??= await leer(env, cod);
        if (!d) { await env.SUBS.delete(name); continue; }
        const a = liberado(d, uid, hoy); if (a) await mandar(env, name, a);
      } catch (e) { console.error(e); }
    } while (cursor);
  }
};

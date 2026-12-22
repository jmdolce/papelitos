/* Primero la red, revalidando, así cada cambio publicado se ve al abrir y los archivos son de la misma versión.
   Sin señal, abre la última copia. La página se guarda sin parámetros para no dejar el código en la caché. */
const C = 'papelitos-3', TODO = ['./', 'mundo3d.js', 'sonido.js', 'vendor/three.module.min.js', ...['pared_off', 'pared_on', 'velas_off', 'velas_on', 'candelabro_off', 'candelabro_on', 'libros_off', 'libros_on', 'mesa', 'pergamino', 'sobre', 'solapa', 'sello', 'boton'].map(n => `arte/${n}.webp`)];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(TODO))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('papelitos-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url), pagina = r.mode === 'navigate';
  if (r.method !== 'GET' || u.origin !== location.origin || !pagina && !/\.(js|webp)$/.test(u.pathname)) return;
  const clave = pagina ? './' : r.url;
  /* Three.js no cambia: sale directo de la copia. */
  const red = () => fetch(r.url, { cache: 'no-cache' }).then(x => {
    if (x.ok) { const y = x.clone(); e.waitUntil(caches.open(C).then(c => c.put(clave, y))); }
    return x;
  });
  e.respondWith(u.pathname.includes('/vendor/') ? caches.match(clave).then(x => x || red()) : red().catch(() => caches.match(clave)));
});
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(d.t || 'Papelitos', { body: d.b || 'Hay novedades en los frascos.', icon: 'iconos/192.png', tag: d.k || 'papelitos' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    const c = l.find(x => x.url.startsWith(self.registration.scope));
    return c ? c.focus() : self.clients.openWindow('./');
  }));
});

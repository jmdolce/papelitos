/* Primero la red, así cada cambio publicado se ve al abrir. Sin señal, abre la última copia.
   La página se guarda sin parámetros para no dejar el código de la pareja en la caché. */
const C = 'papelitos-1';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.add('./'))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || r.mode !== 'navigate') return;
  e.respondWith(fetch(r).then(x => {
    if (x.ok) { const y = x.clone(); e.waitUntil(caches.open(C).then(c => c.put('./', y))); }
    return x;
  }).catch(() => caches.match('./')));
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

// Recibe los avisos de reservados y los enseña aunque la página esté cerrada. No guarda ni intercepta nada más.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let message = {};
  try { message = event.data.json(); } catch { /* sin contenido se avisa igual: iPhone quita el permiso si no se enseña nada */ }
  event.waitUntil(Promise.all([
    self.registration.showNotification(message.title || 'Reservados', {
      body: message.body || 'Abre la aplicación para verlo.', tag: message.tag, renotify: !!message.tag, icon: 'apple-touch-icon.png', vibrate: [200, 100, 200],
    }),
    // Con la página abierta se actualiza al momento, sin esperar a la siguiente consulta.
    self.clients.matchAll({ type: 'window' }).then((pages) => pages.forEach((page) => page.postMessage('reservados'))),
  ]));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((pages) => {
    const open = pages.find((page) => new URL(page.url).pathname.endsWith('/reservados.html'));
    return open ? open.focus() : self.clients.openWindow('reservados.html');
  }));
});

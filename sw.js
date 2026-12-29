// AppPray — Service Worker pour les notifications push

// Nouvelle version active tout de suite (sans attendre la fermeture de l'app)
self.addEventListener('install', function(event) { self.skipWaiting(); });
self.addEventListener('activate', function(event) { event.waitUntil(self.clients.claim()); });

self.addEventListener('push', function(event) {
  var data = {};
  try { data = event.data ? event.data.json() : {}; } catch(e) { data = { title: 'AppPray', body: event.data ? event.data.text() : '' }; }
  var title = data.title || 'AppPray 🙏';
  var options = {
    body: data.body || '',
    icon: 'https://apppray.vercel.app/icon-192.png',
    badge: 'https://apppray.vercel.app/icon-192.png',
    data: { url: data.url || 'https://apppray.vercel.app' }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  var url = (event.notification.data && event.notification.data.url) || 'https://apppray.vercel.app';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(clientList) {
      // L'app est déjà ouverte : on la met au premier plan et on lui dit où aller
      for (var i = 0; i < clientList.length; i++) {
        var c = clientList[i];
        if (c.url.indexOf('apppray.vercel.app') !== -1 && 'focus' in c) {
          c.postMessage({ type: 'navigate', url: url });
          return c.focus();
        }
      }
      // Sinon on l'ouvre directement au bon endroit
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});

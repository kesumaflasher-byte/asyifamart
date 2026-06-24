// Service Worker with support for Push Notifications and Client Messages
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(keys.map((key) => caches.delete(key)));
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Let everything fetch from network directly
  return;
});

// Handle real Web Push notifications from a server
self.addEventListener('push', (event) => {
  let data = { title: 'Asyifa Mart', body: 'Ada perubahan status pesanan Anda!' };
  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data = { title: 'Asyifa Mart', body: event.data.text() };
    }
  }

  const options = {
    body: data.body,
    icon: data.icon || 'https://images.unsplash.com/photo-1556742077-3f17dabd254a?auto=format&fit=crop&w=192&h=192&q=80',
    badge: data.badge || 'https://images.unsplash.com/photo-1556742077-3f17dabd254a?auto=format&fit=crop&w=192&h=192&q=80',
    vibrate: [100, 50, 100],
    data: {
      url: data.url || '/'
    }
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Handle Client Messages to trigger notifications locally (emulated push)
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'PUSH_NOTIFICATION') {
    const { title, body, icon, tag } = event.data;
    const options = {
      body: body,
      icon: icon || 'https://images.unsplash.com/photo-1556742077-3f17dabd254a?auto=format&fit=crop&w=192&h=192&q=80',
      badge: icon || 'https://images.unsplash.com/photo-1556742077-3f17dabd254a?auto=format&fit=crop&w=192&h=192&q=80',
      vibrate: [100, 50, 100],
      tag: tag || 'order-status-update',
      renotify: true,
      data: {
        url: '/#orders'
      }
    };

    event.waitUntil(
      self.registration.showNotification(title, options)
    );
  }
});

// Handle clicking on notifications
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(location.origin) && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow('/');
      }
    })
  );
});

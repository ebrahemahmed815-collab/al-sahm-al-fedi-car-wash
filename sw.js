/* ==========================================================================
   السهم الفضي لغسيل السيارات في المواقف — دبي
   Enterprise Service Worker (Offline Basements + Sync + FCM Web Push)
   ========================================================================== */

const CACHE_VERSION = 'al-sahm-al-fedi-v13';
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const RUNTIME_CACHE = `${CACHE_VERSION}-runtime`;

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.json',
  './assets/logo.png',
  './assets/icon-192.png',
  './assets/apple-touch-icon.png',
  './assets/logo-maskable.png',
  './assets/hero.jpg',
  './assets/sedan.jpg',
  './assets/suv.jpg',
  './assets/interior.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      return Promise.allSettled(
        PRECACHE_ASSETS.map((asset) =>
          cache.add(new Request(asset, { cache: 'reload' })).catch(() => {})
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => !key.startsWith(CACHE_VERSION))
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Skip Firestore / Firebase Auth live API traffic so SDK handles its own persistence
  if (
    url.hostname.includes('firestore.googleapis.com') ||
    url.hostname.includes('identitytoolkit.googleapis.com') ||
    url.hostname.includes('securetoken.googleapis.com') ||
    url.hostname.includes('firebaseinstallations.googleapis.com') ||
    url.hostname.includes('api.emailjs.com')
  ) {
    return;
  }

  // Navigation requests: Network-first with cached index.html fallback for underground basements
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put('./index.html', copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    );
    return;
  }

  // Google Fonts & Firebase CDN modules: Cache-first / Stale-while-revalidate
  if (
    url.hostname.includes('fonts.googleapis.com') ||
    url.hostname.includes('fonts.gstatic.com') ||
    url.hostname.includes('www.gstatic.com')
  ) {
    event.respondWith(
      caches.open(RUNTIME_CACHE).then((cache) =>
        cache.match(request).then((cached) => {
          const networkFetch = fetch(request)
            .then((response) => {
              if (response && (response.ok || response.type === 'opaque')) {
                cache.put(request, response.clone()).catch(() => {});
              }
              return response;
            })
            .catch(() => cached);
          return cached || networkFetch;
        })
      )
    );
    return;
  }

  // Same-origin static assets: Cache-first with background refresh
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const fetchPromise = fetch(request)
          .then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
            }
            return response;
          })
          .catch(() => cached);
        return cached || fetchPromise;
      })
    );
  }
});

// Background Sync for offline booking drafts created in basement parking lots
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-offline-bookings') {
    event.waitUntil(
      self.clients.matchAll({ includeUncontrolled: true, type: 'window' }).then((clients) => {
        clients.forEach((client) => {
          client.postMessage({ type: 'SYNC_OFFLINE_BOOKINGS' });
        });
      })
    );
  }
});

// Message listener for manual cache refresh or push testing
self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  if (data.type === 'SHOW_NOTIFICATION' && data.title) {
    self.registration.showNotification(data.title, {
      body: data.body || '',
      icon: 'assets/logo.png',
      badge: 'assets/icon-192.png',
      dir: data.dir || 'rtl',
      tag: data.tag || 'al-sahm-booking',
      renotify: true,
      vibrate: [150, 80, 150],
      data: { url: data.url || './' }
    }).catch(() => {});
  }
});

// FCM / Web Push Lock-Screen Notifications
self.addEventListener('push', (event) => {
  let payload = {
    title: 'السهم الفضي — إشعار حجز جديد',
    body: 'تم استلام تحديث جديد على طلب الغسيل في دبي.',
    url: './#admin',
    dir: 'rtl'
  };

  if (event.data) {
    try {
      const json = event.data.json();
      const notif = json.notification || json.data || json;
      payload = {
        title: notif.title || payload.title,
        body: notif.body || payload.body,
        url: notif.url || json.data?.url || payload.url,
        dir: notif.dir || payload.dir
      };
    } catch {
      payload.body = event.data.text() || payload.body;
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: 'assets/logo.png',
      badge: 'assets/icon-192.png',
      dir: payload.dir,
      tag: 'al-sahm-push',
      renotify: true,
      vibrate: [200, 100, 200],
      data: { url: payload.url }
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification?.data?.url || './';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) {
          client.navigate(targetUrl).catch(() => {});
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});

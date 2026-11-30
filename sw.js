// ===========================
// ELECTROHUB SERVICE WORKER
// ===========================

const STATIC_CACHE = 'electrohub-static-v5';
const DYNAMIC_CACHE = 'electrohub-dynamic-v5';

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/offline.html',
  '/css/variables.css',
  '/css/reset.css',
  '/css/components.css',
  '/css/layout.css',
  '/css/animations.css',
  '/css/skeletons.css',
  '/css/validation.css',
  '/css/responsive.css',
  '/js/api.js',
  '/js/data.js',
  '/js/store.js',
  '/js/utils.js',
  '/js/validation.js',
  '/js/app.js',
  '/js/pages/home.js',
  '/js/pages/shop.js',
  '/js/pages/product.js',
  '/js/pages/cart.js',
  '/js/pages/checkout.js',
  '/js/pages/wishlist.js',
  '/js/pages/compare.js',
  '/js/pages/auth.js',
  '/js/pages/profile.js',
  '/js/pages/filter-sheet.js',
  '/js/pages/order-tracking.js',
  '/js/pages/admin.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
      .catch(err => console.warn('[SW] Cache install error:', err))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(key => key !== STATIC_CACHE && key !== DYNAMIC_CACHE)
            .map(key => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== 'GET') return;

  // Never serve stale cache for API routes; network first with offline JSON fallback
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request).catch(() =>
        new Response(JSON.stringify({ error: 'Offline' }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        })
      )
    );
    return;
  }

  if (url.origin !== location.origin && !url.hostname.includes('fonts.googleapis.com') && !url.hostname.includes('fonts.gstatic.com')) return;

  if (url.hostname.includes('fonts.googleapis.com') || url.hostname.includes('fonts.gstatic.com')) {
    event.respondWith(
      caches.match(request).then(cached => {
        if (cached) return cached;
        return fetch(request).then(response => {
          const clone = response.clone();
          caches.open(DYNAMIC_CACHE).then(cache => cache.put(request, clone));
          return response;
        });
      })
    );
    return;
  }

  if (request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(
      fetch(request)
        .then(response => {
          const clone = response.clone();
          caches.open(DYNAMIC_CACHE).then(cache => cache.put(request, clone));
          return response;
        })
        .catch(() => caches.match(request).then(cached => cached || caches.match('/offline.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      return (
        cached ||
        fetch(request).then(response => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(STATIC_CACHE).then(cache => cache.put(request, clone));
          }
          return response;
        })
      );
    })
  );
});

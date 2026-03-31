const CACHE = 'f1journal-v1';

const STATIC_ASSETS = [
  './onboarding.html',
  './season.html',
  './race-entry.html',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './assets/constructors/Alpine.jpg',
  './assets/constructors/AstonMartin.jpg',
  './assets/constructors/Audi.jpg',
  './assets/constructors/Cadillac.jpg',
  './assets/constructors/Ferrari.jpg',
  './assets/constructors/Haas.jpg',
  './assets/constructors/Mclaren.jpg',
  './assets/constructors/Mercedes.jpg',
  './assets/constructors/Redbull.jpg',
  './assets/constructors/Sauber.jpg',
  './assets/constructors/VisaCashapp.jpg',
  './assets/constructors/Williams.jpg',
  './assets/drivers/Lindblad.jpeg',
  'https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&display=swap',
];

// Install — cache all static assets
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(STATIC_ASSETS)).then(() => self.skipWaiting())
  );
});

// Activate — clear old caches
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Fetch strategy:
// - OpenF1 API → network first, no cache (live data)
// - Google Fonts/Favicons → cache first
// - Everything else (local files, F1 CDN headshots) → cache first, fall back to network
self.addEventListener('fetch', e => {
  const url = e.request.url;

  // OpenF1 API — always network, skip cache
  if (url.includes('api.openf1.org')) {
    e.respondWith(fetch(e.request).catch(() => new Response('', { status: 503 })));
    return;
  }

  // Cache first for everything else
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(response => {
        // Cache successful GET responses for reuse
        if (e.request.method === 'GET' && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE).then(cache => cache.put(e.request, clone));
        }
        return response;
      }).catch(() => cached || new Response('Offline', { status: 503 }));
    })
  );
});

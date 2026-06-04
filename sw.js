/* ─── Focus PWA — Service Worker ─── */
const CACHE_NAME = 'focus-v1';

/* Resources cached immediately on install */
const PRECACHE = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  'https://unpkg.com/lucide@0.468.0/dist/umd/lucide.js',
  'https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,300;0,14..32,400;0,14..32,500;0,14..32,600;0,14..32,700;1,14..32,400&display=swap',
  'https://accounts.google.com/gsi/client'
];

/* ── Install: pre-cache app shell ── */
self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      /* Use {cache:'reload'} so we always get fresh copies on install */
      Promise.allSettled(
        PRECACHE.map(url =>
          fetch(url, { cache: 'reload' })
            .then(res => res.ok ? cache.put(url, res) : null)
            .catch(() => null)
        )
      )
    )
  );
});

/* ── Activate: clean old caches ── */
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k !== CACHE_NAME)
          .map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

/* ── Fetch: Cache-first for app shell, network-first for APIs ── */
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  /* Always go network for Google OAuth / Drive API calls */
  if (
    url.hostname === 'accounts.google.com' ||
    url.hostname === 'oauth2.googleapis.com' ||
    url.hostname.endsWith('googleapis.com') ||
    url.pathname.startsWith('/token') ||
    url.pathname.startsWith('/drive/v3')
  ) {
    return; /* let the browser handle it normally */
  }

  /* Cache-first strategy for everything else */
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;

      return fetch(event.request)
        .then(response => {
          /* Cache successful GET responses */
          if (
            response.ok &&
            event.request.method === 'GET' &&
            !url.hostname.includes('fonts.gstatic') === false
          ) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(c => c.put(event.request, clone));
          }
          return response;
        })
        .catch(() => {
          /* Offline fallback: return cached index for navigation requests */
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
        });
    })
  );
});

/* ── Background sync message from app ── */
self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

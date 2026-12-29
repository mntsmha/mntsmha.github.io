/* Offline cache for the IT exam page. Scope: /exam/ only. */
const CACHE = 'it-exam-v1';
const ASSETS = ['/exam/', '/exam/index.html', '/exam/manifest.webmanifest', '/exam/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith('/exam/')) return;
  if (e.request.mode === 'navigate') {
    // network first so a new build shows up, cache when offline
    e.respondWith(
      fetch(e.request)
        .then((r) => {
          const copy = r.clone();
          caches.open(CACHE).then((c) => c.put('/exam/index.html', copy));
          return r;
        })
        .catch(() => caches.match('/exam/index.html').then((r) => r || caches.match('/exam/')))
    );
    return;
  }
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});

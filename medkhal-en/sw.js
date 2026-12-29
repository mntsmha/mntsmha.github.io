/* Offline cache for this quiz page. Scope: /medkhal-en/ only. */
const CACHE = 'medkhal-en-v1';
const ASSETS = ['/medkhal-en/', '/medkhal-en/index.html', '/medkhal-en/manifest.webmanifest', '/medkhal-en/icon-512.png'];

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
  if (url.origin !== self.location.origin || !url.pathname.startsWith('/medkhal-en/')) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then((r) => {
          const copy = r.clone();
          caches.open(CACHE).then((c) => c.put('/medkhal-en/index.html', copy));
          return r;
        })
        .catch(() => caches.match('/medkhal-en/index.html').then((r) => r || caches.match('/medkhal-en/')))
    );
    return;
  }
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});

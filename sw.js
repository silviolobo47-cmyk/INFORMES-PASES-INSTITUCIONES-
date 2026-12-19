const V = 'informe-pases-v1';
const FILES = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'xlsx.full.min.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Responde desde el caché (funciona sin internet) y actualiza en segundo plano.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(cached => {
      const red = fetch(e.request).then(res => {
        if (res && res.ok) {
          const copia = res.clone();
          caches.open(V).then(c => c.put(e.request, copia));
        }
        return res;
      }).catch(() => cached || caches.match('index.html'));
      return cached || red;
    })
  );
});

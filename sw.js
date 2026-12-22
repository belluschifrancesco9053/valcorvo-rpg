const CACHE_NAME = 'kharven-v1-0-assets';
const STATIC_ASSETS = [
  './assets/intro_bg.jpg',
  './assets/relics_table.jpg'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => Promise.allSettled(STATIC_ASSETS.map(u => c.add(u)))));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = e.request.url;
  // Always hit network first for HTML, JS, CSS, JSON so updates never get stuck in old cache!
  if (/\.(html|js|css|json)(\?.*)?$/i.test(url) || url.endsWith('/')) {
    e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
    return;
  }
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      if (r && r.status === 200) {
        const cl = r.clone();
        caches.open(CACHE_NAME).then(c => c.put(e.request, cl)).catch(() => {});
      }
      return r;
    }))
  );
});

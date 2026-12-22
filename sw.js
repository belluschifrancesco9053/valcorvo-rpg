const CACHE_NAME = 'valcorvo-cathedral-v8-0';
const CORE_ASSETS = [
  './',
  './index.html',
  './app.webmanifest',
  './icon.svg',
  './manifest.json',
  './catalog.json',
  './assets/intro_bg.jpg',
  './assets/relics_table.jpg',
  './chapters/ch1.json',
  './chapters/ch2.json',
  './chapters/ch3.json',
  './chapters/ch4.json',
  './chapters/ch5.json',
  './chapters/ch6.json',
  './chapters/ch7.json',
  './chapters/ch8.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(CORE_ASSETS.map((url) => cache.add(url)))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((resp) => {
        if (resp && resp.status === 200) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return resp;
      })
      .catch(() => caches.match(event.request))
  );
});

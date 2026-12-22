const CACHE_NAME = 'kharven-obsidian-v9-3';
const CORE = [
  './',
  './index.html',
  './style.css',
  './audio.js',
  './engine.js',
  './data/catalog.json',
  './data/story_ch1.json',
  './assets/intro_bg.jpg',
  './assets/relics_table.jpg'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => Promise.allSettled(CORE.map(u => c.add(u)))));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r && r.status === 200) {
        const cl = r.clone();
        caches.open(CACHE_NAME).then(c => c.put(e.request, cl)).catch(() => {});
      }
      return r;
    }).catch(() => caches.match(e.request))
  );
});

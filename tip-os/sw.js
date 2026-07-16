const CACHE_NAME = 'tip-os-v2-3-5-pwa';
const ASSETS = [
  './',
  './index.html',
  './game.html',
  './library.html',
  './game.css',
  './game.js',
  './tip-lesson-ui.js',
  './pwa-register.js',
  './manifest.json',
  './data/tip-intelligence-engine.js',
  './data/tip-curriculum-v1.js',
  './tip-logo.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)).catch(() => {});
      return response;
    }).catch(() => caches.match('./game.html')))
  );
});

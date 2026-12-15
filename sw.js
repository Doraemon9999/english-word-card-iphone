const CACHE = 'english-word-card-v1.1.1';
const ASSETS = [
  './', './index.html', './styles.css', './app.js', './words.js',
  './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png',
  './vendor/pdf-lib.min.js', './vendor/fontkit.umd.min.js',
  './fonts/NotoSansJP-subset.ttf', './fonts/NotoSansJP-PrintBold.ttf'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
      if (response.ok) caches.open(CACHE).then(cache => cache.put(event.request, response.clone()));
      return response;
    }).catch(() => event.request.mode === 'navigate' ? caches.match('./index.html') : Promise.reject()))
  );
});

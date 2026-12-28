// Service worker: network-first with HTTP-cache bypass, cache fallback for offline.
// Rules:
//   - Bump CACHE on EVERY web change ('glow-vN').
//   - List EVERY file the app needs offline in ASSETS.
const CACHE = 'glow-v8';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './fonts.css',
  './app.js',
  './data-plan.js',
  './data-meals.js',
  './data-vision.js',
  './data-quotes.js',
  './data-motiv.js',
  './manifest.webmanifest',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './og.png',
  './motiv/01-glow-up.jpg',
  './motiv/02-disciplina.jpg',
  './motiv/03-voda.jpg',
  './motiv/04-jedlo.jpg',
  './motiv/05-konzistencia.jpg',
  './motiv/06-silnejsia.jpg',
  './motiv/07-oddych.jpg',
  './motiv/08-dnes-pre-seba.jpg',
  './motiv/09-that-girl-era.jpg',
  './fonts/fraunces-normal-latin.woff2',
  './fonts/fraunces-normal-latin-ext.woff2',
  './fonts/fraunces-italic-latin.woff2',
  './fonts/fraunces-italic-latin-ext.woff2',
  './fonts/dmsans-normal-latin.woff2',
  './fonts/dmsans-normal-latin-ext.woff2'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      // cache: 'reload' bypasses the GitHub Pages 10-min HTTP cache
      .then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const req = e.request;
  e.respondWith(
    fetch(req, { cache: 'no-store' })
      .then(resp => {
        if (resp && resp.ok && resp.type === 'basic') {
          const copy = resp.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        }
        return resp;
      })
      .catch(() =>
        caches.match(req).then(hit => hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined))
      )
  );
});

// Service worker: network-first with HTTP-cache bypass, cache fallback for offline.
// Rules:
//   - Bump CACHE on EVERY web change ('glow-vN').
//   - List EVERY file the app needs offline in ASSETS.
const CACHE = 'glow-v10';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './fonts.css',
  './app.js',
  './data-plan.js',
  './data-exercise-media.js',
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
  './jedlo/b1.jpg',
  './jedlo/b2.jpg',
  './jedlo/b3.jpg',
  './jedlo/b4.jpg',
  './jedlo/b5.jpg',
  './jedlo/b6.jpg',
  './jedlo/m1.jpg',
  './jedlo/m10.jpg',
  './jedlo/m11.jpg',
  './jedlo/m12.jpg',
  './jedlo/m2.jpg',
  './jedlo/m3.jpg',
  './jedlo/m4.jpg',
  './jedlo/m5.jpg',
  './jedlo/m6.jpg',
  './jedlo/m7.jpg',
  './jedlo/m8.jpg',
  './jedlo/m9.jpg',
  './jedlo/s1.jpg',
  './jedlo/s2.jpg',
  './jedlo/s3.jpg',
  './jedlo/s4.jpg',
  './jedlo/s5.jpg',
  './jedlo/t-b1.jpg',
  './jedlo/t-b2.jpg',
  './jedlo/t-b3.jpg',
  './jedlo/t-b4.jpg',
  './jedlo/t-b5.jpg',
  './jedlo/t-b6.jpg',
  './jedlo/t-m1.jpg',
  './jedlo/t-m10.jpg',
  './jedlo/t-m11.jpg',
  './jedlo/t-m12.jpg',
  './jedlo/t-m2.jpg',
  './jedlo/t-m3.jpg',
  './jedlo/t-m4.jpg',
  './jedlo/t-m5.jpg',
  './jedlo/t-m6.jpg',
  './jedlo/t-m7.jpg',
  './jedlo/t-m8.jpg',
  './jedlo/t-m9.jpg',
  './jedlo/t-s1.jpg',
  './jedlo/t-s2.jpg',
  './jedlo/t-s3.jpg',
  './jedlo/t-s4.jpg',
  './jedlo/t-s5.jpg',
  './cviky/abduct-1.jpg',
  './cviky/abduct-2.jpg',
  './cviky/bird-dog-1.svg',
  './cviky/bird-dog-2.svg',
  './cviky/bridge-1.jpg',
  './cviky/bridge-2.jpg',
  './cviky/calf-stretch-1.jpg',
  './cviky/calf-stretch-2.jpg',
  './cviky/cat-cow-1.jpg',
  './cviky/cat-cow-2.jpg',
  './cviky/chest-press-1.jpg',
  './cviky/chest-press-2.jpg',
  './cviky/child-pose-1.jpg',
  './cviky/child-pose-2.jpg',
  './cviky/cooldown-stretch-1.jpg',
  './cviky/cooldown-stretch-2.jpg',
  './cviky/dead-bug-1.jpg',
  './cviky/dead-bug-2.jpg',
  './cviky/doorway-chest-1.jpg',
  './cviky/doorway-chest-2.jpg',
  './cviky/goblet-1.jpg',
  './cviky/goblet-2.jpg',
  './cviky/hip-adduct-1.jpg',
  './cviky/hip-adduct-2.jpg',
  './cviky/hip-flexor-1.jpg',
  './cviky/hip-flexor-2.jpg',
  './cviky/hip-thrust-1.jpg',
  './cviky/hip-thrust-2.jpg',
  './cviky/lateral-raise-1.jpg',
  './cviky/lateral-raise-2.jpg',
  './cviky/leg-press-1.jpg',
  './cviky/leg-press-2.jpg',
  './cviky/lunge-1.jpg',
  './cviky/lunge-2.jpg',
  './cviky/plank-1.jpg',
  './cviky/plank-2.jpg',
  './cviky/pull-through-1.jpg',
  './cviky/pull-through-2.jpg',
  './cviky/pulldown-1.jpg',
  './cviky/pulldown-2.jpg',
  './cviky/rdl-1.jpg',
  './cviky/rdl-2.jpg',
  './cviky/row-1.jpg',
  './cviky/row-2.jpg',
  './cviky/seated-hamstring-1.jpg',
  './cviky/seated-hamstring-2.jpg',
  './cviky/shoulder-press-1.jpg',
  './cviky/shoulder-press-2.jpg',
  './cviky/side-leg-1.svg',
  './cviky/side-leg-2.svg',
  './cviky/side-plank-1.jpg',
  './cviky/side-plank-2.jpg',
  './cviky/skolka-1.svg',
  './cviky/skolka-2.svg',
  './cviky/treadmill-1.jpg',
  './cviky/treadmill-2.jpg',
  './cviky/walk-outdoor.jpg',
  './fonts/dmsans-normal-latin-ext.woff2',
  './fonts/dmsans-normal-latin.woff2',
  './fonts/fraunces-italic-latin-ext.woff2',
  './fonts/fraunces-italic-latin.woff2',
  './fonts/fraunces-normal-latin-ext.woff2',
  './fonts/fraunces-normal-latin.woff2'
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

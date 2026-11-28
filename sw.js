/* ============================================
   SERVICE WORKER — Chants d'Espérance v8
   ============================================ */

const V = 'chantesperance-v8';

const FILES = [
  './',
  './index.html',
  './app.css',
  './app.js',
  './songs.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

/* ---------- INSTALLATION ---------- */
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(V)
      .then(c => c.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});

/* ---------- ACTIVATION ---------- */
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== V).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

/* ---------- FETCH ---------- */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;

  // Ne pas intercepter les requêtes non-http (blob:, data:, etc.)
  const url = new URL(e.request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  e.respondWith(
    caches.match(e.request, { ignoreSearch: true })
      .then(r => r || fetch(e.request).catch(() => caches.match('./index.html')))
  );
});

/* ---------- MESSAGE (pour forcer la mise à jour) ---------- */
self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

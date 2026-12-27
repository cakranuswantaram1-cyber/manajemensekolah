// Network-first: selalu ambil versi terbaru, cache hanya dipakai saat offline.
const CACHE = 'sim-sekolah-v3';
const ASSETS = ['./', './index.html', './manifest.json', './logo.jpg', './icons/icon-192.png', './icons/icon-512.png'];
const LUAR = ['www.gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(n => n.startsWith('sim-sekolah-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const sendiri = url.origin === location.origin;
  if (e.request.method !== 'GET' || (!sendiri && !LUAR.includes(url.hostname))) return;
  e.respondWith(
    fetch(e.request, sendiri ? { cache: 'no-cache' } : undefined)
      .then(res => {
        if (res.ok) { const salin = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, salin))); }
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || Response.error()))
  );
});

// Keeps the games working offline once they have been opened one time.
const C = 'little-learners-v25';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png', 'vendor/hanzi-writer.min.js', 'art.js', 'art2.js', 'worlds.js', 'audio/test-en.m4a',
  'vendor/hanzi/u4e00.json', 'vendor/hanzi/u4e03.json', 'vendor/hanzi/u4e09.json', 'vendor/hanzi/u4e0a.json', 'vendor/hanzi/u4e0b.json', 'vendor/hanzi/u4e2d.json', 'vendor/hanzi/u4e5d.json', 'vendor/hanzi/u4e8c.json', 'vendor/hanzi/u4e94.json', 'vendor/hanzi/u4eba.json', 'vendor/hanzi/u516b.json', 'vendor/hanzi/u516d.json', 'vendor/hanzi/u5341.json', 'vendor/hanzi/u53e3.json', 'vendor/hanzi/u56db.json', 'vendor/hanzi/u5927.json', 'vendor/hanzi/u5929.json', 'vendor/hanzi/u5973.json', 'vendor/hanzi/u5b50.json', 'vendor/hanzi/u5c0f.json', 'vendor/hanzi/u5c71.json', 'vendor/hanzi/u5fc3.json', 'vendor/hanzi/u624b.json', 'vendor/hanzi/u65e5.json', 'vendor/hanzi/u6708.json', 'vendor/hanzi/u6728.json', 'vendor/hanzi/u6c34.json', 'vendor/hanzi/u706b.json', 'vendor/hanzi/u725b.json', 'vendor/hanzi/u7530.json', 'vendor/hanzi/u76ee.json', 'vendor/hanzi/u77f3.json'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});

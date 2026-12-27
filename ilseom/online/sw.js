// 인터넷이 되면 항상 새 파일을 받고, 안 될 때만 저장해 둔 파일을 쓴다.
const BOX = 'ilseom-online';
const FILES = ['./', 'peerjs.min.js', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(BOX).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' })))));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  url.search = '';
  e.respondWith((async () => {
    const box = await caches.open(BOX);
    try {
      const res = await fetch(url.href, { cache: 'no-cache' });
      if (res.ok) e.waitUntil(box.put(url.href, res.clone()));
      return res;
    } catch (err) {
      const old = await box.match(url.href);
      if (old) return old;
      throw err;
    }
  })());
});

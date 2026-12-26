// Netz zuerst, damit Updates sofort ankommen; ohne Netz aus dem Speicher.
const C = 'ninja-v1';
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(['./','index.html','game.js','manifest.webmanifest','icon-192.png','icon-512.png']))));
self.addEventListener('fetch', e => {
  if(e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); return r; })
    .catch(() => caches.match(e.request)));
});

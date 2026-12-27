// Netz zuerst, damit Updates sofort ankommen; ohne Netz aus dem Speicher.
const C = 'ninja-v6';
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(['./','index.html','levels.js','art.js','arcade.js','sound.js','worlds.js','worlds2.js','main.js','manifest.webmanifest','icon-192.png','icon-512.png']))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('ninja-') && n !== C).map(n => caches.delete(n))))));
self.addEventListener('fetch', e => {
  if(e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request, {cache:'no-cache'}).then(r => { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); return r; })
    .catch(() => caches.match(e.request)));
});

/* Guarda la app en la tablet para que funcione sin internet.
   Al publicar cambios, sube el número de VERSION. */
const VERSION = 'aventura-v1';
const ARCHIVOS = ['./', 'index.html', 'css/style.css', 'js/core.js', 'js/irina.js', 'js/thiago.js', 'js/juntos.js', 'js/main.js',
  'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(resp => {
    const copia = resp.clone(); caches.open(VERSION).then(c => c.put(e.request, copia)); return resp;
  }).catch(() => caches.match('index.html'))));
});

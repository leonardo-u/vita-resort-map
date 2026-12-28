// Tutto resta sul telefono: la mappa funziona anche senza rete. Cambia VER a ogni modifica.
const VER = 'resort-v23';
const FILE = ['./', 'index.html', 'app.js', 'nav.js', 'gps.js', 'lingua.js', 'voce.js', 'dati.js', 'maplibre-gl.js', 'maplibre-gl.css', 'manifest.webmanifest', 'icona-192.png', 'icona-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VER).then(c => c.addAll(FILE.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('resort-') && x !== VER).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method === 'GET') e.respondWith(caches.open(VER).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});

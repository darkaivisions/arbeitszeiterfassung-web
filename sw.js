// Offline-Cache: Die App startet sofort aus dem Cache; eine neue Version wird im Hintergrund geladen
// und ist beim nächsten Start aktiv. Deine Daten liegen NICHT hier, sondern in der Datenbank des Browsers.
const CACHE = 'arbeitszeit-v1';
const FILES = ['./', './index.html', './manifest.webmanifest', './apple-touch-icon.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  // Nur eigene Dateien – Anfragen an andere Server (z. B. Schulferien-Aktualisierung) bleiben unberührt
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const key = req.mode === 'navigate' ? './index.html' : req;
  const update = caches.open(CACHE).then((c) =>
    fetch(req, { cache: 'no-cache' }).then((res) => {
      if (res.ok) c.put(key, res.clone());
      return res;
    }),
  );
  e.respondWith(caches.match(key, { ignoreSearch: true }).then((hit) => hit || update));
  e.waitUntil(update.catch(() => {}));
});

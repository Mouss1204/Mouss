// ===== MOUSS — Beauté du Monde : SERVICE WORKER =====
// Change la version à chaque mise à jour de l'appli (mouss-v2, mouss-v3...)
const VERSION = 'mouss-v20';

// Fichiers fixes uniquement : aucune donnée personnelle
const FICHIERS = [
  './index.html',
  './conditions.html',
  './config.js',
  './live.js',
  './langues.js',
  './pro.js',
  './client.js',
  './messages.js',
  './admin.js',
  './photos.js',
  './verif.js',
  './portemonnaie.js',
  './notifs.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png'
];

// Installation : on garde les fichiers de l'appli (un fichier absent ne bloque rien)
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(VERSION).then(cache =>
      Promise.allSettled(FICHIERS.map(f => cache.add(f)))
    )
  );
  self.skipWaiting();
});

// Activation : suppression des anciennes versions
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cles =>
      Promise.all(cles.filter(c => c !== VERSION).map(c => caches.delete(c)))
    )
  );
  self.clients.claim();
});

// Requêtes
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Supabase, polices, bibliothèques externes : jamais en cache
  if (url.origin !== self.location.origin) return;

  // Pages : Internet d'abord ; hors ligne -> coquille vide de l'appli
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).catch(() => caches.match('./index.html')));
    return;
  }

  // Fichiers de l'appli : Internet d'abord, cache seulement si hors ligne
  const chemin = './' + url.pathname.split('/').pop();
  if (!FICHIERS.includes(chemin)) return;

  event.respondWith(
    fetch(req)
      .then(rep => {
        if (rep.ok) {
          const copie = rep.clone();
          caches.open(VERSION).then(c => c.put(chemin, copie));
        }
        return rep;
      })
      .catch(() => caches.match(chemin))
  );
});

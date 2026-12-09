// ===== MOUSS — Beauté du Monde : SERVICE WORKER =====
// Change la version à chaque mise à jour de l'appli (mouss-v2, mouss-v3...)
// et mets à jour version.json (même numéro, date du jour) : les appareils sont prévenus.
const VERSION = 'mouss-v27';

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
  './portemonnaie.js', './plus.js',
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
      Promise.all(cles.filter(c => c !== VERSION && c !== 'mouss-externes').map(c => caches.delete(c)))
    )
  );
  self.clients.claim();
});

// Réseau d'abord, mais si le réseau est trop lent (3 s), on sert la copie gardée
function reseauRapide(req, cle) {
  return new Promise(resolve => {
    let fini = false;
    const minuteur = setTimeout(async () => {
      const copie = await caches.match(cle);
      if (copie && !fini) { fini = true; resolve(copie); }
    }, 3000);
    fetch(req.mode === 'navigate' ? req.url : req, { cache: 'no-cache' }).then(rep => {
      if (rep.ok) { const c = rep.clone(); caches.open(VERSION).then(x => x.put(cle, c)); }
      if (!fini) { fini = true; clearTimeout(minuteur); resolve(rep); }
    }).catch(async () => {
      const copie = await caches.match(cle);
      if (!fini) { fini = true; clearTimeout(minuteur); resolve(copie || Response.error()); }
    });
  });
}

// Requêtes
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Bibliothèque Supabase et polices : copie gardée servie tout de suite, mise à jour en fond
  if (url.href.startsWith('https://cdn.jsdelivr.net/npm/@supabase/') ||
      url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(caches.open('mouss-externes').then(async c => {
      const copie = await c.match(req);
      const frais = fetch(req).then(rep => { if (rep.ok || rep.type === 'opaque') c.put(req, rep.clone()); return rep; }).catch(() => copie);
      return copie || frais;
    }));
    return;
  }

  // Données Supabase et autres sites : jamais en cache
  if (url.origin !== self.location.origin) return;

  // Pages : Internet d'abord ; hors ligne ou trop lent -> copie de l'appli
  if (req.mode === 'navigate') {
    event.respondWith(reseauRapide(req, './index.html'));
    return;
  }

  // Fichiers de l'appli : Internet d'abord, cache seulement si hors ligne
  const chemin = './' + url.pathname.split('/').pop();
  if (!FICHIERS.includes(chemin)) return;

  event.respondWith(reseauRapide(req, chemin));
});

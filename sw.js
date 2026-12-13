// ===== MOUSS — Beauté du Monde : SERVICE WORKER =====
// Change la version à chaque mise à jour de l'appli (mouss-v2, mouss-v3...)
// et mets à jour version.json (même numéro, date du jour) : les appareils sont prévenus.
const VERSION = 'mouss-v60';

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

// Une page redirigée par l'hébergeur (ex. conditions.html → conditions) ne peut pas être
// rendue telle quelle par le navigateur (« site inaccessible ») : on en refait une réponse propre
function propre(rep) {
  if (!rep || !rep.redirected) return rep;
  return rep.blob().then(corps => new Response(corps, { status: rep.status, statusText: rep.statusText, headers: rep.headers }));
}

// Réseau d'abord, mais si le réseau est trop lent (3 s), on sert la copie gardée
function reseauRapide(req, cle) {
  return new Promise(resolve => {
    let fini = false;
    const minuteur = setTimeout(async () => {
      const copie = await propre(await caches.match(cle));
      if (copie && !fini) { fini = true; resolve(copie); }
    }, 3000);
    fetch(req.mode === 'navigate' ? req.url : req, { cache: 'no-cache' }).then(propre).then(rep => {
      // on ne garde comme copie hors ligne que la page de l'appli (jamais une autre page à la place)
      if (rep.ok && (req.mode !== 'navigate' || cle === './index.html' && /\/(index\.html)?$/.test(new URL(req.url).pathname))) {
        const c = rep.clone(); caches.open(VERSION).then(x => x.put(cle, c));
      }
      if (!fini) { fini = true; clearTimeout(minuteur); resolve(rep); }
    }).catch(async () => {
      const copie = await propre(await caches.match(cle));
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

// ---------- Notifications sur le téléphone, même appli fermée ----------
self.addEventListener('push', event => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) { d = { titre: 'Mouss', texte: event.data ? event.data.text() : '' }; }
  event.waitUntil(self.registration.showNotification(d.titre || 'Mouss', {
    body: d.texte || '',
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: d.id ? 'mouss-' + d.id : undefined,
    data: { url: './index.html' },
    vibrate: [120, 60, 120]
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const fenetres = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const f of fenetres) {
      if ('focus' in f) { f.postMessage({ type: 'notif-ouverte' }); return f.focus(); }
    }
    return self.clients.openWindow((event.notification.data && event.notification.data.url) || './index.html');
  })());
});

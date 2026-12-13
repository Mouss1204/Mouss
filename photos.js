// ===== MOUSS — Beauté du Monde : PHOTOS =====
// Photo de profil des pros, galerie de réalisations (8 max), modération admin.
// Les photos sont réduites sur le téléphone avant l'envoi (rapide en 4G, peu de stockage).

document.head.insertAdjacentHTML('beforeend', `<style>
.avatar{width:56px;height:56px;border-radius:50%;object-fit:cover;border:1px solid var(--or);flex:none;background:var(--noir3)}
.avatar.grand{width:110px;height:110px}
.avatarVide{display:flex;align-items:center;justify-content:center;font-family:'Playfair Display',serif;color:var(--or);font-size:1.4rem}
.avatar.grand.avatarVide{font-size:2.6rem}
.galerie{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:10px 0}
.galerie figure{margin:0;position:relative;aspect-ratio:1;background:var(--noir3);overflow:hidden}
.galerie img{width:100%;height:100%;object-fit:cover;display:block;cursor:pointer}
.galerie .suppr{position:absolute;top:4px;right:4px;background:rgba(0,0,0,.75);color:#fff;border:none;width:30px;height:30px;font-size:.9rem;cursor:pointer}
.boutonFichier{display:block;text-align:center;border:1px dashed var(--or);color:var(--or);padding:14px;margin:10px 0;cursor:pointer;text-transform:none;letter-spacing:0;opacity:1;font-size:.95rem}
.boutonFichier input{display:none}
.visionneuse{position:fixed;inset:0;background:rgba(0,0,0,.94);display:flex;align-items:center;justify-content:center;z-index:999;padding:16px}
.visionneuse img{max-width:100%;max-height:100%;object-fit:contain}
.visionneuse button{position:absolute;top:14px;right:14px;background:none;border:1px solid var(--or);color:var(--or);width:44px;height:44px;font-size:1.2rem}
</style>`);

let PHOTOS_MAX = 8; // 20 pour les pros Premium

// ---------- Outils ----------
// Lecture robuste : grandes photos (108 Mpx), format HEIC/HEIF des Samsung et iPhone
function estHeic(f) {
  return /hei[cf]/i.test(f.type || '') || /\.hei[cf]$/i.test(f.name || '');
}
let _heicPret = null;
function chargerHeic() {
  if (!_heicPret) {
    _heicPret = new Promise((ok, ko) => {
      const sc = document.createElement('script');
      sc.src = 'https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js';
      sc.onload = () => ok(window.heic2any);
      sc.onerror = () => { _heicPret = null; ko(new Error('Format HEIC impossible à lire.')); };
      document.head.appendChild(sc);
    });
  }
  return _heicPret;
}
function lireParImage(source) {
  return new Promise((ok, ko) => {
    const img = new Image();
    const url = URL.createObjectURL(source);
    img.onload = () => { URL.revokeObjectURL(url); ok(img); };
    img.onerror = () => { URL.revokeObjectURL(url); ko(new Error('illisible')); };
    img.src = url;
  });
}
const SAFARI = /Safari/i.test(navigator.userAgent) && !/Chrome|CriOS|Chromium|Android|FxiOS|EdgiOS/i.test(navigator.userAgent);

async function decoderPhoto(fichier, cote) {
  // iPhone / Safari : la lecture classique gère le mieux l'orientation des photos
  if (SAFARI) {
    try { return await lireParImage(fichier); } catch (e) {}
  }
  // 1) Décodage déjà réduit (économise la mémoire sur les très grandes photos)
  if (window.createImageBitmap && !SAFARI) {
    try { return await createImageBitmap(fichier, { resizeWidth: cote * 2, resizeQuality: 'high', imageOrientation: 'from-image' }); } catch (e) {}
    try { return await createImageBitmap(fichier, { imageOrientation: 'from-image' }); } catch (e) {}
  }
  // 2) Lecture classique
  try { return await lireParImage(fichier); } catch (e) {}
  // 3) Photo HEIC/HEIF : conversion en JPEG
  if (estHeic(fichier) || !fichier.type) {
    const heic2any = await chargerHeic();
    const jpeg = await heic2any({ blob: fichier, toType: 'image/jpeg', quality: 0.9 });
    return decoderPhoto(Array.isArray(jpeg) ? jpeg[0] : jpeg, cote);
  }
  throw new Error('illisible');
}
// Copie le contenu de la photo en mémoire. Les photos du cloud (Google Photos)
// arrivent parfois en retard : on réessaie plusieurs fois, avec plusieurs méthodes.
function _lireParReader(f) {
  return new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ko(r.error); r.readAsArrayBuffer(f); });
}
async function copierFichier(fichier) {
  const attentes = [0, 500, 1200, 2500, 4000];
  let derniere;
  for (const ms of attentes) {
    if (ms) await new Promise(r => setTimeout(r, ms));
    for (const lire of [f => f.arrayBuffer(), _lireParReader, f => new Response(f).arrayBuffer()]) {
      try {
        const buf = await lire(fichier);
        if (buf && buf.byteLength) return new Blob([buf], { type: fichier.type || 'image/jpeg' });
      } catch (e) { derniere = e; }
    }
  }
  throw derniere || new Error('inaccessible');
}

// Lit la photo UNE seule fois (sur Android, certains fichiers ne se lisent qu'une fois)
async function ouvrirPhoto(fichier, cote) {
  if (!fichier || (fichier.type && !/^image\//.test(fichier.type) && !estHeic(fichier))) throw new Error('Choisis une image (photo).');
  const mo = (fichier.size / 1048576).toFixed(1).replace('.', ',');
  const quoi = `${fichier.type || 'format inconnu'}, ${mo} Mo`;
  let copie = fichier._copie;
  if (!copie) {
    try {
      copie = await copierFichier(fichier);
    } catch (e) {
      // Dernier essai : décoder directement le fichier sans le copier
      try { return await decoderPhoto(fichier, cote); } catch (e2) {}
      throw new Error(`Photo inaccessible (${quoi}). Si elle est dans Google Photos (cloud), télécharge-la d'abord sur ton téléphone, puis réessaie.`);
    }
  }
  try {
    return await decoderPhoto(copie, cote);
  } catch (e) {
    throw new Error(`Photo illisible (${quoi}). Essaie une autre photo ou une capture d'écran.`);
  }
}

function versJpeg(img, cote, qualite) {
  const w0 = img.width || img.naturalWidth, h0 = img.height || img.naturalHeight;
  const r = Math.min(1, cote / Math.max(w0, h0));
  const w = Math.max(1, Math.round(w0 * r)), h = Math.max(1, Math.round(h0 * r));
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  c.getContext('2d').drawImage(img, 0, 0, w, h);
  return new Promise((ok, ko) => c.toBlob(b => b ? ok(b) : ko(new Error('Photo illisible.')), 'image/jpeg', qualite || 0.78));
}

async function reduirePhoto(fichier, cote, qualite) {
  const img = await ouvrirPhoto(fichier, cote);
  try { return await versJpeg(img, cote, qualite); } finally { if (img.close) img.close(); }
}

// Envoie une photo réduite (le fichier d'origine ne quitte jamais le téléphone)
async function envoyerFichier(blob, chemin) {
  const { error } = await db.storage.from('photos').upload(chemin, blob, { contentType: 'image/jpeg', cacheControl: '31536000' });
  if (error) throw error;
  return db.storage.from('photos').getPublicUrl(chemin).data.publicUrl;
}

async function envoyerPhoto(fichier, cote, dossier, avecMini) {
  const base = `${etat.profil.id}/${dossier}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const img = await ouvrirPhoto(fichier, cote);
  let grand, petit, score = null;
  try {
    // Détection automatique de nudité avant tout envoi
    const s = await analyserNudite(img);
    if (s) {
      score = Math.round(Math.max(s.Porn || 0, s.Hentai || 0, (s.Sexy || 0) * 0.6) * 100) / 100;
      if ((s.Porn || 0) + (s.Hentai || 0) >= 0.5 || (s.Sexy || 0) >= 0.85) {
        db.rpc('verifier_texte', { p_texte: '[photo refusée automatiquement]', p_contexte: 'photo' }).then(() => {}, () => {});
        throw new Error("Photo refusée : contenu inapproprié détecté (nudité). Seules les photos de ton visage et de ton travail (coiffure, ongles, cils, maquillage) sont acceptées.");
      }
    }
    grand = await versJpeg(img, cote, 0.75);
    if (avecMini) petit = await versJpeg(img, 400, 0.7);
  } finally { if (img.close) img.close(); }
  const chemin = base + '.jpg';
  if (!avecMini) return { chemin, url: await envoyerFichier(grand, chemin), score_nsfw: score };
  const chemin_mini = base + '-mini.jpg';
  // Les deux envois partent en même temps : plus rapide
  const [a, b] = await Promise.allSettled([envoyerFichier(grand, chemin), envoyerFichier(petit, chemin_mini)]);
  if (a.status === 'fulfilled' && b.status === 'fulfilled') return { chemin, url: a.value, chemin_mini, url_mini: b.value, score_nsfw: score };
  db.storage.from('photos').remove([chemin, chemin_mini]);
  throw (a.status === 'rejected' ? a.reason : b.reason);
}

// ---------- Détection de nudité sur le téléphone (modèle NSFWJS, chargé seulement à l'envoi d'une photo) ----------
let _modeleNsfw = null;
function chargerScript(src) {
  return new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
}
async function modeleNsfw() {
  if (_modeleNsfw) return _modeleNsfw;
  if (!window.tf) await chargerScript('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4/dist/tf.min.js');
  if (!window.nsfwjs) await chargerScript('https://cdn.jsdelivr.net/npm/nsfwjs@4.4.0/dist/browser/nsfwjs.min.js');
  _modeleNsfw = await window.nsfwjs.load();
  return _modeleNsfw;
}
async function analyserNudite(img) {
  try {
    const m = await Promise.race([modeleNsfw(), new Promise((_, ko) => setTimeout(() => ko(new Error('délai')), 25000))]);
    const c = document.createElement('canvas');
    c.width = c.height = 224;
    c.getContext('2d').drawImage(img, 0, 0, 224, 224);
    const res = await m.classify(c);
    const s = {};
    res.forEach(x => { s[x.className] = x.probability; });
    return s;
  } catch (e) {
    console.warn('Analyse photo indisponible : validation manuelle seulement', e);
    return null; // la photo reste de toute façon en attente de validation par l'équipe
  }
}

function cheminsDe(p) {
  return [p.chemin, p.chemin_mini].filter(Boolean);
}

function cheminDepuisUrl(url) {
  const i = (url || '').indexOf('/photos/');
  return i < 0 ? null : decodeURIComponent(url.slice(i + 8).split('?')[0]);
}

function avatarHtml(url, nom, grand) {
  const cls = 'avatar' + (grand ? ' grand' : '');
  if (url) return `<img class="${cls}" src="${esc(url)}" alt="" loading="lazy">`;
  return `<div class="${cls} avatarVide">${esc(((nom || 'M').trim()[0] || 'M').toUpperCase())}</div>`;
}

function galerieHtml(photos, suppression) {
  if (!photos || !photos.length) return '';
  return `<div class="galerie">${photos.map(p => `
    <figure>
      <img src="${esc(p.url_mini || p.url)}" alt="" loading="lazy" onclick="voirPhoto('${esc(p.url)}')" ${p.statut === 'en_attente' ? 'style="opacity:.45"' : ''}>
      ${p.statut === 'en_attente' ? '<span style="position:absolute;left:0;right:0;bottom:0;background:rgba(0,0,0,.75);color:var(--or);font-size:.65rem;text-align:center;padding:3px">⏳ En attente de validation</span>' : ''}
      ${suppression ? `<button class="suppr" title="Supprimer" onclick="${suppression}(${p.id})">✕</button>` : ''}
    </figure>`).join('')}</div>`;
}

function voirPhoto(url) {
  const d = document.createElement('div');
  d.className = 'visionneuse';
  // Photo d'un autre compte : on peut la signaler (2 signalements = photo cachée et vérifiée par l'équipe)
  const moi = etat && etat.profil ? etat.profil.id : null;
  const autre = moi && !String(url).includes('/photos/' + moi + '/');
  d.innerHTML = `<img src="${esc(url)}" alt=""><button aria-label="Fermer">✕</button>`
    + (autre ? `<button class="signalerPhoto" style="position:absolute;left:50%;bottom:22px;transform:translateX(-50%);top:auto;right:auto;width:auto;height:auto;padding:8px 16px;border-radius:20px;font-size:.85rem">⚑ Signaler cette photo</button>` : '');
  d.onclick = () => d.remove();
  const b = d.querySelector('.signalerPhoto');
  if (b) b.onclick = async (e) => {
    e.stopPropagation();
    if (!confirm('Signaler cette photo à l\'équipe Mouss (nudité, violence, contenu choquant ou sans rapport) ?')) return;
    const { data, error } = await db.rpc('signaler_photo', { p_url: url });
    if (error) return alert(traduire(error));
    alert(data === 'cachee' ? 'Merci ✓ La photo est cachée en attendant la vérification de l\'équipe.' : 'Merci ✓ L\'équipe Mouss va vérifier cette photo.');
    d.remove();
  };
  document.body.appendChild(d);
}

// ---------- ESPACE PRO : mes photos ----------
async function proPhotos() {
  chargement();
  const [{ data, error }, ab] = await Promise.all([
    db.from('galerie').select('*').eq('pro_id', etat.profil.id).order('created_at', { ascending: false }),
    db.from('abonnements_pro').select('premium_jusqu').eq('pro_id', etat.profil.id).maybeSingle()
  ]);
  if (error) return erreurEcran(error);
  PHOTOS_MAX = ab && ab.data && ab.data.premium_jusqu && new Date(ab.data.premium_jusqu) > new Date() ? 20 : 8;
  window._mesPhotos = data;
  const p = etat.profil;
  afficher(`
    <button class="lien" style="margin:0 0 12px" onclick="proPlanning()">← Planning</button>
    <h2>Mes photos</h2>

    <div class="jour">Photo de profil</div>
    <div style="display:flex;gap:16px;align-items:center">
      ${avatarHtml(p.photo_url, p.nom, true)}
      <div style="flex:1">
        <p class="doux" style="font-size:.85rem">Une photo nette de ton visage, souriante, en bonne lumière. Les clientes la voient quand elles choisissent leur coiffeur.</p>
        ${p.photo_attente ? `<p class="orange" style="font-size:.8rem;margin-top:6px">⏳ Nouvelle photo envoyée, en attente de validation par l'équipe Mouss.</p>` : ''}
        ${p.photo_url || p.photo_attente ? `<button class="lien" style="color:var(--rouge);margin:6px 0 0" onclick="proRetirerAvatar()">Retirer ma photo</button>` : ''}
      </div>
    </div>
    <label class="boutonFichier">📷 ${p.photo_url ? 'Changer ma photo de profil' : 'Ajouter ma photo de profil'}
      <input type="file" accept="image/*" onchange="proChangerAvatar(this)">
    </label>
    <div class="msg" id="msgAvatar"></div>

    <div class="jour">Mes réalisations (${data.length}/${PHOTOS_MAX})</div>
    <p class="doux" style="font-size:.85rem">Montre tes plus belles coiffures, poses d'ongles ou de cils. Uniquement ton propre travail, avec l'accord de tes clientes si leur visage se voit.</p>
    <p class="doux" style="font-size:.75rem">Tes photos sont allégées automatiquement sur ton téléphone avant l'envoi, puis analysées : une photo sans problème est publiée tout de suite, une photo douteuse est vérifiée par l'équipe Mouss (nudité et contenus choquants interdits).</p>
    ${data.length < PHOTOS_MAX ? `
      <label class="boutonFichier">＋ Ajouter des photos (${PHOTOS_MAX - data.length} restantes)
        <input type="file" accept="image/*" multiple onchange="proAjouterPhotos(this, ${PHOTOS_MAX - data.length})">
      </label>` : '<p class="doux">Galerie complète : supprime une photo pour en ajouter une autre.</p>'}
    <div class="msg" id="msgGal"></div>
    ${galerieHtml(data, 'proSupprimerPhoto') || '<p class="doux">Aucune photo pour le moment.</p>'}`);
}

async function proChangerAvatar(input) {
  const f = input.files && input.files[0];
  if (!f) return;
  message('msgAvatar', 'Préparation de la photo…', true);
  try { f._copie = await copierFichier(f); } catch (e) {}
  message('msgAvatar', 'Envoi de la photo…', true);
  try {
    const ancienneAttente = cheminDepuisUrl(etat.profil.photo_attente);
    const ancienne = cheminDepuisUrl(etat.profil.photo_url);
    const { url, score_nsfw } = await envoyerPhoto(f, 300, 'profil', false);
    // Photo saine (analysée sur le téléphone) : publiée tout de suite. Sinon : vérifiée par l'équipe.
    const { data, error } = await db.from('profiles').update({ photo_attente: url, photo_attente_score: score_nsfw }).eq('id', etat.profil.id).select().single();
    if (error) throw error;
    etat.profil = data;
    const publiee = data.photo_url === url;
    const aSupprimer = [ancienneAttente, publiee ? ancienne : null].filter(Boolean);
    if (aSupprimer.length) db.storage.from('photos').remove(aSupprimer);
    await proPhotos();
    message('msgAvatar', publiee ? 'Photo publiée ✓' : 'Photo envoyée ✓ Elle sera visible après une vérification rapide par l\'équipe Mouss.', true);
  } catch (e) {
    message('msgAvatar', traduire(e));
  }
}

async function proRetirerAvatar() {
  if (!confirm('Retirer ta photo de profil ?')) return;
  const anciens = [cheminDepuisUrl(etat.profil.photo_url), cheminDepuisUrl(etat.profil.photo_attente)].filter(Boolean);
  const { error } = await db.rpc('retirer_ma_photo');
  if (error) return message('msgAvatar', traduire(error));
  etat.profil.photo_url = null; etat.profil.photo_attente = null;
  if (anciens.length) db.storage.from('photos').remove(anciens);
  proPhotos();
}

async function proAjouterPhotos(input, restantes) {
  const fichiers = [...(input.files || [])].slice(0, restantes);
  if (!fichiers.length) return;
  // On copie tout de suite toutes les photos choisies (avant qu'Android ne les rende illisibles)
  message('msgGal', fichiers.length > 1 ? `Préparation de ${fichiers.length} photos…` : 'Préparation de la photo…', true);
  await Promise.all(fichiers.map(f => copierFichier(f).then(c => { f._copie = c; }).catch(() => {})));
  let n = 0, enAttente = 0;
  for (const f of fichiers) {
    message('msgGal', `Envoi de la photo ${n + 1} sur ${fichiers.length}…`, true);
    try {
      const ph = await envoyerPhoto(f, 1000, 'galerie', true);
      const { data: ligne, error } = await db.from('galerie').insert({ pro_id: etat.profil.id, ...ph }).select('statut').single();
      if (error) { db.storage.from('photos').remove(cheminsDe(ph)); throw error; }
      if (ligne && ligne.statut !== 'valide') enAttente++;
      n++;
    } catch (e) {
      message('msgGal', traduire(e));
      if (n) setTimeout(proPhotos, 1500);
      return;
    }
  }
  await proPhotos();
  message('msgGal', enAttente
    ? `${n - enAttente ? (n - enAttente) + ' photo(s) publiée(s) ✓ · ' : ''}${enAttente} photo(s) en vérification rapide par l'équipe Mouss.`
    : (n > 1 ? `${n} photos publiées ✓` : 'Photo publiée ✓'), true);
}

async function proSupprimerPhoto(id) {
  if (!confirm('Supprimer cette photo ?')) return;
  const ph = (window._mesPhotos || []).find(x => x.id === id) || {};
  const { error } = await db.from('galerie').delete().eq('id', id);
  if (error) return message('msgGal', traduire(error));
  if (cheminsDe(ph).length) db.storage.from('photos').remove(cheminsDe(ph));
  proPhotos();
}

// ---------- ADMIN : modération des photos (validation avant publication) ----------
async function admPhotos() {
  chargement();
  const [gal, attente, profils, avatars] = await Promise.all([
    db.from('galerie').select('id, chemin, url, chemin_mini, url_mini, created_at, statut, score_nsfw, pro_id, pro:profiles!galerie_pro_id_fkey(nom)').eq('statut', 'valide').order('created_at', { ascending: false }).limit(60),
    db.from('galerie').select('id, chemin, url, chemin_mini, url_mini, created_at, statut, score_nsfw, pro_id, pro:profiles!galerie_pro_id_fkey(nom)').eq('statut', 'en_attente').order('score_nsfw', { ascending: false, nullsFirst: true }).limit(100),
    db.from('profiles').select('id, nom, photo_url').not('photo_url', 'is', null).order('created_at', { ascending: false }).limit(60),
    db.from('profiles').select('id, nom, photo_url, photo_attente').not('photo_attente', 'is', null).limit(100)
  ]);
  if (gal.error) return erreurEcran(gal.error);
  window._admPhotos = [...(gal.data || []), ...(attente.data || [])];
  const alerte = sc => sc == null ? '<span class="fourchette">analyse auto indisponible</span>'
    : sc >= 0.3 ? `<span class="rouge">⚠ risque ${Math.round(sc * 100)} %</span>` : `<span class="vert">✓ ${Math.round(sc * 100)} %</span>`;
  const nbAttente = (attente.data || []).length + (avatars.data || []).length;
  afficher(`
    <button class="lien" style="margin:0 0 12px" onclick="admTableau()">← Tableau</button>
    <h2>Photos</h2>
    <p class="doux" style="font-size:.85rem;margin-bottom:10px">Protocole : chaque photo est d'abord analysée automatiquement sur le téléphone (nudité refusée d'office), puis reste invisible tant que tu ne l'as pas validée. Refuse toute photo de nudité, choquante, volée ou sans rapport avec la beauté.</p>

    <div class="sous">⏳ À valider (${nbAttente})</div>
    ${(avatars.data || []).map(p => `
      <div class="carte">
        <div style="display:flex;gap:12px;align-items:center">
          <img class="avatar" src="${esc(p.photo_attente)}" alt="" onclick="voirPhoto('${esc(p.photo_attente)}')">
          <div style="flex:1"><h3>${esc(p.nom || '—')}</h3><p class="doux" style="font-size:.8rem">Nouvelle photo de profil</p></div>
        </div>
        <div class="actions">
          <button class="btn" onclick="admModererAvatar('${p.id}', true)">✓ Valider</button>
          <button class="btn contour" style="border-color:var(--rouge);color:var(--rouge)" onclick="admModererAvatar('${p.id}', false)">✕ Refuser</button>
        </div>
      </div>`).join('')}
    ${(attente.data || []).map(p => `
      <div class="carte">
        <div style="display:flex;gap:12px;align-items:center">
          <img src="${esc(p.url_mini || p.url)}" alt="" style="width:90px;height:90px;object-fit:cover" onclick="voirPhoto('${esc(p.url)}')">
          <div style="flex:1"><h3>${esc(p.pro && p.pro.nom || '')}</h3><p style="font-size:.8rem">${alerte(p.score_nsfw)}</p>
            <button class="lien" style="margin:4px 0 0" onclick="admProfil('${p.pro_id}')">Voir le profil</button></div>
        </div>
        <div class="actions">
          <button class="btn" onclick="admModererPhoto(${p.id}, true)">✓ Valider</button>
          <button class="btn contour" style="border-color:var(--rouge);color:var(--rouge)" onclick="admModererPhoto(${p.id}, false)">✕ Refuser</button>
        </div>
      </div>`).join('')}
    ${nbAttente ? '' : '<p class="doux">Aucune photo en attente ✓</p>'}

    <div class="jour">Photos de profil publiées</div>
    ${(profils.data || []).map(p => `
      <div class="ligne">
        <img class="avatar" src="${esc(p.photo_url)}" alt="" loading="lazy" onclick="voirPhoto('${esc(p.photo_url)}')">
        <span class="nom">${esc(p.nom || '—')}</span>
        <button class="lien" style="margin:0;color:var(--rouge)" onclick="admRetirerAvatar('${p.id}')">Retirer</button>
      </div>`).join('') || '<p class="doux">Aucune photo de profil.</p>'}

    <div class="jour">Réalisations publiées</div>
    ${(gal.data || []).length ? `<div class="galerie">${gal.data.map(p => `
      <figure>
        <img src="${esc(p.url_mini || p.url)}" alt="" loading="lazy" onclick="voirPhoto('${esc(p.url)}')">
        <button class="suppr" title="Supprimer" onclick="admSupprimerPhoto(${p.id})">✕</button>
        <figcaption class="doux" style="font-size:.65rem;position:absolute;bottom:0;left:0;right:0;background:rgba(0,0,0,.7);padding:2px 4px">${esc(p.pro && p.pro.nom || '')}</figcaption>
      </figure>`).join('')}</div>` : '<p class="doux">Aucune réalisation publiée.</p>'}
    <div class="msg" id="msgPh"></div>`);
}

async function admModererPhoto(id, ok) {
  if (!ok && !confirm('Refuser et supprimer cette photo ? Le pro sera prévenu.')) return;
  const { data, error } = await db.rpc('moderer_photo', { p_id: id, p_valide: ok });
  if (error) return message('msgPh', traduire(error));
  if (data && data.chemins) db.storage.from('photos').remove(data.chemins.filter(Boolean));
  admPhotos();
}
async function admModererAvatar(id, ok) {
  if (!ok && !confirm('Refuser cette photo de profil ? Le compte sera prévenu.')) return;
  const { data, error } = await db.rpc('moderer_avatar', { p_user: id, p_valide: ok });
  if (error) return message('msgPh', traduire(error));
  const vieux = data && cheminDepuisUrl(ok ? data.ancienne : data.refusee);
  if (vieux) db.storage.from('photos').remove([vieux]);
  admPhotos();
}

async function admRetirerAvatar(id) {
  if (!confirm('Retirer cette photo de profil ?')) return;
  const { error } = await db.rpc('retirer_photo_profil', { p_user: id });
  if (error) return message('msgPh', traduire(error));
  admPhotos();
}

async function admSupprimerPhoto(id) {
  if (!confirm('Supprimer cette photo de la galerie du pro ?')) return;
  const ph = (window._admPhotos || []).find(x => x.id === id) || {};
  const { error } = await db.from('galerie').delete().eq('id', id);
  if (error) return message('msgPh', traduire(error));
  if (cheminsDe(ph).length) db.storage.from('photos').remove(cheminsDe(ph));
  admPhotos();
}


// ---------- Une photo sur chaque prestation : le pro choisit parmi ses photos ou en prend une nouvelle ----------
async function proPhotoPrestation(id, nom) {
  const moi = etat.profil.id;
  ouvrirModale('<p class="doux">Chargement…</p>');
  const [gal, pp] = await Promise.all([
    db.from('galerie').select('url, url_mini, statut').eq('pro_id', moi).order('created_at', { ascending: false }),
    db.from('pro_prestations').select('photo_url').eq('pro_id', moi).eq('prestation_id', id).maybeSingle()
  ]);
  const photos = gal.data || [], actuelle = pp.data && pp.data.photo_url;
  window._photoPresta = { id, nom };
  ouvrirModale(`
    <h3 style="margin:0 0 4px">📷 Photo de la prestation</h3>
    <p class="doux" style="font-size:.85rem;margin-bottom:10px"><b>${esc(nom || '')}</b> · Les clientes la voient sur ta carte, à côté du prix.</p>
    <label class="boutonFichier">📷 Prendre ou choisir une nouvelle photo
      <input type="file" accept="image/*" style="display:none" onchange="proEnvoyerPhotoPrestation(this)"></label>
    ${photos.length ? `<p class="fourchette" style="margin:12px 0 6px">Ou choisis une de tes photos :</p>
    <div class="miniGal">${photos.map(g => `
      <label style="position:relative;cursor:pointer"><input type="radio" name="ppPhoto" value="${esc(g.url)}" ${actuelle === g.url ? 'checked' : ''} style="position:absolute;top:6px;left:6px;z-index:1;width:auto">
        <img src="${esc(g.url_mini || g.url)}" alt="">${g.statut !== 'valide' ? '<span class="fourchette" style="position:absolute;bottom:2px;left:2px;right:2px;background:rgba(0,0,0,.7);font-size:.6rem;text-align:center">en vérification</span>' : ''}</label>`).join('')}</div>` : ''}
    <label class="optFourn"><input type="radio" name="ppPhoto" value="" ${actuelle ? '' : 'checked'}> Sans photo</label>
    <button class="btn" onclick="proChoisirPhotoPrestation()">Enregistrer</button>
    <div class="msg" id="msgPP"></div>`);
}

async function proChoisirPhotoPrestation(url, texte) {
  const p = window._photoPresta || {};
  if (url === undefined) url = (document.querySelector('input[name="ppPhoto"]:checked') || {}).value || '';
  const { error } = await db.rpc('photo_prestation', { p_prestation: p.id, p_url: url || null });
  if (error) return message('msgPP', traduire(error));
  const ap = document.getElementById('ppMini-' + p.id);
  if (ap) ap.innerHTML = url ? `<img src="${esc(url)}" alt="" style="width:34px;height:34px;object-fit:cover;border-radius:6px;vertical-align:middle">` : '📷';
  message('msgPP', texte || (url ? 'Photo enregistrée ✓' : 'Photo retirée ✓'), true);
  setTimeout(fermerModale, texte ? 2800 : 900);
}

async function proEnvoyerPhotoPrestation(input) {
  const f = input.files && input.files[0];
  if (!f) return;
  message('msgPP', 'Envoi de la photo…', true);
  try {
    try { f._copie = await copierFichier(f); } catch (e) {}
    const ph = await envoyerPhoto(f, 1000, 'galerie', true);
    const { data: ligne, error } = await db.from('galerie').insert({ pro_id: etat.profil.id, ...ph }).select('statut').single();
    if (error) { db.storage.from('photos').remove(cheminsDe(ph)); throw error; }
    await proChoisirPhotoPrestation(ph.url, ligne && ligne.statut !== 'valide'
      ? 'Photo enregistrée ✓ Elle sera visible après une vérification rapide par l\'équipe Mouss.' : null);
  } catch (e) { message('msgPP', traduire(e)); }
}

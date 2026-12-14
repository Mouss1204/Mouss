// ===== MOUSS — Beauté du Monde : ESPACE CLIENT =====

document.head.insertAdjacentHTML('beforeend', `<style>
.creneaux{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.creneau{padding:11px 0;text-align:center;background:var(--noir2);border:1px solid #333;cursor:pointer;font-size:.9rem;color:var(--creme);font-family:inherit}
.creneau.sel{background:var(--or);color:var(--noir);border-color:var(--or);font-weight:600}
.choix{cursor:pointer}
.prix{color:var(--or);font-weight:600;white-space:nowrap}
.univers{padding:22px 18px}
.univers h3{font-size:1.4rem;color:var(--or);letter-spacing:2px}
.palette{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.teinte{background:var(--noir2);border:1px solid #333;padding:12px 6px;text-align:center;cursor:pointer;font-size:.8rem;color:var(--creme);font-family:inherit}
.pastille{width:38px;height:38px;border-radius:50%;margin:0 auto 8px;border:2px solid #444}
.optFourn{display:flex;gap:10px;align-items:center;background:var(--noir2);padding:14px;margin-bottom:8px;cursor:pointer;text-transform:none;letter-spacing:0;opacity:1;font-size:.95rem}
.optFourn input{width:20px;height:20px;accent-color:var(--or)}
.total{background:var(--noir2);border-left:3px solid var(--or);padding:14px;margin:14px 0;display:flex;justify-content:space-between;align-items:center}
.offerte{font-size:.7rem;color:var(--vert);border:1px solid var(--vert);padding:1px 6px;margin-left:6px}
.remise{font-size:.75rem;background:var(--or);color:var(--noir);padding:2px 8px;font-weight:600}
.etoiles{color:var(--or);font-size:.9rem;white-space:nowrap}
.choixEtoiles{display:flex;gap:6px;justify-content:center;margin:14px 0}
.choixEtoiles button{background:none;border:none;font-size:2.4rem;color:#444;cursor:pointer;padding:0 2px;font-family:inherit}
.choixEtoiles button.on{color:var(--or)}
.recommande{font-size:.7rem;background:var(--or);color:var(--noir);padding:2px 8px;font-weight:600;letter-spacing:.5px}
.avisCarte{border-left:2px solid #333;padding:8px 12px;margin:10px 0}
.reponsePro{font-size:.85rem;color:var(--gris);margin-top:6px;padding-left:10px;border-left:2px solid var(--or)}
</style>`);

const MOTIFS_RECLAMATION = {
  retard: 'Retard important', absence: "Le coiffeur n'est pas venu", travail: 'Travail mal fait',
  comportement: 'Comportement inapproprié', prix: 'Prix différent de celui annoncé',
  fraude: 'Fraude ou arnaque', autre: 'Autre problème'
};
function etoiles(note) {
  const n = Math.round(Number(note || 0));
  return '★'.repeat(n) + '☆'.repeat(5 - n);
}

const UNIVERS = {
  afro: { nom: 'Afro', texte: 'Cheveux crépus, frisés et texturés', coiffure: true },
  white: { nom: 'White', texte: 'Cheveux lisses et ondulés', coiffure: true },
  mixte: { nom: 'Mixte', texte: 'Cheveux bouclés, ondulés et métissés', coiffure: true },
  ongles: { nom: '💅 Ongles', texte: 'Gel, capsules, nail art, manucure, pédicure' },
  cils: { nom: '👁 Cils et sourcils', texte: 'Extensions, rehaussement, restructuration, teinture' },
  maquillage: { nom: '💄 Maquillage', texte: 'Jour, soirée, shooting photo, forfaits mariée' },
  barbier: { nom: '✂️ Barbier', texte: 'Coupe homme, dégradé, barbe, rasage' },
  soins: { nom: '💆 Soins et bien-être', texte: 'Massages, soins du visage, gommage' },
  epilation: { nom: '🌸 Épilation', texte: 'Cire et fil, visage et corps' },
  henne: { nom: '🖐 Henné et beauté orientale', texte: 'Mains, pieds, mariées, fêtes' }
};
const PUBLICS = { femme: 'Femme', homme: 'Homme', enfant: 'Enfant' };
const LONGUEURS = [
  ['courte', 'Courte', 0.85], ['mi_longue', 'Mi-longue', 1], ['longue', 'Longue', 1.25],
  ['tres_longue', 'Très longue', 1.5], ['extra_longue', 'Extra longue', 1.8]
];
const COULEURS = [
  ['Noir (1)', '#0d0d0d'], ['Noir naturel (1B)', '#1c1612'], ['Brun foncé (2)', '#2b1d14'],
  ['Brun (4)', '#4a2c1d'], ['Châtain', '#6b4a2f'], ['Châtain clair', '#8a6243'],
  ['Caramel', '#a8743c'], ['Blond miel (27)', '#c8924a'], ['Blond', '#d8b46a'],
  ['Blond platine (613)', '#efe0b5'], ['Cuivré (30)', '#8c3f1e'], ['Roux (350)', '#b5532a'],
  ['Bordeaux', '#5e1224'], ['Rouge', '#a3161e'], ['Violet', '#4b2463'],
  ['Bleu', '#1f3f7a'], ['Rose', '#d47a9a'], ['Gris argent', '#a9a9a9'],
  ['Ombré 1B / 27', 'linear-gradient(#1c1612,#c8924a)'], ['Ombré 1B / 30', 'linear-gradient(#1c1612,#8c3f1e)'],
  ['Ombré 1B / Bordeaux', 'linear-gradient(#1c1612,#5e1224)'], ['Autre (je précise en remarque)', 'conic-gradient(#d8b46a,#a3161e,#1f3f7a,#4b2463,#d8b46a)']
];
const FOURN = {
  meches: { mes: 'mes mèches', les: 'les mèches' },
  teinture: { mes: 'ma teinture', les: 'la teinture' },
  formule: { mes: 'mes fournitures (mèches, teinture)', les: 'les fournitures (mèches, teinture)' }
};

const resa = { univers: null, public: null, prestation: null, formule: null, longueur: 'mi_longue', couleur: null,
               fourniture: false, pro: null, date: null, debut: null, lieu: null, deplacement: 0 };
let _catalogue = [];
let _catalogueLe = 0;
let _prosListe = {};
let _formules = [];

// Adresse -> position (Photon / OpenStreetMap, partout dans le monde)
async function geocoderAdresse(texte) {
  try {
    const r = await fetch('https://photon.komoot.io/api/?limit=1&lang=fr&q=' + encodeURIComponent(texte));
    if (!r.ok) return null;
    const j = await r.json();
    const f = j.features && j.features[0];
    if (!f) return null;
    const p = f.properties || {};
    return {
      lat: f.geometry.coordinates[1],
      lon: f.geometry.coordinates[0],
      ville: p.city || p.town || p.village || p.name || null,
      region: p.state || null,
      code_postal: p.postcode || null,
      pays: p.countrycode || null
    };
  } catch (e) {
    return null;
  }
}

// Position du téléphone -> adresse approximative (Photon / OpenStreetMap)
async function adresseDepuisPosition(lat, lon) {
  try {
    const r = await fetch(`https://photon.komoot.io/reverse?lat=${lat}&lon=${lon}&lang=fr&limit=1`);
    if (!r.ok) return null;
    const j = await r.json();
    const p = (j.features && j.features[0] && j.features[0].properties) || {};
    const rue = [p.housenumber, p.street].filter(Boolean).join(' ');
    return {
      adresse: rue || null,
      ville: p.city || p.town || p.village || p.name || null,
      region: p.state || null
    };
  } catch (e) {
    return null;
  }
}

let _rayon = 0; // 0 = tous les coiffeurs

function cliLocaliser() {
  if (!navigator.geolocation) return message('msgLoc', "Ton appareil ne permet pas la localisation. Indique ton adresse dans ton profil.");
  message('msgLoc', 'Localisation en cours…', true);
  navigator.geolocation.getCurrentPosition(async pos => {
    const lat = pos.coords.latitude, lon = pos.coords.longitude;
    const a = await adresseDepuisPosition(lat, lon);
    const maj = { lat, lon };
    if (a && a.ville) maj.ville = a.ville;
    if (a && a.region) maj.region = a.region;
    if (a && a.adresse && !etat.profil.adresse) maj.adresse = a.adresse;
    const { data, error } = await db.from('profiles').update(maj).eq('id', etat.profil.id).select().single();
    if (error) return message('msgLoc', traduire(error));
    etat.profil = data;
    cliChoisirPro();
  }, err => {
    message('msgLoc', err.code === 1
      ? "Localisation refusée. Autorise-la dans les réglages du navigateur, ou indique ton adresse dans ton profil."
      : "Position introuvable pour le moment. Réessaie dehors ou près d'une fenêtre.");
  }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
}

function cliRayon(v) {
  _rayon = Number(v) || 0;
  cliChoisirPro();
}

function coefLongueur(l) {
  const x = LONGUEURS.find(v => v[0] === l);
  return x ? x[2] : 1;
}
function dureeResa() {
  if (resa.formule) {
    const c = coefLongueur(resa.longueur);
    const total = resa.formule.items.reduce((s, i) => s + i.prestation.duree_minutes * (i.prestation.selon_longueur ? c : 1), 0);
    return Math.ceil(total / 15) * 15;
  }
  const c = resa.prestation.selon_longueur ? coefLongueur(resa.longueur) : 1;
  return Math.ceil(resa.prestation.duree_minutes * c / 15) * 15;
}
function prixResa(base) {
  const c = resa.prestation.selon_longueur ? coefLongueur(resa.longueur) : 1;
  return Math.round(base * c);
}
function prixTotal() {
  const f = resa.fourniture && resa.pro.prixFourniture != null ? Number(resa.pro.prixFourniture) : 0;
  return resa.pro.prix + Number(resa.deplacement || 0) + f + Number(resa.optionsPrix || 0);
}
function parisISO(jour, hm) {
  const utc = new Date(`${jour}T${hm}:00Z`);
  const enParis = new Date(utc.toLocaleString('en-US', { timeZone: CONFIG.fuseau }));
  const enUTC = new Date(utc.toLocaleString('en-US', { timeZone: 'UTC' }));
  return new Date(utc.getTime() - (enParis - enUTC)).toISOString();
}
function retour(texte, action) {
  return `<button class="lien" style="margin:0 0 12px" onclick="${action}">← ${texte}</button>`;
}
function resume() {
  const p = resa.prestation;
  return [
    p.selon_longueur ? LONGUEURS.find(l => l[0] === resa.longueur)[1] : '',
    resa.couleur ? 'Couleur : ' + esc(resa.couleur) : ''
  ].filter(Boolean).join(' · ');
}

function espaceClient() {
  menu([
    { id: 'reserver', icone: '✂', texte: 'Réserver', action: cliReserver },
    { id: 'rdv', icone: '▦', texte: 'Mes RDV', action: cliMesRdv },
    { id: 'profil', icone: '☺', texte: 'Profil', action: ecranProfil }
  ]);
  activerMenu('reserver');
  cliReserver();
}

// 1. Univers (+ formules)
async function cliReserver() {
  // Arrivée par le lien d'un pro : on ouvre sa fiche
  if (typeof _ficheLien !== 'undefined' && _ficheLien && typeof ficheProPublique === 'function') return ficheProPublique(_ficheLien, true);
  resa.proCible = null;
  if (!_catalogue.length || Date.now() - _catalogueLe > 10 * 60 * 1000) {
    chargement();
    const { data, error } = await db.from('prestations').select('*').eq('actif', true).is('pro_id', null).order('ordre');
    if (error) return erreurEcran(error);
    _catalogue = data;
    _catalogueLe = Date.now();
  }
  afficher(`
    <h2>Bonjour ${esc(prenom())}</h2>
    <p class="doux" style="margin-bottom:18px">Que souhaites-tu ?</p>
    <div class="carte choix univers" onclick="cliCoiffure()">
      <h3>💇 Coiffure</h3>
      <p class="doux">Afro, White, Mixte · femme, homme et enfant</p>
    </div>
    ${Object.entries(UNIVERS).filter(([k, u]) => !u.coiffure && _catalogue.some(p => p.univers === k)).map(([k, u]) => `
      <div class="carte choix univers" onclick="cliPublic('${k}')">
        <h3>${u.nom}</h3>
        <p class="doux">${u.texte}</p>
      </div>`).join('')}
    <div class="carte choix univers" onclick="cliFormules()" style="border-left-color:var(--vert)">
      <h3>✦ Formules et offres</h3>
      <p class="doux">Plusieurs prestations réunies, avec réduction et options offertes</p>
    </div>
    <div id="mesFavoris"></div>
    <div id="inspirations"></div>`);
  if (typeof afficherFavoris === 'function') afficherFavoris();
  if (typeof afficherInspirations === 'function') afficherInspirations();
  const titreR = $('vue') && $('vue').querySelector('h2');
  if (typeof barreRecherche === 'function' && titreR) titreR.insertAdjacentHTML('afterend', barreRecherche());
  if (typeof carteNotifications === 'function' && $('vue')) $('vue').insertAdjacentHTML('afterbegin', carteNotifications());
  if (typeof carteInstallerConnecte === 'function' && $('vue')) $('vue').insertAdjacentHTML('afterbegin', carteInstallerConnecte());
}

// 1 bis. Coiffure : choix de la texture
function cliCoiffure() {
  afficher(`
    ${retour('Accueil', 'cliReserver()')}
    <h2>💇 Coiffure</h2>
    <p class="doux" style="margin-bottom:18px">Choisis ton type de cheveux :</p>
    ${Object.entries(UNIVERS).filter(([k, u]) => u.coiffure).map(([k, u]) => `
      <div class="carte choix univers" onclick="cliPublic('${k}')">
        <h3>${u.nom}</h3>
        <p class="doux">${u.texte}</p>
      </div>`).join('')}`);
}
function publicsDispo(univers) {
  return Object.keys(PUBLICS).filter(pub => _catalogue.some(p => p.univers === univers && p.public === pub));
}

// 2. Femme, homme ou enfant
function cliPublic(univers) {
  resa.univers = univers;
  const dispo = publicsDispo(univers);
  if (dispo.length === 1) return cliPrestations(dispo[0]);  // un seul public (ex. barbier) : on passe directement
  afficher(`
    ${retour(UNIVERS[univers].coiffure ? 'Coiffure' : 'Accueil', UNIVERS[univers].coiffure ? 'cliCoiffure()' : 'cliReserver()')}
    <h2>${UNIVERS[univers].nom}</h2>
    <p class="doux" style="margin-bottom:18px">Pour qui ?</p>
    ${dispo.map(pub => `
      <div class="carte choix" onclick="cliPrestations('${pub}')"><h3>${PUBLICS[pub]}</h3></div>`).join('')}`);
}

// 3. Prestations par catégorie
function cliPrestations(pub) {
  resa.public = pub;
  const liste = _catalogue.filter(p => p.univers === resa.univers && p.public === pub && !p.pro_id);
  let html = `
    ${publicsDispo(resa.univers).length > 1 ? retour('Pour qui ?', `cliPublic('${resa.univers}')`)
      : retour(UNIVERS[resa.univers].coiffure ? 'Coiffure' : 'Accueil', UNIVERS[resa.univers].coiffure ? 'cliCoiffure()' : 'cliReserver()')}
    <h2>${UNIVERS[resa.univers].nom} · ${PUBLICS[pub]}</h2>`;
  let cat = '';
  for (const p of liste) {
    if (p.categorie !== cat) { html += `<div class="jour">${esc(p.categorie)}</div>`; cat = p.categorie; }
    html += `
      <div class="carte choix" onclick="cliChoisirPrestation(${p.id})">
        <div style="display:flex;justify-content:space-between;gap:10px">
          <h3>${esc(p.nom)}</h3>
          <span class="prix" id="px-${p.id}">…</span>
        </div>
        <p class="doux">${esc(p.description)} · ${p.duree_minutes} min</p>
      </div>`;
  }
  afficher(html);
  prixDesPros(liste);
}

// Prix affiché = le plus bas des prix fixés par les pros (pas de fourchette du catalogue)
async function prixDesPros(liste) {
  if (!liste.length) return;
  const { data: pp } = await db.from('pro_prestations').select('pro_id, prestation_id, prix').in('prestation_id', liste.map(p => p.id));
  const ids = [...new Set((pp || []).map(x => x.pro_id))];
  const { data: pros } = ids.length ? await db.from('pros_publics').select('id, devise').in('id', ids) : { data: [] };
  const maDevise = etat.profil && etat.profil.devise;
  const visibles = {};
  (pros || []).forEach(p => { if (!maDevise || !p.devise || p.devise === maDevise) visibles[p.id] = p.devise || maDevise; });
  for (const presta of liste) {
    const z = $('px-' + presta.id);
    if (!z) continue;
    const prix = (pp || []).filter(x => x.prestation_id === presta.id && visibles[x.pro_id])
      .map(x => Number(x.prix ?? convertir(presta.prix_base, visibles[x.pro_id])));
    if (prix.length) z.textContent = (prix.length > 1 ? 'dès ' : '') + fmtPrix(Math.min(...prix));
    else { z.textContent = 'Bientôt'; z.style.color = 'var(--gris)'; z.style.fontSize = '.8rem'; }
  }
}

function cliChoisirPrestation(id) {
  resa.formule = null;
  resa.prestation = _catalogue.find(p => p.id === id);
  resa.longueur = 'mi_longue';
  resa.couleur = null;
  resa.fourniture = false;
  if (resa.prestation.selon_longueur) return cliLongueur();
  if (resa.prestation.avec_couleur) return cliCouleur();
  cliChoisirPro();
}

// ---------- FORMULES ----------
async function cliFormules() {
  chargement('Recherche des formules…');
  const f = await db.from('formules').select('id, nom, description, remise_pct, pro_id, formule_items(prestation_id, offerte)')
    .eq('actif', true).not('pro_id', 'is', null);
  if (f.error) return erreurEcran(f.error);
  const proIds = [...new Set(f.data.map(x => x.pro_id))].filter(id => id !== etat.profil.id);
  let pros = [], pp = [];
  if (proIds.length) {
    const [a, b] = await Promise.all([
      db.from('pros_publics').select('*').in('id', proIds),
      db.from('pro_prestations').select('pro_id, prestation_id, prix, prix_fourniture').in('pro_id', proIds)
    ]);
    if (a.error) return erreurEcran(a.error);
    pros = a.data;
    pp = b.data || [];
  }
  _formules = [];
  for (const fo of f.data) {
    const pro = pros.find(p => p.id === fo.pro_id);
    if (!pro) continue;
    const items = [];
    let complet = true;
    for (const it of fo.formule_items || []) {
      const prestation = _catalogue.find(p => p.id === it.prestation_id);
      const offre = pp.find(x => x.pro_id === fo.pro_id && x.prestation_id === it.prestation_id);
      if (!prestation || !offre) { complet = false; break; }
      items.push({
        prestation,
        offerte: it.offerte,
        prix: offre.prix != null ? Number(offre.prix) : convertir(prestation.prix_base, pro.devise),
        prixFourniture: offre.prix_fourniture
      });
    }
    if (!complet || !items.some(i => !i.offerte)) continue;
    _formules.push({ ...fo, pro, items });
  }

  afficher(`
    ${retour('Univers', 'cliReserver()')}
    <h2>✦ Formules et offres</h2>
    ${_formules.length ? _formules.map(fo => {
      const valeur = fo.items.reduce((s, i) => s + i.prix, 0);
      const payant = fo.items.filter(i => !i.offerte).reduce((s, i) => s + i.prix, 0);
      const prix = Math.round(payant * (1 - Number(fo.remise_pct) / 100));
      return `
      <div class="carte choix" onclick="cliChoisirFormule(${fo.id})">
        <div style="display:flex;justify-content:space-between;gap:10px;align-items:center">
          <h3>${esc(fo.nom)}</h3>
          <span class="prix">dès ${fmtPrix(prix, fo.pro.devise)}</span>
        </div>
        <p class="doux" style="font-size:.85rem">avec ${esc(fo.pro.nom || 'Coiffeur Mouss')}${fo.pro.ville ? ' · ' + esc(fo.pro.ville) : ''}</p>
        ${fo.description ? `<p class="doux">${esc(fo.description)}</p>` : ''}
        <p class="doux" style="font-size:.85rem">${fo.items.map(i => esc(i.prestation.nom) + (i.offerte ? '<span class="offerte">OFFERT</span>' : '')).join(' · ')}</p>
        <p style="margin-top:6px">${Number(fo.remise_pct) ? `<span class="remise">−${Number(fo.remise_pct)} %</span> ` : ''}<span class="fourchette" style="text-decoration:line-through">${fmtPrix(valeur, fo.pro.devise)}</span></p>
      </div>`;
    }).join('') : `<div class="carte"><p class="doux">Aucune formule pour le moment. Reviens bientôt !</p></div>`}`);
}

function cliChoisirFormule(id) {
  const fo = _formules.find(x => x.id === id);
  resa.formule = fo;
  const premierPayant = fo.items.find(i => !i.offerte).prestation;
  const avecFourn = fo.items.some(i => i.prestation.fourniture);
  resa.prestation = {
    id: premierPayant.id,
    nom: 'Formule ' + fo.nom,
    selon_longueur: fo.items.some(i => i.prestation.selon_longueur),
    avec_couleur: fo.items.some(i => i.prestation.avec_couleur),
    fourniture: avecFourn ? 'formule' : null
  };
  resa.longueur = 'mi_longue';
  resa.couleur = null;
  resa.fourniture = false;
  if (resa.prestation.selon_longueur) return cliLongueur();
  if (resa.prestation.avec_couleur) return cliCouleur();
  cliFormuleSuite();
}

function majPrixFormule() {
  const fo = resa.formule;
  const c = coefLongueur(resa.longueur);
  const payant = fo.items.filter(i => !i.offerte)
    .reduce((s, i) => s + i.prix * (i.prestation.selon_longueur ? c : 1), 0);
  const avecFourn = fo.items.filter(i => i.prestation.fourniture && i.prixFourniture != null);
  return {
    prix: Math.round(payant * (1 - Number(fo.remise_pct) / 100)),
    prixFourniture: avecFourn.length
      ? Math.round(avecFourn.reduce((s, i) => s + Number(i.prixFourniture) * (i.prestation.selon_longueur ? c : 1), 0))
      : null
  };
}

async function cliFormuleSuite() {
  const fo = resa.formule;
  const calc = majPrixFormule();
  let dep = null;
  const moi = etat.profil;
  if (moi.lat) {
    const d = await db.rpc('prix_deplacement', { p_pro: fo.pro.id, p_lat: moi.lat, p_lon: moi.lon, p_region: moi.region, p_ville: moi.ville });
    if (!d.error) dep = Number(d.data || 0);
  }
  const lp = [{ ...fo.pro }]; await ajouterLieux(lp);
  _prosListe[fo.pro.id] = { ...lp[0], prix: calc.prix, prixFourniture: calc.prixFourniture, depEstime: dep };
  cliCreneaux(fo.pro.id);
}

// 4. Longueur
function cliLongueur() {
  const p = resa.prestation;
  const back = resa.formule ? retour('Formules', 'cliFormules()') : retour('Prestations', `cliPrestations('${resa.public}')`);
  afficher(`
    ${back}
    <h2>${esc(p.nom)}</h2>
    <p class="doux" style="margin-bottom:6px">Quelle longueur souhaites-tu ?</p>
    <p class="fourchette" style="margin-bottom:18px">Chaque pro fixe son prix selon la longueur : tu le verras à l'étape suivante.</p>
    ${LONGUEURS.map(([k, nom]) => `
      <div class="carte choix" onclick="cliApresLongueur('${k}')">
        <h3>${nom}</h3>
      </div>`).join('')}`);
}

function cliApresLongueur(k) {
  resa.longueur = k;
  if (resa.prestation.avec_couleur) return cliCouleur();
  if (resa.formule) return cliFormuleSuite();
  cliChoisirPro();
}

// 5. Couleur
function cliCouleur() {
  const p = resa.prestation;
  let back;
  if (p.selon_longueur) back = retour('Longueur', 'cliLongueur()');
  else if (resa.formule) back = retour('Formules', 'cliFormules()');
  else back = retour('Prestations', `cliPrestations('${resa.public}')`);
  afficher(`
    ${back}
    <h2>${esc(p.nom)}</h2>
    <p class="doux" style="margin-bottom:12px">Une couleur ? <b>C'est facultatif</b> : tu peux garder tes cheveux naturels.</p>
    <button class="btn" style="margin-bottom:16px" onclick="cliChoisirCouleur(-1)">✨ Sans couleur, cheveux naturels</button>
    <p class="sous">Ou choisis une couleur</p>
    <div class="palette">
      ${COULEURS.map(([nom, fond], i) => `
        <button class="teinte" onclick="cliChoisirCouleur(${i})">
          <div class="pastille" style="background:${fond}"></div>${nom}
        </button>`).join('')}
    </div>`);
}

function cliChoisirCouleur(i) {
  resa.couleur = i >= 0 ? COULEURS[i][0] : null;  // -1 = sans couleur (cheveux naturels)
  if (resa.formule) return cliFormuleSuite();
  cliChoisirPro();
}

function retourAvantPro() {
  const p = resa.prestation;
  if (p.avec_couleur) return retour('Couleur', 'cliCouleur()');
  if (p.selon_longueur) return retour('Longueur', 'cliLongueur()');
  return retour('Prestations', `cliPrestations('${resa.public}')`);
}

// 6. Coiffeur
// Où le pro reçoit : à domicile, au salon ou les deux
async function ajouterLieux(liste) {
  if (!liste || !liste.length) return liste;
  const { data } = await db.rpc('lieux_pros', { p_ids: liste.map(p => p.id) });
  const m = {}; (data || []).forEach(x => { m[x.id] = x; });
  liste.forEach(p => { const x = m[p.id]; if (x) Object.assign(p, { lieux: x.lieux, salon_nom: x.salon_nom, salon_ville: x.salon_ville }); });
  return liste;
}
function badgeLieux(p) {
  const l = p.lieux || 'domicile';
  return `<p class="doux" style="font-size:.8rem;margin-top:2px">${l === 'salon' ? '💈 En salon' : l === 'les_deux' ? '🏠 À domicile · 💈 En salon' : '🏠 À domicile'}</p>`;
}
async function cliChoisirPro() {
  const presta = resa.prestation;
  chargement('Recherche des coiffeurs…');
  const pp = await db.from('pro_prestations').select('pro_id, prix, prix_fourniture, prix_longueurs').eq('prestation_id', presta.id);
  if (pp.error) return erreurEcran(pp.error);
  const ids = pp.data.map(x => x.pro_id).filter(id => id !== etat.profil.id);
  let pros = [];
  let notes = {};
  if (ids.length) {
    const [r, n] = await Promise.all([
      db.from('pros_publics').select('*').in('id', ids),
      db.from('pros_notes').select('*').in('pro_id', ids)
    ]);
    if (r.error) return erreurEcran(r.error);
    await ajouterLieux(r.data);
    if (!n.error) (n.data || []).forEach(x => { notes[x.pro_id] = x; });
    // Pros suspendus retirés ; recommandés en premier ; sanctionnés en dernier
    const rang = p => { const x = notes[p.id]; return !x ? 2 : x.en_bas ? 3 : x.premium ? 0 : x.recommande ? 1 : 2; };
    pros = r.data.filter(p => !(notes[p.id] && notes[p.id].suspendu))
      .sort((a, b) => rang(a) - rang(b) || Number((notes[b.id] || {}).note_moyenne || 0) - Number((notes[a.id] || {}).note_moyenne || 0));
  }
  const moi = etat.profil;
  // Distance de chaque coiffeur (si la position de la cliente est connue)
  const dist = {};
  if (moi.lat != null && pros.length) {
    const d = await db.rpc('distances_pros', { p_lat: moi.lat, p_lon: moi.lon, p_ids: pros.map(p => p.id) });
    if (!d.error) (d.data || []).forEach(x => { dist[x.pro_id] = Number(x.distance_km); });
  }
  const totalPros = pros.length;
  if (moi.lat != null) {
    if (_rayon) pros = pros.filter(p => dist[p.id] != null && dist[p.id] <= _rayon);
    const bas = p => (notes[p.id] && notes[p.id].en_bas) ? 1 : 0;
    const prem = p => (notes[p.id] && notes[p.id].premium) ? 0 : 1;
    pros.sort((a, b) => bas(a) - bas(b) || prem(a) - prem(b) || (dist[a.id] ?? 1e9) - (dist[b.id] ?? 1e9));
  }
  if (resa.proCible) pros = pros.filter(p => p.id === resa.proCible);
  _prosListe = {};
  const deps = await Promise.all(pros.map(p => moi.lat != null
    ? db.rpc('prix_deplacement', { p_pro: p.id, p_lat: moi.lat, p_lon: moi.lon, p_region: moi.region, p_ville: moi.ville })
    : Promise.resolve(null)));
  pros.forEach((p, i) => {
    const x = pp.data.find(y => y.pro_id === p.id);
    const dv = p.devise || 'EUR';
    // Prix fixé par le pro pour cette longueur, sinon son prix ajusté selon la longueur
    const propre = presta.selon_longueur && x.prix_longueurs && x.prix_longueurs[resa.longueur];
    const prix = propre ? Number(propre) : prixResa(x.prix ?? convertir(presta.prix_base, dv));
    const d = deps[i];
    const dep = d && !d.error ? Number(d.data || 0) : null;
    _prosListe[p.id] = { ...p, notes: notes[p.id] || null, distance: dist[p.id] ?? null, prix, prixFourniture: x.prix_fourniture != null ? prixResa(x.prix_fourniture) : null, depEstime: dep };
  });
  if (typeof filtrerPros === 'function') pros = await filtrerPros(pros);
  const barreLoc = `
    <div class="carte" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">
      <div style="flex:1 1 180px">
        <b style="color:var(--or)">📍 ${moi.lat != null ? 'Près de ' + esc(moi.ville || 'chez moi') : 'Trouver les coiffeurs près de moi'}</b>
        <p class="doux" style="font-size:.8rem">${moi.lat != null ? 'Les plus proches en premier.' : 'Autorise la localisation pour voir les plus proches en premier.'}</p>
      </div>
      <button class="btn contour" style="width:auto;margin:0;padding:10px 14px" onclick="cliLocaliser()">${moi.lat != null ? 'Actualiser' : 'Me localiser'}</button>
      ${moi.lat != null ? `<select style="width:auto;padding:9px" onchange="cliRayon(this.value)">
        ${[[0, 'Toutes distances'], [5, '5 km'], [10, '10 km'], [20, '20 km'], [50, '50 km']].map(([v, t]) => `<option value="${v}" ${_rayon === v ? 'selected' : ''}>${t}</option>`).join('')}
      </select>` : ''}
      <p class="doux" style="flex-basis:100%;font-size:.75rem;margin:0">🔒 Ta position exacte reste privée : les coiffeurs ne voient jamais où tu te trouves. Seul le coiffeur que tu réserves reçoit l'adresse du rendez-vous.</p>
      <div class="msg" id="msgLoc" style="flex-basis:100%;margin:0"></div>
    </div>`;
  const res = resume();
  afficher(`
    ${retourAvantPro()}
    <h2>${esc(presta.nom)}</h2>
    <p class="doux" style="margin-bottom:18px">${dureeResa()} min${res ? ' · ' + res : ''}</p>
    ${totalPros ? barreLoc : ''}
    ${totalPros && typeof barreFiltres === 'function' ? barreFiltres() : ''}
    ${totalPros && !pros.length && typeof barreFiltres === 'function' && (_filtres.auj || _filtres.note4 || _filtres.fav) ? `<div class="carte"><p class="doux">Aucun pro ne correspond à ces filtres.</p></div>` : ''}
    ${!pros.length && totalPros ? `<div class="carte"><p class="doux">Aucun coiffeur dans un rayon de ${_rayon} km. Élargis la distance.</p></div>` : ''}
    ${pros.length
      ? `<p class="doux" style="margin-bottom:4px">Choisis ton coiffeur :</p>
         <p class="fourchette" style="margin-bottom:12px">Classement : pros recommandés et <b>Premium</b> (abonnement payant à Mouss) en premier, puis distance et note. <a href="conditions.html#classement" target="_blank" style="color:var(--gris)">En savoir plus</a></p>` + pros.map(p => {
        const f = _prosListe[p.id];
        const affiche = (f.lieux || 'domicile') !== 'domicile' ? (f.lieux === 'les_deux' ? 'dès ' : '') + fmtPrix(f.prix, f.devise)
          : f.depEstime != null ? fmtPrix(f.prix + f.depEstime, f.devise) : 'dès ' + fmtPrix(f.prix, f.devise);
        const apporte = presta.fourniture && f.prixFourniture != null
          ? `<p class="doux" style="font-size:.85rem">Peut apporter ${FOURN[presta.fourniture].les} : +${fmtPrix(f.prixFourniture, f.devise)}</p>` : '';
        return `
        <div class="carte choix" onclick="cliCreneaux('${p.id}')">
          <div style="display:flex;gap:12px;align-items:center">
            ${typeof avatarHtml === 'function' ? avatarHtml(p.photo_url, p.nom) : ''}
            <div style="flex:1;display:flex;justify-content:space-between;gap:10px">
              <h3>${esc(p.nom || 'Coiffeur Mouss')}${typeof coeurFavori === 'function' ? ' ' + coeurFavori(p.id) : ''}</h3>
              <span class="prix">${affiche}</span>
            </div>
          </div>
          ${f.notes && f.notes.recommande ? `<span class="recommande">✦ PRO RECOMMANDÉ</span>` : ''}
          ${typeof badgePremium === 'function' ? badgePremium(f.notes) : ''}
          ${typeof badgeVerifie === 'function' ? badgeVerifie(f.notes) : ''}
          ${badgeLieux(f)}
          ${f.notes && f.notes.nb_avis
            ? `<p style="margin-top:4px"><span class="etoiles">${etoiles(f.notes.note_moyenne)}</span> <span class="doux" style="font-size:.85rem">${String(f.notes.note_moyenne).replace('.', ',')} · ${f.notes.nb_avis} avis</span>
               </p>`
            : `<p class="doux" style="font-size:.8rem;margin-top:4px">Nouveau sur Mouss</p>`}
          <button class="lien" style="margin:2px 0 0;font-size:.8rem" onclick="event.stopPropagation(); cliAvisPro('${p.id}')">Voir la fiche : photos et avis</button>
          ${f.distance != null || p.ville ? `<p class="doux" style="font-size:.85rem">${f.distance != null ? '📍 à ' + fmtDistance(f.distance) + (p.ville ? ' · ' : '') : ''}${p.ville ? esc(p.ville) : ''}</p>` : ''}
          ${p.bio ? `<p class="doux">${esc(p.bio)}</p>` : ''}
          ${apporte}
        </div>`;
      }).join('')
      : (totalPros ? '' : `<div class="carte"><p class="doux">Aucun coiffeur ne propose encore cette prestation. Reviens bientôt !</p></div>`)}`);
}

// Avis d'un coiffeur
async function cliAvisPro(proId) {
  const pro = _prosListe[proId] || {};
  chargement();
  const [{ data, error }, gal] = await Promise.all([
    db.from('avis').select('id, note, commentaire, reponse_pro, created_at')
      .eq('pro_id', proId).eq('masque', false).order('created_at', { ascending: false }).limit(50),
    db.from('galerie').select('id, url, url_mini').eq('pro_id', proId).order('created_at', { ascending: false })
  ]);
  if (error) return erreurEcran(error);
  const photos = gal.error ? [] : gal.data;
  afficher(`
    ${retour('Coiffeurs', 'cliChoisirPro()')}
    <div style="display:flex;gap:16px;align-items:center;margin-bottom:6px">
      ${typeof avatarHtml === 'function' ? avatarHtml(pro.photo_url, pro.nom, true) : ''}
      <div><h2 style="margin:0">${esc(pro.nom || 'Coiffeur Mouss')}</h2>
      ${pro.ville ? `<p class="doux" style="font-size:.85rem">${esc(pro.ville)}</p>` : ''}
      ${typeof badgePremium === 'function' ? badgePremium(pro.notes) : ''}
      ${typeof badgeVerifie === 'function' ? badgeVerifie(pro.notes) : ''}</div>
    </div>
    ${pro.bio ? `<p class="doux">${esc(pro.bio)}</p>` : ''}
    ${photos.length && typeof galerieHtml === 'function' ? `<div class="jour">Réalisations</div>${galerieHtml(photos)}` : ''}
    <div class="jour">Avis</div>
    ${pro.notes && pro.notes.nb_avis ? `<p><span class="etoiles" style="font-size:1.2rem">${etoiles(pro.notes.note_moyenne)}</span>
      <span class="doux">${String(pro.notes.note_moyenne).replace('.', ',')} sur 5 · ${pro.notes.nb_avis} avis</span></p>` : ''}
    <p class="doux" style="font-size:.8rem;margin:6px 0 14px">Seules les clientes ayant terminé un rendez-vous peuvent laisser un avis.</p>
    ${data.length ? data.map(a => `
      <div class="avisCarte">
        <span class="etoiles">${etoiles(a.note)}</span>
        <span class="doux" style="font-size:.75rem"> · ${new Date(a.created_at).toLocaleDateString('fr-FR')}</span>
        ${a.commentaire ? `<p style="margin-top:4px">${esc(a.commentaire)}</p>` : ''}
        ${a.reponse_pro ? `<p class="reponsePro"><b>Réponse du coiffeur :</b> ${esc(a.reponse_pro)}</p>` : ''}
      </div>`).join('') : '<p class="doux">Pas encore d\'avis.</p>'}
    <button class="btn" onclick="cliCreneaux('${proId}')">Réserver avec ce coiffeur</button>
    ${typeof ficheProPublique === 'function' ? `<button class="btn contour" onclick="ficheProPublique('${proId}', true)">Voir toute sa carte</button>` : ''}`);
}

// 7. Fournitures, adresse, date et heure
function cliCreneaux(proId) {
  resa.pro = _prosListe[proId];
  resa.debut = null;
  resa.fourniture = false;
  resa.lieu = null;
  const lx = resa.pro.lieux || 'domicile';
  resa.ouSalon = lx === 'salon';
  resa.deplacement = resa.ouSalon ? 0 : (resa.pro.depEstime || 0);
  resa.options = []; resa.optionsPrix = 0; resa.regles = null; resa.modePaiement = 'especes';
  resa.coiffeuse = null; resa.equipe = [];
  const p = resa.prestation;
  const auj = aujourdhui();
  const max = new Date(Date.now() + 60 * 864e5).toLocaleDateString('en-CA', { timeZone: CONFIG.fuseau });
  let blocFourn = '';
  if (p.fourniture) {
    const f = FOURN[p.fourniture];
    blocFourn = `
      <label>Fournitures</label>
      <label class="optFourn"><input type="radio" name="fourn" checked onchange="cliFourniture(false)"> J'apporte ${f.mes}</label>
      ${resa.pro.prixFourniture != null
        ? `<label class="optFourn"><input type="radio" name="fourn" onchange="cliFourniture(true)"> Le coiffeur apporte ${f.les} (+${fmtPrix(resa.pro.prixFourniture, resa.pro.devise)})</label>`
        : `<p class="doux" style="font-size:.85rem">Ce coiffeur n'apporte pas ${f.les} : pense à prévoir ${f.mes}.</p>`}`;
  }
  const res = resume();
  const moi = etat.profil;
  const back = resa.formule ? retour('Formules', 'cliFormules()') : retour('Coiffeurs', 'cliChoisirPro()');
  const contenuFormule = resa.formule
    ? `<p class="doux" style="font-size:.85rem">${resa.formule.items.map(i => esc(i.prestation.nom) + (i.offerte ? '<span class="offerte">OFFERT</span>' : '')).join(' · ')}</p>` : '';
  afficher(`
    ${back}
    <h2>${esc(p.nom)}</h2>
    <p class="doux">avec <b>${esc(resa.pro.nom || 'Coiffeur Mouss')}</b> · ${dureeResa()} min${res ? ' · ' + res : ''}</p>
    ${contenuFormule}
    <div id="cEquipe"></div>
    ${blocFourn}
    <div id="cOptions"></div>
    <div id="cPaiement"></div>
    ${choixLieu()}
    <div id="zoneAdrClient" style="${resa.ouSalon ? 'display:none' : ''}">
    <label>Adresse du rendez-vous</label>
    <input type="text" id="cAdr" placeholder="Numéro et rue" value="${esc(moi.adresse)}" onchange="cliCalculerDeplacement()">
    <div style="display:flex;gap:10px">
      <div style="flex:0 0 34%"><label>Code postal</label>
        <input type="text" id="cCp" inputmode="numeric" autocomplete="postal-code" maxlength="12" placeholder="75011" value="${esc(moi.code_postal || '')}"></div>
      <div style="flex:1"><label>Ville (et pays si besoin)</label>
        <input type="text" id="cVille" placeholder="Ex : Paris" value="${esc(moi.ville)}" onchange="cliCalculerDeplacement()"></div>
    </div>
    </div>
    <div class="total"><span>Total</span><span class="prix" id="cTotal">${fmtPrix(prixTotal(), resa.pro.devise)}</span></div>
    <p class="doux" id="cTotalInfo" style="font-size:.8rem;margin-top:-6px"></p>
    <label>Date</label>
    <input type="date" id="cDate" min="${auj}" max="${max}"
           value="${resa.date && resa.date >= auj ? resa.date : auj}" onchange="cliChargerCreneaux()">
    <label>Heure</label>
    <div id="cCreneaux"></div>
    <label>Remarque (optionnel)</label>
    <textarea id="cNote" rows="2" placeholder="Type de cheveux, envies, couleur précise…"></textarea>
    <div id="cRegles"></div>
    <button class="btn" id="btnGo" onclick="cliConfirmer()">Confirmer la réservation</button>
    <div class="msg" id="msg"></div>`);
  cliChargerCreneaux();
  if (!resa.ouSalon && $('cVille').value.trim()) cliCalculerDeplacement();
  cliChargerOptions();
}

// À domicile ou au salon (selon ce que propose le pro)
function choixLieu() {
  const lx = resa.pro.lieux || 'domicile';
  const ville = esc(resa.pro.salon_ville || resa.pro.ville || '');
  const salonTxt = `💈 Au salon${resa.pro.salon_nom ? ' « ' + esc(resa.pro.salon_nom) + ' »' : ''}${ville ? ' à ' + ville : ''}`;
  if (lx === 'domicile') return `<label>Lieu</label><p class="doux" style="font-size:.88rem">🏠 À domicile : le pro vient chez toi.</p>`;
  if (lx === 'salon') return `<label>Lieu</label><p class="doux" style="font-size:.88rem">${salonTxt}. Pas de frais de déplacement.<br><span class="fourchette">L'adresse exacte s'affiche après la confirmation du rendez-vous.</span></p>`;
  return `<label>Lieu</label>
    <label class="optFourn"><input type="radio" name="lieuResa" ${resa.ouSalon ? '' : 'checked'} onchange="cliChoisirLieu(false)"> 🏠 À domicile (le pro vient chez toi)</label>
    <label class="optFourn"><input type="radio" name="lieuResa" ${resa.ouSalon ? 'checked' : ''} onchange="cliChoisirLieu(true)"> ${salonTxt} · sans frais de déplacement</label>
    <p class="fourchette" id="infoSalon" style="${resa.ouSalon ? '' : 'display:none'}">L'adresse exacte du salon s'affiche après la confirmation du rendez-vous.</p>`;
}
function cliChoisirLieu(salon) {
  resa.ouSalon = salon;
  $('zoneAdrClient').style.display = salon ? 'none' : '';
  if ($('infoSalon')) $('infoSalon').style.display = salon ? '' : 'none';
  if (salon) { resa.deplacement = 0; majTotal(); $('cTotalInfo').textContent = 'Au salon : pas de frais de déplacement.'; }
  else if ($('cVille').value.trim()) cliCalculerDeplacement();
  else { resa.deplacement = resa.pro.depEstime || 0; majTotal(); }
}

// Options du pro (perles, mèches…) et ses règles à accepter
async function cliChargerOptions() {
  const { data } = await db.rpc('infos_reservation', { p_pro: resa.pro.id, p_prestation: resa.prestation.id });
  if (!data) return;
  const dv = resa.pro.devise;
  if (!resa.formule && (data.options || []).length && $('cOptions')) {
    $('cOptions').innerHTML = `<label>Options proposées par ${esc((resa.pro.nom || 'le pro').split(' ')[0])}</label>` +
      data.options.map(o => `<label class="optFourn"><input type="checkbox" data-id="${o.id}" data-prix="${o.prix}" onchange="cliMajOptions()"> ${esc(o.nom)} (+${fmtPrix(o.prix, dv)})</label>`).join('');
  }
  if ($('cPaiement')) {
    const modes = [
      data.especes !== false && ['especes', '💶 En espèces le jour du rendez-vous'],
      data.wero && ['wero', '📱 Wero / virement instantané (après confirmation du pro)'],
      data.carte && ['carte', '💳 Par carte bancaire (après confirmation du pro)']
    ].filter(Boolean);
    if (!modes.length) modes.push(['especes', '💶 En espèces le jour du rendez-vous']);
    resa.modePaiement = modes[0][0];
    $('cPaiement').innerHTML = `<label>Paiement</label>` + (modes.length > 1
      ? modes.map((m, i) => `<label class="optFourn"><input type="radio" name="modePaie" ${i ? '' : 'checked'} onchange="resa.modePaiement = '${m[0]}'"> ${m[1]}</label>`).join('')
      : `<p class="doux" style="font-size:.88rem">Ce pro accepte uniquement : ${modes[0][1]}.</p>`);
  }
  if (data.regles && $('cRegles')) {
    resa.regles = data.regles;
    $('cRegles').innerHTML = `
      <div class="carte" style="margin-top:14px;border-left-color:var(--orange)">
        <h3>Les règles de ${esc((resa.pro.nom || 'ton pro').split(' ')[0])}</h3>
        <p class="doux" style="white-space:pre-line;font-size:.88rem">${esc(data.regles)}</p>
        <label class="optFourn"><input type="checkbox" id="cReglesOk"> J'ai lu et j'accepte ces règles</label>
      </div>`;
  }
}
function cliMajOptions() {
  const cases = [...document.querySelectorAll('#cOptions input[type=checkbox]:checked')];
  resa.options = cases.map(c => c.dataset.id);
  resa.optionsPrix = cases.reduce((s, c) => s + Number(c.dataset.prix), 0);
  majTotal();
}

function majTotal() {
  if ($('cTotal')) $('cTotal').textContent = fmtPrix(prixTotal(), resa.pro.devise);
}

function cliFourniture(parPro) {
  resa.fourniture = parPro;
  majTotal();
}

async function cliCalculerDeplacement() {
  const adr = $('cAdr').value.trim();
  const ville = $('cVille').value.trim();
  if (!ville) { resa.lieu = null; return; }
  $('cTotalInfo').textContent = 'Calcul du total…';
  const cpSaisi = $('cCp') ? $('cCp').value.trim() : '';
  const geo = await geocoderAdresse([adr, [cpSaisi, ville].filter(Boolean).join(' ')].filter(Boolean).join(', '));
  if ($('cCp') && !cpSaisi && geo && geo.code_postal) $('cCp').value = geo.code_postal;
  resa.lieu = {
    code_postal: cpSaisi || (geo && geo.code_postal) || null,
    adresse: adr,
    ville: geo && geo.ville ? geo.ville : ville,
    region: geo ? geo.region : null,
    lat: geo ? geo.lat : null,
    lon: geo ? geo.lon : null
  };
  const { data, error } = await db.rpc('prix_deplacement', {
    p_pro: resa.pro.id, p_lat: resa.lieu.lat, p_lon: resa.lieu.lon, p_region: resa.lieu.region, p_ville: resa.lieu.ville
  });
  resa.deplacement = error ? 0 : Number(data || 0);
  majTotal();
  $('cTotalInfo').textContent = geo ? 'Total déplacement compris.' : 'Adresse non trouvée : total estimé selon la ville.';
}

async function cliChargerCreneaux() {
  const d = $('cDate').value;
  resa.date = d;
  resa.debut = null;
  const zone = $('cCreneaux');
  if (!d) { zone.innerHTML = ''; return; }
  zone.innerHTML = '<p class="doux">Recherche des créneaux…</p>';
  const dow = new Date(d + 'T12:00').getDay();
  const [dispo, abs, occ, inf] = await Promise.all([
    db.from('disponibilites').select('heure_debut, heure_fin').eq('pro_id', resa.pro.id).eq('jour_semaine', dow),
    db.from('absences').select('id').eq('pro_id', resa.pro.id).lte('date_debut', d).gte('date_fin', d),
    db.rpc('creneaux_occupes', { p_pro: resa.pro.id, p_jour: d }),
    db.rpc('infos_creneaux', { p_pro: resa.pro.id, p_jour: d })
  ]);
  const err = dispo.error || abs.error || occ.error;
  if (err) { zone.innerHTML = `<p class="msg err">${esc(traduire(err))}</p>`; return; }
  if (abs.data.length) { zone.innerHTML = '<p class="doux">Le coiffeur est absent ce jour-là. Choisis une autre date.</p>'; return; }
  // Planning du pro : pause entre deux rendez-vous, maximum par jour, créneaux bloqués
  const info = !inf.error && inf.data ? inf.data : null;
  const equipe = info && Array.isArray(info.equipe) ? info.equipe : [];
  resa.equipe = equipe;
  afficherChoixEquipe();
  if (equipe.length) return creneauxEquipe(zone, d, dispo.data, info, equipe);
  if (info && info.max_jour && info.nb >= info.max_jour) { zone.innerHTML = '<p class="doux">Ce coiffeur est complet ce jour-là. Choisis une autre date.</p>'; return; }
  const pause = (info ? Number(info.pause || 0) : 0) * 60000;
  const dureeMin = dureeResa();
  const limite = Date.now() + 2 * 3600000;
  const pris = (occ.data || []).map(o => [new Date(o.debut).getTime() - pause, new Date(o.fin).getTime() + pause])
    .concat(info ? (info.occupes || []).map(o => [new Date(o.debut).getTime() - (o.bloque ? 0 : pause), new Date(o.fin).getTime() + (o.bloque ? 0 : pause)]) : []);
  const liste = [];
  for (const plage of dispo.data) {
    const [h1, m1] = plage.heure_debut.split(':').map(Number);
    const [h2, m2] = plage.heure_fin.split(':').map(Number);
    for (let t = h1 * 60 + m1; t + dureeMin <= h2 * 60 + m2; t += 30) {
      const hm = String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
      const debut = new Date(parisISO(d, hm)).getTime();
      const fin = debut + dureeMin * 60000;
      if (debut < limite) continue;
      if (pris.some(([a, b]) => debut < b && fin > a)) continue;
      liste.push({ hm, iso: new Date(debut).toISOString() });
    }
  }
  if (!liste.length) { zone.innerHTML = '<p class="doux">Aucun créneau libre ce jour-là. Essaie une autre date.</p>'; return; }
  zone.innerHTML = `<div class="creneaux">${liste.map(c =>
    `<button class="creneau" data-iso="${c.iso}" onclick="cliChoisirHeure(this)">${c.hm}</button>`).join('')}</div>`;
}

// Salon avec plusieurs coiffeuses : la cliente choisit sa coiffeuse ou « Peu importe »
function afficherChoixEquipe() {
  const z = $('cEquipe');
  if (!z) return;
  const eq = resa.equipe || [];
  if (resa.coiffeuse && !eq.some(c => c.id === resa.coiffeuse)) resa.coiffeuse = null;
  if (!eq.length) { z.innerHTML = ''; return; }
  z.innerHTML = `<label>Avec qui ?</label><div class="choixEquipe">
    <button class="puceEquipe${resa.coiffeuse ? '' : ' sel'}" onclick="cliChoisirCoiffeuse(null)">✨ Peu importe</button>
    ${eq.map(c => `<button class="puceEquipe${resa.coiffeuse === c.id ? ' sel' : ''}" onclick="cliChoisirCoiffeuse(${Number(c.id)})"><i style="background:${esc(c.couleur || '#c9a44c')}"></i>${esc(c.prenom)}</button>`).join('')}
  </div>`;
}
function cliChoisirCoiffeuse(id) {
  resa.coiffeuse = id;
  afficherChoixEquipe();
  cliChargerCreneaux();
}
function creneauxEquipe(zone, d, plages, info, equipe) {
  const pause = Number(info.pause || 0) * 60000;
  const dureeMin = dureeResa();
  const limite = Date.now() + 2 * 3600000;
  const occ = info.occupes || [];
  const candidates = resa.coiffeuse ? equipe.filter(c => c.id === resa.coiffeuse) : equipe;
  // Ce qui occupe une coiffeuse : ses RDV (+ pause), ses créneaux bloqués, ceux de tout le salon, et les anciens RDV sans coiffeuse
  const prisDe = c => occ.filter(o => o.coiffeuse_id == null || Number(o.coiffeuse_id) === Number(c.id))
    .map(o => [new Date(o.debut).getTime() - (o.bloque ? 0 : pause), new Date(o.fin).getTime() + (o.bloque ? 0 : pause)]);
  const complet = c => info.max_jour && occ.filter(o => !o.bloque && Number(o.coiffeuse_id) === Number(c.id)).length >= info.max_jour;
  const libres = candidates.filter(c => !complet(c)).map(c => prisDe(c));
  if (!libres.length) {
    zone.innerHTML = `<p class="doux">${resa.coiffeuse ? 'Cette coiffeuse est complète ce jour-là. Choisis « Peu importe » ou une autre date.' : 'Le salon est complet ce jour-là. Choisis une autre date.'}</p>`;
    return;
  }
  const liste = [];
  for (const plage of plages) {
    const [h1, m1] = plage.heure_debut.split(':').map(Number);
    const [h2, m2] = plage.heure_fin.split(':').map(Number);
    for (let t = h1 * 60 + m1; t + dureeMin <= h2 * 60 + m2; t += 30) {
      const hm = String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
      const debut = new Date(parisISO(d, hm)).getTime();
      const fin = debut + dureeMin * 60000;
      if (debut < limite) continue;
      if (!libres.some(pris => !pris.some(([a, b]) => debut < b && fin > a))) continue;
      liste.push({ hm, iso: new Date(debut).toISOString() });
    }
  }
  if (!liste.length) {
    zone.innerHTML = `<p class="doux">Aucun créneau libre ce jour-là${resa.coiffeuse ? ' pour cette coiffeuse. Essaie « Peu importe » ou' : '. Essaie'} une autre date.</p>`;
    return;
  }
  zone.innerHTML = `<div class="creneaux">${liste.map(c =>
    `<button class="creneau" data-iso="${c.iso}" onclick="cliChoisirHeure(this)">${c.hm}</button>`).join('')}</div>`;
}

function cliChoisirHeure(bouton) {
  document.querySelectorAll('.creneau').forEach(b => b.classList.remove('sel'));
  bouton.classList.add('sel');
  resa.debut = bouton.dataset.iso;
}

// 8. Confirmation
async function cliConfirmer() {
  const note = $('cNote').value.trim();
  if (!resa.ouSalon && !$('cAdr').value.trim()) return message('msg', "Indique l'adresse du rendez-vous.");
  if (!resa.ouSalon && !$('cVille').value.trim()) return message('msg', 'Indique la ville du rendez-vous.');
  if (!resa.debut) return message('msg', 'Choisis une heure.');
  if (resa.regles && !($('cReglesOk') && $('cReglesOk').checked)) return message('msg', 'Lis et accepte les règles du pro pour réserver.');
  const b = $('btnGo');
  occupe(b, true, 'Réservation…');
  if (resa.ouSalon) resa.lieu = { adresse: null, ville: resa.pro.salon_ville || resa.pro.ville || null, region: null, lat: null, lon: null };
  else if (!resa.lieu) await cliCalculerDeplacement();
  const debut = resa.debut;
  const fin = new Date(new Date(debut).getTime() + dureeResa() * 60000).toISOString();
  const { error } = await db.from('reservations').insert({
    client_id: etat.profil.id, pro_id: resa.pro.id, prestation_id: resa.prestation.id,
    formule_id: resa.formule ? resa.formule.id : null,
    debut, fin, adresse: resa.lieu.adresse, ville: resa.lieu.ville, region: resa.lieu.region,
    code_postal: resa.ouSalon ? (resa.pro.salon_cp || null) : (($('cCp') && $('cCp').value.trim()) || resa.lieu.code_postal || null),
    lat: resa.lieu.lat, lon: resa.lieu.lon, note: note || null, longueur: resa.longueur,
    couleur: resa.couleur, fourniture_par_pro: resa.fourniture,
    options: resa.options && resa.options.length ? resa.options : null,
    regles_acceptees: !!resa.regles,
    mode_paiement: ['carte', 'wero'].includes(resa.modePaiement) ? resa.modePaiement : 'especes',
    lieu: resa.ouSalon ? 'salon' : 'domicile',
    ...(resa.equipe && resa.equipe.length ? { coiffeuse_id: resa.coiffeuse || null } : {})
  });
  occupe(b, false, 'Confirmer la réservation');
  if (error) {
    if (error.code === '23P01') {
      message('msg', "Ce créneau vient d'être réservé. Choisis une autre heure.");
      return cliChargerCreneaux();
    }
    return message('msg', traduire(error));
  }
  if (!resa.ouSalon) {
    const r = await db.from('profiles').update({
      adresse: resa.lieu.adresse, ville: resa.lieu.ville, region: resa.lieu.region, lat: resa.lieu.lat, lon: resa.lieu.lon,
      ...((($('cCp') && $('cCp').value.trim()) || resa.lieu.code_postal) ? { code_postal: ($('cCp') && $('cCp').value.trim()) || resa.lieu.code_postal } : {})
    }).eq('id', etat.profil.id).select().single();
    if (r.data) etat.profil = r.data;
  }

  const p = resa.prestation;
  const res = resume();
  const fourn = p.fourniture ? (resa.fourniture ? `Le coiffeur apporte ${FOURN[p.fourniture].les}` : `Tu apportes ${FOURN[p.fourniture].mes}`) : '';
  afficher(`
    <div class="centre" style="padding:30px 0">
      <div style="font-size:3rem;color:var(--or)">✓</div>
      <h2>Demande envoyée</h2>
      <div class="carte" style="text-align:left">
        <h3>${resa.formule ? '✦ ' : ''}${esc(p.nom)}</h3>
        ${resa.formule ? `<p class="doux" style="font-size:.85rem">${resa.formule.items.map(i => esc(i.prestation.nom) + (i.offerte ? '<span class="offerte">OFFERT</span>' : '')).join(' · ')}</p>` : ''}
        <p class="doux" style="text-transform:capitalize">${fmtJour(debut)} à ${fmtHeure(debut)}</p>
        ${res ? `<p class="doux">${res}</p>` : ''}
        ${fourn ? `<p class="doux">${fourn}</p>` : ''}
        <p class="doux">avec ${esc(resa.pro.nom || 'Coiffeur Mouss')}${resa.coiffeuse ? ' · ' + esc((resa.equipe.find(c => c.id === resa.coiffeuse) || {}).prenom || '') : ''}</p>
        <p class="doux">${resa.ouSalon ? '💈 Au salon · l\'adresse s\'affiche dans « Mes RDV » après confirmation' : '🏠 ' + esc(resa.lieu.adresse) + ', ' + esc(resa.lieu.ville)}</p>
        <div class="total"><span>Total</span><span class="prix">${fmtPrix(prixTotal(), resa.pro.devise)}</span></div>
      </div>
      <p class="doux">Le coiffeur va confirmer ton rendez-vous. Tu suivras son statut dans « Mes RDV ».</p>
      <button class="btn" onclick="activerMenu('rdv'); cliMesRdv()">Voir mes rendez-vous</button>
    </div>`);
}

// Mes rendez-vous (le client voit seulement le total)
async function cliMesRdv() {
  chargement();
  const { data, error } = await db.from('reservations')
    .select('id, debut, fin, prix, devise, adresse, ville, lieu, statut, longueur, couleur, fourniture_par_pro, absence_client, options, mode_paiement, paiement_statut, paiement_session, pro_id, prestation_id, formule_id, formule:formules(nom), prestation:prestations(nom, selon_longueur, fourniture), pro:profiles!reservations_pro_id_fkey(nom, telephone), coiffeuse:equipe(prenom)')
    .eq('client_id', etat.profil.id).order('debut', { ascending: false }).limit(50);
  if (error) return erreurEcran(error);
  const [mesAvis, mesRecl] = await Promise.all([
    db.from('avis').select('reservation_id, note').eq('client_id', etat.profil.id),
    db.from('reclamations').select('reservation_id, statut').eq('auteur_id', etat.profil.id)
  ]);
  const avisDe = {}, reclDe = {};
  (mesAvis.data || []).forEach(a => { avisDe[a.reservation_id] = a; });
  (mesRecl.data || []).forEach(a => { reclDe[a.reservation_id] = a; });
  const libRecl = { en_attente: 'Réclamation en cours d\'examen', validee: 'Réclamation acceptée', rejetee: 'Réclamation non retenue' };
  const maintenant = Date.now();
  const actif = r => ['en_attente', 'confirmee'].includes(r.statut) && new Date(r.fin).getTime() >= maintenant;
  const avenir = data.filter(actif).reverse();
  const passes = data.filter(r => !actif(r));
  const libelle = { en_attente: 'En attente de confirmation', confirmee: 'Confirmé', annulee: 'Annulé', terminee: 'Terminé' };
  const carte = r => {
    const p = r.prestation || {};
    const titre = r.formule ? '✦ Formule ' + esc(r.formule.nom) : esc(p.nom);
    const det = [
      r.longueur && r.longueur !== 'mi_longue' ? (LONGUEURS.find(l => l[0] === r.longueur) || [, ''])[1] : '',
      r.couleur ? 'Couleur : ' + esc(r.couleur) : '',
      r.fourniture_par_pro ? 'Le coiffeur apporte les fournitures' : ''
    ].filter(Boolean).join(' · ');
    return `
    <div class="carte">
      <div style="display:flex;justify-content:space-between;gap:10px">
        <h3>${titre}</h3><span class="prix">${fmtPrix(r.prix, r.devise)}</span>
      </div>
      <p class="doux" style="text-transform:capitalize">${fmtJour(r.debut)} à ${fmtHeure(r.debut)}</p>
      ${det ? `<p class="doux" style="font-size:.9rem">${det}</p>` : ''}
      ${(r.options || []).length ? `<p class="doux" style="font-size:.85rem">Options : ${r.options.map(o => esc(o.nom)).join(', ')}</p>` : ''}
      <p class="doux">avec ${esc(r.pro && r.pro.nom)}${r.coiffeuse && r.coiffeuse.prenom ? ' · ' + esc(r.coiffeuse.prenom) : ''}</p>
      ${r.lieu === 'salon'
        ? (actif(r) && r.statut === 'confirmee' ? `<p class="doux" id="salon-${r.id}">💈 Au salon · chargement de l'adresse…</p>` : `<p class="doux">💈 Au salon${r.statut === 'en_attente' ? ' · adresse après confirmation' : ''}</p>`)
        : (r.adresse ? `<p class="doux" style="font-size:.85rem">🏠 ${esc(r.adresse)}${r.ville ? ', ' + esc(r.ville) : ''}</p>` : '')}
      ${actif(r) && r.statut === 'confirmee' && typeof appelerRdv === 'function'
        ? `<button class="btn contour" style="display:inline-block;width:auto;margin:8px 0 4px;padding:0 16px" onclick="appelerRdv('${r.id}')">📞 Appeler ${esc(r.pro && r.pro.nom || 'mon coiffeur')}</button>` : ''}
      <p class="statut-${r.statut}" style="font-size:.85rem;margin-top:4px">${r.absence_client ? 'Absence signalée par le coiffeur' : libelle[r.statut]}</p>
      ${r.mode_paiement === 'carte' ? `<p class="${r.paiement_statut === 'paye' ? 'vert' : 'doux'}" style="font-size:.85rem">💳 ${r.paiement_statut === 'paye' ? 'Payé par carte' : r.paiement_statut === 'rembourse' ? 'Remboursé' : r.statut === 'confirmee' ? 'À payer par carte' : 'Paiement par carte après confirmation du pro'}</p>` : ''}
      ${r.mode_paiement === 'wero' ? `<p class="${r.paiement_statut === 'paye' ? 'vert' : 'doux'}" style="font-size:.85rem">📱 ${r.paiement_statut === 'paye' ? 'Payé par Wero ✓' : r.paiement_statut === 'declare' ? 'Paiement Wero envoyé, en attente de confirmation' : r.statut === 'confirmee' ? 'À payer par Wero' : 'Paiement Wero après confirmation du pro'}</p>` : ''}
      ${r.mode_paiement === 'wero' && r.paiement_statut === 'a_payer' && ['confirmee', 'terminee'].includes(r.statut) && typeof payerWero === 'function'
        ? `<button class="btn" style="margin:8px 0" onclick="payerWero('${r.id}')">📱 Payer ${fmtPrix(r.prix, r.devise)} avec Wero</button>` : ''}
      ${r.mode_paiement === 'carte' && r.paiement_statut === 'a_payer' && r.statut === 'confirmee' && typeof payerRdv === 'function'
        ? `<button class="btn" style="margin:8px 0" onclick="payerRdv('${r.id}', ${Number(r.prix) || 0}, '${esc(r.devise || '')}')">💳 Payer ${fmtPrix(r.prix, r.devise)}</button>` : ''}
      ${typeof boutonAgenda === 'function' ? boutonAgenda(r, 'Mouss · ' + titre.replace(/<[^>]+>/g, '')) : ''}
      ${actif(r) ? `
        ${typeof ouvrirConversation === 'function'
          ? `<button class="lien" onclick="ouvrirConversation('${r.id}')">💬 Messages et changement d'horaire</button><br>` : ''}
        <button class="lien" style="color:var(--rouge)" onclick="cliAnnuler('${r.id}')">Annuler ce rendez-vous</button>` : ''}
      ${r.statut === 'terminee' ? (avisDe[r.id]
        ? `<p class="doux" style="font-size:.85rem;margin-top:6px">Ton avis : <span class="etoiles">${etoiles(avisDe[r.id].note)}</span></p>`
        : `<button class="btn" style="margin-top:10px" onclick="cliAvis('${r.id}')">★ Laisser un avis</button>`) : ''}
      ${r.statut === 'terminee' && !r.formule_id && r.prestation_id && typeof cliReserverChez === 'function'
        ? `<button class="btn contour" style="margin-top:8px" onclick="cliReserverChez('${r.pro_id}', ${r.prestation_id})">↻ Reprendre rendez-vous</button>` : ''}
      ${reclDe[r.id]
        ? `<p class="doux" style="font-size:.8rem;margin-top:6px">⚠ ${libRecl[reclDe[r.id].statut]}</p>`
        : (['confirmee', 'terminee', 'annulee'].includes(r.statut) && new Date(r.debut).getTime() > maintenant - 30 * 86400000
          ? `<br><button class="lien" style="font-size:.8rem;color:var(--gris)" onclick="cliReclamation('${r.id}')">Signaler un problème</button>` : '')}
      <div class="msg" id="m-${r.id}"></div>
    </div>`;
  };
  afficher(`
    <h2>Mes rendez-vous</h2>
    ${avenir.length ? avenir.map(carte).join('') : `
      <div class="carte"><p class="doux">Aucun rendez-vous à venir.</p>
        <button class="btn contour" onclick="activerMenu('reserver'); cliReserver()">Réserver</button></div>`}
    ${passes.length ? `<div class="jour">Historique</div>` + passes.map(carte).join('') : ''}`);
  if (typeof verifierPaiementsEnAttente === 'function') verifierPaiementsEnAttente(data);
  data.filter(r => r.lieu === 'salon' && r.statut === 'confirmee').forEach(async r => {
    const { data: a } = await db.rpc('adresse_salon_rdv', { p_resa: r.id });
    const z = $('salon-' + r.id); if (!z || !a) return;
    const txt = [a.adresse, [a.code_postal, a.ville].filter(Boolean).join(' ')].filter(Boolean).join(', ');
    z.innerHTML = `💈 <b>${esc(a.nom || 'Salon')}</b> : ${esc(txt)} · <a class="lien" style="margin:0" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(txt)}">Itinéraire</a>`;
  });
}

async function cliAnnuler(id) {
  if (!confirm('Annuler ce rendez-vous ?')) return;
  const { error } = await db.rpc('changer_statut', { p_reservation: id, p_statut: 'annulee' });
  if (error) return message('m-' + id, traduire(error));
  if (typeof rembourserSiPaye === 'function') rembourserSiPaye(id);
  cliMesRdv();
}

// ---------- AVIS ----------
let _noteChoisie = 0;

function cliAvis(id) {
  _noteChoisie = 0;
  afficher(`
    ${retour('Mes rendez-vous', 'cliMesRdv()')}
    <h2>Ton avis</h2>
    <p class="doux">Comment s'est passée ta prestation ?</p>
    <div class="choixEtoiles" id="etoilesAvis">
      ${[1, 2, 3, 4, 5].map(n => `<button type="button" onclick="cliNote(${n})">★</button>`).join('')}
    </div>
    <label>Ton commentaire (facultatif)</label>
    <textarea id="aCom" rows="4" maxlength="1000" placeholder="Ponctualité, qualité, accueil…"></textarea>
    <button class="btn" id="btnAvis" onclick="cliEnvoyerAvis('${id}')">Publier mon avis</button>
    <div class="msg" id="msgAvis"></div>`);
}

function cliNote(n) {
  _noteChoisie = n;
  document.querySelectorAll('#etoilesAvis button').forEach((b, k) => b.classList.toggle('on', k < n));
}

async function cliEnvoyerAvis(id) {
  if (!_noteChoisie) return message('msgAvis', 'Choisis une note en touchant les étoiles.');
  const b = $('btnAvis');
  occupe(b, true, 'Envoi…');
  const { error } = await db.rpc('laisser_avis', { p_reservation: id, p_note: _noteChoisie, p_commentaire: $('aCom').value.trim() || null });
  occupe(b, false, 'Publier mon avis');
  if (error) return message('msgAvis', traduire(error));
  cliMesRdv();
}

// ---------- RÉCLAMATIONS ----------
function cliReclamation(id) {
  afficher(`
    ${retour('Mes rendez-vous', 'cliMesRdv()')}
    <h2>Signaler un problème</h2>
    <p class="doux" style="margin-bottom:10px">Ta réclamation est examinée par l'équipe Mouss. Le coiffeur ne voit pas ton nom.</p>
    <label>Motif</label>
    <select id="rMotif">${Object.entries(MOTIFS_RECLAMATION).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>
    <label>Explique ce qui s'est passé</label>
    <textarea id="rDet" rows="5" maxlength="2000" placeholder="Date, heure, ce qui ne va pas…"></textarea>
    <p class="doux" style="font-size:.8rem">Merci d'être honnête : les fausses réclamations peuvent entraîner la désactivation de ton compte.</p>
    <button class="btn" id="btnRecl" onclick="cliEnvoyerReclamation('${id}')">Envoyer la réclamation</button>
    <div class="msg" id="msgRecl"></div>`);
}

async function cliEnvoyerReclamation(id) {
  const det = $('rDet').value.trim();
  if (det.length < 10) return message('msgRecl', 'Explique le problème en quelques mots (10 caractères minimum).');
  const b = $('btnRecl');
  occupe(b, true, 'Envoi…');
  const { error } = await db.rpc('deposer_reclamation', { p_reservation: id, p_motif: $('rMotif').value, p_details: det });
  occupe(b, false, 'Envoyer la réclamation');
  if (error) return message('msgRecl', traduire(error));
  afficher(`
    <div class="centre" style="padding:30px 0">
      <div style="font-size:3rem;color:var(--or)">✓</div>
      <h2>Réclamation envoyée</h2>
      <p class="doux">Merci. L'équipe Mouss va l'examiner et tu verras sa réponse dans « Mes RDV ».</p>
      <button class="btn" onclick="cliMesRdv()">Retour à mes rendez-vous</button>
    </div>`);
}

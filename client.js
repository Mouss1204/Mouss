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
</style>`);

const UNIVERS = {
  afro: { nom: 'Afro', texte: 'Cheveux crépus, frisés et texturés' },
  white: { nom: 'White', texte: 'Cheveux lisses et ondulés' },
  mixte: { nom: 'Mixte', texte: 'Bouclés, ongles, cils, sourcils, visage, maquillage, épilation, modelage, mariage' }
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
      pays: p.countrycode || null
    };
  } catch (e) {
    return null;
  }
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
  return resa.pro.prix + Number(resa.deplacement || 0) + f;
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
  chargement();
  const { data, error } = await db.from('prestations').select('*').eq('actif', true).order('ordre');
  if (error) return erreurEcran(error);
  _catalogue = data;
  afficher(`
    <h2>Bonjour ${esc(prenom())}</h2>
    <p class="doux" style="margin-bottom:18px">Choisis ton univers :</p>
    ${Object.entries(UNIVERS).map(([k, u]) => `
      <div class="carte choix univers" onclick="cliPublic('${k}')">
        <h3>${u.nom}</h3>
        <p class="doux">${u.texte}</p>
      </div>`).join('')}
    <div class="carte choix univers" onclick="cliFormules()" style="border-left-color:var(--vert)">
      <h3>✦ Formules et offres</h3>
      <p class="doux">Plusieurs prestations réunies, avec réduction et options offertes</p>
    </div>`);
}

// 2. Femme, homme ou enfant
function cliPublic(univers) {
  resa.univers = univers;
  const dispo = Object.keys(PUBLICS).filter(pub =>
    _catalogue.some(p => p.univers === univers && p.public === pub));
  afficher(`
    ${retour('Univers', 'cliReserver()')}
    <h2>${UNIVERS[univers].nom}</h2>
    <p class="doux" style="margin-bottom:18px">Pour qui ?</p>
    ${dispo.map(pub => `
      <div class="carte choix" onclick="cliPrestations('${pub}')"><h3>${PUBLICS[pub]}</h3></div>`).join('')}`);
}

// 3. Prestations par catégorie
function cliPrestations(pub) {
  resa.public = pub;
  const liste = _catalogue.filter(p => p.univers === resa.univers && p.public === pub);
  let html = `
    ${retour('Pour qui ?', `cliPublic('${resa.univers}')`)}
    <h2>${UNIVERS[resa.univers].nom} · ${PUBLICS[pub]}</h2>`;
  let cat = '';
  for (const p of liste) {
    if (p.categorie !== cat) { html += `<div class="jour">${esc(p.categorie)}</div>`; cat = p.categorie; }
    html += `
      <div class="carte choix" onclick="cliChoisirPrestation(${p.id})">
        <div style="display:flex;justify-content:space-between;gap:10px">
          <h3>${esc(p.nom)}</h3>
          <span class="prix">${fmtPrix(convertir(p.prix_min ?? p.prix_base))}–${fmtPrix(convertir(p.prix_max ?? p.prix_base))}</span>
        </div>
        <p class="doux">${esc(p.description)} · ${p.duree_minutes} min</p>
      </div>`;
  }
  afficher(html);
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
  _prosListe[fo.pro.id] = { ...fo.pro, prix: calc.prix, prixFourniture: calc.prixFourniture, depEstime: dep };
  cliCreneaux(fo.pro.id);
}

// 4. Longueur
function cliLongueur() {
  const p = resa.prestation;
  const back = resa.formule ? retour('Formules', 'cliFormules()') : retour('Prestations', `cliPrestations('${resa.public}')`);
  afficher(`
    ${back}
    <h2>${esc(p.nom)}</h2>
    <p class="doux" style="margin-bottom:18px">Quelle longueur souhaites-tu ?</p>
    ${LONGUEURS.map(([k, nom, c]) => `
      <div class="carte choix" onclick="cliApresLongueur('${k}')">
        <div style="display:flex;justify-content:space-between;gap:10px">
          <h3>${nom}</h3>
          <span class="doux">${c === 1 ? 'prix affiché' : (c < 1 ? '−' : '+') + Math.round(Math.abs(c - 1) * 100) + ' %'}</span>
        </div>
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
    <p class="doux" style="margin-bottom:18px">Quelle couleur souhaites-tu ?</p>
    <div class="palette">
      ${COULEURS.map(([nom, fond], i) => `
        <button class="teinte" onclick="cliChoisirCouleur(${i})">
          <div class="pastille" style="background:${fond}"></div>${nom}
        </button>`).join('')}
    </div>`);
}

function cliChoisirCouleur(i) {
  resa.couleur = COULEURS[i][0];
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
async function cliChoisirPro() {
  const presta = resa.prestation;
  chargement('Recherche des coiffeurs…');
  const pp = await db.from('pro_prestations').select('pro_id, prix, prix_fourniture').eq('prestation_id', presta.id);
  if (pp.error) return erreurEcran(pp.error);
  const ids = pp.data.map(x => x.pro_id).filter(id => id !== etat.profil.id);
  let pros = [];
  if (ids.length) {
    const r = await db.from('pros_publics').select('*').in('id', ids);
    if (r.error) return erreurEcran(r.error);
    pros = r.data;
  }
  const moi = etat.profil;
  _prosListe = {};
  for (const p of pros) {
    const x = pp.data.find(y => y.pro_id === p.id);
    const dv = p.devise || 'EUR';
    const prix = prixResa(x.prix ?? convertir(presta.prix_base, dv));
    let dep = null;
    if (moi.lat) {
      const d = await db.rpc('prix_deplacement', { p_pro: p.id, p_lat: moi.lat, p_lon: moi.lon, p_region: moi.region, p_ville: moi.ville });
      if (!d.error) dep = Number(d.data || 0);
    }
    _prosListe[p.id] = { ...p, prix, prixFourniture: x.prix_fourniture != null ? prixResa(x.prix_fourniture) : null, depEstime: dep };
  }
  const res = resume();
  afficher(`
    ${retourAvantPro()}
    <h2>${esc(presta.nom)}</h2>
    <p class="doux" style="margin-bottom:18px">${dureeResa()} min${res ? ' · ' + res : ''}</p>
    ${pros.length
      ? `<p class="doux" style="margin-bottom:12px">Choisis ton coiffeur :</p>` + pros.map(p => {
        const f = _prosListe[p.id];
        const affiche = f.depEstime != null ? fmtPrix(f.prix + f.depEstime, f.devise) : 'dès ' + fmtPrix(f.prix, f.devise);
        const apporte = presta.fourniture && f.prixFourniture != null
          ? `<p class="doux" style="font-size:.85rem">Peut apporter ${FOURN[presta.fourniture].les} : +${fmtPrix(f.prixFourniture, f.devise)}</p>` : '';
        return `
        <div class="carte choix" onclick="cliCreneaux('${p.id}')">
          <div style="display:flex;justify-content:space-between;gap:10px">
            <h3>${esc(p.nom || 'Coiffeur Mouss')}</h3>
            <span class="prix">${affiche}</span>
          </div>
          ${p.ville ? `<p class="doux" style="font-size:.85rem">${esc(p.ville)}</p>` : ''}
          ${p.bio ? `<p class="doux">${esc(p.bio)}</p>` : ''}
          ${apporte}
        </div>`;
      }).join('')
      : `<div class="carte"><p class="doux">Aucun coiffeur ne propose encore cette prestation. Reviens bientôt !</p></div>`}`);
}

// 7. Fournitures, adresse, date et heure
function cliCreneaux(proId) {
  resa.pro = _prosListe[proId];
  resa.debut = null;
  resa.fourniture = false;
  resa.lieu = null;
  resa.deplacement = resa.pro.depEstime || 0;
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
    ${blocFourn}
    <label>Adresse du rendez-vous</label>
    <input type="text" id="cAdr" placeholder="Numéro et rue" value="${esc(moi.adresse)}" onchange="cliCalculerDeplacement()">
    <label>Ville (et pays si besoin)</label>
    <input type="text" id="cVille" placeholder="Ex : Paris" value="${esc(moi.ville)}" onchange="cliCalculerDeplacement()">
    <div class="total"><span>Total</span><span class="prix" id="cTotal">${fmtPrix(prixTotal(), resa.pro.devise)}</span></div>
    <p class="doux" id="cTotalInfo" style="font-size:.8rem;margin-top:-6px"></p>
    <label>Date</label>
    <input type="date" id="cDate" min="${auj}" max="${max}"
           value="${resa.date && resa.date >= auj ? resa.date : auj}" onchange="cliChargerCreneaux()">
    <label>Heure</label>
    <div id="cCreneaux"></div>
    <label>Remarque (optionnel)</label>
    <textarea id="cNote" rows="2" placeholder="Type de cheveux, envies, couleur précise…"></textarea>
    <button class="btn" id="btnGo" onclick="cliConfirmer()">Confirmer la réservation</button>
    <div class="msg" id="msg"></div>`);
  cliChargerCreneaux();
  if ($('cVille').value.trim()) cliCalculerDeplacement();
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
  const geo = await geocoderAdresse(adr ? adr + ', ' + ville : ville);
  resa.lieu = {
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
  const [dispo, abs, occ] = await Promise.all([
    db.from('disponibilites').select('heure_debut, heure_fin').eq('pro_id', resa.pro.id).eq('jour_semaine', dow),
    db.from('absences').select('id').eq('pro_id', resa.pro.id).lte('date_debut', d).gte('date_fin', d),
    db.rpc('creneaux_occupes', { p_pro: resa.pro.id, p_jour: d })
  ]);
  const err = dispo.error || abs.error || occ.error;
  if (err) { zone.innerHTML = `<p class="msg err">${esc(traduire(err))}</p>`; return; }
  if (abs.data.length) { zone.innerHTML = '<p class="doux">Le coiffeur est absent ce jour-là. Choisis une autre date.</p>'; return; }
  const dureeMin = dureeResa();
  const limite = Date.now() + 2 * 3600000;
  const pris = (occ.data || []).map(o => [new Date(o.debut).getTime(), new Date(o.fin).getTime()]);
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

function cliChoisirHeure(bouton) {
  document.querySelectorAll('.creneau').forEach(b => b.classList.remove('sel'));
  bouton.classList.add('sel');
  resa.debut = bouton.dataset.iso;
}

// 8. Confirmation
async function cliConfirmer() {
  const note = $('cNote').value.trim();
  if (!$('cAdr').value.trim()) return message('msg', "Indique l'adresse du rendez-vous.");
  if (!$('cVille').value.trim()) return message('msg', 'Indique la ville du rendez-vous.');
  if (!resa.debut) return message('msg', 'Choisis une heure.');
  const b = $('btnGo');
  occupe(b, true, 'Réservation…');
  if (!resa.lieu) await cliCalculerDeplacement();
  const debut = resa.debut;
  const fin = new Date(new Date(debut).getTime() + dureeResa() * 60000).toISOString();
  const { error } = await db.from('reservations').insert({
    client_id: etat.profil.id, pro_id: resa.pro.id, prestation_id: resa.prestation.id,
    formule_id: resa.formule ? resa.formule.id : null,
    debut, fin, adresse: resa.lieu.adresse, ville: resa.lieu.ville, region: resa.lieu.region,
    lat: resa.lieu.lat, lon: resa.lieu.lon, note: note || null, longueur: resa.longueur,
    couleur: resa.couleur, fourniture_par_pro: resa.fourniture
  });
  occupe(b, false, 'Confirmer la réservation');
  if (error) {
    if (error.code === '23P01') {
      message('msg', "Ce créneau vient d'être réservé. Choisis une autre heure.");
      return cliChargerCreneaux();
    }
    return message('msg', traduire(error));
  }
  const r = await db.from('profiles').update({
    adresse: resa.lieu.adresse, ville: resa.lieu.ville, region: resa.lieu.region, lat: resa.lieu.lat, lon: resa.lieu.lon
  }).eq('id', etat.profil.id).select().single();
  if (r.data) etat.profil = r.data;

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
        <p class="doux">avec ${esc(resa.pro.nom || 'Coiffeur Mouss')}</p>
        <p class="doux">${esc(resa.lieu.adresse)}, ${esc(resa.lieu.ville)}</p>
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
    .select('id, debut, fin, prix, devise, adresse, ville, statut, longueur, couleur, fourniture_par_pro, formule:formules(nom), prestation:prestations(nom, selon_longueur, fourniture), pro:profiles!reservations_pro_id_fkey(nom, telephone)')
    .eq('client_id', etat.profil.id).order('debut', { ascending: false }).limit(50);
  if (error) return erreurEcran(error);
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
      <p class="doux">avec ${esc(r.pro && r.pro.nom)}${r.statut === 'confirmee' && r.pro && r.pro.telephone
        ? ` · <a href="tel:${esc(r.pro.telephone)}" style="color:var(--or)">${esc(r.pro.telephone)}</a>` : ''}</p>
      <p class="statut-${r.statut}" style="font-size:.85rem;margin-top:4px">${libelle[r.statut]}</p>
      ${actif(r) ? `
        ${typeof ouvrirConversation === 'function'
          ? `<button class="lien" onclick="ouvrirConversation('${r.id}')">💬 Messages et changement d'horaire</button><br>` : ''}
        <button class="lien" style="color:var(--rouge)" onclick="cliAnnuler('${r.id}')">Annuler ce rendez-vous</button>` : ''}
      <div class="msg" id="m-${r.id}"></div>
    </div>`;
  };
  afficher(`
    <h2>Mes rendez-vous</h2>
    ${avenir.length ? avenir.map(carte).join('') : `
      <div class="carte"><p class="doux">Aucun rendez-vous à venir.</p>
        <button class="btn contour" onclick="activerMenu('reserver'); cliReserver()">Réserver</button></div>`}
    ${passes.length ? `<div class="jour">Historique</div>` + passes.map(carte).join('') : ''}`);
}

async function cliAnnuler(id) {
  if (!confirm('Annuler ce rendez-vous ?')) return;
  const { error } = await db.rpc('changer_statut', { p_reservation: id, p_statut: 'annulee' });
  if (error) return message('m-' + id, traduire(error));
  cliMesRdv();
    }

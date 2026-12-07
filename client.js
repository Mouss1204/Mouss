// ===== MOUSS — Beauté du Monde : ESPACE CLIENT =====

document.head.insertAdjacentHTML('beforeend', `<style>
.creneaux{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.creneau{padding:11px 0;text-align:center;background:var(--noir2);border:1px solid #333;cursor:pointer;font-size:.9rem;color:var(--creme);font-family:inherit}
.creneau.sel{background:var(--or);color:var(--noir);border-color:var(--or);font-weight:600}
.choix{cursor:pointer}
.prix{color:var(--or);font-weight:600;white-space:nowrap}
.univers{padding:22px 18px}
.univers h3{font-size:1.4rem;color:var(--or);letter-spacing:2px}
</style>`);

const UNIVERS = {
  afro: { nom: 'Afro', texte: 'Cheveux crépus, frisés et texturés' },
  white: { nom: 'White', texte: 'Cheveux lisses et ondulés' },
  mixte: { nom: 'Mixte', texte: 'Cheveux bouclés, ongles, cils, visage, modelage, mariage' }
};
const PUBLICS = { femme: 'Femme', homme: 'Homme', enfant: 'Enfant' };
const LONGUEURS = [
  ['courte', 'Courte', 0.85], ['mi_longue', 'Mi-longue', 1], ['longue', 'Longue', 1.25],
  ['tres_longue', 'Très longue', 1.5], ['extra_longue', 'Extra longue', 1.8]
];
const resa = { univers: null, public: null, prestation: null, longueur: 'mi_longue', pro: null, date: null, debut: null };
let _catalogue = [];
let _prosListe = {};

function coefLongueur(l) {
  const x = LONGUEURS.find(v => v[0] === l);
  return x ? x[2] : 1;
}
function dureeResa() {
  const c = resa.prestation.selon_longueur ? coefLongueur(resa.longueur) : 1;
  return Math.ceil(resa.prestation.duree_minutes * c / 15) * 15;
}
function prixResa(base) {
  const c = resa.prestation.selon_longueur ? coefLongueur(resa.longueur) : 1;
  return Math.round(base * c);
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

function espaceClient() {
  menu([
    { id: 'reserver', icone: '✂', texte: 'Réserver', action: cliReserver },
    { id: 'rdv', icone: '▦', texte: 'Mes RDV', action: cliMesRdv },
    { id: 'profil', icone: '☺', texte: 'Profil', action: ecranProfil }
  ]);
  activerMenu('reserver');
  cliReserver();
}

// 1. Univers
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
      </div>`).join('')}`);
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

// 3. Prestations, par catégorie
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
          <span class="prix">${p.prix_min ?? p.prix_base}–${p.prix_max ?? p.prix_base} ${CONFIG.devise}</span>
        </div>
        <p class="doux">${esc(p.description)} · ${p.duree_minutes} min</p>
      </div>`;
  }
  afficher(html);
}

// 4. Longueur (si la prestation en dépend)
function cliChoisirPrestation(id) {
  resa.prestation = _catalogue.find(p => p.id === id);
  resa.longueur = 'mi_longue';
  if (resa.prestation.selon_longueur) return cliLongueur();
  cliChoisirPro();
}

function cliLongueur() {
  const p = resa.prestation;
  afficher(`
    ${retour('Prestations', `cliPrestations('${resa.public}')`)}
    <h2>${esc(p.nom)}</h2>
    <p class="doux" style="margin-bottom:18px">Quelle longueur souhaites-tu ?</p>
    ${LONGUEURS.map(([k, nom, c]) => `
      <div class="carte choix" onclick="resa.longueur='${k}'; cliChoisirPro()">
        <div style="display:flex;justify-content:space-between;gap:10px">
          <h3>${nom}</h3>
          <span class="doux">${c === 1 ? 'prix affiché' : (c < 1 ? '−' : '+') + Math.round(Math.abs(c - 1) * 100) + ' %'}</span>
        </div>
      </div>`).join('')}`);
}

// 5. Coiffeur
async function cliChoisirPro() {
  const presta = resa.prestation;
  chargement('Recherche des coiffeurs…');
  const pp = await db.from('pro_prestations').select('pro_id, prix').eq('prestation_id', presta.id);
  if (pp.error) return erreurEcran(pp.error);
  const prixDe = {};
  pp.data.forEach(x => { prixDe[x.pro_id] = prixResa(x.prix ?? presta.prix_base); });
  const ids = pp.data.map(x => x.pro_id).filter(id => id !== etat.profil.id);
  let pros = [];
  if (ids.length) {
    const r = await db.from('pros_publics').select('*').in('id', ids);
    if (r.error) return erreurEcran(r.error);
    pros = r.data;
  }
  _prosListe = {};
  pros.forEach(p => { _prosListe[p.id] = { ...p, prix: prixDe[p.id] }; });
  const lib = presta.selon_longueur ? ' · ' + LONGUEURS.find(l => l[0] === resa.longueur)[1] : '';
  const back = presta.selon_longueur
    ? retour('Longueur', 'cliLongueur()')
    : retour('Prestations', `cliPrestations('${resa.public}')`);
  afficher(`
    ${back}
    <h2>${esc(presta.nom)}</h2>
    <p class="doux" style="margin-bottom:18px">${dureeResa()} min${lib}</p>
    ${pros.length
      ? `<p class="doux" style="margin-bottom:12px">Choisis ton coiffeur :</p>` + pros.map(p => `
        <div class="carte choix" onclick="cliCreneaux('${p.id}')">
          <div style="display:flex;justify-content:space-between;gap:10px">
            <h3>${esc(p.nom || 'Coiffeur Mouss')}</h3>
            <span class="prix">${prixDe[p.id]} ${CONFIG.devise}</span>
          </div>
          ${p.bio ? `<p class="doux">${esc(p.bio)}</p>` : ''}
        </div>`).join('')
      : `<div class="carte"><p class="doux">Aucun coiffeur ne propose encore cette prestation. Reviens bientôt !</p></div>`}`);
}

// 6. Date, heure et adresse
function cliCreneaux(proId) {
  resa.pro = _prosListe[proId];
  resa.debut = null;
  const auj = aujourdhui();
  const max = new Date(Date.now() + 60 * 864e5).toLocaleDateString('en-CA', { timeZone: CONFIG.fuseau });
  afficher(`
    ${retour('Coiffeurs', 'cliChoisirPro()')}
    <h2>${esc(resa.prestation.nom)}</h2>
    <p class="doux">avec <b>${esc(resa.pro.nom || 'Coiffeur Mouss')}</b> · ${dureeResa()} min ·
      <span class="prix">${resa.pro.prix} ${CONFIG.devise}</span></p>
    <label>Date</label>
    <input type="date" id="cDate" min="${auj}" max="${max}"
           value="${resa.date && resa.date >= auj ? resa.date : auj}" onchange="cliChargerCreneaux()">
    <label>Heure</label>
    <div id="cCreneaux"></div>
    <label>Adresse du rendez-vous</label>
    <textarea id="cAdr" rows="2" placeholder="Rue, code postal, ville">${esc(etat.profil.adresse)}</textarea>
    <label>Remarque (optionnel)</label>
    <textarea id="cNote" rows="2" placeholder="Type de cheveux, envies…"></textarea>
    <button class="btn" id="btnGo" onclick="cliConfirmer()">Confirmer la réservation</button>
    <div class="msg" id="msg"></div>`);
  cliChargerCreneaux();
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

// 7. Confirmation
async function cliConfirmer() {
  const adresse = $('cAdr').value.trim();
  const note = $('cNote').value.trim();
  if (!resa.debut) return message('msg', 'Choisis une heure.');
  if (!adresse) return message('msg', "Indique l'adresse du rendez-vous.");
  const b = $('btnGo');
  occupe(b, true, 'Réservation…');
  const debut = resa.debut;
  const fin = new Date(new Date(debut).getTime() + dureeResa() * 60000).toISOString();
  const { error } = await db.from('reservations').insert({
    client_id: etat.profil.id, pro_id: resa.pro.id, prestation_id: resa.prestation.id,
    debut, fin, adresse, note: note || null, longueur: resa.longueur
  });
  occupe(b, false, 'Confirmer la réservation');
  if (error) {
    if (error.code === '23P01') {
      message('msg', "Ce créneau vient d'être réservé. Choisis une autre heure.");
      return cliChargerCreneaux();
    }
    return message('msg', traduire(error));
  }
  if (!etat.profil.adresse) {
    const r = await db.from('profiles').update({ adresse }).eq('id', etat.profil.id).select().single();
    if (r.data) etat.profil = r.data;
  }
  afficher(`
    <div class="centre" style="padding:30px 0">
      <div style="font-size:3rem;color:var(--or)">✓</div>
      <h2>Demande envoyée</h2>
      <div class="carte" style="text-align:left">
        <h3>${esc(resa.prestation.nom)}</h3>
        <p class="doux" style="text-transform:capitalize">${fmtJour(debut)} à ${fmtHeure(debut)}</p>
        <p class="doux">avec ${esc(resa.pro.nom || 'Coiffeur Mouss')} · <span class="prix">${resa.pro.prix} ${CONFIG.devise}</span></p>
        <p class="doux">${esc(adresse)}</p>
      </div>
      <p class="doux">Le coiffeur va confirmer ton rendez-vous. Tu suivras son statut dans « Mes RDV ».</p>
      <button class="btn" onclick="activerMenu('rdv'); cliMesRdv()">Voir mes rendez-vous</button>
    </div>`);
}

// Mes rendez-vous
async function cliMesRdv() {
  chargement();
  const { data, error } = await db.from('reservations')
    .select('id, debut, fin, prix, adresse, statut, longueur, prestation:prestations(nom, selon_longueur), pro:profiles!reservations_pro_id_fkey(nom, telephone)')
    .eq('client_id', etat.profil.id).order('debut', { ascending: false }).limit(50);
  if (error) return erreurEcran(error);
  const maintenant = Date.now();
  const actif = r => ['en_attente', 'confirmee'].includes(r.statut) && new Date(r.fin).getTime() >= maintenant;
  const avenir = data.filter(actif).reverse();
  const passes = data.filter(r => !actif(r));
  const libelle = { en_attente: 'En attente de confirmation', confirmee: 'Confirmé', annulee: 'Annulé', terminee: 'Terminé' };
  const carte = r => {
    const lg = r.prestation && r.prestation.selon_longueur
      ? ' · ' + (LONGUEURS.find(l => l[0] === r.longueur) || [, ''])[1] : '';
    return `
    <div class="carte">
      <div style="display:flex;justify-content:space-between;gap:10px">
        <h3>${esc(r.prestation && r.prestation.nom)}</h3><span class="prix">${r.prix} ${CONFIG.devise}</span>
      </div>
      <p class="doux" style="text-transform:capitalize">${fmtJour(r.debut)} à ${fmtHeure(r.debut)}${lg}</p>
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

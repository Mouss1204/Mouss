// ===== MOUSS — Beauté du Monde : ESPACE ADMIN (toi seul) =====

document.head.insertAdjacentHTML('beforeend', `<style>
.stats{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:16px}
.stat{background:var(--noir2);border-left:3px solid var(--or);padding:14px}
.stat b{display:block;font-family:'Playfair Display',serif;font-size:1.8rem;color:var(--or)}
.stat span{font-size:.7rem;color:var(--gris);text-transform:uppercase;letter-spacing:1px}
.tableau{width:100%;border-collapse:collapse;font-size:.82rem;margin:10px 0}
.tableau td,.tableau th{padding:8px 4px;border-bottom:1px solid #2a2a2a;text-align:left}
.tableau th{color:var(--or);font-size:.65rem;text-transform:uppercase;letter-spacing:1px}
.grille3{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.grille3 label,.champ label{margin:6px 0 2px;font-size:.62rem}
.grille3 input{padding:8px}
.filtres{display:flex;gap:8px;margin-bottom:12px}
.filtres input,.filtres select{padding:10px}
.caseLigne{display:flex;align-items:center;gap:8px;text-transform:none;letter-spacing:0;opacity:1;font-size:.9rem;margin:8px 0}
.caseLigne input{width:20px;height:20px;accent-color:var(--or)}
</style>`);

const ADM_UNIVERS = { afro: 'Afro', white: 'White', mixte: 'Mixte', ongles: 'Ongles', cils: 'Cils et sourcils', maquillage: 'Maquillage', barbier: 'Barbier', soins: 'Soins et bien-être', epilation: 'Épilation', henne: 'Henné et beauté orientale' };
const ADM_PUBLICS = { femme: 'Femme', homme: 'Homme', enfant: 'Enfant' };
const ADM_STATUTS = { en_attente: 'En attente', confirmee: 'Confirmé', annulee: 'Annulé', terminee: 'Terminé' };

function espaceAdmin() {
  // Équipe Mouss : pas de catalogue, de commissions ni de réglages (réservés à l'administrateur principal)
  const equipe = typeof estEquipe === 'function' && estEquipe();
  menu(equipe ? [
    { id: 'tableau', icone: '▦', texte: 'Tableau', action: admTableau },
    { id: 'comptes', icone: '☺', texte: 'Comptes', action: admComptes }
  ] : [
    { id: 'tableau', icone: '▦', texte: 'Tableau', action: admTableau },
    { id: 'comptes', icone: '☺', texte: 'Comptes', action: admComptes },
    { id: 'catalogue', icone: '✂', texte: 'Catalogue', action: admCatalogue },
    { id: 'commissions', icone: '€', texte: 'Commissions', action: () => admCommissions() },
    { id: 'reglages', icone: '⚙', texte: 'Réglages', action: admReglages }
  ]);
  activerMenu('tableau');
  admTableau();
}

// ---------- TABLEAU DE BORD ----------
async function admTableau() {
  chargement();
  const debutMois = aujourdhui().slice(0, 8) + '01';
  const [cl, pr, att, mois, recents, com, recl, verifs] = await Promise.all([
    db.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'client'),
    db.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'pro'),
    db.from('reservations').select('id', { count: 'exact', head: true }).eq('statut', 'en_attente'),
    db.from('reservations').select('id', { count: 'exact', head: true }).gte('created_at', debutMois),
    db.from('reservations')
      .select('id, debut, prix, devise, statut, formule:formules(nom), prestation:prestations(nom), client:profiles!reservations_client_id_fkey(nom), pro:profiles!reservations_pro_id_fkey(nom)')
      .order('created_at', { ascending: false }).limit(20),
    db.rpc('commissions_du_mois', { p_mois: aujourdhui() }),
    db.from('reclamations').select('id', { count: 'exact', head: true }).eq('statut', 'en_attente'),
    db.from('verifications_pro').select('pro_id', { count: 'exact', head: true }).eq('statut', 'en_attente')
  ]);
  if (recents.error) return erreurEcran(recents.error);
  const parDevise = {};
  (com.data || []).forEach(c => { parDevise[c.devise] = (parDevise[c.devise] || 0) + Number(c.commission || 0); });

  afficher(`
    <h2>Tableau de bord</h2>
    <div class="stats">
      <div class="stat"><b>${cl.count ?? 0}</b><span>Clients</span></div>
      <div class="stat"><b>${pr.count ?? 0}</b><span>Pros</span></div>
      <div class="stat"><b>${mois.count ?? 0}</b><span>Réservations ce mois</span></div>
      <div class="stat"><b>${att.count ?? 0}</b><span>En attente</span></div>
    </div>
    <div class="carte choix" onclick="admHistorique()" style="border-left-color:var(--vert)">
      <h3>📈 Historique</h3>
      <p class="doux">Visites du site, inscriptions et prestations, jour par jour (7 jours à 1 an)</p>
    </div>
    <div class="carte choix" onclick="admReservations()" style="border-left-color:var(--or)">
      <h3>📋 Toutes les réservations</h3>
      <p class="doux">Chaque rendez-vous en détail : prix, options, paiement, arrivée, conversation</p>
    </div>
    <div class="carte choix" onclick="admJournal()">
      <h3>🗂 Journal des consultations</h3>
      <p class="doux">Trace de tes consultations de conversations et réservations</p>
    </div>
    <div class="carte choix" onclick="admModeration()" style="border-left-color:var(--rouge)">
      <h3>🧹 Modération</h3>
      <p class="doux">Photos à valider, messages bloqués, mots interdits, nouvelles inscriptions</p>
    </div>
    <div class="carte choix" onclick="admSuivi()" style="border-left-color:var(--rouge)">
      <h3>🛡 Suivi des rendez-vous et fraudes</h3>
      <p class="doux">Arrivées des pros, annulations avec motif, fraudes suspectées, commissions gardées</p>
    </div>
    <div class="carte choix" onclick="admAnnonce()" style="border-left-color:var(--or)">
      <h3>✉ Envoyer un message</h3>
      <p class="doux">À tous les pros, à toutes les clientes ou à tout le monde (pour une seule personne : bouton « Écrire » dans Comptes)</p>
    </div>
    <div class="carte choix" onclick="admPhaseTest()" style="border-left-color:var(--or)">
      <h3>🧪 Phase test</h3>
      <p class="doux">Commission offerte aux pros et bandeau « Version test » : activer, arrêter, date de fin</p>
    </div>
    <div class="carte choix" onclick="admStats()" style="border-left-color:var(--vert)">
      <h3>📊 Statistiques</h3>
      <p class="doux">Inscrits, rendez-vous, absences, commissions et Premium du mois</p>
    </div>
    <div class="carte choix" onclick="admReclamations()" style="${recl.count ? 'border-left-color:var(--rouge)' : ''}">
      <h3>⚠ Réclamations et avis</h3>
      <p class="doux">${recl.count ? `<b style="color:var(--rouge)">${recl.count} réclamation(s) à traiter</b>` : 'Aucune réclamation en attente'} · modérer les avis</p>
    </div>
 <div class="carte choix" onclick="admPortefeuilles()">
      <h3>👛 Porte-monnaies et Premium</h3>
      <p class="doux">Soldes des pros, formules Premium, créditer après un virement</p>
    </div>
    <div class="carte choix" onclick="admVerifications()" style="${verifs.count ? 'border-left-color:var(--orange)' : ''}">
      <h3>Vérifications d'identité</h3>
      <p class="doux">${verifs.count ? `<b style="color:var(--orange)">${verifs.count} pièce(s) à vérifier</b>` : 'Aucune pièce en attente'}</p>
    </div>
    <div class="carte choix" onclick="admPhotos()">
      <h3>Photos des pros</h3>
      <p class="doux">Vérifier et retirer les photos inappropriées</p>
    </div>
    <div class="carte">
      <h3>Mes commissions ce mois</h3>
      ${Object.keys(parDevise).length
        ? Object.entries(parDevise).map(([d, v]) => `<p style="color:var(--or);font-size:1.3rem;font-weight:600;margin-top:6px">${fmtPrix(v, d)}</p>`).join('')
        : '<p class="doux">Aucune prestation terminée ce mois-ci.</p>'}
    </div>
    <div class="jour">Dernières réservations</div>
    ${recents.data.length ? recents.data.map(r => `
      <div class="carte">
        <div style="display:flex;justify-content:space-between;gap:10px">
          <h3>${r.formule ? '✦ ' + esc(r.formule.nom) : esc(r.prestation && r.prestation.nom)}</h3>
          <span style="color:var(--or);font-weight:600">${fmtPrix(r.prix, r.devise)}</span>
        </div>
        <p class="doux" style="text-transform:capitalize">${fmtJour(r.debut)} à ${fmtHeure(r.debut)}</p>
        <p class="doux">${esc(r.client && r.client.nom)} → ${esc(r.pro && r.pro.nom)}</p>
        <p class="statut-${r.statut}" style="font-size:.85rem">${ADM_STATUTS[r.statut]}</p>
        ${typeof ouvrirConversation === 'function' ? `<button class="lien" onclick="ouvrirConversation('${r.id}')">💬 Voir la conversation</button>` : ''}
        ${['en_attente', 'confirmee'].includes(r.statut) ? `<br><button class="lien" style="color:var(--rouge)" onclick="admAnnuler('${r.id}')">Annuler cette réservation</button>` : ''}
      </div>`).join('') : '<p class="doux">Aucune réservation pour le moment.</p>'}`);
}

async function admAnnuler(id) {
  if (!confirm('Annuler cette réservation ?')) return;
  const { error } = await db.rpc('changer_statut', { p_reservation: id, p_statut: 'annulee' });
  if (error) return alert(traduire(error));
  admTableau();
}

// ---------- COMPTES ----------
let _comptes = [];
let _sanctions = {};

function admTexteSanction(id) {
  const s = _sanctions[id];
  if (!s) return '';
  const actives = s.derniere_reclamation && new Date(s.derniere_reclamation) > new Date(Date.now() - 182 * 86400000) ? s.nb_reclamations : 0;
  const susp = s.suspendu_jusqu && new Date(s.suspendu_jusqu) > new Date();
  if (!actives && !susp) return '';
  return `<p style="font-size:.8rem;color:${susp ? 'var(--rouge)' : 'var(--orange)'}">⚠ ${actives} réclamation(s) validée(s)${susp ? ' · suspendu jusqu\'au ' + new Date(s.suspendu_jusqu).toLocaleDateString('fr-FR') : ''}</p>
    ${susp ? `<button class="lien" style="margin:0;font-size:.8rem" onclick="admLever('${id}')">Lever la suspension</button>` : ''}`;
}

async function admLever(id) {
  if (!confirm('Lever la suspension de ce pro ?')) return;
  const { error } = await db.rpc('lever_suspension', { p_pro: id });
  if (error) return message('mc-' + id, traduire(error));
  _sanctions[id].suspendu_jusqu = null;
  admListeComptes();
}

async function admComptes() {
  chargement();
  const [{ data, error }, sanc] = await Promise.all([
    db.from('profiles').select('id, nom, telephone, role, actif, pays, ville, adresse, code_postal, created_at')
      .order('created_at', { ascending: false }).limit(500),
    db.from('sanctions_pro').select('*')
  ]);
  if (error) return erreurEcran(error);
  _sanctions = {};
  (sanc.data || []).forEach(x => { _sanctions[x.pro_id] = x; });
  _comptes = data;
  afficher(`
    <h2>Comptes</h2>
    <div class="filtres">
      <input id="cRech" placeholder="Rechercher un nom" oninput="admListeComptes()">
      <select id="cRole" onchange="admListeComptes()" style="width:auto">
        <option value="">Tous</option><option value="client">Clients</option><option value="pro">Pros</option>
      </select>
    </div>
    <div id="cListe"></div>`);
  admListeComptes();
}

function admListeComptes() {
  const q = $('cRech').value.trim().toLowerCase();
  const role = $('cRole').value;
  const liste = _comptes.filter(c => (!role || c.role === role) && (!q || (c.nom || '').toLowerCase().includes(q)));
  $('cListe').innerHTML = liste.length ? liste.map(c => `
    <div class="carte" style="${c.actif ? '' : 'opacity:.55'}">
      <div style="display:flex;justify-content:space-between;gap:10px">
        <h3>${esc(c.nom || 'Sans nom')}</h3><span class="badge">${esc(c.role)}</span>
      </div>
      <p class="doux" style="font-size:.85rem">${esc(c.telephone || '')}${c.ville ? ' · ' + esc(c.ville) : ''}${c.pays ? ' · ' + esc(c.pays) : ''}</p>
      ${c.role === 'pro' && (c.adresse || c.code_postal) ? `<p class="doux" style="font-size:.8rem">📍 ${esc([c.adresse, [c.code_postal, c.ville].filter(Boolean).join(' ')].filter(Boolean).join(', '))}</p>` : ''}
      ${c.role === 'pro' ? admTexteSanction(c.id) : ''}
      <p class="doux" style="font-size:.75rem">Inscrit le ${dateFr(c.created_at)}${c.actif ? '' : ' · désactivé'}</p>
      ${c.role === 'admin' || (c.role === 'equipe' && typeof estEquipe === 'function' && estEquipe()) ? '' : `
        <div class="actions">
          <button class="btn contour" onclick="admProfil('${c.id}')">👤 Voir le profil</button>
          <button class="btn contour" onclick="admEcrire('${c.id}')">✉ Écrire</button>
          <button class="btn contour" onclick="admRole('${c.id}', '${c.role === 'pro' ? 'client' : 'pro'}')">${c.role === 'pro' ? 'Passer client' : 'Passer pro'}</button>
          <button class="btn contour" style="${c.actif ? 'border-color:var(--rouge);color:var(--rouge)' : ''}" onclick="admActif('${c.id}', ${!c.actif})">${c.actif ? 'Désactiver' : 'Réactiver'}</button>
        </div>
        <button class="lien" style="color:var(--rouge);font-size:.8rem" onclick="admSupprimerCompte('${c.id}')">🗑 Supprimer le compte</button>
        <div class="msg" id="mc-${c.id}"></div>`}
    </div>`).join('') : '<p class="doux">Aucun compte trouvé.</p>';
}

async function admRole(id, role) {
  if (!confirm(role === 'pro' ? 'Passer ce compte en pro ?' : 'Passer ce compte en client ?')) return;
  const { error } = await db.rpc('changer_role', { p_user: id, p_role: role });
  if (error) return message('mc-' + id, traduire(error));
  _comptes.find(x => x.id === id).role = role;
  admListeComptes();
}

async function admActif(id, actif) {
  if (!confirm(actif ? 'Réactiver ce compte ?' : 'Désactiver ce compte ? La personne ne pourra plus utiliser l\'appli.')) return;
  const { error } = await db.rpc('changer_actif', { p_user: id, p_actif: actif });
  if (error) return message('mc-' + id, traduire(error));
  _comptes.find(x => x.id === id).actif = actif;
  admListeComptes();
}

// Suppression définitive d'un compte (jamais le compte admin)
async function admSupprimerCompte(id) {
  const c = _comptes.find(x => x.id === id);
  if (!c || c.role === 'admin' || (c.role === 'equipe' && typeof estEquipe === 'function' && estEquipe())) return;
  const nom = (c.nom || '').trim();
  const saisie = prompt(`Supprimer définitivement le compte de « ${nom || 'Sans nom'} » ?\n\nSes photos, documents et informations seront effacés. S'il a des réservations, son nom et ses coordonnées sont effacés mais les montants restent pour tes commissions.\n\nPour confirmer, tape son nom :`);
  if (saisie === null) return;
  if (saisie.trim().toLowerCase() !== (nom || 'sans nom').toLowerCase()) return message('mc-' + id, 'Le nom ne correspond pas : rien n\'a été supprimé.');
  message('mc-' + id, 'Suppression…', true);
  // Fichiers : photos et pièces d'identité
  for (const bucket of ['photos', 'justificatifs']) {
    try {
      const { data } = await db.storage.from(bucket).list(id, { limit: 100 });
      if (data && data.length) await db.storage.from(bucket).remove(data.map(f => id + '/' + f.name));
    } catch (e) {}
  }
  const { data, error } = await db.rpc('supprimer_compte', { p_user: id });
  if (error) return message('mc-' + id, traduire(error));
  if (data === 'supprime') _comptes = _comptes.filter(x => x.id !== id);
  else Object.assign(c, { nom: 'Compte supprimé', telephone: null, actif: false });
  admListeComptes();
}

// ---------- CATALOGUE ----------
let _catAdmin = [];

async function admCatalogue() {
  chargement();
  const { data, error } = await db.from('prestations').select('*').is('pro_id', null).order('ordre');
  if (error) return erreurEcran(error);
  _catAdmin = data;
  const categories = [...new Set(data.map(p => p.categorie))].sort();

  let html = `
    <h2>Catalogue</h2>
    <p class="doux" style="font-size:.85rem;margin-bottom:12px">Prix en <b>euros</b>, convertis automatiquement dans chaque pays. Pour les prestations selon la longueur, ce sont les prix mi-longue.</p>`;

  for (const u of Object.keys(ADM_UNIVERS)) {
    const duU = data.filter(p => p.univers === u);
    html += `<details class="bloc"><summary>${ADM_UNIVERS[u]} · ${duU.filter(p => p.actif).length} actives</summary><div class="contenu">`;
    for (const pub of Object.keys(ADM_PUBLICS)) {
      const liste = duU.filter(p => p.public === pub);
      if (!liste.length) continue;
      html += `<details class="sousbloc"><summary>${ADM_PUBLICS[pub]} (${liste.length})</summary><div class="contenu">`;
      for (const p of liste) {
        html += `
          <div class="carte" style="${p.actif ? '' : 'opacity:.5'}">
            <p class="doux" style="font-size:.7rem">${esc(p.categorie)}${p.selon_longueur ? ' · selon longueur' : ''}${p.avec_couleur ? ' · couleur' : ''}${p.fourniture ? ' · ' + p.fourniture : ''}</p>
            <input id="an-${p.id}" value="${esc(p.nom)}">
            <input id="aen-${p.id}" value="${esc(p.nom_en || '')}" placeholder="Nom en anglais (facultatif)" class="libre" style="margin-top:6px">
            <div class="grille3">
              <div><label>Min €</label><input type="number" id="amin-${p.id}" value="${p.prix_min ?? ''}"></div>
              <div><label>Conseillé €</label><input type="number" id="abase-${p.id}" value="${p.prix_base}"></div>
              <div><label>Max €</label><input type="number" id="amax-${p.id}" value="${p.prix_max ?? ''}"></div>
            </div>
            <div class="grille3">
              <div><label>Durée (min)</label><input type="number" id="adur-${p.id}" value="${p.duree_minutes}"></div>
            </div>
            <div class="actions">
              <button class="btn" onclick="admMajPresta(${p.id})">Enregistrer</button>
              <button class="btn contour" onclick="admBasculerPresta(${p.id}, ${!p.actif})">${p.actif ? 'Désactiver' : 'Activer'}</button>
            </div>
            <div class="msg" id="ma-${p.id}"></div>
          </div>`;
      }
      html += `</div></details>`;
    }
    html += `</div></details>`;
  }

  html += `
    <div class="jour">Ajouter une prestation</div>
    <div class="grille3">
      <div><label>Univers</label><select id="nUnivers">${Object.entries(ADM_UNIVERS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div>
      <div><label>Public</label><select id="nPublic">${Object.entries(ADM_PUBLICS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div>
      <div><label>Fournitures</label><select id="nFourn"><option value="">Aucune</option><option value="meches">Mèches</option><option value="teinture">Teinture</option></select></div>
    </div>
    <label>Catégorie</label>
    <input id="nCat" list="listeCat" placeholder="Ex : Tresses">
    <datalist id="listeCat">${categories.map(c => `<option value="${esc(c)}">`).join('')}</datalist>
    <label>Nom</label>
    <input id="nNom" placeholder="Ex : Goddess braids">
    <label>Nom en anglais (facultatif)</label>
    <input id="nNomEn" class="libre" placeholder="Ex : Goddess braids">
    <label>Description</label>
    <input id="nDesc" placeholder="Ex : Tresses avec boucles libres">
    <div class="grille3">
      <div><label>Min €</label><input type="number" id="nMin" value="20"></div>
      <div><label>Conseillé €</label><input type="number" id="nBase" value="60"></div>
      <div><label>Max €</label><input type="number" id="nMax" value="300"></div>
    </div>
    <div class="grille3"><div><label>Durée (min)</label><input type="number" id="nDur" value="60"></div></div>
    <label class="caseLigne"><input type="checkbox" id="nLong"> Prix selon la longueur</label>
    <label class="caseLigne"><input type="checkbox" id="nCoul"> Couleur au choix</label>
    <button class="btn" id="btnNP" onclick="admAjouterPresta()">Ajouter au catalogue</button>
    <div class="msg" id="msgNP"></div>`;
  afficher(html);
}

function admLirePrix(min, base, max) {
  if (!(min >= 1)) return 'Le minimum doit être d\'au moins 1 €.';
  if (!(base >= min)) return 'Le prix conseillé doit être au moins égal au minimum.';
  if (!(max >= base)) return 'Le maximum doit être au moins égal au prix conseillé.';
  return null;
}

async function admMajPresta(id) {
  const min = Number($('amin-' + id).value), base = Number($('abase-' + id).value), max = Number($('amax-' + id).value);
  const dur = Number($('adur-' + id).value);
  const err = admLirePrix(min, base, max);
  if (err) return message('ma-' + id, err);
  if (!(dur >= 5)) return message('ma-' + id, 'Durée trop courte.');
  const { error } = await db.from('prestations').update({
    nom: $('an-' + id).value.trim(), nom_en: $('aen-' + id).value.trim() || null, prix_min: min, prix_base: base, prix_max: max, duree_minutes: dur
  }).eq('id', id);
  if (error) return message('ma-' + id, traduire(error));
  message('ma-' + id, 'Enregistré.', true);
}

async function admBasculerPresta(id, actif) {
  const { error } = await db.from('prestations').update({ actif }).eq('id', id);
  if (error) return message('ma-' + id, traduire(error));
  admCatalogue();
}

async function admAjouterPresta() {
  const nom = $('nNom').value.trim();
  const cat = $('nCat').value.trim();
  const min = Number($('nMin').value), base = Number($('nBase').value), max = Number($('nMax').value);
  const dur = Number($('nDur').value);
  if (!nom || !cat) return message('msgNP', 'Indique au moins la catégorie et le nom.');
  const err = admLirePrix(min, base, max);
  if (err) return message('msgNP', err);
  const univers = $('nUnivers').value;
  const ordre = Math.max(0, ..._catAdmin.filter(p => p.univers === univers).map(p => p.ordre)) + 1;
  const b = $('btnNP');
  occupe(b, true, 'Ajout…');
  const { error } = await db.from('prestations').insert({
    univers, public: $('nPublic').value, categorie: cat, nom, nom_en: $('nNomEn').value.trim() || null, description: $('nDesc').value.trim() || null,
    prix_min: min, prix_base: base, prix_max: max, duree_minutes: dur, ordre,
    selon_longueur: $('nLong').checked, avec_couleur: $('nCoul').checked, fourniture: $('nFourn').value || null
  });
  occupe(b, false, 'Ajouter au catalogue');
  if (error) return message('msgNP', traduire(error));
  admCatalogue();
}

// ---------- COMMISSIONS ET PALIERS ----------
async function admCommissions(mois) {
  chargement();
  mois = mois || aujourdhui().slice(0, 7);
  const [com, paliers] = await Promise.all([
    db.rpc('commissions_du_mois', { p_mois: mois + '-01' }),
    db.from('paliers_commission').select('*').order('min_clients')
  ]);
  if (com.error) return erreurEcran(com.error);
  const totaux = {};
  com.data.forEach(c => {
    const t = totaux[c.devise] || (totaux[c.devise] = { ca: 0, com: 0, nb: 0 });
    t.ca += Number(c.chiffre_affaires || 0);
    t.com += Number(c.commission || 0);
    t.nb += Number(c.nb_prestations || 0);
  });

  afficher(`
    <h2>Commissions</h2>
    <label>Mois</label>
    <input type="month" id="cmMois" value="${mois}" onchange="admCommissions(this.value)">
    ${Object.keys(totaux).length ? Object.entries(totaux).map(([d, t]) => `
      <div class="carte" style="margin-top:14px">
        <h3>Total ${esc(d)}</h3>
        <p class="doux">${t.nb} prestation(s) · chiffre d'affaires ${fmtPrix(t.ca, d)}</p>
        <p style="color:var(--or);font-size:1.3rem;font-weight:600">Commission : ${fmtPrix(t.com, d)}</p>
      </div>`).join('') : '<p class="doux" style="margin-top:14px">Aucune prestation terminée ce mois-ci.</p>'}
    ${com.data.length ? `
      <table class="tableau">
        <tr><th>Pro</th><th>Prest.</th><th>CA</th><th>Commission</th></tr>
        ${com.data.map(c => `<tr><td>${esc(c.nom || '—')}</td><td>${c.nb_prestations}</td><td>${fmtPrix(c.chiffre_affaires, c.devise)}</td><td style="color:var(--or)">${fmtPrix(c.commission, c.devise)}</td></tr>`).join('')}
      </table>` : ''}

    <div class="jour">Paliers de commission</div>
    <p class="doux" style="font-size:.85rem;margin-bottom:10px">Le taux baisse selon le nombre de clients différents servis par le pro. Visible uniquement par toi.</p>
    ${(paliers.data || []).map(p => `
      <div class="ligne">
        <span class="nom">À partir de <b>${p.min_clients}</b> client(s)</span>
        <input type="number" id="pal-${p.min_clients}" min="0" max="100" step="0.5" value="${Number(p.taux)}" style="width:70px;padding:8px"> %
        <button class="lien" style="margin:0" onclick="admMajPalier(${p.min_clients})">OK</button>
        <button class="lien" style="margin:0;color:var(--rouge)" onclick="admSupprPalier(${p.min_clients})">✕</button>
      </div>`).join('')}
    <div class="grille3" style="margin-top:10px">
      <div><label>Clients min.</label><input type="number" id="npMin" min="0"></div>
      <div><label>Taux %</label><input type="number" id="npTaux" min="0" max="100" step="0.5"></div>
      <div><label>&nbsp;</label><button class="btn contour" style="margin:0;padding:9px" onclick="admAjouterPalier()">Ajouter</button></div>
    </div>
    <div class="msg" id="msgPal"></div>`);
}

async function admMajPalier(min) {
  const taux = Number($('pal-' + min).value);
  if (!(taux >= 0 && taux <= 100)) return message('msgPal', 'Taux entre 0 et 100 %.');
  const { error } = await db.from('paliers_commission').update({ taux }).eq('min_clients', min);
  if (error) return message('msgPal', traduire(error));
  message('msgPal', 'Palier enregistré.', true);
}

async function admSupprPalier(min) {
  if (!confirm('Supprimer ce palier ?')) return;
  const { error } = await db.from('paliers_commission').delete().eq('min_clients', min);
  if (error) return message('msgPal', traduire(error));
  admCommissions($('cmMois').value);
}

async function admAjouterPalier() {
  const min = Number($('npMin').value), taux = Number($('npTaux').value);
  if (!(min >= 0) || !(taux >= 0 && taux <= 100)) return message('msgPal', 'Indique un nombre de clients et un taux valides.');
  const { error } = await db.from('paliers_commission').insert({ min_clients: min, taux });
  if (error) return message('msgPal', traduire(error));
  admCommissions($('cmMois').value);
}

// ---------- RÉGLAGES : devises, modèles de formules, profil ----------
async function admReglages() {
  chargement();
  const [dev, modeles, cat] = await Promise.all([
    db.from('devises').select('*').order('code'),
    db.from('formules').select('id, nom, description, remise_pct, formule_items(prestation_id, offerte)').is('pro_id', null).order('created_at'),
    db.from('prestations').select('id, nom, univers, public, categorie').eq('actif', true).is('pro_id', null).order('ordre')
  ]);
  if (dev.error) return erreurEcran(dev.error);
  const nomDe = id => { const p = (cat.data || []).find(x => x.id === id); return p ? p.nom : '—'; };

  let blocsPresta = '';
  for (const u of Object.keys(ADM_UNIVERS)) {
    const liste = (cat.data || []).filter(p => p.univers === u);
    blocsPresta += `<details class="sousbloc"><summary>${ADM_UNIVERS[u]}</summary><div class="contenu">` +
      liste.map(p => `
        <div class="ligne">
          <input type="checkbox" id="mi-${p.id}">
          <span class="nom">${esc(p.nom)}<br><span class="doux" style="font-size:.7rem">${ADM_PUBLICS[p.public]} · ${esc(p.categorie)}</span></span>
          <label class="caseLigne" style="margin:0;font-size:.75rem"><input type="checkbox" id="mo-${p.id}"> Offerte</label>
        </div>`).join('') + `</div></details>`;
  }

  afficher(`
    <h2>Réglages</h2>
    <button class="btn contour" onclick="ecranProfil()">Mon profil</button>

    <div class="jour">Taux de change (1 € = …)</div>
    <p class="doux" style="font-size:.85rem;margin-bottom:10px">Mets-les à jour de temps en temps : ils servent à convertir les fourchettes de prix et les plafonds de déplacement.</p>
    ${dev.data.map(d => `
      <div class="ligne">
        <span class="nom"><b>${esc(d.code)}</b> · ${esc(d.nom)}</span>
        <input type="number" id="dv-${d.code}" step="0.0001" min="0.0001" value="${Number(d.taux_eur)}" style="width:100px;padding:8px">
        <button class="lien" style="margin:0" onclick="admMajDevise('${d.code}')">OK</button>
      </div>`).join('')}
    <div class="msg" id="msgDev"></div>

    <div class="jour">Modèles de formules Mouss</div>
    <p class="doux" style="font-size:.85rem;margin-bottom:10px">Les pros les voient dans leur onglet Formules et peuvent les reprendre en un clic avec leurs propres prix.</p>
    ${(modeles.data || []).map(m => `
      <div class="carte">
        <div style="display:flex;justify-content:space-between;gap:10px"><h3>✦ ${esc(m.nom)}</h3><span class="badge">−${Number(m.remise_pct)} %</span></div>
        ${m.description ? `<p class="doux">${esc(m.description)}</p>` : ''}
        <p class="doux" style="font-size:.85rem">${(m.formule_items || []).map(i => esc(nomDe(i.prestation_id)) + (i.offerte ? ' (offerte)' : '')).join(' · ')}</p>
        <button class="lien" style="color:var(--rouge)" onclick="admSupprModele(${m.id})">Supprimer</button>
      </div>`).join('') || '<p class="doux">Aucun modèle pour le moment.</p>'}
    <div class="carte" style="margin-top:12px">
      <h3>Nouveau modèle</h3>
      <label>Nom</label><input id="mNom" placeholder="Ex : Formule mariée">
      <label>Description</label><input id="mDesc" placeholder="Ex : Coiffure, maquillage, ongles">
      <label>Réduction suggérée (0 à 50 %)</label><input type="number" id="mRemise" min="0" max="50" value="15">
      <label>Prestations incluses</label>
      ${blocsPresta}
      <button class="btn" id="btnMod" onclick="admCreerModele()">Créer le modèle</button>
      <div class="msg" id="msgMod"></div>
    </div>`);
}

async function admMajDevise(code) {
  const taux = Number($('dv-' + code).value);
  if (!(taux > 0)) return message('msgDev', 'Taux invalide.');
  const { error } = await db.from('devises').update({ taux_eur: taux }).eq('code', code);
  if (error) return message('msgDev', traduire(error));
  if (DEVISES[code]) DEVISES[code].taux_eur = taux;
  message('msgDev', `Taux ${code} enregistré.`, true);
}

async function admCreerModele() {
  const nom = $('mNom').value.trim();
  const remise = Number($('mRemise').value || 0);
  if (!nom) return message('msgMod', 'Donne un nom au modèle.');
  if (remise < 0 || remise > 50) return message('msgMod', 'Réduction entre 0 et 50 %.');
  const items = [...document.querySelectorAll('[id^="mi-"]')].filter(c => c.checked).map(c => {
    const id = Number(c.id.slice(3));
    return { prestation_id: id, offerte: $('mo-' + id).checked };
  });
  if (items.length < 2) return message('msgMod', 'Choisis au moins deux prestations.');
  if (!items.some(i => !i.offerte)) return message('msgMod', 'Il faut au moins une prestation payante.');
  const b = $('btnMod');
  occupe(b, true, 'Création…');
  const { data, error } = await db.from('formules').insert({
    pro_id: null, nom, description: $('mDesc').value.trim() || null, remise_pct: remise
  }).select().single();
  if (error) { occupe(b, false, 'Créer le modèle'); return message('msgMod', traduire(error)); }
  const r = await db.from('formule_items').insert(items.map(i => ({ ...i, formule_id: data.id })));
  occupe(b, false, 'Créer le modèle');
  if (r.error) return message('msgMod', traduire(r.error));
  admReglages();
}

async function admSupprModele(id) {
  if (!confirm('Supprimer ce modèle ? Les formules déjà créées par les pros ne sont pas touchées.')) return;
  const { error } = await db.from('formules').delete().eq('id', id);
  if (error) return alert(traduire(error));
  admReglages();
    }

// ---------- RÉCLAMATIONS ET AVIS ----------
const ADM_MOTIFS = {
  retard: 'Retard important', absence: 'Pro absent', travail: 'Travail mal fait', comportement: 'Comportement',
  prix: 'Prix différent', fraude: 'Fraude / arnaque', autre: 'Autre'
};

async function admReclamations(onglet) {
  onglet = onglet || 'en_attente';
  chargement();
  const [recl, avis] = await Promise.all([
    db.from('reclamations')
      .select('id, motif, details, statut, created_at, pro_id, auteur:profiles!reclamations_auteur_id_fkey(nom), pro:profiles!reclamations_pro_id_fkey(nom), reservation:reservations(debut, prestation:prestations(nom), formule:formules(nom))')
      .eq('statut', onglet).order('created_at', { ascending: onglet === 'en_attente' }).limit(100),
    db.from('avis')
      .select('id, note, commentaire, masque, created_at, client:profiles!avis_client_id_fkey(nom), pro:profiles!avis_pro_id_fkey(nom)')
      .order('created_at', { ascending: false }).limit(50)
  ]);
  if (recl.error) return erreurEcran(recl.error);
  const libOnglet = { en_attente: 'À traiter', validee: 'Validées', rejetee: 'Rejetées' };
  afficher(`
    <button class="lien" style="margin:0 0 12px" onclick="admTableau()">← Tableau</button>
    <h2>Réclamations</h2>
    <div class="onglets">
      ${Object.entries(libOnglet).map(([k, v]) => `<button class="${k === onglet ? 'actif' : ''}" onclick="admReclamations('${k}')">${v}</button>`).join('')}
    </div>
    <p class="doux" style="font-size:.8rem;margin-bottom:10px">Chaque réclamation validée compte pour le pro : 1 = avertissement, 3 = bas des résultats, 5 = suspension 15 jours. Remise à zéro après 6 mois sans réclamation. En cas de fraude, désactive le compte dans « Comptes ».</p>
    ${recl.data.length ? recl.data.map(r => {
      const res = r.reservation || {};
      const quoi = res.formule ? '✦ ' + esc(res.formule.nom) : esc(res.prestation && res.prestation.nom);
      return `
      <div class="carte">
        <div style="display:flex;justify-content:space-between;gap:10px"><h3>${ADM_MOTIFS[r.motif] || esc(r.motif)}</h3>
          <span class="doux" style="font-size:.75rem">${dateFr(r.created_at)}</span></div>
        <p class="doux" style="font-size:.85rem">${esc(r.auteur && r.auteur.nom)} → <b>${esc(r.pro && r.pro.nom)}</b></p>
        <p class="doux" style="font-size:.8rem">${quoi || ''}${res.debut ? ' · ' + fmtJour(res.debut) + ' à ' + fmtHeure(res.debut) : ''}</p>
        ${r.details ? `<p style="margin-top:6px">« ${esc(r.details)} »</p>` : ''}
        ${r.statut === 'en_attente' ? `
          <div class="actions">
            <button class="btn" style="background:var(--rouge);border-color:var(--rouge)" onclick="admTraiter(${r.id}, true)">Valider</button>
            <button class="btn contour" onclick="admTraiter(${r.id}, false)">Rejeter</button>
          </div>` : ''}
        <div class="msg" id="mr-${r.id}"></div>
      </div>`;
    }).join('') : '<p class="doux">Aucune réclamation ici.</p>'}

    <div class="jour">Avis récents</div>
    <p class="doux" style="font-size:.8rem;margin-bottom:10px">Masque les faux avis : ils ne comptent plus dans la note du pro.</p>
    ${(avis.data || []).map(a => `
      <div class="carte" style="${a.masque ? 'opacity:.5' : ''}">
        <p style="color:var(--or)">${'★'.repeat(a.note)}${'☆'.repeat(5 - a.note)}
          <span class="doux" style="font-size:.75rem"> · ${dateFr(a.created_at)}</span></p>
        <p class="doux" style="font-size:.85rem">${esc(a.client && a.client.nom)} → ${esc(a.pro && a.pro.nom)}</p>
        ${a.commentaire ? `<p>« ${esc(a.commentaire)} »</p>` : ''}
        <button class="lien" style="${a.masque ? '' : 'color:var(--rouge)'}" onclick="admMasquer(${a.id}, ${!a.masque}, '${onglet}')">${a.masque ? 'Réafficher' : 'Masquer (faux avis)'}</button>
      </div>`).join('') || '<p class="doux">Aucun avis pour le moment.</p>'}`);
}

async function admTraiter(id, valider) {
  if (!confirm(valider ? 'Valider cette réclamation ? Elle comptera dans les sanctions du pro.' : 'Rejeter cette réclamation ?')) return;
  const { error } = await db.rpc('traiter_reclamation', { p_id: id, p_valider: valider });
  if (error) return message('mr-' + id, traduire(error));
  admReclamations('en_attente');
}

async function admMasquer(id, masque, onglet) {
  const { error } = await db.rpc('masquer_avis', { p_avis: id, p_masque: masque });
  if (error) return alert(traduire(error));
  admReclamations(onglet);
}

// ===== MOUSS — Beauté du Monde : ESPACE PRO =====

document.head.insertAdjacentHTML('beforeend', `<style>
details.bloc{background:var(--noir2);margin-bottom:10px;border-left:3px solid var(--or)}
details.bloc summary{padding:16px;font-family:'Playfair Display',serif;font-size:1.2rem;color:var(--or);cursor:pointer;list-style:none}
details.bloc summary::-webkit-details-marker{display:none}
details.bloc summary::after{content:' ▾';font-size:.9rem}
details.bloc .contenu{padding:0 12px 12px}
.sous{font-size:.75rem;letter-spacing:2px;text-transform:uppercase;color:var(--gris);margin:14px 0 6px}
.fourchette{font-size:.75rem;color:var(--gris)}
</style>`);

const NOMS_UNIVERS = { afro: 'Afro', white: 'White', mixte: 'Mixte' };
const NOMS_PUBLICS = { femme: 'Femme', homme: 'Homme', enfant: 'Enfant' };

function espacePro() {
  menu([
    { id: 'planning', icone: '▦', texte: 'Planning', action: proPlanning },
    { id: 'prestations', icone: '✂', texte: 'Prestations', action: proPrestations },
    { id: 'horaires', icone: '◷', texte: 'Horaires', action: proHoraires },
    { id: 'profil', icone: '☺', texte: 'Profil', action: ecranProfil }
  ]);
  activerMenu('planning');
  proPlanning();
}

// ---------- PLANNING ----------
async function proPlanning() {
  chargement();
  const moi = etat.profil.id;
  const [rdv, nbPresta, nbHoraires] = await Promise.all([
    db.from('reservations')
      .select('id, debut, fin, prix, adresse, note, statut, longueur, prestation:prestations(nom, selon_longueur), client:profiles!reservations_client_id_fkey(nom, telephone)')
      .eq('pro_id', moi).in('statut', ['en_attente', 'confirmee']).order('debut').limit(100),
    db.from('pro_prestations').select('prestation_id', { count: 'exact', head: true }).eq('pro_id', moi),
    db.from('disponibilites').select('id', { count: 'exact', head: true }).eq('pro_id', moi)
  ]);
  if (rdv.error) return erreurEcran(rdv.error);

  const nomsLongueur = { courte: 'Courte', mi_longue: 'Mi-longue', longue: 'Longue', tres_longue: 'Très longue', extra_longue: 'Extra longue' };
  let html = `<h2>Mon planning</h2>`;
  const manque = [];
  if (!nbPresta.count) manque.push('<b>tes prestations</b>');
  if (!nbHoraires.count) manque.push('<b>tes horaires</b>');
  if (manque.length) {
    html += `<div class="carte"><h3>Rends-toi visible</h3>
      <p class="doux">Pour recevoir des réservations, choisis ${manque.join(' et ')}.</p></div>`;
  }
  if (!rdv.data.length) html += `<p class="doux centre" style="padding:30px 0">Aucun rendez-vous à venir.</p>`;

  let jourCourant = '';
  for (const r of rdv.data) {
    const j = fmtJour(r.debut);
    if (j !== jourCourant) { html += `<div class="jour">${j}</div>`; jourCourant = j; }
    const passe = new Date(r.debut) <= new Date();
    const tel = r.client && r.client.telephone
      ? ` · <a href="tel:${esc(r.client.telephone)}" style="color:var(--or)">${esc(r.client.telephone)}</a>` : '';
    const lg = r.prestation && r.prestation.selon_longueur ? ` · ${nomsLongueur[r.longueur] || ''}` : '';
    html += `
      <div class="carte">
        <div style="display:flex;justify-content:space-between;gap:10px">
          <h3>${fmtHeure(r.debut)} – ${fmtHeure(r.fin)}</h3>
          <span class="statut-${r.statut}" style="font-size:.8rem">${r.statut === 'en_attente' ? 'À confirmer' : 'Confirmé'}</span>
        </div>
        <p style="margin-top:6px">${esc(r.prestation && r.prestation.nom)}${lg} · <b>${r.prix} ${CONFIG.devise}</b></p>
        <p class="doux">${esc(r.client && r.client.nom)}${tel}</p>
        <p class="doux">${esc(r.adresse)}</p>
        ${r.note ? `<p class="doux" style="font-style:italic">« ${esc(r.note)} »</p>` : ''}
        <div class="actions">
          ${r.statut === 'en_attente' ? `<button class="btn" onclick="proStatut('${r.id}','confirmee')">Confirmer</button>` : ''}
          ${r.statut === 'confirmee' && passe ? `<button class="btn" onclick="proStatut('${r.id}','terminee')">Terminé</button>` : ''}
          <button class="btn contour" onclick="proStatut('${r.id}','annulee')">${r.statut === 'en_attente' ? 'Refuser' : 'Annuler'}</button>
        </div>
        ${typeof ouvrirConversation === 'function'
          ? `<button class="lien" onclick="ouvrirConversation('${r.id}')">💬 Messages et changement d'horaire</button>` : ''}
        <div class="msg" id="m-${r.id}"></div>
      </div>`;
  }
  afficher(html);
}

async function proStatut(id, statut) {
  if (statut === 'annulee' && !confirm('Annuler ce rendez-vous ? Le client le verra dans son espace.')) return;
  const { error } = await db.rpc('changer_statut', { p_reservation: id, p_statut: statut });
  if (error) return message('m-' + id, traduire(error));
  proPlanning();
}

// ---------- PRESTATIONS (par univers, avec fourchette) ----------
let _prestations = [];
let _miennes = {};

async function proPrestations() {
  chargement();
  const [tout, miennes] = await Promise.all([
    db.from('prestations').select('*').eq('actif', true).order('ordre'),
    db.from('pro_prestations').select('*').eq('pro_id', etat.profil.id)
  ]);
  if (tout.error) return erreurEcran(tout.error);
  if (miennes.error) return erreurEcran(miennes.error);
  _prestations = tout.data;
  _miennes = {};
  miennes.data.forEach(m => { _miennes[m.prestation_id] = m; });

  let html = `
    <h2>Mes prestations</h2>
    <p class="doux" style="margin-bottom:16px">Ouvre un univers, coche ce que tu proposes et fixe ton prix dans la fourchette. Sans prix, c'est le prix conseillé qui s'applique.</p>`;

  for (const u of Object.keys(NOMS_UNIVERS)) {
    const duU = _prestations.filter(p => p.univers === u);
    if (!duU.length) continue;
    const nbCoches = duU.filter(p => _miennes[p.id]).length;
    html += `<details class="bloc"${nbCoches ? ' open' : ''}><summary>${NOMS_UNIVERS[u]}${nbCoches ? ` · ${nbCoches} choisie(s)` : ''}</summary><div class="contenu">`;
    for (const pub of Object.keys(NOMS_PUBLICS)) {
      const liste = duU.filter(p => p.public === pub);
      if (!liste.length) continue;
      html += `<div class="sous">${NOMS_PUBLICS[pub]}</div>`;
      let cat = '';
      for (const p of liste) {
        if (p.categorie !== cat) { html += `<p class="doux" style="margin:10px 0 6px;font-weight:600">${esc(p.categorie)}</p>`; cat = p.categorie; }
        const min = p.prix_min ?? 0;
        const max = p.prix_max ?? 9999;
        html += `
          <div class="ligne">
            <input type="checkbox" id="pc-${p.id}" ${_miennes[p.id] ? 'checked' : ''}>
            <span class="nom">${esc(p.nom)}<br>
              <span class="fourchette">${p.duree_minutes} min · ${min}–${max} ${CONFIG.devise} · conseillé ${p.prix_base}${p.selon_longueur ? ' · selon longueur' : ''}</span>
            </span>
            <input type="number" id="pp-${p.id}" min="${min}" max="${max}" step="1" placeholder="${p.prix_base}"
                   value="${_miennes[p.id] && _miennes[p.id].prix != null ? _miennes[p.id].prix : ''}">
          </div>`;
      }
    }
    html += `</div></details>`;
  }
  html += `
    <button class="btn" id="btnGo" onclick="enregistrerPrestationsPro()">Enregistrer</button>
    <div class="msg" id="msg"></div>`;
  afficher(html);
}

async function enregistrerPrestationsPro() {
  const moi = etat.profil.id;
  const garder = [];
  const retirer = [];
  for (const p of _prestations) {
    if ($('pc-' + p.id).checked) {
      const v = $('pp-' + p.id).value.trim();
      const prix = v === '' ? null : Number(v);
      if (prix !== null && ((p.prix_min != null && prix < p.prix_min) || (p.prix_max != null && prix > p.prix_max))) {
        return message('msg', `${p.nom} : choisis un prix entre ${p.prix_min} et ${p.prix_max} ${CONFIG.devise}.`);
      }
      garder.push({ pro_id: moi, prestation_id: p.id, prix });
    } else if (_miennes[p.id]) {
      retirer.push(p.id);
    }
  }
  const b = $('btnGo');
  occupe(b, true, 'Enregistrement…');
  let err = null;
  if (garder.length) {
    const r = await db.from('pro_prestations').upsert(garder, { onConflict: 'pro_id,prestation_id' });
    err = r.error;
  }
  if (!err && retirer.length) {
    const r = await db.from('pro_prestations').delete().eq('pro_id', moi).in('prestation_id', retirer);
    err = r.error;
  }
  occupe(b, false, 'Enregistrer');
  if (err) return message('msg', traduire(err));
  _miennes = {};
  garder.forEach(g => { _miennes[g.prestation_id] = g; });
  message('msg', `${garder.length} prestation(s) enregistrée(s).`, true);
}

// ---------- HORAIRES ET CONGÉS ----------
const JOURS = [[1, 'Lundi'], [2, 'Mardi'], [3, 'Mercredi'], [4, 'Jeudi'],
               [5, 'Vendredi'], [6, 'Samedi'], [0, 'Dimanche']];

async function proHoraires() {
  chargement();
  const moi = etat.profil.id;
  const auj = aujourdhui();
  const [dispo, abs] = await Promise.all([
    db.from('disponibilites').select('*').eq('pro_id', moi),
    db.from('absences').select('*').eq('pro_id', moi).gte('date_fin', auj).order('date_debut')
  ]);
  if (dispo.error) return erreurEcran(dispo.error);
  if (abs.error) return erreurEcran(abs.error);
  const parJour = {};
  dispo.data.forEach(d => { if (!parJour[d.jour_semaine]) parJour[d.jour_semaine] = d; });
  afficher(`
    <h2>Mes horaires</h2>
    <p class="doux" style="margin-bottom:16px">Coche tes jours de travail et indique tes heures.</p>
    ${JOURS.map(([n, nom]) => {
      const d = parJour[n];
      return `
        <div class="ligne">
          <input type="checkbox" id="hj-${n}" ${d ? 'checked' : ''}>
          <span class="nom">${nom}</span>
          <input type="time" id="hd-${n}" value="${d ? d.heure_debut.slice(0, 5) : '09:00'}">
          <input type="time" id="hf-${n}" value="${d ? d.heure_fin.slice(0, 5) : '18:00'}">
        </div>`;
    }).join('')}
    <button class="btn" id="btnGo" onclick="enregistrerHoraires()">Enregistrer mes horaires</button>
    <div class="msg" id="msg"></div>
    <h2 style="margin-top:40px">Mes congés</h2>
    ${abs.data.length ? abs.data.map(a => `
      <div class="ligne">
        <span class="nom">Du ${fmtDateCourte(a.date_debut)} au ${fmtDateCourte(a.date_fin)}</span>
        <button class="lien" style="margin:0;color:var(--rouge)" onclick="supprimerAbsence(${a.id})">Supprimer</button>
      </div>`).join('') : '<p class="doux">Aucun congé prévu.</p>'}
    <label>Du</label>
    <input type="date" id="aDebut" min="${auj}">
    <label>Au (laisser vide pour un seul jour)</label>
    <input type="date" id="aFin" min="${auj}">
    <button class="btn contour" id="btnAbs" onclick="ajouterAbsence()">Ajouter un congé</button>
    <div class="msg" id="msgAbs"></div>`);
}

async function enregistrerHoraires() {
  const moi = etat.profil.id;
  const lignes = [];
  for (const [n, nom] of JOURS) {
    if (!$('hj-' + n).checked) continue;
    const d = $('hd-' + n).value;
    const f = $('hf-' + n).value;
    if (!d || !f || f <= d) return message('msg', `${nom} : l'heure de fin doit être après l'heure de début.`);
    lignes.push({ pro_id: moi, jour_semaine: n, heure_debut: d, heure_fin: f });
  }
  const b = $('btnGo');
  occupe(b, true, 'Enregistrement…');
  const del = await db.from('disponibilites').delete().eq('pro_id', moi);
  let err = del.error;
  if (!err && lignes.length) {
    const ins = await db.from('disponibilites').insert(lignes);
    err = ins.error;
  }
  occupe(b, false, 'Enregistrer mes horaires');
  if (err) return message('msg', traduire(err));
  message('msg', 'Horaires enregistrés.', true);
}

async function ajouterAbsence() {
  const d = $('aDebut').value;
  const f = $('aFin').value || d;
  if (!d) return message('msgAbs', 'Choisis au moins une date de début.');
  if (f < d) return message('msgAbs', 'La date de fin doit être après la date de début.');
  const b = $('btnAbs');
  occupe(b, true, 'Ajout…');
  const { error } = await db.from('absences').insert({ pro_id: etat.profil.id, date_debut: d, date_fin: f });
  occupe(b, false, 'Ajouter un congé');
  if (error) return message('msgAbs', traduire(error));
  proHoraires();
}

async function supprimerAbsence(id) {
  const { error } = await db.from('absences').delete().eq('id', id);
  if (error) return alert(traduire(error));
  proHoraires();
    }

// ===== MOUSS — Beauté du Monde : ESPACE PRO =====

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
      .select('id, debut, fin, prix, adresse, note, statut, prestation:prestations(nom), client:profiles!reservations_client_id_fkey(nom, telephone)')
      .eq('pro_id', moi)
      .in('statut', ['en_attente', 'confirmee'])
      .order('debut')
      .limit(100),
    db.from('pro_prestations').select('prestation_id', { count: 'exact', head: true }).eq('pro_id', moi),
    db.from('disponibilites').select('id', { count: 'exact', head: true }).eq('pro_id', moi)
  ]);
  if (rdv.error) return erreurEcran(rdv.error);

  let html = `<h2>Mon planning</h2>`;

  const manque = [];
  if (!nbPresta.count) manque.push('<b>tes prestations</b>');
  if (!nbHoraires.count) manque.push('<b>tes horaires</b>');
  if (manque.length) {
    html += `<div class="carte"><h3>Rends-toi visible</h3>
      <p class="doux">Pour recevoir des réservations, choisis ${manque.join(' et ')}.</p></div>`;
  }

  if (!rdv.data.length) {
    html += `<p class="doux centre" style="padding:30px 0">Aucun rendez-vous à venir.</p>`;
  }

  let jourCourant = '';
  for (const r of rdv.data) {
    const j = fmtJour(r.debut);
    if (j !== jourCourant) { html += `<div class="jour">${j}</div>`; jourCourant = j; }
    const passe = new Date(r.debut) <= new Date();
    const tel = r.client && r.client.telephone
      ? ` · <a href="tel:${esc(r.client.telephone)}" style="color:var(--or)">${esc(r.client.telephone)}</a>` : '';

    html += `
      <div class="carte">
        <div style="display:flex;justify-content:space-between;gap:10px">
          <h3>${fmtHeure(r.debut)} – ${fmtHeure(r.fin)}</h3>
          <span class="statut-${r.statut}" style="font-size:.8rem">${r.statut === 'en_attente' ? 'À confirmer' : 'Confirmé'}</span>
        </div>
        <p style="margin-top:6px">${esc(r.prestation && r.prestation.nom)} · <b>${r.prix} ${CONFIG.devise}</b></p>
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

// ---------- PRESTATIONS ----------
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

  afficher(`
    <h2>Mes prestations</h2>
    <p class="doux" style="margin-bottom:16px">Coche ce que tu proposes. Tu peux fixer ton prix ; sinon, le prix conseillé s'applique.</p>
    ${_prestations.map(p => `
      <div class="ligne">
        <input type="checkbox" id="pc-${p.id}" ${_miennes[p.id] ? 'checked' : ''}>
        <span class="nom">${esc(p.nom)}<br>
          <span class="doux" style="font-size:.8rem">${p.duree_minutes} min · conseillé ${p.prix_base} ${CONFIG.devise}</span>
        </span>
        <input type="number" id="pp-${p.id}" min="0" step="1" placeholder="${p.prix_base}"
               value="${_miennes[p.id] && _miennes[p.id].prix != null ? _miennes[p.id].prix : ''}">
      </div>`).join('')}
    <button class="btn" id="btnGo" onclick="enregistrerPrestationsPro()">Enregistrer</button>
    <div class="msg" id="msg"></div>`);
}

async function enregistrerPrestationsPro() {
  const b = $('btnGo');
  occupe(b, true, 'Enregistrement…');
  const moi = etat.profil.id;
  const garder = [];
  const retirer = [];

  for (const p of _prestations) {
    if ($('pc-' + p.id).checked) {
      const v = $('pp-' + p.id).value.trim();
      garder.push({ pro_id: moi, prestation_id: p.id, prix: v === '' ? null : Number(v) });
    } else if (_miennes[p.id]) {
      retirer.push(p.id);
    }
  }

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
  message('msg', 'Prestations enregistrées.', true);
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
    if (!d || !f || f <= d) {
      return message('msg', `${nom} : l'heure de fin doit être après l'heure de début.`);
    }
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

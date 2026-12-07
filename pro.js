// ===== MOUSS — Beauté du Monde : ESPACE PRO =====

document.head.insertAdjacentHTML('beforeend', `<style>
details.bloc{background:var(--noir2);margin-bottom:10px;border-left:3px solid var(--or)}
details.bloc summary{padding:16px;font-family:'Playfair Display',serif;font-size:1.2rem;color:var(--or);cursor:pointer;list-style:none}
details.bloc summary::-webkit-details-marker{display:none}
details.bloc summary::after{content:' ▾';font-size:.9rem}
details.bloc .contenu{padding:0 10px 10px}
details.sousbloc{background:var(--noir3);border-left:3px solid #555;margin:8px 0}
details.sousbloc summary{font-size:1rem;color:var(--creme);padding:12px 14px}
.sous{font-size:.75rem;letter-spacing:2px;text-transform:uppercase;color:var(--or);margin:20px 0 10px}
.fourchette{font-size:.75rem;color:var(--gris)}
.choixUnivers{cursor:pointer;margin:0 0 8px;text-transform:none;letter-spacing:0;opacity:1;font-size:1rem}
.fourn{margin:-6px 0 10px 32px;background:var(--noir)}
</style>`);

const NOMS_UNIVERS = { afro: 'Afro', white: 'White', mixte: 'Mixte' };
const TEXTES_UNIVERS = {
  afro: 'Cheveux crépus, frisés et texturés',
  white: 'Cheveux lisses et ondulés',
  mixte: 'Bouclés, ongles, cils, sourcils, visage, maquillage, épilation, modelage, mariage'
};
const NOMS_PUBLICS = { femme: 'Femme', homme: 'Homme', enfant: 'Enfant' };
const NOMS_FOURNITURE = { meches: 'les mèches', teinture: 'la teinture' };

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
      .select('id, debut, fin, prix, adresse, note, statut, longueur, couleur, fourniture_par_pro, prestation:prestations(nom, selon_longueur, fourniture), client:profiles!reservations_client_id_fkey(nom, telephone)')
      .eq('pro_id', moi).in('statut', ['en_attente', 'confirmee']).order('debut').limit(100),
    db.from('pro_prestations').select('prestation_id', { count: 'exact', head: true }).eq('pro_id', moi),
    db.from('disponibilites').select('id', { count: 'exact', head: true }).eq('pro_id', moi)
  ]);
  if (rdv.error) return erreurEcran(rdv.error);

  const nomsLongueur = { courte: 'Courte', mi_longue: 'Mi-longue', longue: 'Longue', tres_longue: 'Très longue', extra_longue: 'Extra longue' };
  let html = `<h2>Mon planning</h2>`;
  const manque = [];
  if (!nbPresta.count) manque.push('<b>tes univers et tes prestations</b>');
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
    const p = r.prestation || {};
    const tel = r.client && r.client.telephone
      ? ` · <a href="tel:${esc(r.client.telephone)}" style="color:var(--or)">${esc(r.client.telephone)}</a>` : '';
    const details = [
      p.selon_longueur ? nomsLongueur[r.longueur] : '',
      r.couleur ? 'Couleur : ' + esc(r.couleur) : '',
      p.fourniture ? (r.fourniture_par_pro ? `<b style="color:var(--or)">Tu apportes ${NOMS_FOURNITURE[p.fourniture]}</b>` : `La cliente apporte ${NOMS_FOURNITURE[p.fourniture]}`) : ''
    ].filter(Boolean).join(' · ');
    html += `
      <div class="carte">
        <div style="display:flex;justify-content:space-between;gap:10px">
          <h3>${fmtHeure(r.debut)} – ${fmtHeure(r.fin)}</h3>
          <span class="statut-${r.statut}" style="font-size:.8rem">${r.statut === 'en_attente' ? 'À confirmer' : 'Confirmé'}</span>
        </div>
        <p style="margin-top:6px">${esc(p.nom)} · <b>${r.prix} ${CONFIG.devise}</b></p>
        ${details ? `<p class="doux" style="font-size:.9rem">${details}</p>` : ''}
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

// ---------- PRESTATIONS : univers > femme / homme / enfant > modèles ----------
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
  const mesUnivers = etat.profil.univers || [];

  let html = `
    <h2>Mes prestations</h2>
    <div class="sous">Étape 1 · Mes univers</div>
    <p class="doux" style="margin-bottom:12px">Choisis un, deux ou trois univers, selon ce que tu maîtrises.</p>
    ${Object.keys(NOMS_UNIVERS).map(u => `
      <label class="ligne choixUnivers">
        <input type="checkbox" id="pu-${u}" ${mesUnivers.includes(u) ? 'checked' : ''} onchange="proMajUnivers()">
        <span class="nom"><b>${NOMS_UNIVERS[u]}</b><br><span class="fourchette">${TEXTES_UNIVERS[u]}</span></span>
      </label>`).join('')}
    <div class="sous">Étape 2 · Pour qui et quels modèles</div>
    <p class="doux" id="aucunUnivers" style="margin-bottom:12px">Coche d'abord au moins un univers ci-dessus.</p>`;

  for (const u of Object.keys(NOMS_UNIVERS)) {
    const duU = _prestations.filter(p => p.univers === u);
    if (!duU.length) continue;
    html += `<details class="bloc" id="bu-${u}" open><summary>${NOMS_UNIVERS[u]}</summary><div class="contenu">`;
    for (const pub of Object.keys(NOMS_PUBLICS)) {
      const liste = duU.filter(p => p.public === pub);
      if (!liste.length) continue;
      const nb = liste.filter(p => _miennes[p.id]).length;
      html += `<details class="sousbloc"${nb ? ' open' : ''}><summary>${NOMS_PUBLICS[pub]}${nb ? ` · ${nb} choisi(s)` : ''}</summary><div class="contenu">`;
      let cat = '';
      for (const p of liste) {
        if (p.categorie !== cat) { html += `<p class="doux" style="margin:10px 0 6px;font-weight:600">${esc(p.categorie)}</p>`; cat = p.categorie; }
        const min = p.prix_min ?? 0;
        const max = p.prix_max ?? 9999;
        const m = _miennes[p.id];
        const extras = [p.selon_longueur ? 'selon longueur' : '', p.avec_couleur ? 'couleur au choix' : ''].filter(Boolean).join(' · ');
        html += `
          <div class="ligne">
            <input type="checkbox" id="pc-${p.id}" ${m ? 'checked' : ''}>
            <span class="nom">${esc(p.nom)}<br>
              <span class="fourchette">${p.duree_minutes} min · ${min}–${max} ${CONFIG.devise} · conseillé ${p.prix_base}${extras ? ' · ' + extras : ''}</span>
            </span>
            <input type="number" id="pp-${p.id}" min="${min}" max="${max}" step="1" placeholder="${p.prix_base}"
                   value="${m && m.prix != null ? m.prix : ''}">
          </div>`;
        if (p.fourniture) {
          html += `
          <div class="ligne fourn">
            <input type="checkbox" id="pf-${p.id}" ${m && m.prix_fourniture != null ? 'checked' : ''}>
            <span class="nom fourchette">Je peux apporter ${NOMS_FOURNITURE[p.fourniture]} (supplément)</span>
            <input type="number" id="pfp-${p.id}" min="0" max="150" step="1" placeholder="+ €"
                   value="${m && m.prix_fourniture != null ? m.prix_fourniture : ''}">
          </div>`;
        }
      }
      html += `</div></details>`;
    }
    html += `</div></details>`;
  }
  html += `
    <button class="btn" id="btnGo" onclick="enregistrerPrestationsPro()">Enregistrer</button>
    <div class="msg" id="msg"></div>`;
  afficher(html);
  proMajUnivers();
}

function universCoches() {
  return Object.keys(NOMS_UNIVERS).filter(u => $('pu-' + u) && $('pu-' + u).checked);
}

function proMajUnivers() {
  const sel = universCoches();
  Object.keys(NOMS_UNIVERS).forEach(u => {
    const bloc = $('bu-' + u);
    if (bloc) bloc.style.display = sel.includes(u) ? '' : 'none';
  });
  $('aucunUnivers').style.display = sel.length ? 'none' : '';
}

async function enregistrerPrestationsPro() {
  const moi = etat.profil.id;
  const sel = universCoches();
  if (!sel.length) return message('msg', 'Choisis au moins un univers.');
  const garder = [];
  const retirer = [];
  for (const p of _prestations) {
    const coche = $('pc-' + p.id).checked && sel.includes(p.univers);
    if (coche) {
      const v = $('pp-' + p.id).value.trim();
      const prix = v === '' ? null : Number(v);
      if (prix !== null && ((p.prix_min != null && prix < p.prix_min) || (p.prix_max != null && prix > p.prix_max))) {
        return message('msg', `${p.nom} : choisis un prix entre ${p.prix_min} et ${p.prix_max} ${CONFIG.devise}.`);
      }
      let prixFourniture = null;
      if (p.fourniture && $('pf-' + p.id).checked) {
        prixFourniture = Number($('pfp-' + p.id).value || 0);
        if (prixFourniture < 0 || prixFourniture > 150) {
          return message('msg', `${p.nom} : le supplément doit être entre 0 et 150 ${CONFIG.devise}.`);
        }
      }
      garder.push({ pro_id: moi, prestation_id: p.id, prix, prix_fourniture: prixFourniture });
    } else if (_miennes[p.id]) {
      retirer.push(p.id);
    }
  }
  if (!garder.length) return message('msg', 'Coche au moins un modèle dans tes univers.');
  const b = $('btnGo');
  occupe(b, true, 'Enregistrement…');
  const prof = await db.from('profiles').update({ univers: sel }).eq('id', moi).select().single();
  let err = prof.error;
  if (!err) etat.profil = prof.data;
  if (!err) {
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
  message('msg', `Enregistré : ${sel.map(u => NOMS_UNIVERS[u]).join(', ')} · ${garder.length} modèle(s).`, true);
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

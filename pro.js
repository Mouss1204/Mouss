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
.detailPrix{background:var(--noir);padding:10px 12px;margin:8px 0;font-size:.85rem;line-height:1.7}
.detailPrix div{display:flex;justify-content:space-between}
.apercu{font-size:.75rem;margin:-4px 0 10px 32px;line-height:1.7;color:var(--gris)}
.rouge{color:var(--rouge);font-weight:600}
.orange{color:var(--orange);font-weight:600}
.vert{color:var(--vert);font-weight:600}
.offerte{font-size:.7rem;color:var(--vert);border:1px solid var(--vert);padding:1px 6px;margin-left:6px}
.petit{font-size:.75rem;text-transform:none;letter-spacing:0;opacity:1;display:flex;align-items:center;gap:6px;margin:0}
.petit input{width:18px;height:18px;accent-color:var(--or)}
</style>`);

const NOMS_UNIVERS = { afro: 'Afro', white: 'White', mixte: 'Mixte', ongles: 'Ongles', cils: 'Cils et sourcils', maquillage: 'Maquillage', barbier: 'Barbier', soins: 'Soins et bien-être', epilation: 'Épilation', henne: 'Henné et beauté orientale' };
const TEXTES_UNIVERS = {
  afro: 'Coiffure · cheveux crépus, frisés et texturés',
  white: 'Coiffure · cheveux lisses et ondulés',
  mixte: 'Coiffure · cheveux bouclés, ondulés et métissés',
  ongles: 'Gel, capsules, nail art, manucure, pédicure',
  cils: 'Extensions de cils, rehaussement, sourcils',
  maquillage: 'Jour, soirée, shooting, forfaits mariée',
  barbier: 'Coupe homme, dégradé, barbe, rasage',
  soins: 'Massages, soins du visage et du corps',
  epilation: 'Cire et fil, visage et corps',
  henne: 'Henné mains et pieds, mariées, beauté orientale'
};
const NOMS_PUBLICS = { femme: 'Femme', homme: 'Homme', enfant: 'Enfant' };
const NOMS_FOURNITURE = { meches: 'les mèches', teinture: 'la teinture' };
const COEFS_LONGUEUR = [['Courte', 0.85], ['Mi-longue', 1], ['Longue', 1.25], ['Très longue', 1.5], ['Extra longue', 1.8]];

// Adresse -> position GPS, ville et région, partout dans le monde (Photon / OpenStreetMap)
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

function espacePro() {
  menu([
    { id: 'planning', icone: '▦', texte: 'Planning', action: proPlanning },
    { id: 'prestations', icone: '✂', texte: 'Prestations', action: proPrestations },
    { id: 'formules', icone: '✦', texte: 'Formules', action: proFormules },
    { id: 'horaires', icone: '◷', texte: 'Horaires', action: proHoraires },
    { id: 'profil', icone: '☺', texte: 'Profil', action: ecranProfil }
  ]);
  activerMenu('planning');
  proPlanning();
}

// ---------- PLANNING (avec le détail du prix) ----------
async function proPlanning() {
  chargement();
  const moi = etat.profil.id;
  const [rdv, nbPresta, nbHoraires, sanction, mesNotes, maVerif, monPf] = await Promise.all([
    db.from('reservations')
      .select('id, client_id, created_at, code_postal, debut, fin, prix, prix_prestation, prix_deplacement, prix_fourniture, distance_km, devise, adresse, ville, note, statut, longueur, couleur, fourniture_par_pro, arrivee_le, arrivee_distance_m, options, prix_options, mode_paiement, paiement_statut, en_route_le, lieu, coiffeuse_id, formule:formules(nom, remise_pct), prestation:prestations(nom, selon_longueur, fourniture), client:profiles!reservations_client_id_fkey(nom, telephone)')
      .eq('pro_id', moi).in('statut', ['en_attente', 'confirmee']).order('debut').limit(100),
    db.from('pro_prestations').select('prestation_id', { count: 'exact', head: true }).eq('pro_id', moi),
    db.from('disponibilites').select('id', { count: 'exact', head: true }).eq('pro_id', moi),
    db.from('sanctions_pro').select('*').eq('pro_id', moi).maybeSingle(),
    db.from('pros_notes').select('*').eq('pro_id', moi).maybeSingle(),
    db.from('verifications_pro').select('*').eq('pro_id', moi).maybeSingle(),
    typeof monPortefeuille === 'function' ? monPortefeuille().catch(() => null) : Promise.resolve(null)
  ]);
  if (rdv.error) return erreurEcran(rdv.error);

  let html = `<h2>Mon planning</h2>`
    + (typeof blocPortefeuille === 'function' ? blocPortefeuille(monPf) : '')
    + blocQualite(sanction.data, mesNotes.data)
    + (typeof blocVerification === 'function' && !maVerif.error ? blocVerification(maVerif.data) : '')
    + (typeof carteInstallerConnecte === 'function' ? carteInstallerConnecte() : '')
    + (typeof carteNotifications === 'function' ? carteNotifications() : '')
    + (typeof blocInfoLocalisation === 'function' ? blocInfoLocalisation() : '');
  const manque = [];
  if (!nbPresta.count) manque.push('<b>tes univers et tes prestations</b>');
  if (!nbHoraires.count) manque.push('<b>tes horaires</b>');
  if (!etat.profil.lat) manque.push('<b>ton adresse de départ</b> (dans Prestations)');
  if (manque.length) {
    html += `<div class="carte"><h3>Rends-toi visible</h3>
      <p class="doux">Pour recevoir des réservations, indique ${manque.join(', ')}.</p></div>`;
  }
  // Créneaux bloqués (rendez-vous perso, pause…)
  const [bl, eq] = await Promise.all([
    db.from('creneaux_bloques').select('*').eq('pro_id', moi).gte('fin', new Date().toISOString()).order('debut').limit(200),
    db.from('equipe').select('id, prenom, couleur, actif').eq('pro_id', moi).order('ordre').order('id')
  ]);
  _planning = { rdv: rdv.data, bloques: bl.error ? [] : bl.data, equipe: eq.error ? [] : eq.data };
  if (_filtreCoif && !_planning.equipe.some(c => c.id === _filtreCoif && c.actif)) _filtreCoif = null;

  // 1) Demandes à confirmer, toujours en haut
  const attente = rdv.data.filter(r => r.statut === 'en_attente');
  if (attente.length) {
    html += `<div class="jour" style="color:var(--orange)">⏳ À confirmer (${attente.length})</div>`
      + attente.map(carteRdvPro).join('');
  }
  // 2) Agenda jour par jour
  html += `<div class="jour" style="display:flex;justify-content:space-between;align-items:center;gap:8px">📅 Mon agenda
      <button class="lien" id="btnMois" style="margin:0;font-size:.8rem;letter-spacing:0;text-transform:none" onclick="basculerMois()">${_moisOuvert ? '✕ Fermer le calendrier' : '📆 Calendrier du mois'}</button></div>
    <div id="calMois"></div>
    <div id="bandeJours" class="bandeJours"></div>
    <div id="vueJour"></div>
    <div class="actions" style="margin-bottom:6px">
      <button class="btn contour" onclick="proBloquerCreneau()">🔒 Bloquer un créneau</button>
      <button class="btn contour" onclick="proHoraires()">◷ Horaires et pauses</button>
      <button class="btn contour" onclick="proEquipe()">👥 Mon équipe</button>
    </div>`;
  // 3) Outils (paiement, lien) repliés pour garder l'agenda lisible
  html += `<details class="bloc" style="margin-top:18px"><summary>⚙ Paiements, lien Mouss et outils</summary><div class="contenu">
      ${typeof blocPaiementCarte === 'function' ? blocPaiementCarte() : ''}
      ${typeof blocLienPublic === 'function' ? blocLienPublic() : ''}
    </div></details>`;
  afficher(html);
  if (!_jourPlanning) {
    const auj = aujourdhui();
    const conf = rdv.data.filter(r => r.statut === 'confirmee').map(r => cleJour(r.debut)).sort();
    _jourPlanning = conf.includes(auj) || !conf.length ? auj : (conf.find(j => j >= auj) || conf[conf.length - 1]);
  }
  afficherJourPlanning(_jourPlanning);
}

let _planning = { rdv: [], bloques: [], equipe: [] };
let _jourPlanning = null;
let _moisOuvert = (function () { try { return localStorage.getItem('mouss-calendrier') !== 'ferme'; } catch (e) { return true; } })(), _moisAffiche = null; // calendrier du mois (1 → 31)
let _filtreCoif = null; // planning d'une seule coiffeuse (null = tout le salon)
function equipeActive() { return (_planning.equipe || []).filter(c => c.actif); }
function coifDe(id) { return (_planning.equipe || []).find(c => c.id === id) || null; }
function etiquetteCoif(id) {
  const c = coifDe(id);
  return c ? `<span class="etiquetteCoif"><i style="background:${esc(c.couleur)}"></i>${esc(c.prenom)}</span>` : '';
}
function proFiltrerCoif(id) { _filtreCoif = id; afficherJourPlanning(_jourPlanning); }
function cleJour(iso) { return new Date(iso).toLocaleDateString('en-CA', { timeZone: CONFIG.fuseau }); }
function dureeTxt(min) { const h = Math.floor(min / 60), m = Math.round(min % 60); return h ? `${h} h${m ? ' ' + String(m).padStart(2, '0') : ''}` : `${m} min`; }

function afficherJourPlanning(cle) {
  _jourPlanning = cle;
  const auj = aujourdhui();
  const conf = _planning.rdv.filter(r => r.statut === 'confirmee');
  // Bande des jours : du plus ancien RDV non terminé jusqu'à 14 jours (ou le dernier RDV)
  const cles = conf.map(r => cleJour(r.debut)).concat(_planning.bloques.map(b => cleJour(b.debut)));
  const debut = [auj].concat(cles).sort()[0];
  const finMin = new Date(auj + 'T12:00:00'); finMin.setDate(finMin.getDate() + 13);
  const dernier = cles.sort().slice(-1)[0];
  let fin = dernier && dernier > finMin.toLocaleDateString('en-CA') ? dernier : finMin.toLocaleDateString('en-CA');
  if (cle > fin) fin = cle; // jour choisi dans le calendrier du mois, plus loin que la bande
  const jours = [];
  for (let d = new Date(debut + 'T12:00:00'); d.toLocaleDateString('en-CA') <= fin && jours.length < 400; d.setDate(d.getDate() + 1)) jours.push(d.toLocaleDateString('en-CA'));
  const z = $('bandeJours');
  if (z) {
    z.innerHTML = jours.map(j => {
      const n = conf.filter(r => cleJour(r.debut) === j).length;
      const dt = new Date(j + 'T12:00:00');
      const nom = j === auj ? 'Auj.' : dt.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', '');
      return `<button class="jourPuce${j === cle ? ' actif' : ''}${j < auj ? ' passe' : ''}" onclick="afficherJourPlanning('${j}')">
        <span>${nom}</span><b>${dt.getDate()}</b>${n ? `<i>${n}</i>` : '<i class="vide">·</i>'}</button>`;
    }).join('');
    const act = z.querySelector('.actif');
    if (act) act.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  if (_moisOuvert) { _moisAffiche = cle.slice(0, 7); rendreMois(); }
  const v = $('vueJour');
  if (!v) return;
  const eqA = equipeActive();
  const pourCoif = x => !_filtreCoif || x.coiffeuse_id == null || x.coiffeuse_id === _filtreCoif;
  const duJour = conf.filter(r => cleJour(r.debut) === cle && pourCoif(r)).sort((a, b) => new Date(a.debut) - new Date(b.debut));
  const bloques = _planning.bloques.filter(b => cleJour(b.debut) === cle && pourCoif(b));
  const filtres = eqA.length ? `<div class="choixEquipe">
      <button class="puceEquipe${_filtreCoif ? '' : ' sel'}" onclick="proFiltrerCoif(null)">👥 Tout le salon</button>
      ${eqA.map(c => `<button class="puceEquipe${_filtreCoif === c.id ? ' sel' : ''}" onclick="proFiltrerCoif(${c.id})"><i style="background:${esc(c.couleur)}"></i>${esc(c.prenom)}</button>`).join('')}
    </div>` : '';
  const titre = new Date(cle + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  if (!duJour.length && !bloques.length) {
    v.innerHTML = filtres + `<p class="doux centre" style="padding:22px 0">${esc(titre)} : aucun rendez-vous.<br><span style="font-size:.85rem">Tes créneaux libres sont proposés aux clientes.</span></p>`;
    return;
  }
  // Résumé de la journée
  const pause = Number(etat.profil.pause_minutes ?? 30);
  const minutes = duJour.reduce((t, r) => t + (new Date(r.fin || r.debut) - new Date(r.debut)) / 60000, 0);
  const totaux = {};
  duJour.forEach(r => { const d = r.devise || maDevise(); totaux[d] = (totaux[d] || 0) + Number(r.prix || 0); });
  let h = `<div class="resumeJour">
      <b>${esc(titre.charAt(0).toUpperCase() + titre.slice(1))}</b>
      <span>${duJour.length} rendez-vous${duJour.length ? ` · ${fmtHeure(duJour[0].debut)} → ${fmtHeure(duJour[duJour.length - 1].fin || duJour[duJour.length - 1].debut)} · ${dureeTxt(minutes)} de prestations` : ''}</span>
      ${Object.keys(totaux).length ? `<span class="or">${Object.entries(totaux).map(([d, t]) => fmtPrix(t, d)).join(' + ')} prévus</span>` : ''}
      ${eqA.length && !_filtreCoif ? `<span class="doux">${eqA.map(c => `${esc(c.prenom)} : ${duJour.filter(r => r.coiffeuse_id === c.id).length}`).join(' · ')}</span>` : ''}
      ${etat.profil.max_rdv_jour ? `<span class="doux">Maximum : ${etat.profil.max_rdv_jour} par jour${eqA.length ? ' et par coiffeuse' : ''}${!eqA.length && duJour.length >= etat.profil.max_rdv_jour ? ' · <b class="orange">complet</b>' : ''}</span>` : ''}
    </div>`;
  h = filtres + h;
  // Toute l'équipe affichée ensemble : les RDV en même temps sont normaux, on ne calcule pas les écarts
  const avecEcarts = !eqA.length || !!_filtreCoif;
  // Frise : rendez-vous et créneaux bloqués dans l'ordre, avec le temps libre entre eux
  const elems = duJour.map(r => ({ t: 'rdv', debut: new Date(r.debut), fin: new Date(r.fin || r.debut), r }))
    .concat(bloques.map(b => ({ t: 'bloc', debut: new Date(b.debut), fin: new Date(b.fin), b })))
    .sort((a, b) => a.debut - b.debut);
  let precedent = null;
  for (const e of elems) {
    if (precedent && avecEcarts) {
      const ecart = (e.debut - precedent.fin) / 60000;
      if (ecart < 0) h += `<p class="ecartRdv rouge">⚠ Chevauchement de ${dureeTxt(-ecart)} avec le précédent</p>`;
      else if (precedent.t === 'rdv' && e.t === 'rdv' && ecart < pause) h += `<p class="ecartRdv orange">🚗 Seulement ${dureeTxt(ecart)} pour te déplacer (ta pause : ${dureeTxt(pause)})</p>`;
      else if (ecart >= 1) h += `<p class="ecartRdv">⏸ ${dureeTxt(ecart)} de libre</p>`;
    }
    if (e.t === 'rdv') h += carteRdvPro(e.r);
    else h += `<div class="carte blocCreneau"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <span>🔒 <b>${fmtHeure(e.b.debut)} – ${fmtHeure(e.b.fin)}</b>${e.b.client_nom ? ' · 👤 <b style="color:var(--or)">' + esc(e.b.client_nom) + '</b>' : ''} · ${esc(e.b.motif || (e.b.client_nom ? 'Rendez-vous' : 'Créneau bloqué'))}${eqA.length ? ' · ' + (e.b.coiffeuse_id ? etiquetteCoif(e.b.coiffeuse_id) : '<span class="etiquetteCoif">Tout le salon</span>') : ''}</span>
        <button class="lien" style="margin:0" onclick="proDebloquer(${e.b.id})">Débloquer</button></div></div>`;
    if (!precedent || e.fin > precedent.fin) precedent = e;
  }
  v.innerHTML = h;
}

// Bloquer un créneau (rendez-vous perso, pause déjeuner…) : il n'est plus proposé aux clientes
function proBloquerCreneau() {
  let j = _jourPlanning || aujourdhui();
  if (j < aujourdhui()) j = aujourdhui();
  // Heures proposées : 12:00–13:00, ou l'heure pleine suivante si c'est aujourd'hui et que midi est passé
  let de = '12:00', a = '13:00';
  if (j === aujourdhui()) {
    const h = Number(new Date().toLocaleString('en-GB', { timeZone: 'Europe/Paris', hour: '2-digit', hour12: false })) + 1;
    if (h >= 12 && h <= 22) { de = String(h).padStart(2, '0') + ':00'; a = String(Math.min(h + 1, 23)).padStart(2, '0') + ':00'; }
    else if (h > 22) { j = new Date(Date.now() + 864e5).toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' }); }
  }
  const html = `
    <h2>🔒 Bloquer un créneau</h2>
    <p class="doux">Ce créneau ne sera plus proposé aux clientes.</p>
    <label>Date</label><input type="date" id="blJour" value="${j}" min="${aujourdhui()}">
    <div style="display:flex;gap:10px">
      <div style="flex:1"><label>De</label><input type="time" id="blDe" value="${de}" step="900"></div>
      <div style="flex:1"><label>À</label><input type="time" id="blA" value="${a}" step="900"></div>
    </div>
    ${equipeActive().length ? `<label>Pour qui ?</label><select id="blCoif">
      <option value="">👥 Tout le salon</option>
      ${equipeActive().map(c => `<option value="${c.id}" ${_filtreCoif === c.id ? 'selected' : ''}>${esc(c.prenom)}</option>`).join('')}</select>` : ''}
    <label>Nom de la cliente (facultatif, visible par toi seul)</label><input id="blClient" maxlength="60" placeholder="Ex : Awa">
    <label>Motif (visible par toi seul)</label><input id="blMotif" maxlength="80" placeholder="Pause déjeuner, rendez-vous perso…">
    <button class="btn" onclick="proEnregistrerBlocage()">Bloquer</button>
    <div id="msgBl" class="msg"></div>
    <div class="sous" style="margin-top:18px">🔓 Débloquer un créneau</div>
    <div id="listeBl">${listeBlocages()}</div>`;
  if (typeof ouvrirModale === 'function') ouvrirModale(html); else afficher(html);
}
// Les créneaux bloqués à venir, avec un bouton « Débloquer » pour chacun
function listeBlocages() {
  const bl = ((_planning && _planning.bloques) || []).filter(b => new Date(b.fin) > new Date())
    .sort((a, b) => new Date(a.debut) - new Date(b.debut));
  if (!bl.length) return '<p class="doux" style="font-size:.85rem">Aucun créneau bloqué à venir.</p>';
  return bl.map(b => `
    <div class="ligne" style="align-items:center">
      <span class="nom" style="font-size:.88rem"><b style="text-transform:capitalize">${new Date(b.debut).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}</b>
        · ${fmtHeure(b.debut)} – ${fmtHeure(b.fin)}${b.client_nom ? ' · 👤 <b style="color:var(--or)">' + esc(b.client_nom) + '</b>' : ''}<br><span class="fourchette">${esc(b.motif || (b.client_nom ? 'Rendez-vous' : 'Créneau bloqué'))}${equipeActive().length ? ' · ' + (b.coiffeuse_id ? esc((coifDe(b.coiffeuse_id) || {}).prenom || '') : 'Tout le salon') : ''}</span></span>
      <button class="btn contour" style="width:auto;margin:0;padding:8px 12px" onclick="proDebloquer(${Number(b.id)}, true)">Débloquer</button>
    </div>`).join('');
}
async function proEnregistrerBlocage() {
  const j = $('blJour').value, de = $('blDe').value, a = $('blA').value;
  if (!j || !de || !a || a <= de) return message('msgBl', 'Indique une date et une heure de fin après l\'heure de début.');
  if (new Date(parisISO(j, a)).getTime() <= Date.now()) return message('msgBl', 'Ce créneau est déjà passé : choisis une date ou une heure à venir.');
  const { error } = await db.from('creneaux_bloques').insert({
    pro_id: etat.profil.id, debut: parisISO(j, de), fin: parisISO(j, a), motif: $('blMotif').value.trim() || null,
    ...($('blClient') && $('blClient').value.trim() ? { client_nom: $('blClient').value.trim() } : {}),
    ...($('blCoif') && $('blCoif').value ? { coiffeuse_id: Number($('blCoif').value) } : {}) });
  if (error) return message('msgBl', traduire(error));
  if (typeof fermerModale === 'function') fermerModale();
  _jourPlanning = j;
  await proPlanning();
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = '🔒 Créneau bloqué ✓';
  document.body.appendChild(t); setTimeout(() => t.remove(), 2500);
}
async function proDebloquer(id, depuisFenetre) {
  if (!confirm('Débloquer ce créneau ? Il sera de nouveau proposé aux clientes.')) return;
  const { error } = await db.from('creneaux_bloques').delete().eq('id', id);
  if (error) return depuisFenetre && $('msgBl') ? message('msgBl', traduire(error)) : alert(traduire(error));
  if (_planning && _planning.bloques) _planning.bloques = _planning.bloques.filter(b => b.id !== id);
  if (depuisFenetre && $('listeBl')) { $('listeBl').innerHTML = listeBlocages(); message('msgBl', 'Créneau débloqué ✓', true); }
  proPlanning();
}

// Coiffeuse du rendez-vous (salon avec équipe) : le pro peut la changer
function blocCoifRdv(r) {
  const eqA = equipeActive();
  if (!eqA.length) return '';
  const opts = eqA.map(c => `<option value="${c.id}" ${r.coiffeuse_id === c.id ? 'selected' : ''}>${esc(c.prenom)}</option>`).join('');
  return `<div style="display:flex;align-items:center;gap:8px;margin:6px 0">
      ${r.coiffeuse_id && coifDe(r.coiffeuse_id) ? `<span class="etiquetteCoif"><i style="background:${esc(coifDe(r.coiffeuse_id).couleur)}"></i>Coiffeuse</span>` : '<span class="etiquetteCoif orange">Sans coiffeuse</span>'}
      <select style="flex:1;margin:0;padding:6px 8px;font-size:.85rem" onchange="proAttribuer('${r.id}', this.value)">
        ${r.coiffeuse_id ? '' : '<option value="" selected>Choisir…</option>'}${opts}</select></div>`;
}
async function proAttribuer(id, coif) {
  if (!coif) return;
  const { error } = await db.rpc('attribuer_coiffeuse', { p_resa: id, p_coiffeuse: Number(coif) });
  if (error) { alert(traduire(error)); return proPlanning(); }
  const r = _planning.rdv.find(x => x.id === id);
  if (r) r.coiffeuse_id = Number(coif);
  afficherJourPlanning(_jourPlanning);
}

// ---------- Mon équipe (salon avec plusieurs coiffeuses) ----------
const COULEURS_EQUIPE = ['#c9a44c', '#e07a9a', '#6fb3e0', '#7cc68b', '#b48be0', '#e0a05a', '#5ad1c9', '#e06a5a'];
async function proEquipe() {
  chargement();
  const { data, error } = await db.from('equipe').select('*').eq('pro_id', etat.profil.id).order('ordre').order('id');
  if (error) return erreurEcran(error);
  _equipeListe = data;
  const actifs = data.filter(c => c.actif), anciens = data.filter(c => !c.actif);
  const ligne = c => `<div class="ligneEquipe">
      <input type="color" value="${esc(c.couleur)}" onchange="proMajCoiffeuse(${c.id}, { couleur: this.value })" ${c.actif ? '' : 'disabled'}>
      <span class="nom">${esc(c.prenom)}</span>
      ${c.actif ? `<button class="lien" style="margin:0" onclick="proRenommerCoiffeuse(${c.id})">Renommer</button>
        <button class="lien" style="margin:0;color:var(--rouge)" onclick="proRetirerCoiffeuse(${c.id})">Retirer</button>`
        : `<button class="lien" style="margin:0" onclick="proMajCoiffeuse(${c.id}, { actif: true })">Remettre</button>`}
    </div>`;
  afficher(`
    ${retour('Planning', 'proPlanning()')}
    <h2>👥 Mon équipe</h2>
    <p class="doux">Tu as un salon avec plusieurs coiffeuses ? Ajoute-les ici : chacune a son propre planning dans ton compte.</p>
    <div class="carte">
      <p class="doux" style="font-size:.88rem;margin:0">✔ 3 coiffeuses = 3 clientes en même temps<br>
      ✔ La cliente choisit sa coiffeuse, ou « Peu importe » (Mouss donne le RDV à une coiffeuse libre)<br>
      ✔ Tu bloques un créneau pour une coiffeuse ou pour tout le salon<br>
      ✔ Tu peux changer la coiffeuse d'un RDV dans ton planning</p>
    </div>
    ${actifs.length ? actifs.map(ligne).join('') : '<p class="doux">Pas encore d\'équipe : tu travailles seul(e). Les clientes réservent directement avec toi.</p>'}
    <label style="margin-top:18px">Ajouter une personne</label>
    <div style="display:flex;gap:8px">
      <input id="eqPrenom" maxlength="40" placeholder="Prénom (ex : Awa)" style="flex:1">
      <button class="btn" style="width:auto;padding:0 18px;margin:0" onclick="proAjouterCoiffeuse()">Ajouter</button>
    </div>
    <p class="fourchette">Ajoute-toi aussi si tu coiffes : tu auras ton propre planning comme les autres.</p>
    <div class="msg" id="msgEq"></div>
    ${anciens.length ? `<details class="bloc" style="margin-top:18px"><summary>Anciens membres (${anciens.length})</summary><div class="contenu">${anciens.map(ligne).join('')}</div></details>` : ''}
    <p class="doux" style="font-size:.85rem;margin-top:16px">Les horaires du salon (dans « Horaires et pauses ») valent pour toute l'équipe. Un congé ou une pause d'une seule personne : <b>Planning → 🔒 Bloquer un créneau → Pour qui ?</b></p>`);
}
async function proAjouterCoiffeuse() {
  const prenom = $('eqPrenom').value.trim();
  if (!prenom) return message('msgEq', 'Écris un prénom.');
  const { count } = await db.from('equipe').select('id', { count: 'exact', head: true }).eq('pro_id', etat.profil.id);
  const { error } = await db.from('equipe').insert({ pro_id: etat.profil.id, prenom, couleur: COULEURS_EQUIPE[(count || 0) % COULEURS_EQUIPE.length], ordre: count || 0 });
  if (error) return message('msgEq', traduire(error));
  proEquipe();
}
async function proMajCoiffeuse(id, champs) {
  const { error } = await db.from('equipe').update(champs).eq('id', id);
  if (error) return alert(traduire(error));
  if ('actif' in champs) proEquipe();
}
let _equipeListe = [];
function proRenommerCoiffeuse(id) {
  const p = prompt('Nouveau prénom', ((_equipeListe.find(c => c.id === id) || {}).prenom) || '');
  if (p && p.trim()) proMajCoiffeuse(id, { prenom: p.trim().slice(0, 40) }).then(proEquipe);
}
async function proRetirerCoiffeuse(id) {
  const futurs = (_planning.rdv || []).filter(r => r.coiffeuse_id === id).length;
  if (!confirm(futurs ? `Cette personne a encore ${futurs} rendez-vous à venir. Change d'abord leur coiffeuse dans ton planning. La retirer quand même ?` : 'Retirer cette personne de l\'équipe ? Elle ne sera plus proposée aux clientes.')) return;
  proMajCoiffeuse(id, { actif: false });
}

const NOMS_LONGUEUR_PRO = { courte: 'Courte', mi_longue: 'Mi-longue', longue: 'Longue', tres_longue: 'Très longue', extra_longue: 'Extra longue' };
function carteRdvPro(r) {
  const nomsLongueur = NOMS_LONGUEUR_PRO;
    const passe = new Date(r.debut) <= new Date();
    const p = r.prestation || {};
    const dv = r.devise || maDevise();
    const titre = r.formule ? `✦ Formule ${esc(r.formule.nom)}` : esc(p.nom);
    // Numéro de la cliente : visible seulement 3 h avant le rendez-vous (sinon, messages)
    const tel = '';
    const appel = r.statut === 'confirmee' && typeof appelerRdv === 'function'
      ? `<button class="btn contour" onclick="appelerRdv('${r.id}')">📞 Appeler</button>` : '';
    const details = [
      r.longueur && r.longueur !== 'mi_longue' ? nomsLongueur[r.longueur] : (p.selon_longueur ? 'Mi-longue' : ''),
      r.couleur ? 'Couleur : ' + esc(r.couleur) : '',
      r.fourniture_par_pro ? `<b style="color:var(--or)">Tu apportes les fournitures</b>` : (p.fourniture && !r.formule ? `La cliente apporte ${NOMS_FOURNITURE[p.fourniture]}` : '')
    ].filter(Boolean).join(' · ');
    const prest = r.prix_prestation != null ? r.prix_prestation : r.prix;
    const dist = r.distance_km != null ? ' · ' + fmtDistance(r.distance_km) : '';
    return `
      <div class="carte">
        <div style="display:flex;justify-content:space-between;gap:10px">
          <div>
            <p style="margin:0;color:var(--or);font-weight:600">📅 ${dateLongue(r.debut)}</p>
            <h3 style="margin:2px 0 0">${fmtHeure(r.debut)} – ${fmtHeure(r.fin)} <span class="doux" style="font-size:.8rem;font-weight:400">(${dureeTexte(r.debut, r.fin)})</span></h3>
          </div>
          <span class="statut-${r.statut}" style="font-size:.8rem">${r.statut === 'en_attente' ? 'À confirmer' : 'Confirmé'}</span>
        </div>
        <p style="margin-top:6px">${titre}</p>
        ${blocCoifRdv(r)}
        ${details ? `<p class="doux" style="font-size:.9rem">${details}</p>` : ''}
        <div class="detailPrix">
          <div><span>${r.formule ? `Formule (−${Number(r.formule.remise_pct)} %)` : 'Prestation'}</span><span>${fmtPrix(prest, dv)}</span></div>
          <div><span>Déplacement${dist}</span><span>${fmtPrix(r.prix_deplacement || 0, dv)}</span></div>
          ${Number(r.prix_fourniture) ? `<div><span>Fournitures</span><span>${fmtPrix(r.prix_fourniture, dv)}</span></div>` : ''}
          ${(r.options || []).map(o => `<div><span>Option : ${esc(o.nom)}</span><span>${fmtPrix(o.prix, dv)}</span></div>`).join('')}
          <div style="color:var(--or);font-weight:600"><span>Total payé par la cliente</span><span>${fmtPrix(r.prix, dv)}</span></div>
        </div>
        <p style="margin:8px 0 0">👤 <b>${esc(r.client && r.client.nom)}</b>${tel}</p>
        ${r.created_at ? `<p class="fourchette">🕓 Réservé le ${new Date(r.created_at).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} à ${fmtHeure(r.created_at)}</p>` : ''}
        ${r.client_id ? `<p class="fourchette" id="ic-${r.id}" data-client="${esc(r.client_id)}"></p>` : ''}
        ${r.mode_paiement === 'carte' ? `<p class="${r.paiement_statut === 'paye' ? 'vert' : 'orange'}" style="font-size:.85rem">💳 ${r.paiement_statut === 'paye' ? 'Payé par carte' : r.paiement_statut === 'rembourse' ? 'Remboursé à la cliente' : 'Paiement par carte (la cliente paie après ta confirmation)'}</p>`
          : r.mode_paiement === 'wero' ? `<p class="${r.paiement_statut === 'paye' ? 'vert' : 'orange'}" style="font-size:.85rem">📱 ${r.paiement_statut === 'paye' ? 'Payé par Wero ✓' : r.paiement_statut === 'declare' ? 'La cliente dit avoir payé par Wero : vérifie ton compte' : 'Paiement Wero (la cliente paie après ta confirmation)'}</p>
            ${r.paiement_statut !== 'paye' && ['confirmee', 'terminee'].includes(r.statut) && typeof confirmerWero === 'function' ? `<button class="btn contour" style="margin:6px 0" onclick="confirmerWero('${r.id}')">✓ Paiement Wero reçu</button>` : ''}`
          : `<p class="doux" style="font-size:.8rem">💶 Paiement en espèces</p>`}
        ${r.en_route_le && !r.arrivee_le ? `<p class="doux" style="font-size:.85rem">🚗 En route depuis ${fmtHeure(r.en_route_le)}</p>` : ''}
        ${r.arrivee_le ? `<p class="vert" style="font-size:.85rem">📍 Arrivée signalée à ${fmtHeure(r.arrivee_le)}${r.arrivee_distance_m != null ? ' (à ' + r.arrivee_distance_m + ' m)' : ''}</p>` : ''}
        ${r.lieu === 'salon' ? `<p class="doux">💈 <b>Au salon</b> : la cliente vient chez toi</p>` : `<p class="doux">🏠 ${[esc(r.adresse || ''), [esc(r.code_postal || ''), esc(r.ville || '')].filter(Boolean).join(' ')].filter(Boolean).join(', ')}</p>`}
        ${r.note ? `<p class="doux" style="font-style:italic">« ${esc(r.note)} »</p>` : ''}
        <div class="actions">
          ${r.statut === 'en_attente' ? `<button class="btn" onclick="proStatut('${r.id}','confirmee')">Confirmer</button>` : ''}
          ${typeof boutonArrivee === 'function' ? boutonArrivee(r) : ''}
          ${r.statut === 'confirmee' && passe ? `<button class="btn" onclick="${typeof proTerminer === 'function' ? `proTerminer('${r.id}', ${!!r.arrivee_le || r.lieu === 'salon'})` : `proStatut('${r.id}','terminee')`}">Terminé</button>` : ''}
          ${r.statut === 'confirmee' && passe && typeof proAbsence === 'function' ? `<button class="btn contour" onclick="proAbsence('${r.id}')">Cliente absente</button>` : ''}
          ${typeof boutonEnRoute === 'function' ? boutonEnRoute(r) : ''}
          ${appel}
          ${typeof boutonAgenda === 'function' ? boutonAgenda(r, 'Mouss · ' + (r.client && r.client.nom || 'Rendez-vous')) : ''}
          <button class="btn contour" onclick="${typeof proAnnuler === 'function' ? `proAnnuler('${r.id}', '${r.statut}')` : `proStatut('${r.id}','annulee')`}">${r.statut === 'en_attente' ? 'Refuser' : 'Annuler'}</button>
        </div>
        ${typeof ouvrirConversation === 'function'
          ? `<button class="lien" onclick="ouvrirConversation('${r.id}')">💬 Messages et changement d'horaire</button>` : ''}
        <div class="msg" id="m-${r.id}"></div>
      </div>`;
}


// ---------- QUALITÉ : avertissements, sanctions et avis ----------
function blocQualite(s, n) {
  let html = '';
  const actives = s && s.derniere_reclamation && new Date(s.derniere_reclamation) > new Date(Date.now() - 182 * 86400000)
    ? s.nb_reclamations : 0;
  const suspendu = s && s.suspendu_jusqu && new Date(s.suspendu_jusqu) > new Date();
  if (suspendu) {
    html += `<div class="carte" style="border-left-color:var(--rouge)">
      <h3 style="color:var(--rouge)">Compte suspendu</h3>
      <p class="doux">Suite à ${actives} réclamations validées, tu ne reçois plus de nouvelles réservations jusqu'au
      <b>${new Date(s.suspendu_jusqu).toLocaleDateString('fr-FR')}</b>. Tes rendez-vous déjà confirmés restent à honorer.</p></div>`;
  } else if (actives >= 3) {
    html += `<div class="carte" style="border-left-color:var(--orange)">
      <h3 style="color:var(--orange)">⚠ ${actives} réclamations validées</h3>
      <p class="doux">Tu apparais en bas des résultats et tu ne peux pas obtenir le badge « Pro recommandé ».
      À 5 réclamations, ton compte sera suspendu 15 jours. Après 6 mois sans réclamation, le compteur repart à zéro.</p></div>`;
  } else if (actives >= 1) {
    html += `<div class="carte" style="border-left-color:var(--orange)">
      <h3 style="color:var(--orange)">⚠ Avertissement</h3>
      <p class="doux">${actives} réclamation${actives > 1 ? 's' : ''} validée${actives > 1 ? 's' : ''} par l'équipe Mouss.
      À 3, tu passes en bas des résultats ; à 5, ton compte est suspendu 15 jours. Après 6 mois sans réclamation, le compteur repart à zéro.</p></div>`;
  }
  const p = etat.profil;
  html += `<div class="carte choix" onclick="proPhotos()" style="display:flex;gap:12px;align-items:center">
      ${typeof avatarHtml === 'function' ? avatarHtml(p.photo_url, p.nom) : ''}
      <div><h3>Mes photos</h3>
      <p class="doux" style="font-size:.85rem">${p.photo_url ? 'Photo de profil et réalisations' : 'Ajoute ta photo de profil et tes réalisations : les clientes choisissent avec les yeux'}</p></div>
    </div>`;
  if (n) {
    html += `<div class="carte choix" onclick="proAvis()">
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:center">
        <h3>${n.nb_avis ? '★ ' + String(n.note_moyenne).replace('.', ',') + ' / 5' : 'Mes avis'}</h3>
        ${n.recommande ? `<span class="badge">✦ Pro recommandé</span>` : ''}
      </div>
      <p class="doux" style="font-size:.85rem">${n.nb_avis ? n.nb_avis + ' avis · voir et répondre' : 'Pas encore d\'avis'}${!n.recommande ? ' · badge à partir de 10 avis et 4,5 de moyenne' : ''}</p>
    </div>`;
  }
  return html;
}

async function proAvis() {
  chargement();
  const { data, error } = await db.from('avis')
    .select('id, note, commentaire, reponse_pro, masque, created_at, reservation:reservations(debut, prestation:prestations(nom), formule:formules(nom))')
    .eq('pro_id', etat.profil.id).order('created_at', { ascending: false }).limit(100);
  if (error) return erreurEcran(error);
  const visibles = data.filter(a => !a.masque);
  const moyenne = visibles.length ? (visibles.reduce((t, a) => t + a.note, 0) / visibles.length).toFixed(1).replace('.', ',') : null;
  afficher(`
    <button class="lien" style="margin:0 0 12px" onclick="proPlanning()">← Planning</button>
    <h2>Mes avis</h2>
    ${moyenne ? `<p style="color:var(--or);font-size:1.3rem">★ ${moyenne} / 5 <span class="doux" style="font-size:.9rem">· ${visibles.length} avis</span></p>` : ''}
    <p class="doux" style="font-size:.85rem;margin-bottom:12px">Tu peux répondre une seule fois à chaque avis. Ta réponse est visible par toutes les clientes.</p>
    ${data.length ? data.map(a => {
      const r = a.reservation || {};
      const quoi = r.formule ? '✦ ' + esc(r.formule.nom) : esc(r.prestation && r.prestation.nom);
      return `
      <div class="carte" style="${a.masque ? 'opacity:.5' : ''}">
        <p style="color:var(--or)">${'★'.repeat(a.note)}${'☆'.repeat(5 - a.note)}</p>
        <p class="doux" style="font-size:.8rem">${quoi || ''}${r.debut ? ' · ' + fmtDateCourte(r.debut.slice(0, 10)) : ''}${a.masque ? ' · masqué par Mouss' : ''}</p>
        ${a.commentaire ? `<p style="margin-top:6px">« ${esc(a.commentaire)} »</p>` : ''}
        ${a.reponse_pro
          ? `<p class="doux" style="font-size:.85rem;margin-top:8px;border-left:2px solid var(--or);padding-left:10px"><b>Ta réponse :</b> ${esc(a.reponse_pro)}</p>`
          : `<textarea id="rep-${a.id}" rows="2" maxlength="1000" placeholder="Répondre à cet avis…" style="margin-top:8px"></textarea>
             <button class="btn contour" onclick="proRepondre(${a.id})">Répondre</button>`}
        <div class="msg" id="mav-${a.id}"></div>
      </div>`;
    }).join('') : '<p class="doux">Aucun avis pour le moment. Les clientes peuvent en laisser un après chaque prestation terminée.</p>'}`);
}

async function proRepondre(id) {
  const t = $('rep-' + id).value.trim();
  if (!t) return message('mav-' + id, 'Écris ta réponse.');
  const { error } = await db.rpc('repondre_avis', { p_avis: id, p_reponse: t });
  if (error) return message('mav-' + id, traduire(error));
  proAvis();
}

async function proStatut(id, statut) {
  if (statut === 'annulee' && !confirm('Annuler ce rendez-vous ? Le client le verra dans son espace.')) return;
  const { error } = await db.rpc('changer_statut', { p_reservation: id, p_statut: statut });
  if (error) {
    message('m-' + id, traduire(error));
    if (/solde insuffisant/i.test(error.message || '') && typeof proPortefeuille === 'function') {
      $('m-' + id).insertAdjacentHTML('beforeend', ` <button class="lien" style="margin:0" onclick="proPortefeuille()">Recharger mon porte-monnaie</button>`);
    }
    return;
  }
  proPlanning();
}

// ---------- PRESTATIONS : univers > public > modèles + adresse et déplacements ----------
let _prestations = [];
let _miennes = {};

async function proPrestations() {
  chargement();
  const [tout, miennes] = await Promise.all([
    db.from('prestations').select('*').eq('actif', true).is('pro_id', null).order('ordre'),
    db.from('pro_prestations').select('*').eq('pro_id', etat.profil.id)
  ]);
  if (tout.error) return erreurEcran(tout.error);
  if (miennes.error) return erreurEcran(miennes.error);
  _prestations = tout.data;
  _miennes = {};
  miennes.data.forEach(m => { _miennes[m.prestation_id] = m; });
  const pr = etat.profil;
  const mesUnivers = pr.univers || [];

  let html = `
    <h2>Mes prestations</h2>
    <p class="doux" style="font-size:.85rem">Tes prix sont en ${esc(DEVISES[maDevise()] ? DEVISES[maDevise()].nom : maDevise())}. Pour les prestations selon la longueur, indique ton prix <b>mi-longue</b>, et si tu veux tes propres prix pour chaque longueur (sinon ils sont calculés automatiquement). Touche <b>📷</b> à côté d'une prestation cochée pour lui mettre une photo.</p>
    <div class="sous">Étape 1 · Mes univers</div>
    <p class="doux" style="margin-bottom:12px">Coche tous les univers que tu maîtrises : coiffure, ongles, cils, maquillage… Plus tu en proposes, plus tu reçois de clientes.</p>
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
        const min = convertir(p.prix_min ?? 1);
        const max = convertir(p.prix_max ?? 300);
        const conseil = convertir(p.prix_base);
        const m = _miennes[p.id];
        const extras = [p.selon_longueur ? 'selon longueur' : '', p.avec_couleur ? 'couleur au choix' : ''].filter(Boolean).join(' · ');
        html += `
          <div class="ligne">
            <input type="checkbox" id="pc-${p.id}" ${m ? 'checked' : ''}>
            <span class="nom">${esc(p.nom)}<br>
              <span class="fourchette">${p.duree_minutes} min · ${fmtPrix(min)}–${fmtPrix(max)} · conseillé ${fmtPrix(conseil)}${extras ? ' · ' + extras : ''}</span>
            </span>
            <input type="number" id="pp-${p.id}" min="${min}" max="${max}" step="1" placeholder="${conseil}"
                   value="${m && m.prix != null ? m.prix : ''}" oninput="apercuPrix(${p.id})">
            ${m && typeof proOptions === 'function' ? `<button class="lien" style="margin:0 0 0 6px;font-size:.75rem" onclick="proOptions(${p.id})">＋ options</button>` : ''}
            ${m && typeof proPhotoPrestation === 'function' ? `<button class="lien" id="ppMini-${p.id}" title="Photo de la prestation" style="margin:0 0 0 6px;font-size:1rem" onclick="proPhotoPrestation(${p.id}, ${esc(JSON.stringify(p.nom))})">${m.photo_url ? `<img src="${esc(m.photo_url)}" alt="" style="width:34px;height:34px;object-fit:cover;border-radius:6px;vertical-align:middle">` : '📷'}</button>` : ''}
          </div>
          <div class="apercu" id="ap-${p.id}"></div>`;
        if (p.selon_longueur) {
          const pl = (m && m.prix_longueurs) || {};
          html += `
          <div class="ligne fourn" style="flex-wrap:wrap;gap:6px">
            <span class="nom fourchette" style="flex-basis:100%">Mes prix selon la longueur (vide = calcul automatique à partir de ton prix mi-longue)</span>
            ${[['courte', 'Courte'], ['longue', 'Longue'], ['tres_longue', 'Très longue'], ['extra_longue', 'Extra']].map(([k, n]) =>
              `<label class="fourchette" style="display:flex;flex-direction:column;gap:2px;width:70px">${n}
                <input type="number" id="pl-${p.id}-${k}" min="1" step="1" value="${pl[k] != null ? pl[k] : ''}" style="width:70px;padding:6px"></label>`).join('')}
          </div>`;
        }
        if (p.fourniture) {
          html += `
          <div class="ligne fourn">
            <input type="checkbox" id="pf-${p.id}" ${m && m.prix_fourniture != null ? 'checked' : ''}>
            <span class="nom fourchette">Je peux apporter ${NOMS_FOURNITURE[p.fourniture]} (prix mi-longue, max ${fmtPrix(convertir(150))})</span>
            <input type="number" id="pfp-${p.id}" min="0" max="${convertir(150)}" step="1" placeholder="+"
                   value="${m && m.prix_fourniture != null ? m.prix_fourniture : ''}">
          </div>`;
        }
      }
      html += `</div></details>`;
    }
    html += `</div></details>`;
  }
  html += `
    ${typeof blocCreations === 'function' ? blocCreations() : ''}
    <div class="sous">Étape 3 · Où je reçois mes clientes</div>
    ${[['domicile', '🏠 Je me déplace à domicile'], ['salon', '💈 Je reçois dans mon salon'], ['les_deux', '🏠 + 💈 Les deux']].map(([v, t]) => `
      <label class="optFourn"><input type="radio" name="lieuxPro" value="${v}" ${(pr.lieux || 'domicile') === v ? 'checked' : ''} onchange="proMajLieux()"> ${t}</label>`).join('')}
    <div id="zoneSalon" style="${(pr.lieux || 'domicile') === 'domicile' ? 'display:none' : ''}">
      <label>Nom du salon (facultatif)</label>
      <input id="pSalonNom" maxlength="60" placeholder="Ex : Studio Awa" value="${esc(pr.salon_nom || '')}">
      ${champsAdresse('ps', { adresse: pr.salon_adresse, code_postal: pr.salon_cp, ville: pr.salon_ville }, false)}
      <p class="fourchette">L'adresse exacte du salon n'est montrée qu'à la cliente d'un rendez-vous confirmé. Avant, elle voit seulement la ville.</p>
    </div>
    <div id="zoneDomicile" style="${(pr.lieux || 'domicile') === 'salon' ? 'display:none' : ''}">
    <div class="sous">Étape 4 · Mon adresse de départ et mes déplacements</div>
    <p class="doux" style="margin-bottom:10px">Ton adresse sert à calculer la distance. Elle n'est jamais montrée aux clients, qui voient seulement le prix total.</p>
    ${champsAdresse('pd', pr, false)}
    ${pr.lat && pr.ville ? `<p class="fourchette" style="margin-top:6px">Position enregistrée : ${esc(pr.ville)}${pr.region ? ' · ' + esc(pr.region) : ''}</p>` : ''}
    <div class="ligne" style="margin-top:12px">
      <span class="nom">Moins de 5 km<br><span class="fourchette">max ${fmtPrix(convertir(5))}</span></span>
      <input type="number" id="pDep" min="0" max="${convertir(5)}" step="1" value="${Number(pr.frais_deplacement || 0)}">
    </div>
    <div class="ligne">
      <span class="nom">Moins de 20 km ou même région<br><span class="fourchette">max ${fmtPrix(convertir(10))}</span></span>
      <input type="number" id="pDepRegion" min="0" max="${convertir(10)}" step="1" value="${Number(pr.frais_region || 0)}">
    </div>
    <div class="ligne">
      <span class="nom">Autre région<br><span class="fourchette">max ${fmtPrix(convertir(50))}</span></span>
      <input type="number" id="pDepAutre" min="0" max="${convertir(50)}" step="1" value="${Number(pr.frais_autre_ville || 0)}">
    </div>
    </div>
    <button class="btn" id="btnGo" onclick="enregistrerPrestationsPro()">Enregistrer</button>
    <div class="msg" id="msg"></div>`;
  afficher(html);
  proMajUnivers();
  _prestations.forEach(p => apercuPrix(p.id));
}

// Avertissement en direct : vert, orange ou rouge, et prix par longueur
function apercuPrix(id) {
  const p = _prestations.find(x => x.id === id);
  const zone = $('ap-' + id);
  if (!p || !zone) return;
  const min = convertir(p.prix_min ?? 1);
  const max = convertir(p.prix_max ?? 300);
  const conseil = convertir(p.prix_base);
  const saisi = $('pp-' + id).value.trim();
  const prix = saisi === '' ? conseil : Number(saisi);

  let etatPrix;
  if (prix < min || prix > max) {
    etatPrix = `<span class="rouge">🔴 Hors fourchette (${fmtPrix(min)}–${fmtPrix(max)}) : prix refusé</span>`;
  } else if (prix > conseil * 1.25) {
    etatPrix = `<span class="orange">🟠 Au-dessus du prix conseillé (${fmtPrix(conseil)})</span>`;
  } else if (prix < conseil * 0.75) {
    etatPrix = `<span class="orange">🟠 En dessous du prix conseillé (${fmtPrix(conseil)})</span>`;
  } else {
    etatPrix = `<span class="vert">🟢 Prix dans la moyenne (conseillé ${fmtPrix(conseil)})</span>`;
  }
  if (saisi === '') etatPrix = `Sans prix saisi, le prix conseillé s'applique : ${fmtPrix(conseil)}`;

  let lignes = '';
  if (p.selon_longueur) {
    lignes = '<br>' + COEFS_LONGUEUR.map(([nom, c]) => {
      const v = Math.round(prix * c);
      const vc = Math.round(conseil * c);
      const rouge = v > max;
      return `<span class="${rouge ? 'rouge' : ''}">${nom} ${fmtPrix(v)}${rouge ? ' 🔴' : ''}</span>` +
             ` <span class="fourchette">(conseillé ${fmtPrix(vc)})</span>`;
    }).join('<br>');
    if (COEFS_LONGUEUR.some(([, c]) => Math.round(prix * c) > max)) {
      lignes += `<br><span class="rouge">Les longueurs en rouge dépassent le plafond (${fmtPrix(max)}). C'est accepté, mais vérifie que ton prix reste juste.</span>`;
    }
  }
  zone.innerHTML = etatPrix + lignes;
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

function proMajLieux() {
  const v = (document.querySelector('input[name="lieuxPro"]:checked') || {}).value || 'domicile';
  if ($('zoneSalon')) $('zoneSalon').style.display = v === 'domicile' ? 'none' : '';
  if ($('zoneDomicile')) $('zoneDomicile').style.display = v === 'salon' ? 'none' : '';
}
async function enregistrerPrestationsPro() {
  const moi = etat.profil.id;
  const sel = universCoches();
  if (!sel.length) return message('msg', 'Choisis au moins un univers.');
  const lieux = (document.querySelector('input[name="lieuxPro"]:checked') || {}).value || 'domicile';
  const adrS = lireAdresse('ps');
  if (lieux !== 'domicile' && !(adrS.adresse && adrS.ville)) return message('msg', 'Indique l\'adresse de ton salon (rue et ville).');
  // Salon uniquement : ta position = celle du salon
  const adr = lieux === 'salon' ? adrS : lireAdresse('pd');
  if (!adr.ville) return message('msg', 'Indique au moins ta ville de départ (et de préférence ta rue et ton code postal).');
  const adrDep = texteAdresse(adr, etat.profil.pays);
  const dep = Number($('pDep').value || 0);
  const depRegion = Number($('pDepRegion').value || 0);
  const depAutre = Number($('pDepAutre').value || 0);
  if (dep < 0 || dep > convertir(5)) return message('msg', `Moins de 5 km : maximum ${fmtPrix(convertir(5))}.`);
  if (depRegion < 0 || depRegion > convertir(10)) return message('msg', `Moins de 20 km ou même région : maximum ${fmtPrix(convertir(10))}.`);
  if (depAutre < 0 || depAutre > convertir(50)) return message('msg', `Autre région : maximum ${fmtPrix(convertir(50))}.`);

  const garder = [];
  const retirer = [];
  for (const p of _prestations) {
    const coche = $('pc-' + p.id).checked && sel.includes(p.univers);
    if (coche) {
      const v = $('pp-' + p.id).value.trim();
      const prix = v === '' ? null : Number(v);
      const min = convertir(p.prix_min ?? 1);
      const max = convertir(p.prix_max ?? 300);
      if (prix !== null && (prix < min || prix > max)) {
        return message('msg', `${p.nom} : choisis un prix entre ${fmtPrix(min)} et ${fmtPrix(max)}.`);
      }
      let prixFourniture = null;
      if (p.fourniture && $('pf-' + p.id).checked) {
        prixFourniture = Number($('pfp-' + p.id).value || 0);
        if (prixFourniture < 0 || prixFourniture > convertir(150)) {
          return message('msg', `${p.nom} : supplément maximum ${fmtPrix(convertir(150))}.`);
        }
      }
      let prixLongueurs = null;
      if (p.selon_longueur) {
        prixLongueurs = {};
        for (const k of ['courte', 'longue', 'tres_longue', 'extra_longue']) {
          const c = $(`pl-${p.id}-${k}`);
          const val = c && c.value.trim() !== '' ? Number(c.value) : null;
          if (val !== null) {
            if (!(val >= 1 && val <= max * 2)) return message('msg', `${p.nom} : prix de longueur entre ${fmtPrix(1)} et ${fmtPrix(max * 2)}.`);
            prixLongueurs[k] = val;
          }
        }
        if (!Object.keys(prixLongueurs).length) prixLongueurs = null;
      }
      garder.push({ pro_id: moi, prestation_id: p.id, prix, prix_fourniture: prixFourniture, prix_longueurs: prixLongueurs });
    } else if (_miennes[p.id]) {
      retirer.push(p.id);
    }
  }
  if (!garder.length) return message('msg', 'Coche au moins un modèle dans tes univers.');

  const b = $('btnGo');
  occupe(b, true, 'Recherche de ton adresse…');
  const geo = await geocoderAdresse(adrDep);
  if (!geo) {
    occupe(b, false, 'Enregistrer');
    return message('msg', 'Adresse introuvable : vérifie la rue, le code postal et la ville.');
  }
  let geoS = lieux === 'salon' ? geo : null;
  if (lieux === 'les_deux') {
    geoS = await geocoderAdresse(texteAdresse(adrS, etat.profil.pays));
    if (!geoS) { occupe(b, false, 'Enregistrer'); return message('msg', 'Adresse du salon introuvable : vérifie la rue, le code postal et la ville.'); }
  }
  occupe(b, true, 'Enregistrement…');
  const prof = await db.from('profiles').update({
    univers: sel, adresse: adr.adresse, code_postal: adr.code_postal, ville: adr.ville, region: geo.region, lat: geo.lat, lon: geo.lon,
    frais_deplacement: dep, frais_region: depRegion, frais_autre_ville: depAutre,
    lieux, salon_nom: $('pSalonNom').value.trim() || null,
    salon_adresse: lieux === 'domicile' ? null : adrS.adresse, salon_cp: lieux === 'domicile' ? null : adrS.code_postal,
    salon_ville: lieux === 'domicile' ? null : adrS.ville,
    salon_lat: geoS ? geoS.lat : null, salon_lon: geoS ? geoS.lon : null
  }).eq('id', moi).select().single();
  let err = prof.error;
  if (!err) etat.profil = prof.data;
  if (!err) {
    const r = await db.from('pro_prestations').upsert(garder, { onConflict: 'pro_id,prestation_id' });
    err = r.error;
  }
  // On garde les prestations utilisées dans une formule (même hors de tes univers)
  if (retirer.length) {
    const fi = await db.from('formules').select('formule_items(prestation_id)').eq('pro_id', moi);
    const utilisees = new Set((fi.data || []).flatMap(f => (f.formule_items || []).map(i => i.prestation_id)));
    for (let i = retirer.length - 1; i >= 0; i--) if (utilisees.has(retirer[i])) retirer.splice(i, 1);
  }
  if (!err && retirer.length) {
    const r = await db.from('pro_prestations').delete().eq('pro_id', moi).in('prestation_id', retirer);
    err = r.error;
  }
  occupe(b, false, 'Enregistrer');
  if (err) return message('msg', traduire(err));
  _miennes = {};
  garder.forEach(g => { _miennes[g.prestation_id] = g; });
  message('msg', `Enregistré · ${garder.length} modèle(s) · départ : ${adr.ville}${geo.region ? ' (' + geo.region + ')' : ''}.`, true);
}

// ---------- FORMULES (toute la gamme de tes univers, réduction jusqu'à 50 %, prix libre) ----------
const REMISE_MAX = 50;
let _mesPresta = [];   // ce que le pro propose déjà
let _gamme = [];       // toutes les prestations de ses univers

function prixDeMaPresta(mp) {
  return mp.prix != null ? Number(mp.prix) : convertir(mp.prestation.prix_base);
}
function _offreDe(id) { return _mesPresta.find(x => x.prestation_id === id); }
function _prixGamme(p) {
  const m = _offreDe(p.id);
  if (m) return prixDeMaPresta(m);
  const champ = $('fp-' + p.id);
  const v = champ ? Number(String(champ.value).replace(',', '.')) : NaN;
  return v > 0 ? v : convertir(p.prix_base);
}

async function proFormules(modeleId) {
  chargement();
  const moi = etat.profil.id;
  const univers = etat.profil.univers || [];
  const [mes, formules, modeles, gamme] = await Promise.all([
    db.from('pro_prestations').select('prestation_id, prix, prestation:prestations(id, nom, prix_base, duree_minutes, categorie, actif)').eq('pro_id', moi),
    db.from('formules').select('id, nom, description, remise_pct, actif, formule_items(prestation_id, offerte)').eq('pro_id', moi).order('created_at'),
    db.from('formules').select('id, nom, description, remise_pct, formule_items(prestation_id, offerte)').is('pro_id', null).eq('actif', true),
    // Toute la gamme Afro, White et Mixte (+ ses créations), pour composer librement ses formules
    db.from('prestations').select('id, nom, prix_base, prix_min, prix_max, duree_minutes, categorie, univers, public, actif, ordre').eq('actif', true).or('pro_id.is.null,pro_id.eq.' + moi).order('ordre')
  ]);
  if (mes.error) return erreurEcran(mes.error);
  if (formules.error) return erreurEcran(formules.error);
  if (gamme.error) return erreurEcran(gamme.error);
  _mesPresta = mes.data.filter(m => m.prestation && m.prestation.actif);
  _gamme = gamme.data || [];
  // Les prestations déjà proposées hors de ses univers restent disponibles
  _mesPresta.forEach(m => { if (!_gamme.some(g => g.id === m.prestation_id)) _gamme.push({ ...m.prestation, univers: null }); });
  const nomDe = id => { const g = _gamme.find(x => x.id === id); return g ? g.nom : 'Prestation retirée'; };

  let html = `<h2>Mes formules</h2>
    <p class="doux" style="margin-bottom:14px">Compose tes formules avec toute la gamme Afro, White et Mixte (et tes créations), fixe ton prix (jusqu'à ${REMISE_MAX} % de réduction) et offre des options si tu le souhaites.</p>`;


  for (const f of formules.data) {
    const items = f.formule_items || [];
    const total = items.filter(i => !i.offerte).reduce((s, i) => {
      const m = _offreDe(i.prestation_id);
      return s + (m ? prixDeMaPresta(m) : 0);
    }, 0);
    const final = Math.round(total * (1 - Number(f.remise_pct) / 100));
    html += `
      <div class="carte" style="${f.actif ? '' : 'opacity:.5'}">
        <div style="display:flex;justify-content:space-between;gap:10px">
          <h3>✦ ${esc(f.nom)}</h3><span style="color:var(--or);font-weight:600">${fmtPrix(final)}</span>
        </div>
        ${f.description ? `<p class="doux">${esc(f.description)}</p>` : ''}
        <p class="doux" style="font-size:.85rem">${items.map(i => esc(nomDe(i.prestation_id)) + (i.offerte ? '<span class="offerte">OFFERT</span>' : '')).join(' · ')}</p>
        <p class="fourchette">Réduction ${Number(f.remise_pct)} % · au lieu de ${fmtPrix(total)} (prix mi-longue)${f.actif ? '' : ' · désactivée'}</p>
        <div class="actions">
          <button class="btn contour" onclick="proBasculerFormule(${f.id}, ${!f.actif})">${f.actif ? 'Désactiver' : 'Activer'}</button>
          <button class="btn contour" style="border-color:var(--rouge);color:var(--rouge)" onclick="proSupprimerFormule(${f.id})">Supprimer</button>
        </div>
      </div>`;
  }

  if (modeles.data && modeles.data.length) {
    html += `<div class="sous">Modèles Mouss</div>`;
    for (const m of modeles.data) {
      html += `
        <div class="carte">
          <h3>${esc(m.nom)}</h3>
          ${m.description ? `<p class="doux">${esc(m.description)}</p>` : ''}
          <p class="fourchette">Réduction suggérée ${Number(m.remise_pct)} %</p>
          <button class="lien" onclick="proFormules(${m.id})">Utiliser ce modèle</button>
        </div>`;
    }
  }

  const modele = modeleId && modeles.data ? modeles.data.find(x => x.id === modeleId) : null;
  const preCoche = {};
  if (modele) (modele.formule_items || []).forEach(i => { preCoche[i.prestation_id] = i; });

  // Liste : mes prestations d'abord, puis toute la gamme par univers (Afro, White, Mixte) et catégorie
  const ligneF = p => {
    const m = _offreDe(p.id);
    return `
      <div class="ligne" data-public="${p.public || ''}">
        <input type="checkbox" id="fi-${p.id}" ${preCoche[p.id] ? 'checked' : ''} onchange="proApercuFormule()">
        <span class="nom">${esc(p.nom)}<br><span class="fourchette">${m ? fmtPrix(prixDeMaPresta(m)) + ' · ' : ''}${p.duree_minutes} min${p.public ? ' · ' + ({ femme: 'Femme', homme: 'Homme', enfant: 'Enfant' }[p.public] || '') : ''}</span></span>
        ${m ? '' : `<input type="number" id="fp-${p.id}" min="1" step="1" style="width:84px" placeholder="${convertir(p.prix_base)}" title="Ton prix" oninput="proApercuFormule()">`}
        <label class="petit"><input type="checkbox" id="fo-${p.id}" ${preCoche[p.id] && preCoche[p.id].offerte ? 'checked' : ''} onchange="proApercuFormule()"> Offerte</label>
      </div>`;
  };
  const miennes = _gamme.filter(p => _offreDe(p.id));
  const autres = _gamme.filter(p => !_offreDe(p.id));
  let liste = miennes.length ? `<p class="doux" style="margin:12px 0 6px;font-weight:600">Mes prestations</p>` + miennes.map(ligneF).join('') : '';
  for (const [u, nomU] of [['afro', 'Afro'], ['white', 'White'], ['mixte', 'Mixte']]) {
    const duU = autres.filter(p => p.univers === u);
    if (!duU.length) continue;
    const cats = [...new Set(duU.map(p => p.categorie || 'Autres'))];
    liste += `<details class="bloc" ${duU.some(p => preCoche[p.id]) ? 'open' : ''}><summary>${nomU} · ${duU.length} prestations</summary><div class="contenu">` +
      cats.map(c => `<p class="doux" style="margin:10px 0 4px;font-weight:600">${esc(c)}</p>` + duU.filter(p => (p.categorie || 'Autres') === c).map(ligneF).join('')).join('') +
      `</div></details>`;
  }

  html += `
    <div class="sous">${modele ? 'Nouvelle formule depuis le modèle' : 'Créer une formule'}</div>
    <label>Nom de la formule</label>
    <input id="fNom" placeholder="Ex : Formule mariée" value="${modele ? esc(modele.nom) : ''}">
    <label>Description (optionnel)</label>
    <input id="fDesc" placeholder="Ex : Coiffure, maquillage et ongles" value="${modele && modele.description ? esc(modele.description) : ''}">
    <label>Pour qui ?</label>
    <select id="fPublic" onchange="filtrerPublicFormule(this.value)">
      <option value="">Toutes les prestations</option><option value="femme">Femme (ex : formule mariée)</option><option value="homme">Homme</option><option value="enfant">Enfant</option>
    </select>
    <label>Prestations incluses</label>
    <p class="fourchette" style="margin-bottom:6px">Coche au moins deux prestations. Pour celles que tu ne proposes pas encore, indique ton prix (sinon le prix conseillé s'applique) : elles seront aussi ajoutées à ta fiche.</p>
    ${liste}
    <label>Réduction (0 à ${REMISE_MAX} %)</label>
    <input type="number" id="fRemise" min="0" max="${REMISE_MAX}" step="1" value="${modele ? Math.min(REMISE_MAX, Number(modele.remise_pct)) : 10}" oninput="proApercuFormule()">
    <label>Ou fixe directement le prix de ta formule</label>
    <input type="number" id="fPrix" min="1" step="1" placeholder="Prix final" oninput="proPrixFormule()">
    <div class="detailPrix" id="fApercu"></div>
    <p class="fourchette">La formule est <b>activée dès sa création</b> et visible par les clientes. Tu peux la désactiver à tout moment.</p>
    <button class="btn" id="btnF" onclick="proCreerFormule()">Créer et activer la formule</button>
    <div class="msg" id="msgF"></div>`;
  afficher(html);
  proApercuFormule();
}

function filtrerPublicFormule(pub) {
  document.querySelectorAll('.ligne[data-public]').forEach(l => {
    l.style.display = !pub || !l.dataset.public || l.dataset.public === pub ? '' : 'none';
  });
}

function _totauxFormule() {
  let total = 0, offert = 0, nb = 0, nbPayant = 0;
  for (const p of _gamme) {
    const c = $('fi-' + p.id);
    if (!c || !c.checked) continue;
    nb++;
    const prix = _prixGamme(p);
    if ($('fo-' + p.id).checked) offert += prix;
    else { total += prix; nbPayant++; }
  }
  return { total, offert, nb, nbPayant };
}

// Le pro tape un prix final : on en déduit la réduction (plafonnée à 50 %)
function proPrixFormule() {
  const { total } = _totauxFormule();
  const prix = Number($('fPrix').value || 0);
  if (total > 0 && prix > 0) {
    const r = Math.round((1 - prix / total) * 100);
    $('fRemise').value = Math.min(REMISE_MAX, Math.max(0, r));
  }
  proApercuFormule(true);
}

function proApercuFormule(depuisPrix) {
  const zone = $('fApercu');
  if (!zone) return;
  const remise = Math.min(REMISE_MAX, Math.max(0, Number($('fRemise').value || 0)));
  const { total, offert, nb, nbPayant } = _totauxFormule();
  const final = Math.round(total * (1 - remise / 100));
  if (!depuisPrix && $('fPrix')) $('fPrix').value = nb && total ? final : '';
  const valeur = total + offert;
  const economie = valeur - final;
  const prixTape = Number(($('fPrix') && $('fPrix').value) || 0);
  const tropBas = depuisPrix && total > 0 && prixTape > 0 && prixTape < Math.round(total * (1 - REMISE_MAX / 100));
  zone.innerHTML = nb
    ? `<div><span>Valeur des prestations</span><span>${fmtPrix(valeur)}</span></div>
       ${offert ? `<div><span>Offert</span><span>−${fmtPrix(offert)}</span></div>` : ''}
       <div><span>Réduction ${remise} %</span><span>−${fmtPrix(total - final)}</span></div>
       <div style="color:var(--or);font-weight:600"><span>Prix de la formule</span><span>${fmtPrix(final)}</span></div>
       <div class="${valeur && economie / valeur > 0.5 ? 'orange' : 'fourchette'}"><span>Économie pour la cliente</span><span>${valeur ? Math.round(economie / valeur * 100) : 0} %</span></div>
       ${tropBas ? `<div class="orange"><span>Réduction plafonnée à ${REMISE_MAX} % : prix minimum ${fmtPrix(Math.round(total * (1 - REMISE_MAX / 100)))}</span></div>` : ''}
       ${nb < 2 ? '<div class="fourchette"><span>Coche au moins deux prestations.</span></div>' : ''}
       ${nbPayant ? '' : '<div class="rouge"><span>Il faut au moins une prestation payante</span></div>'}`
    : `<div class="fourchette"><span>Coche au moins deux prestations.</span></div>`;
}

async function proCreerFormule() {
  const nom = $('fNom').value.trim();
  const remise = Math.round(Number($('fRemise').value || 0));
  if (!nom) return message('msgF', 'Donne un nom à ta formule.');
  if (remise < 0 || remise > REMISE_MAX) return message('msgF', `La réduction doit être entre 0 et ${REMISE_MAX} %.`);
  const coches = _gamme.filter(p => $('fi-' + p.id) && $('fi-' + p.id).checked);
  const items = coches.map(p => ({ prestation_id: p.id, offerte: $('fo-' + p.id).checked }));
  if (items.length < 2) return message('msgF', 'Une formule contient au moins deux prestations.');
  if (!items.some(i => !i.offerte)) return message('msgF', 'Il faut au moins une prestation payante.');

  // Prestations pas encore proposées : on vérifie le prix puis on les ajoute à la fiche du pro
  const ajouts = [];
  for (const p of coches) {
    if (_offreDe(p.id)) continue;
    const v = String($('fp-' + p.id).value).trim();
    const prix = v === '' ? null : Number(v.replace(',', '.'));
    const min = convertir(p.prix_min ?? 1), max = convertir(p.prix_max ?? 300);
    if (prix !== null && (prix < min || prix > max)) return message('msgF', `${p.nom} : choisis un prix entre ${fmtPrix(min)} et ${fmtPrix(max)}.`);
    ajouts.push({ pro_id: etat.profil.id, prestation_id: p.id, prix });
  }

  const b = $('btnF');
  occupe(b, true, 'Création…');
  if (ajouts.length) {
    const a = await db.from('pro_prestations').upsert(ajouts, { onConflict: 'pro_id,prestation_id' });
    if (a.error) { occupe(b, false, 'Créer et activer la formule'); return message('msgF', traduire(a.error)); }
  }
  const { data, error } = await db.from('formules').insert({
    pro_id: etat.profil.id, nom, description: $('fDesc').value.trim() || null, remise_pct: remise, actif: true
  }).select().single();
  if (error) { occupe(b, false, 'Créer et activer la formule'); return message('msgF', traduire(error)); }
  const r = await db.from('formule_items').insert(items.map(i => ({ ...i, formule_id: data.id })));
  occupe(b, false, 'Créer et activer la formule');
  if (r.error) return message('msgF', traduire(r.error));
  proFormules();
}

async function proBasculerFormule(id, actif) {
  const { error } = await db.from('formules').update({ actif }).eq('id', id);
  if (error) return alert(traduire(error));
  proFormules();
}

async function proSupprimerFormule(id) {
  if (!confirm('Supprimer cette formule ?')) return;
  const { error } = await db.from('formules').delete().eq('id', id);
  if (error) return alert('Impossible de supprimer (elle a déjà été réservée). Tu peux la désactiver.');
  proFormules();
}

// ---------- HORAIRES ET CONGÉS ----------
const JOURS = [[1, 'Lundi'], [2, 'Mardi'], [3, 'Mercredi'], [4, 'Jeudi'],
               [5, 'Vendredi'], [6, 'Samedi'], [0, 'Dimanche']];

async function enregistrerOrganisation() {
  const pause = Number($('hPause').value), max = $('hMax').value ? Number($('hMax').value) : null;
  const { error } = await db.from('profiles').update({ pause_minutes: pause, max_rdv_jour: max }).eq('id', etat.profil.id);
  if (error) return message('msgOrg', traduire(error));
  etat.profil.pause_minutes = pause; etat.profil.max_rdv_jour = max;
  message('msgOrg', 'Enregistré ✓', true);
}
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
    <h2 style="margin-top:40px">Mon organisation</h2>
    <div class="carte">
      <label>Temps entre deux rendez-vous (trajet, pause)</label>
      <select id="hPause">${[0, 15, 30, 45, 60, 90, 120].map(m => `<option value="${m}" ${Number(etat.profil.pause_minutes ?? 30) === m ? 'selected' : ''}>${m ? (m < 60 ? m + ' min' : (m / 60) + ' h' + (m % 60 ? ' 30' : '')) : 'Aucun'}</option>`).join('')}</select>
      <p class="fourchette">Les clientes ne pourront pas réserver juste après un autre rendez-vous : tu as le temps de te déplacer.</p>
      <label>Nombre maximum de rendez-vous par jour</label>
      <select id="hMax"><option value="">Pas de limite</option>${[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map(n => `<option value="${n}" ${Number(etat.profil.max_rdv_jour) === n ? 'selected' : ''}>${n} par jour</option>`).join('')}</select>
      <p class="fourchette">Une fois ce nombre atteint, la journée s'affiche « complète » pour les clientes.</p>
      <button class="btn" onclick="enregistrerOrganisation()">Enregistrer</button>
      <div class="msg" id="msgOrg"></div>
      <p class="doux" style="font-size:.85rem;margin-top:10px">Pour un rendez-vous perso ou une pause déjeuner : <b>Planning → 🔒 Bloquer un créneau</b>.</p>
    </div>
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


// ---------- Calendrier du mois : du 1er au dernier jour, mois par mois ----------
document.head.insertAdjacentHTML('beforeend', `<style>
.calMois{border:1px solid #2a2418;background:var(--noir2);padding:10px;margin:6px 0 12px}
.calTete{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}
.calTete b{color:var(--or);text-transform:capitalize;font-family:'Playfair Display',Georgia,serif;font-size:1.05rem}
.calTete button{background:none;border:1px solid #444;color:var(--or);width:36px;height:32px;font-size:1.1rem;cursor:pointer}
.calGrille{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}
.calGrille .js{font-size:.65rem;color:var(--gris);text-align:center;letter-spacing:.08em;padding-bottom:2px}
.calJ{position:relative;aspect-ratio:1/1;min-height:38px;border:1px solid #2c2c2c;background:var(--noir);color:var(--blanc,#eee);font-size:.9rem;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0;font-family:inherit}
.calJ.passe{opacity:.45}
.calJ.auj{border-color:var(--or)}
.calJ.sel{background:var(--or);color:#111;border-color:var(--or)}
.calJ .pts{display:flex;gap:2px;margin-top:2px;min-height:6px}
.calJ .pts i{width:5px;height:5px;border-radius:50%;background:var(--or);display:block}
.calJ.sel .pts i{background:#111}
.calJ .pts i.att{background:var(--orange)}
.calJ .pts i.bl{background:#888}
.calLeg{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px;font-size:.7rem;color:var(--gris)}
.calLeg i{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:4px;vertical-align:middle}
</style>`);
function basculerMois() {
  _moisOuvert = !_moisOuvert;
  try { localStorage.setItem('mouss-calendrier', _moisOuvert ? 'ouvert' : 'ferme'); } catch (e) {}
  if (_moisOuvert) _moisAffiche = (_jourPlanning || aujourdhui()).slice(0, 7);
  const b = $('btnMois'); if (b) b.textContent = _moisOuvert ? '✕ Fermer le calendrier' : '📆 Calendrier du mois';
  rendreMois();
}
function moisSuivant(delta) {
  const [a, m] = _moisAffiche.split('-').map(Number);
  const d = new Date(a, m - 1 + delta, 15);
  _moisAffiche = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  rendreMois();
}
function rendreMois() {
  const z = $('calMois'); if (!z) return;
  if (!_moisOuvert) { z.innerHTML = ''; return; }
  const [a, m] = _moisAffiche.split('-').map(Number);
  const auj = aujourdhui();
  const nbJours = new Date(a, m, 0).getDate();
  const decal = (new Date(a, m - 1, 1).getDay() + 6) % 7; // lundi en premier
  const pourCoif = x => !_filtreCoif || x.coiffeuse_id == null || x.coiffeuse_id === _filtreCoif;
  const compte = {};
  (_planning.rdv || []).filter(pourCoif).forEach(r => { const k = cleJour(r.debut); compte[k] = compte[k] || { c: 0, a: 0, b: 0 }; compte[k][r.statut === 'confirmee' ? 'c' : 'a']++; });
  (_planning.bloques || []).filter(pourCoif).forEach(b => { const k = cleJour(b.debut); compte[k] = compte[k] || { c: 0, a: 0, b: 0 }; compte[k].b++; });
  let cases = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<span class="js">${x}</span>`).join('') + '<span></span>'.repeat(decal);
  let total = 0;
  for (let j = 1; j <= nbJours; j++) {
    const k = `${a}-${String(m).padStart(2, '0')}-${String(j).padStart(2, '0')}`;
    const c = compte[k] || { c: 0, a: 0, b: 0 };
    total += c.c;
    const pts = '<i></i>'.repeat(Math.min(c.c, 3)) + (c.a ? '<i class="att"></i>' : '') + (c.b ? '<i class="bl"></i>' : '');
    cases += `<button class="calJ${k < auj ? ' passe' : ''}${k === auj ? ' auj' : ''}${k === _jourPlanning ? ' sel' : ''}" onclick="afficherJourPlanning('${k}')"
      title="${c.c} rendez-vous">${j}<span class="pts">${pts}</span></button>`;
  }
  const nomMois = new Date(a, m - 1, 15).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  z.innerHTML = `<div class="calMois">
    <div class="calTete"><button onclick="moisSuivant(-1)" aria-label="Mois précédent">‹</button><b>${esc(nomMois)}</b><button onclick="moisSuivant(1)" aria-label="Mois suivant">›</button></div>
    <div class="calGrille">${cases}</div>
    <div class="calLeg"><span><i style="background:var(--or)"></i>rendez-vous confirmé</span><span><i style="background:var(--orange)"></i>à confirmer</span><span><i style="background:#888"></i>créneau bloqué</span><span>· ${total} RDV ce mois</span></div>
  </div>`;
}


// ---------- Infos de la réservation pour le pro : date en toutes lettres, durée, sérieux de la cliente ----------
function dateLongue(iso) {
  const t = new Date(iso).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' });
  return t.charAt(0).toUpperCase() + t.slice(1);
}
function dureeTexte(debut, fin) {
  const m = Math.round((new Date(fin) - new Date(debut)) / 60000);
  if (!(m > 0)) return '';
  return m >= 60 ? Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + String(m % 60).padStart(2, '0') : '') : m + ' min';
}
// La fiche « confiance » de la cliente (cliente depuis, rendez-vous honorés, absences), chargée à l'affichage
const _infosCliente = {};
async function remplirInfosClientes() {
  const zones = [...document.querySelectorAll('[id^="ic-"][data-client]')].filter(z => !z.dataset.ok);
  for (const z of zones) {
    z.dataset.ok = '1';
    const id = z.dataset.client;
    if (!_infosCliente[id]) _infosCliente[id] = db.rpc('infos_cliente', { p_client: id }).then(x => x.data, () => null);
    const d = await _infosCliente[id];
    if (!d || !z.isConnected) continue;
    const depuis = d.inscrite_le ? new Date(d.inscrite_le).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }) : '';
    const bouts = [
      depuis ? `Cliente Mouss depuis ${depuis}` : '',
      `${Number(d.honores)} rendez-vous honoré${Number(d.honores) > 1 ? 's' : ''}` + (Number(d.chez_moi) ? ` (dont ${Number(d.chez_moi)} chez toi)` : ''),
      Number(d.absences) ? `<b style="color:var(--rouge)">⚠ ${Number(d.absences)} absence${Number(d.absences) > 1 ? 's' : ''}</b>` : '✓ aucune absence',
      Number(d.annules) ? `${Number(d.annules)} annulation${Number(d.annules) > 1 ? 's' : ''}` : ''
    ].filter(Boolean);
    z.innerHTML = '⭐ ' + bouts.join(' · ');
    if (!Number(d.honores) && !Number(d.absences)) z.innerHTML += ' · <span style="color:var(--or)">Nouvelle cliente</span>';
  }
}
new MutationObserver(() => { if (document.querySelector('[id^="ic-"][data-client]:not([data-ok])')) remplirInfosClientes(); })
  .observe(document.getElementById('vue') || document.body, { childList: true, subtree: true });

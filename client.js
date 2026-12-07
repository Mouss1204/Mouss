// ===== MOUSS — Beauté du Monde : ESPACE CLIENT =====

document.head.insertAdjacentHTML('beforeend', `<style>
.creneaux{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.creneau{padding:11px 0;text-align:center;background:var(--noir2);border:1px solid #333;cursor:pointer;font-size:.9rem;color:var(--creme);font-family:inherit}
.creneau.sel{background:var(--or);color:var(--noir);border-color:var(--or);font-weight:600}
.choix{cursor:pointer}
.prix{color:var(--or);font-weight:600;white-space:nowrap}
</style>`);

const resa = { prestation: null, pro: null, date: null, debut: null };
let _presta = {};
let _prosListe = {};

// Heure de Paris -> date ISO universelle
function parisISO(jour, hm) {
  const utc = new Date(`${jour}T${hm}:00Z`);
  const enParis = new Date(utc.toLocaleString('en-US', { timeZone: CONFIG.fuseau }));
  const enUTC = new Date(utc.toLocaleString('en-US', { timeZone: 'UTC' }));
  return new Date(utc.getTime() - (enParis - enUTC)).toISOString();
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

// ---------- 1. CHOIX DE LA PRESTATION ----------
async function cliReserver() {
  chargement();
  const { data, error } = await db.from('prestations').select('*').eq('actif', true).order('ordre');
  if (error) return erreurEcran(error);
  _presta = {};
  data.forEach(p => { _presta[p.id] = p; });

  afficher(`
    <h2>Bonjour ${esc(prenom())}</h2>
    <p class="doux" style="margin-bottom:18px">Quelle prestation souhaites-tu ?</p>
    ${data.map(p => `
      <div class="carte choix" onclick="cliChoisirPro(${p.id})">
        <div style="display:flex;justify-content:space-between;gap:10px">
          <h3>${esc(p.nom)}</h3>
          <span class="prix">${p.prix_base} ${CONFIG.devise}</span>
        </div>
        <p class="doux">${esc(p.description)} · ${p.duree_minutes} min</p>
      </div>`).join('')}`);
}

// ---------- 2. CHOIX DU COIFFEUR ----------
async function cliChoisirPro(pid) {
  resa.prestation = _presta[pid];
  chargement('Recherche des coiffeurs…');

  const pp = await db.from('pro_prestations').select('pro_id, prix').eq('prestation_id', pid);
  if (pp.error) return erreurEcran(pp.error);

  const prixDe = {};
  pp.data.forEach(x => { prixDe[x.pro_id] = x.prix ?? resa.prestation.prix_base; });
  const ids = pp.data.map(x => x.pro_id).filter(id => id !== etat.profil.id);

  let pros = [];
  if (ids.length) {
    const r = await db.from('pros_publics').select('*').in('id', ids);
    if (r.error) return erreurEcran(r.error);
    pros = r.data;
  }
  _prosListe = {};
  pros.forEach(p => { _prosListe[p.id] = { ...p, prix: prixDe[p.id] }; });

  afficher(`
    <button class="lien" style="margin:0 0 12px" onclick="cliReserver()">← Prestations</button>
    <h2>${esc(resa.prestation.nom)}</h2>
    ${pros.length
      ? `<p class="doux" style="margin-bottom:18px">Choisis ton coiffeur :</p>` + pros.map(p => `
        <div class="carte choix" onclick="cliCreneaux('${p.id}')">
          <div style="display:flex;justify-content:space-between;gap:10px">
            <h3>${esc(p.nom || 'Coiffeur Mouss')}</h3>
            <span class="prix">${prixDe[p.id]} ${CONFIG.devise}</span>
          </div>
          ${p.bio ? `<p class="doux">${esc(p.bio)}</p>` : ''}
        </div>`).join('')
      : `<div class="carte"><p class="doux">Aucun coiffeur ne propose encore cette prestation. Reviens bientôt !</p></div>`}`);
}

// ---------- 3. DATE, HEURE ET ADRESSE ----------
function cliCreneaux(proId) {
  resa.pro = _prosListe[proId];
  resa.debut = null;
  const auj = aujourdhui();
  const max = new Date(Date.now() + 60 * 864e5).toLocaleDateString('en-CA', { timeZone: CONFIG.fuseau });

  afficher(`
    <button class="lien" style="margin:0 0 12px" onclick="cliChoisirPro(${resa.prestation.id})">← Coiffeurs</button>
    <h2>${esc(resa.prestation.nom)}</h2>
    <p class="doux">avec <b>${esc(resa.pro.nom || 'Coiffeur Mouss')}</b> · ${resa.prestation.duree_minutes} min ·
      <span class="prix">${resa.pro.prix} ${CONFIG.devise}</span></p>
    <label>Date</label>
    <input type="date" id="cDate" min="${auj}" max="${max}"
           value="${resa.date && resa.date >= auj ? resa.date : auj}" onchange="cliChargerCreneaux()">
    <label>Heure</label>
    <div id="cCreneaux"></div>
    <label>Adresse du rendez-vous</label>
    <textarea id="cAdr" rows="2" placeholder="Rue, code postal, ville">${esc(etat.profil.adresse)}</textarea>
    <label>Remarque (optionnel)</label>
    <textarea id="cNote" rows="2" placeholder="Longueur, type de cheveux, envies…"></textarea>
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
  if (abs.data.length) {
    zone.innerHTML = '<p class="doux">Le coiffeur est absent ce jour-là. Choisis une autre date.</p>';
    return;
  }

  const dureeMin = resa.prestation.duree_minutes;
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

  if (!liste.length) {
    zone.innerHTML = '<p class="doux">Aucun créneau libre ce jour-là. Essaie une autre date.</p>';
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

// ---------- 4. CONFIRMATION ----------
async function cliConfirmer() {
  const adresse = $('cAdr').value.trim();
  const note = $('cNote').value.trim();
  if (!resa.debut) return message('msg', 'Choisis une heure.');
  if (!adresse) return message('msg', "Indique l'adresse du rendez-vous.");

  const b = $('btnGo');
  occupe(b, true, 'Réservation…');
  const debut = resa.debut;
  const fin = new Date(new Date(debut).getTime() + resa.prestation.duree_minutes * 60000).toISOString();

  const { error } = await db.from('reservations').insert({
    client_id: etat.profil.id,
    pro_id: resa.pro.id,
    prestation_id: resa.prestation.id,
    debut, fin, adresse,
    note: note || null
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

// ---------- MES RENDEZ-VOUS ----------
async function cliMesRdv() {
  chargement();
  const { data, error } = await db.from('reservations')
    .select('id, debut, fin, prix, adresse, statut, prestation:prestations(nom), pro:profiles!reservations_pro_id_fkey(nom, telephone)')
    .eq('client_id', etat.profil.id)
    .order('debut', { ascending: false })
    .limit(50);
  if (error) return erreurEcran(error);

  const maintenant = Date.now();
  const actif = r => ['en_attente', 'confirmee'].includes(r.statut) && new Date(r.fin).getTime() >= maintenant;
  const avenir = data.filter(actif).reverse();
  const passes = data.filter(r => !actif(r));
  const libelle = {
    en_attente: 'En attente de confirmation',
    confirmee: 'Confirmé',
    annulee: 'Annulé',
    terminee: 'Terminé'
  };

  const carte = r => `
    <div class="carte">
      <div style="display:flex;justify-content:space-between;gap:10px">
        <h3>${esc(r.prestation && r.prestation.nom)}</h3>
        <span class="prix">${r.prix} ${CONFIG.devise}</span>
      </div>
      <p class="doux" style="text-transform:capitalize">${fmtJour(r.debut)} à ${fmtHeure(r.debut)}</p>
      <p class="doux">avec ${esc(r.pro && r.pro.nom)}${r.statut === 'confirmee' && r.pro && r.pro.telephone
        ? ` · <a href="tel:${esc(r.pro.telephone)}" style="color:var(--or)">${esc(r.pro.telephone)}</a>` : ''}</p>
      <p class="statut-${r.statut}" style="font-size:.85rem;margin-top:4px">${libelle[r.statut]}</p>
      ${actif(r) ? `
        ${typeof ouvrirConversation === 'function'
          ? `<button class="lien" onclick="ouvrirConversation('${r.id}')">💬 Messages et changement d'horaire</button><br>` : ''}
        <button class="lien" style="color:var(--rouge)" onclick="cliAnnuler('${r.id}')">Annuler ce rendez-vous</button>` : ''}
      <div class="msg" id="m-${r.id}"></div>
    </div>`;

  afficher(`
    <h2>Mes rendez-vous</h2>
    ${avenir.length ? avenir.map(carte).join('') : `
      <div class="carte">
        <p class="doux">Aucun rendez-vous à venir.</p>
        <button class="btn contour" onclick="activerMenu('reserver'); cliReserver()">Réserver</button>
      </div>`}
    ${passes.length ? `<div class="jour">Historique</div>` + passes.map(carte).join('') : ''}`);
}

async function cliAnnuler(id) {
  if (!confirm('Annuler ce rendez-vous ?')) return;
  const { error } = await db.rpc('changer_statut', { p_reservation: id, p_statut: 'annulee' });
  if (error) return message('m-' + id, traduire(error));
  cliMesRdv();
          }

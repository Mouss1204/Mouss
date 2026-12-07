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
           value="${resa.date && resa.date >= auj ? resa.date : auj}" onchange="cliChargerCre

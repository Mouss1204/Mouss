// ===== MOUSS : page d'accueil, installation, fiche publique, parrainage, favoris, filtres, absences, statistiques =====

(function () {
  const css = `
.vitrine h1{font-size:2.6rem;letter-spacing:.3em}
.vitrine .accroche{font-size:1.05rem;margin:10px 0 22px}
.vitrine .cta{display:grid;gap:10px;margin:18px 0}
.vitrine .etapes{display:grid;gap:10px;margin:10px 0 18px}
.vitrine .etape{display:flex;gap:12px;align-items:flex-start}
.vitrine .etape b{color:var(--or);font-size:1.4rem;line-height:1;min-width:26px}
.installer{border-left-color:var(--vert)!important}
.miniGal{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:10px 0 18px}
.miniGal img{width:100%;aspect-ratio:1;object-fit:cover;cursor:pointer}
.filtres{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 14px}
.filtres select{width:auto;padding:8px;margin:0}
.puce{background:none;border:1px solid #444;color:var(--gris);padding:7px 12px;font-size:.8rem;cursor:pointer;font-family:inherit}
.puce.on{border-color:var(--or);color:var(--or)}
.coeur{background:none;border:none;font-size:1.35rem;cursor:pointer;line-height:1;padding:0 2px;color:var(--or)}
.lienBox{display:flex;gap:8px;align-items:center;margin-top:8px}
.lienBox input{margin:0;font-size:.8rem}
.lienBox .btn{width:auto;margin:0;padding:10px 12px;white-space:nowrap}
`;
  const s = document.createElement('style');
  s.textContent = css;
  document.head.appendChild(s);
})();

// ---------- Paramètres du lien (?pro=… et ?parrain=…), lus avant que l'adresse soit nettoyée ----------
const _params = new URLSearchParams(location.search);
let _ficheLien = _params.get('pro') || null;
try {
  if (_ficheLien) localStorage.setItem('mouss-fiche', _ficheLien);
  else _ficheLien = localStorage.getItem('mouss-fiche');
  if (_params.get('parrain')) localStorage.setItem('mouss-parrain', _params.get('parrain').toUpperCase());
} catch (e) {}
let _roleVoulu = null;

function lienSite() { return location.origin + location.pathname.replace(/index\.html$/, ''); }
function oublierFiche() { _ficheLien = null; try { localStorage.removeItem('mouss-fiche'); } catch (e) {} }

async function partager(titre, texte, url) {
  if (navigator.share) {
    try { await navigator.share({ title: titre, text: texte, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(url); alert('Lien copié ! Colle-le dans ton message, ta story ou ta bio.'); }
  catch (e) { prompt('Copie ce lien :', url); }
}

// ---------- Installation sur le téléphone ----------
function estInstallee() {
  return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
}
function carteInstaller() {
  if (estInstallee()) return '';
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  return `
    <div class="carte installer" id="carteInstall">
      <h3>📲 Installe l'appli Mouss</h3>
      ${ios
        ? `<p class="doux">Sur iPhone : touche <b>Partager</b> (le carré avec la flèche ↑), puis <b>« Sur l'écran d'accueil »</b>.</p>`
        : `<p class="doux">Une icône sur ton écran d'accueil, en plein écran, sans passer par un store.</p>
           <button class="btn" onclick="installerAppli()">Installer maintenant</button>
           <p class="fourchette" id="aideInstall" style="margin-top:6px"></p>`}
    </div>`;
}
function installerAppli() {
  const b = $('btnInstaller');
  if (typeof _invite !== 'undefined' && _invite && b) return b.click();
  const aide = $('aideInstall');
  if (aide) aide.textContent = "Ouvre le menu ⋮ de ton navigateur, puis « Installer l'application » ou « Ajouter à l'écran d'accueil ».";
}
addEventListener('appinstalled', () => { const c = $('carteInstall'); if (c) c.remove(); });

// ---------- Page d'accueil (visiteurs non connectés) ----------
const _ecranConnexionBase = ecranConnexion;
ecranConnexion = function (onglet) {
  if (!onglet && _ficheLien) return ficheProPublique(_ficheLien);
  if (!onglet) return vitrine();
  _ecranConnexionBase(onglet);
  if (onglet === 'inscription') completerInscription();
};

function vitrine() {
  menu(null);
  $('btnSortie').style.display = 'none';
  const univ = typeof UNIVERS !== 'undefined' ? UNIVERS : {};
  afficher(`
    <div class="vitrine">
      <div class="centre" style="padding-top:18px">
        <h1>MOUSS</h1>
        <p class="doux accroche">Le luxe d'un salon privé, chez vous.<br>Coiffure, ongles, cils, maquillage : toutes les textures, partout dans le monde.</p>
      </div>
      ${carteInstaller()}
      <div class="cta">
        <button class="btn" onclick="vitrineInscription('client')">Je suis cliente · Réserver</button>
        <button class="btn contour" onclick="vitrineInscription('pro')">Je suis pro · Proposer mes prestations</button>
        <button class="lien" onclick="ecranConnexion('connexion')">J'ai déjà un compte · Se connecter</button>
      </div>
      <div class="sous">Nos univers</div>
      ${Object.values(univ).map(u => `<div class="carte univers"><h3>${esc(u.nom)}</h3><p class="doux">${esc(u.texte)}</p></div>`).join('')}
      <div class="sous">Comment ça marche</div>
      <div class="etapes">
        <div class="etape"><b>1</b><p class="doux">Choisis ta prestation et ton pro près de chez toi : photos, avis et prix affichés.</p></div>
        <div class="etape"><b>2</b><p class="doux">Réserve un créneau en quelques secondes. Le pro vient chez toi.</p></div>
        <div class="etape"><b>3</b><p class="doux">Tu paies sur place, puis tu laisses ton avis.</p></div>
      </div>
      <div id="vitrinePhotos"></div>
      <div class="centre" style="margin-top:24px"><a href="conditions.html" target="_blank" style="color:var(--gris);font-size:.8rem">Conditions générales</a></div>
    </div>`);
  db.rpc('vitrine_photos').then(({ data }) => {
    const z = $('vitrinePhotos');
    if (!z || !data || !data.length) return;
    z.innerHTML = `<div class="sous">Dernières réalisations</div><div class="miniGal">${data.map(p =>
      `<img src="${esc(p.url_mini || p.url)}" alt="" loading="lazy" onclick="${p.lien ? `ficheProPublique('${esc(p.lien)}')` : `voirPhoto('${esc(p.url)}')`}">`).join('')}</div>`;
  });
}

function vitrineInscription(role) {
  _roleVoulu = role;
  ecranConnexion('inscription');
}

// Ajoute le code de parrainage au formulaire et coche le bon rôle
function completerInscription() {
  if (_roleVoulu) {
    const r = document.querySelector(`input[name="roleInscr"][value="${_roleVoulu}"]`);
    if (r) r.checked = true;
  }
  const cgu = $('cgu');
  if (!cgu || $('codeParrain')) return;
  let code = '';
  try { code = localStorage.getItem('mouss-parrain') || ''; } catch (e) {}
  const bloc = document.createElement('div');
  bloc.innerHTML = `<label>Code de parrainage (optionnel)</label>
    <input type="text" id="codeParrain" maxlength="12" autocomplete="off" style="text-transform:uppercase" value="${esc(code)}" placeholder="Ex : 6D08A9">`;
  cgu.closest('label').before(bloc);
}

// ---------- Fiche publique d'un pro (?pro=…) ----------
async function ficheProPublique(lien, connecte) {
  if (!connecte) { menu(null); $('btnSortie').style.display = 'none'; }
  chargement();
  const { data: f, error } = await db.rpc('fiche_pro', { p_lien: lien });
  if (connecte) oublierFiche();
  if (error || !f) {
    oublierFiche();
    if (connecte) return afficher(`<div class="carte"><h3>Fiche introuvable</h3><p class="doux">Ce pro n'est plus disponible.</p></div>`);
    return vitrine();
  }
  const dv = f.devise || 'EUR';
  const prixDe = p => p.prix != null ? Number(p.prix) : convertir(p.prix_base, dv);
  const client = connecte && etat.profil && etat.profil.role === 'client';
  const url = lienSite() + '?pro=' + encodeURIComponent(f.lien || f.id);
  let cat = '';
  const prestas = (f.prestations || []).map(p => {
    const titre = p.categorie !== cat ? `<div class="jour">${esc(p.categorie || '')}</div>` : '';
    cat = p.categorie;
    return titre + `
      <div class="carte ${client ? 'choix' : ''}" ${client ? `onclick="cliReserverChez('${f.id}', ${p.id})"` : ''}>
        <div style="display:flex;justify-content:space-between;gap:10px">
          <h3>${esc(p.nom)}</h3><span class="prix">${p.prix != null ? '' : 'dès '}${fmtPrix(prixDe(p), dv)}</span>
        </div>
        <p class="doux" style="font-size:.85rem">${p.duree} min${client ? ' · touche pour réserver' : ''}</p>
      </div>`;
  }).join('');
  afficher(`
    ${connecte ? retour('Accueil', "oublierFiche(); activerMenu('reserver'); cliReserver()") : `<button class="lien" style="margin:0 0 12px" onclick="oublierFiche(); vitrine()">← Découvrir Mouss</button>`}
    <div style="display:flex;gap:16px;align-items:center;margin-bottom:6px">
      ${typeof avatarHtml === 'function' ? avatarHtml(f.photo_url, f.nom, true) : ''}
      <div><h2 style="margin:0">${esc(f.nom || 'Pro Mouss')}</h2>
        ${f.ville ? `<p class="doux" style="font-size:.85rem">📍 ${esc(f.ville)}</p>` : ''}
        ${f.premium ? '<span class="badge">✦ Premium · mis en avant</span> ' : ''}${f.verifie ? '<span class="badge" style="border-color:var(--vert);color:var(--vert)">✓ Identité vérifiée</span>' : ''}
      </div>
    </div>
    ${client && typeof coeurFavori === 'function' ? `<p>${coeurFavori(f.id, true)}</p>` : ''}
    ${f.nb_avis ? `<p><span class="etoiles">${etoiles(f.note)}</span> <span class="doux">${String(f.note).replace('.', ',')} · ${f.nb_avis} avis</span></p>` : '<p class="doux" style="font-size:.85rem">Nouveau sur Mouss</p>'}
    ${f.bio ? `<p class="doux">${esc(f.bio)}</p>` : ''}
    ${connecte ? '' : `
      <button class="btn" onclick="vitrineInscription('client')">Réserver avec ${esc((f.nom || '').split(' ')[0] || 'ce pro')}</button>
      <button class="lien" onclick="ecranConnexion('connexion')">J'ai déjà un compte · Se connecter</button>
      ${carteInstaller()}`}
    ${(f.photos || []).length && typeof galerieHtml === 'function' ? `<div class="jour">Réalisations</div>${galerieHtml(f.photos)}` : ''}
    <div class="sous">Prestations</div>
    ${prestas || '<p class="doux">Aucune prestation pour le moment.</p>'}
    ${(f.avis || []).length ? `<div class="jour">Avis</div>` + f.avis.map(a => `
      <div class="avisCarte"><span class="etoiles">${etoiles(a.note)}</span>
        <span class="doux" style="font-size:.75rem"> · ${new Date(a.created_at).toLocaleDateString('fr-FR')}</span>
        ${a.commentaire ? `<p style="margin-top:4px">${esc(a.commentaire)}</p>` : ''}</div>`).join('') : ''}
    <button class="btn contour" style="margin-top:16px" onclick="partager(window._partage.titre, window._partage.texte, window._partage.url)">Partager cette fiche</button>`);
  window._partage = { titre: (f.nom || 'Mouss') + ' sur Mouss', texte: 'Réserve avec ' + (f.nom || 'ce pro') + ' sur Mouss', url };
}

if (typeof espacePro === 'function') {
  const _espaceProBase = espacePro;
  espacePro = function () { oublierFiche(); _espaceProBase(); };
}

// Réserver directement chez un pro (fiche, favoris, « Reprendre rendez-vous »)
async function cliReserverChez(proId, prestationId) {
  if (!_catalogue.length) {
    chargement();
    const { data, error } = await db.from('prestations').select('*').eq('actif', true).order('ordre');
    if (error) return erreurEcran(error);
    _catalogue = data; _catalogueLe = Date.now();
  }
  const p = _catalogue.find(x => x.id === prestationId);
  if (!p) return alert("Cette prestation n'est plus proposée.");
  oublierFiche();
  activerMenu('reserver');
  resa.univers = p.univers;
  resa.public = p.public;
  resa.proCible = proId;
  cliChoisirPrestation(prestationId);
}

// ---------- Favoris ----------
let _favoris = null;
async function chargerFavoris() {
  if (_favoris) return _favoris;
  const { data } = await db.from('favoris').select('pro_id').eq('client_id', etat.profil.id);
  _favoris = new Set((data || []).map(x => x.pro_id));
  return _favoris;
}
function coeurFavori(proId, avecTexte) {
  const on = _favoris && _favoris.has(proId);
  return `<button class="coeur" title="Favori" onclick="event.stopPropagation(); basculerFavori('${proId}', this, ${!!avecTexte})">${on ? '♥' : '♡'}${avecTexte ? `<span style="font-size:.85rem;margin-left:6px">${on ? 'Dans mes favoris' : 'Ajouter à mes favoris'}</span>` : ''}</button>`;
}
async function basculerFavori(proId, bouton, avecTexte) {
  await chargerFavoris();
  const on = _favoris.has(proId);
  const { error } = on
    ? await db.from('favoris').delete().eq('client_id', etat.profil.id).eq('pro_id', proId)
    : await db.from('favoris').insert({ client_id: etat.profil.id, pro_id: proId });
  if (error) return alert(traduire(error));
  on ? _favoris.delete(proId) : _favoris.add(proId);
  if (bouton) bouton.outerHTML = coeurFavori(proId, avecTexte);
}
async function afficherFavoris() {
  const z = $('mesFavoris');
  if (!z) return;
  await chargerFavoris();
  if (!_favoris.size) return;
  const { data } = await db.from('pros_publics').select('*').in('id', [..._favoris]);
  if (!data || !data.length || !$('mesFavoris')) return;
  $('mesFavoris').innerHTML = `<div class="sous">♥ Mes pros favoris</div>` + data.map(p => `
    <div class="carte choix" onclick="ficheProPublique('${p.id}', true)">
      <div style="display:flex;gap:12px;align-items:center">
        ${typeof avatarHtml === 'function' ? avatarHtml(p.photo_url, p.nom) : ''}
        <div style="flex:1"><h3>${esc(p.nom || 'Pro Mouss')}</h3>${p.ville ? `<p class="doux" style="font-size:.85rem">${esc(p.ville)}</p>` : ''}</div>
        <span class="prix" style="font-size:.85rem">Réserver ›</span>
      </div>
    </div>`).join('');
}

// ---------- Filtres de recherche des pros ----------
const _filtres = { tri: 'reco', auj: false, note4: false, fav: false };
function barreFiltres() {
  const puce = (k, t) => `<button class="puce ${_filtres[k] ? 'on' : ''}" onclick="_filtres.${k} = !_filtres.${k}; cliChoisirPro()">${t}</button>`;
  return `
    <div class="filtres">
      <select onchange="_filtres.tri = this.value; cliChoisirPro()">
        ${[['reco', 'Recommandés'], ['proche', 'Plus proches'], ['prix', 'Prix croissant'], ['note', 'Mieux notés']]
          .map(([v, t]) => `<option value="${v}" ${_filtres.tri === v ? 'selected' : ''}>${t}</option>`).join('')}
      </select>
      ${puce('auj', "Dispo aujourd'hui")}
      ${puce('note4', '4★ et +')}
      ${puce('fav', '♥ Favoris')}
    </div>
    ${resa.proCible ? `<p class="doux" style="font-size:.85rem;margin:-6px 0 12px">Réservation avec le pro choisi · <button class="lien" style="margin:0" onclick="resa.proCible = null; cliChoisirPro()">voir tous les pros</button></p>` : ''}`;
}
async function filtrerPros(pros) {
  await chargerFavoris();
  if (resa.proCible) return pros.filter(p => p.id === resa.proCible);
  const f = id => _prosListe[id] || {};
  if (_filtres.fav) pros = pros.filter(p => _favoris.has(p.id));
  if (_filtres.note4) pros = pros.filter(p => Number((f(p.id).notes || {}).note_moyenne || 0) >= 4);
  if (_filtres.auj && pros.length) {
    const { data } = await db.from('disponibilites').select('pro_id').eq('jour_semaine', new Date().getDay()).in('pro_id', pros.map(p => p.id));
    const ok = new Set((data || []).map(x => x.pro_id));
    pros = pros.filter(p => ok.has(p.id));
  }
  const total = id => f(id).prix + (f(id).depEstime || 0);
  if (_filtres.tri === 'proche') pros.sort((a, b) => (f(a.id).distance ?? 1e9) - (f(b.id).distance ?? 1e9));
  if (_filtres.tri === 'prix') pros.sort((a, b) => total(a.id) - total(b.id));
  if (_filtres.tri === 'note') pros.sort((a, b) => Number((f(b.id).notes || {}).note_moyenne || 0) - Number((f(a.id).notes || {}).note_moyenne || 0));
  return pros;
}

// ---------- Cliente absente (côté pro) ----------
async function proAbsence(id) {
  if (!confirm("Signaler que la cliente n'est pas venue ?\n\nLe rendez-vous sera annulé et ta commission te sera rendue. Après 3 absences, la cliente ne peut plus réserver pendant 30 jours.")) return;
  const { error } = await db.rpc('signaler_absence', { p_reservation: id });
  if (error) return message('m-' + id, traduire(error));
  if (typeof proPlanning === 'function') proPlanning();
}

// ---------- Mon lien public (pro) et parrainage (tous) ----------
let _mesCodes = null;
async function mesCodes() {
  if (_mesCodes) return _mesCodes;
  const { data } = await db.rpc('mes_codes');
  _mesCodes = data || {};
  return _mesCodes;
}
function blocLienPublic() {
  setTimeout(async () => {
    const z = $('lienPublic');
    if (!z) return;
    const c = await mesCodes();
    if (!c.lien) { z.remove(); return; }
    const url = lienSite() + '?pro=' + encodeURIComponent(c.lien);
    z.innerHTML = `
      <h3>🔗 Mon lien Mouss</h3>
      <p class="doux" style="font-size:.85rem">Mets-le dans ta bio Instagram, TikTok ou WhatsApp : tes clientes voient tes photos, tes avis et réservent directement.</p>
      <div class="lienBox"><input readonly value="${esc(url)}" onclick="this.select()">
        <button class="btn" onclick="partager('Réserve avec moi sur Mouss', 'Mes prestations beauté à domicile', '${url}')">Partager</button></div>`;
  }, 0);
  return `<div class="carte" id="lienPublic"><p class="doux">Chargement de ton lien…</p></div>`;
}
function blocParrainage(p) {
  setTimeout(async () => {
    const z = $('blocParrain');
    if (!z) return;
    const c = await mesCodes();
    if (!c.code_parrain) { z.remove(); return; }
    const url = lienSite() + '?parrain=' + c.code_parrain;
    z.innerHTML = `
      <h3>🎁 Parrainage</h3>
      <p class="doux" style="font-size:.85rem">${p.role === 'pro'
        ? 'Invite un pro : <b>1 mois de Premium offert</b> quand il termine son 1er rendez-vous. Invite une cliente : <b>1 semaine de Premium</b>.'
        : 'Invite tes proches à découvrir Mouss avec ton code.'}</p>
      <p style="margin:8px 0">Ton code : <b style="color:var(--or);letter-spacing:.15em">${esc(c.code_parrain)}</b></p>
      <div class="lienBox"><input readonly value="${esc(url)}" onclick="this.select()">
        <button class="btn" onclick="partager('Rejoins Mouss', 'Inscris-toi sur Mouss avec mon code ${esc(c.code_parrain)}', '${url}')">Partager</button></div>`;
  }, 0);
  return `<div class="carte" id="blocParrain" style="margin-top:24px"><p class="doux">Chargement…</p></div>`;
}
async function appliquerParrainage(code) {
  if (code) await db.rpc('appliquer_parrainage', { p_code: code });
  await db.auth.updateUser({ data: { code_parrain: null } });
  try { localStorage.removeItem('mouss-parrain'); } catch (e) {}
}

// ---------- Statistiques (admin) ----------
async function admStats() {
  chargement();
  const debut = aujourdhui().slice(0, 8) + '01';
  const compte = q => q.then(r => r.count ?? 0);
  const [cli, pros, nouv, premium, rdv, mvt] = await Promise.all([
    compte(db.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'client')),
    compte(db.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'pro')),
    compte(db.from('profiles').select('id', { count: 'exact', head: true }).gte('created_at', debut)),
    compte(db.from('abonnements_pro').select('pro_id', { count: 'exact', head: true }).gt('premium_jusqu', new Date().toISOString())),
    db.from('reservations').select('statut, prix, devise, commission_montant, commission_payee, absence_client').gte('debut', debut).limit(10000),
    db.from('mouvements_portefeuille').select('type, montant').gte('created_at', debut).limit(10000)
  ]);
  if (rdv.error) return erreurEcran(rdv.error);
  const r = rdv.data || [];
  const nb = st => r.filter(x => x.statut === st).length;
  const ca = r.filter(x => x.statut === 'terminee').reduce((s, x) => s + Number(x.prix || 0), 0);
  const comm = r.filter(x => x.commission_payee).reduce((s, x) => s + Number(x.commission_montant || 0), 0);
  const m = mvt.data || [];
  const somme = t => m.filter(x => x.type === t).reduce((s, x) => s + Math.abs(Number(x.montant || 0)), 0);
  const tuile = (v, t) => `<div class="stat"><b>${v}</b><span>${t}</span></div>`;
  afficher(`
    <button class="lien" style="margin:0 0 12px" onclick="admTableau()">← Tableau</button>
    <h2>📊 Statistiques du mois</h2>
    <div class="sous">Inscrits</div>
    <div class="stats">${tuile(cli, 'Clientes')}${tuile(pros, 'Pros')}${tuile(nouv, 'Nouveaux ce mois')}${tuile(premium, 'Premium actifs')}</div>
    <div class="sous">Rendez-vous ce mois</div>
    <div class="stats">${tuile(r.length, 'Réservations')}${tuile(nb('terminee'), 'Terminés')}${tuile(nb('annulee'), 'Annulés')}${tuile(r.filter(x => x.absence_client).length, 'Absences clientes')}</div>
    <div class="sous">Argent ce mois</div>
    <div class="stats">${tuile(fmtPrix(ca, 'EUR'), 'Prestations terminées')}${tuile(fmtPrix(comm, 'EUR'), 'Commissions prises')}${tuile(fmtPrix(somme('premium'), 'EUR'), 'Abonnements Premium')}${tuile(fmtPrix(somme('recharge'), 'EUR'), 'Recharges des pros')}</div>
    <p class="fourchette">Montants additionnés en euros (les autres devises sont comptées à leur valeur).</p>`);
}

// ---------- Messages de l'administrateur ----------
function formMessage(titre, cibleHtml, action) {
  return `
    <h2>${titre}</h2>
    ${cibleHtml}
    <label>Titre</label>
    <input id="amTitre" maxlength="80" placeholder="Ex : Nouveauté sur Mouss">
    <label>Message</label>
    <textarea id="amTexte" rows="5" maxlength="1000" placeholder="Ton message…"></textarea>
    <p class="fourchette">Le message arrive dans la cloche 🔔 de l'appli (et en notification sur le téléphone si l'appli est ouverte). La personne ne peut pas y répondre directement : elle peut t'écrire à ${esc(CONFIG.contactEmail)}.</p>
    <button class="btn" id="btnAm" onclick="${action}">Envoyer</button>
    <div class="msg" id="msgAm"></div>`;
}
function admEcrire(id) {
  const c = (typeof _comptes !== 'undefined' ? _comptes : []).find(x => x.id === id) || {};
  window._admDest = id;
  afficher(`<button class="lien" style="margin:0 0 12px" onclick="admComptes()">← Comptes</button>` +
    formMessage('✉ Écrire à ' + esc(c.nom || 'ce compte'), `<p class="doux">${esc(c.role === 'pro' ? 'Pro' : 'Cliente / client')}${c.ville ? ' · ' + esc(c.ville) : ''}</p>`, 'admEnvoyerMessage()'));
}
async function admEnvoyerMessage() {
  const b = $('btnAm');
  occupe(b, true, 'Envoi…');
  const { error } = await db.rpc('admin_message', { p_user: window._admDest, p_titre: $('amTitre').value, p_texte: $('amTexte').value });
  occupe(b, false, 'Envoyer');
  if (error) return message('msgAm', traduire(error));
  message('msgAm', 'Message envoyé ✓', true);
  $('amTexte').value = '';
}
function admAnnonce() {
  afficher(`<button class="lien" style="margin:0 0 12px" onclick="admTableau()">← Tableau</button>` +
    formMessage('✉ Envoyer un message', `
      <label>Destinataires</label>
      <select id="amCible">
        <option value="pro">Tous les pros</option>
        <option value="client">Toutes les clientes et clients</option>
        <option value="tous">Tout le monde</option>
      </select>`, 'admEnvoyerAnnonce()'));
}
async function admEnvoyerAnnonce() {
  const cible = $('amCible').value;
  const noms = { pro: 'tous les pros', client: 'toutes les clientes et clients', tous: 'tout le monde' };
  if (!confirm('Envoyer ce message à ' + noms[cible] + ' ?')) return;
  const b = $('btnAm');
  occupe(b, true, 'Envoi…');
  const { data, error } = await db.rpc('admin_annonce', { p_cible: cible, p_titre: $('amTitre').value, p_texte: $('amTexte').value });
  occupe(b, false, 'Envoyer');
  if (error) return message('msgAm', traduire(error));
  message('msgAm', `Message envoyé à ${data || 0} personne(s) ✓`, true);
  $('amTexte').value = '';
}

// ---------- Présence du pro pendant le rendez-vous ----------
// Pendant un rendez-vous confirmé (de 3 h avant à 2 h après), l'appli du pro envoie sa position à Mouss,
// uniquement quand l'appli est ouverte. Elle sert à prouver l'arrivée et à repérer les fausses annulations.
const MOTIFS_ANNULATION_PRO = ['Empêchement personnel', 'Maladie ou urgence', 'Cliente injoignable', 'Adresse erronée ou introuvable', 'Demande de la cliente', 'Autre'];
function enCours(r) {
  const t = Date.now();
  return r.statut === 'confirmee' && t >= new Date(r.debut).getTime() - 3 * 3600000 && t <= new Date(r.fin).getTime() + 2 * 3600000;
}
function boutonArrivee(r) {
  if (!enCours(r) || r.arrivee_le) return '';
  return `<button class="btn" onclick="proArrivee('${r.id}')">📍 Je suis arrivé</button>`;
}
function maPosition() {
  return new Promise((ok, ko) => {
    if (!navigator.geolocation) return ko(new Error('Localisation indisponible sur cet appareil.'));
    navigator.geolocation.getCurrentPosition(p => ok(p.coords), e => ko(new Error(
      e.code === 1 ? 'Autorise la localisation pour Mouss dans les réglages de ton téléphone.' : 'Position introuvable, réessaie dehors ou près d\'une fenêtre.')),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 30000 });
  });
}
async function proArrivee(id) {
  if (!infoLocalisationVue()) accepterInfoLocalisation();
  message('m-' + id, 'Localisation en cours…', true);
  try {
    const c = await maPosition();
    const { data, error } = await db.rpc('signaler_position', { p_reservation: id, p_lat: c.latitude, p_lon: c.longitude, p_arrivee: true });
    if (error) throw error;
    message('m-' + id, data && data.distance_m != null ? `Arrivée signalée (à ${data.distance_m} m de l'adresse). La cliente est prévenue.` : 'Arrivée signalée. La cliente est prévenue.', true);
    setTimeout(() => typeof proPlanning === 'function' && proPlanning(), 1500);
  } catch (e) { message('m-' + id, traduire(e)); }
}
async function proTerminer(id, arrive) {
  if (!arrive && !confirm("Tu n'as pas signalé ton arrivée avec « Je suis arrivé ».\n\nMarquer quand même ce rendez-vous comme terminé ?")) return;
  proStatut(id, 'terminee');
}

// Annulation par le pro : motif obligatoire pour un rendez-vous confirmé
function proAnnuler(id, statut) {
  if (statut === 'en_attente') return proStatut(id, 'annulee');
  const z = $('m-' + id);
  if (!z) return;
  z.innerHTML = `
    <div class="carte" style="border-left-color:var(--rouge);margin-top:10px">
      <h3>Annuler ce rendez-vous</h3>
      <label>Motif (obligatoire)</label>
      <select id="motif-${id}">${MOTIFS_ANNULATION_PRO.map(m => `<option>${m}</option>`).join('')}</select>
      <label>Précision (optionnel)</label>
      <input id="motifTxt-${id}" maxlength="200" placeholder="Explique en quelques mots">
      <p class="doux" style="font-size:.82rem;margin-top:8px">Avec un motif de la liste, ta commission t'est <b>rendue automatiquement</b>. Avec « Autre », elle est vérifiée par l'équipe Mouss avant d'être rendue.</p>
      <p class="orange" style="font-size:.82rem">⚠ Si tu étais déjà chez la cliente, l'annulation est considérée comme une fraude et la commission n'est pas rendue. 3 annulations dans le mois = avertissement, 5 = suspension 15 jours.</p>
      <div class="actions">
        <button class="btn" style="background:var(--rouge);border-color:var(--rouge)" onclick="proConfirmerAnnulation('${id}')">Confirmer l'annulation</button>
        <button class="btn contour" onclick="$('m-${id}').innerHTML = ''">Garder le rendez-vous</button>
      </div>
    </div>`;
}
async function proConfirmerAnnulation(id) {
  const motif = $('motif-' + id).value + ($('motifTxt-' + id).value.trim() ? ' : ' + $('motifTxt-' + id).value.trim() : '');
  const { error } = await db.rpc('annuler_avec_motif', { p_reservation: id, p_motif: motif });
  if (error) return alert(traduire(error));
  if (typeof proPlanning === 'function') proPlanning();
}

// Envoi discret de la position pendant les rendez-vous en cours (appli ouverte)
let _suiviMinuteur = null, _suiviEnvoi = false;
function infoLocalisationVue() { try { return localStorage.getItem('mouss-info-loc') === '1'; } catch (e) { return false; } }
function blocInfoLocalisation() {
  if (infoLocalisationVue()) return '';
  return `
    <div class="carte" id="infoLoc" style="border-left-color:var(--or)">
      <h3>📍 Localisation pendant tes rendez-vous</h3>
      <p class="doux" style="font-size:.85rem">Pour prouver ta venue chez la cliente et lutter contre les fausses annulations, Mouss utilise la position de ton téléphone <b>uniquement pendant tes rendez-vous confirmés</b> (de 3 h avant à 2 h après), <b>quand l'appli est ouverte</b>.</p>
      <ul class="doux" style="font-size:.85rem;margin:6px 0 6px 18px">
        <li>Seule la <b>distance</b> jusqu'à l'adresse du rendez-vous est enregistrée, jamais tes coordonnées GPS.</li>
        <li>Elle n'est jamais montrée à la cliente.</li>
        <li>Elle est effacée 2 mois après le rendez-vous (1 an en cas de litige ou de fraude suspectée).</li>
        <li>Tu peux demander l'accès à ces données ou t'y opposer en écrivant à ${esc(CONFIG.contactEmail)}.</li>
      </ul>
      <p class="fourchette">Détails dans les <a href="conditions.html#donnees" target="_blank" style="color:var(--or)">conditions générales</a> (article 8).</p>
      <button class="btn" onclick="accepterInfoLocalisation()">J'ai compris</button>
    </div>`;
}
function accepterInfoLocalisation() {
  try { localStorage.setItem('mouss-info-loc', '1'); } catch (e) {}
  const z = $('infoLoc'); if (z) z.remove();
  suivrePosition();
}

async function suivrePosition() {
  if (!infoLocalisationVue()) return;
  if (_suiviEnvoi || !etat.profil || etat.profil.role !== 'pro' || document.hidden || !navigator.geolocation) return;
  _suiviEnvoi = true;
  try {
    const maintenant = Date.now();
    const { data } = await db.from('reservations').select('id, debut, fin, statut')
      .eq('pro_id', etat.profil.id).eq('statut', 'confirmee')
      .lte('debut', new Date(maintenant + 3 * 3600000).toISOString())
      .gte('fin', new Date(maintenant - 2 * 3600000).toISOString());
    const actifs = (data || []).filter(enCours);
    if (!actifs.length) return;
    const c = await maPosition();
    await Promise.all(actifs.map(r => db.rpc('signaler_position', { p_reservation: r.id, p_lat: c.latitude, p_lon: c.longitude, p_arrivee: false })));
  } catch (e) { /* silencieux */ } finally { _suiviEnvoi = false; }
}
function demarrerSuivi() {
  clearInterval(_suiviMinuteur);
  _suiviMinuteur = setInterval(suivrePosition, 120000);
  setTimeout(suivrePosition, 3000);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) suivrePosition(); });
if (typeof espacePro === 'function') {
  const _espaceProSuivi = espacePro;
  espacePro = function () { _espaceProSuivi(); demarrerSuivi(); };
}

// ---------- Admin : suivi des rendez-vous et fraudes ----------
async function admSuivi() {
  chargement();
  const depuis = new Date(Date.now() - 45 * 86400000).toISOString();
  const { data, error } = await db.from('reservations')
    .select('id, debut, statut, prix, devise, annule_par, motif_annulation, proche_le, derniere_distance_m, arrivee_le, arrivee_distance_m, commission_montant, commission_retenue, fraude_suspectee, absence_client, pro:profiles!reservations_pro_id_fkey(nom), client:profiles!reservations_client_id_fkey(nom)')
    .gte('debut', depuis)
    .or('annule_par.eq.pro,fraude_suspectee.eq.true,absence_client.eq.true,arrivee_le.not.is.null,proche_le.not.is.null')
    .order('debut', { ascending: false }).limit(200);
  if (error) return erreurEcran(error);
  const lignes = data || [];
  const fraudes = lignes.filter(r => r.fraude_suspectee).length;
  const retenues = lignes.filter(r => r.commission_retenue).length;
  const carte = r => `
    <div class="carte" style="${r.fraude_suspectee ? 'border-left-color:var(--rouge)' : r.statut === 'annulee' ? 'border-left-color:var(--orange)' : ''}">
      <div style="display:flex;justify-content:space-between;gap:10px">
        <h3>${esc(r.pro && r.pro.nom || 'Pro')} → ${esc(r.client && r.client.nom || 'Cliente')}</h3>
        ${r.fraude_suspectee ? '<span class="badge" style="border-color:var(--rouge);color:var(--rouge)">FRAUDE ?</span>' : ''}
      </div>
      <p class="doux" style="font-size:.85rem;text-transform:capitalize">${fmtJour(r.debut)} à ${fmtHeure(r.debut)} · ${fmtPrix(r.prix, r.devise)} · ${esc(r.statut)}</p>
      ${r.arrivee_le ? `<p class="vert" style="font-size:.85rem">📍 Arrivée signalée à ${fmtHeure(r.arrivee_le)}${r.arrivee_distance_m != null ? ' · à ' + r.arrivee_distance_m + ' m' : ''}</p>` : ''}
      ${r.proche_le ? `<p class="doux" style="font-size:.85rem">📡 Pro à moins de 300 m de la cliente à ${fmtHeure(r.proche_le)}</p>`
        : r.derniere_distance_m != null ? `<p class="doux" style="font-size:.85rem">📡 Dernière position : à ${r.derniere_distance_m} m</p>` : ''}
      ${r.absence_client ? '<p class="doux" style="font-size:.85rem">Cliente absente (signalé par le pro)</p>' : ''}
      ${r.annule_par === 'pro' ? `<p class="orange" style="font-size:.85rem">Annulé par le pro · motif : ${esc(r.motif_annulation || 'non précisé')}</p>` : ''}
      ${r.commission_retenue ? `<p class="doux" style="font-size:.85rem">Commission gardée : ${fmtPrix(r.commission_montant || 0, r.devise)}</p>
        <button class="btn contour" onclick="admRembourser('${r.id}')">Valider le motif et rendre la commission</button>` : ''}
      <div class="msg" id="ms-${r.id}"></div>
    </div>`;
  afficher(`
    <button class="lien" style="margin:0 0 12px" onclick="admTableau()">← Tableau</button>
    <h2>🛡 Suivi et fraudes</h2>
    <p class="doux" style="font-size:.85rem">45 derniers jours. Pendant un rendez-vous, l'appli du pro envoie discrètement sa position (quand elle est ouverte). Si le pro annule alors qu'il était à moins de 300 m de la cliente, c'est signalé comme fraude et la commission est gardée.</p>
    <div class="stats">
      <div class="stat"><b>${fraudes}</b><span>Fraudes suspectées</span></div>
      <div class="stat"><b>${retenues}</b><span>Commissions gardées</span></div>
    </div>
    ${lignes.length ? lignes.map(carte).join('') : '<p class="doux">Rien à signaler pour le moment.</p>'}`);
}
async function admRembourser(id) {
  if (!confirm('Valider le motif du pro et lui rendre sa commission ?')) return;
  const { error } = await db.rpc('admin_rembourser_commission', { p_reservation: id });
  if (error) return message('ms-' + id, traduire(error));
  admSuivi();
}

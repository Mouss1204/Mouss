// Date lisible, jamais « Invalid Date »
function dateFr(d) { const t = new Date(d); return d && !isNaN(t) ? t.toLocaleDateString('fr-FR') : '—'; }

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
function plateforme() {
  const ua = navigator.userAgent || '';
  const ipad = /ipad/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  if (/iphone|ipod/i.test(ua) || ipad) return { os: 'ios', nav: /crios|fxios|edgios/i.test(ua) ? 'autre' : 'safari', nom: ipad ? 'iPad' : 'iPhone' };
  if (/android/i.test(ua)) return { os: 'android', nav: /samsungbrowser/i.test(ua) ? 'samsung' : /firefox/i.test(ua) ? 'firefox' : 'chrome', nom: 'Android' };
  const nav = /edg\//i.test(ua) ? 'edge' : /firefox/i.test(ua) ? 'firefox' : /chrome|chromium|crios/i.test(ua) ? 'chrome' : /safari/i.test(ua) ? 'safari' : 'autre';
  if (/windows/i.test(ua)) return { os: 'windows', nav, nom: 'Windows' };
  if (/macintosh|mac os/i.test(ua)) return { os: 'mac', nav, nom: 'Mac' };
  if (/cros/i.test(ua)) return { os: 'chromeos', nav, nom: 'Chromebook' };
  return { os: 'linux', nav, nom: 'ordinateur' };
}
function navigateurIntegre() {
  const ua = navigator.userAgent || '';
  return /FBAN|FBAV|Instagram|Snapchat|TikTok|musical_ly|BytedanceWebview|LinkedInApp|Line\/|GSA\//i.test(ua);
}
function aideInstallation() {
  const p = plateforme();
  if (p.os === 'ios' && navigateurIntegre()) return `Tu es dans le navigateur d'une autre appli. Touche <b>⋯</b> (ou ↗) puis <b>« Ouvrir dans Safari »</b>, et installe Mouss depuis Safari.`;
  if (p.os === 'ios') return p.nav === 'safari'
    ? `Sur ${p.nom} : touche <b>Partager</b> (le carré avec la flèche ↑, en bas de l'écran, ou dans le menu <b>⋯</b>), puis <b>« Sur l'écran d'accueil »</b>, puis <b>Ajouter</b>.`
    : `Sur ${p.nom} : touche <b>Partager</b> (↑) en haut ou en bas, puis <b>« Sur l'écran d'accueil »</b>. Si tu ne le vois pas, ouvre Mouss dans <b>Safari</b>.`;
  if (p.os === 'android') return p.nav === 'samsung'
    ? `Sur Samsung Internet : touche le menu <b>≡</b>, puis <b>« Ajouter la page à »</b> → <b>« Écran d'accueil »</b>.`
    : p.nav === 'firefox' ? `Sur Firefox : touche le menu <b>⋮</b>, puis <b>« Installer »</b>.`
    : `Touche le menu <b>⋮</b> de ton navigateur, puis <b>« Installer l'application »</b> ou <b>« Ajouter à l'écran d'accueil »</b>.`;
  if (p.nav === 'safari' && p.os === 'mac') return `Sur Mac avec Safari : menu <b>Fichier</b> → <b>« Ajouter au Dock »</b>. Mouss s'ouvre ensuite comme une vraie appli.`;
  if (p.nav === 'firefox') return `Firefox sur ordinateur n'installe pas les applis : ouvre Mouss dans <b>Chrome</b>, <b>Edge</b> ou <b>Safari</b> (Mac), puis installe-la.`;
  if (p.nav === 'edge') return `Sur ${p.nom} avec Edge : clique sur l'icône <b>⊕ Installer</b> dans la barre d'adresse (ou menu <b>…</b> → <b>Applications</b> → <b>Installer ce site en tant qu'application</b>). Mouss apparaît dans le menu Démarrer${p.os === 'windows' ? ' et la barre des tâches' : ''}.`;
  return `Sur ${p.nom} avec Chrome : clique sur l'icône <b>⊕ Installer</b> à droite de la barre d'adresse (ou menu <b>⋮</b> → <b>Caster, enregistrer et partager</b> → <b>Installer la page en tant qu'application</b>).`;
}
function carteInstaller() {
  // L'installation n'est plus mise en avant dans les pages : seulement le petit bouton « 📲 Installer » en haut
  return '';
  if (estInstallee()) return '';
  const p = plateforme();
  const icone = { ios: '📱', android: '🤖', windows: '🪟', mac: '💻', chromeos: '💻', linux: '💻' }[p.os] || '';
  const direct = p.os !== 'ios' && !(p.os === 'mac' && p.nav === 'safari') && p.nav !== 'firefox';
  return `
    <div class="carte installer" id="carteInstall">
      <h3>📲 Installe l'appli Mouss ${icone}</h3>
      <p class="doux">Sur iPhone, iPad, Android, Windows, Mac ou Chromebook : une icône sur ton écran, en plein écran, sans passer par un store.</p>
      ${direct ? `<button class="btn" onclick="installerAppli()">Installer maintenant</button>` : p.os === 'ios' ? `<button class="btn" onclick="guideInstallIOS(true)">Installer maintenant</button>` : ''}
      <p class="fourchette" id="aideInstall" style="margin-top:6px">${direct ? '' : aideInstallation()}</p>
    </div>`;
}
// Pour les personnes déjà connectées : même carte, avec « Plus tard » (redemandé après 7 jours)
function carteInstallerConnecte() {
  return '';
  if (estInstallee()) return '';
  try { if (Date.now() - Number(localStorage.getItem('mouss-install-plus-tard') || 0) < 7 * 86400000) return ''; } catch (e) {}
  return carteInstaller().replace(/<\/div>\s*$/, `<button class="lien" style="margin:6px 0 0" onclick="installerPlusTard()">Plus tard</button></div>`);
}
function installerPlusTard() {
  try { localStorage.setItem('mouss-install-plus-tard', String(Date.now())); } catch (e) {}
  const c = $('carteInstall'); if (c) c.remove();
}
function installerAppli() {
  const b = $('btnInstaller');
  if (typeof _invite !== 'undefined' && _invite && b) return b.click();
  const aide = $('aideInstall');
    if (aide) aide.innerHTML = aideInstallation();
}
addEventListener('appinstalled', () => { const c = $('carteInstall'); if (c) c.remove(); });

// ---------- Page d'accueil (visiteurs non connectés) ----------
const _ecranConnexionBase = ecranConnexion;
ecranConnexion = function (onglet) {
  // Juste après une déconnexion : toujours la page d'accueil
  if (!onglet && window._apresDeconnexion) { window._apresDeconnexion = false; _accueilVu = true; return vitrine(); }
  // Premier écran d'un visiteur : la fiche du pro (lien ?pro=), sinon
  // - appareil déjà connecté à Mouss auparavant → directement la connexion
  // - nouvel appareil → la page d'accueil
  if (!onglet && !_accueilVu) {
    _accueilVu = true;
    let parrain = null, connu = false;
    try { parrain = localStorage.getItem('mouss-parrain'); connu = localStorage.getItem('mouss-deja-connecte') === '1'; } catch (e) {}
    if (_ficheLien) return ficheProPublique(_ficheLien);
    if (!parrain && !connu) return vitrine();
  }
  // Sinon : inscription si on arrive par un lien, sinon connexion
  const ong = onglet || (_ficheLien || (function () { try { return localStorage.getItem('mouss-parrain'); } catch (e) { return null; } })() ? 'inscription' : 'connexion');
  _ecranConnexionBase(ong);
  if (ong === 'inscription') completerInscription();
  const vue = $('vue');
  if (!vue) return;
  vue.insertAdjacentHTML('afterbegin', `
    <div id="banniereFiche"></div>
    ${carteInstaller()}`);
  vue.insertAdjacentHTML('beforeend', `<div class="centre" style="margin-top:18px"><button class="lien" onclick="vitrine()">Découvrir Mouss ›</button></div>`);
  if (_ficheLien) db.rpc('fiche_pro', { p_lien: _ficheLien }).then(({ data }) => {
    if (data && $('banniereFiche')) $('banniereFiche').innerHTML = `
      <div class="carte" style="border-left-color:var(--or);display:flex;gap:12px;align-items:center">
        ${typeof avatarHtml === 'function' ? avatarHtml(data.photo_url, data.nom) : ''}
        <p class="doux" style="flex:1">Crée ton compte ou connecte-toi pour réserver avec <b style="color:var(--or)">${esc(data.nom || 'ce pro')}</b>.</p>
      </div>`;
  });
};

// Installation proposée dès le premier toucher sur la page (les navigateurs exigent un geste de l'utilisateur)
let _installProposee = false;
document.addEventListener('click', e => {
  return; // plus de proposition automatique : seulement le bouton « 📲 Installer » en haut
  if (_installProposee || estInstallee()) return;
  if (e.target.closest && e.target.closest('input, textarea, select')) return;
  if (typeof _invite !== 'undefined' && _invite) {
    _installProposee = true;
    try { _invite.prompt(); _invite.userChoice.then(() => { _invite = null; const b = $('btnInstaller'); if (b) b.style.display = 'none'; }); } catch (err) {}
  }
}, true);

function vitrine() {
  menu(null);
  $('btnSortie').style.display = 'none';
  _accueilVu = true;
  const univ = typeof UNIVERS !== 'undefined' ? UNIVERS : {};
  afficher(`
    <div class="vitrine">
      <div class="centre" style="padding-top:18px">
        <h1>MOUSS</h1>
        <p class="doux accroche">Le luxe d'un salon privé, chez vous.<br>Coiffure, ongles, cils, maquillage : toutes les textures, partout dans le monde.</p>
      </div>
      <div class="cta">
        <button class="btn" onclick="reservationExpress()">⚡ Réservation express</button>
        <p class="fourchette centre" style="margin:-4px 0 6px">Sans mot de passe : ton prénom, ton e-mail, un code, et c'est parti.<br>
          <button class="lien" style="margin:2px 0 0;font-size:.8rem" onclick="vitrineInscription('client')">Ou crée ton compte cliente avec mot de passe</button></p>
        <button class="btn contour" onclick="vitrineInscription('pro')">Je suis pro · Proposer mes prestations</button>
        <button class="lien" onclick="ecranConnexion('connexion')">J'ai déjà un compte · Se connecter</button>
      </div>
      <div class="sous">Qui est Mouss ?</div>
      <div class="carte"><p class="doux">Mouss réunit les clientes et les pros de la beauté : coiffeuses, prothésistes ongulaires, maquilleuses, barbiers… <b style="color:var(--or)">À domicile ou en salon</b>, tu choisis ton pro avec ses photos, ses avis et ses prix affichés à l'avance, puis tu réserves en quelques secondes. Paiement sécurisé, pros à l'identité vérifiée.</p></div>
      <div class="sous">Nos univers</div>
      <p class="fourchette" style="margin:-4px 0 8px">Touche un univers pour le découvrir.</p>
      ${Object.entries(univ).map(([k, u]) => `
        <div class="carte univers" style="cursor:pointer" onclick="vitrineUnivers('${k}')">
          <div style="display:flex;align-items:center;gap:8px"><div style="flex:1"><h3>${esc(u.nom)}</h3><p class="doux">${esc(u.texte)}</p></div>
            <span id="fl-${k}" style="color:var(--or);font-size:1.3rem;transition:transform .2s">›</span></div>
          <div id="vu-${k}" style="display:none"></div>
        </div>`).join('')}
      <div class="sous">Comment ça marche</div>
      <div class="etapes">
        <div class="etape"><b>1</b><p class="doux">Choisis ta prestation et ton pro près de chez toi : photos, avis et prix affichés.</p></div>
        <div class="etape"><b>2</b><p class="doux">Réserve un créneau en quelques secondes, à domicile ou en salon.</p></div>
        <div class="etape"><b>3</b><p class="doux">Tu paies sur place ou par carte, puis tu laisses ton avis.</p></div>
      </div>
      <div class="cta" style="margin-top:22px">
        <button class="btn" onclick="reservationExpress()">⚡ Réservation express</button>
        <button class="btn contour" onclick="vitrineInscription('pro')">Je suis pro · Rejoindre Mouss</button>
      </div>
      <div class="centre" style="margin-top:26px;font-size:.85rem;line-height:1.9">
        <p class="doux" style="margin:0 0 4px">📍 Mouss dans ta ville</p>
        <a href="/coiffeuse-domicile-paris" style="color:var(--or);white-space:nowrap">Paris</a> · <a href="/coiffeuse-domicile-lyon" style="color:var(--or);white-space:nowrap">Lyon</a> · <a href="/coiffeuse-domicile-marseille" style="color:var(--or);white-space:nowrap">Marseille</a> · <a href="/coiffeuse-domicile-toulouse" style="color:var(--or);white-space:nowrap">Toulouse</a> · <a href="/coiffeuse-domicile-lille" style="color:var(--or);white-space:nowrap">Lille</a> · <a href="/coiffeuse-domicile-bordeaux" style="color:var(--or);white-space:nowrap">Bordeaux</a> · <a href="/coiffeuse-domicile-nice" style="color:var(--or);white-space:nowrap">Nice</a> · <a href="/coiffeuse-domicile-nantes" style="color:var(--or);white-space:nowrap">Nantes</a> · <a href="/coiffeuse-domicile-strasbourg" style="color:var(--or);white-space:nowrap">Strasbourg</a>
      </div>
      <div class="centre" style="margin-top:24px"><a href="/conditions" target="_blank" style="color:var(--gris);font-size:.8rem">Conditions générales</a>
        · <button class="lien" style="margin:0;font-size:.8rem;color:var(--gris)" onclick="quitterMouss()">⏻ Quitter</button></div>
    </div>`);
  db.rpc('catalogue_public').then(({ data, error }) => { _vitCatalogue = (!error && Array.isArray(data)) ? data : []; }, () => {});
}

// ---------- Un univers s'ouvre : un aperçu (types de prestations), le reste après l'inscription ----------
let _vitCatalogue = [], _accueilVu = false;
function vitrineUnivers(k) {
  const z = $('vu-' + k), fl = $('fl-' + k);
  if (!z) return;
  const ouvert = z.style.display !== 'none';
  z.style.display = ouvert ? 'none' : 'block';
  if (fl) fl.style.transform = ouvert ? '' : 'rotate(90deg)';
  if (ouvert) return;
  const cats = [...new Set(_vitCatalogue.filter(p => p.univers === k).map(p => p.categorie).filter(Boolean))].slice(0, 8);
  const proposees = _vitCatalogue.filter(p => p.univers === k && Number(p.nb_pros) > 0).length;
  z.innerHTML = `
    ${cats.length ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 6px">${cats.map(c => `<span class="puce" style="cursor:default">${esc(c)}</span>`).join('')}</div>` : ''}
    ${proposees ? `<p class="fourchette" style="color:var(--vert)">✦ Des pros proposent déjà ${proposees} prestation${proposees > 1 ? 's' : ''} dans cet univers.</p>` : ''}
    <p class="doux" style="font-size:.85rem;margin:6px 0 10px">Réserve en express pour voir les pros près de chez toi, leurs photos, leurs prix et leurs disponibilités.</p>
    <button class="btn" style="margin:0" onclick="event.stopPropagation(); reservationExpress()">⚡ Réservation express</button>`;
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
  // Visiteur sans compte : il voit la fiche, et on la garde en mémoire pour après l'inscription
  if (!connecte) { _ficheLien = lien; try { localStorage.setItem('mouss-fiche', lien); } catch (e) {} menu(null); if ($('btnSortie')) $('btnSortie').style.display = 'none'; }
  chargement();
  const { data: f, error } = await db.rpc('fiche_pro', { p_lien: lien });
  if (connecte) oublierFiche();
  if (error || !f) {
    oublierFiche();
    if (connecte) return afficher(`<div class="carte"><h3>Fiche introuvable</h3><p class="doux">Ce pro n'est plus disponible.</p></div>`);
    return vitrine();
  }
  const dv = f.devise || 'EUR';
  db.rpc('lieux_pros', { p_ids: [f.id] }).then(({ data: l }) => {
    const z = $('fichePaie'); const x = l && l[0]; if (!z || !x) return;
    const t = x.lieux === 'salon' ? '💈 En salon' + (x.salon_ville ? ' à ' + x.salon_ville : '') : x.lieux === 'les_deux' ? '🏠 À domicile · 💈 En salon' + (x.salon_ville ? ' à ' + x.salon_ville : '') : '🏠 À domicile';
    z.insertAdjacentHTML('beforebegin', `<p class="doux" style="font-size:.85rem">${esc(t)}</p>`);
  });
  db.rpc('modes_paiement', { p_pro: f.id }).then(({ data: m }) => {
    const z = $('fichePaie'); if (!z || !m) return;
    z.textContent = [m.especes && '💶 Espèces', m.wero && '📱 Wero', m.carte && '💳 Carte bancaire'].filter(Boolean).join(' · ') + ' accepté' + ([m.especes, m.wero, m.carte].filter(Boolean).length > 1 ? 's' : '');
  });
  const prixDe = p => p.prix != null ? Number(p.prix) : convertir(p.prix_base, dv);
  const client = connecte && etat.profil && etat.profil.role === 'client';
  const url = lienSite() + '?pro=' + encodeURIComponent(f.lien || f.id);
  // Carte du pro façon « menu » : catégories repliables, photo, description, options
  const parCat = {};
  (f.prestations || []).forEach(p => { (parCat[p.categorie || 'Prestations'] = parCat[p.categorie || 'Prestations'] || []).push(p); });
  const prestas = Object.entries(parCat).map(([cat, liste], i) => `
    <details class="bloc" ${i < 2 ? 'open' : ''}><summary>${esc(cat)} · ${liste.length}</summary><div class="contenu">
      ${liste.map(p => `
        <div class="carte" style="margin:8px 0">
          <div style="display:flex;gap:12px;align-items:center">
            ${p.photo_url ? `<img src="${esc(p.photo_url)}" alt="" style="width:64px;height:64px;object-fit:cover;flex-shrink:0" onclick="voirPhoto('${esc(p.photo_url)}')">` : ''}
            <div style="flex:1"><h3 style="margin:0">${esc(p.nom)}${p.perso ? ' <span class="badge" style="font-size:.6rem">création</span>' : ''}</h3>
              <p class="doux" style="font-size:.85rem">${p.duree >= 60 ? Math.floor(p.duree / 60) + 'h' + (p.duree % 60 ? String(p.duree % 60).padStart(2, '0') : '') : p.duree + ' min'} · <b class="prix">${p.selon_longueur ? 'dès ' : ''}${fmtPrix(prixDe(p), dv)}</b></p></div>
            ${client ? `<button class="btn" style="width:auto;margin:0;padding:10px 12px" onclick="cliReserverChez('${f.id}', ${p.id})">Choisir</button>`
              : !connecte ? `<button class="btn" style="width:auto;margin:0;padding:10px 12px" onclick="reservationExpress('${f.id}', ${p.id}, ${esc(JSON.stringify(p.nom || ''))})">Choisir</button>` : ''}
          </div>
          ${p.description || (p.options || []).length ? `<details style="margin-top:6px"><summary class="lien" style="cursor:pointer;font-size:.85rem">En savoir plus</summary>
            ${p.description ? `<p class="doux" style="font-size:.85rem;margin-top:6px">${esc(p.description)}</p>` : ''}
            ${(p.options || []).length ? `<p class="fourchette" style="margin-top:6px">Options : ${p.options.map(o => esc(o.nom) + ' (+' + fmtPrix(o.prix, dv) + ')').join(' · ')}</p>` : ''}
          </details>` : ''}
        </div>`).join('')}
    </div></details>`).join('');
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
    <p class="doux" style="font-size:.85rem" id="fichePaie"></p>
    <div class="actions" style="margin:10px 0">
      ${connecte && etat.profil && etat.profil.id === f.id ? '' : `<button class="btn contour" onclick="ecrireAuPro('${esc(f.id)}', ${esc(JSON.stringify(f.nom || ''))}, ${esc(JSON.stringify(f.lien || f.id))})">💬 Écrire</button>`}
      <button class="btn contour" onclick="voirDisponibilites('${esc(f.id)}', ${esc(JSON.stringify(f.nom || ''))})">📅 Disponibilités</button>
    </div>
    ${connecte ? '' : `
      <button class="btn" onclick="document.querySelector('#vue .sous') && document.querySelector('#vue .sous').scrollIntoView({ behavior: 'smooth' })">⚡ Réserver avec ${esc((f.nom || '').split(' ')[0] || 'ce pro')}</button>
      <p class="fourchette centre" style="margin-top:-4px">Réservation express : choisis ta prestation, sans mot de passe.</p>
      <button class="lien" onclick="ecranConnexion('connexion')">J'ai déjà un compte · Se connecter</button>
      ${carteInstaller()}`}
    ${(f.photos || []).length && typeof galerieHtml === 'function' ? `<div class="jour">Réalisations</div>${galerieHtml(f.photos)}` : ''}
    <div class="sous">Prestations</div>
    ${prestas || '<p class="doux">Aucune prestation pour le moment.</p>'}
    ${f.regles ? `<div class="sous">Les règles de ${esc((f.nom || '').split(' ')[0] || 'ce pro')}</div><div class="carte"><p class="doux" style="white-space:pre-line;font-size:.88rem">${esc(f.regles)}</p></div>` : ''}
    ${(f.avis || []).length ? `<div class="jour">Avis</div>` + f.avis.map(a => `
      <div class="avisCarte"><span class="etoiles">${etoiles(a.note)}</span>
        <span class="doux" style="font-size:.75rem"> · ${dateFr(a.created_at)}</span>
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
  let p = _catalogue.find(x => x.id === prestationId);
  if (!p) {
    // Prestation créée par le pro (hors catalogue)
    const r = await db.from('prestations').select('*').eq('id', prestationId).maybeSingle();
    if (r.data) { p = r.data; _catalogue.push(p); }
  }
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
  if (r.lieu === 'salon' || !enCours(r) || r.arrivee_le) return '';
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
  if (typeof rembourserSiPaye === 'function') rembourserSiPaye(id);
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
      <p class="fourchette">Détails dans les <a href="/conditions#donnees" target="_blank" style="color:var(--or)">conditions générales</a> (article 8).</p>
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
    const { data } = await db.from('reservations').select('id, debut, fin, statut, lieu')
      .eq('pro_id', etat.profil.id).eq('statut', 'confirmee').neq('lieu', 'salon')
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

// ---------- Admin : offre de bienvenue d'un pro (voir, prolonger, arrêter) ----------
async function admCarteOffre(id) {
  const { data: pr } = await db.from('profiles').select('role').eq('id', id).maybeSingle();
  if (!pr || pr.role !== 'pro' || !$('vue')) return;
  const { data: o, error } = await db.rpc('admin_voir_offre', { p_pro: id });
  if (error || !o || !$('vue')) return;
  const reste = Math.max(0, Number(o.offertes || 0) - Number(o.utilisees || 0));
  const txt = { attente: 'Pas encore commencée : ses 3 premières clientes seront sans commission.',
    active: `${o.utilisees} cliente(s) offerte(s) utilisée(s) sur ${o.offertes} · il en reste ${reste}.`,
    finie: `Terminée : ${o.utilisees} cliente(s) offerte(s) utilisée(s).`,
    deja_utilisee: "Pas droit : numéro de téléphone déjà utilisé pour l'offre." }[o.statut] || '';
  $('vue').insertAdjacentHTML('beforeend', `<div class="carte"><h3>🎁 Clientes sans commission</h3>
    <p class="doux">${txt}</p>
    <label>Clientes offertes restantes</label><input type="number" id="admOffreNb" min="0" max="50" value="${o.statut === 'attente' ? 3 : reste}">
    <div class="actions"><button class="btn" onclick="admEnregistrerOffre('${id}')">Enregistrer</button>
      <button class="btn contour" onclick="admEnregistrerOffre('${id}', true)">Arrêter l'offre</button></div>
    <div class="msg" id="msgOffre"></div></div>`);
}
async function admEnregistrerOffre(id, arreter) {
  const nb = arreter ? 0 : parseInt($('admOffreNb').value, 10);
  if (!arreter && (isNaN(nb) || nb < 0 || nb > 50)) return message('msgOffre', 'Choisis un nombre entre 0 et 50.');
  const { error } = await db.rpc('admin_offre_pro', { p_pro: id, p_restantes: nb });
  if (error) return message('msgOffre', traduire(error));
  message('msgOffre', arreter || !nb ? 'Offre arrêtée ✓' : `${nb} cliente(s) offerte(s) ✓`, true);
}

// ---------- Admin : profil complet d'un compte ----------
async function admProfil(id) {
  setTimeout(async () => {
    const { data } = await db.from('appareils').select('*').eq('user_id', id).order('derniere_connexion', { ascending: false });
    if (!data || !$('vue')) return;
    $('vue').insertAdjacentHTML('beforeend', `<div class="carte"><h3>📱 Appareils connectés (${data.length})</h3>${listeAppareils(data, true)}</div>`);
  }, 900);
  setTimeout(() => admCarteOffre(id), 1000);
  setTimeout(async () => { const { data: t } = await db.rpc('admin_telephone', { p_id: id }); const z = $('telAdm'); if (z && t) z.innerHTML = `<a class="lien" style="margin:0" href="tel:${esc(String(t).replace(/[^\d+]/g, ''))}">${esc(t)}</a>`; }, 400);
  chargement();
  const [p, gal, av, rdvC, rdvP, sanc, bloq, pm] = await Promise.all([
    db.from('profiles').select('*').eq('id', id).maybeSingle(),
    db.from('galerie').select('id, chemin, chemin_mini, url, url_mini, statut, score_nsfw').eq('pro_id', id).order('created_at', { ascending: false }),
    db.from('avis').select('note, commentaire, created_at, masque').eq('pro_id', id).order('created_at', { ascending: false }).limit(10),
    db.from('reservations').select('id', { count: 'exact', head: true }).eq('client_id', id),
    db.from('reservations').select('id', { count: 'exact', head: true }).eq('pro_id', id),
    db.from('sanctions_pro').select('*').eq('pro_id', id).maybeSingle(),
    db.from('messages_bloques').select('categorie, contexte, contenu, created_at').eq('auteur_id', id).order('created_at', { ascending: false }).limit(10),
    db.from('portefeuilles').select('solde').eq('pro_id', id).maybeSingle()
  ]);
  if (p.error || !p.data) return erreurEcran(p.error || new Error('Compte introuvable.'));
  const c = p.data;
  window._admPhotos = gal.data || [];
  const avis = av.data || [];
  const moy = avis.length ? (avis.reduce((s, a) => s + a.note, 0) / avis.length).toFixed(1).replace('.', ',') : null;
  const suspendu = sanc.data && sanc.data.suspendu_jusqu && new Date(sanc.data.suspendu_jusqu) > new Date();
  const ligne = (t, v) => v ? `<p class="doux" style="font-size:.85rem"><b style="color:var(--blanc)">${t} :</b> ${v}</p>` : '';
  afficher(`
    <button class="lien" style="margin:0 0 12px" onclick="admComptes()">← Comptes</button>
    <div style="display:flex;gap:14px;align-items:center">
      ${typeof avatarHtml === 'function' ? avatarHtml(c.photo_url, c.nom, true) : ''}
      <div><h2 style="margin:0">${esc(c.nom || 'Sans nom')}</h2>
        <p class="doux">${c.role === 'pro' ? 'Pro' : c.role === 'admin' ? 'Administrateur' : c.role === 'equipe' ? 'Équipe Mouss' : 'Cliente / client'} · ${c.actif ? '<span class="vert">actif</span>' : '<span class="rouge">désactivé</span>'}${suspendu ? ' · <span class="rouge">suspendu</span>' : ''}</p></div>
    </div>
    ${c.photo_attente ? `<div class="carte" style="border-left-color:var(--orange)"><p class="doux">⏳ Photo de profil en attente :</p>
      <img class="avatar" src="${esc(c.photo_attente)}" onclick="voirPhoto('${esc(c.photo_attente)}')">
      <div class="actions"><button class="btn" onclick="admModererAvatar('${c.id}', true).then(() => admProfil('${c.id}'))">✓ Valider</button>
      <button class="btn contour" style="border-color:var(--rouge);color:var(--rouge)" onclick="admModererAvatar('${c.id}', false).then(() => admProfil('${c.id}'))">✕ Refuser</button></div></div>` : ''}
    <div class="carte">
      ${ligne('Inscrit le', dateFr(c.created_at))}
      ${ligne('Téléphone', `<span id="telAdm">${esc(c.telephone || '')}</span>`)}
      ${ligne('Adresse', esc([c.adresse, [c.code_postal, c.ville].filter(Boolean).join(' ')].filter(Boolean).join(', ')))}
      ${ligne('Pays', esc(c.pays || ''))}
      ${ligne('Univers', esc((c.univers || []).join(', ')))}
      ${ligne('Présentation', esc(c.bio || ''))}
      ${ligne('Rendez-vous', `${rdvC.count || 0} comme cliente · ${rdvP.count || 0} comme pro`)}
      ${pm.data ? ligne('Porte-monnaie', fmtPrix(pm.data.solde, c.devise || 'EUR')) : ''}
      ${moy ? ligne('Note', `${moy} / 5 (${avis.length} avis récents)`) : ''}
      ${c.code_parrain ? ligne('Code parrainage', esc(c.code_parrain)) : ''}
    </div>
    <div class="actions">
      <button class="btn contour" onclick="admEcrire('${c.id}')">✉ Écrire</button>
      ${c.role !== 'admin' ? `<button class="btn contour" style="${c.actif ? 'border-color:var(--rouge);color:var(--rouge)' : ''}" onclick="admBasculerActif('${c.id}', ${!c.actif})">${c.actif ? 'Désactiver' : 'Réactiver'}</button>` : ''}
    </div>
    ${(gal.data || []).length ? `<div class="sous">Photos (${gal.data.length})</div>` + gal.data.map(g => `
      <div class="ligne">
        <img src="${esc(g.url_mini || g.url)}" style="width:64px;height:64px;object-fit:cover" onclick="voirPhoto('${esc(g.url)}')">
        <span class="nom fourchette">${g.statut === 'en_attente' ? '⏳ en attente' : '✓ publiée'}${g.score_nsfw != null ? ' · risque ' + Math.round(g.score_nsfw * 100) + ' %' : ''}</span>
        ${g.statut === 'en_attente' ? `<button class="lien" style="margin:0" onclick="admModererPhoto(${g.id}, true)">Valider</button>` : ''}
        <button class="lien" style="margin:0;color:var(--rouge)" onclick="admModererPhoto(${g.id}, false)">Refuser</button>
      </div>`).join('') : ''}
    ${(bloq.data || []).length ? `<div class="sous">Textes bloqués (${bloq.data.length})</div>` + bloq.data.map(b => `
      <div class="avisCarte"><span class="rouge" style="font-size:.8rem">${esc(b.categorie)} · ${esc(b.contexte)} · ${dateFr(b.created_at)}</span>
        <p style="margin-top:4px;font-size:.85rem">${esc(b.contenu)}</p></div>`).join('') : ''}
    ${avis.length ? `<div class="sous">Avis reçus</div>` + avis.map(a => `
      <div class="avisCarte"><span class="etoiles">${etoiles(a.note)}</span>${a.masque ? ' <span class="fourchette">(masqué)</span>' : ''}
        ${a.commentaire ? `<p style="margin-top:4px">${esc(a.commentaire)}</p>` : ''}</div>`).join('') : ''}
    <div class="msg" id="msgPh"></div>`);
}
async function admBasculerActif(id, actif) {
  if (!confirm(actif ? 'Réactiver ce compte ?' : "Désactiver ce compte ? La personne ne pourra plus utiliser l'appli.")) return;
  const { error } = await db.rpc('changer_actif', { p_user: id, p_actif: actif });
  if (error) return alert(traduire(error));
  admProfil(id);
}

// ---------- Admin : modération ----------
async function admModeration() {
  chargement();
  const depuis = new Date(Date.now() - 14 * 86400000).toISOString();
  const [ph, av, inscrits, bloq, mots] = await Promise.all([
    db.from('galerie').select('id', { count: 'exact', head: true }).eq('statut', 'en_attente'),
    db.from('profiles').select('id', { count: 'exact', head: true }).not('photo_attente', 'is', null),
    db.from('profiles').select('id, nom, role, ville, created_at').gte('created_at', depuis).order('created_at', { ascending: false }).limit(40),
    db.from('messages_bloques').select('categorie, contexte, contenu, created_at, auteur_id, auteur:profiles(nom)').order('created_at', { ascending: false }).limit(50),
    db.from('mots_interdits').select('mot, categorie').order('categorie').order('mot')
  ]);
  const attente = (ph.count || 0) + (av.count || 0);
  const parCat = {};
  (mots.data || []).forEach(m => { (parCat[m.categorie] = parCat[m.categorie] || []).push(m.mot); });
  afficher(`
    <button class="lien" style="margin:0 0 12px" onclick="admTableau()">← Tableau</button>
    <h2>🧹 Modération</h2>
    <div class="carte choix" onclick="admPhotos()" style="${attente ? 'border-left-color:var(--orange)' : ''}">
      <h3>📷 Photos à valider : ${attente}</h3>
      <p class="doux" style="font-size:.85rem">Aucune photo n'est visible avant ta validation.</p>
    </div>

    <div class="sous">Nouvelles inscriptions (14 jours)</div>
    ${(inscrits.data || []).map(c => `
      <div class="ligne" style="cursor:pointer" onclick="admProfil('${c.id}')">
        <span class="nom">${esc(c.nom || 'Sans nom')}<br><span class="fourchette">${c.role === 'pro' ? 'Pro' : 'Cliente'}${c.ville ? ' · ' + esc(c.ville) : ''} · ${dateFr(c.created_at)}</span></span>
        <span class="prix" style="font-size:.85rem">Voir ›</span>
      </div>`).join('') || '<p class="doux">Aucune nouvelle inscription.</p>'}

    <div class="sous">Textes bloqués</div>
    <p class="fourchette">Ces textes n'ont jamais été livrés.</p>
    ${(bloq.data || []).map(b => `
      <div class="avisCarte" onclick="${b.auteur_id ? `admProfil('${b.auteur_id}')` : ''}" style="cursor:pointer">
        <span class="rouge" style="font-size:.8rem">${esc(b.categorie)} · ${esc(b.contexte)} · ${esc(b.auteur && b.auteur.nom || '—')} · ${dateFr(b.created_at)}</span>
        <p style="margin-top:4px;font-size:.85rem">${esc(b.contenu)}</p></div>`).join('') || '<p class="doux">Aucun texte bloqué ✓</p>'}

    <div class="sous">Mots et expressions interdits</div>
    <p class="fourchette">Détection automatique, même avec des fautes, des accents ou des chiffres à la place des lettres (« c0nnard »).</p>
    <div class="lienBox">
      <input id="motNouveau" placeholder="Mot ou expression">
      <select id="motCat" style="width:auto;margin:0">
        ${['insulte', 'racisme', 'haine', 'menace', 'sexuel', 'politique', 'arnaque'].map(c => `<option>${c}</option>`).join('')}
      </select>
      <button class="btn" onclick="admAjouterMot()">Ajouter</button>
    </div>
    <div class="msg" id="msgMot"></div>
    ${Object.entries(parCat).map(([cat, liste]) => `
      <details class="bloc"><summary>${esc(cat)} (${liste.length})</summary><div class="contenu">
        ${liste.map(m => `<span class="puce" style="display:inline-block;margin:3px">${esc(m)} <a style="color:var(--rouge);cursor:pointer" onclick="admRetirerMot(this.dataset.m)" data-m="${esc(m)}">✕</a></span>`).join('')}
      </div></details>`).join('')}`);
}
async function admAjouterMot() {
  const mot = $('motNouveau').value.trim().toLowerCase();
  if (mot.length < 2) return message('msgMot', 'Écris un mot (2 lettres minimum).');
  const { error } = await db.from('mots_interdits').insert({ mot, categorie: $('motCat').value });
  if (error) return message('msgMot', traduire(error));
  admModeration();
}
async function admRetirerMot(mot) {
  if (!confirm('Retirer « ' + mot + ' » de la liste ?')) return;
  const { error } = await db.from('mots_interdits').delete().eq('mot', mot);
  if (error) return alert(traduire(error));
  admModeration();
}

// ---------- Sécurité du porte-monnaie : mot de passe demandé toutes les 12 heures ----------
const VERROU_PM_HEURES = 12;
function pmDeverrouille() {
  try { return Date.now() - Number(localStorage.getItem('mouss-pm-ok-' + etat.profil.id) || 0) < VERROU_PM_HEURES * 3600000; } catch (e) { return false; }
}
if (typeof proPortefeuille === 'function') {
  const _proPortefeuilleBase = proPortefeuille;
  proPortefeuille = function () {
    if (pmDeverrouille()) return _proPortefeuilleBase.apply(this, arguments);
    afficher(`
      <button class="lien" style="margin:0 0 12px" onclick="proPlanning()">← Planning</button>
      <h2>🔒 Porte-monnaie</h2>
      <p class="doux">Pour ta sécurité, confirme ton mot de passe avant d'accéder à ton porte-monnaie.</p>
      <label>Mot de passe</label>
      <input type="password" id="pmMdp" autocomplete="current-password" onkeydown="if (event.key === 'Enter') pmVerifier()">
      <button class="btn" id="btnPm" onclick="pmVerifier()">Déverrouiller</button>
      <div class="msg" id="msgPm"></div>`);
    setTimeout(() => $('pmMdp') && $('pmMdp').focus(), 100);
    window._pmSuite = () => _proPortefeuilleBase();
  };
}
async function pmVerifier() {
  const mdp = $('pmMdp').value;
  if (!mdp) return message('msgPm', 'Écris ton mot de passe.');
  const b = $('btnPm');
  occupe(b, true, 'Vérification…');
  const { data: u } = await db.auth.getUser();
  const email = u && u.user && u.user.email;
  const { error } = await db.auth.signInWithPassword({ email, password: mdp });
  occupe(b, false, 'Déverrouiller');
  if (error) return message('msgPm', 'Mot de passe incorrect.');
  try { localStorage.setItem('mouss-pm-ok-' + etat.profil.id, String(Date.now())); } catch (e) {}
  if (window._pmSuite) window._pmSuite();
}

// ---------- Ma carte : prestations créées par le pro ----------
const PUBLICS_NOMS = { femme: 'Femme', homme: 'Homme', enfant: 'Enfant' };
const UNIVERS_NOMS = { afro: 'Afro', white: 'White', mixte: 'Mixte', ongles: 'Ongles', cils: 'Cils et sourcils', maquillage: 'Maquillage', barbier: 'Barbier', soins: 'Soins et bien-être', epilation: 'Épilation', henne: 'Henné et beauté orientale' };
function blocCreations() {
  setTimeout(chargerCreations, 0);
  return `
    <div class="sous">Mes créations</div>
    <p class="doux" style="font-size:.85rem">Une prestation qui n'est pas dans la liste ? Coiffure sud-africaine, nail art signature, création unique… Ajoute-la avec ton prix, ta durée, une description et une photo de tes réalisations.</p>
    <div id="mesCreations"><p class="doux">Chargement…</p></div>
    <button class="btn contour" onclick="proCreation()">＋ Créer une prestation</button>`;
}
async function chargerCreations() {
  const z = $('mesCreations');
  if (!z) return;
  const moi = etat.profil.id;
  const [cr, pp] = await Promise.all([
    db.from('prestations').select('*').eq('pro_id', moi).eq('actif', true).order('categorie'),
    db.from('pro_prestations').select('prestation_id, prix').eq('pro_id', moi)
  ]);
  window._creations = cr.data || [];
  const prix = {};
  (pp.data || []).forEach(x => { prix[x.prestation_id] = x.prix; });
  z.innerHTML = window._creations.length ? window._creations.map(c => `
    <div class="carte">
      <div style="display:flex;gap:12px;align-items:center">
        ${c.photo_url ? `<img src="${esc(c.photo_url)}" style="width:56px;height:56px;object-fit:cover">` : ''}
        <div style="flex:1"><h3>${esc(c.nom)}</h3>
          <p class="fourchette">${esc(c.categorie)} · ${PUBLICS_NOMS[c.public] || ''} · ${c.duree_minutes} min · ${fmtPrix(prix[c.id] != null ? prix[c.id] : c.prix_base)}</p></div>
      </div>
      <div class="actions">
        <button class="btn contour" onclick="proCreation(${c.id})">Modifier</button>
        <button class="btn contour" onclick="proOptions(${c.id})">Options</button>
        <button class="btn contour" onclick="proPhotoPrestation(${c.id}, ${esc(JSON.stringify(c.nom))})">📷 Photo</button>
        <button class="btn contour" style="border-color:var(--rouge);color:var(--rouge)" onclick="proSupprimerCreation(${c.id})">Retirer</button>
      </div>
    </div>`).join('') : '<p class="doux">Aucune création pour le moment.</p>';
}
async function proCreation(id) {
  chargement();
  const moi = etat.profil.id;
  const [cat, gal, pp] = await Promise.all([
    db.from('prestations').select('categorie').eq('actif', true),
    db.from('galerie').select('url, url_mini').eq('pro_id', moi).eq('statut', 'valide').order('created_at', { ascending: false }),
    id ? db.from('pro_prestations').select('prix').eq('pro_id', moi).eq('prestation_id', id).maybeSingle() : Promise.resolve({ data: null })
  ]);
  const c = id ? (window._creations || []).find(x => x.id === id) || {} : {};
  const cats = [...new Set((cat.data || []).map(x => x.categorie).filter(Boolean))].sort();
  const univ = (etat.profil.univers && etat.profil.univers.length ? etat.profil.univers : Object.keys(UNIVERS_NOMS));
  const prixActuel = pp.data && pp.data.prix != null ? pp.data.prix : (c.prix_base || '');
  afficher(`
    <button class="lien" style="margin:0 0 12px" onclick="proPrestations()">← Prestations</button>
    <h2>${id ? 'Modifier ma prestation' : 'Créer une prestation'}</h2>
    <label>Nom de la prestation</label>
    <input id="crNom" maxlength="80" placeholder="Ex : Coiffure zoulou, Box braids bohème…" value="${esc(c.nom || '')}">
    <label>Description (« En savoir plus » pour la cliente)</label>
    <textarea id="crDesc" rows="4" maxlength="600" placeholder="Ce qui est compris, la tenue, les conseils…">${esc(c.description || '')}</textarea>
    <div style="display:flex;gap:10px">
      <div style="flex:1"><label>Univers</label><select id="crUnivers">${univ.map(u => `<option value="${u}" ${c.univers === u ? 'selected' : ''}>${UNIVERS_NOMS[u] || u}</option>`).join('')}</select></div>
      <div style="flex:1"><label>Pour</label><select id="crPublic">${Object.entries(PUBLICS_NOMS).map(([k, v]) => `<option value="${k}" ${c.public === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
    </div>
    <label>Catégorie</label>
    <input id="crCat" list="crCats" maxlength="40" placeholder="Ex : Tresses, Coiffures africaines…" value="${esc(c.categorie || '')}">
    <datalist id="crCats">${cats.map(x => `<option value="${esc(x)}">`).join('')}</datalist>
    <div style="display:flex;gap:10px">
      <div style="flex:1"><label>Durée (minutes)</label><input type="number" id="crDuree" min="10" max="720" step="5" value="${c.duree_minutes || 60}"></div>
      <div style="flex:1"><label>Prix (${esc(maDevise ? maDevise() : 'EUR')})</label><input type="number" id="crPrix" min="1" max="5000" step="1" value="${prixActuel}"></div>
    </div>
    <label>Photo (choisie parmi tes réalisations validées)</label>
    ${(gal.data || []).length ? `<div class="miniGal">${gal.data.map(g => `
      <label style="position:relative;cursor:pointer"><input type="radio" name="crPhoto" value="${esc(g.url)}" ${c.photo_url === g.url ? 'checked' : ''} style="position:absolute;top:6px;left:6px;z-index:1;width:auto">
        <img src="${esc(g.url_mini || g.url)}" alt=""></label>`).join('')}</div>
      <label class="optFourn"><input type="radio" name="crPhoto" value="" ${c.photo_url ? '' : 'checked'}> Sans photo</label>`
      : `<p class="fourchette">Ajoute d'abord des photos dans « Mes photos » : une fois validées, tu pourras en choisir une ici.</p>`}
    <button class="btn" id="btnCr" onclick="proEnregistrerCreation(${id || 'null'})">${id ? 'Enregistrer' : 'Créer la prestation'}</button>
    <div class="msg" id="msgCr"></div>`);
}
async function proEnregistrerCreation(id) {
  const nom = $('crNom').value.trim(), cat = $('crCat').value.trim();
  const duree = Number($('crDuree').value), prix = Number($('crPrix').value);
  if (nom.length < 3) return message('msgCr', 'Donne un nom à ta prestation.');
  if (!cat) return message('msgCr', 'Choisis ou écris une catégorie.');
  if (!(duree >= 10 && duree <= 720)) return message('msgCr', 'Durée entre 10 et 720 minutes.');
  if (!(prix >= 1 && prix <= 5000)) return message('msgCr', 'Prix entre 1 et 5000.');
  const photo = (document.querySelector('input[name="crPhoto"]:checked') || {}).value || null;
  const ligne = {
    pro_id: etat.profil.id, nom, categorie: cat, description: $('crDesc').value.trim() || null,
    univers: $('crUnivers').value, public: $('crPublic').value, duree_minutes: duree, prix_base: prix,
    photo_url: photo, actif: true, selon_longueur: false, avec_couleur: false
  };
  const b = $('btnCr');
  occupe(b, true, 'Enregistrement…');
  const r = id
    ? await db.from('prestations').update(ligne).eq('id', id).select().single()
    : await db.from('prestations').insert({ ...ligne, ordre: 5000 }).select().single();
  if (r.error) { occupe(b, false, 'Enregistrer'); return message('msgCr', traduire(r.error)); }
  const pp = await db.from('pro_prestations').upsert({ pro_id: etat.profil.id, prestation_id: r.data.id, prix }, { onConflict: 'pro_id,prestation_id' });
  occupe(b, false, 'Enregistrer');
  if (pp.error) return message('msgCr', traduire(pp.error));
  if (!id) return proOptions(r.data.id, true);
  proPrestations();
}
async function proSupprimerCreation(id) {
  if (!confirm('Retirer cette prestation de ta carte ?')) return;
  await db.from('options_prestation').delete().eq('pro_id', etat.profil.id).eq('prestation_id', id);
  await db.from('pro_prestations').delete().eq('pro_id', etat.profil.id).eq('prestation_id', id);
  const d = await db.from('prestations').delete().eq('id', id);
  if (d.error) await db.from('prestations').update({ actif: false }).eq('id', id); // déjà réservée : on la masque
  chargerCreations();
}

// ---------- Options et suppléments d'une prestation ----------
async function proOptions(prestationId, nouvelle) {
  chargement();
  const [pr, op] = await Promise.all([
    db.from('prestations').select('nom').eq('id', prestationId).maybeSingle(),
    db.from('options_prestation').select('*').eq('pro_id', etat.profil.id).eq('prestation_id', prestationId).order('prix')
  ]);
  afficher(`
    <button class="lien" style="margin:0 0 12px" onclick="proPrestations()">← Prestations</button>
    <h2>Options · ${esc(pr.data ? pr.data.nom : '')}</h2>
    ${nouvelle ? '<p class="vert" style="font-size:.85rem">✓ Prestation créée. Ajoute des options si tu veux (facultatif).</p>' : ''}
    <p class="doux" style="font-size:.85rem">Suppléments que la cliente peut cocher en réservant : perles, mèches, démêlage, longueur spéciale… Ils s'ajoutent au prix total.</p>
    ${(op.data || []).map(o => `
      <div class="ligne"><span class="nom">${esc(o.nom)}</span><span class="prix">+${fmtPrix(o.prix)}</span>
        <button class="lien" style="margin:0;color:var(--rouge)" onclick="proRetirerOption(${o.id}, ${prestationId})">✕</button></div>`).join('') || '<p class="doux">Aucune option.</p>'}
    <div class="lienBox" style="margin-top:12px">
      <input id="opNom" maxlength="60" placeholder="Ex : Avec perles">
      <input type="number" id="opPrix" min="0" max="1000" step="1" placeholder="Prix" style="width:90px">
      <button class="btn" onclick="proAjouterOption(${prestationId})">Ajouter</button>
    </div>
    <div class="msg" id="msgOp"></div>
    <button class="btn contour" style="margin-top:16px" onclick="proPrestations()">Terminé</button>`);
}
async function proAjouterOption(prestationId) {
  const nom = $('opNom').value.trim(), prix = Number($('opPrix').value);
  if (nom.length < 2) return message('msgOp', "Donne un nom à l'option.");
  if (!(prix >= 0 && prix <= 1000)) return message('msgOp', 'Prix entre 0 et 1000.');
  const { error } = await db.from('options_prestation').insert({ pro_id: etat.profil.id, prestation_id: prestationId, nom, prix });
  if (error) return message('msgOp', traduire(error));
  proOptions(prestationId);
}
async function proRetirerOption(id, prestationId) {
  await db.from('options_prestation').delete().eq('id', id);
  proOptions(prestationId);
}

// =====================================================================
// Temps réel, notifications téléphone, paiement carte, agenda, admin global
// =====================================================================
const FONCTION_PUSH = 'quick-service';     // adresse réelle de la fonction « push » dans Supabase
const FONCTION_PAIEMENTS = (window.CONFIG && CONFIG.fonctionPaiements) || 'smart-responder'; // adresse réelle de la fonction « paiements » dans Supabase

async function appelFonction(nom, corps) {
  const { data, error } = await db.functions.invoke(nom, { body: corps });
  if (error) {
    let t = error.message;
    try { const j = await error.context.json(); if (j && j.erreur) t = j.erreur; } catch (e) {}
    throw new Error(t);
  }
  if (data && data.erreur) throw new Error(data.erreur);
  return data;
}

// ---------- Écrans mis à jour tout seuls ----------
let _ecran = null, _minuteurMaj = null;
['proPlanning', 'cliMesRdv', 'cliReserver', 'admTableau', 'admSuivi', 'admModeration', 'admPhotos', 'admStats', 'admReservations', 'admComptes', 'ecranNotifs']
  .forEach(nom => {
    if (typeof window[nom] !== 'function') return;
    const base = window[nom];
    window[nom] = function () { _ecran = { f: base, args: [...arguments] }; return base.apply(this, arguments); };
  });
function rafraichirEcran() {
  clearTimeout(_minuteurMaj);
  _minuteurMaj = setTimeout(() => {
    if (!_ecran || document.hidden || !etat.profil) return;
    const a = document.activeElement;
    if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && a.closest('#vue')) return; // ne pas effacer une saisie en cours
    try { _ecran.f.apply(null, _ecran.args); } catch (e) {}
  }, 700);
}
let _canalDirect = null;
function demarrerDirect() {
  if (_canalDirect) db.removeChannel(_canalDirect);
  const moi = etat.profil.id, role = etat.profil.role;
  let c = db.channel('direct-' + moi);
  const ecoute = (table, filtre) => {
    c = c.on('postgres_changes', filtre ? { event: '*', schema: 'public', table, filter: filtre } : { event: '*', schema: 'public', table }, rafraichirEcran);
  };
  if (roleAdmin(role)) { ecoute('reservations'); ecoute('galerie'); }
  else {
    ecoute('reservations', (role === 'pro' ? 'pro_id=eq.' : 'client_id=eq.') + moi);
    if (role === 'pro') ecoute('portefeuilles', 'pro_id=eq.' + moi);
  }
  ecoute('notifications', 'user_id=eq.' + moi);
  _canalDirect = c.subscribe();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) rafraichirEcran(); });
if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.type === 'notif-ouverte') rafraichirEcran(); });

// ---------- Notifications sur le téléphone (même appli fermée) ----------
function cleVersOctets(b64) {
  const p = '='.repeat((4 - b64.length % 4) % 4);
  const s = atob((b64 + p).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from([...s].map(ch => ch.charCodeAt(0)));
}
function pushPossible() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
async function abonnerPush() {
  if (!pushPossible()) return false;
  const reg = await navigator.serviceWorker.ready;
  const { cle } = await appelFonction(FONCTION_PUSH, { action: 'cle' });
  let abo = await reg.pushManager.getSubscription();
  if (!abo) abo = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: cleVersOctets(cle) });
  await appelFonction(FONCTION_PUSH, { action: 'abonner', abonnement: abo.toJSON() });
  return true;
}
async function activerNotifications() {
  try {
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') return alert("Notifications refusées. Tu peux les autoriser plus tard dans les réglages de ton téléphone.");
    await abonnerPush();
    const z = $('carteNotifs'); if (z) z.remove();
  } catch (e) { alert(traduire(e)); }
}
function carteNotifications() {
  if (!pushPossible() || Notification.permission !== 'default') return '';
  const ios = /iphone|ipad/i.test(navigator.userAgent);
  if (ios && !estInstallee()) return '';
  return `
    <div class="carte" id="carteNotifs" style="border-left-color:var(--vert)">
      <h3>🔔 Ne rate aucun rendez-vous</h3>
      <p class="doux" style="font-size:.85rem">Reçois tout de suite sur ton téléphone les nouvelles réservations, confirmations, messages et rappels, même appli fermée.</p>
      <button class="btn" onclick="activerNotifications()">Activer les notifications</button>
    </div>`;
}
function demarrerTempsReel() {
  try { demarrerDirect(); } catch (e) {}
  if (pushPossible() && Notification.permission === 'granted') abonnerPush().catch(() => {});
}
['espaceClient', 'espacePro', 'espaceAdmin'].forEach(nom => {
  if (typeof window[nom] !== 'function') return;
  const base = window[nom];
  window[nom] = function () { const r = base.apply(this, arguments); setTimeout(demarrerTempsReel, 500); return r; };
});

// ---------- Paiement par carte : compte du pro (Stripe Connect) ----------
function blocPaiementCarte() {
  setTimeout(async () => {
    const z = $('blocCarte');
    if (!z) return;
    const { data: c } = await db.from('comptes_stripe').select('paiements_ok, virements_ok, complet').eq('pro_id', etat.profil.id).maybeSingle();
    const { data: pr } = await db.from('profiles').select('paiements, wero').eq('id', etat.profil.id).maybeSingle();
    const choix = String((pr && pr.paiements) || 'especes').replace('les_deux', 'especes,carte').split(',');
    const actif = !!(c && c.paiements_ok);
    const coche = (v, txt, off) => `<label class="optFourn" style="${off ? 'opacity:.45' : ''}"><input type="checkbox" class="choixPaie" value="${v}" ${choix.includes(v) && !off ? 'checked' : ''} ${off ? 'disabled' : ''} onchange="choisirPaiements()"> ${txt}</label>`;
    z.innerHTML = `
      <h3>Comment tes clientes te paient</h3>
      <p class="doux" style="font-size:.85rem">Coche tout ce que tu acceptes. Ton choix s'affiche sur ta fiche et à la réservation.</p>
      ${coche('especes', '💶 Espèces, le jour du rendez-vous')}
      ${coche('wero', '📱 Wero / virement instantané, <b>sans formulaire</b>')}
      <div id="zoneWero" style="margin:4px 0 10px 28px;${choix.includes('wero') ? '' : 'display:none'}">
        <label style="font-size:.8rem">Ton numéro de téléphone (ou e-mail) Wero</label>
        <div style="display:flex;gap:8px">
          <input id="numWero" inputmode="tel" maxlength="60" placeholder="06 12 34 56 78" value="${esc((pr && pr.wero) || '')}">
          <button class="btn" style="margin:0;width:auto;padding:0 16px" onclick="enregistrerWero()">OK</button>
        </div>
        <p class="fourchette">L'argent arrive en quelques secondes sur ton compte, sans frais. Ton numéro n'est montré qu'à tes clientes confirmées, 3 h avant le rendez-vous. Active Wero dans l'appli de ta banque si ce n'est pas déjà fait.</p>
      </div>
      ${coche('carte', '💳 Carte bancaire' + (actif ? ' <span class="vert" style="font-size:.8rem">✓ activée</span>' : choix.includes('carte') ? ' <span class="orange" style="font-size:.8rem">⏳ vérification Stripe à terminer</span>' : ' <span class="doux" style="font-size:.8rem">(vérification Stripe de 2 min, une seule fois)</span>'))}
      <div id="msgPaie" class="msg"></div>
      ${actif ? `
        <p class="doux" style="font-size:.85rem;margin-top:10px">💳 Paiement par carte activé : l'argent est versé automatiquement sur ton compte.</p>
        <button class="btn contour" onclick="ouvrirTableauStripe()">Voir mon argent reçu par carte</button>`
      : `
        <p class="doux" style="font-size:.8rem;margin-top:10px">Pour la carte : comme sur Airbnb, la loi demande ton identité et ton IBAN une seule fois (2 minutes). Mouss ne voit jamais tes coordonnées bancaires. Frais Stripe d'environ 1,5 % + 0,25 € par paiement carte.</p>
        <button class="btn contour" onclick="ouvrirCompteStripe()">${c ? 'Terminer l\'activation de la carte' : 'Activer la carte bancaire'}</button>`}`;
  }, 0);
  return `<div class="carte" id="blocCarte"><p class="doux">Chargement…</p></div>`;
}
async function choisirPaiements() {
  const v = [...document.querySelectorAll('.choixPaie')].filter(x => x.checked).map(x => x.value);
  const zw = $('zoneWero'); if (zw) zw.style.display = v.includes('wero') ? '' : 'none';
  if (!v.length) { message('msgPaie', 'Coche au moins un moyen de paiement.'); return; }
  if (v.includes('wero') && !String(($('numWero') || {}).value || '').trim()) message('msgPaie', 'Indique ton numéro Wero puis appuie sur OK.');
  const { error } = await db.from('profiles').update({ paiements: v.join(',') }).eq('id', etat.profil.id);
  if (error) return alert(traduire(error));
  if (!v.includes('wero') || String(($('numWero') || {}).value || '').trim()) message('msgPaie', 'Enregistré ✓', true);
  // Carte cochée mais pas encore vérifiée : on ouvre tout de suite le formulaire Stripe
  if (v.includes('carte')) {
    const { data: c } = await db.from('comptes_stripe').select('paiements_ok').eq('pro_id', etat.profil.id).maybeSingle();
    if (!(c && c.paiements_ok) && confirm("Pour être payé par carte, Stripe doit vérifier ton identité et ton IBAN une seule fois (2 minutes).\n\nTes autres moyens de paiement restent actifs pendant ce temps.\n\nOuvrir le formulaire maintenant ?")) ouvrirCompteStripe();
  }
}
async function enregistrerWero() {
  const n = String($('numWero').value || '').trim();
  if (n && !/^[+\d\s.()-]{8,20}$/.test(n) && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(n)) return message('msgPaie', 'Numéro de téléphone ou e-mail invalide.');
  const { error } = await db.from('profiles').update({ wero: n || null }).eq('id', etat.profil.id);
  if (error) return alert(traduire(error));
  message('msgPaie', n ? 'Numéro Wero enregistré ✓' : 'Numéro Wero retiré.', true);
}
function ouvrirModale(html) {
  fermerModale();
  const f = document.createElement('div');
  f.id = 'modaleMouss';
  f.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:9999;display:flex;align-items:flex-end;justify-content:center';
  f.innerHTML = `<div class="carte" style="width:100%;max-width:520px;margin:0;max-height:90vh;overflow:auto;border-radius:18px 18px 0 0">
    <button class="btn contour" style="float:right;width:auto;margin:0;padding:4px 12px" onclick="fermerModale()">✕</button>${html}</div>`;
  f.addEventListener('click', e => { if (e.target === f) fermerModale(); });
  document.body.appendChild(f);
}
function fermerModale() { const f = document.getElementById('modaleMouss'); if (f) f.remove(); }
// Paiement Wero : la cliente voit le numéro du pro, paie depuis sa banque, puis dit « J'ai payé »
async function payerWero(id) {
  const { data: w, error } = await db.rpc('wero_du_rdv', { p_resa: id });
  if (error || !w) return alert(error ? traduire(error) : 'Paiement Wero indisponible pour ce rendez-vous.');
  if (!w.numero) {
    const h = w.disponible_le ? new Date(w.disponible_le) : null;
    return alert(h && h > new Date() ? `📱 Le numéro Wero de ton coiffeur s'affichera 3 h avant le rendez-vous (${h.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} le ${h.toLocaleDateString('fr-FR')}).` : 'Numéro Wero indisponible : écris à ton coiffeur par message.');
  }
  ouvrirModale(`
    <h2>📱 Payer avec Wero</h2>
    <p class="doux">Montant : <b style="color:var(--or)">${fmtPrix(w.prix, w.devise)}</b> à ${esc(w.nom || 'ton coiffeur')}</p>
    <ol class="doux" style="font-size:.9rem;line-height:1.8;margin:10px 0 10px 18px">
      <li>Ouvre l'appli de <b>ta banque</b> → <b>Wero</b> (ou virement instantané)</li>
      <li>Envoie le montant à ce numéro :</li>
    </ol>
    <div style="display:flex;gap:8px;align-items:center"><input id="numWeroCli" readonly value="${esc(w.numero)}" style="font-size:1.1rem">
      <button class="btn" style="margin:0;width:auto;padding:0 14px" onclick="navigator.clipboard && navigator.clipboard.writeText($('numWeroCli').value); this.textContent='Copié ✓'">Copier</button></div>
    <button class="btn" style="margin-top:14px" onclick="declarerWero('${id}')">✓ J'ai payé</button>
    <p class="fourchette">L'argent va directement de ta banque à celle de ton coiffeur, sans frais. Il confirmera la réception.</p>`);
}
async function declarerWero(id) {
  const { error } = await db.rpc('declarer_paiement_wero', { p_resa: id });
  if (error) return alert(traduire(error));
  fermerModale();
  alert('Merci ! Ton coiffeur est prévenu.');
  if (typeof cliMesRdv === 'function') cliMesRdv();
}
// Appel : le numéro n'est donné que 3 h avant le rendez-vous ; avant, on passe par les messages
async function appelerRdv(id) {
  const { data: t, error } = await db.rpc('telephone_rdv', { p_resa: id });
  if (error) return alert(traduire(error));
  if (t && t.numero) { location.href = 'tel:' + String(t.numero).replace(/[^\d+]/g, ''); return; }
  const h = t && t.disponible_le ? new Date(t.disponible_le) : null;
  const quand = h ? h.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) + ' à ' + h.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '';
  const futur = h && h > new Date();
  alert(futur ? `📞 Le numéro s'affichera 3 h avant le rendez-vous (${quand}).\n\nEn attendant, écris par message 💬` : `📞 L'appel n'est plus disponible pour ce rendez-vous.\nÉcris par message 💬`);
  if (typeof ouvrirConversation === 'function') ouvrirConversation(id);
}
async function confirmerWero(id) {
  if (!confirm('Tu as bien reçu le paiement Wero sur ton compte ?')) return;
  const { error } = await db.rpc('confirmer_paiement_wero', { p_resa: id });
  if (error) return alert(traduire(error));
  if (typeof proPlanning === 'function') proPlanning();
}
async function ouvrirCompteStripe() {
  try { const { url } = await appelFonction(FONCTION_PAIEMENTS, { action: 'onboarding' }); location.href = url; }
  catch (e) { alert(traduire(e)); }
}
async function retraitInstantane() {
  if (!confirm("Virer maintenant tout ton argent disponible sur ta carte ou ton compte ? (frais Stripe d'environ 1 %)")) return;
  try {
    const d = await appelFonction(FONCTION_PAIEMENTS, { action: 'retrait_instantane' });
    alert(`⚡ Virement instantané de ${fmtPrix(d.montant, d.devise)} lancé : il arrive dans quelques minutes.`);
    ouvrirTableauStripe();
  } catch (e) { alert(traduire(e)); }
}

// Argent reçu par carte : solde et virements, affichés dans Mouss (pas de compte Stripe à gérer pour le pro)
async function ouvrirTableauStripe() {
  chargement();
  let d;
  try { d = await appelFonction(FONCTION_PAIEMENTS, { action: 'tableau' }); }
  catch (e) { return erreurEcran(e); }
  const somme = l => (l || []).map(x => fmtPrix(x.montant, x.devise)).join(' + ') || fmtPrix(0);
  const statuts = { paid: 'versé', pending: 'en cours', in_transit: 'en route vers ta banque', failed: 'échoué', canceled: 'annulé' };
  afficher(`
    <button class="lien" style="margin:0 0 12px" onclick="proPlanning()">← Planning</button>
    <h2>💳 Mon argent reçu par carte</h2>
    <div class="carte centre">
      <p class="doux">Disponible</p><p class="prix" style="font-size:2rem">${somme(d.disponible)}</p>
      <p class="fourchette">En cours d'arrivée : ${somme(d.en_attente)}</p>
    </div>
    <button class="btn" onclick="retraitInstantane()">⚡ Recevoir maintenant (virement instantané)</button>
    <p class="fourchette" style="margin-top:6px">Arrive en quelques minutes, même le week-end. Petits frais Stripe (environ 1 %) déduits du montant. Disponible si ta banque l'accepte.</p>
    <p class="doux" style="font-size:.85rem;margin-top:10px">Sinon, l'argent est versé <b>automatiquement et gratuitement</b> sur ton compte bancaire, en général sous 2 à 7 jours.</p>
    <div class="sous">Derniers virements</div>
    ${(d.virements || []).map(v => `<div class="ligne"><span class="nom">${new Date(v.date).toLocaleDateString('fr-FR')}<br><span class="fourchette">${statuts[v.statut] || v.statut}</span></span><span class="prix">${fmtPrix(v.montant, v.devise)}</span></div>`).join('') || '<p class="doux">Aucun virement pour le moment.</p>'}
    <button class="btn contour" style="margin-top:14px" onclick="ouvrirCompteStripe()">Modifier mon IBAN ou mes informations</button>`);
}
// Retour de Stripe (ouverture de compte ou paiement)
const _retourConnect = _params.get('connect');
const _retourPaiement = _params.get('paiement'), _resaPaiement = _params.get('resa');
async function traiterRetours() {
  if (_retourConnect && etat.profil.role === 'pro') {
    try { await appelFonction(FONCTION_PAIEMENTS, { action: 'statut' }); } catch (e) {}
    if (typeof proPlanning === 'function') proPlanning();
  }
  if (_retourPaiement && _resaPaiement && etat.profil.role === 'client') {
    let paye = false;
    if (_retourPaiement === 'ok') { try { paye = (await appelFonction(FONCTION_PAIEMENTS, { action: 'verifier', reservation: _resaPaiement })).paye; } catch (e) {} }
    activerMenu('rdv'); await cliMesRdv();
    alert(paye ? 'Paiement réussi ✓ Merci ! Ton pro est prévenu.' : 'Paiement non effectué. Tu peux réessayer depuis « Mes RDV » ou payer en espèces.');
  }
}
['espaceClient', 'espacePro'].forEach(nom => {
  if (typeof window[nom] !== 'function') return;
  const base = window[nom];
  window[nom] = function () { const r = base.apply(this, arguments); if (_retourConnect || _retourPaiement) setTimeout(traiterRetours, 800); return r; };
});
// Case « enregistrer ma carte » + encadré sécurité (paiement d'un RDV et recharge du porte-monnaie)
function blocCarteSecurite(id) {
  return `<label class="caseCarte"><input type="checkbox" id="${id}">
      <span>En cochant cette case, tu autorises Mouss à enregistrer cette carte chez Stripe, notre prestataire de paiement, pour faciliter le règlement de tes prochains paiements. Elle te sera proposée à chaque nouveau paiement et ne sera jamais débitée sans ton accord. Tu peux la retirer à tout moment sur la page de paiement.</span></label>
    <div class="secuCarte"><span class="bouclier">🛡️</span><div><b>SÉCURITÉ ET CONFIDENTIALITÉ</b>
      <p>Tous les paiements par carte sont sécurisés par Stripe (norme bancaire PCI-DSS, 3D Secure). Mouss ne voit et ne garde jamais ton numéro de carte. Tes informations personnelles restent confidentielles.</p></div></div>`;
}
(function () {
  const st = document.createElement('style');
  st.textContent = `.caseCarte{display:flex;gap:12px;align-items:flex-start;border:1px solid #444;border-radius:10px;padding:14px;margin:12px 0 10px;text-transform:none;letter-spacing:0;font-size:.85rem;line-height:1.5;color:var(--creme);cursor:pointer}
.caseCarte input{width:22px;height:22px;flex:0 0 22px;margin:2px 0 0;accent-color:var(--or)}
.secuCarte{display:flex;gap:12px;align-items:flex-start;background:rgba(201,164,76,.1);border:1px solid rgba(201,164,76,.45);border-radius:10px;padding:14px;margin:0 0 12px}
.secuCarte .bouclier{font-size:1.8rem;line-height:1}
.secuCarte b{color:var(--or);font-size:.85rem;letter-spacing:.04em}
.secuCarte p{margin:6px 0 0;font-size:.82rem;line-height:1.5;color:var(--creme)}`;
  document.head.appendChild(st);
})();
function payerRdv(id, prix, devise) {
  ouvrirModale(`<h3>💳 Payer par carte</h3>
    ${prix != null ? `<p style="font-size:1.4rem;color:var(--or);margin:8px 0 0">${fmtPrix(prix, devise)}</p>` : ''}
    <p class="doux" style="font-size:.85rem">Le paiement va directement à ton pro, sur une page sécurisée.</p>
    ${blocCarteSecurite('enrCarteRdv')}
    <button class="btn" id="btnPayerCarte" onclick="lancerPaiementRdv('${id}')">Continuer vers le paiement sécurisé</button>`);
}
async function lancerPaiementRdv(id) {
  const b = document.getElementById('btnPayerCarte');
  const enregistrer = !!(document.getElementById('enrCarteRdv') || {}).checked;
  if (b) { b.disabled = true; b.textContent = 'Ouverture du paiement sécurisé…'; }
  try { const { url } = await appelFonction(FONCTION_PAIEMENTS, { action: 'payer', reservation: id, enregistrer }); location.href = url; }
  catch (e) { if (b) { b.disabled = false; b.textContent = 'Continuer vers le paiement sécurisé'; } alert(traduire(e)); }
}
function rembourserSiPaye(id) { appelFonction(FONCTION_PAIEMENTS, { action: 'rembourser', reservation: id }).catch(() => {}); }
function verifierPaiementsEnAttente(rdvs) {
  (rdvs || []).filter(r => r.paiement_statut === 'a_payer' && r.paiement_session)
    .forEach(r => appelFonction(FONCTION_PAIEMENTS, { action: 'verifier', reservation: r.id }).then(d => { if (d && d.paye) rafraichirEcran(); }).catch(() => {}));
}

// ---------- « Je suis en route » ----------
function boutonEnRoute(r) {
  if (r.lieu === 'salon' || r.statut !== 'confirmee' || r.en_route_le || r.arrivee_le) return '';
  const t = new Date(r.debut).getTime() - Date.now();
  if (t > 3 * 3600000 || t < -3600000) return '';
  return `<button class="btn contour" onclick="proEnRoute('${r.id}')">🚗 Je suis en route</button>`;
}
async function proEnRoute(id) {
  const min = prompt("Dans combien de minutes environ arrives-tu ? (laisse vide si tu ne sais pas)", '20');
  if (min === null) return;
  const { error } = await db.rpc('pro_en_route', { p_reservation: id, p_minutes: Number(min) > 0 ? Math.round(Number(min)) : null });
  if (error) return alert(traduire(error));
  message('m-' + id, 'La cliente est prévenue que tu es en route ✓', true);
}

// ---------- Ajouter à mon agenda (.ics) ----------
function ajouterAgenda(titre, debut, fin, lieu) {
  const f = d => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mouss//FR', 'BEGIN:VEVENT',
    'UID:' + Date.now() + '@mouss', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(debut), 'DTEND:' + f(fin),
    'SUMMARY:' + String(titre).replace(/[,;\n]/g, ' '), 'LOCATION:' + String(lieu || '').replace(/[,;\n]/g, ' '),
    'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:Rendez-vous Mouss', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = 'rendez-vous-mouss.ics';
  document.body.appendChild(a); a.click(); a.remove();
}
function boutonAgenda(r, titre) {
  if (!['confirmee', 'en_attente'].includes(r.statut) || new Date(r.debut) < new Date()) return '';
  window._agenda = window._agenda || {};
  window._agenda[r.id] = [titre, r.debut, r.fin, [r.adresse, r.ville].filter(Boolean).join(' ')];
  return `<button class="btn contour" onclick="ajouterAgenda(...window._agenda['${r.id}'])">📅 Ajouter à mon agenda</button>`;
}

// ---------- Inspirations (dernières réalisations des pros) ----------
async function afficherInspirations() {
  const z = $('inspirations');
  if (!z) return;
  const { data } = await db.rpc('vitrine_photos');
  if (!data || !data.length || !$('inspirations')) return;
  $('inspirations').innerHTML = `<div class="sous">✨ Inspirations</div><div class="miniGal">${data.map(p =>
    `<img src="${esc(p.url_mini || p.url)}" alt="" loading="lazy" onclick="${p.lien ? `ficheProPublique('${esc(p.lien)}', true)` : `voirPhoto('${esc(p.url)}')`}">`).join('')}</div>`;
}

// ---------- Admin : toutes les réservations ----------
async function admReservations(filtre) {
  chargement();
  filtre = filtre || window._admFiltreResa || 'tous';
  window._admFiltreResa = filtre;
  let q = db.from('reservations')
    .select('id, debut, statut, prix, devise, mode_paiement, paiement_statut, annule_par, fraude_suspectee, pro:profiles!reservations_pro_id_fkey(nom), client:profiles!reservations_client_id_fkey(nom), prestation:prestations(nom)')
    .order('debut', { ascending: false }).limit(150);
  if (filtre !== 'tous') q = q.eq('statut', filtre);
  const { data, error } = await q;
  if (error) return erreurEcran(error);
  const recherche = (window._admRecherche || '').toLowerCase();
  const liste = (data || []).filter(r => !recherche || [r.pro && r.pro.nom, r.client && r.client.nom, r.prestation && r.prestation.nom].join(' ').toLowerCase().includes(recherche));
  const noms = { tous: 'Tous', en_attente: 'En attente', confirmee: 'Confirmés', terminee: 'Terminés', annulee: 'Annulés' };
  afficher(`
    <button class="lien" style="margin:0 0 12px" onclick="admTableau()">← Tableau</button>
    <h2>📋 Toutes les réservations</h2>
    <div class="filtres">${Object.entries(noms).map(([k, v]) => `<button class="puce ${filtre === k ? 'on' : ''}" onclick="admReservations('${k}')">${v}</button>`).join('')}</div>
    <input placeholder="🔍 Chercher une cliente, un pro, une prestation" value="${esc(window._admRecherche || '')}" onchange="window._admRecherche = this.value; admReservations()">
    ${liste.map(r => `
      <div class="carte choix" onclick="admReservation('${r.id}')" style="${r.fraude_suspectee ? 'border-left-color:var(--rouge)' : ''}">
        <div style="display:flex;justify-content:space-between;gap:8px"><h3>${esc(r.prestation && r.prestation.nom || 'Formule')}</h3><span class="prix">${fmtPrix(r.prix, r.devise)}</span></div>
        <p class="doux" style="font-size:.85rem;text-transform:capitalize">${fmtJour(r.debut)} à ${fmtHeure(r.debut)}</p>
        <p class="doux" style="font-size:.85rem">${esc(r.client && r.client.nom || '—')} → ${esc(r.pro && r.pro.nom || '—')} · ${ADM_STATUTS[r.statut] || r.statut}${r.mode_paiement === 'carte' ? ' · 💳 ' + (r.paiement_statut === 'paye' ? 'payé' : r.paiement_statut === 'rembourse' ? 'remboursé' : 'à payer') : r.mode_paiement === 'wero' ? ' · 📱 Wero ' + (r.paiement_statut === 'paye' ? 'reçu' : r.paiement_statut === 'declare' ? 'envoyé' : 'à payer') : ' · espèces'}</p>
      </div>`).join('') || '<p class="doux">Aucune réservation.</p>'}`);
}
async function admReservation(id) {
  chargement();
  const [r, msgs] = await Promise.all([
    db.from('reservations').select('*, pro:profiles!reservations_pro_id_fkey(id, nom, telephone), client:profiles!reservations_client_id_fkey(id, nom, telephone), prestation:prestations(nom), formule:formules(nom)').eq('id', id).maybeSingle(),
    db.from('messages').select('auteur_id, contenu, created_at').eq('reservation_id', id).order('created_at')
  ]);
  if (r.error || !r.data) return erreurEcran(r.error || new Error('Introuvable'));
  db.rpc('journaliser', { p_action: 'consultation réservation', p_cible: id }).then(() => {}, () => {});
  const x = r.data, dv = x.devise;
  const l = (t, v) => v != null && v !== '' ? `<div><span>${t}</span><span>${v}</span></div>` : '';
  afficher(`
    <button class="lien" style="margin:0 0 12px" onclick="admReservations()">← Réservations</button>
    <h2>${esc(x.formule ? '✦ ' + x.formule.nom : x.prestation ? x.prestation.nom : 'Rendez-vous')}</h2>
    <p class="doux" style="text-transform:capitalize">${fmtJour(x.debut)} · ${fmtHeure(x.debut)} – ${fmtHeure(x.fin)} · ${ADM_STATUTS[x.statut] || x.statut}</p>
    <div class="carte">
      <p class="doux"><b style="color:var(--blanc)">Cliente :</b> <a class="lien" style="margin:0" onclick="admProfil('${x.client && x.client.id}')">${esc(x.client && x.client.nom || '—')}</a> ${x.client && x.client.telephone ? '· ' + esc(x.client.telephone) : ''}</p>
      <p class="doux"><b style="color:var(--blanc)">Pro :</b> <a class="lien" style="margin:0" onclick="admProfil('${x.pro && x.pro.id}')">${esc(x.pro && x.pro.nom || '—')}</a> ${x.pro && x.pro.telephone ? '· ' + esc(x.pro.telephone) : ''}</p>
      <p class="doux"><b style="color:var(--blanc)">Adresse :</b> ${esc([x.adresse, x.ville].filter(Boolean).join(', '))}</p>
      ${x.note ? `<p class="doux"><b style="color:var(--blanc)">Remarque :</b> ${esc(x.note)}</p>` : ''}
    </div>
    <div class="detailPrix">
      ${l('Prestation', x.prix_prestation != null ? fmtPrix(x.prix_prestation, dv) : null)}
      ${l('Déplacement', x.prix_deplacement != null ? fmtPrix(x.prix_deplacement, dv) : null)}
      ${l('Fournitures', Number(x.prix_fourniture) ? fmtPrix(x.prix_fourniture, dv) : null)}
      ${(x.options || []).map(o => l('Option : ' + esc(o.nom), fmtPrix(o.prix, dv))).join('')}
      <div style="color:var(--or);font-weight:600"><span>Total</span><span>${fmtPrix(x.prix, dv)}</span></div>
      ${l('Commission Mouss', x.commission_montant != null ? fmtPrix(x.commission_montant, dv) + (x.commission_retenue ? ' (gardée)' : x.commission_payee ? '' : ' (rendue)') : null)}
      ${l('Paiement', x.mode_paiement === 'carte' ? '💳 Carte · ' + (x.paiement_statut === 'paye' ? 'payé' : x.paiement_statut === 'rembourse' ? 'remboursé' : 'à payer') : x.mode_paiement === 'wero' ? '📱 Wero · ' + (x.paiement_statut === 'paye' ? 'reçu par le pro' : x.paiement_statut === 'declare' ? 'envoyé par la cliente' : 'à payer') : 'Espèces')}
      ${l('En route', x.en_route_le ? fmtHeure(x.en_route_le) : null)}
      ${l('Arrivée', x.arrivee_le ? fmtHeure(x.arrivee_le) + (x.arrivee_distance_m != null ? ' (à ' + x.arrivee_distance_m + ' m)' : '') : null)}
      ${l('Annulé par', x.annule_par ? x.annule_par + (x.motif_annulation ? ' · ' + esc(x.motif_annulation) : '') : null)}
      ${x.fraude_suspectee ? '<div class="rouge"><span>⚠ Fraude suspectée</span><span></span></div>' : ''}
    </div>
    <div class="sous">Conversation (${(msgs.data || []).length})</div>
    <p class="fourchette">Consultation enregistrée dans le journal (modération, litiges, fraude).</p>
    ${(msgs.data || []).map(m => `<div class="avisCarte"><span class="fourchette">${m.auteur_id === (x.pro && x.pro.id) ? 'Pro' : 'Cliente'} · ${new Date(m.created_at).toLocaleString('fr-FR')}</span><p style="margin-top:4px">${esc(m.contenu)}</p></div>`).join('') || '<p class="doux">Aucun message.</p>'}`);
}
async function admJournal() {
  chargement();
  const { data } = await db.from('journal_admin').select('*').order('created_at', { ascending: false }).limit(100);
  afficher(`<button class="lien" style="margin:0 0 12px" onclick="admTableau()">← Tableau</button>
    <h2>🗂 Journal des consultations</h2>
    ${(data || []).map(j => `<div class="ligne"><span class="nom">${esc(j.action)}<br><span class="fourchette">${esc(j.cible || '')} · ${new Date(j.created_at).toLocaleString('fr-FR')}</span></span></div>`).join('') || '<p class="doux">Vide.</p>'}`);
}

// ---------- Barre de recherche (prestations, créations des pros, pros) ----------
function sansAccents(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function barreRecherche() {
  return `
    <div style="margin:4px 0 16px">
      <input type="search" id="rechercheCli" placeholder="🔍 Que cherches-tu ? Box braids, locks, ongles, un pro…" oninput="rechercherClient(this.value)" autocomplete="off">
      <div id="resultatsRecherche"></div>
    </div>`;
}
let _minuteurRecherche = null;
function rechercherClient(q) {
  clearTimeout(_minuteurRecherche);
  _minuteurRecherche = setTimeout(() => lancerRecherche(q), 250);
}
async function lancerRecherche(q) {
  const z = $('resultatsRecherche');
  if (!z) return;
  const t = sansAccents(q).trim();
  if (t.length < 2) { z.innerHTML = ''; return; }
  const mots = t.split(/\s+/);
  const ok = txt => { const s = sansAccents(txt); return mots.every(m => s.includes(m)); };
  const cat = (_catalogue || []).filter(p => !p.pro_id && ok(p.nom + ' ' + (p.description || '') + ' ' + (p.categorie || ''))).slice(0, 12);
  const motif = '%' + q.trim().replace(/[%_,()]/g, ' ').split(/\s+/)[0] + '%';
  const [perso, pros] = await Promise.all([
    db.from('prestations').select('id, nom, categorie, pro_id, photo_url').not('pro_id', 'is', null).eq('actif', true).or(`nom.ilike.${motif},categorie.ilike.${motif},description.ilike.${motif}`).limit(10),
    db.from('pros_publics').select('id, nom, ville, photo_url').ilike('nom', motif).limit(8)
  ]);
  if (!$('resultatsRecherche') || sansAccents($('rechercheCli').value).trim() !== t) return;
  const persoOk = (perso.data || []).filter(p => ok(p.nom + ' ' + (p.categorie || '')));
  const html = [
    cat.length ? `<p class="fourchette" style="margin:10px 0 4px">Prestations</p>` + cat.map(p => `
      <div class="ligne" style="cursor:pointer" onclick="resa.univers='${p.univers}'; resa.public='${p.public}'; resa.proCible=null; cliChoisirPrestation(${p.id})">
        <span class="nom">${esc(p.nom)}<br><span class="fourchette">${esc(UNIVERS[p.univers] ? UNIVERS[p.univers].nom : p.univers)} · ${esc(PUBLICS[p.public] || '')} · ${esc(p.categorie || '')}</span></span><span class="prix">›</span>
      </div>`).join('') : '',
    persoOk.length ? `<p class="fourchette" style="margin:10px 0 4px">Créations des pros</p>` + persoOk.map(p => `
      <div class="ligne" style="cursor:pointer" onclick="cliReserverChez('${p.pro_id}', ${p.id})">
        ${p.photo_url ? `<img src="${esc(p.photo_url)}" style="width:40px;height:40px;object-fit:cover">` : ''}
        <span class="nom">${esc(p.nom)}<br><span class="fourchette">${esc(p.categorie || '')}</span></span><span class="prix">›</span>
      </div>`).join('') : '',
    (pros.data || []).length ? `<p class="fourchette" style="margin:10px 0 4px">Pros</p>` + pros.data.map(p => `
      <div class="ligne" style="cursor:pointer" onclick="ficheProPublique('${p.id}', true)">
        ${typeof avatarHtml === 'function' ? avatarHtml(p.photo_url, p.nom) : ''}
        <span class="nom">${esc(p.nom || 'Pro Mouss')}<br><span class="fourchette">${esc(p.ville || '')}</span></span><span class="prix">›</span>
      </div>`).join('') : ''
  ].join('');
  z.innerHTML = html || `<p class="doux" style="margin-top:8px">Aucun résultat pour « ${esc(q)} ». Essaie un autre mot.</p>`;
}

// ---------- Performance : les images se chargent seulement quand elles arrivent à l'écran ----------
(function () {
  const base = window.afficher;
  if (typeof base !== 'function') return;
  window.afficher = function (html) {
    if (typeof html === 'string') html = html.replace(/<img(?![^>]*\bloading=)/g, '<img loading="lazy" decoding="async"');
    return base.apply(this, arguments.length > 1 ? [html, ...[].slice.call(arguments, 1)] : [html]);
  };
})();

// ---------- Phase test : bandeau « Version test » + réglage admin ----------
async function afficherBandeauTest() {
  try {
    const { data } = await db.from('reglages_app').select('phase_test, phase_test_fin').eq('id', 1).maybeSingle();
    const actif = data && data.phase_test && (!data.phase_test_fin || new Date(data.phase_test_fin + 'T23:59:59') >= new Date());
    let b = document.getElementById('bandeauTest');
    if (!actif) { if (b) b.remove(); return; }
    if (!b) {
      b = document.createElement('div');
      b.id = 'bandeauTest';
      b.style.cssText = 'background:linear-gradient(90deg,#8a6d2f,#c9a24d,#8a6d2f);color:#111;text-align:center;font-size:.78rem;letter-spacing:.08em;padding:5px 10px;font-weight:600';
      const ent = document.querySelector('header');
      if (ent && ent.parentNode) ent.parentNode.insertBefore(b, ent.nextSibling); else document.body.prepend(b);
    }
    const fin = data.phase_test_fin ? ' jusqu\'au ' + new Date(data.phase_test_fin).toLocaleDateString('fr-FR') : '';
    b.textContent = `✨ VERSION TEST · commission offerte aux pros${fin} · merci de vos retours !`;
  } catch (_) { /* jamais bloquant */ }
}
setTimeout(afficherBandeauTest, 1500);

async function admPhaseTest() {
  chargement();
  const { data } = await db.from('reglages_app').select('phase_test, phase_test_fin').eq('id', 1).maybeSingle();
  const d = data || { phase_test: false, phase_test_fin: null };
  afficher(`
    <a class="lien" onclick="admTableau()">← Admin</a>
    <h2>🧪 Phase test</h2>
    <p class="doux">Pendant la phase test, la commission est <b>offerte (0 %)</b> à tous les pros et un bandeau « Version test » s'affiche en haut de l'appli.</p>
    <div class="carte">
      <label class="optFourn"><input type="checkbox" id="ptActif" ${d.phase_test ? 'checked' : ''}> Phase test active</label>
      <label>Jusqu'au (vide = sans date de fin)</label>
      <input type="date" id="ptFin" value="${d.phase_test_fin || ''}">
      <button class="btn" onclick="admEnregistrerPhaseTest()">Enregistrer</button>
      <div id="msgPt" class="msg"></div>
    </div>
    <p class="fourchette">À la fin de la phase test, la commission normale (8 % ou selon les paliers) s'applique automatiquement aux nouveaux rendez-vous confirmés.</p>`);
}
async function admEnregistrerPhaseTest() {
  const { error } = await db.rpc('admin_phase_test', { p_actif: $('ptActif').checked, p_fin: $('ptFin').value || null });
  if (error) return message('msgPt', traduire(error));
  message('msgPt', 'Enregistré ✓', true);
  afficherBandeauTest();
}

// ---------- Reconnaissance des appareils (sécurité) ----------
// Chaque téléphone / ordinateur a un identifiant anonyme gardé sur l'appareil. Nouvel appareil = alerte au titulaire.
function idAppareil() {
  try {
    let id = localStorage.getItem('mouss-appareil');
    if (!id) {
      id = (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
      localStorage.setItem('mouss-appareil', id);
    }
    return id;
  } catch (e) { return 'sans-stockage'; }
}
async function libelleAppareil() {
  const p = typeof plateforme === 'function' ? plateforme() : { nom: 'Appareil', nav: '' };
  let modele = '';
  try {
    if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) {
      const h = await navigator.userAgentData.getHighEntropyValues(['model']);
      modele = (h.model || '').trim();
    }
  } catch (e) {}
  let nav = { chrome: 'Chrome', edge: 'Edge', firefox: 'Firefox', safari: 'Safari', samsung: 'Samsung Internet', autre: 'navigateur' }[p.nav] || '';
  try { if (navigator.brave && await navigator.brave.isBrave()) nav = 'Brave'; } catch (e) {}
  const appli = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) ? ' · appli installée' : '';
  const nom = p.nom.charAt(0).toUpperCase() + p.nom.slice(1);
  return [modele ? nom + ' ' + modele : nom, nav].filter(Boolean).join(' · ') + appli;
}
let _verifAppareilLe = 0;
async function verifierAppareil() {
  if (typeof db === 'undefined' || !db || !etat.profil || Date.now() - _verifAppareilLe < 60000) return;
  _verifAppareilLe = Date.now();
  try {
    const { data, error } = await db.rpc('signaler_appareil', { p_appareil: idAppareil(), p_libelle: await libelleAppareil() });
    if (error || !data) return;
    if (data.revoque) {
      alert('🔐 Cet appareil a été déconnecté de ton compte (depuis un autre appareil ou par l\'administrateur). Reconnecte-toi avec ton e-mail et ton mot de passe.');
      await db.auth.signOut();
    }
  } catch (e) { /* jamais bloquant */ }
}
// Vérifié aussi quand on revient sur l'appli et toutes les 10 minutes
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') verifierAppareil(); });
setInterval(verifierAppareil, 10 * 60 * 1000);

function listeAppareils(liste, pourAdmin) {
  const moi = idAppareil();
  return (liste || []).map(a => `
    <div class="ligne" style="align-items:center">
      <span class="nom">${/iphone|ipad|android/i.test(a.libelle || '') ? '📱' : '💻'} <b>${esc(a.libelle || 'Appareil')}</b>${!pourAdmin && a.appareil_id === moi ? ' <span class="vert" style="font-size:.75rem">· cet appareil</span>' : ''}
        <br><span class="fourchette">Dernière connexion : ${new Date(a.derniere_connexion).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })} · depuis le ${dateFr(a.premiere_connexion)}${a.revoque ? ' · <span class="rouge">déconnexion en cours</span>' : ''}</span></span>
      ${(pourAdmin || a.appareil_id !== moi) && !a.revoque ? `<button class="btn contour" style="width:auto;margin:0;padding:6px 10px;font-size:.65rem" onclick="revoquerAppareil('${a.id}', ${pourAdmin ? `'${a.user_id}'` : 'null'})">Déconnecter</button>` : ''}
    </div>`).join('') || '<p class="doux">Aucun appareil enregistré.</p>';
}
async function afficherMesAppareils() {
  const z = $('mesAppareils'); if (!z) return;
  const { data, error } = await db.from('appareils').select('*').eq('user_id', etat.profil.id).order('derniere_connexion', { ascending: false });
  if (error || !data) { z.innerHTML = ''; return; }
  z.innerHTML = `<div class="sous" style="margin-top:10px">📱 Mes appareils connectés (${data.length})</div>${listeAppareils(data, false)}
    <p class="fourchette">Tu reçois une alerte à chaque connexion depuis un nouvel appareil. Un appareil que tu ne reconnais pas ? Déconnecte-le et change ton mot de passe.</p>`;
}
async function revoquerAppareil(id, userAdmin) {
  if (!confirm('Déconnecter cet appareil ? La personne devra remettre l\'e-mail et le mot de passe du compte.')) return;
  const { error } = await db.rpc('revoquer_appareil', { p_id: id });
  if (error) return alert(traduire(error));
  alert('✓ Cet appareil sera déconnecté dès sa prochaine utilisation (au plus tard dans 10 minutes). Pense aussi à changer le mot de passe.');
  if (userAdmin) admProfil(userAdmin); else afficherMesAppareils();
}


// ---------- iPhone / iPad : Apple n'autorise pas de bouton « Installer », on guide pas à pas ----------
function guideInstallIOS(force) {
  const p = plateforme();
  if (p.os !== 'ios' || estInstallee()) return;
  try { if (!force && localStorage.getItem('mouss-guide-ios')) return; localStorage.setItem('mouss-guide-ios', '1'); } catch (e) {}
  if (typeof ouvrirModale !== 'function') return;
  const integre = navigateurIntegre();
  ouvrirModale(`
    <h2>📲 Installe Mouss sur ton ${p.nom}</h2>
    <p class="doux" style="margin-bottom:12px">Sur iPhone, Apple ne permet pas de bouton « Installer » : ça se fait en <b>3 gestes</b>, une seule fois.</p>
    ${integre ? `<div class="carte" style="border-left-color:var(--orange)"><b>D'abord :</b> touche <b>⋯</b> ou <b>↗</b> en haut ou en bas, puis <b>« Ouvrir dans Safari »</b>.</div>` : ''}
    <ol style="margin:0 0 12px 20px;line-height:2">
      <li>Touche <b>Partager</b> <span style="display:inline-block;border:1px solid var(--or);padding:0 6px">⬆︎</span> en bas de Safari <span class="doux">(ou dans le menu <b>⋯</b>)</span></li>
      <li>Fais défiler et touche <b>« Sur l'écran d'accueil »</b> <span style="display:inline-block;border:1px solid var(--or);padding:0 6px">＋</span></li>
      <li>Touche <b>Ajouter</b> en haut à droite</li>
    </ol>
    <p class="doux" style="font-size:.85rem">L'icône Mouss apparaît sur ton écran : l'appli s'ouvre en plein écran et tu peux recevoir les notifications.</p>
    <button class="btn" onclick="fermerModale()">J'ai compris</button>
    <p class="centre doux" style="font-size:1.6rem;margin-top:6px">⬇︎</p>`);
}
// Proposé automatiquement 2 secondes après l'arrivée sur la page (une seule fois par appareil)
// (plus d'ouverture automatique : le guide s'ouvre seulement avec le bouton « 📲 Installer » en haut)

// ---------- Déménagement : l'ancienne adresse GitHub envoie tout le monde sur moussbeauty.fr ----------
// Personne connectée : un code secret à usage unique (3 minutes) transfère sa connexion, sans retaper le mot de passe.
const NOUVELLE_ADRESSE = 'https://moussbeauty.fr/';
(async function demenagement() {
  const u = new URL(location.href);
  if (location.hostname === 'mouss1204.github.io') {
    document.body.insertAdjacentHTML('beforeend', `<div id="demenage" style="position:fixed;inset:0;z-index:99999;background:#111;color:#F3EBDD;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:30px">
      <p style="font-family:'Playfair Display',serif;font-size:2.4rem;color:#C9A44C;letter-spacing:.3em;margin:0">MOUSS</p>
      <p style="font-size:1.25rem;margin:22px 0 8px">✨ Mouss a déménagé !</p>
      <p style="color:#bbb;line-height:1.6">Notre nouvelle adresse : <b style="color:#C9A44C">moussbeauty.fr</b><br>On t'y emmène…</p></div>`);
    const params = new URLSearchParams(u.search);
    let dest = NOUVELLE_ADRESSE + (params.toString() ? '?' + params.toString() : '');
    try {
      const { data } = await db.auth.getSession();
      if (data && data.session) {
        const r = await appelFonction(FONCTION_PAIEMENTS, { action: 'transfert_creer' });
        if (r && r.code) { params.set('transfert', r.code); dest = NOUVELLE_ADRESSE + '?' + params.toString(); }
      }
    } catch (e) { /* pas grave : la personne se reconnectera */ }
    setTimeout(() => location.replace(dest), 1200);
    return;
  }
  const code = u.searchParams.get('transfert');
  if (!code) return;
  // Le code est effacé de l'adresse tout de suite : un lien copié ne sert à rien
  u.searchParams.delete('transfert');
  history.replaceState(null, '', u.pathname + (u.searchParams.toString() ? '?' + u.searchParams.toString() : ''));
  try {
    const { data: s } = await db.auth.getSession();
    if (s && s.session) return;  // déjà connecté ici
    const r = await appelFonction(FONCTION_PAIEMENTS, { action: 'transfert_echanger', code });
    const { error } = await db.auth.verifyOtp({ token_hash: r.token_hash, type: 'magiclink' });
    if (!error) setTimeout(() => alert("✨ Bienvenue sur moussbeauty.fr ! Tu es bien connecté(e).\n\nPense à réinstaller l'appli pour avoir la nouvelle icône."), 1500);
  } catch (e) { /* la personne se connecte normalement */ }
})();


// ---------- Bouton retour : celui du téléphone + un bouton ‹ en haut de l'écran (tous les appareils) ----------
function retourDansMouss() {
  if (document.getElementById('modaleMouss')) { fermerModale(); return true; }
  const vis = document.querySelector('.visionneuse'); if (vis) { vis.remove(); return true; }
  if (visiteurHorsAccueil()) { vitrine(); return true; }
  const b = [...document.querySelectorAll('#vue button.lien')].find(x => x.textContent.trim().startsWith('←'));
  if (b) { b.click(); return true; }
  const nav = document.getElementById('nav'), boutons = [...document.querySelectorAll('#navIn button')];
  if (nav && nav.style.display !== 'none' && boutons.length && !boutons[0].classList.contains('actif')) {
    // Revient à l'onglet visité juste avant (page par page), sinon à l'accueil
    const actuel = boutons.findIndex(x => x.classList.contains('actif'));
    let cible = 0;
    while (window._pileOnglets && _pileOnglets.length) { const i = _pileOnglets.pop(); if (i !== actuel && boutons[i]) { cible = i; break; } }
    window._retourOnglet = true; boutons[cible].click(); window._retourOnglet = false;
    return true;
  }
  return false;
}
window._pileOnglets = [];
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('#navIn button');
  if (!b || window._retourOnglet) return;
  const boutons = [...document.querySelectorAll('#navIn button')];
  const avant = boutons.findIndex(x => x.classList.contains('actif')), apres = boutons.indexOf(b);
  if (avant < 0 || avant === apres) return;
  if (apres === 0) { _pileOnglets = []; return; }          // retour manuel à l'accueil : on repart à zéro
  _pileOnglets.push(avant); if (_pileOnglets.length > 30) _pileOnglets.shift();
}, true);
// Visiteur sans compte sur un autre écran que l'accueil (connexion, inscription, fiche d'un pro…)
function visiteurHorsAccueil() {
  const v = document.getElementById('vue');
  return !!(typeof etat !== 'undefined' && !etat.session && typeof vitrine === 'function' && v && v.children.length && !v.querySelector('.vitrine') && !(typeof enRecuperation !== 'undefined' && enRecuperation));
}
function retourPossible() {
  if (document.getElementById('modaleMouss') || document.querySelector('.visionneuse')) return true;
  if (visiteurHorsAccueil()) return true;
  if ([...document.querySelectorAll('#vue button.lien')].some(x => x.textContent.trim().startsWith('←'))) return true;
  const nav = document.getElementById('nav'), boutons = document.querySelectorAll('#navIn button');
  return !!(nav && nav.style.display !== 'none' && boutons.length && !boutons[0].classList.contains('actif'));
}
(function () {
  const android = /Android/i.test(navigator.userAgent);
  if (android) document.documentElement.classList.add('android');
  const st = document.createElement('style');
  // Les petits liens « ← » dans les écrans sont remplacés : bouton retour du téléphone (Android) ou bouton ‹ en haut (autres)
  st.textContent = `.retourEcran{display:none!important}
#btnRetourHaut{display:none;width:38px;height:38px;flex:0 0 38px;margin-right:12px;border:1px solid rgba(201,164,76,.55);border-radius:50%;background:transparent;color:var(--or);font-size:1.6rem;line-height:1;padding:0 0 3px;cursor:pointer;font-family:inherit}
#btnRetourHaut.visible{display:inline-flex;align-items:center;justify-content:center}
header .marque{display:flex;align-items:center;min-width:0}
@media (max-width:420px){
  #btnInstaller{font-size:0!important;padding:5px 8px!important}
  #btnInstaller::before{content:'📲';font-size:1rem}
  #btnRetourHaut{width:32px;height:32px;flex-basis:32px;margin-right:8px;font-size:1.4rem}
  header .slogan{letter-spacing:.12em}
}`;
  document.head.appendChild(st);
  const haut = document.getElementById('btnRetourHaut');
  const majHaut = () => { if (haut) haut.classList.toggle('visible', retourPossible()); };
  const marquer = () => {
    document.querySelectorAll('#vue button.lien').forEach(b => {
      if (!b.classList.contains('retourEcran') && b.textContent.trim().startsWith('←')) b.classList.add('retourEcran');
    });
    majHaut();
  };
  if (haut) haut.addEventListener('click', () => { retourDansMouss(); setTimeout(majHaut, 50); });
  if (window.MutationObserver) {
    const obs = new MutationObserver(marquer);
    const v = document.getElementById('vue'); if (v) obs.observe(v, { childList: true, subtree: true });
    obs.observe(document.body, { childList: true }); // fenêtres (modale, visionneuse)
    const n = document.getElementById('navIn'); if (n) obs.observe(n, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  }
  marquer();

  // Bouton retour du téléphone : il fait « retour » dans Mouss au lieu de quitter.
  // Brave/Chrome ignorent les « marches » d'historique créées sans toucher l'écran :
  // on en crée donc une à CHAQUE toucher (jamais pendant un retour), et on garde le compte.
  if (!window.history || !history.pushState) return;
  const MAX = 40;
  let pile = 0, vidage = false, dernierToast = 0;
  function empiler() {
    if (pile >= MAX) return;
    try {
      history.pushState({ mouss: Date.now() }, ''); pile++;
      // une marche de sécurité en plus : à l'accueil, le retour affiche d'abord « Appuie encore… »
      if (pile === 1) { history.pushState({ mouss: Date.now() + 1 }, ''); pile++; }
    } catch (e) {}
  }
  function toastQuitter() {
    dernierToast = Date.now();
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = 'Appuie encore sur retour pour quitter Mouss';
    document.body.appendChild(t); setTimeout(() => t.remove(), 2500);
  }
  addEventListener('popstate', () => {
    if (vidage) { vidage = false; pile = 0; toastQuitter(); setTimeout(majHaut, 50); return; }
    if (pile > 0) pile--;
    if (retourDansMouss()) { setTimeout(majHaut, 50); return; }
    // Écran d'accueil : on vide les marches restantes, puis un 2e appui ferme Mouss
    if (pile > 0) { vidage = true; history.go(-pile); return; }
    toastQuitter();
  });
  addEventListener('pointerdown', empiler, true);
  addEventListener('keydown', e => { if (e.key !== 'Escape' && e.key !== 'Backspace') empiler(); }, true);

  // ⏻ Quitter Mouss : on essaie de fermer ; si le téléphone refuse, écran « À bientôt »
  // et toutes les marches sont retirées : le prochain appui sur retour ferme l'appli.
  window.quitterMouss = function () {
    if (!confirm('Quitter Mouss ?\n\nTu restes connecté : tu retrouveras tout en rouvrant l\'appli.')) return;
    try { window.close(); } catch (e) {}
    setTimeout(() => {
      if (window.closed) return;
      removeEventListener('pointerdown', empiler, true);
      const fin = () => {
        document.body.insertAdjacentHTML('beforeend', `<div id="ecranQuitter" style="position:fixed;inset:0;z-index:99999;background:#0b0b0b;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:30px">
          <p style="font-family:'Playfair Display',Georgia,serif;font-size:2.4rem;color:#C9A44C;letter-spacing:.3em;margin:0">MOUSS</p>
          <p style="color:#F3EBDD;font-size:1.2rem;margin:20px 0 6px">À bientôt ✨</p>
          <p style="color:#9a9a9a;line-height:1.6;max-width:320px">Appuie sur le bouton <b style="color:#C9A44C">retour ‹</b> ou <b style="color:#C9A44C">accueil</b> de ton téléphone pour fermer Mouss.</p>
          <button onclick="location.reload()" style="margin-top:26px;background:none;border:1px solid #C9A44C;color:#C9A44C;padding:12px 22px;letter-spacing:.15em;font-size:.8rem;cursor:pointer">REVENIR DANS MOUSS</button></div>`);
      };
      if (pile > 0) {
        // on remonte au tout début de l'historique, sans afficher « Appuie encore… »
        const n = pile; pile = 0; vidage = false;
        const stop = e => { e.stopImmediatePropagation(); removeEventListener('popstate', stop, true); fin(); };
        addEventListener('popstate', stop, true);
        history.go(-n);
      } else fin();
    }, 350);
  };
})();

// Bouton ⏻ dans la barre du haut quand Mouss est installée (appli sur l'écran d'accueil)
(function () {
  const installee = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  if (!installee) return;
  const sortie = document.getElementById('btnSortie');
  if (!sortie || document.getElementById('btnQuitter')) return;
  sortie.insertAdjacentHTML('beforebegin', `<button id="btnQuitter" type="button" onclick="quitterMouss()" title="Quitter Mouss" aria-label="Quitter Mouss"
    style="background:none;border:1px solid #444;color:var(--or);min-width:40px;height:36px;font-size:1.05rem;cursor:pointer">⏻</button>`);
})();


// ---------- Mesure d'audience anonyme (une ligne par appareil et par jour, sans nom ni IP) ----------
(function () {
  let id = null;
  try {
    id = localStorage.getItem('mouss-visiteur');
    if (!id) { id = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(36).padStart(2, '0')).join('').slice(0, 20); localStorage.setItem('mouss-visiteur', id); }
  } catch (e) { return; }
  // D'où vient la personne : lien de pro, Instagram, Google, flyer (?src=flyer)…
  const u = new URLSearchParams(location.search);
  let source = u.get('src') || u.get('utm_source') || (u.get('pro') ? 'lien pro' : '') || (u.get('parrain') || u.get('code') ? 'parrainage' : '');
  if (!source && document.referrer) {
    try { const h = new URL(document.referrer).hostname.replace(/^www\./, ''); if (!/moussbeauty\.fr$|github\.io$/.test(h)) source = h; } catch (e) {}
  }
  if (!source && (matchMedia('(display-mode: standalone)').matches || navigator.standalone)) source = 'appli installée';
  const appareil = typeof plateforme === 'function' ? plateforme().os : '';
  const noter = () => { try { db.rpc('noter_visite', { p_visiteur: id, p_source: source || null, p_appareil: appareil }).then(() => {}, () => {}); } catch (e) {} };
  setTimeout(noter, 4000);
  try { db.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_IN') setTimeout(noter, 1500); }); } catch (e) {}
})();

// ---------- Admin : historique jour par jour (visites, inscriptions, prestations) ----------
async function admHistorique(jours) {
  jours = jours || window._admHistJours || 30;
  window._admHistJours = jours;
  chargement();
  const { data, error } = await db.rpc('admin_historique', { p_jours: jours });
  if (error) return erreurEcran(error);
  const J = data.jours || [];
  const tot = k => J.reduce((t, x) => t + Number(x[k] || 0), 0);
  const tuile = (v, t) => `<div class="stat"><b>${v}</b><span>${t}</span></div>`;
  const nomsApp = { android: 'Android', ios: 'iPhone / iPad', windows: 'Windows', mac: 'Mac', chromeos: 'Chromebook', linux: 'Linux', '?': 'Autre' };
  const barre = (n, max) => `<span style="display:inline-block;height:8px;border-radius:4px;background:var(--or);width:${max ? Math.max(4, Math.round(n / max * 100)) : 0}%"></span>`;
  const maxSrc = Math.max(1, ...(data.sources || []).map(x => x.nb)), maxApp = Math.max(1, ...(data.appareils || []).map(x => x.nb));
  const jourFr = j => new Date(j + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
  afficher(`
    <button class="lien" style="margin:0 0 12px" onclick="admTableau()">← Tableau</button>
    <h2>📈 Historique</h2>
    <div class="filtres">${[7, 30, 90, 365].map(n => `<button class="puce ${jours === n ? 'on' : ''}" onclick="admHistorique(${n})">${n === 365 ? '1 an' : n + ' jours'}</button>`).join('')}</div>
    <div class="sous">Sur la période</div>
    <div class="stats">${tuile(tot('visiteurs'), 'Visites (appareils / jour)')}${tuile(tot('nouveaux'), 'Nouveaux visiteurs')}${tuile(tot('inscrits_clients'), 'Clientes inscrites')}${tuile(tot('inscrits_pros'), 'Pros inscrits')}</div>
    <div class="stats">${tuile(tot('rdv_crees'), 'Réservations faites')}${tuile(tot('rdv_termines'), 'Prestations terminées')}${tuile(fmtPrix(tot('ca'), 'EUR'), 'Montant des prestations')}${tuile(fmtPrix(tot('commissions'), 'EUR'), 'Commissions')}</div>
    <div class="carte choix" onclick="admReservations('terminee')" style="border-left-color:var(--or)">
      <h3>📋 Historique des prestations</h3><p class="doux">Chaque rendez-vous entre pro et cliente, avec prix, paiement et détail</p></div>
    <div class="sous">Jour par jour</div>
    <div style="overflow-x:auto"><table class="tabHist">
      <tr><th>Jour</th><th>👀 Visites</th><th>✨ Nouv.</th><th>✍ Clientes</th><th>✍ Pros</th><th>📅 Résa</th><th>✅ Faites</th><th>€</th></tr>
      ${J.map(x => `<tr${x.visiteurs || x.inscrits_clients || x.inscrits_pros || x.rdv_crees ? '' : ' class="vide"'}><td>${jourFr(x.jour)}</td><td>${x.visiteurs}</td><td>${x.nouveaux}</td><td>${x.inscrits_clients}</td><td>${x.inscrits_pros}</td><td>${x.rdv_crees}</td><td>${x.rdv_termines}</td><td>${Number(x.ca) ? fmtPrix(x.ca, 'EUR') : ''}</td></tr>`).join('')}
    </table></div>
    <div class="sous">D'où viennent les visiteurs</div>
    ${(data.sources || []).map(x => `<div class="ligne"><span class="nom">${esc(x.source === 'direct' ? 'Lien direct / tapé à la main' : x.source)}</span><span style="flex:1;margin:0 10px">${barre(x.nb, maxSrc)}</span><b>${x.nb}</b></div>`).join('') || '<p class="doux">Pas encore de visites enregistrées.</p>'}
    <p class="fourchette">Astuce : sur un flyer ou une pub, mets le lien moussbeauty.fr/?src=flyer (ou ?src=tiktok) pour savoir ce qui marche le mieux.</p>
    <div class="sous">Appareils</div>
    ${(data.appareils || []).map(x => `<div class="ligne"><span class="nom">${esc(nomsApp[x.appareil] || x.appareil)}</span><span style="flex:1;margin:0 10px">${barre(x.nb, maxApp)}</span><b>${x.nb}</b></div>`).join('') || '<p class="doux">—</p>'}
    <div class="sous">Dernières inscriptions (${(data.inscrits || []).length})</div>
    ${(data.inscrits || []).map(p => `<div class="ligne" style="cursor:pointer" onclick="admProfil('${p.id}')"><span class="nom">${p.role === 'pro' ? '💈' : p.role === 'admin' ? '👑' : p.role === 'equipe' ? '🛡' : '👤'} ${esc(p.nom || 'Sans nom')}${p.ville ? ' · ' + esc(p.ville) : ''}<br><span class="fourchette">${p.role === 'pro' ? 'Pro' : p.role === 'admin' ? 'Admin' : 'Cliente'} · ${new Date(p.created_at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</span></span><span class="or">›</span></div>`).join('') || '<p class="doux">Aucune inscription sur la période.</p>'}
    <p class="fourchette" style="margin-top:16px">Visites : mesure anonyme (un numéro au hasard par appareil, sans nom ni adresse IP), effacée après 13 mois.</p>`);
}
(function () {
  const st = document.createElement('style');
  st.textContent = `.tabHist{width:100%;border-collapse:collapse;font-size:.8rem;min-width:520px}
.tabHist th{color:var(--or);font-weight:500;text-align:right;padding:6px 5px;border-bottom:1px solid rgba(201,164,76,.3);white-space:nowrap}
.tabHist td{text-align:right;padding:6px 5px;border-bottom:1px solid rgba(255,255,255,.05);white-space:nowrap}
.tabHist th:first-child,.tabHist td:first-child{text-align:left}
.tabHist tr.vide td{color:var(--gris)}`;
  document.head.appendChild(st);
})();


// ---------- Bouton « 📲 Installer » en haut : facultatif, sur tous les appareils ----------
function guideInstallation() {
  const p = plateforme();
  if (p.os === 'ios') return guideInstallIOS(true);
  if (typeof ouvrirModale !== 'function') return alert(aideInstallation().replace(/<[^>]+>/g, ''));
  ouvrirModale(`<h2>📲 Ajouter Mouss à ton écran</h2>
    <p class="doux" style="margin-bottom:12px">C'est facultatif : Mouss marche aussi très bien dans le navigateur. Installée, elle s'ouvre en plein écran avec une icône, comme une appli.</p>
    <p style="line-height:1.7">${aideInstallation()}</p>
    <button class="btn" onclick="fermerModale()">J'ai compris</button>`);
}
(function () {
  const b = document.getElementById('btnInstaller');
  if (!b) return;
  b.textContent = '📲 Installer';
  b.title = 'Ajouter Mouss à ton écran d\'accueil';
  const maj = () => { b.style.display = estInstallee() ? 'none' : 'inline-block'; };
  // (posé après le script de la page, qui définit aussi un onclick)
  setTimeout(() => { b.onclick = installerDepuisHaut; }, 0);
  async function installerDepuisHaut() {
    if (typeof _invite !== 'undefined' && _invite) {
      try { _invite.prompt(); await _invite.userChoice; } catch (e) {}
      _invite = null; maj(); return;
    }
    guideInstallation();
  }
  maj();
  addEventListener('appinstalled', () => { b.style.display = 'none'; });
  addEventListener('beforeinstallprompt', () => setTimeout(maj, 0));
})();


// ---------- Écrire à un pro avant de réserver + voir ses disponibilités ----------
// Les numéros, e-mails et réseaux sociaux sont bloqués dans ces messages (vérifié par le serveur).
let _disc = null, _canalDisc = null;
async function ecrireAuPro(proId, nom, lien) {
  if (!etat.session || !etat.profil) {
    return ouvrirModale(`<h3 style="margin:0 0 6px">💬 Écrire à ${esc(nom || 'ce pro')}</h3>
      <p class="doux" style="margin-bottom:12px">Crée ton compte gratuit en 1 minute pour lui écrire et réserver.</p>
      <button class="btn" onclick="fermerModale(); vitrineInscription('client')">Créer mon compte</button>
      <button class="lien" onclick="fermerModale(); ecranConnexion('connexion')">J'ai déjà un compte · Se connecter</button>`);
  }
  const { data, error } = await db.rpc('ouvrir_discussion', { p_pro: proId });
  if (error) return alert(traduire(error));
  ouvrirDiscussion(data, { autre_id: proId, autre_nom: nom, autre_lien: lien, je_suis_pro: false });
}

async function ouvrirDiscussionAvec(autreId) {
  const { data } = await db.rpc('mes_discussions');
  const d = (data || []).find(x => x.autre_id === autreId);
  if (d) return ouvrirDiscussion(d.id, d);
  mesDiscussions();
}

async function ouvrirDiscussion(id, info) {
  if (!_disc || _disc.id !== id) chargement();
  _disc = Object.assign({ id }, info || (_disc && _disc.id === id ? _disc : {}));
  const moi = etat.profil.id;
  const { data: msgs, error } = await db.from('messages_directs').select('id, auteur_id, contenu, created_at').eq('discussion_id', id).order('created_at').limit(300);
  if (error) return erreurEcran(error);
  const d = _disc, nom = d.autre_nom || (d.je_suis_pro ? 'Cliente' : 'Pro');
  const fil = (msgs || []).map(m => `
    <div class="bulle ${m.auteur_id === moi ? 'moi' : 'lui'}">${esc(m.contenu).replace(/\n/g, '<br>')}
      <span class="heure">${fmtHeure(m.created_at)} · ${new Date(m.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</span></div>`).join('');
  afficher(`
    <button class="lien" style="margin:0 0 12px" onclick="fermerDiscussion()">← Mes messages</button>
    <div style="display:flex;gap:12px;align-items:center">
      ${typeof avatarHtml === 'function' ? avatarHtml(d.autre_photo, nom) : ''}
      <h2 style="margin:0">${esc(nom)}</h2>
    </div>
    ${d.je_suis_pro ? '' : `<div class="actions" style="margin:10px 0 0">
      <button class="btn contour" onclick="voirDisponibilites('${esc(d.autre_id)}', ${esc(JSON.stringify(nom))})">📅 Disponibilités</button>
      ${d.autre_lien ? `<button class="btn" onclick="fermerDiscussion(true); ficheProPublique('${esc(d.autre_lien)}', true)">Réserver</button>` : ''}
    </div>`}
    <p class="fourchette" style="margin-top:10px">🔒 Pour la sécurité de tous, les numéros, e-mails et réseaux sociaux ne passent pas. Le numéro du pro s'affiche après la réservation, 3 h avant le rendez-vous.</p>
    <div class="fil" id="fil">${fil || `<p class="doux centre" style="padding:20px 0">${d.je_suis_pro ? 'Aucun message.' : 'Pose ta question : prestation, tarif, disponibilité…'}</p>`}</div>
    <div class="envoi">
      <textarea id="dTexte" rows="2" maxlength="2000" placeholder="Écris ton message…"></textarea>
      <button class="btn" id="btnDisc" onclick="envoyerDiscussion()">➤</button>
    </div>
    <div class="msg" id="msgDisc"></div>`);
  const f = $('fil'); if (f && f.lastElementChild) f.lastElementChild.scrollIntoView({ block: 'end' });
  db.rpc('lire_discussion', { p_discussion: id }).then(() => {}, () => {});
  if (!_canalDisc || _canalDisc.topic !== 'realtime:disc-' + id) {
    if (_canalDisc) db.removeChannel(_canalDisc);
    _canalDisc = db.channel('disc-' + id)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages_directs', filter: 'discussion_id=eq.' + id },
        () => { if (_disc && _disc.id === id && $('dTexte')) ouvrirDiscussion(id); })
      .subscribe();
  }
}
function fermerDiscussion(sansListe) {
  if (_canalDisc) { db.removeChannel(_canalDisc); _canalDisc = null; }
  _disc = null;
  if (!sansListe) mesDiscussions();
}

async function envoyerDiscussion() {
  const t = $('dTexte').value.trim();
  if (!t || !_disc) return;
  const b = $('btnDisc');
  occupe(b, true);
  const { data, error } = await db.rpc('envoyer_message_direct', { p_discussion: _disc.id, p_texte: t });
  occupe(b, false);
  if (error) return message('msgDisc', traduire(error));
  if (data && data.erreur) return message('msgDisc', data.erreur);
  ouvrirDiscussion(_disc.id);
}

async function mesDiscussions() {
  if (_canalDisc) { db.removeChannel(_canalDisc); _canalDisc = null; }
  _disc = null;
  activerMenu(null);
  chargement();
  const { data, error } = await db.rpc('mes_discussions');
  if (error) return erreurEcran(error);
  window._discs = data || [];
  const estPro = etat.profil && etat.profil.role === 'pro';
  afficher(`
    <h2>💬 Mes messages</h2>
    <p class="doux" style="font-size:.85rem;margin-bottom:10px">${estPro ? 'Les questions des clientes avant leur réservation.' : 'Tes échanges avec les pros avant de réserver.'} Les messages d'un rendez-vous sont dans le rendez-vous.</p>
    ${window._discs.length ? window._discs.map((d, i) => `
      <div class="carte" style="cursor:pointer;display:flex;gap:12px;align-items:center" onclick="ouvrirDiscussion(window._discs[${i}].id, window._discs[${i}])">
        ${typeof avatarHtml === 'function' ? avatarHtml(d.autre_photo, d.autre_nom) : ''}
        <div style="flex:1;min-width:0"><h3 style="margin:0">${esc(d.autre_nom || '—')}</h3>
          <p class="doux" style="font-size:.85rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(d.dernier || '')}</p></div>
        ${Number(d.non_lus) ? `<span class="badge" style="background:var(--rouge);border-color:var(--rouge);color:#fff">${Number(d.non_lus)}</span>` : ''}
      </div>`).join('') : `<p class="doux">Aucun message pour le moment.${estPro ? '' : ' Ouvre la fiche d\'un pro et touche « 💬 Écrire ».'}</p>`}`);
}

// Disponibilités des 14 prochains jours (plages libres, jamais le détail des rendez-vous)
async function voirDisponibilites(proId, nom) {
  ouvrirModale('<p class="doux">Recherche des disponibilités…</p>');
  const { data, error } = await db.rpc('disponibilites_pro', { p_pro: proId, p_jours: 14 });
  if (!document.getElementById('modaleMouss')) return;
  if (error) return ouvrirModale(`<p class="msg err">${esc(traduire(error))}</p>`);
  const jours = data || [];
  const ligne = j => {
    const date = new Date(j.jour + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
    const det = j.statut === 'absent' ? '<span class="doux">En congé</span>'
      : j.statut === 'complet' ? '<span style="color:var(--rouge)">Complet</span>'
      : (j.plages || []).map(p => `<span style="color:var(--vert)">${esc(p[0])}–${esc(p[1])}</span>`).join(' · ');
    return `<div class="ligne" style="align-items:flex-start"><span class="nom" style="text-transform:capitalize;flex:0 0 92px"><b>${esc(date)}</b></span><span style="flex:1;font-size:.88rem">${det}</span></div>`;
  };
  ouvrirModale(`
    <h3 style="margin:0 0 4px">📅 Disponibilités de ${esc(nom || 'ce pro')}</h3>
    <p class="fourchette" style="margin-bottom:10px">Les 14 prochains jours. L'heure exacte se choisit au moment de réserver, selon la durée de la prestation.</p>
    ${jours.length ? jours.map(ligne).join('') : '<p class="doux">Pas encore d\'horaires renseignés. Écris-lui pour lui demander.</p>'}
    <button class="btn" style="margin-top:12px" onclick="fermerModale(); const z=document.querySelector('#vue .sous'); if (z) z.scrollIntoView({behavior:'smooth'})">Choisir une prestation</button>`);
}

// Notifications : « 💬 » ouvre la discussion, et un accès « Mes messages » en haut des notifications
if (typeof ICONES_NOTIF !== 'undefined') ICONES_NOTIF.discussion = '💬';
if (typeof allerNotif === 'function') {
  const _allerNotifBase = allerNotif;
  allerNotif = function (n) {
    if (n && n.type === 'discussion') { activerMenu(null); return n.cible_id ? ouvrirDiscussionAvec(n.cible_id) : mesDiscussions(); }
    return _allerNotifBase(n);
  };
}
if (typeof ecranNotifs === 'function') {
  const _ecranNotifsBase = ecranNotifs;
  ecranNotifs = async function () {
    await _ecranNotifsBase();
    const h = document.querySelector('#vue h2');
    if (!h) return;
    h.insertAdjacentHTML('afterend', `<button class="btn contour" id="btnMesMsg" onclick="mesDiscussions()">💬 Mes messages</button>`);
    const { data } = await db.rpc('mes_discussions');
    const n = (data || []).reduce((s, d) => s + Number(d.non_lus || 0), 0);
    const b = $('btnMesMsg'); if (b && n) b.textContent = `💬 Mes messages (${n} non lu${n > 1 ? 's' : ''})`;
  };
  const bc = document.getElementById('btnCloche'); if (bc) bc.onclick = ecranNotifs;
}



// ---------- ⚡ Réservation express : sans mot de passe (prénom, téléphone, e-mail + code reçu par e-mail) ----------
// Un compte cliente est créé en arrière-plan : rappels, messages et avis fonctionnent comme d'habitude.
let _express = {};
function lireExpress() { try { return JSON.parse(localStorage.getItem('mouss-express') || 'null'); } catch (e) { return null; } }
function effacerExpress() { try { localStorage.removeItem('mouss-express'); } catch (e) {} }
function reservationExpress(proId, prestationId, nomPresta) {
  _express = { pro: proId || null, prestation: prestationId || null, nom: nomPresta || '' };
  ouvrirModale(`
    <h3 style="margin:0 0 4px">⚡ Réservation express</h3>
    <p class="doux" style="font-size:.88rem;margin-bottom:6px">${nomPresta ? 'Pour <b style="color:var(--or)">' + esc(nomPresta) + '</b> · ' : ''}Pas de mot de passe : tu reçois un code par e-mail, et tu choisis ton créneau.</p>
    <form onsubmit="expressEnvoyerCode(event)">
      <label>Prénom et nom</label><input id="exNom" autocomplete="name" required maxlength="60">
      <label>Téléphone</label><input id="exTel" type="tel" autocomplete="tel" required maxlength="20">
      <label>E-mail</label><input id="exEmail" type="email" autocomplete="email" required>
      <label style="display:flex;gap:10px;align-items:flex-start;text-transform:none;letter-spacing:0;opacity:1;font-size:.88rem;margin-top:14px">
        <input type="checkbox" id="exCgu" required style="width:20px;height:20px;flex:none;accent-color:var(--or)">
        <span>J'accepte les <a href="conditions" target="_blank" style="color:var(--or)">conditions générales</a> de Mouss.</span></label>
      <button class="btn" id="btnEx">Recevoir mon code</button>
      <div class="msg" id="msgEx"></div>
    </form>
    <p class="fourchette centre">Déjà un compte ? <button class="lien" style="margin:0" onclick="fermerModale(); ecranConnexion('connexion')">Se connecter</button></p>`);
}
async function expressEnvoyerCode(e) {
  if (e) e.preventDefault();
  const nom = $('exNom').value.trim(), tel = $('exTel').value.trim(), email = $('exEmail').value.trim().toLowerCase();
  if (nom.length < 2) return message('msgEx', 'Indique ton prénom.');
  if (tel.replace(/\D/g, '').length < 8) return message('msgEx', 'Indique un numéro de téléphone valide.');
  if (!$('exCgu').checked) return message('msgEx', 'Accepte les conditions générales pour continuer.');
  const b = $('btnEx'); occupe(b, true, 'Envoi du code…');
  const langue = (typeof langueActuelle === 'function' && langueActuelle()) || (navigator.language || 'fr').slice(0, 2);
  const { error } = await db.auth.signInWithOtp({ email, options: {
    shouldCreateUser: true, emailRedirectTo: location.origin + '/',
    data: { nom, telephone: tel, pays: 'FR', langue: ['fr', 'en'].includes(langue) ? langue : 'fr', cgu_acceptees_le: new Date().toISOString(), express: true } } });
  occupe(b, false, 'Recevoir mon code');
  if (error) return message('msgEx', /rate|seconds|security/i.test(error.message || '') ? 'Patiente une minute avant de redemander un code.' : traduire(error));
  _express.email = email;
  try { localStorage.setItem('mouss-express', JSON.stringify({ pro: _express.pro, prestation: _express.prestation, le: Date.now() })); } catch (x) {}
  ouvrirCode(email);
}
function ouvrirCode(email) {
  _express.email = email;
  ouvrirModale(`
    <h3 style="margin:0 0 4px">📩 Ton code</h3>
    <p class="doux" style="font-size:.88rem">Un code vient d'être envoyé à <b>${esc(email)}</b>. Regarde aussi dans les spams.</p>
    <form onsubmit="expressValiderCode(event)">
      <input id="exCode" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="123456" required
        style="font-size:1.6rem;letter-spacing:.4em;text-align:center;margin-top:12px">
      <button class="btn" id="btnExCode">Valider</button>
      <div class="msg" id="msgExCode"></div>
    </form>
    <p class="fourchette centre">Pas reçu ? <button class="lien" style="margin:0" id="btnRenvoi" onclick="expressRenvoyer()" disabled>Renvoyer le code (60 s)</button></p>`);
  let n = 60; const t = setInterval(() => { const r = $('btnRenvoi'); if (!r) return clearInterval(t); n--; if (n <= 0) { clearInterval(t); r.disabled = false; r.textContent = 'Renvoyer le code'; } else r.textContent = `Renvoyer le code (${n} s)`; }, 1000);
}

async function expressRenvoyer() {
  const { error } = await db.auth.signInWithOtp({ email: _express.email, options: { shouldCreateUser: true } });
  message('msgExCode', error ? traduire(error) : 'Nouveau code envoyé ✓', !error);
}
async function expressValiderCode(e) {
  if (e) e.preventDefault();
  const code = $('exCode').value.replace(/\D/g, '');
  if (code.length < 6) return message('msgExCode', 'Le code contient 6 chiffres.');
  const b = $('btnExCode'); occupe(b, true, 'Vérification…');
  const { error } = await db.auth.verifyOtp({ email: _express.email, token: code, type: 'email' });
  occupe(b, false, 'Valider');
  if (error) return message('msgExCode', /expired|invalid/i.test(error.message || '') ? 'Code incorrect ou expiré. Vérifie le dernier e-mail reçu ou redemande un code.' : traduire(error));
  fermerModale();
  // La session s'ouvre : l'espace cliente se charge, puis on file vers la prestation choisie (voir cliReserver)
}
// À l'ouverture de l'espace cliente : si une réservation express est en cours, on va directement à la prestation
if (typeof cliReserver === 'function') {
  const _cliReserverBase = cliReserver;
  cliReserver = function () {
    const x = lireExpress();
    if (x && Date.now() - (x.le || 0) < 3 * 3600000) {
      effacerExpress();
      if (x.pro && x.prestation && typeof cliReserverChez === 'function') return cliReserverChez(x.pro, x.prestation);
    } else if (x) effacerExpress();
    return _cliReserverBase.apply(this, arguments);
  };
}

// ---------- Se reconnecter sans mot de passe : un code reçu par e-mail ----------
function connexionCode() {
  _express = {};
  ouvrirModale(`
    <h3 style="margin:0 0 4px">📩 Connexion avec un code</h3>
    <p class="doux" style="font-size:.88rem">Pas de mot de passe ? Entre ton e-mail : tu reçois un code pour te connecter.</p>
    <form onsubmit="connexionEnvoyerCode(event)">
      <label>E-mail</label><input id="ccEmail" type="email" autocomplete="email" required value="${esc(($('email') || {}).value || '')}">
      <button class="btn" id="btnCc">Recevoir mon code</button>
      <div class="msg" id="msgCc"></div>
    </form>`);
}
async function connexionEnvoyerCode(e) {
  if (e) e.preventDefault();
  const email = $('ccEmail').value.trim().toLowerCase();
  const b = $('btnCc'); occupe(b, true, 'Envoi du code…');
  const { error } = await db.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
  occupe(b, false, 'Recevoir mon code');
  if (error && /not found|signups not allowed|otp_disabled/i.test(error.message || '')) return message('msgCc', 'Aucun compte avec cet e-mail. Utilise la ⚡ réservation express pour en créer un.');
  if (error) return message('msgCc', /rate|seconds|security/i.test(error.message || '') ? 'Patiente une minute avant de redemander un code.' : traduire(error));
  ouvrirCode(email);
}
// Bouton sur l'écran de connexion
if (typeof ecranConnexion === 'function') {
  const _ecranConnexionAvecCode = ecranConnexion;
  ecranConnexion = function (onglet) {
    const r = _ecranConnexionAvecCode.apply(this, arguments);
    const f = document.querySelector('#vue form[onsubmit^="seConnecter"]');
    if (f && !$('btnCode')) f.insertAdjacentHTML('afterend', `<button class="btn contour" id="btnCode" style="margin-top:4px" onclick="connexionCode()">📩 Me connecter avec un code (sans mot de passe)</button>`);
    return r;
  };
}

// ---------- Profil : choisir ou changer son mot de passe ----------
function choisirMotDePasse() {
  ouvrirModale(`
    <h3 style="margin:0 0 4px">🔑 Mon mot de passe</h3>
    <p class="doux" style="font-size:.88rem">Choisis un mot de passe pour te connecter aussi avec ton e-mail et ton mot de passe.</p>
    <form onsubmit="enregistrerMotDePasse(event)">
      <label>Nouveau mot de passe (8 caractères minimum)</label><input type="password" id="mdpN1" autocomplete="new-password" minlength="8" required>
      <label>Confirme le mot de passe</label><input type="password" id="mdpN2" autocomplete="new-password" minlength="8" required>
      <button class="btn" id="btnMdpN">Enregistrer</button>
      <div class="msg" id="msgMdpN"></div>
    </form>`);
}
async function enregistrerMotDePasse(e) {
  if (e) e.preventDefault();
  const a = $('mdpN1').value, b2 = $('mdpN2').value;
  if (a.length < 8) return message('msgMdpN', '8 caractères minimum.');
  if (a !== b2) return message('msgMdpN', 'Les deux mots de passe ne sont pas identiques.');
  const b = $('btnMdpN'); occupe(b, true, 'Enregistrement…');
  const { error } = await db.auth.updateUser({ password: a, data: { express: null } });
  occupe(b, false, 'Enregistrer');
  if (error) return message('msgMdpN', /reauth|recent/i.test(error.message || '') ? 'Par sécurité, déconnecte-toi puis reconnecte-toi avec un code, et recommence.' : traduire(error));
  message('msgMdpN', 'Mot de passe enregistré ✓', true);
  setTimeout(fermerModale, 1200);
}
if (typeof ecranProfil === 'function') {
  const _ecranProfilBase = ecranProfil;
  ecranProfil = async function () {
    const r = await _ecranProfilBase.apply(this, arguments);
    const v = $('vue');
    if (v && !$('carteQuitter')) v.insertAdjacentHTML('beforeend', `<div class="carte" id="carteQuitter" style="margin-top:14px">
        <h3>⏻ Quitter l'application</h3>
        <p class="doux" style="font-size:.85rem">Ferme Mouss sans te déconnecter : tu retrouveras ton compte en la rouvrant.</p>
        <button class="btn contour" onclick="quitterMouss()">⏻ Quitter Mouss</button></div>`);
    if (v && !$('carteMdp') && etat.session) {
      const express = etat.session.user && etat.session.user.user_metadata && etat.session.user.user_metadata.express;
      v.insertAdjacentHTML('beforeend', `<div class="carte" id="carteMdp" style="margin-top:14px">
        <h3>🔑 Mot de passe</h3>
        <p class="doux" style="font-size:.85rem">${express ? 'Ton compte a été créé avec la réservation express. Choisis un mot de passe si tu veux aussi te connecter avec.' : 'Change ton mot de passe quand tu veux.'} Sinon, tu peux toujours te connecter avec un code reçu par e-mail.</p>
        <button class="btn contour" onclick="choisirMotDePasse()">${express ? 'Choisir mon mot de passe' : 'Changer mon mot de passe'}</button></div>`);
    }
    return r;
  };
}


// ---------- Écran d'arrivée : appareil déjà connu ou nouveau ----------
// Un appareil où quelqu'un s'est déjà connecté est retenu (aucune donnée personnelle, juste « oui »).
if (typeof changerSession === 'function') {
  const _changerSessionBase = changerSession;
  changerSession = function (session, forcer) {
    try {
      if (session) localStorage.setItem('mouss-deja-connecte', '1');
      else if (etat.session) window._apresDeconnexion = true; // on vient de se déconnecter → accueil
    } catch (e) {}
    return _changerSessionBase.apply(this, arguments);
  };
}
// Sur l'écran de connexion : un lien vers la page d'accueil
if (typeof ecranConnexion === 'function') {
  const _ecranConnexionAccueil = ecranConnexion;
  ecranConnexion = function () {
    const r = _ecranConnexionAccueil.apply(this, arguments);
    const v = $('vue');
    if (v && !v.querySelector('.vitrine') && !$('lienAccueil') && v.querySelector('form')) {
      v.insertAdjacentHTML('beforeend', `<div class="centre" style="margin-top:18px"><button class="lien" id="lienAccueil" onclick="vitrine()">✨ Découvrir Mouss · page d'accueil</button></div>`);
    }
    return r;
  };
}


// ---------- 📩 Contacter Mouss : clientes et pros écrivent à l'équipe, l'admin répond ----------
const SUJETS_CONTACT = {
  client: ['Question sur une réservation', 'Paiement ou remboursement', 'Problème avec un pro', 'Mon compte', 'Suggestion', 'Autre'],
  pro: ['Mon compte pro', 'Porte-monnaie ou commission', 'Problème avec une cliente', 'Vérification d\'identité', 'Suggestion', 'Autre']
};
async function contacterMouss() {
  activerMenu(null);
  chargement();
  const role = etat.profil && etat.profil.role === 'pro' ? 'pro' : 'client';
  const { data, error } = await db.from('contacts_admin').select('*').eq('auteur_id', etat.profil.id).order('created_at', { ascending: false }).limit(30);
  const msgs = error ? [] : (data || []);
  afficher(`
    <h2>📩 Contacter Mouss</h2>
    <p class="doux" style="font-size:.88rem;margin-bottom:6px">Une question, un souci, une idée ? L'équipe Mouss te répond ici, et tu reçois une notification 🔔.</p>
    <form onsubmit="envoyerContact(event)">
      <label>Sujet</label>
      <select id="ctSujet" required><option value="">Choisis…</option>${SUJETS_CONTACT[role].map(s => `<option>${esc(s)}</option>`).join('')}</select>
      <label>Ton message</label>
      <textarea id="ctMessage" rows="6" maxlength="3000" required placeholder="Explique-nous en quelques mots. Si c'est pour un rendez-vous, indique la date et le nom du pro ou de la cliente."></textarea>
      <button class="btn" id="btnCt">Envoyer</button>
      <div class="msg" id="msgCt"></div>
    </form>
    <p class="fourchette">Tu peux aussi écrire à <a href="mailto:${esc((typeof CONFIG !== 'undefined' && CONFIG.contactEmail) || 'contact@moussbeauty.fr')}" style="color:var(--or)">${esc((typeof CONFIG !== 'undefined' && CONFIG.contactEmail) || 'contact@moussbeauty.fr')}</a>.</p>
    ${msgs.length ? `<div class="sous" style="margin-top:20px">Mes messages</div>${msgs.map(m => `
      <div class="carte" style="border-left-color:${m.reponse ? 'var(--vert)' : 'var(--or)'}">
        <p class="fourchette">${new Date(m.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })} · ${esc(m.sujet)}</p>
        <p class="doux" style="white-space:pre-wrap;margin:4px 0">${esc(m.message)}</p>
        ${m.reponse ? `<div style="border-top:1px solid #333;margin-top:8px;padding-top:8px"><p class="fourchette" style="color:var(--vert)">✓ Réponse de l'équipe Mouss · ${new Date(m.repondu_le).toLocaleDateString('fr-FR')}</p>
          <p style="white-space:pre-wrap;margin:4px 0">${esc(m.reponse)}</p></div>`
          : `<p class="fourchette">${m.statut === 'traite' ? '✓ Traité' : '⏳ En attente de réponse'}</p>`}
      </div>`).join('')}` : ''}`);
}
async function envoyerContact(e) {
  if (e) e.preventDefault();
  const sujet = $('ctSujet').value, texte = $('ctMessage').value.trim();
  if (!sujet) return message('msgCt', 'Choisis un sujet.');
  if (texte.length < 5) return message('msgCt', 'Écris ton message.');
  const b = $('btnCt'); occupe(b, true, 'Envoi…');
  const { error } = await db.rpc('contacter_admin', { p_sujet: sujet, p_message: texte });
  occupe(b, false, 'Envoyer');
  if (error) return message('msgCt', traduire(error));
  await contacterMouss();
  message('msgCt', 'Message envoyé ✓ Nous te répondons au plus vite.', true);
}

// Admin : messages reçus
let _ctOnglet = 'nouveau';
async function admContacts(statut) {
  if (statut) _ctOnglet = statut;
  activerMenu('tableau');
  chargement();
  const { data, error } = await db.rpc('admin_contacts', { p_statut: _ctOnglet });
  if (error) return erreurEcran(error);
  window._contacts = data || [];
  afficher(`
    <h2>📩 Messages reçus</h2>
    <div class="actions" style="margin-bottom:10px">
      <button class="btn ${_ctOnglet === 'nouveau' ? '' : 'contour'}" onclick="admContacts('nouveau')">À traiter</button>
      <button class="btn ${_ctOnglet === 'traite' ? '' : 'contour'}" onclick="admContacts('traite')">Traités</button>
    </div>
    ${window._contacts.length ? window._contacts.map((c, i) => `
      <div class="carte" style="border-left-color:${c.statut === 'nouveau' ? 'var(--orange)' : 'var(--vert)'}">
        <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap">
          <h3 style="margin:0">${esc(c.nom || 'Compte supprimé')} <span class="badge">${esc(c.role === 'pro' ? 'PRO' : 'CLIENTE')}</span></h3>
          <span class="fourchette">${new Date(c.created_at).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
        </div>
        ${c.email ? `<p class="fourchette"><a href="mailto:${esc(c.email)}" style="color:var(--or)">${esc(c.email)}</a>${c.auteur_id ? ` · <button class="lien" style="margin:0;font-size:.8rem" onclick="admProfil('${esc(c.auteur_id)}')">Voir le compte</button>` : ''}</p>` : ''}
        <p style="margin:8px 0 4px"><b>${esc(c.sujet)}</b></p>
        <p class="doux" style="white-space:pre-wrap">${esc(c.message)}</p>
        ${c.reponse ? `<div style="border-top:1px solid #333;margin-top:8px;padding-top:8px"><p class="fourchette" style="color:var(--vert)">✓ Ta réponse · ${new Date(c.repondu_le).toLocaleDateString('fr-FR')}</p><p style="white-space:pre-wrap">${esc(c.reponse)}</p></div>` : `
        <textarea id="rep-${i}" rows="3" maxlength="3000" placeholder="Ta réponse (envoyée en notification)…" style="margin-top:8px"></textarea>
        <div class="actions"><button class="btn" onclick="admRepondreContact(${i})">Répondre</button>
          <button class="btn contour" onclick="admClasserContact(${i})">Classer sans répondre</button></div>
        <div class="msg" id="msgRep-${i}"></div>`}
      </div>`).join('') : `<p class="doux">${_ctOnglet === 'nouveau' ? 'Aucun message à traiter 🎉' : 'Aucun message traité.'}</p>`}`);
}
async function admRepondreContact(i) {
  const c = window._contacts[i], t = ($('rep-' + i).value || '').trim();
  if (t.length < 2) return message('msgRep-' + i, 'Écris ta réponse.');
  const { error } = await db.rpc('repondre_contact', { p_id: c.id, p_reponse: t });
  if (error) return message('msgRep-' + i, traduire(error));
  admContacts();
}
async function admClasserContact(i) {
  const { error } = await db.rpc('classer_contact', { p_id: window._contacts[i].id });
  if (error) return message('msgRep-' + i, traduire(error));
  admContacts();
}

// Accès : carte dans le Profil (clientes et pros), carte dans le Tableau admin, notifications 📩
if (typeof ICONES_NOTIF !== 'undefined') ICONES_NOTIF.contact = '📩';
if (typeof allerNotif === 'function') {
  const _allerNotifContact = allerNotif;
  allerNotif = function (n) {
    if (n && n.type === 'contact') return roleAdmin(etat.profil.role) ? admContacts('nouveau') : contacterMouss();
    return _allerNotifContact(n);
  };
}
if (typeof ecranProfil === 'function') {
  const _ecranProfilContact = ecranProfil;
  ecranProfil = async function () {
    const r = await _ecranProfilContact.apply(this, arguments);
    const v = $('vue');
    if (v && !$('carteContact') && etat.profil && !roleAdmin(etat.profil.role)) {
      const avant = $('carteQuitter') || null;
      const html = `<div class="carte choix" id="carteContact" style="margin-top:14px" onclick="contacterMouss()">
        <h3>📩 Contacter l'équipe Mouss</h3><p class="doux" style="font-size:.85rem">Une question, un souci, une idée : écris-nous, on te répond ici.</p></div>`;
      if (avant) avant.insertAdjacentHTML('beforebegin', html); else v.insertAdjacentHTML('beforeend', html);
    }
    return r;
  };
}
if (typeof admTableau === 'function') {
  const _admTableauContact = admTableau;
  admTableau = async function () {
    const r = await _admTableauContact.apply(this, arguments);
    const v = $('vue'), h = v && v.querySelector('.stats');
    if (h && !$('carteContactsAdm')) {
      h.insertAdjacentHTML('afterend', `<div class="carte choix" id="carteContactsAdm" onclick="admContacts('nouveau')" style="border-left-color:var(--orange)">
        <h3>📩 Messages reçus <span id="nbContacts"></span></h3><p class="doux">Les questions des clientes et des pros : réponds en un clic</p></div>`);
      const { data } = await db.from('contacts_admin').select('id', { count: 'exact', head: true }).eq('statut', 'nouveau').then(x => ({ data: x.count }), () => ({ data: 0 }));
      const z = $('nbContacts'); if (z && data) z.innerHTML = `<span class="badge" style="background:var(--rouge);border-color:var(--rouge);color:#fff">${data}</span>`;
    }
    return r;
  };
}

// ---------- ÉQUIPE MOUSS (employés de l'administrateur principal) ----------
{
  const _admTableauEquipe = admTableau;
  admTableau = async function () {
    const r = await _admTableauEquipe.apply(this, arguments);
    const v = $('vue');
    if (!v) return r;
    if (estEquipe()) {
      // Réservé à l'administrateur principal : journal, annonces, phase test, commissions, annulations
      v.querySelectorAll('.carte').forEach(c => {
        const clic = c.getAttribute('onclick') || '';
        const titre = (c.querySelector('h3') || {}).textContent || '';
        if (/admJournal|admAnnonce|admPhaseTest/.test(clic) || /Mes commissions/.test(titre)) c.remove();
      });
      v.querySelectorAll('button[onclick^="admAnnuler"]').forEach(b => { const br = b.previousElementSibling; if (br && br.tagName === 'BR') br.remove(); b.remove(); });
      const h2 = v.querySelector('h2');
      if (h2 && !$('bandeauEquipe')) h2.insertAdjacentHTML('afterend', '<p class="doux" id="bandeauEquipe" style="margin:-4px 0 12px">🛡 Espace équipe Mouss</p>');
    } else if (etat.profil && etat.profil.role === 'admin' && !$('carteEquipeAdm')) {
      const ancre = $('carteContactsAdm') || v.querySelector('.stats');
      if (ancre) ancre.insertAdjacentHTML('afterend', `<div class="carte choix" id="carteEquipeAdm" onclick="admEquipe()" style="border-left-color:var(--or)">
        <h3>👥 Équipe Mouss</h3><p class="doux">Tes employés : créer un compte, voir et retirer l'accès à l'espace équipe</p></div>`);
    }
    return r;
  };
}

async function admEquipe() {
  chargement();
  const { data, error } = await db.rpc('admin_equipe_liste');
  if (error) return erreurEcran(error);
  const membres = data.membres || [], invit = data.invitations || [];
  afficher(`
    <h2>👥 Équipe Mouss</h2>
    <p class="doux" style="margin-bottom:14px">Ton équipe voit le tableau, les comptes, les réservations, la modération, les vérifications, les fraudes, les porte-monnaies (sans pouvoir les modifier) et les messages « Contacter Mouss ». Les réglages, le catalogue, les commissions et l'argent restent à toi seul.</p>
    <div class="carte">
      <h3>Ajouter une personne</h3>
      <label class="doux" for="eqNom">Prénom et nom</label>
      <input id="eqNom" maxlength="80" autocomplete="off" placeholder="Ex. Sarah Diallo">
      <label class="doux" for="eqEmail" style="margin-top:10px;display:block">Son adresse e-mail</label>
      <input id="eqEmail" type="email" autocomplete="off" placeholder="prenom@exemple.fr">
      <p class="doux" style="font-size:.8rem;margin-top:6px">Utilise une adresse qui n'a pas de compte pro. La personne reçoit un code par e-mail pour se connecter.</p>
      <button class="btn" id="eqBtn" onclick="admAjouterEquipe()">Créer son compte équipe</button>
      <p id="eqMsg" class="doux" style="margin-top:8px"></p>
    </div>
    <div class="jour">Membres (${membres.length})</div>
    ${membres.length ? membres.map(m => `
      <div class="carte">
        <h3>🛡 ${esc(m.nom || 'Sans nom')}</h3>
        <p class="doux">${esc(m.email || '')}${m.actif === false ? ' · <span class="rouge">désactivé</span>' : ''}</p>
        <button class="lien" style="color:var(--rouge)" onclick="admRetirerEquipe('${m.id}', '${esc(m.nom || '').replace(/'/g, '&#39;')}')">Retirer de l'équipe</button>
      </div>`).join('') : '<p class="doux">Personne dans l\'équipe pour le moment.</p>'}
    ${invit.length ? `<div class="jour">En attente de première connexion</div>` + invit.map(i => `
      <div class="carte">
        <h3>${esc(i.nom)}</h3>
        <p class="doux">${esc(i.email)} · invité le ${new Date(i.le).toLocaleDateString('fr-FR')}</p>
        <button class="lien" onclick="admRenvoyerCodeEquipe('${esc(i.email)}', '${esc(i.nom).replace(/'/g, '&#39;')}')">📩 Renvoyer le code</button>
        · <button class="lien" style="color:var(--rouge)" onclick="admAnnulerEquipe('${esc(i.email)}')">Annuler</button>
      </div>`).join('') : ''}`);
}

async function admEnvoyerCodeEquipe(email, nom) {
  return db.auth.signInWithOtp({ email, options: { shouldCreateUser: true, data: { nom, equipe: true, pays: 'FR', langue: 'fr' } } });
}

async function admAjouterEquipe() {
  const nom = ($('eqNom').value || '').trim(), email = ($('eqEmail').value || '').trim().toLowerCase();
  const msg = $('eqMsg'), btn = $('eqBtn');
  if (nom.length < 2) { msg.textContent = 'Écris son prénom et son nom.'; return; }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { msg.textContent = 'Adresse e-mail invalide.'; return; }
  btn.disabled = true; msg.textContent = 'Création…';
  const { data, error } = await db.rpc('admin_inviter_equipe', { p_email: email, p_nom: nom });
  if (error) { btn.disabled = false; msg.textContent = traduire(error); return; }
  if (data === 'invite') {
    const r = await admEnvoyerCodeEquipe(email, nom);
    if (r.error) { btn.disabled = false; msg.textContent = 'Compte préparé, mais l\'e-mail n\'est pas parti : ' + traduire(r.error) + ' Réessaie avec « Renvoyer le code ».'; return; }
    alert(`C'est fait ✓\n\n${nom} reçoit un e-mail avec un code.\nIl ou elle ouvre moussbeauty.fr → « Se connecter » → « 📩 Me connecter avec un code », puis tape ce code.\nSon espace équipe s'ouvre tout seul.`);
  } else {
    alert(`C'est fait ✓\n\n${nom} avait déjà un compte Mouss : il passe dans l'équipe. Il lui suffit de se déconnecter puis de se reconnecter.`);
  }
  admEquipe();
}

async function admRenvoyerCodeEquipe(email, nom) {
  const r = await admEnvoyerCodeEquipe(email, nom);
  alert(r.error ? traduire(r.error) : 'Code renvoyé à ' + email + ' ✓');
}

async function admRetirerEquipe(id, nom) {
  if (!confirm(`Retirer ${nom || 'cette personne'} de l'équipe ?\n\nSon compte redevient un compte cliente normal : plus d'accès à l'espace équipe.`)) return;
  const { error } = await db.rpc('admin_retirer_equipe', { p_user: id });
  if (error) return alert(traduire(error));
  admEquipe();
}

async function admAnnulerEquipe(email) {
  if (!confirm('Annuler cette invitation ?')) return;
  const { error } = await db.rpc('admin_annuler_invitation', { p_email: email });
  if (error) return alert(traduire(error));
  admEquipe();
}

// ===== MOUSS — Beauté du Monde : DÉMARRAGE, COMPTES, PROFIL =====
document.head.insertAdjacentHTML('beforeend', `<style>
.choixRole{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px}
.carteRole{display:block;border:1px solid #444;padding:12px;cursor:pointer;text-transform:none;letter-spacing:0;opacity:1;margin:0}
.carteRole input{display:none}
.carteRole b{display:block;color:var(--creme);font-size:.95rem}
.carteRole span{display:block;color:var(--gris);font-size:.78rem;margin-top:2px}
.carteRole:has(input:checked){border-color:var(--or);background:rgba(201,164,76,.12)}
.carteRole:has(input:checked) b{color:var(--or)}
.mdpBoite{position:relative}
.mdpBoite input{padding-right:84px}
.oeil{position:absolute;right:6px;top:50%;transform:translateY(-50%);background:none;border:none;color:var(--or);font:inherit;font-size:.8rem;padding:8px 10px;cursor:pointer;letter-spacing:.5px}
</style>`);

// Bouton « Voir / Masquer » sur chaque champ mot de passe
function ajouterOeils(racine) {
  racine.querySelectorAll('input[type="password"]:not([data-oeil])').forEach(champ => {
    champ.dataset.oeil = '1';
    const boite = document.createElement('div');
    boite.className = 'mdpBoite';
    champ.parentNode.insertBefore(boite, champ);
    boite.appendChild(champ);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'oeil';
    b.textContent = 'Voir';
    b.setAttribute('aria-label', 'Afficher le mot de passe');
    b.onclick = () => {
      const montrer = champ.type === 'password';
      champ.type = montrer ? 'text' : 'password';
      b.textContent = montrer ? 'Masquer' : 'Voir';
      champ.focus();
    };
    boite.appendChild(b);
  });
}
new MutationObserver(() => ajouterOeils(document.body)).observe(document.body, { childList: true, subtree: true });


const vue = document.getElementById('vue');
const etat = { session: null, profil: null };
let db = null;
let enRecuperation = false;

// ---------- Outils communs ----------
function $(id) { return document.getElementById(id); }
function esc(t) {
  return String(t ?? '').replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
// Affichage fluide : l'écran actuel reste visible (légèrement atténué) pendant le chargement ;
// le message « Chargement… » n'apparaît que si ça dure plus de 0,25 s.
let _minuteurChargement = null, _enChargement = false;
function afficher(html) {
  clearTimeout(_minuteurChargement);
  _enChargement = false;
  vue.classList.remove('occupe');
  vue.innerHTML = html;
  vue.classList.remove('apparait'); void vue.offsetWidth; vue.classList.add('apparait');
  window.scrollTo(0, 0);
}
function chargement(t = 'Chargement…') {
  clearTimeout(_minuteurChargement);
  _enChargement = true;
  vue.classList.add('occupe');
  _minuteurChargement = setTimeout(() => {
    if (!_enChargement) return;
    vue.classList.remove('occupe');
    vue.innerHTML = `<div class="chargement">${t}</div>`;
  }, 250);
}
function message(id, texte, ok = false) {
  const el = $(id);
  if (!el) return;
  el.textContent = texte;
  el.className = 'msg ' + (ok ? 'ok' : 'err');
}
function occupe(bouton, oui, texte) {
  if (!bouton) return;
  bouton.disabled = oui;
  if (texte) bouton.textContent = texte;
}
function prenom() {
  return ((etat.profil && etat.profil.nom) || '').split(' ')[0] || '';
}
function fmtJour(iso) {
  return new Date(iso).toLocaleDateString('fr-FR',
    { weekday: 'long', day: 'numeric', month: 'long', timeZone: CONFIG.fuseau });
}
function fmtHeure(iso) {
  return new Date(iso).toLocaleTimeString('fr-FR',
    { hour: '2-digit', minute: '2-digit', timeZone: CONFIG.fuseau });
}
function fmtDateCourte(d) {
  return new Date(d + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
}
function aujourdhui() {
  return new Date().toLocaleDateString('en-CA', { timeZone: CONFIG.fuseau });
}
function erreurEcran(err) {
  afficher(`<div class="carte"><h3>Erreur</h3><p class="doux">${esc(traduire(err))}</p></div>`);
}

const ERREURS = {
  'Invalid login credentials': 'E-mail ou mot de passe incorrect.',
  'User already registered': 'Un compte existe déjà avec cet e-mail.',
  'Email not confirmed': "Confirme d'abord ton adresse e-mail (regarde tes mails).",
  'Password should be at least': 'Mot de passe trop court.',
  'invalid format': 'Adresse e-mail invalide.'
};
function traduire(err) {
  if (!err) return '';
  const m = err.message || String(err);
  for (const k in ERREURS) if (m.includes(k)) return ERREURS[k];
  if (/fetch|network/i.test(m)) return 'Problème de connexion Internet.';
  if (/rate limit|too many/i.test(m)) return 'Trop de tentatives. Réessaie dans quelques minutes.';
  return m;
}

// ---------- Monde : pays, devises, langues ----------
let PAYS = [];
let DEVISES = { EUR: { code: 'EUR', nom: 'Euro', taux_eur: 1 } };
const LANGUES = [
  ['fr', 'Français'], ['en', 'English'], ['es', 'Español'], ['pt', 'Português'],
  ['ar', 'العربية'], ['de', 'Deutsch'], ['it', 'Italiano'], ['tr', 'Türkçe']
];
// Liste de secours si la table des pays ne répond pas
const PAYS_SECOURS = [
  ['FR', 'France', 'EUR'], ['BE', 'Belgique', 'EUR'], ['CH', 'Suisse', 'CHF'], ['LU', 'Luxembourg', 'EUR'],
  ['DE', 'Allemagne', 'EUR'], ['ES', 'Espagne', 'EUR'], ['IT', 'Italie', 'EUR'], ['PT', 'Portugal', 'EUR'],
  ['NL', 'Pays-Bas', 'EUR'], ['GB', 'Royaume-Uni', 'GBP'], ['US', 'États-Unis', 'USD'], ['CA', 'Canada', 'CAD'],
  ['MA', 'Maroc', 'MAD'], ['DZ', 'Algérie', 'DZD'], ['TN', 'Tunisie', 'TND'], ['SN', 'Sénégal', 'XOF'],
  ['CI', "Côte d'Ivoire", 'XOF'], ['ML', 'Mali', 'XOF'], ['CM', 'Cameroun', 'XAF'], ['GA', 'Gabon', 'XAF'],
  ['CG', 'Congo', 'XAF'], ['CD', 'RD Congo', 'CDF'], ['NG', 'Nigeria', 'NGN'], ['GH', 'Ghana', 'GHS'],
  ['TR', 'Turquie', 'TRY'], ['BR', 'Brésil', 'BRL'], ['AE', 'Émirats arabes unis', 'AED']
].map(([code, nom, devise]) => ({ code, nom, devise }));

function appliquerReferentiels(pays, devises) {
  PAYS = pays && pays.length ? pays : PAYS_SECOURS;
  if (devises && devises.length) {
    DEVISES = {};
    devises.forEach(x => { DEVISES[x.code] = x; });
  }
  if (!DEVISES.EUR) DEVISES.EUR = { code: 'EUR', nom: 'Euro', taux_eur: 1 };
}
async function chargerReferentiels() {
  let cache = null;
  try { cache = JSON.parse(localStorage.getItem('mouss-ref') || 'null'); } catch (e) {}
  if (cache && cache.pays) {
    appliquerReferentiels(cache.pays, cache.devises);
    chargerReferentielsReseau(); // rafraîchi sans faire attendre
    return;
  }
  await chargerReferentielsReseau();
}
async function chargerReferentielsReseau() {
  try {
    const [p, d] = await Promise.all([
      db.from('pays').select('*').order('nom'),
      db.from('devises').select('*')
    ]);
    const pays = !p.error ? p.data : null, devises = !d.error ? d.data : null;
    appliquerReferentiels(pays, devises);
    if (pays && pays.length) {
      try { localStorage.setItem('mouss-ref', JSON.stringify({ t: Date.now(), pays, devises })); } catch (e) {}
    }
  } catch (e) {
    if (!PAYS.length) appliquerReferentiels(null, null);
  }
}
function maDevise() {
  return (etat.profil && etat.profil.devise) || 'EUR';
}
function tauxDe(code) {
  const d = DEVISES[code || maDevise()];
  return d && Number(d.taux_eur) > 0 ? Number(d.taux_eur) : 1;
}
// Montant en euros -> devise (arrondi à l'unité)
function convertir(euros, code) {
  return Math.round(Number(euros || 0) * tauxDe(code || maDevise()));
}
function fmtPrix(montant, code) {
  const c = code || maDevise();
  const n = Number(montant || 0);
  try {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency', currency: c,
      minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2
    }).format(n);
  } catch (e) {
    return n.toFixed(Number.isInteger(n) ? 0 : 2) + ' ' + c;
  }
}
function estMiles(codePays) {
  return ['US', 'GB', 'LR', 'MM'].includes(codePays || (etat.profil && etat.profil.pays));
}
function fmtDistance(km, codePays) {
  const k = Number(km || 0);
  if (estMiles(codePays)) return (k / 1.609).toFixed(1).replace('.', ',') + ' mi';
  return k.toFixed(1).replace('.', ',') + ' km';
}
function paysParDefaut() {
  const l = (navigator.language || 'fr-FR').split('-')[1];
  return l && PAYS.some(p => p.code === l.toUpperCase()) ? l.toUpperCase() : 'FR';
}
function langueParDefaut() {
  const l = (navigator.language || 'fr').slice(0, 2).toLowerCase();
  return LANGUES.some(x => x[0] === l) ? l : 'fr';
}
function optionsPays(choisi) {
  const c = choisi || paysParDefaut();
  return PAYS.map(p => `<option value="${esc(p.code)}" ${p.code === c ? 'selected' : ''}>${esc(p.nom)}${p.devise ? ' (' + esc(p.devise) + ')' : ''}</option>`).join('');
}
function optionsLangues(choisi) {
  const c = choisi || langueParDefaut();
  return LANGUES.map(([k, n]) => `<option value="${k}" ${k === c ? 'selected' : ''}>${n}</option>`).join('');
}
function appliquerLangue(l) {
  document.documentElement.lang = l || 'fr';
  document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
}

// ---------- Menu du bas ----------
function menu(items) {
  const nav = $('nav');
  if (!items) { nav.style.display = 'none'; return; }
  nav.style.display = 'flex';
  $('navIn').innerHTML = items.map(i =>
    `<button data-id="${i.id}"><span>${i.icone}</span>${i.texte}</button>`).join('');
  $('navIn').querySelectorAll('button').forEach((b, k) => {
    b.onclick = () => { activerMenu(items[k].id); items[k].action(); };
  });
}
function activerMenu(id) {
  $('navIn').querySelectorAll('button').forEach(b =>
    b.classList.toggle('actif', b.dataset.id === id));
}

// ---------- Connexion Internet ----------
function majHorsLigne() { $('horsLigne').style.display = navigator.onLine ? 'none' : 'block'; }
addEventListener('online', majHorsLigne);
addEventListener('offline', majHorsLigne);

// ---------- Connexion / inscription ----------
function ecranConnexion(onglet = 'connexion') {
  menu(null);
  $('btnSortie').style.display = 'none';
  afficher(`
    <div class="centre" style="padding-top:20px">
      <h1>MOUSS</h1>
      <p class="doux" style="margin-top:10px">Le luxe d'un salon privé, chez vous.<br>Toutes les textures de cheveux.</p>
    </div>
    <div class="onglets">
      <button class="${onglet === 'connexion' ? 'actif' : ''}" onclick="ecranConnexion('connexion')">Connexion</button>
      <button class="${onglet === 'inscription' ? 'actif' : ''}" onclick="ecranConnexion('inscription')">Créer un compte</button>
    </div>
    ${onglet === 'connexion' ? formConnexion() : formInscription()}
    ${typeof afficherMesAppareils === 'function' ? (setTimeout(afficherMesAppareils, 0), '') : ''}
    <div class="centre" style="margin-top:24px"><a href="/conditions" target="_blank" style="color:var(--gris);font-size:.8rem">Conditions générales</a></div>`);
}

function formConnexion() {
  return `
    <form onsubmit="seConnecter(event)">
      <label>E-mail</label>
      <input type="email" id="email" autocomplete="email" required>
      <label>Mot de passe</label>
      <input type="password" id="mdp" autocomplete="current-password" required>
      <button class="btn" id="btnGo">Se connecter</button>
      <div class="msg" id="msg"></div>
    </form>
    <div class="centre"><button class="lien" onclick="ecranOubli()">Mot de passe oublié ?</button></div>`;
}

function formInscription() {
  return `
    <form onsubmit="sInscrire(event)">
      <label>Je m'inscris en tant que</label>
      <div class="choixRole">
        <label class="carteRole"><input type="radio" name="roleInscr" value="client" checked>
          <b>Cliente / Client</b><span>Je réserve des prestations</span></label>
        <label class="carteRole"><input type="radio" name="roleInscr" value="pro">
          <b>Pro de la beauté</b><span>Je propose mes prestations</span><span style="color:var(--vert)">🎁 Tes 3 premières clientes sans commission</span></label>
      </div>
      <p class="doux" style="font-size:.8rem;margin:6px 0 0">Tu pourras changer plus tard dans ton profil.</p>
      <label>Nom complet</label>
      <input type="text" id="nom" autocomplete="name" required>
      <label>Téléphone</label>
      <input type="tel" id="tel" autocomplete="tel" required>
      <label>Pays (tes prix seront dans sa devise)</label>
      <select id="pays">${optionsPays()}</select>
      <label>Langue</label>
      <select id="langue">${optionsLangues()}</select>
      <label>E-mail</label>
      <input type="email" id="email" autocomplete="email" required>
      <label>Mot de passe (8 caractères minimum)</label>
      <input type="password" id="mdp" autocomplete="new-password" minlength="8" required>
      <label style="display:flex;gap:10px;align-items:flex-start;text-transform:none;letter-spacing:0;opacity:1;font-size:.9rem;margin-top:16px">
        <input type="checkbox" id="cgu" required style="width:20px;height:20px;flex:none;accent-color:var(--or)">
        <span>J'accepte les <a href="/conditions" target="_blank" style="color:var(--or)">conditions générales</a> de Mouss.</span>
      </label>
      <button class="btn" id="btnGo">Créer mon compte</button>
      <div class="msg" id="msg"></div>
    </form>`;
}

async function seConnecter(e) {
  e.preventDefault();
  const b = $('btnGo');
  occupe(b, true, 'Connexion…');
  const { error } = await db.auth.signInWithPassword({
    email: $('email').value.trim(),
    password: $('mdp').value
  });
  occupe(b, false, 'Se connecter');
  if (error) message('msg', traduire(error));
}

async function sInscrire(e) {
  e.preventDefault();
  const b = $('btnGo');
  if (!$('cgu').checked) return message('msg', 'Accepte les conditions générales pour créer ton compte.');
  occupe(b, true, 'Création…');
  const { data, error } = await db.auth.signUp({
    email: $('email').value.trim(),
    password: $('mdp').value,
    options: {
      data: { nom: $('nom').value.trim(), telephone: $('tel').value.trim(), pays: $('pays').value, langue: $('langue').value, cgu_acceptees_le: new Date().toISOString(),
        role_souhaite: (document.querySelector('input[name="roleInscr"]:checked') || {}).value === 'pro' ? 'pro' : null,
        code_parrain: ($('codeParrain') && $('codeParrain').value.trim().toUpperCase()) || null },
      emailRedirectTo: location.origin + location.pathname
    }
  });
  occupe(b, false, 'Créer mon compte');
  if (error) return message('msg', traduire(error));
  if (!data.session) {
    message('msg', "Compte créé ! Clique sur le lien reçu par e-mail pour l'activer, puis connecte-toi.", true);
  }
}

// ---------- Mot de passe oublié ----------
function ecranOubli() {
  afficher(`
    <h2>Mot de passe oublié</h2>
    <p class="doux">Entre ton e-mail : tu recevras un lien pour choisir un nouveau mot de passe.</p>
    <form onsubmit="envoyerOubli(event)">
      <label>E-mail</label>
      <input type="email" id="email" required>
      <button class="btn" id="btnGo">Envoyer le lien</button>
      <div class="msg" id="msg"></div>
    </form>
    <div class="centre"><button class="lien" onclick="ecranConnexion()">Retour</button></div>`);
}

async function envoyerOubli(e) {
  e.preventDefault();
  const b = $('btnGo');
  occupe(b, true, 'Envoi…');
  const { error } = await db.auth.resetPasswordForEmail($('email').value.trim(), {
    redirectTo: location.origin + location.pathname
  });
  occupe(b, false, 'Envoyer le lien');
  if (error) return message('msg', traduire(error));
  message('msg', "Si un compte existe avec cet e-mail, un lien vient d'être envoyé.", true);
}

function ecranNouveauMdp() {
  menu(null);
  afficher(`
    <h2>Nouveau mot de passe</h2>
    <form onsubmit="enregistrerMdp(event)">
      <label>Nouveau mot de passe (8 caractères minimum)</label>
      <input type="password" id="mdp" minlength="8" autocomplete="new-password" required>
      <button class="btn" id="btnGo">Enregistrer</button>
      <div class="msg" id="msg"></div>
    </form>`);
}

async function enregistrerMdp(e) {
  e.preventDefault();
  const b = $('btnGo');
  occupe(b, true, 'Enregistrement…');
  const { error } = await db.auth.updateUser({ password: $('mdp').value });
  occupe(b, false, 'Enregistrer');
  if (error) return message('msg', traduire(error));
  enRecuperation = false;
  history.replaceState(null, '', location.pathname);
  await changerSession(etat.session, true);
}

// ---------- Session et rôle ----------
async function changerSession(session, forcer = false) {
  const ancienId = etat.session && etat.session.user ? etat.session.user.id : null;
  etat.session = session;

  if (!session) {
    etat.profil = null;
    if (typeof arreterNotifs === 'function') arreterNotifs();
    return ecranConnexion();
  }
  if (enRecuperation) return ecranNouveauMdp();
  if (!forcer && ancienId === session.user.id && etat.profil) return;

  chargement('Chargement de ton espace…');
  const { data, error } = await db.from('profiles').select('*').eq('id', session.user.id).single();

  if (error || !data) {
    return afficher(`
      <div class="carte">
        <h3>Profil introuvable</h3>
        <p class="doux">${esc(traduire(error))}</p>
        <button class="btn contour" onclick="deconnexion()">Se déconnecter</button>
      </div>`);
  }

  etat.profil = data;
  if (typeof verifierAppareil === 'function') verifierAppareil();
  appliquerLangue(data.langue);
  $('btnSortie').style.display = 'block';
  history.replaceState(null, '', location.pathname);

  if (!data.actif) {
    menu(null);
    return afficher(`
      <div class="carte"><h3>Compte désactivé</h3>
      <p class="doux">Contacte-nous : ${esc(CONFIG.contactEmail)}</p></div>`);
  }

  // Inscrit comme pro : on passe le compte en pro à la première connexion
  const meta = (session.user && session.user.user_metadata) || {};
  if (meta.role_souhaite === 'pro' && data.role === 'client') {
    const r = await db.rpc('devenir_pro');
    await db.auth.updateUser({ data: { role_souhaite: null } });
    if (!r.error) {
      const p2 = await db.from('profiles').select('*').eq('id', session.user.id).single();
      if (p2.data) { data.role = p2.data.role; etat.profil = p2.data; }
    }
  } else if (meta.role_souhaite && data.role !== 'client') {
    db.auth.updateUser({ data: { role_souhaite: null } });
  }

  // Invité dans l'équipe Mouss par l'administrateur : on rejoint l'équipe à la première connexion
  if (meta.equipe && data.role === 'client') {
    const rj = await db.rpc('rejoindre_equipe');
    if (!rj.error && rj.data) {
      const p3 = await db.from('profiles').select('*').eq('id', session.user.id).single();
      if (p3.data) { data.role = p3.data.role; etat.profil = p3.data; }
    }
  }

  if (meta.code_parrain && typeof appliquerParrainage === 'function') appliquerParrainage(meta.code_parrain);
  if (typeof demarrerNotifs === 'function') demarrerNotifs();

  if (roleAdmin(data.role)) {
    return typeof espaceAdmin === 'function' ? espaceAdmin() : espaceProvisoire('Administrateur');
  }
  if (data.role === 'pro') {
    return typeof espacePro === 'function' ? espacePro() : espaceProvisoire('Espace pro');
  }
  return typeof espaceClient === 'function' ? espaceClient() : espaceProvisoire('Espace client');
}

// Administrateur principal ou membre de l'équipe Mouss
function roleAdmin(r) { return r === 'admin' || r === 'equipe'; }
function estEquipe() { return !!(etat.profil && etat.profil.role === 'equipe'); }

function nettoyerAdresse() {
  try {
    const u = new URL(location.href);
    const secrets = ['code', 'token', 'token_hash', 'type', 'access_token', 'refresh_token', 'error', 'error_code', 'error_description'];
    let change = false;
    secrets.forEach(k => { if (u.searchParams.has(k)) { u.searchParams.delete(k); change = true; } });
    if (/access_token|refresh_token|error_description|type=/.test(u.hash)) { u.hash = ''; change = true; }
    if (change) history.replaceState(null, '', u.pathname + (u.searchParams.toString() ? '?' + u.searchParams.toString() : ''));
  } catch (e) {}
}
// Déconnexion de TOUS les appareils (téléphone perdu, lien partagé par erreur…)
async function deconnexionPartout() {
  if (!confirm('Te déconnecter de TOUS tes appareils (téléphones, tablettes, ordinateurs) ?\n\nToute personne connectée à ton compte sera déconnectée. Tu devras remettre ton e-mail et ton mot de passe.')) return;
  try { await db.rpc('oublier_mes_appareils'); } catch (e) {}
  const { error } = await db.auth.signOut({ scope: 'global' });
  if (error) { alert(traduire(error)); await db.auth.signOut(); }
}

async function deconnexion() {
  if (!confirm('Te déconnecter ? Tu devras remettre ton e-mail et ton mot de passe.\n\n(Pour simplement fermer l\'appli, inutile de te déconnecter : tu resteras connecté.)')) return;
  await db.auth.signOut();
}

// Affiché tant que le fichier de l'espace n'est pas encore ajouté
function espaceProvisoire(titre) {
  const accueil = () => afficher(`
    <h2>Bonjour ${esc(prenom())}</h2>
    <div class="carte">
      <span class="badge">${titre}</span>
      <p class="doux" style="margin-top:10px">Cet espace arrive bientôt.</p>
    </div>`);
  menu([
    { id: 'accueil', icone: '⌂', texte: 'Accueil', action: accueil },
    { id: 'profil', icone: '☺', texte: 'Profil', action: ecranProfil }
  ]);
  activerMenu('accueil');
  accueil();
}

// ---------- Adresse en 3 champs : rue, code postal, ville ----------
function champsAdresse(x, p, obligatoire) {
  const req = obligatoire ? ' required' : '';
  return `
    <label>Numéro et rue</label>
    <input id="${x}Rue" autocomplete="street-address" placeholder="Ex : 12 rue de la Paix" value="${esc(p.adresse)}"${req}>
    <div style="display:flex;gap:10px">
      <div style="flex:0 0 38%"><label>Code postal</label><input id="${x}Cp" autocomplete="postal-code" inputmode="numeric" placeholder="75002" value="${esc(p.code_postal)}"${req}></div>
      <div style="flex:1"><label>Ville</label><input id="${x}Ville" autocomplete="address-level2" placeholder="Paris" value="${esc(p.ville)}"${req}></div>
    </div>`;
}
function lireAdresse(x) {
  return {
    adresse: $(x + 'Rue').value.trim() || null,
    code_postal: $(x + 'Cp').value.trim() || null,
    ville: $(x + 'Ville').value.trim() || null
  };
}
function texteAdresse(a, pays) {
  const nomPays = (PAYS.find(x => x.code === pays) || {}).nom || '';
  return [a.adresse, [a.code_postal, a.ville].filter(Boolean).join(' '), nomPays].filter(Boolean).join(', ');
}

// ---------- Profil (commun à tous) ----------
function ecranProfil() {
  const p = etat.profil;
  afficher(`
    <h2>Mon profil</h2>
    <p class="doux">${esc(etat.session.user.email)} · <span class="badge">${esc(p.role)}</span></p>
    <form onsubmit="enregistrerProfil(event)">
      <label>Nom complet</label>
      <input id="pNom" value="${esc(p.nom)}" required>
      <label>Téléphone</label>
      <input id="pTel" type="tel" value="${esc(p.telephone)}">
      <p class="doux" style="font-size:.78rem;margin-top:6px">📞 ${p.role === 'pro' ? 'Important : tes clientes pourront t\'appeler à partir de 3 h avant le rendez-vous. Ton numéro reste caché (masqué ci-dessus) ; tape un nouveau numéro pour le changer.' : 'Ton coiffeur pourra t\'appeler à partir de 3 h avant ton rendez-vous. Ton numéro reste caché (masqué ci-dessus) ; tape un nouveau numéro pour le changer.'}</p>
      <label>Pays${p.devise ? ' · devise actuelle : ' + esc(p.devise) : ''}</label>
      <select id="pPays">${optionsPays(p.pays)}</select>
      <label>Langue</label>
      <select id="pLangue">${optionsLangues(p.langue)}</select>
      <div class="sous" style="margin-top:18px">${p.role === 'pro' ? 'Mon adresse professionnelle' : 'Mon adresse (pour les rendez-vous)'}</div>
      ${champsAdresse('pa', p, false)}
      ${p.role === 'pro' && !(p.adresse && p.code_postal && p.ville) ? `<p class="orange" style="font-size:.82rem;margin-top:6px">⚠ Important : renseigne ton adresse complète. Elle sert à calculer les distances et assure la traçabilité de tes prestations.</p>` : ''}
      <p class="doux" style="font-size:.78rem;margin-top:6px">🔒 ${p.role === 'pro'
        ? 'Ton adresse complète reste privée : les clientes voient seulement ta ville et la distance.'
        : 'Ton adresse complète reste privée : personne ne la voit, sauf le coiffeur de ton rendez-vous, une fois la réservation faite.'}</p>
      ${p.role === 'pro' ? `<label>Présentation</label><textarea id="pBio" rows="3">${esc(p.bio)}</textarea>
      <label>Mes règles (affichées avant chaque réservation)</label>
      <textarea id="pRegles" rows="5" maxlength="2000" placeholder="Ex : Venir avec les cheveux propres et démêlés. Retard de plus de 15 min = rendez-vous annulé. Prévenir 24 h avant en cas d'empêchement.">${esc(p.regles)}</textarea>
      <p class="fourchette">La cliente devra les accepter avant de réserver.</p>` : ''}
      <button class="btn" id="btnGo">Enregistrer</button>
      <div class="msg" id="msg"></div>
    </form>
    ${typeof blocParrainage === 'function' ? blocParrainage(p) : ''}
    ${blocRole(p)}
    <div class="carte" style="margin-top:18px">
      <h3>🔒 Sécurité du compte</h3>
      <p class="doux" style="font-size:.85rem">Ton compte est lié à <b>ton e-mail et ton mot de passe</b>. Une autre personne ne peut pas y entrer avec ton lien Mouss. Si tu penses que quelqu'un est connecté à ta place (téléphone prêté, perdu…), déconnecte tous tes appareils puis change ton mot de passe.</p>
      <div id="mesAppareils"></div>
      <button class="btn contour" type="button" onclick="deconnexionPartout()">Me déconnecter de tous mes appareils</button>
      <button class="btn contour" type="button" onclick="ecranOubli()">Changer mon mot de passe</button>
    </div>
    <div class="centre" style="margin-top:24px"><a href="/conditions" target="_blank" style="color:var(--gris);font-size:.8rem">Conditions générales</a></div>`);
}

async function enregistrerProfil(e) {
  e.preventDefault();
  const b = $('btnGo');
  occupe(b, true, 'Enregistrement…');
  const maj = {
    nom: $('pNom').value.trim(),
    telephone: $('pTel').value.trim() || null,
    pays: $('pPays').value,
    langue: $('pLangue').value,
    ...lireAdresse('pa')
  };
  if ($('pBio')) maj.bio = $('pBio').value.trim() || null;
  if ($('pRegles')) maj.regles = $('pRegles').value.trim() || null;
  // Position GPS pour la distance (l'adresse reste privée)
  const p0 = etat.profil;
  if (maj.ville && (maj.adresse !== p0.adresse || maj.code_postal !== p0.code_postal || maj.ville !== p0.ville || !p0.lat)) {
    occupe(b, true, 'Recherche de ton adresse…');
    const geo = await geocoderAdresse(texteAdresse(maj, maj.pays));
    if (geo) Object.assign(maj, { lat: geo.lat, lon: geo.lon, region: geo.region });
  }

  const { data, error } = await db.from('profiles')
    .update(maj).eq('id', etat.profil.id).select().single();
  occupe(b, false, 'Enregistrer');
  if (error) return message('msg', traduire(error));
  etat.profil = data;
  appliquerLangue(data.langue);
  message('msg', data.role === 'pro' && !(data.adresse && data.code_postal && data.ville) ? 'Profil enregistré. Pense à compléter ton adresse : c\'est important.' : 'Profil enregistré.', true);
}

// ---------- Passage client ↔ pro ----------
function blocRole(p) {
  if (p.role === 'client') {
    return `
      <div class="carte" style="margin-top:30px">
        <h3>Tu es pro de la beauté ?</h3>
        <p class="doux">Passe en compte pro pour proposer tes prestations aux clients Mouss.</p>
        <p style="color:var(--vert);font-size:.9rem;margin:4px 0 0">🎁 Tes 3 premières clientes sans commission</p>
        <button class="btn contour" id="btnRole" onclick="changerRole('devenir_pro')">Devenir pro</button>
        <div class="msg" id="msgRole"></div>
      </div>`;
  }
  if (p.role === 'pro') {
    return `
      <div class="carte" style="margin-top:30px">
        <h3>Redevenir client</h3>
        <p class="doux">Tu ne seras plus visible comme coiffeur. Possible seulement sans rendez-vous à venir.</p>
        <button class="btn contour" id="btnRole" onclick="changerRole('redevenir_client')">Redevenir client</button>
        <div class="msg" id="msgRole"></div>
      </div>`;
  }
  return '';
}

async function changerRole(fonction) {
  const question = fonction === 'devenir_pro'
    ? 'Passer en compte pro ?'
    : 'Redevenir client ? Tu ne seras plus visible comme coiffeur.';
  if (!confirm(question)) return;

  const b = $('btnRole');
  occupe(b, true, 'Changement…');
  const { error } = await db.rpc(fonction);
  if (error) {
    occupe(b, false, fonction === 'devenir_pro' ? 'Devenir pro' : 'Redevenir client');
    return message('msgRole', traduire(error));
  }
  changerSession(etat.session, true);
}

// ---------- Erreurs imprévues : on les affiche au lieu de rester bloqué ----------
function erreurImprevue(err) {
  console.error(err);
  const texte = err && (err.message || err.reason && err.reason.message) || String(err);
  if (vue && (_enChargement || vue.querySelector('.chargement'))) {
    afficher(`<div class="carte"><h3>Un problème est survenu</h3>
      <p class="doux">${esc(texte)}</p>
      <button class="btn contour" onclick="location.reload()">Recharger</button></div>`);
  }
}
addEventListener('error', e => erreurImprevue(e.error || e.message));
addEventListener('unhandledrejection', e => erreurImprevue(e.reason));

// ---------- Démarrage ----------
majHorsLigne();

if (typeof supabase === 'undefined') {
  afficher(`
    <div class="chargement">Connexion Internet nécessaire pour ouvrir ton espace.<br><br>
      <button class="btn contour" onclick="location.reload()">Réessayer</button>
    </div>`);
} else if (!CONFIG.supabaseKey || CONFIG.supabaseKey.includes('COLLE_TA_CLE')) {
  afficher(`
    <div class="carte"><h3>Configuration manquante</h3>
    <p class="doux">Mets ta clé publique Supabase dans config.js.</p></div>`);
} else {
  // Session gardée sur l'appareil : on reste connecté même après avoir fermé l'appli
  db = supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  // SÉCURITÉ : les liens de connexion (e-mail de confirmation, mot de passe oublié) mettent des jetons
  // secrets dans l'adresse. Dès qu'ils sont lus, on les efface de l'adresse : ainsi, un lien copié
  // ou partagé ne contient JAMAIS la connexion de quelqu'un.
  Promise.resolve().then(() => db.auth.getSession()).catch(() => null).finally(nettoyerAdresse);
  // Demande au navigateur de ne pas effacer les données de l'appli (session comprise)
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
  chargerReferentiels().finally(() => {
    db.auth.onAuthStateChange((evenement, session) => {
      if (evenement === 'PASSWORD_RECOVERY') enRecuperation = true;
      setTimeout(() => changerSession(session), 0);
    });
  });
}

// ---------- Service worker et mises à jour automatiques ----------
// À chaque nouvelle version publiée (sw.js + version.json), l'appli déjà ouverte ou
// installée le détecte : bandeau « Mettre à jour ». Passé le délai indiqué dans
// version.json (30 jours par défaut), la mise à jour devient obligatoire.
const MAJ_REPORT = 24 * 3600 * 1000; // « Plus tard » : on redemande 24 h après
let _majVue = false;

async function lireVersion() {
  try {
    const r = await fetch('./version.json?t=' + Date.now(), { cache: 'no-store' });
    return r.ok ? await r.json() : null;
  } catch (e) { return null; }
}

function appliquerMaj() {
  try { localStorage.removeItem('mouss-maj-reporte'); } catch (e) {}
  location.reload();
}

function reporterMaj() {
  try { localStorage.setItem('mouss-maj-reporte', String(Date.now())); } catch (e) {}
  const b = document.getElementById('bandeauMaj');
  if (b) b.remove();
}

async function proposerMaj() {
  if (_majVue) return;
  const v = await lireVersion() || {};
  const publiee = v.publiee_le ? new Date(v.publiee_le + 'T00:00:00') : new Date();
  const limite = new Date(publiee.getTime() + (Number(v.delai_jours) || 30) * 86400000);
  const obligatoire = new Date() > limite;
  let reporte = 0;
  try { reporte = Number(localStorage.getItem('mouss-maj-reporte') || 0); } catch (e) {}
  if (!obligatoire && Date.now() - reporte < MAJ_REPORT) return;
  _majVue = true;
  const notes = v.notes ? `<p style="font-size:.8rem;opacity:.85;margin-top:4px">${esc(v.notes)}</p>` : '';
  const d = document.createElement('div');
  d.id = 'bandeauMaj';
  if (obligatoire) {
    d.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.92);z-index:1000;display:flex;align-items:center;justify-content:center;padding:24px';
    d.innerHTML = `<div class="carte" style="max-width:420px;text-align:center">
        <h3 style="color:var(--or)">Mise à jour obligatoire</h3>
        <p class="doux" style="margin-top:6px">Une nouvelle version de Mouss est disponible depuis plus de ${Number(v.delai_jours) || 30} jours. Mets à jour pour continuer.</p>${notes}
        <button class="btn" onclick="appliquerMaj()">Mettre à jour</button></div>`;
  } else {
    d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:90px;z-index:999;max-width:520px;margin:0 auto';
    d.innerHTML = `<div class="carte" style="box-shadow:0 8px 24px rgba(0,0,0,.6);margin:0">
        <h3 style="color:var(--or)">✦ Nouvelle version de Mouss</h3>${notes}
        <p class="doux" style="font-size:.78rem;margin-top:4px">Obligatoire à partir du ${limite.toLocaleDateString('fr-FR')}.</p>
        <div class="actions"><button class="btn" onclick="appliquerMaj()">Mettre à jour</button>
        <button class="btn contour" onclick="reporterMaj()">Plus tard</button></div></div>`;
  }
  document.body.appendChild(d);
}

if ('serviceWorker' in navigator) {
  const dejaControle = !!navigator.serviceWorker.controller;
  let majEnAttente = false;
  // Mise à jour silencieuse : si l'appli est en arrière-plan, on recharge sans rien demander
  // au retour de l'utilisateur ; s'il est en train de l'utiliser, on lui propose le bandeau.
  const saisieEnCours = () => { const a = document.activeElement; return a && /INPUT|TEXTAREA|SELECT/.test(a.tagName); };
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!dejaControle) return;
    if (document.hidden) majEnAttente = true;
    else proposerMaj();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && majEnAttente && !saisieEnCours()) location.reload();
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then(reg => {
      const chercher = () => reg.update().catch(() => {});
      setInterval(chercher, 30 * 60 * 1000);            // toutes les 30 minutes
      document.addEventListener('visibilitychange', () => { if (!document.hidden) chercher(); });
      window.addEventListener('online', chercher);
    }).catch(err => console.log('Service worker non activé :', err));
  });
}

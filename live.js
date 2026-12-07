// ===== MOUSS — Beauté du Monde : DÉMARRAGE, COMPTES, PROFIL =====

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
function afficher(html) { vue.innerHTML = html; window.scrollTo(0, 0); }
function chargement(t = 'Chargement…') { afficher(`<div class="chargement">${t}</div>`); }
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
    ${onglet === 'connexion' ? formConnexion() : formInscription()}`);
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
      <label>Nom complet</label>
      <input type="text" id="nom" autocomplete="name" required>
      <label>Téléphone</label>
      <input type="tel" id="tel" autocomplete="tel" required>
      <label>E-mail</label>
      <input type="email" id="email" autocomplete="email" required>
      <label>Mot de passe (8 caractères minimum)</label>
      <input type="password" id="mdp" autocomplete="new-password" minlength="8" required>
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
  occupe(b, true, 'Création…');
  const { data, error } = await db.auth.signUp({
    email: $('email').value.trim(),
    password: $('mdp').value,
    options: {
      data: { nom: $('nom').value.trim(), telephone: $('tel').value.trim() },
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

  if (!session) { etat.profil = null; return ecranConnexion(); }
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
  $('btnSortie').style.display = 'block';
  history.replaceState(null, '', location.pathname);

  if (!data.actif) {
    menu(null);
    return afficher(`
      <div class="carte"><h3>Compte désactivé</h3>
      <p class="doux">Contacte-nous : ${esc(CONFIG.contactEmail)}</p></div>`);
  }

  if (data.role === 'admin') {
    return typeof espaceAdmin === 'function' ? espaceAdmin() : espaceProvisoire('Administrateur');
  }
  if (data.role === 'pro') {
    return typeof espacePro === 'function' ? espacePro() : espaceProvisoire('Espace pro');
  }
  return typeof espaceClient === 'function' ? espaceClient() : espaceProvisoire('Espace client');
}

async function deconnexion() {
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
      <label>Adresse${p.role === 'client' ? ' (pour les rendez-vous)' : ''}</label>
      <textarea id="pAdr" rows="2">${esc(p.adresse)}</textarea>
      ${p.role === 'pro' ? `<label>Présentation</label><textarea id="pBio" rows="3">${esc(p.bio)}</textarea>` : ''}
      <button class="btn" id="btnGo">Enregistrer</button>
      <div class="msg" id="msg"></div>
    </form>
    ${blocRole(p)}`);
}

async function enregistrerProfil(e) {
  e.preventDefault();
  const b = $('btnGo');
  occupe(b, true, 'Enregistrement…');
  const maj = {
    nom: $('pNom').value.trim(),
    telephone: $('pTel').value.trim() || null,
    adresse: $('pAdr').value.trim() || null
  };
  if ($('pBio')) maj.bio = $('pBio').value.trim() || null;

  const { data, error } = await db.from('profiles')
    .update(maj).eq('id', etat.profil.id).select().single();
  occupe(b, false, 'Enregistrer');
  if (error) return message('msg', traduire(error));
  etat.profil = data;
  message('msg', 'Profil enregistré.', true);
}

// ---------- Passage client ↔ pro ----------
function blocRole(p) {
  if (p.role === 'client') {
    return `
      <div class="carte" style="margin-top:30px">
        <h3>Tu es coiffeur ou coiffeuse ?</h3>
        <p class="doux">Passe en compte pro pour proposer tes prestations aux clients Mouss.</p>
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
  db = supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey);
  db.auth.onAuthStateChange((evenement, session) => {
    if (evenement === 'PASSWORD_RECOVERY') enRecuperation = true;
    setTimeout(() => changerSession(session), 0);
  });
}

// ---------- Service worker ----------
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .catch(err => console.log('Service worker non activé :', err));
  });
      }

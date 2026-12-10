// ===== MOUSS — Beauté du Monde : NOTIFICATIONS =====
// Cloche en haut de l'écran, compteur en temps réel, liste des notifications,
// et notification du téléphone quand l'appli est ouverte en arrière-plan.

document.head.insertAdjacentHTML('beforeend', `<style>
#btnCloche{position:relative;background:none;border:1px solid #444;color:var(--or);padding:6px 10px;margin-right:8px;font-size:1rem;cursor:pointer;line-height:1}
#btnCloche .pastille{position:absolute;top:-7px;right:-7px;background:var(--rouge);color:#fff;border-radius:10px;min-width:18px;height:18px;font-size:.65rem;display:flex;align-items:center;justify-content:center;padding:0 4px;font-family:Inter,sans-serif}
.notif{display:flex;gap:12px;padding:12px 0;border-bottom:1px solid #2a2a2a;cursor:pointer}
.notif .ico{font-size:1.2rem;width:28px;text-align:center;flex:none}
.notif.nonlue h3{color:var(--or)}
.notif h3{font-size:.95rem;margin:0}
.toast{position:fixed;left:50%;transform:translateX(-50%);bottom:90px;background:var(--noir2);border:1px solid var(--or);color:var(--creme);padding:12px 16px;z-index:998;max-width:92vw;font-size:.9rem;box-shadow:0 6px 20px rgba(0,0,0,.5);cursor:pointer}
</style>`);

const ICONES_NOTIF = {
  reservation: '📅', confirmee: '✓', annulee: '✕', terminee: '★', message: '💬', proposition: '🕒',
  avis: '★', reclamation: '⚠', reclamation_admin: '⚠', sanction: '⚠', verification: '✓', verification_admin: '🪪', portefeuille: '👛'
};
let _nbNonLues = 0, _canalNotifs = null;

async function demarrerNotifs() {
  arreterNotifs();
  majCloche();
  const { count } = await db.from('notifications').select('id', { count: 'exact', head: true })
    .eq('user_id', etat.profil.id).eq('lu', false);
  _nbNonLues = count || 0;
  majCloche();
  _canalNotifs = db.channel('notifs-' + etat.profil.id)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: 'user_id=eq.' + etat.profil.id },
      p => nouvelleNotif(p.new))
    .subscribe();
}

function arreterNotifs() {
  if (_canalNotifs) { db.removeChannel(_canalNotifs); _canalNotifs = null; }
  _nbNonLues = 0;
  const b = document.getElementById('btnCloche');
  if (b && !etat.profil) b.remove();
}

function majCloche() {
  let b = document.getElementById('btnCloche');
  if (!etat.profil) { if (b) b.remove(); return; }
  if (!b) {
    b = document.createElement('button');
    b.id = 'btnCloche';
    b.className = 'libre';
    b.setAttribute('aria-label', 'Notifications');
    b.onclick = ecranNotifs;
    const avant = document.getElementById('btnLangue') || document.getElementById('btnSortie');
    avant.parentNode.insertBefore(b, avant);
  }
  b.innerHTML = '🔔' + (_nbNonLues ? `<span class="pastille">${_nbNonLues > 9 ? '9+' : _nbNonLues}</span>` : '');
}

function nouvelleNotif(n) {
  _nbNonLues++;
  majCloche();
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `<b>${esc(n.titre)}</b>${n.texte ? '<br><span class="doux">' + esc(n.texte) + '</span>' : ''}`;
  t.onclick = () => { t.remove(); allerNotif(n); };
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 6000);
  // Notification du téléphone si l'appli est en arrière-plan
  try {
    if (document.hidden && 'Notification' in window && Notification.permission === 'granted' && navigator.serviceWorker) {
      navigator.serviceWorker.ready.then(reg => reg.showNotification('Mouss · ' + n.titre, {
        body: n.texte || '', icon: 'icon-192.png', badge: 'icon-192.png', tag: 'mouss-' + n.id
      }));
    }
  } catch (e) {}
}

async function ecranNotifs() {
  activerMenu(null);
  chargement();
  const { data, error } = await db.from('notifications').select('*')
    .eq('user_id', etat.profil.id).order('created_at', { ascending: false }).limit(50);
  if (error) return erreurEcran(error);
  window._notifs = data;
  const peutNotifier = 'Notification' in window && Notification.permission === 'default';
  afficher(`
    <h2>Notifications</h2>
    ${peutNotifier ? `<div class="carte"><p class="doux" style="font-size:.85rem">Reçois aussi une notification sur ton téléphone quand l'appli est ouverte en arrière-plan.</p>
      <button class="btn contour" onclick="activerNotifsTel()">Activer les notifications du téléphone</button></div>` : ''}
    ${data.length ? data.map((n, i) => `
      <div class="notif ${n.lu ? '' : 'nonlue'}" onclick="allerNotif(window._notifs[${i}])">
        <div class="ico">${ICONES_NOTIF[n.type] || '•'}</div>
        <div style="flex:1">
          <h3>${esc(n.titre)}</h3>
          ${n.texte ? `<p class="doux" style="font-size:.85rem">${esc(n.texte)}</p>` : ''}
          <p class="doux" style="font-size:.7rem">${new Date(n.created_at).toLocaleString(typeof locale === 'function' ? locale() : 'fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
        </div>
      </div>`).join('') : '<p class="doux">Aucune notification pour le moment.</p>'}`);
  if (data.some(n => !n.lu)) {
    await db.rpc('marquer_notifs_lues');
    _nbNonLues = 0;
    majCloche();
  }
}

async function activerNotifsTel() {
  try {
    const r = await Notification.requestPermission();
    if (r === 'granted' && navigator.serviceWorker) {
      const reg = await navigator.serviceWorker.ready;
      reg.showNotification('Mouss', { body: 'Les notifications sont activées.', icon: 'icon-192.png' });
    }
  } catch (e) {}
  ecranNotifs();
}

function allerNotif(n) {
  if (!n) return;
  const role = etat.profil.role;
  const conv = ['message', 'proposition'].includes(n.type);
  if (conv && n.reservation_id && typeof ouvrirConversation === 'function') return ouvrirConversation(n.reservation_id);
  if (n.type === 'securite' && typeof ecranProfil === 'function') { activerMenu('profil'); return ecranProfil(); }
  if (role === 'admin') {
    if (n.type === 'inscription' && n.cible_id && typeof admProfil === 'function') { activerMenu('tableau'); return admProfil(n.cible_id); }
    if (n.type === 'photo' && typeof admPhotos === 'function') { activerMenu('tableau'); return admPhotos(); }
    if (n.type === 'moderation' && typeof admModeration === 'function') { activerMenu('tableau'); return admModeration(); }
    if (n.type === 'reclamation_admin' && typeof admReclamations === 'function') { activerMenu('tableau'); return admReclamations(); }
    if (n.type === 'verification_admin' && typeof admVerifications === 'function') { activerMenu('tableau'); return admVerifications(); }
    if (['fraude', 'sanction'].includes(n.type) && typeof admSuivi === 'function') { activerMenu('tableau'); return admSuivi(); }
    activerMenu('tableau'); return admTableau();
  }
  if (role === 'pro') {
    if (n.type === 'avis' && typeof proAvis === 'function') { activerMenu('planning'); return proAvis(); }
    if (n.type === 'verification' && typeof proVerification === 'function') { activerMenu('planning'); return proVerification(); }
    if (n.type === 'portefeuille' && typeof proPortefeuille === 'function') { activerMenu('planning'); return proPortefeuille(); }
    activerMenu('planning'); return proPlanning();
  }
  if (typeof cliMesRdv === 'function') { activerMenu('rdv'); return cliMesRdv(); }
}

// ===== MOUSS — Beauté du Monde : MESSAGES ET CHANGEMENTS D'HORAIRE =====

document.head.insertAdjacentHTML('beforeend', `<style>
.fil{display:flex;flex-direction:column;gap:8px;margin:14px 0}
.bulle{max-width:80%;padding:10px 12px;font-size:.92rem;line-height:1.45;word-wrap:break-word}
.bulle.moi{align-self:flex-end;background:var(--or);color:var(--noir)}
.bulle.lui{align-self:flex-start;background:var(--noir2);border:1px solid #333}
.bulle .heure{display:block;font-size:.65rem;opacity:.65;margin-top:4px}
.proposition{background:var(--noir2);border-left:3px solid var(--orange);padding:14px;margin:12px 0}
.envoi{display:flex;gap:8px;position:sticky;bottom:84px;background:var(--noir);padding:10px 0}
.envoi textarea{flex:1;resize:none}
.envoi .btn{width:auto;margin:0;padding:0 18px}
</style>`);

let _conv = null;      // rendez-vous ouvert
let _canal = null;     // abonnement temps réel

function quitterConversation() {
  if (_canal) { db.removeChannel(_canal); _canal = null; }
  _conv = null;
  const role = etat.profil.role;
  if (role === 'pro' && typeof proPlanning === 'function') { activerMenu('planning'); return proPlanning(); }
  if (role === 'admin' && typeof espaceAdmin === 'function') return espaceAdmin();
  activerMenu('rdv');
  if (typeof cliMesRdv === 'function') cliMesRdv();
}

async function ouvrirConversation(id) {
  if (!_conv || _conv.id !== id) chargement();
  const moi = etat.profil.id;

  const [r, msgs, props] = await Promise.all([
    db.from('reservations')
      .select('id, debut, fin, statut, client_id, pro_id, formule:formules(nom), prestation:prestations(nom), client:profiles!reservations_client_id_fkey(nom), pro:profiles!reservations_pro_id_fkey(nom)')
      .eq('id', id).single(),
    db.from('messages').select('id, auteur_id, contenu, lu, created_at').eq('reservation_id', id).order('created_at'),
    db.from('propositions_horaire').select('id, propose_par, nouveau_debut, message, statut, created_at')
      .eq('reservation_id', id).order('created_at', { ascending: false }).limit(5)
  ]);
  if (r.error) return erreurEcran(r.error);
  const rdv = r.data;
  _conv = rdv;

  const estClient = rdv.client_id === moi;
  const autre = estClient ? (rdv.pro && rdv.pro.nom) : (rdv.client && rdv.client.nom);
  const titre = rdv.formule ? '✦ Formule ' + esc(rdv.formule.nom) : esc(rdv.prestation && rdv.prestation.nom);
  const modifiable = ['en_attente', 'confirmee'].includes(rdv.statut) && new Date(rdv.debut) > new Date();

  // Proposition en cours
  const enCours = (props.data || []).find(p => p.statut === 'en_attente');
  let blocProposition = '';
  if (enCours) {
    const deMoi = enCours.propose_par === moi;
    blocProposition = `
      <div class="proposition">
        <h3>${deMoi ? 'Ta proposition' : 'Nouvel horaire proposé'}</h3>
        <p style="margin-top:6px;text-transform:capitalize"><b>${fmtJour(enCours.nouveau_debut)} à ${fmtHeure(enCours.nouveau_debut)}</b></p>
        ${enCours.message ? `<p class="doux" style="font-style:italic">« ${esc(enCours.message)} »</p>` : ''}
        ${deMoi
          ? `<p class="doux" style="font-size:.85rem">En attente de la réponse de ${esc(autre || 'l\'autre personne')}.</p>`
          : `<div class="actions">
               <button class="btn" onclick="repondreProposition(${JSON.stringify(enCours.id).replace(/"/g, '&quot;')}, true)">Accepter</button>
               <button class="btn contour" onclick="repondreProposition(${JSON.stringify(enCours.id).replace(/"/g, '&quot;')}, false)">Refuser</button>
             </div>`}
        <div class="msg" id="msgProp"></div>
      </div>`;
  }
  const derniere = (props.data || []).find(p => p.statut === 'acceptee' || p.statut === 'refusee');
  const infoDerniere = !enCours && derniere
    ? `<p class="doux" style="font-size:.8rem">Dernière proposition ${derniere.statut === 'acceptee' ? 'acceptée ✓' : 'refusée'}.</p>` : '';

  const formProposer = modifiable ? `
    <details class="carte" style="padding:0">
      <summary style="padding:14px;cursor:pointer;color:var(--or)">📅 Proposer un autre horaire</summary>
      <div style="padding:0 14px 14px">
        <label>Nouvelle date</label>
        <input type="date" id="pDate" min="${aujourdhui()}">
        <label>Nouvelle heure</label>
        <input type="time" id="pHeure" step="900">
        <label>Message (optionnel)</label>
        <input type="text" id="pMsg" placeholder="Ex : je peux plutôt l'après-midi">
        <button class="btn contour" id="btnProp" onclick="proposerHoraire()">Envoyer la proposition</button>
        <div class="msg" id="msgProp2"></div>
      </div>
    </details>` : '';

  const fil = (msgs.data || []).map(m => `
    <div class="bulle ${m.auteur_id === moi ? 'moi' : 'lui'}">
      ${esc(m.contenu).replace(/\n/g, '<br>')}
      <span class="heure">${fmtHeure(m.created_at)} · ${new Date(m.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</span>
    </div>`).join('');

  afficher(`
    <button class="lien" style="margin:0 0 12px" onclick="quitterConversation()">← Retour</button>
    <h2>${esc(autre || 'Conversation')}</h2>
    <div class="carte">
      <h3>${titre}</h3>
      <p class="doux" style="text-transform:capitalize">${fmtJour(rdv.debut)} à ${fmtHeure(rdv.debut)}</p>
    </div>
    ${blocProposition}
    ${infoDerniere}
    ${formProposer}
    <div class="fil" id="fil">${fil || '<p class="doux centre" style="padding:20px 0">Aucun message pour le moment.</p>'}</div>
    <div class="envoi">
      <textarea id="mTexte" rows="2" maxlength="2000" placeholder="Écris ton message…"></textarea>
      <button class="btn" id="btnEnvoi" onclick="envoyerMessage()">➤</button>
    </div>
    <div class="msg" id="msgEnvoi"></div>`);

  const filEl = $('fil');
  if (filEl) filEl.lastElementChild && filEl.lastElementChild.scrollIntoView({ block: 'end' });

  db.rpc('marquer_lus', { p_reservation: id });
  abonnerConversation(id);
}

function abonnerConversation(id) {
  if (_canal && _canal.topic === 'realtime:conv-' + id) return;
  if (_canal) db.removeChannel(_canal);
  _canal = db.channel('conv-' + id)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: 'reservation_id=eq.' + id },
      () => { if (_conv && _conv.id === id) ouvrirConversation(id); })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'propositions_horaire', filter: 'reservation_id=eq.' + id },
      () => { if (_conv && _conv.id === id) ouvrirConversation(id); })
    .subscribe();
}

async function envoyerMessage() {
  const texte = $('mTexte').value.trim();
  if (!texte || !_conv) return;
  const b = $('btnEnvoi');
  occupe(b, true);
  // Modération : un message insultant, raciste, haineux, menaçant, sexuel ou politique n'est pas livré
  const verif = await db.rpc('verifier_texte', { p_texte: texte, p_contexte: 'message', p_reservation: _conv.id });
  if (!verif.error && verif.data) {
    occupe(b, false);
    return message('msgEnvoi', `Message non envoyé : il contient des propos interdits (${verif.data}). Merci de rester courtois et de ne parler que du rendez-vous.`);
  }
  const { error } = await db.from('messages').insert({
    reservation_id: _conv.id, auteur_id: etat.profil.id, contenu: texte
  });
  occupe(b, false);
  if (error) return message('msgEnvoi', traduire(error));
  ouvrirConversation(_conv.id);
}

async function proposerHoraire() {
  const d = $('pDate').value;
  const h = $('pHeure').value;
  if (!d || !h) return message('msgProp2', 'Choisis une date et une heure.');
  const iso = typeof parisISO === 'function' ? parisISO(d, h) : new Date(`${d}T${h}:00`).toISOString();
  if (new Date(iso).getTime() < Date.now() + 2 * 3600000) {
    return message('msgProp2', "L'horaire doit être au moins 2 heures plus tard.");
  }
  const b = $('btnProp');
  occupe(b, true, 'Envoi…');
  const { error } = await db.rpc('proposer_horaire', {
    p_reservation: _conv.id, p_debut: iso, p_message: $('pMsg').value.trim() || null
  });
  occupe(b, false, 'Envoyer la proposition');
  if (error) return message('msgProp2', traduire(error));
  ouvrirConversation(_conv.id);
}

async function repondreProposition(idProposition, accepter) {
  if (!accepter && !confirm('Refuser cet horaire ?')) return;
  const { error } = await db.rpc('repondre_proposition', { p_proposition: idProposition, p_accepter: accepter });
  if (error) {
    const m = error.code === '23P01'
      ? 'Ce nouvel horaire est déjà pris dans le planning du coiffeur.'
      : traduire(error);
    return message('msgProp', m);
  }
  ouvrirConversation(_conv.id);
    }

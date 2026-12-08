// ===== MOUSS — Beauté du Monde : VÉRIFICATION D'IDENTITÉ DES PROS =====
// Documents dans un espace privé (pro concerné + admin seulement).
// À la validation, les fichiers sont supprimés : il ne reste que « Identité vérifiée ».

const SUPPRIMER_APRES_VALIDATION = true;
const TYPES_PIECE = {
  identite: "Carte d'identité ou passeport",
  titre_sejour: 'Titre de séjour',
  permis: 'Permis de conduire'
};

// Petit badge réutilisable (fiche et liste des coiffeurs)
function badgeVerifie(notes) {
  return notes && notes.verifie ? `<span class="badge" style="border-color:var(--vert);color:var(--vert)">✓ Identité vérifiée</span>` : '';
}

async function envoyerJustificatif(fichier, type, face) {
  const pdf = fichier.type === 'application/pdf';
  let blob = fichier, ext = 'pdf', mime = 'application/pdf';
  if (!pdf) {
    // Image réduite mais assez nette pour être lue (1600 px)
    blob = await reduirePhoto(fichier, 1600, 0.85);
    ext = 'jpg'; mime = 'image/jpeg';
  } else if (fichier.size > 3145728) {
    throw new Error('PDF trop lourd (3 Mo maximum). Envoie plutôt une photo du document.');
  }
  const chemin = `${etat.profil.id}/${type}-${face}-${Date.now()}.${ext}`;
  const { error } = await db.storage.from('justificatifs').upload(chemin, blob, { contentType: mime });
  if (error) throw error;
  const r = await db.from('justificatifs').insert({ pro_id: etat.profil.id, type, face, chemin });
  if (r.error) { db.storage.from('justificatifs').remove([chemin]); throw r.error; }
}

// ---------- ESPACE PRO ----------
function blocVerification(v) {
  const statut = v ? v.statut : null;
  const texte = statut === 'verifie' ? '✓ Identité vérifiée'
    : statut === 'en_attente' ? 'Vérification en cours'
    : statut === 'refuse' ? 'Vérification refusée : touche pour corriger'
    : 'Fais vérifier ton identité';
  const couleur = statut === 'verifie' ? 'var(--vert)' : statut === 'refuse' ? 'var(--rouge)' : 'var(--or)';
  return `<div class="carte choix" onclick="proVerification()" style="border-left-color:${couleur}">
      <h3 style="color:${couleur}">${texte}</h3>
      <p class="doux" style="font-size:.85rem">${statut === 'verifie'
        ? 'Le badge apparaît sur ta fiche : les clientes te font davantage confiance.'
        : "Envoie ta pièce d'identité : une fois validée, le badge « Identité vérifiée » s'affiche sur ta fiche."}</p>
    </div>`;
}

async function proVerification() {
  chargement();
  const [v, docs] = await Promise.all([
    db.from('verifications_pro').select('*').eq('pro_id', etat.profil.id).maybeSingle(),
    db.from('justificatifs').select('*').eq('pro_id', etat.profil.id).order('created_at')
  ]);
  if (docs.error) return erreurEcran(docs.error);
  const ver = v.data, liste = docs.data;
  window._mesDocs = liste;
  const verrouille = ver && ['verifie', 'en_attente'].includes(ver.statut);
  afficher(`
    <button class="lien" style="margin:0 0 12px" onclick="proPlanning()">← Planning</button>
    <h2>Vérification d'identité</h2>
    ${ver && ver.statut === 'verifie' ? `
      <div class="carte" style="border-left-color:var(--vert)">
        <h3 style="color:var(--vert)">✓ Identité vérifiée</h3>
        <p class="doux">${esc(TYPES_PIECE[ver.type_piece] || '')}${ver.traite_le ? ' · le ' + new Date(ver.traite_le).toLocaleDateString('fr-FR') : ''}</p>
        <p class="doux" style="font-size:.8rem">Tes documents ont été supprimés après la vérification.</p>
      </div>` : ''}
    ${ver && ver.statut === 'en_attente' ? `
      <div class="carte"><h3>Vérification en cours</h3>
      <p class="doux">L'équipe Mouss examine tes documents. Tu recevras une notification.</p></div>` : ''}
    ${ver && ver.statut === 'refuse' ? `
      <div class="carte" style="border-left-color:var(--rouge)"><h3 style="color:var(--rouge)">Vérification refusée</h3>
      <p class="doux">${esc(ver.motif || "Envoie une pièce d'identité lisible et en cours de validité.")}</p></div>` : ''}

    ${ver && ver.statut === 'verifie' ? '' : `
      <p class="doux" style="margin:10px 0">🔒 Tes documents sont stockés dans un espace privé : seule l'équipe Mouss peut les voir, uniquement pour la vérification. Ils sont supprimés dès que ton identité est validée.</p>
      ${liste.length ? `<div class="jour">Documents envoyés</div>` + liste.map(d => `
        <div class="ligne">
          <span class="nom">${esc(TYPES_PIECE[d.type])} · ${d.face === 'verso' ? 'verso' : 'recto'}</span>
          ${verrouille ? '' : `<button class="lien" style="margin:0;color:var(--rouge)" onclick="proSupprimerJustif(${d.id})">Supprimer</button>`}
        </div>`).join('') : ''}
      ${verrouille ? '' : `
        <div class="jour">Ajouter un document</div>
        <label>Type de pièce</label>
        <select id="jType">${Object.entries(TYPES_PIECE).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select>
        <label class="boutonFichier">📄 Recto (face avant)
          <input type="file" accept="image/*,application/pdf" onchange="proAjouterJustif(this, 'recto')">
        </label>
        <label class="boutonFichier">📄 Verso (face arrière, sauf passeport)
          <input type="file" accept="image/*,application/pdf" onchange="proAjouterJustif(this, 'verso')">
        </label>
        <p class="doux" style="font-size:.8rem">Photo nette, document entier, sans reflet, et en cours de validité.</p>
        <div class="msg" id="msgJ"></div>
        ${liste.length ? `<button class="btn" id="btnDemande" onclick="proDemanderVerif()">Envoyer pour vérification</button>` : ''}`}`}`);
}

async function proAjouterJustif(input, face) {
  const f = input.files && input.files[0];
  if (!f) return;
  message('msgJ', 'Envoi du document…', true);
  try {
    await envoyerJustificatif(f, $('jType').value, face);
    proVerification();
  } catch (e) {
    message('msgJ', traduire(e));
  }
}

async function proSupprimerJustif(id) {
  if (!confirm('Supprimer ce document ?')) return;
  const d = (window._mesDocs || []).find(x => x.id === id);
  const { error } = await db.from('justificatifs').delete().eq('id', id);
  if (error) return alert(traduire(error));
  if (d) db.storage.from('justificatifs').remove([d.chemin]);
  proVerification();
}

async function proDemanderVerif() {
  const b = $('btnDemande');
  occupe(b, true, 'Envoi…');
  const { error } = await db.rpc('demander_verification');
  occupe(b, false, 'Envoyer pour vérification');
  if (error) return message('msgJ', traduire(error));
  proVerification();
}

// ---------- ADMIN ----------
async function admVerifications(onglet) {
  onglet = onglet || 'en_attente';
  chargement();
  const { data, error } = await db.from('verifications_pro')
    .select('pro_id, statut, motif, type_piece, demande_le, traite_le, pro:profiles!verifications_pro_pro_id_fkey(nom, telephone, ville)')
    .eq('statut', onglet).order('demande_le', { ascending: onglet === 'en_attente' }).limit(100);
  if (error) return erreurEcran(error);
  const ids = data.map(v => v.pro_id);
  const docs = ids.length ? await db.from('justificatifs').select('*').in('pro_id', ids).order('created_at') : { data: [] };
  const parPro = {};
  (docs.data || []).forEach(d => { (parPro[d.pro_id] = parPro[d.pro_id] || []).push(d); });
  window._docsAdm = parPro;
  const lib = { en_attente: 'À vérifier', verifie: 'Vérifiés', refuse: 'Refusés' };
  afficher(`
    <button class="lien" style="margin:0 0 12px" onclick="admTableau()">← Tableau</button>
    <h2>Vérifications d'identité</h2>
    <div class="onglets">${Object.entries(lib).map(([k, v]) => `<button class="${k === onglet ? 'actif' : ''}" onclick="admVerifications('${k}')">${v}</button>`).join('')}</div>
    <p class="doux" style="font-size:.8rem;margin-bottom:10px">Vérifie que le nom correspond au compte, que le document est lisible et en cours de validité. ${SUPPRIMER_APRES_VALIDATION ? 'À la validation, les documents sont supprimés automatiquement.' : ''}</p>
    ${data.length ? data.map(v => `
      <div class="carte">
        <h3>${esc(v.pro && v.pro.nom || '—')}</h3>
        <p class="doux" style="font-size:.85rem">${esc(v.pro && v.pro.telephone || '')}${v.pro && v.pro.ville ? ' · ' + esc(v.pro.ville) : ''}</p>
        <p class="doux" style="font-size:.75rem">Demande du ${new Date(v.demande_le).toLocaleDateString('fr-FR')}${v.statut === 'verifie' ? ' · ' + esc(TYPES_PIECE[v.type_piece] || '') : ''}</p>
        ${v.motif ? `<p class="doux" style="font-size:.85rem">Motif : ${esc(v.motif)}</p>` : ''}
        ${(parPro[v.pro_id] || []).map(d => `
          <button class="btn contour" style="margin-top:8px" onclick="admVoirJustif(${d.id}, '${v.pro_id}')">👁 ${esc(TYPES_PIECE[d.type])} · ${d.face}</button>`).join('')}
        ${v.statut === 'en_attente' ? `
          <label>Motif en cas de refus</label>
          <input id="motif-${v.pro_id}" placeholder="Ex : photo floue, document expiré">
          <div class="actions">
            <button class="btn" onclick="admTraiterVerif('${v.pro_id}', true)">Valider</button>
            <button class="btn contour" style="border-color:var(--rouge);color:var(--rouge)" onclick="admTraiterVerif('${v.pro_id}', false)">Refuser</button>
          </div>` : ''}
        ${v.statut !== 'en_attente' && (parPro[v.pro_id] || []).length ? `<button class="lien" style="color:var(--rouge)" onclick="admSupprDocs('${v.pro_id}')">Supprimer les documents</button>` : ''}
        <div class="msg" id="mv-${v.pro_id}"></div>
      </div>`).join('') : '<p class="doux">Aucune demande ici.</p>'}`);
}

async function admVoirJustif(id, proId) {
  const d = (window._docsAdm[proId] || []).find(x => x.id === id);
  if (!d) return;
  const { data, error } = await db.storage.from('justificatifs').createSignedUrl(d.chemin, 300);
  if (error) return message('mv-' + proId, traduire(error));
  if (/\.pdf$/i.test(d.chemin)) window.open(data.signedUrl, '_blank');
  else voirPhoto(data.signedUrl);
}

async function admSupprimerFichiers(proId) {
  const docs = window._docsAdm[proId] || [];
  if (!docs.length) return;
  await db.storage.from('justificatifs').remove(docs.map(d => d.chemin));
  await db.from('justificatifs').delete().eq('pro_id', proId);
}

async function admTraiterVerif(proId, valider) {
  const motif = valider ? null : ($('motif-' + proId).value.trim() || null);
  if (!valider && !motif) return message('mv-' + proId, 'Indique le motif du refus : le pro le verra.');
  if (!confirm(valider ? 'Valider l\'identité de ce pro ?' + (SUPPRIMER_APRES_VALIDATION ? ' Ses documents seront supprimés.' : '') : 'Refuser cette vérification ?')) return;
  const { error } = await db.rpc('traiter_verification', { p_pro: proId, p_valider: valider, p_motif: motif });
  if (error) return message('mv-' + proId, traduire(error));
  if (valider && SUPPRIMER_APRES_VALIDATION) await admSupprimerFichiers(proId);
  admVerifications('en_attente');
}

async function admSupprDocs(proId) {
  if (!confirm('Supprimer définitivement les documents de ce pro ?')) return;
  await admSupprimerFichiers(proId);
  admVerifications();
}

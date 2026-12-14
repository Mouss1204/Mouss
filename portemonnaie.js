// ===== MOUSS — Beauté du Monde : PORTE-MONNAIE ET FORMULES DES PROS =====
// Essentiel : 0 €/mois, commission 8 % (jusqu'à 5 % avec beaucoup de clientes).
// Premium : 19 €/mois + 3 %, en haut des résultats, badge, 20 photos, statistiques.
// La commission est prise dans le porte-monnaie quand le pro accepte un rendez-vous.

const RECHARGE_MIN = 1; // en euros, converti dans la devise du pro
const FONCTION_RECHARGE = (window.CONFIG && CONFIG.fonctionRecharge) || 'swift-processor'; // adresse réelle de la fonction « recharge + retrait » dans Supabase
const LIB_MOUV = { recharge: 'Recharge', commission: 'Commission', remboursement: 'Remboursement', premium: 'Premium', ajustement: 'Correction' };

function badgePremium(notes) {
  return notes && notes.premium ? `<span class="badge" title="Pro abonné à Mouss : mis en avant dans les résultats">✦ Premium · mis en avant</span>` : '';
}

async function monPortefeuille() {
  const moi = etat.profil.id;
  const [pf, ab, of] = await Promise.all([
    db.from('portefeuilles').select('solde').eq('pro_id', moi).maybeSingle(),
    db.from('abonnements_pro').select('*').eq('pro_id', moi).maybeSingle(),
    db.rpc('mon_offre')
  ]);
  const premium = !!(ab.data && ab.data.premium_jusqu && new Date(ab.data.premium_jusqu) > new Date());
  // Offre de bienvenue : 'attente' (aucune cliente encore), 'active' (clientes offertes restantes), 'finie', 'deja_utilisee'
  const o = (of && !of.error && of.data) || null;
  const offre = o && o.statut === 'active' ? Number(o.restantes || 0) : 0;
  const offreAttente = !!(o && o.statut === 'attente');
  const offreUtilisee = !!(o && o.statut === 'deja_utilisee');
  return { ok: !pf.error, solde: Number((pf.data || {}).solde || 0), ab: ab.data || null, premium, offre, offreAttente, offreUtilisee };
}

// Carte affichée dans le planning
function blocPortefeuille(p) {
  if (!p || !p.ok) return '';
  const bas = p.solde < 5;
  return `<div class="carte choix" onclick="proPortefeuille()" style="${bas ? 'border-left-color:var(--rouge)' : ''}">
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:center">
        <h3>👛 Porte-monnaie</h3>
        <span style="font-size:1.2rem;color:${bas ? 'var(--rouge)' : 'var(--or)'};font-weight:600">${fmtPrix(p.solde)}</span>
      </div>
      ${p.offre ? `<p style="font-size:.85rem;color:var(--vert);margin:4px 0 0">🎁 Encore ${p.offre} cliente${p.offre > 1 ? 's' : ''} sans commission</p>` : ''}
      ${p.offreAttente ? `<p style="font-size:.85rem;color:var(--vert);margin:4px 0 0">🎁 Tes 3 premières clientes sans commission</p>` : ''}
      <p class="doux" style="font-size:.85rem">${p.premium ? '✦ Formule Premium' : 'Formule Essentiel'}${p.solde < 0 ? ' · Solde négatif : recharge ton porte-monnaie' : bas ? ' · Pense à recharger ton porte-monnaie' : ''}</p>
    </div>`;
}

async function proPortefeuille() {
  chargement();
  const p = await monPortefeuille();
  const [mv, prixP] = await Promise.all([
    db.from('mouvements_portefeuille').select('*').eq('pro_id', etat.profil.id).order('created_at', { ascending: false }).limit(50),
    db.rpc('prix_premium', { p_pro: etat.profil.id })
  ]);
  if (mv.error) return erreurEcran(mv.error);
  const prix = Number(prixP.data || convertir(19));
  const fin = p.ab && p.ab.premium_jusqu ? new Date(p.ab.premium_jusqu).toLocaleDateString('fr-FR') : '';
  afficher(`
    <button class="lien" style="margin:0 0 12px" onclick="proPlanning()">← Planning</button>
    <h2>Porte-monnaie</h2>
    <div class="carte" style="text-align:center">
      <p class="doux">Solde disponible</p>
      <p style="font-family:'Playfair Display',serif;font-size:2.4rem;color:${p.solde < 0 ? 'var(--rouge)' : 'var(--or)'}">${fmtPrix(p.solde)}</p>
      ${p.solde < 0 ? `<p style="color:var(--rouge);font-size:.9rem;margin-bottom:6px">Ton solde est négatif : recharge ton porte-monnaie pour continuer à accepter des rendez-vous.</p>` : ''}
      <p class="doux" style="font-size:.8rem">Tes clientes te paient en espèces. La commission Mouss est prise ici quand tu acceptes un rendez-vous, et rendue s'il est annulé.</p>
      <p class="doux" style="font-size:.8rem">Découvert autorisé jusqu'à ${fmtPrix(-Math.max(1, convertir(5)))} : au-delà, recharge pour accepter.</p>
    </div>

    <div class="jour">Recharger</div>
    <label>Montant (${fmtPrix(Math.max(1, convertir(RECHARGE_MIN)))} minimum)</label>
    <div style="display:flex;gap:8px">
      <input type="number" id="mRech" min="${Math.max(1, convertir(RECHARGE_MIN))}" step="1" value="${Math.max(1, convertir(RECHARGE_MIN))}" inputmode="decimal">
      <button class="btn" style="margin:0;width:auto;padding:0 18px" onclick="proRecharger()">Recharger</button>
    </div>
    ${typeof blocCarteSecurite === 'function' ? blocCarteSecurite('enrCarteRech') : ''}
    <div class="msg" id="msgRech"></div>
    ${Number(p.solde) > 0 ? `<button class="btn contour" style="margin-top:10px" onclick="proRetirerSolde()">💳 Retirer mon solde sur ma carte</button>
    <p class="fourchette">Remboursé automatiquement sur la carte qui a servi à recharger. Envoyé tout de suite par Mouss ; ta banque l'affiche en général sous quelques jours.</p>` : ''}

    ${p.offre ? `<div class="carte" style="border-left-color:var(--vert)">
      <h3>🎁 Bienvenue chez Mouss</h3>
      <p class="doux">Il te reste <b>${p.offre} cliente${p.offre > 1 ? 's' : ''} sans commission (0 %)</b> : tu gardes 100 % de ce que tu gagnes sur ${p.offre > 1 ? 'ces rendez-vous' : 'ce rendez-vous'}. Un rendez-vous offert puis annulé ne compte pas.</p>
    </div>` : ''}
    ${p.offreAttente ? `<div class="carte" style="border-left-color:var(--vert)">
      <h3>🎁 Bienvenue chez Mouss</h3>
      <p class="doux">Tes <b>3 premières clientes</b> sont <b>sans commission (0 %)</b> : tu gardes 100 % de ce que tu gagnes sur tes 3 premiers rendez-vous acceptés.</p>
    </div>` : ''}
    ${p.offreUtilisee ? `<p class="doux" style="font-size:.8rem">L'offre de bienvenue (3 clientes sans commission) a déjà été utilisée avec ce numéro de téléphone.</p>` : ''}
    <div class="jour">Ma formule</div>
    <div class="carte" style="${!p.premium ? 'border-left-color:var(--vert)' : 'opacity:.85'}">
      <div style="display:flex;justify-content:space-between;gap:10px"><h3>Essentiel</h3>${!p.premium ? '<span class="badge" style="border-color:var(--vert);color:var(--vert)">Ta formule</span>' : ''}</div>
      <p class="doux">0 € par mois · commission de 8 % par rendez-vous accepté, qui baisse jusqu'à 5 % quand tu as beaucoup de clientes.</p>
      ${p.premium && p.ab && p.ab.renouveler ? `<button class="btn contour" onclick="proFormule('essentiel')">Revenir à Essentiel</button>` : ''}
      ${p.premium && p.ab && !p.ab.renouveler ? `<p class="doux" style="font-size:.8rem">Tu repasses en Essentiel le ${fin}.</p>` : ''}
    </div>
    <div class="carte" style="${p.premium ? 'border-left-color:var(--vert)' : ''}">
      <div style="display:flex;justify-content:space-between;gap:10px"><h3>✦ Premium</h3>${p.premium ? '<span class="badge" style="border-color:var(--vert);color:var(--vert)">Ta formule</span>' : ''}</div>
      <p class="doux">${fmtPrix(prix)} par mois · commission de seulement 3 %.</p>
      <ul class="doux" style="font-size:.85rem;margin:8px 0 0 18px;line-height:1.7">
        <li>En haut des résultats de recherche</li>
        <li>Badge « ✦ Premium » sur ta fiche</li>
        <li>20 photos de réalisations au lieu de 8</li>
        <li>Tes statistiques : chiffre d'affaires, clientes fidèles</li>
      </ul>
      ${p.premium ? `<p class="doux" style="font-size:.8rem;margin-top:8px">${p.ab.renouveler ? 'Renouvelé automatiquement le ' + fin + ' avec ton porte-monnaie.' : 'Actif jusqu\'au ' + fin + '.'}</p>
          ${!p.ab.renouveler ? `<button class="btn" onclick="proFormule('premium')">Réactiver le renouvellement</button>` : `<button class="btn contour" onclick="proStats()">📊 Mes statistiques</button>`}`
        : `<button class="btn" onclick="proFormule('premium')">Passer Premium · ${fmtPrix(prix)}</button>`}
      <div class="msg" id="msgForm"></div>
    </div>

    <div class="jour">Historique</div>
    ${mv.data.length ? mv.data.map(m => `
      <div class="ligne">
        <span class="nom">${esc(LIB_MOUV[m.type] || m.type)}<br><span class="doux" style="font-size:.75rem">${esc(m.libelle || '')} · ${new Date(m.created_at).toLocaleDateString('fr-FR')}</span></span>
        <b style="color:${Number(m.montant) >= 0 ? 'var(--vert)' : 'var(--creme)'};white-space:nowrap">${Number(m.montant) >= 0 ? '+' : ''}${fmtPrix(Number(m.montant))}</b>
      </div>`).join('') : '<p class="doux">Aucun mouvement pour le moment.</p>'}
    <p class="doux" style="font-size:.75rem;margin-top:14px">Le solde sert uniquement à payer les services Mouss. Tu peux retirer ton solde à tout moment avec le bouton « Retirer mon solde ». Pour toute question : ${esc(CONFIG.contactEmail)}.</p>`);
}

// Retrait du solde : remboursement automatique sur la carte de recharge
async function proRetirerSolde() {
  if (!confirm("Retirer tout ton solde ? Il sera remboursé sur la carte bancaire qui a servi à recharger ton porte-monnaie.")) return;
  try {
    const d = await appelFonction(FONCTION_RECHARGE, { retirer: true });
    alert(`✅ ${fmtPrix(d.rendu, d.devise)} envoyés sur ta carte.` + (d.restant > 0 ? `\n${fmtPrix(d.restant, d.devise)} restent dans ton porte-monnaie (cadeaux ou corrections non remboursables sur carte : écris-nous).` : ''));
  } catch (e) { alert(traduire(e)); }
  if (typeof proPortefeuille === 'function') proPortefeuille();
}

// Recharge par carte : page de paiement sécurisée Stripe, puis retour dans Mouss
async function proRecharger() {
  const min = Math.max(1, convertir(RECHARGE_MIN));
  const montant = Number(String($('mRech').value).replace(',', '.'));
  if (!(montant >= min)) return message('msgRech', `Le minimum est de ${fmtPrix(min)}.`);
  message('msgRech', 'Ouverture du paiement sécurisé…', true);
  try {
    const enregistrer = !!(document.getElementById('enrCarteRech') || {}).checked;
    const { data, error } = await db.functions.invoke(FONCTION_RECHARGE, { body: { montant, enregistrer } });
    if (error) {
      let texte = error.message;
      try { const j = await error.context.json(); if (j && j.erreur) texte = j.erreur; } catch (e) {}
      throw new Error(texte);
    }
    if (!data || !data.url) throw new Error('Paiement indisponible pour le moment.');
    location.href = data.url;
  } catch (e) {
    message('msgRech', `${traduire(e)} Tu peux aussi recharger par virement : contacte ${CONFIG.contactEmail}.`);
  }
}

// Retour de la page de paiement Stripe
const _retourRecharge = new URLSearchParams(location.search).get('recharge');
if (_retourRecharge) {
  let essais = 0;
  const attendre = setInterval(async () => {
    essais++;
    if (!(etat && etat.profil && etat.profil.role === 'pro' && typeof db !== 'undefined')) {
      if (essais > 40) clearInterval(attendre);
      return;
    }
    clearInterval(attendre);
    if (typeof activerMenu === 'function') activerMenu('planning');
    await proPortefeuille();
    if (_retourRecharge === 'ok') {
      message('msgRech', 'Paiement reçu ✓ Vérification en cours…', true);
      // On demande à la fonction de vérifier le paiement chez Stripe et de créditer
      try {
        const { error } = await db.functions.invoke(FONCTION_RECHARGE, { body: { rattraper: true } });
        if (error) throw error;
      } catch (e) { console.warn('Vérification recharge', e); }
      await proPortefeuille();
      message('msgRech', 'Paiement reçu ✓ Ton porte-monnaie est crédité.', true);
      try { history.replaceState(null, '', location.pathname); } catch (e) {}
    } else {
      message('msgRech', 'Paiement annulé : rien n\'a été débité.');
    }
  }, 250);
}

async function proFormule(f) {
  const q = f === 'premium'
    ? 'Passer en Premium ? Le prix du mois est pris tout de suite dans ton porte-monnaie, puis chaque mois automatiquement.'
    : 'Revenir à Essentiel ? Ton Premium reste actif jusqu\'à la fin du mois déjà payé.';
  if (!confirm(q)) return;
  const { error } = await db.rpc('choisir_formule', { p_formule: f });
  if (error) return message('msgForm', traduire(error));
  proPortefeuille();
}

// Statistiques (Premium)
async function proStats() {
  chargement();
  const debutMois = aujourdhui().slice(0, 8) + '01';
  const { data, error } = await db.from('reservations').select('client_id, prix, debut, statut').eq('pro_id', etat.profil.id).eq('statut', 'terminee');
  if (error) return erreurEcran(error);
  const mois = data.filter(r => r.debut >= debutMois);
  const ca = arr => arr.reduce((t, r) => t + Number(r.prix || 0), 0);
  const parCliente = {};
  data.forEach(r => { parCliente[r.client_id] = (parCliente[r.client_id] || 0) + 1; });
  const fideles = Object.values(parCliente).filter(n => n >= 2).length;
  afficher(`
    <button class="lien" style="margin:0 0 12px" onclick="proPortefeuille()">← Porte-monnaie</button>
    <h2>📊 Mes statistiques</h2>
    <div class="stats">
      <div class="stat"><b>${fmtPrix(ca(mois))}</b><span>Ce mois-ci</span></div>
      <div class="stat"><b>${mois.length}</b><span>Prestations ce mois</span></div>
      <div class="stat"><b>${fmtPrix(ca(data))}</b><span>Depuis le début</span></div>
      <div class="stat"><b>${fideles}</b><span>Clientes fidèles (2 RDV ou plus)</span></div>
    </div>
    <p class="doux" style="font-size:.8rem">Calculé sur les prestations terminées.</p>`);
}

// ---------- ADMIN ----------
async function admPortefeuilles() {
  chargement();
  const [pf, ab, pros] = await Promise.all([
    db.from('portefeuilles').select('*'),
    db.from('abonnements_pro').select('*'),
    db.from('profiles').select('id, nom, telephone, ville').eq('role', 'pro').order('nom')
  ]);
  if (pros.error) return erreurEcran(pros.error);
  const solde = {}, abo = {};
  (pf.data || []).forEach(x => { solde[x.pro_id] = Number(x.solde); });
  (ab.data || []).forEach(x => { abo[x.pro_id] = x; });
  const total = Object.values(solde).reduce((t, v) => t + v, 0);
  const nbPremium = Object.values(abo).filter(a => a.premium_jusqu && new Date(a.premium_jusqu) > new Date()).length;
  afficher(`
    <button class="lien" style="margin:0 0 12px" onclick="admTableau()">← Tableau</button>
    <h2>Porte-monnaies des pros</h2>
    <div class="stats">
      <div class="stat"><b>${fmtPrix(total)}</b><span>Soldes cumulés</span></div>
      <div class="stat"><b>${nbPremium}</b><span>Pros Premium</span></div>
    </div>
    <p class="doux" style="font-size:.8rem;margin-bottom:10px">En attendant la recharge par carte : quand un pro te fait un virement, crédite son porte-monnaie ici. Un montant négatif sert à corriger une erreur.</p>
    ${pros.data.map(p => {
      const a = abo[p.id];
      const prem = a && a.premium_jusqu && new Date(a.premium_jusqu) > new Date();
      return `
      <div class="carte">
        <div style="display:flex;justify-content:space-between;gap:10px">
          <h3>${esc(p.nom || 'Sans nom')} ${prem ? '<span class="badge">✦ Premium</span>' : ''}</h3>
          <b style="color:var(--or);white-space:nowrap">${fmtPrix(solde[p.id] || 0)}</b>
        </div>
        <p class="doux" style="font-size:.8rem">${esc(p.telephone || '')}${p.ville ? ' · ' + esc(p.ville) : ''}${prem ? ' · Premium jusqu\'au ' + new Date(a.premium_jusqu).toLocaleDateString('fr-FR') : ''}</p>
        <div style="display:flex;gap:8px;margin-top:8px">
          <input type="number" step="0.01" id="cr-${p.id}" placeholder="Montant" style="padding:9px">
          <button class="btn" style="margin:0;width:auto;padding:9px 14px" onclick="admCrediter('${p.id}')">Créditer</button>
        </div>
        <div class="msg" id="mpf-${p.id}"></div>
      </div>`;
    }).join('') || '<p class="doux">Aucun pro pour le moment.</p>'}`);
}

async function admCrediter(id) {
  const m = Number(String($('cr-' + id).value).replace(',', '.'));
  if (!m) return message('mpf-' + id, 'Indique un montant.');
  if (!confirm(m > 0 ? `Créditer ${fmtPrix(m)} sur ce porte-monnaie ?` : `Retirer ${fmtPrix(-m)} de ce porte-monnaie ?`)) return;
  const { error } = await db.rpc('crediter_portefeuille', { p_pro: id, p_montant: m, p_libelle: m > 0 ? 'Recharge par virement' : 'Correction' });
  if (error) return message('mpf-' + id, traduire(error));
  admPortefeuilles();
}

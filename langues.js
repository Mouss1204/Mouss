// ===== MOUSS — Beauté du Monde : LANGUES =====
// L'appli est écrite en français. Ce fichier traduit l'écran à la volée
// dans la langue du profil. Langues prêtes : français, anglais.
// Les autres langues choisies (espagnol, arabe…) s'affichent en anglais en attendant.

const LANGUES_PRETES = ['fr', 'en'];

// ---------- Textes complets (remplacés seulement s'ils sont seuls) ----------
const EN_EXACT = {
  'Afro': 'Afro', 'White': 'White', 'Mixte': 'Mixed', 'Femme': 'Women', 'Homme': 'Men', 'Enfant': 'Children',
  'Connexion': 'Log in', 'Déconnexion': 'Log out', 'Réserver': 'Book', 'Profil': 'Profile', 'Planning': 'Schedule',
  'Prestations': 'Services', 'Prestation': 'Service', 'Formules': 'Packages', 'Formule': 'Package', 'Horaires': 'Hours',
  'Tableau': 'Dashboard', 'Comptes': 'Accounts', 'Catalogue': 'Catalogue', 'Commissions': 'Commissions', 'Commission': 'Commission',
  'Réglages': 'Settings', 'Ajouter': 'Add', 'Annuler': 'Cancel', 'Enregistrer': 'Save', 'Retour': 'Back', 'Supprimer': 'Delete',
  'Valider': 'Approve', 'Rejeter': 'Reject', 'Refuser': 'Decline', 'Confirmer': 'Confirm', 'Accepter': 'Accept', 'Répondre': 'Reply',
  'Désactiver': 'Deactivate', 'Réactiver': 'Reactivate', 'Activer': 'Activate', 'Réafficher': 'Show again', 'Terminé': 'Done',
  'Confirmé': 'Confirmed', 'Annulé': 'Cancelled', 'En attente': 'Pending', 'À confirmer': 'To confirm', 'Aucune': 'None',
  'Tous': 'All', 'Clients': 'Clients', 'Pros': 'Pros', 'Pro': 'Pro', 'client': 'client', 'pro': 'pro', 'admin': 'admin',
  'Total': 'Total', 'Date': 'Date', 'Heure': 'Time', 'Du': 'From', 'Mois': 'Month', 'Nom': 'Name', 'Description': 'Description',
  'Catégorie': 'Category', 'Public': 'For', 'Univers': 'Category', 'Langue': 'Language', 'Pays': 'Country', 'Adresse': 'Address',
  'Téléphone': 'Phone', 'E-mail': 'Email', 'Motif': 'Reason', 'Fournitures': 'Supplies', 'Déplacement': 'Travel',
  'Mèches': 'Hair extensions', 'Teinture': 'Hair dye', 'Couleur': 'Colour', 'Longueur': 'Length', 'Historique': 'History',
  'Courte': 'Short', 'Mi-longue': 'Medium', 'mi-longue': 'medium', 'Longue': 'Long', 'Très longue': 'Very long', 'Extra longue': 'Extra long',
  'Offerte': 'Free', 'Offert': 'Free', 'OFFERT': 'FREE', 'Réduction': 'Discount', 'Présentation': 'About me',
  'Lundi': 'Monday', 'Mardi': 'Tuesday', 'Mercredi': 'Wednesday', 'Jeudi': 'Thursday', 'Vendredi': 'Friday',
  'Samedi': 'Saturday', 'Dimanche': 'Sunday', 'Coiffeurs': 'Stylists', 'Réclamations': 'Complaints', 'Erreur': 'Error',
  'Validées': 'Approved', 'Rejetées': 'Rejected', 'À traiter': 'To review', 'avec': 'with', 'euros': 'euros',
  'Taux %': 'Rate %', 'Prest.': 'Serv.', 'CA': 'Revenue', 'Min €': 'Min €', 'Max €': 'Max €', 'Conseillé €': 'Suggested €',
  'Noir (1)': 'Black (1)', 'Noir naturel (1B)': 'Natural black (1B)', 'Brun foncé (2)': 'Dark brown (2)', 'Brun (4)': 'Brown (4)',
  'Châtain': 'Chestnut', 'Châtain clair': 'Light chestnut', 'Caramel': 'Caramel', 'Blond miel (27)': 'Honey blonde (27)',
  'Blond': 'Blonde', 'Blond platine (613)': 'Platinum blonde (613)', 'Cuivré (30)': 'Copper (30)', 'Roux (350)': 'Auburn (350)',
  'Bordeaux': 'Burgundy', 'Rouge': 'Red', 'Violet': 'Purple', 'Bleu': 'Blue', 'Rose': 'Pink', 'Gris argent': 'Silver grey',
  'Autre (je précise en remarque)': 'Other (I will specify in the note)', 'Tresses': 'Braids', 'MOUSS': 'MOUSS', 'Voir': 'Show', 'Masquer': 'Hide', 'Installer': 'Install', '📲 Installer': '📲 Install'
};

// ---------- Morceaux de phrases (remplacés partout dans le texte) ----------
const EN_PHRASES = {
  // Connexion, compte
  'Beauté du Monde': 'Beauty of the World',
  "Le luxe d'un salon privé, chez vous.": 'The luxury of a private salon, at home.',
  'Toutes les textures de cheveux.': 'Every hair texture.',
  'Créer un compte': 'Create an account', 'Créer mon compte': 'Create my account', 'Se connecter': 'Log in',
  'Se déconnecter': 'Log out', 'Mot de passe oublié ?': 'Forgot your password?', 'Mot de passe oublié': 'Forgot password',
  'Mot de passe (8 caractères minimum)': 'Password (at least 8 characters)', 'Mot de passe': 'Password',
  'Nouveau mot de passe (8 caractères minimum)': 'New password (at least 8 characters)', 'Nouveau mot de passe': 'New password',
  'Nom complet': 'Full name', 'Pays (tes prix seront dans sa devise)': 'Country (your prices will be in its currency)',
  'devise actuelle': 'current currency',
  'Entre ton e-mail : tu recevras un lien pour choisir un nouveau mot de passe.': 'Enter your email: you will receive a link to choose a new password.',
  'Envoyer le lien': 'Send the link',
  "Si un compte existe avec cet e-mail, un lien vient d'être envoyé.": 'If an account exists with this email, a link has just been sent.',
  "Compte créé ! Clique sur le lien reçu par e-mail pour l'activer, puis connecte-toi.": 'Account created! Click the link in your email to activate it, then log in.',
  'E-mail ou mot de passe incorrect.': 'Wrong email or password.', 'Un compte existe déjà avec cet e-mail.': 'An account already exists with this email.',
  "Confirme d'abord ton adresse e-mail (regarde tes mails).": 'Please confirm your email address first (check your inbox).',
  'Mot de passe trop court.': 'Password too short.', 'Adresse e-mail invalide.': 'Invalid email address.',
  'Problème de connexion Internet.': 'Internet connection problem.',
  'Trop de tentatives. Réessaie dans quelques minutes.': 'Too many attempts. Try again in a few minutes.',
  'Pas de connexion Internet : réservations et messages indisponibles.': 'No Internet connection: bookings and messages unavailable.',
  'Connexion Internet nécessaire pour ouvrir ton espace.': 'An Internet connection is needed to open your space.',
  'Réessayer': 'Try again', 'Recharger': 'Reload', 'Un problème est survenu': 'Something went wrong',
  'Chargement de ton espace…': 'Loading your space…', 'Chargement…': 'Loading…', 'Profil introuvable': 'Profile not found',
  'Compte désactivé': 'Account deactivated', 'Contacte-nous': 'Contact us', 'Configuration manquante': 'Missing configuration',
  'Cet espace arrive bientôt.': 'This space is coming soon.', 'Bonjour': 'Hello',
  // Profil et rôle
  'Mon profil': 'My profile', 'Adresse (pour les rendez-vous)': 'Address (for appointments)', 'Profil enregistré.': 'Profile saved.',
  'Tu es coiffeur ou coiffeuse ?': 'Are you a hairstylist?', 'Devenir pro': 'Become a pro', 'Redevenir client': 'Switch back to client',
  'Passe en compte pro pour proposer tes prestations aux clients Mouss.': 'Switch to a pro account to offer your services to Mouss clients.',
  'Tu ne seras plus visible comme coiffeur. Possible seulement sans rendez-vous à venir.': 'You will no longer be visible as a stylist. Only possible with no upcoming appointments.',
  'Passer en compte pro ?': 'Switch to a pro account?',
  'Redevenir client ? Tu ne seras plus visible comme coiffeur.': 'Switch back to client? You will no longer be visible as a stylist.',
  'Enregistrement…': 'Saving…', 'Changement…': 'Switching…', 'Connexion…': 'Logging in…', 'Création…': 'Creating…', 'Envoi…': 'Sending…',
  // Client : réservation
  'Choisis ton univers': 'Choose your category', 'Cheveux crépus, frisés et texturés': 'Coily, curly and textured hair',
  'Cheveux lisses et ondulés': 'Straight and wavy hair',
  'Bouclés, ongles, cils, sourcils, visage, maquillage, épilation, modelage, mariage': 'Curly hair, nails, lashes, brows, face, make-up, waxing, body care, wedding',
  'Formules et offres': 'Packages and offers', 'Plusieurs prestations réunies, avec réduction et options offertes': 'Several services together, with a discount and free extras',
  'Pour qui ?': 'For whom?', 'Quelle longueur souhaites-tu ?': 'Which length would you like?', 'Quelle couleur souhaites-tu ?': 'Which colour would you like?',
  'Recherche des coiffeurs…': 'Looking for stylists…', 'Recherche des formules…': 'Looking for packages…', 'Recherche des créneaux…': 'Looking for time slots…',
  'Choisis ton coiffeur': 'Choose your stylist', 'Coiffeur Mouss': 'Mouss stylist', 'PRO RECOMMANDÉ': 'RECOMMENDED PRO', 'Pro recommandé': 'Recommended pro',
  'Nouveau sur Mouss': 'New on Mouss', 'Voir les avis': 'See reviews', 'sur 5': 'out of 5',
  'Aucun coiffeur ne propose encore cette prestation. Reviens bientôt !': 'No stylist offers this service yet. Come back soon!',
  'Aucune formule pour le moment. Reviens bientôt !': 'No packages yet. Come back soon!',
  'Seules les clientes ayant terminé un rendez-vous peuvent laisser un avis.': 'Only clients who completed an appointment can leave a review.',
  "Pas encore d'avis.": 'No reviews yet.', "Pas encore d'avis": 'No reviews yet', 'Réponse du coiffeur': "Stylist's reply",
  'Réserver avec ce coiffeur': 'Book with this stylist', 'Peut apporter': 'Can bring',
  'Le coiffeur apporte les fournitures': 'The stylist brings the supplies', 'Le coiffeur apporte': 'The stylist brings',
  "J'apporte": 'I bring', 'Tu apportes les fournitures': 'You bring the supplies', 'Tu apportes': 'You bring', 'La cliente apporte': 'The client brings',
  'les fournitures (mèches, teinture)': 'the supplies (extensions, dye)', 'mes fournitures (mèches, teinture)': 'my supplies (extensions, dye)',
  'les mèches': 'the hair extensions', 'mes mèches': 'my hair extensions', 'la teinture': 'the hair dye', 'ma teinture': 'my hair dye',
  'Adresse du rendez-vous': 'Appointment address', 'Numéro et rue': 'Street and number', 'Ville (et pays si besoin)': 'City (and country if needed)',
  'Ex : Paris': 'E.g.: Paris', 'Remarque (optionnel)': 'Note (optional)', 'Type de cheveux, envies, couleur précise…': 'Hair type, wishes, exact colour…',
  'Adresse non trouvée : total estimé selon la ville.': 'Address not found: total estimated from the city.',
  'Total déplacement compris.': 'Travel included in the total.', 'Calcul du total…': 'Calculating total…',
  'Aucun créneau libre ce jour-là. Essaie une autre date.': 'No free slot that day. Try another date.',
  'Le coiffeur est absent ce jour-là. Choisis une autre date.': 'The stylist is away that day. Choose another date.',
  'Choisis une date et une heure.': 'Choose a date and a time.', 'Choisis une heure.': 'Choose a time.',
  'Confirmer la réservation': 'Confirm the booking', 'Réservation…': 'Booking…',
  "Indique l'adresse du rendez-vous.": 'Enter the appointment address.', 'Indique la ville du rendez-vous.': 'Enter the appointment city.',
  "Ce créneau vient d'être réservé. Choisis une autre heure.": 'This slot was just booked. Choose another time.',
  'Demande envoyée': 'Request sent', 'Voir mes rendez-vous': 'See my appointments',
  'Le coiffeur va confirmer ton rendez-vous. Tu suivras son statut dans « Mes RDV ».': 'The stylist will confirm your appointment. Follow its status in "My appts".',
  'Prix de la formule': 'Package price', 'Valeur des prestations': 'Value of services', 'Économie pour la cliente': 'Client savings', 'au lieu de': 'instead of',
  'selon longueur': 'by length', 'couleur au choix': 'colour of choice', 'prix affiché': 'price shown', 'dès': 'from',
  // Client : rendez-vous, avis, réclamations
  'Mes rendez-vous': 'My appointments', 'Mes RDV': 'My appts', 'Aucun rendez-vous à venir.': 'No upcoming appointments.',
  'En attente de confirmation': 'Awaiting confirmation', 'Annuler ce rendez-vous': 'Cancel this appointment',
  'Messages et changement d\'horaire': 'Messages and time change', 'Laisser un avis': 'Leave a review', 'Ton avis': 'Your review',
  "Comment s'est passée ta prestation ?": 'How was your service?', 'Ton commentaire (facultatif)': 'Your comment (optional)',
  'Ponctualité, qualité, accueil…': 'Punctuality, quality, welcome…', 'Publier mon avis': 'Post my review',
  'Choisis une note en touchant les étoiles.': 'Choose a rating by tapping the stars.',
  'Signaler un problème': 'Report a problem', "Ta réclamation est examinée par l'équipe Mouss. Le coiffeur ne voit pas ton nom.": 'Your complaint is reviewed by the Mouss team. The stylist does not see your name.',
  "Explique ce qui s'est passé": 'Explain what happened', 'Date, heure, ce qui ne va pas…': 'Date, time, what went wrong…',
  "Merci d'être honnête : les fausses réclamations peuvent entraîner la désactivation de ton compte.": 'Please be honest: false complaints may lead to your account being deactivated.',
  'Envoyer la réclamation': 'Send the complaint', 'Réclamation envoyée': 'Complaint sent', 'Retour à mes rendez-vous': 'Back to my appointments',
  "Merci. L'équipe Mouss va l'examiner et tu verras sa réponse dans « Mes RDV ».": 'Thank you. The Mouss team will review it and you will see the answer in "My appts".',
  'Explique le problème en quelques mots (10 caractères minimum).': 'Describe the problem in a few words (at least 10 characters).',
  "Réclamation en cours d'examen": 'Complaint under review', 'Réclamation acceptée': 'Complaint accepted', 'Réclamation non retenue': 'Complaint not upheld',
  'Retard important': 'Very late', "Le coiffeur n'est pas venu": 'The stylist did not come', 'Travail mal fait': 'Poor work',
  'Comportement inapproprié': 'Inappropriate behaviour', 'Prix différent de celui annoncé': 'Price different from the one shown',
  'Fraude ou arnaque': 'Fraud or scam', 'Autre problème': 'Other problem', 'Pro absent': 'Pro absent', 'Prix différent': 'Different price',
  'Fraude / arnaque': 'Fraud / scam', 'Comportement': 'Behaviour', 'Autre': 'Other',
  // Messages
  'Aucun message pour le moment.': 'No messages yet.', 'Écris ton message…': 'Write your message…',
  'Proposer un autre horaire': 'Suggest another time', 'Nouvelle date': 'New date', 'Nouvelle heure': 'New time',
  'Message (optionnel)': 'Message (optional)', "Ex : je peux plutôt l'après-midi": 'E.g.: I would rather come in the afternoon',
  'Envoyer la proposition': 'Send the suggestion', 'Nouvel horaire proposé': 'New time suggested', 'Ta proposition': 'Your suggestion',
  'En attente de la réponse de': 'Waiting for the reply from', 'Refuser cet horaire ?': 'Decline this time?',
  'Ce nouvel horaire est déjà pris dans le planning du coiffeur.': "This new time is already taken in the stylist's schedule.",
  "L'horaire doit être au moins 2 heures plus tard.": 'The time must be at least 2 hours from now.',
  'Dernière proposition': 'Last suggestion', 'Voir la conversation': 'See the conversation',
  // Pro
  'Mon planning': 'My schedule', 'Rends-toi visible': 'Get visible', 'Pour recevoir des réservations, indique': 'To receive bookings, add',
  'tes univers et tes prestations': 'your categories and services', 'tes horaires': 'your hours', 'ton adresse de départ': 'your starting address',
  'dans Prestations': 'in Services', 'Total payé par la cliente': 'Total paid by the client',
  'Tu apportes les fournitures': 'You bring the supplies',
  'Annuler ce rendez-vous ? Le client le verra dans son espace.': 'Cancel this appointment? The client will see it in their space.',
  'Mes prestations': 'My services', 'Tes prix sont en': 'Your prices are in',
  'Pour les prestations selon la longueur, indique ton prix': 'For services priced by length, enter your',
  'il est ajusté automatiquement.': 'it is adjusted automatically.',
  'Étape 1 · Mes univers': 'Step 1 · My categories', 'Étape 2 · Pour qui et quels modèles': 'Step 2 · For whom and which styles',
  'Étape 3 · Mon adresse de départ et mes déplacements': 'Step 3 · My starting address and travel',
  'Choisis un, deux ou trois univers, selon ce que tu maîtrises.': 'Choose one, two or three categories, depending on your skills.',
  "Coche d'abord au moins un univers ci-dessus.": 'First tick at least one category above.',
  'choisi(s)': 'selected', 'conseillé': 'suggested', 'Prix dans la moyenne': 'Price in the average range',
  'Au-dessus du prix conseillé': 'Above the suggested price', 'En dessous du prix conseillé': 'Below the suggested price',
  'Hors fourchette': 'Out of range', 'prix refusé': 'price refused',
  "Sans prix saisi, le prix conseillé s'applique": 'With no price entered, the suggested price applies',
  'Les longueurs en rouge dépassent le plafond': 'Lengths in red exceed the cap',
  "C'est accepté, mais vérifie que ton prix reste juste.": 'It is accepted, but check that your price stays fair.',
  'Je peux apporter': 'I can bring', 'prix mi-longue, max': 'medium-length price, max', 'Adresse de départ': 'Starting address',
  'Rue, code postal, ville, pays': 'Street, postcode, city, country',
  "Ton adresse sert à calculer la distance. Elle n'est jamais montrée aux clients, qui voient seulement le prix total.": 'Your address is used to work out the distance. It is never shown to clients, who only see the total price.',
  'Moins de 5 km': 'Under 5 km', 'Moins de 20 km ou même région': 'Under 20 km or same region', 'Autre région': 'Other region',
  'Position enregistrée': 'Location saved', 'Recherche de ton adresse…': 'Looking up your address…',
  'Adresse introuvable. Ajoute le code postal, la ville et le pays.': 'Address not found. Add the postcode, city and country.',
  'Indique ton adresse de départ.': 'Enter your starting address.', 'Choisis au moins un univers.': 'Choose at least one category.',
  'Coche au moins un modèle dans tes univers.': 'Tick at least one style in your categories.', 'choisis un prix entre': 'choose a price between',
  'supplément maximum': 'maximum supplement', 'maximum': 'maximum', 'Enregistré': 'Saved', 'départ': 'start', 'modèle(s)': 'style(s)',
  'Mes formules': 'My packages', 'Modèles Mouss': 'Mouss templates', 'Utiliser ce modèle': 'Use this template',
  "Regroupe plusieurs prestations (coiffure, maquillage, cils, ongles…) avec une réduction jusqu'à 30 %, et offre des options si tu le souhaites.": 'Group several services (hair, make-up, lashes, nails…) with a discount of up to 30%, and offer extras if you like.',
  "Choisis d'abord tes prestations dans l'onglet": 'First choose your services in the tab',
  'Créer une formule': 'Create a package', 'Nouvelle formule depuis le modèle': 'New package from the template', 'Nom de la formule': 'Package name',
  'Ex : Formule mariée': 'E.g.: Bridal package', 'Ex : Coiffure, maquillage et ongles': 'E.g.: Hair, make-up and nails',
  'Ex : Coiffure, maquillage, ongles': 'E.g.: Hair, make-up, nails', 'Description (optionnel)': 'Description (optional)',
  'Les prestations du modèle que tu ne proposes pas ne sont pas reprises.': 'Template services you do not offer are left out.',
  'Créer la formule': 'Create the package', 'Supprimer cette formule ?': 'Delete this package?',
  'Impossible de supprimer (elle a déjà été réservée). Tu peux la désactiver.': 'Cannot delete it (it has already been booked). You can deactivate it.',
  'Donne un nom à ta formule.': 'Give your package a name.', 'Choisis au moins deux prestations.': 'Choose at least two services.',
  'Coche au moins deux prestations.': 'Tick at least two services.', 'Il faut au moins une prestation payante.': 'At least one paid service is needed.',
  'La réduction doit être entre 0 et 30 %.': 'The discount must be between 0 and 30%.', 'Une formule contient au moins deux prestations.': 'A package contains at least two services.',
  'Prestation retirée': 'Service removed',
  'Mes horaires': 'My hours', 'Coche tes jours de travail et indique tes heures.': 'Tick your working days and enter your hours.',
  'Enregistrer mes horaires': 'Save my hours', 'Horaires enregistrés.': 'Hours saved.', 'Mes congés': 'My time off',
  'Aucun congé prévu.': 'No time off planned.', 'Ajouter un congé': 'Add time off', 'Au (laisser vide pour un seul jour)': 'To (leave empty for a single day)',
  "l'heure de fin doit être après l'heure de début.": 'the end time must be after the start time.',
  'Choisis au moins une date de début.': 'Choose at least a start date.', 'La date de fin doit être après la date de début.': 'The end date must be after the start date.',
  // Pro : qualité et avis
  'Mes avis': 'My reviews', 'Avertissement': 'Warning', 'Compte suspendu': 'Account suspended',
  'voir et répondre': 'see and reply', 'badge à partir de 10 avis et 4,5 de moyenne': 'badge from 10 reviews and a 4.5 average',
  'Tu peux répondre une seule fois à chaque avis. Ta réponse est visible par toutes les clientes.': 'You can reply once to each review. Your reply is visible to all clients.',
  'Répondre à cet avis…': 'Reply to this review…', 'Ta réponse': 'Your reply', 'masqué par Mouss': 'hidden by Mouss',
  'Aucun avis pour le moment. Les clientes peuvent en laisser un après chaque prestation terminée.': 'No reviews yet. Clients can leave one after each completed service.',
  "validée(s) par l'équipe Mouss.": 'approved by the Mouss team.', "validées par l'équipe Mouss.": 'approved by the Mouss team.', "validée par l'équipe Mouss.": 'approved by the Mouss team.',
  'réclamations validées': 'approved complaints', 'réclamation validée': 'approved complaint', 'réclamations': 'complaints', 'réclamation': 'complaint',
  'À 3, tu passes en bas des résultats ; à 5, ton compte est suspendu 15 jours. Après 6 mois sans réclamation, le compteur repart à zéro.': 'At 3, you move to the bottom of the results; at 5, your account is suspended for 15 days. After 6 months without a complaint, the counter resets.',
  'Tu apparais en bas des résultats et tu ne peux pas obtenir le badge « Pro recommandé ».': 'You appear at the bottom of the results and cannot get the "Recommended pro" badge.',
  'À 5 réclamations, ton compte sera suspendu 15 jours. Après 6 mois sans réclamation, le compteur repart à zéro.': 'At 5 complaints, your account will be suspended for 15 days. After 6 months without a complaint, the counter resets.',
  'Suite à': 'Following', 'tu ne reçois plus de nouvelles réservations jusqu\'au': 'you no longer receive new bookings until',
  'Tes rendez-vous déjà confirmés restent à honorer.': 'Appointments already confirmed must still be honoured.',
  'Écris ta réponse.': 'Write your reply.',
  // Admin
  'Tableau de bord': 'Dashboard', 'Réservations ce mois': 'Bookings this month', 'Réclamations et avis': 'Complaints and reviews',
  'à traiter': 'to review', 'Aucune réclamation en attente': 'No pending complaints', 'modérer les avis': 'moderate reviews',
  'Mes commissions ce mois': 'My commissions this month', 'Aucune prestation terminée ce mois-ci.': 'No completed service this month.',
  'Dernières réservations': 'Latest bookings', 'Aucune réservation pour le moment.': 'No bookings yet.',
  'Annuler cette réservation ?': 'Cancel this booking?', 'Annuler cette réservation': 'Cancel this booking',
  'Rechercher un nom': 'Search a name', 'Aucun compte trouvé.': 'No account found.', 'Inscrit le': 'Joined on', 'désactivé': 'deactivated',
  'Passer client': 'Make client', 'Passer pro': 'Make pro', 'Passer ce compte en pro ?': 'Make this account a pro?',
  'Passer ce compte en client ?': 'Make this account a client?', 'Réactiver ce compte ?': 'Reactivate this account?',
  "Désactiver ce compte ? La personne ne pourra plus utiliser l'appli.": 'Deactivate this account? The person will no longer be able to use the app.',
  'Lever la suspension de ce pro ?': "Lift this pro's suspension?", 'Lever la suspension': 'Lift the suspension', 'suspendu jusqu\'au': 'suspended until',
  'Prix en': 'Prices in', 'convertis automatiquement dans chaque pays. Pour les prestations selon la longueur, ce sont les prix mi-longue.': 'automatically converted in each country. For services priced by length, these are medium-length prices.',
  'actives': 'active', 'Ajouter une prestation': 'Add a service', 'Ajouter au catalogue': 'Add to the catalogue', 'Ajout…': 'Adding…',
  'Ex : Tresses avec boucles libres': 'E.g.: Braids with loose curls', 'Ex : Goddess braids': 'E.g.: Goddess braids', 'Ex : Tresses': 'E.g.: Braids',
  'Durée (min)': 'Duration (min)', 'Prix selon la longueur': 'Price by length', 'Couleur au choix': 'Colour of choice',
  'Indique au moins la catégorie et le nom.': 'Enter at least the category and the name.', "Le minimum doit être d'au moins 1 €.": 'The minimum must be at least €1.',
  'Le prix conseillé doit être au moins égal au minimum.': 'The suggested price must be at least the minimum.',
  'Le maximum doit être au moins égal au prix conseillé.': 'The maximum must be at least the suggested price.', 'Durée trop courte.': 'Duration too short.',
  'Enregistré.': 'Saved.', 'prestation(s)': 'service(s)', "chiffre d'affaires": 'revenue', 'Paliers de commission': 'Commission tiers',
  'Le taux baisse selon le nombre de clients différents servis par le pro. Visible uniquement par toi.': 'The rate goes down with the number of different clients served by the pro. Visible only to you.',
  'À partir de': 'From', 'client(s)': 'client(s)', 'Clients min.': 'Min. clients', 'Palier enregistré.': 'Tier saved.',
  'Supprimer ce palier ?': 'Delete this tier?', 'Taux entre 0 et 100 %.': 'Rate between 0 and 100%.',
  'Indique un nombre de clients et un taux valides.': 'Enter a valid number of clients and rate.',
  'Taux de change (1 € = …)': 'Exchange rates (€1 = …)', 'Taux invalide.': 'Invalid rate.', 'enregistré.': 'saved.',
  'Mets-les à jour de temps en temps : ils servent à convertir les fourchettes de prix et les plafonds de déplacement.': 'Update them from time to time: they convert the price ranges and travel caps.',
  'Modèles de formules Mouss': 'Mouss package templates',
  'Les pros les voient dans leur onglet Formules et peuvent les reprendre en un clic avec leurs propres prix.': 'Pros see them in their Packages tab and can reuse them in one tap with their own prices.',
  'Aucun modèle pour le moment.': 'No templates yet.', 'Nouveau modèle': 'New template', 'Réduction suggérée (0 à 30 %)': 'Suggested discount (0 to 30%)',
  'Prestations incluses': 'Included services', 'Créer le modèle': 'Create the template', 'Donne un nom au modèle.': 'Give the template a name.',
  'Réduction entre 0 et 30 %.': 'Discount between 0 and 30%.',
  'Supprimer ce modèle ? Les formules déjà créées par les pros ne sont pas touchées.': 'Delete this template? Packages already created by pros are not affected.',
  'Chaque réclamation validée compte pour le pro : 1 = avertissement, 3 = bas des résultats, 5 = suspension 15 jours. Remise à zéro après 6 mois sans réclamation. En cas de fraude, désactive le compte dans « Comptes ».': 'Each approved complaint counts for the pro: 1 = warning, 3 = bottom of results, 5 = 15-day suspension. Reset after 6 months without a complaint. For fraud, deactivate the account in "Accounts".',
  'Aucune réclamation ici.': 'No complaints here.', 'Avis récents': 'Recent reviews',
  'Masque les faux avis : ils ne comptent plus dans la note du pro.': "Hide fake reviews: they no longer count in the pro's rating.",
  'Masquer (faux avis)': 'Hide (fake review)', 'Aucun avis pour le moment.': 'No reviews yet.',
  'Valider cette réclamation ? Elle comptera dans les sanctions du pro.': "Approve this complaint? It will count in the pro's sanctions.",
  'Rejeter cette réclamation ?': 'Reject this complaint?',
  // Erreurs de la base
  "Ce coiffeur n'est pas disponible pour le moment.": 'This stylist is not available at the moment.',
  'Choisis une note entre 1 et 5 étoiles.': 'Choose a rating between 1 and 5 stars.',
  "Les réclamations sont possibles jusqu'à 30 jours après le rendez-vous.": 'Complaints can be made up to 30 days after the appointment.',
  'Rendez-vous introuvable.': 'Appointment not found.', 'Réclamation déjà traitée.': 'Complaint already handled.',
  "Réservé à l'administrateur.": 'Reserved for the administrator.', 'Tu as déjà envoyé une réclamation pour ce rendez-vous.': 'You already sent a complaint for this appointment.',
  'Tu as déjà laissé un avis pour ce rendez-vous.': 'You already left a review for this appointment.', 'Tu as déjà répondu à cet avis.': 'You already replied to this review.',
  'Tu pourras laisser un avis une fois la prestation terminée.': 'You can leave a review once the service is completed.',
  'Une réclamation est possible pour un rendez-vous confirmé, terminé ou annulé.': 'A complaint is possible for a confirmed, completed or cancelled appointment.',
  "réclamations validées par l'équipe Mouss.": 'complaints approved by the Mouss team.',
  "réclamation validée par l'équipe Mouss.": 'complaint approved by the Mouss team.',
  'Très longue': 'Very long', 'Extra longue': 'Extra long', 'Mi-longue': 'Medium', 'Courte': 'Short', 'Longue': 'Long',
  'Ombré': 'Ombre', 'avec': 'with',
  'Femme': 'Women', 'Homme': 'Men', 'Enfant': 'Children', 'Mixte': 'Mixed', 'Coiffeurs': 'Stylists', 'Longueur': 'Length',
  'Planning': 'Schedule', 'Prestations': 'Services', 'Retour': 'Back', 'Tableau': 'Dashboard', 'Univers': 'Categories',
  'Pays': 'Country', 'couleur': 'colour', 'meches': 'extensions', 'teinture': 'dye',
  "J'accepte les": 'I accept the', 'conditions générales': 'terms and conditions', 'Conditions générales': 'Terms and conditions',
  'de Mouss.': 'of Mouss.', 'Accepte les conditions générales pour créer ton compte.': 'Accept the terms and conditions to create your account.',
  // Photos
  'Mes photos': 'My photos', 'Photo de profil et réalisations': 'Profile photo and portfolio',
  'Ajoute ta photo de profil et tes réalisations : les clientes choisissent avec les yeux': 'Add your profile photo and your work: clients choose with their eyes',
  'Photo de profil': 'Profile photo', 'Photos de profil': 'Profile photos', 'Retirer ma photo': 'Remove my photo',
  'Une photo nette de ton visage, souriante, en bonne lumière. Les clientes la voient quand elles choisissent leur coiffeur.': 'A sharp, smiling photo of your face in good light. Clients see it when choosing their stylist.',
  'Changer ma photo de profil': 'Change my profile photo', 'Ajouter ma photo de profil': 'Add my profile photo',
  'Mes réalisations': 'My work', 'Réalisations récentes': 'Recent work', 'Réalisations': 'Portfolio',
  "Montre tes plus belles coiffures, poses d'ongles ou de cils. Uniquement ton propre travail, avec l'accord de tes clientes si leur visage se voit.": "Show your best hairstyles, nails or lashes. Only your own work, with your clients' consent if their face is visible.",
  'Ajouter des photos': 'Add photos', 'restantes': 'left', 'Galerie complète : supprime une photo pour en ajouter une autre.': 'Gallery full: delete a photo to add another one.',
  'Aucune photo pour le moment.': 'No photos yet.', 'Envoi de la photo…': 'Uploading photo…', 'Envoi de la photo': 'Uploading photo',
  'Retirer ta photo de profil ?': 'Remove your profile photo?', 'Supprimer cette photo ?': 'Delete this photo?',
  'Choisis une image (photo).': 'Choose an image (photo).', 'Photo illisible. Essaie une autre image.': 'Unreadable photo. Try another image.', 'Photo illisible.': 'Unreadable photo.',
  'Maximum 12 photos dans ta galerie. Supprimes-en une pour en ajouter une autre.': 'Maximum 12 photos in your gallery. Delete one to add another.',
  'Voir la fiche : photos et avis': 'See profile: photos and reviews', 'Photos des pros': 'Pro photos', 'Photos': 'Photos',
  'Vérifier et retirer les photos inappropriées': 'Check and remove inappropriate photos',
  "Retire toute photo inappropriée, volée ou sans rapport avec la beauté. Touche une photo pour l'agrandir.": 'Remove any inappropriate, stolen or off-topic photo. Tap a photo to enlarge it.',
  'Aucune photo de profil.': 'No profile photos.', 'Aucune réalisation pour le moment.': 'No work yet.', 'Retirer': 'Remove',
  'Retirer cette photo de profil ?': 'Remove this profile photo?', 'Supprimer cette photo de la galerie du pro ?': "Delete this photo from the pro's gallery?",
  // Notifications
  'Notifications': 'Notifications', 'Aucune notification pour le moment.': 'No notifications yet.',
  "Reçois aussi une notification sur ton téléphone quand l'appli est ouverte en arrière-plan.": 'Also get a notification on your phone when the app is open in the background.',
  'Activer les notifications du téléphone': 'Turn on phone notifications', 'Les notifications sont activées.': 'Notifications are on.',
  'Nouvelle demande de réservation': 'New booking request', 'Confirme-la dans ton planning.': 'Confirm it in your schedule.', 'Pour le': 'For',
  'Rendez-vous confirmé': 'Appointment confirmed', 'Ton rendez-vous du': 'Your appointment on', 'est confirmé.': 'is confirmed.',
  'Rendez-vous annulé': 'Appointment cancelled', 'Le rendez-vous du': 'The appointment on', 'a été annulé.': 'has been cancelled.',
  'Prestation terminée': 'Service completed', 'Merci ! Laisse un avis sur ta prestation du': 'Thank you! Leave a review for your service on',
  'Nouveau message': 'New message', 'Nouvel horaire proposé': 'New time suggested', 'Ouvre la conversation pour accepter ou refuser.': 'Open the conversation to accept or decline.',
  'Nouvel horaire accepté': 'New time accepted', 'Nouvel horaire refusé': 'New time declined', 'Nouvel avis': 'New review',
  'Merci pour ton retour.': 'Thank you for your feedback.', 'Réclamation validée': 'Complaint approved',
  "Une réclamation a été validée par l'équipe Mouss. Regarde ton planning.": 'A complaint was approved by the Mouss team. Check your schedule.',
  'Nouvelle réclamation à traiter': 'New complaint to review', 'Nom en anglais (facultatif)': 'English name (optional)',
  "Je m'inscris en tant que": 'I am signing up as', 'Cliente / Client': 'Client', 'Je réserve des prestations': 'I book services',
  'Pro de la beauté': 'Beauty pro', 'Avec qui ?': 'With whom?', '✨ Peu importe': '✨ Anyone available', '👥 Tout le salon': '👥 Whole salon', '👥 Mon équipe': '👥 My team', 'Pour qui ?': 'For whom?', 'Ajouter une personne': 'Add a person', 'Sans coiffeuse': 'No stylist', 'Coiffeuse': 'Stylist', '🎁 3 mois sans commission dès ta 1ʳᵉ cliente': '🎁 3 months commission-free from your first client', 'Tu es pro de la beauté ?': 'Are you a beauty pro?', '🎁 Bienvenue chez Mouss': '🎁 Welcome to Mouss', 'Je propose mes prestations': 'I offer my services', 'Tu pourras changer plus tard dans ton profil.': 'You can change this later in your profile.',
  'Afficher le mot de passe': 'Show password',
  "Tes photos sont allégées automatiquement sur ton téléphone avant l'envoi.": 'Your photos are automatically made lighter on your phone before upload.',
  'Maximum 8 photos dans ta galerie. Supprimes-en une pour en ajouter une autre.': 'Maximum 8 photos in your gallery. Delete one to add another.',
  'Photo illisible': 'Unreadable photo', 'format inconnu': 'unknown format',
  "Essaie une autre photo ou une capture d'écran.": 'Try another photo or a screenshot.', 'Format HEIC impossible à lire.': 'Cannot read HEIC format.',
  'Photo inaccessible': 'Photo not accessible', "Enregistre-la d'abord sur ton téléphone, puis réessaie.": 'Save it on your phone first, then try again.',
  // Près de moi
  'Trouver les coiffeurs près de moi': 'Find stylists near me', 'Près de': 'Near', 'chez moi': 'me',
  'Les plus proches en premier.': 'Closest first.', 'Autorise la localisation pour voir les plus proches en premier.': 'Allow location to see the closest first.',
  'Me localiser': 'Locate me', 'Actualiser': 'Refresh', 'Toutes distances': 'Any distance', 'Localisation en cours…': 'Locating…',
  "Ton appareil ne permet pas la localisation. Indique ton adresse dans ton profil.": 'Your device does not support location. Enter your address in your profile.',
  "Localisation refusée. Autorise-la dans les réglages du navigateur, ou indique ton adresse dans ton profil.": 'Location denied. Allow it in your browser settings, or enter your address in your profile.',
  "Position introuvable pour le moment. Réessaie dehors ou près d'une fenêtre.": 'Location not found for now. Try again outside or near a window.',
  'Aucun coiffeur dans un rayon de': 'No stylist within', 'Élargis la distance.': 'Widen the distance.', 'à': 'at',
  'Ton adresse complète reste privée : les clientes voient seulement ta ville et la distance.': 'Your full address stays private: clients only see your city and the distance.',
  'Ton adresse complète reste privée : personne ne la voit, sauf le coiffeur de ton rendez-vous, une fois la réservation faite.': 'Your full address stays private: nobody sees it except the stylist of your appointment, once booked.',
  "Ta position exacte reste privée : les coiffeurs ne voient jamais où tu te trouves. Seul le coiffeur que tu réserves reçoit l'adresse du rendez-vous.": 'Your exact location stays private: stylists never see where you are. Only the stylist you book receives the appointment address.',
  // Vérification d'identité
  "Carte d'identité ou passeport": 'ID card or passport', 'Titre de séjour': 'Residence permit', 'Permis de conduire': 'Driving licence',
  'Identité vérifiée': 'Identity verified', 'Vérification en cours': 'Verification in progress', 'Vérification refusée': 'Verification declined',
  'touche pour corriger': 'tap to fix', 'Fais vérifier ton identité': 'Get your identity verified',
  'Le badge apparaît sur ta fiche : les clientes te font davantage confiance.': 'The badge shows on your profile: clients trust you more.',
  "Envoie ta pièce d'identité : une fois validée, le badge « Identité vérifiée » s'affiche sur ta fiche.": 'Send your ID: once approved, the "Identity verified" badge shows on your profile.',
  "Vérification d'identité": 'Identity verification', "Vérifications d'identité": 'Identity checks', 'Tes documents ont été supprimés après la vérification.': 'Your documents were deleted after verification.',
  "L'équipe Mouss examine tes documents. Tu recevras une notification.": 'The Mouss team is reviewing your documents. You will get a notification.',
  "Envoie une pièce d'identité lisible et en cours de validité.": 'Send a readable, valid ID document.',
  "Tes documents sont stockés dans un espace privé : seule l'équipe Mouss peut les voir, uniquement pour la vérification. Ils sont supprimés dès que ton identité est validée.": 'Your documents are stored in a private space: only the Mouss team can see them, for verification only. They are deleted as soon as your identity is approved.',
  'Documents envoyés': 'Documents sent', 'Ajouter un document': 'Add a document', 'Type de pièce': 'Document type',
  'Recto (face avant)': 'Front', 'Verso (face arrière, sauf passeport)': 'Back (except passport)',
  'Photo nette, document entier, sans reflet, et en cours de validité.': 'Sharp photo, whole document, no glare, still valid.',
  'Envoyer pour vérification': 'Send for verification', 'Envoi du document…': 'Uploading document…', 'Supprimer ce document ?': 'Delete this document?',
  'PDF trop lourd (3 Mo maximum). Envoie plutôt une photo du document.': 'PDF too large (3 MB max). Send a photo of the document instead.',
  'Réservé aux comptes pro.': 'Pro accounts only.', "Ajoute d'abord ta pièce d'identité.": 'Add your ID document first.', 'Ton identité est déjà vérifiée.': 'Your identity is already verified.',
  "Nouvelle pièce d'identité à vérifier": 'New ID to check', 'Identité vérifiée ✓': 'Identity verified ✓',
  'Le badge « Identité vérifiée » apparaît maintenant sur ta fiche.': 'The "Identity verified" badge now shows on your profile.',
  'À vérifier': 'To check', 'Vérifiés': 'Verified', 'Refusés': 'Declined', 'Aucune demande ici.': 'No requests here.', 'Demande du': 'Requested on',
  'Vérifie que le nom correspond au compte, que le document est lisible et en cours de validité.': 'Check the name matches the account and the document is readable and valid.',
  'À la validation, les documents sont supprimés automatiquement.': 'On approval, documents are deleted automatically.',
  'Motif en cas de refus': 'Reason if declined', 'Ex : photo floue, document expiré': 'E.g.: blurry photo, expired document',
  'Indique le motif du refus : le pro le verra.': 'Enter the reason: the pro will see it.', 'Supprimer les documents': 'Delete documents',
  'Supprimer définitivement les documents de ce pro ?': "Permanently delete this pro's documents?", 'pièce(s) à vérifier': 'ID(s) to check', 'Aucune pièce en attente': 'No ID pending',
  'Supprimer le compte': 'Delete account', 'Compte supprimé': 'Deleted account', 'Suppression…': 'Deleting…',
  "Le nom ne correspond pas : rien n'a été supprimé.": 'The name does not match: nothing was deleted.',
  'Impossible de supprimer le compte administrateur.': 'The administrator account cannot be deleted.',
  // Porte-monnaie et formules
  'Porte-monnaie': 'Wallet', 'Solde disponible': 'Available balance', 'Recharger': 'Top up', 'Ma formule': 'My plan', 'Historique': 'History',
  'Formule Premium': 'Premium plan', 'Formule Essentiel': 'Essential plan', 'Essentiel': 'Essential', 'Ta formule': 'Your plan',
  'Recharge-le pour pouvoir accepter tes rendez-vous': 'Top it up to accept your appointments',
  "Tes clientes te paient en espèces. La commission Mouss est prise ici quand tu acceptes un rendez-vous, et rendue s'il est annulé.": 'Your clients pay you in cash. The Mouss commission is taken here when you accept an appointment, and returned if it is cancelled.',
  'minimum': 'minimum', 'Le minimum est de': 'The minimum is', 'Montant': 'Amount',
  "0 € par mois · commission de 8 % par rendez-vous accepté, qui baisse jusqu'à 5 % quand tu as beaucoup de clientes.": '€0 per month · 8% commission per accepted appointment, going down to 5% when you have many clients.',
  'Revenir à Essentiel': 'Back to Essential', 'Tu repasses en Essentiel le': 'You go back to Essential on', 'par mois · commission de seulement 3 %.': 'per month · only 3% commission.',
  'En haut des résultats de recherche': 'At the top of search results', 'Badge « ✦ Premium » sur ta fiche': '"✦ Premium" badge on your profile',
  '20 photos de réalisations au lieu de 8': '20 portfolio photos instead of 8', "Tes statistiques : chiffre d'affaires, clientes fidèles": 'Your statistics: revenue, loyal clients',
  'Renouvelé automatiquement le': 'Automatically renewed on', 'avec ton porte-monnaie.': 'with your wallet.', 'Actif jusqu\'au': 'Active until',
  'Réactiver le renouvellement': 'Turn renewal back on', 'Mes statistiques': 'My statistics', 'Passer Premium': 'Go Premium',
  'Aucun mouvement pour le moment.': 'No transactions yet.', 'Recharge': 'Top-up', 'Remboursement': 'Refund', 'Correction': 'Correction',
  'Le solde sert uniquement à payer les services Mouss. Si tu quittes Mouss, ton solde restant t\'est remboursé sur demande à': 'The balance is only used to pay for Mouss services. If you leave Mouss, your remaining balance is refunded on request at',
  'Bientôt par carte bancaire. En attendant, contacte': 'Card payment coming soon. Meanwhile, contact', 'pour recharger': 'to top up', 'par virement : ton solde sera crédité dès réception.': 'by bank transfer: your balance will be credited on receipt.',
  'Passer en Premium ? Le prix du mois est pris tout de suite dans ton porte-monnaie, puis chaque mois automatiquement.': 'Go Premium? The monthly price is taken from your wallet now, then automatically every month.',
  "Revenir à Essentiel ? Ton Premium reste actif jusqu'à la fin du mois déjà payé.": 'Back to Essential? Your Premium stays active until the end of the month already paid.',
  'Ce mois-ci': 'This month', 'Prestations ce mois': 'Services this month', 'Depuis le début': 'Since the start', 'Clientes fidèles (2 RDV ou plus)': 'Loyal clients (2+ appointments)',
  'Calculé sur les prestations terminées.': 'Based on completed services.', 'Porte-monnaies des pros': 'Pro wallets', 'Soldes cumulés': 'Total balances', 'Pros Premium': 'Premium pros',
  'Porte-monnaies et Premium': 'Wallets and Premium', 'Soldes des pros, formules Premium, créditer après un virement': 'Pro balances, Premium plans, credit after a transfer',
  "En attendant la recharge par carte : quand un pro te fait un virement, crédite son porte-monnaie ici. Un montant négatif sert à corriger une erreur.": 'Until card top-ups: when a pro sends you a transfer, credit their wallet here. A negative amount corrects a mistake.',
  'Créditer': 'Credit', 'Indique un montant.': 'Enter an amount.', 'Recharger mon porte-monnaie': 'Top up my wallet',
  'Solde insuffisant : il manque': 'Insufficient balance: missing', 'dans ton porte-monnaie. Recharge-le pour continuer.': 'in your wallet. Top it up to continue.',
  'Porte-monnaie rechargé': 'Wallet topped up', 'Porte-monnaie corrigé': 'Wallet corrected', 'Nouveau solde': 'New balance', 'Premium arrêté': 'Premium stopped',
  'Solde insuffisant pour renouveler ta formule Premium. Recharge ton porte-monnaie et réactive-la.': 'Insufficient balance to renew your Premium plan. Top up your wallet and turn it back on.',
  'Commission du rendez-vous du': 'Commission for the appointment on', 'Rendez-vous annulé du': 'Cancelled appointment on', 'Recharge par virement': 'Top-up by transfer',
  'Solde négatif : recharge ton porte-monnaie': 'Negative balance: top up your wallet', 'Pense à recharger ton porte-monnaie': 'Remember to top up your wallet',
  'Ton solde est négatif : recharge ton porte-monnaie pour continuer à accepter des rendez-vous.': 'Your balance is negative: top up your wallet to keep accepting appointments.',
  "Découvert autorisé jusqu'à": 'Overdraft allowed down to', 'au-delà, recharge pour accepter.': 'beyond that, top up to accept.',
  'Mise à jour obligatoire': 'Update required', 'Mettre à jour': 'Update', 'Plus tard': 'Later', 'Nouvelle version de Mouss': 'New version of Mouss',
  'Une nouvelle version de Mouss est disponible depuis plus de': 'A new version of Mouss has been available for more than', 'jours. Mets à jour pour continuer.': 'days. Update to continue.',
  'Obligatoire à partir du': 'Required from',
  'Ouverture du paiement sécurisé…': 'Opening secure payment…', 'Paiement indisponible pour le moment.': 'Payment unavailable for now.',
  'Tu peux aussi recharger par virement : contacte': 'You can also top up by bank transfer: contact',
  'Paiement reçu ✓ Ton porte-monnaie est crédité dans quelques secondes.': 'Payment received ✓ Your wallet will be credited in a few seconds.',
  "Paiement annulé : rien n'a été débité.": 'Payment cancelled: nothing was charged.', 'Recharge par carte': 'Card top-up',
  'Connecte-toi pour recharger.': 'Log in to top up.', 'Montant invalide (1 minimum).': 'Invalid amount (1 minimum).',
  // Mots courants dans les phrases
  'avis': 'reviews', 'Couleur :': 'Colour:', 'à': 'at', 'jusqu\'au': 'until'
};

// Ajouts : page d'accueil, fiche publique, parrainage, favoris, filtres, absences, statistiques
Object.assign(EN_PHRASES, {
  "Coiffure, ongles, cils, maquillage : toutes les textures, partout dans le monde.": 'Hair, nails, lashes, make-up: every texture, all over the world.',
  "📲 Installe l'appli Mouss": '📲 Install the Mouss app',
  "Une icône sur ton écran d'accueil, en plein écran, sans passer par un store.": 'An icon on your home screen, full screen, no app store needed.',
  'Installer maintenant': 'Install now',
  'Je suis cliente · Réserver': "I'm a client · Book", 'Je suis pro · Proposer mes prestations': "I'm a pro · Offer my services",
  "J'ai déjà un compte · Se connecter": 'I already have an account · Log in',
  'Nos univers': 'Our categories', 'Comment ça marche': 'How it works', 'Dernières réalisations': 'Latest work',
  'Choisis ta prestation et ton pro près de chez toi : photos, avis et prix affichés.': 'Choose your service and a pro near you: photos, reviews and prices shown.',
  'Réserve un créneau en quelques secondes. Le pro vient chez toi.': 'Book a slot in seconds. The pro comes to you.',
  'Tu paies sur place, puis tu laisses ton avis.': 'You pay on the spot, then leave a review.',
  'Code de parrainage (optionnel)': 'Referral code (optional)',
  '← Découvrir Mouss': '← Discover Mouss', 'Partager cette fiche': 'Share this profile', 'Partager': 'Share',
  'Ajouter à mes favoris': 'Add to my favourites', 'Dans mes favoris': 'In my favourites', '♥ Mes pros favoris': '♥ My favourite pros',
  'Recommandés': 'Recommended', 'Plus proches': 'Nearest', 'Prix croissant': 'Lowest price', 'Mieux notés': 'Top rated',
  "Dispo aujourd'hui": 'Available today', '4★ et +': '4★ and up', '♥ Favoris': '♥ Favourites',
  'Aucun pro ne correspond à ces filtres.': 'No pro matches these filters.',
  'Réservation avec le pro choisi ·': 'Booking with the chosen pro ·', 'voir tous les pros': 'see all pros',
  'Cliente absente': 'Client no-show', '↻ Reprendre rendez-vous': '↻ Book again', 'Absence signalée par le coiffeur': 'No-show reported by the stylist',
  '🔗 Mon lien Mouss': '🔗 My Mouss link',
  'Mets-le dans ta bio Instagram, TikTok ou WhatsApp : tes clientes voient tes photos, tes avis et réservent directement.': 'Put it in your Instagram, TikTok or WhatsApp bio: clients see your photos and reviews and book directly.',
  '🎁 Parrainage': '🎁 Referrals', 'Ton code :': 'Your code:',
  'Invite tes proches à découvrir Mouss avec ton code.': 'Invite your friends to discover Mouss with your code.',
  '📊 Statistiques': '📊 Statistics', '📊 Statistiques du mois': '📊 This month\'s statistics',
  'Inscrits, rendez-vous, absences, commissions et Premium du mois': 'Sign-ups, appointments, no-shows, commissions and Premium this month',
  '📍 Je suis arrivé': "📍 I've arrived", 'Annuler ce rendez-vous': 'Cancel this appointment', 'Motif (obligatoire)': 'Reason (required)',
  'Précision (optionnel)': 'Details (optional)', "Confirmer l'annulation": 'Confirm cancellation', 'Garder le rendez-vous': 'Keep the appointment',
  'Empêchement personnel': 'Personal reason', 'Maladie ou urgence': 'Illness or emergency', 'Cliente injoignable': 'Client unreachable',
  'Adresse erronée ou introuvable': 'Wrong or unknown address', 'Demande de la cliente': "Client's request", 'Autre': 'Other',
  'Localisation en cours…': 'Locating…', '🛡 Suivi et fraudes': '🛡 Monitoring and fraud',
  "Chaque pro fixe son prix selon la longueur : tu le verras à l'étape suivante.": 'Each pro sets their own price by length: you will see it in the next step.',
  'Bientôt': 'Soon', '🔒 Porte-monnaie': '🔒 Wallet', 'Déverrouiller': 'Unlock', 'Mot de passe incorrect.': 'Wrong password.',
  "Pour ta sécurité, confirme ton mot de passe avant d'accéder à ton porte-monnaie.": 'For your security, confirm your password to open your wallet.',
  "⏳ Nouvelle photo envoyée, en attente de validation par l'équipe Mouss.": '⏳ New photo sent, awaiting approval by the Mouss team.',
  '⏳ En attente de validation': '⏳ Awaiting approval',
  'Mes prix selon la longueur (vide = calcul automatique à partir de ton prix mi-longue)': 'My prices by length (empty = calculated from your mid-length price)',
  'Mes créations': 'My creations', '＋ Créer une prestation': '＋ Create a service', 'Créer une prestation': 'Create a service',
  'Modifier ma prestation': 'Edit my service', 'Nom de la prestation': 'Service name', 'Catégorie': 'Category', 'Durée (minutes)': 'Duration (minutes)',
  'Photo (choisie parmi tes réalisations validées)': 'Photo (chosen from your approved work)', 'Sans photo': 'No photo', 'Créer la prestation': 'Create the service',
  'Options': 'Options', '＋ options': '＋ options', 'Terminé': 'Done', 'En savoir plus': 'Learn more', 'Choisir': 'Choose', 'Voir toute sa carte': 'See all services',
  "J'ai lu et j'accepte ces règles": 'I have read and accept these rules', 'Lis et accepte les règles du pro pour réserver.': "Read and accept the pro's rules to book.",
  'Mes règles (affichées avant chaque réservation)': 'My rules (shown before each booking)', 'La cliente devra les accepter avant de réserver.': 'Clients must accept them before booking.',
  'Pour qui ?': 'For whom?', 'Toutes les prestations': 'All services', 'Créer et activer la formule': 'Create and activate the package',
  '🔔 Ne rate aucun rendez-vous': '🔔 Never miss an appointment', 'Activer les notifications': 'Turn on notifications',
  'Reçois tout de suite sur ton téléphone les nouvelles réservations, confirmations, messages et rappels, même appli fermée.': 'Get new bookings, confirmations, messages and reminders on your phone instantly, even when the app is closed.',
  '💳 Accepte la carte bancaire': '💳 Accept card payments', 'Activer le paiement par carte': 'Turn on card payments', '💳 Paiement par carte activé': '💳 Card payments on',
  'Voir mes paiements et retirer mon argent': 'See my payments and withdraw', 'Paiement': 'Payment', 'En espèces le jour du rendez-vous': 'In cash on the day',
  '💳 Par carte bancaire (après confirmation du pro)': '💳 By card (after the pro confirms)', '🚗 Je suis en route': "🚗 I'm on my way", '📅 Ajouter à mon agenda': '📅 Add to my calendar',
  '✨ Inspirations': '✨ Inspiration', 'Découvrir Mouss ›': 'Discover Mouss ›', '📋 Toutes les réservations': '📋 All bookings', '🗂 Journal des consultations': '🗂 Access log',
  '💶 Paiement en espèces': '💶 Cash payment', 'Payé par carte': 'Paid by card', 'À payer par carte': 'To pay by card',
  'Nos prestations': 'Our services', 'Découvre tout ce que tu peux réserver sur Mouss, avec les prix. Pas besoin de compte pour regarder.': 'Discover everything you can book on Mouss, with prices. No account needed to look.',
  'Créer mon compte gratuit · Réserver': 'Create my free account · Book', 'Je suis pro · Rejoindre Mouss': "I'm a pro · Join Mouss", 'Tout': 'All',
  'Réserve un créneau en quelques secondes, à domicile ou en salon.': 'Book a slot in seconds, at home or in a salon.',
  'Tu paies sur place ou par carte, puis tu laisses ton avis.': 'Pay on the spot or by card, then leave your review.',
  'Créer mon compte · Réserver': 'Create my account · Book',
  'Qui est Mouss ?': 'Who is Mouss?', 'Touche un univers pour le découvrir.': 'Tap a category to discover it.',
  'Crée ton compte gratuit pour voir les pros près de chez toi, leurs photos, leurs prix et leurs disponibilités.': 'Create your free account to see pros near you, their photos, prices and availability.',
  '💬 Écrire': '💬 Message', '📅 Disponibilités': '📅 Availability', '💬 Mes messages': '💬 My messages', '← Mes messages': '← My messages',
  'Choisir une prestation': 'Choose a service', 'En congé': 'On leave', 'Complet': 'Fully booked', 'Écris ton message…': 'Write your message…',
  'Aucun message pour le moment.': 'No messages yet.', 'Recherche des disponibilités…': 'Looking up availability…', 'Chargement des prestations…': 'Loading services…',
  'Aucune prestation trouvée. Essaie un autre mot.': 'No service found. Try another word.', 'Les prestations arrivent bientôt.': 'Services coming soon.',
  'Crée ton compte gratuit en 1 minute pour voir les pros près de chez toi, leurs photos, leurs avis et leurs créneaux libres.': 'Create your free account in 1 minute to see pros near you, their photos, reviews and free slots.'
});

// ---------- Glossaire beauté (noms du catalogue) ----------
// Ajouts : formules à 50 %, adresse en 3 champs, photos, déconnexion
Object.assign(EN_EXACT, {
  'Numéro et rue': 'Street and number', 'Code postal': 'Postcode', 'Ville': 'City',
  'Mon adresse professionnelle': 'My business address', 'Mon adresse (pour les rendez-vous)': 'My address (for appointments)',
  'Réduction (0 à 50 %)': 'Discount (0 to 50%)', 'Ou fixe directement le prix de ta formule': 'Or set your package price directly',
  'Réduction suggérée (0 à 50 %)': 'Suggested discount (0 to 50%)', 'Autres prestations': 'Other services',
  'Préparation de la photo…': 'Preparing the photo…'
});
Object.assign(EN_PHRASES, {
  "Compose tes formules avec toute la gamme de tes univers, fixe ton prix (jusqu'à 50 % de réduction) et offre des options si tu le souhaites.": 'Build your packages from the full range of your categories, set your price (up to 50% off) and offer extras if you like.',
  "Coche au moins deux prestations. Pour celles que tu ne proposes pas encore, indique ton prix (sinon le prix conseillé s'applique) : elles seront aussi ajoutées à ta fiche.": "Tick at least two services. For those you don't offer yet, enter your price (otherwise the suggested price applies): they will also be added to your profile.",
  "Choisis d'abord tes univers dans l'onglet": 'First choose your categories in the tab',
  'Indique ton adresse complète : rue, code postal et ville.': 'Enter your full address: street, postcode and city.',
  'Adresse introuvable : vérifie la rue, le code postal et la ville.': 'Address not found: check the street, postcode and city.',
  'Indique ton adresse de départ : rue, code postal et ville.': 'Enter your starting address: street, postcode and city.',
  'La réduction doit être entre 0 et 50 %.': 'The discount must be between 0 and 50%.',
  'Réduction entre 0 et 50 %.': 'Discount between 0 and 50%.',
  "⚠ Important : renseigne ton adresse complète. Elle sert à calculer les distances et assure la traçabilité de tes prestations.": '⚠ Important: enter your full address. It is used to calculate distances and keeps your services traceable.',
  "📞 Important : tes clientes pourront t'appeler une fois leur rendez-vous confirmé.": '📞 Important: your clients will be able to call you once their appointment is confirmed.',
  "📞 Ton coiffeur pourra t'appeler au sujet de ton rendez-vous.": '📞 Your stylist will be able to call you about your appointment.',
  "Profil enregistré. Pense à compléter ton adresse : c'est important.": 'Profile saved. Remember to complete your address: it matters.',
  'Indique au moins ta ville de départ (et de préférence ta rue et ton code postal).': 'Enter at least your starting city (ideally your street and postcode too).'
});
Object.assign(EN_EXACT, { '📞 Appeler': '📞 Call' });

const EN_GLOSSAIRE = {
  'Soin du visage': 'Facial', 'Soins du visage': 'Facials', 'Soin profond': 'Deep treatment', 'Soin': 'Treatment', 'Soins': 'Treatments',
  'Nattes collées': 'Cornrows', 'Nattes': 'Plaits', 'Tresses collées': 'Cornrow braids', 'Tresses africaines': 'African braids',
  'Tresses': 'Braids', 'Vanilles': 'Twists', 'Tissage': 'Weave', 'Perruque': 'Wig', 'Pose de perruque': 'Wig install',
  'Pose de cils': 'Lash extensions', 'Rehaussement de cils': 'Lash lift', 'Extension de cils': 'Lash extensions', 'Extensions de cils': 'Lash extensions',
  'Cils': 'Lashes', 'Sourcils': 'Eyebrows', 'Restructuration des sourcils': 'Brow shaping', 'Ongles': 'Nails', 'Pose d\'ongles': 'Nail extensions',
  'Vernis semi-permanent': 'Gel polish', 'Vernis': 'Polish', 'Manucure': 'Manicure', 'Pédicure': 'Pedicure', 'Remplissage': 'Infill',
  'Maquillage': 'Make-up', 'Maquillage mariée': 'Bridal make-up', 'Épilation': 'Waxing', 'Modelage': 'Body care', 'Mariage': 'Wedding',
  'Mariée': 'Bride', 'Coiffure mariée': 'Bridal hairstyle', 'Coiffure': 'Hairstyle', 'Chignon': 'Bun', 'Coupe': 'Haircut',
  'Coupe enfant': "Children's haircut", 'Coupe homme': "Men's haircut", 'Coupe femme': "Women's haircut", 'Dégradé': 'Fade', 'Barbe': 'Beard',
  'Taille de barbe': 'Beard trim', 'Rasage': 'Shave', 'Contours': 'Line-up', 'Brushing': 'Blow-dry', 'Lissage': 'Straightening',
  'Lissage brésilien': 'Brazilian blowout', 'Défrisage': 'Relaxer', 'Coloration': 'Colouring', 'Balayage': 'Balayage', 'Mèches': 'Highlights',
  'Décoloration': 'Bleaching', 'Shampoing': 'Shampoo', 'Démêlage': 'Detangling', 'Bouclage': 'Curling', 'Boucles': 'Curls', 'Bouclés': 'Curly',
  'Locks': 'Locs', 'Entretien des locks': 'Loc maintenance', 'Départ de locks': 'Starter locs', 'Reprise': 'Retwist',
  'avec mèches': 'with extensions', 'sans mèches': 'without extensions', 'avec boucles': 'with curls', 'cheveux naturels': 'natural hair',
  'Cheveux': 'Hair', 'Visage': 'Face', 'Mains': 'Hands', 'Pieds': 'Feet', 'Jambes': 'Legs', 'Aisselles': 'Underarms', 'Maillot': 'Bikini line',
  'Retouche': 'Touch-up', 'Essai': 'Trial', 'Enfants': 'Children', 'Fille': 'Girl', 'Garçon': 'Boy', 'Classique': 'Classic',
  'Naturel': 'Natural', 'Complet': 'Full', 'Complète': 'Full', 'Simple': 'Simple', 'Petites': 'Small', 'Moyennes': 'Medium', 'Grosses': 'Large',
  'Pose': 'Install', 'Dépose': 'Removal', 'Massage': 'Massage', 'Gommage': 'Scrub', 'Teinture': 'Dye'
};

// ---------- Moteur de traduction ----------
let _langue = 'fr', _exact = null, _regex = null, _table = null;

function lireLangueLocale() { try { return localStorage.getItem('mouss-langue'); } catch (e) { return null; } }
function ecrireLangueLocale(l) { try { localStorage.setItem('mouss-langue', l); } catch (e) {} }

function langueVoulue() {
  return (etat && etat.profil && etat.profil.langue) || lireLangueLocale() || langueParDefaut();
}
function langueAffichee() {
  const l = langueVoulue();
  return l === 'fr' ? 'fr' : (LANGUES_PRETES.includes(l) ? l : 'en');
}
function locale() {
  if (_langue === 'fr') return 'fr-FR';
  return (etat && etat.profil && etat.profil.pays === 'US') ? 'en-US' : 'en-GB';
}

function preparer() {
  _exact = EN_EXACT;
  _table = Object.assign({}, EN_GLOSSAIRE, EN_PHRASES);
  const cles = Object.keys(_table).sort((a, b) => b.length - a.length)
    .map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  try {
    _regex = new RegExp('(?<![\\p{L}\\p{N}])(' + cles.join('|') + ')(?![\\p{L}])', 'gu');
  } catch (e) {
    // Anciens iPhone : version sans « regard en arrière »
    _regex = new RegExp('(' + cles.join('|') + ')(?![A-Za-zÀ-ÿ])', 'g');
  }
}

function traduireTexte(t) {
  if (_langue === 'fr' || !t) return t;
  const coeur = t.trim().replace(/\s+/g, ' ');
  if (!coeur) return t;
  if (_exact[coeur] !== undefined) return t.replace(t.trim(), _exact[coeur]);
  if (!/[A-Za-zÀ-ÿ]/.test(coeur)) return t;
  const nouveau = coeur.replace(_regex, m => _table[m]);
  if (nouveau === coeur) return t;
  const debut = /^\s/.test(t) ? ' ' : '', fin = /\s$/.test(t) ? ' ' : '';
  return debut + nouveau + fin;
}

function traduireNoeud(racine) {
  if (_langue === 'fr' || !racine) return;
  if (racine.nodeType === 3) {
    const p = racine.parentElement;
    // On ne touche pas aux textes écrits par les gens (messages, remarques entre « »)
    if (p && !p.closest('script,style,textarea,.libre,.bulle') && !/^«/.test(racine.nodeValue.trim())) {
      const v = traduireTexte(racine.nodeValue);
      if (v !== racine.nodeValue) racine.nodeValue = v;
    }
    return;
  }
  if (racine.nodeType !== 1 || racine.closest && racine.closest('script,style,.libre')) return;
  const w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
  const liste = [];
  let n;
  while ((n = w.nextNode())) liste.push(n);
  liste.forEach(traduireNoeud);
  const attrs = racine.querySelectorAll ? [racine, ...racine.querySelectorAll('[placeholder],[title]')] : [];
  attrs.forEach(el => {
    ['placeholder', 'title'].forEach(a => {
      if (el.hasAttribute && el.hasAttribute(a)) {
        const v = traduireTexte(el.getAttribute(a));
        if (v !== el.getAttribute(a)) el.setAttribute(a, v);
      }
    });
  });
}

const _observateur = new MutationObserver(mutations => {
  if (_langue === 'fr') return;
  for (const m of mutations) {
    if (m.type === 'characterData') traduireNoeud(m.target);
    else m.addedNodes.forEach(traduireNoeud);
  }
});

// Fenêtres de confirmation et d'alerte
const _confirm = window.confirm.bind(window), _alert = window.alert.bind(window);
window.confirm = t => _confirm(traduireTexte(String(t)));
window.alert = t => _alert(traduireTexte(String(t)));

// Dates et prix dans la langue choisie
fmtJour = iso => new Date(iso).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: CONFIG.fuseau });
fmtHeure = iso => new Date(iso).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit', timeZone: CONFIG.fuseau });
fmtDateCourte = d => new Date(d + 'T12:00').toLocaleDateString(locale(), { day: 'numeric', month: 'long' });
const _fmtPrixOrigine = fmtPrix;
fmtPrix = (montant, code) => {
  const c = code || maDevise();
  const n = Number(montant || 0);
  try {
    return new Intl.NumberFormat(locale(), { style: 'currency', currency: c,
      minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }).format(n);
  } catch (e) { return _fmtPrixOrigine(montant, code); }
};

// Applique la langue (appelé à l'ouverture de l'espace et au changement de profil)
appliquerLangue = function () {
  const avant = _langue;
  _langue = langueAffichee();
  ecrireLangueLocale(langueVoulue());
  document.documentElement.lang = _langue;
  document.documentElement.dir = 'ltr';
  majBoutonLangue();
  if (_langue !== 'fr') {
    if (!_regex) preparer();
    traduireNoeud(document.body);
    chargerNomsAnglais();
  } else if (avant !== 'fr') {
    location.reload();
  }
};

// Noms anglais du catalogue saisis par l'admin (prioritaires sur le lexique)
let _nomsAnglaisCharges = false;
async function chargerNomsAnglais() {
  if (_nomsAnglaisCharges || typeof db === 'undefined' || !db || !etat || !etat.profil) return;
  _nomsAnglaisCharges = true;
  try {
    const { data } = await db.from('prestations').select('nom, nom_en').not('nom_en', 'is', null);
    (data || []).forEach(p => { if (p.nom_en) _exact[p.nom.trim().replace(/\s+/g, ' ')] = p.nom_en; });
    if (data && data.length) traduireNoeud(document.body);
  } catch (e) { _nomsAnglaisCharges = false; }
}

// Petit bouton FR / EN en haut de l'écran
function majBoutonLangue() {
  let b = document.getElementById('btnLangue');
  if (!b) {
    b = document.createElement('button');
    b.id = 'btnLangue';
    b.className = 'libre';
    b.style.cssText = 'background:none;border:1px solid #444;color:var(--or);padding:6px 10px;margin-right:8px;font:inherit;font-size:.75rem;cursor:pointer';
    b.onclick = changerLangueRapide;
    const sortie = document.getElementById('btnSortie');
    sortie.parentNode.insertBefore(b, sortie);
  }
  b.textContent = _langue === 'fr' ? 'EN' : 'FR';
}

async function changerLangueRapide() {
  const nouvelle = _langue === 'fr' ? 'en' : 'fr';
  ecrireLangueLocale(nouvelle);
  if (etat && etat.profil && db) {
    const { data } = await db.from('profiles').update({ langue: nouvelle }).eq('id', etat.profil.id).select().single();
    if (data) etat.profil = data;
  }
  location.reload();
}

// Démarrage
_observateur.observe(document.body, { childList: true, subtree: true, characterData: true });
appliquerLangue();

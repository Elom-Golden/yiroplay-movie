/**
 * Textes de l'interface — français (Q38). Une version anglaise reprendra la même structure (`en.ts`).
 * Les contenus du catalogue (titres, synopsis) ne sont pas ici : ils viennent des données.
 */
export const fr = {
  brand: { name: 'Yiroplay Movie', signature: 'MOVIE', tagline: 'Le cinéma africain, sur tous vos écrans.' },
  demo: {
    banner: 'Version de démonstration · contenus, prix et paiements fictifs',
    bannerShort: 'Démo · données fictives',
    country: 'Pays simulé',
    estimate: 'Estimation de démonstration',
    price: 'Prix de démonstration',
  },
  a11y: { skip: 'Aller au contenu', table: 'Tableau, à faire défiler sur petit écran' },
  nav: {
    home: 'Accueil', films: 'Films', series: 'Séries', docs: 'Documentaires', explore: 'Explorer l’Afrique', exploreShort: 'Explorer',
    search: 'Recherche', myList: 'Ma liste', profile: 'Profil', login: 'Se connecter', signup: 'Créer un compte', logout: 'Se déconnecter',
    searchPlaceholder: 'Titre, acteur, pays…', notifications: 'Notifications', menu: 'Menu du compte',
  },
  access: {
    free: 'Gratuit', premium: 'Premium', rental: 'Location', unavailable: 'Indisponible',
    included: 'Inclus dans votre abonnement', withAds: 'Gratuit avec publicité',
    rentalRule: '48 h après le premier lancement · 30 jours pour commencer',
    notInCountry: (c: string) => `Non diffusé en ${c}`,
  },
  actions: {
    watch: 'Regarder', resume: 'Reprendre', trailer: 'Bande-annonce', addList: 'Ma liste', inList: 'Dans Ma liste',
    signUpToWatch: 'Créer un compte pour regarder', subscribe: 'Passer à Premium', rent: 'Louer',
    like: 'J’aime', love: 'J’adore', share: 'Partager', seeAll: 'Tout voir', reset: 'Réinitialiser', unavailable: 'Indisponible dans votre pays',
  },
  labels: { original: 'Original Yiroplay', originalShort: 'Original', exclusivite: 'Exclusivité', nouveaute: 'Nouveauté', nouveauteShort: 'Nouveau' },
  home: { free: 'Films libres', freeSub: 'Partagés par leurs auteurs', resume: 'Reprendre la lecture', news: 'Nouveautés', newsSub: 'Cette semaine sur Yiroplay', top: (c: string) => `Top 10 · ${c}`, topSub: 'Cette semaine', collections: 'Collections', collectionsSub: 'Sélections de la rédaction', drama: 'Drames', dramaSub: 'Histoires fortes', forYou: 'Pour vous', forYouSub: (n: string) => `Choisi pour ${n}`, startTitle: 'Un accueil à votre goût', startText: 'Choisissez vos langues et trois films : vos propositions en tiendront compte.', startCta: 'Choisir mes goûts' },
  detail: { licence: 'Licence libre', licenceText: 'Film publié par ses auteurs sous licence', licenceSource: 'Voir la source', none: 'Aucun', about: 'À propos', audio: 'Langues audio', subtitles: 'Sous-titres', team: 'Équipe', similar: 'Œuvres similaires', country: 'Pays', year: 'Année', duration: 'Durée', genre: 'Genre', rating: 'Classification', producer: 'Producteur', seasons: 'Saisons', episodes: 'épisodes' },
  catalogue: { title: 'Catalogue', results: (n: number) => `${n} résultat${n > 1 ? 's' : ''}`, sort: 'Trier par', empty: 'Aucune œuvre ne correspond à ces filtres.', filters: 'Filtres' },
  search: { title: 'Recherche', placeholder: 'Titre, acteur, réalisateur, producteur, pays, genre, langue', popular: 'Recherches populaires', none: 'Aucun résultat', noneHint: 'Essayez moins de mots, ou explorez :', works: 'Œuvres', people: 'Personnes', countries: 'Pays' },
  auth: {
    loginTitle: 'Connexion', loginSub: 'Heureux de vous revoir.', demoAccounts: 'Comptes de démonstration', enter: 'Entrer',
    signupTitle: 'Créer un compte', signupSub: 'Gratuit, sans carte bancaire.', name: 'Prénom', email: 'Adresse e-mail', password: 'Mot de passe',
    signupCta: 'Créer mon compte', noRealData: 'Démonstration : utilisez une adresse fictive (ex. awa@exemple.tg) et un mot de passe inventé. Aucun e-mail n’est envoyé ; le compte est supprimé à la réinitialisation de la démo.',
    simulatedLogin: 'Choisissez un compte de démonstration, ou connectez-vous plus bas avec un compte créé sur cette démo, depuis n’importe quel appareil.',
    ownAccount: 'Compte créé sur la démo', loginCta: 'Se connecter', producerSignupTitle: 'Créer un compte producteur', producerSignupSub: 'Étape 1 sur 2 : votre compte. Vous présenterez ensuite votre société ; l’administration valide chaque producteur.',
  },
  myList: { title: 'Ma liste', empty: 'Votre liste est vide', emptyHint: 'Ajoutez des films et des séries pour les retrouver ici.', explore: 'Explorer le catalogue' },
  player: {
    watching: 'Vous regardez', back: 'Quitter la lecture', play: 'Lecture', pause: 'Pause', rewind: 'Reculer de 10 s', forward: 'Avancer de 10 s',
    mute: 'Couper le son', unmute: 'Rétablir le son', volume: 'Volume', settings: 'Audio, sous-titres et qualité', settingsShort: 'Audio et sous-titres', episodes: 'Épisodes', pip: 'Image dans l’image', fullscreen: 'Plein écran', exitFullscreen: 'Quitter le plein écran', seek: 'Position dans la vidéo',
    audio: 'Audio', subtitles: 'Sous-titres', off: 'Désactivés', size: 'Taille', sizeM: 'Normale', sizeL: 'Grande', quality: 'Qualité', auto: 'Auto', saver: 'Économie de données', nativeQuality: 'Réglée par votre appareil',
    demoVideo: 'Vidéo de démonstration', freeFilm: 'Film libre', freeFilmWhy: 'Ce film est l’œuvre de ses auteurs, qui l’ont publié sous licence libre. Yiroplay l’a seulement réencodé.', demoVideoWhy: (audio: string, subs: string) => `Ce film libre remplace l’œuvre, qui est fictive. Langues prévues pour l’œuvre : ${audio}. Sous-titres : ${subs || 'aucun'}.`,
    loading: 'Chargement…', tapToPlay: 'Lancer la lecture', resumeAt: (at: string) => `Reprise à ${at}`, restart: 'Reprendre au début',
    slowTitle: 'Connexion lente détectée', slowText: (q: string) => `Qualité réduite à ${q} pour éviter les coupures.`, slowKeep: (q: string) => `Garder ${q}`, slowSaver: 'Économie de données', slowIgnore: 'Qualité automatique',
    errorTitle: 'La lecture s’est interrompue', errorNetwork: (at: string) => `Nous reprendrons à ${at} dès le retour du réseau.`, errorMedia: 'Votre navigateur n’a pas pu lire cette vidéo.', errorCode: 'Code', retry: 'Réessayer',
    ad: 'Publicité', adOf: (i: number, n: number) => `Publicité · ${i} sur ${n}`, adNote: 'Spot de démonstration', skip: 'Passer la publicité', skipIn: (s: number) => `Passer dans ${s} s`, noAds: 'Pas de publicité avec Premium', noAdsText: 'Un abonnement supprime toutes les coupures.',
    nextUp: 'Ensuite sur Yiroplay', nextEpisode: 'Épisode suivant', playIn: (s: number) => `Lecture dans ${s} s`, playNow: 'Lire maintenant', credits: 'Revoir le générique', liked: 'Vous avez aimé ?', replay: 'Revoir', backToWork: 'Retour à la fiche', theEnd: 'C’est la fin',
    deniedTitle: 'Lecture indisponible', expiredTitle: 'Votre location a expiré', expiredText: (w: string) => `La période d’accès à « ${w} » est terminée.`, deniedPremium: 'Cette œuvre est réservée aux abonnés Premium.', deniedRent: 'Cette œuvre est disponible à la location.', deniedBoth: 'Cette œuvre est incluse dans Premium ou disponible à la location.', deniedCountry: 'Cette œuvre n’est pas diffusée dans votre pays (simulé).', deniedOther: 'Vos droits ont changé pendant la lecture. Revenez à la fiche pour voir les options.',
    trailerNote: 'Bande-annonce de démonstration · animation sans son', trailerEnd: 'Bientôt sur vos écrans', soonOn: 'Sur Yiroplay Movie',
  },
  premium: {
    pricesFor: (country: string, currency: string) => `Tarifs fictifs pour ce pays : ${country} · ${currency}. Changez de pays dans le bandeau pour voir les autres.`,
    title: 'Le cinéma africain,', accent: 'sans interruption', sub: 'Payez à la soirée, à la semaine, au mois ou à l’année, avec les moyens de paiement de votre pays. Sans engagement.',
    demo: 'Prix de démonstration — aucun paiement réel', best: 'Le plus choisi', choose: (p: string) => `Choisir ${p}`, extend: (p: string) => `Ajouter ${p}`,
    perks: ['Catalogue Premium et exclusivités', 'Aucune publicité', 'Qualité HD si disponible', '−20 % sur les locations'],
    dayPerks: ['Tout le catalogue Premium', 'Aucune publicité', 'Commence dès le paiement'],
    active: (d: string) => `Votre Premium est actif jusqu’au ${d}. Les jours achetés s’ajoutent à la suite.`, dayIncluded: 'Déjà inclus dans votre abonnement',
    noAuto: 'Aucun prélèvement automatique : nous vous rappelons l’échéance dans l’application, vous renouvelez si vous le souhaitez.', renew: (p: string, m: string) => `Renouveler · ${p} avec ${m}`, gift: 'Offrir Premium à un proche',
  },
  rental: {
    kicker: 'Location', start: '30 jours pour commencer', access: '48 h d’accès dès le premier lancement', screens: 'Sur tous vos écrans', price: 'Prix de location', discount: (p: number) => `Réduction Premium −${p} %`, total: 'Total',
    rentFor: (p: string) => `Louer pour ${p}`, cancel: 'Annuler', gift: 'Offrir ce film à un proche',
    premiumHint: 'Abonné Premium ? −20 % sur les locations éligibles.', again: 'Louer à nouveau', none: 'Aucune location', noneHint: 'Louez un film à l’unité, sans abonnement.', offered: 'Offert',
  },
  refused: {
    already_premium: 'Votre abonnement comprend déjà cette formule.', already_rented: 'Vous avez déjà loué cette œuvre : votre location est encore active.', not_rentable: 'Cette œuvre n’est pas proposée à la location.',
    not_in_country: 'Cette œuvre n’est pas diffusée dans votre pays (simulé).', included: 'Cette œuvre est déjà incluse dans votre abonnement Premium.', unavailable: 'La base de démonstration n’est pas à jour : les paiements simulés sont indisponibles.',
  },
  pay: {
    title: 'Paiement', method: 'Moyen de paiement', phoneNote: 'Numéro fictif proposé pour la démonstration. Il n’est ni envoyé ni enregistré.', phoneError: (country: string, example: string) => `Ce numéro ne correspond pas au format utilisé dans ce pays (${country}). Exemple : ${example}.`, cardNote: 'En démonstration, aucun numéro de carte n’est demandé.', redirectNote: (m: string) => `En démonstration, aucune connexion à ${m} n’a lieu et aucun identifiant n’est demandé.`,
    payAmount: (a: string) => `Payer ${a}`, waitTitle: { phone: 'Validez sur votre téléphone', card: 'Vérification de la carte', redirect: 'Confirmation du paiement' }, waitRedirect: (m: string) => `La page sécurisée de votre service (${m}) s’ouvrirait ici.`, waitCard: 'La page sécurisée de votre banque s’ouvrirait ici.', waitNote: 'Démo : la validation est simulée automatiquement, rien n’est débité.', cancel: 'Annuler', simulateRefusal: 'Simuler un refus de l’opérateur',
    failTitle: 'Paiement non abouti', fail: { refused: 'L’opérateur a refusé la demande (simulation). Vérifiez votre solde ou choisissez un autre moyen.', timeout: 'La demande a expiré avant d’être validée.', already_rented: 'Vous avez déjà une location active pour cette œuvre.' }, notCharged: 'Aucun montant n’a été débité.', retry: 'Réessayer', change: 'Changer de moyen de paiement',
    okPremium: 'Bienvenue dans Premium', okRental: 'Bonne séance', okGift: 'Votre cadeau est prêt', confirmed: 'Paiement de démonstration confirmé.', watch: 'Commencer à regarder', explore: 'Explorer le catalogue', cancelled: 'Paiement annulé',
  },
  gift: {
    title: 'Offrir un film', intro: 'Payez la séance d’un proche, où qu’il soit. Vous recevez un lien à lui envoyer par WhatsApp ou SMS.', what: 'Que voulez-vous offrir ?', film: 'Un film en location', filmDetail: '30 jours pour commencer, 48 h pour regarder', filmNone: 'Choisir un film…',
    recipient: 'Son prénom (facultatif)', message: 'Un mot pour accompagner le cadeau (facultatif)', next: 'Continuer vers le paiement', share: 'Envoyez ce lien à votre proche. Il fonctionne une seule fois et reste valable 90 jours.', whatsapp: 'Envoyer par WhatsApp', copy: 'Copier le lien', copied: 'Lien copié',
    from: (n: string) => `${n} vous offre`, claim: 'Recevoir mon cadeau', signup: 'Créer un compte gratuit', login: 'J’ai déjà un compte', signupNote: 'Il faut un compte gratuit pour recevoir le cadeau. Aucun paiement ne vous sera demandé.',
    claimError: { missing: 'Ce cadeau est introuvable.', mine: 'Vous avez déjà reçu ce cadeau.', taken: 'Ce cadeau a déjà été utilisé.', expired: 'Ce cadeau a expiré.', own: 'C’est vous qui offrez ce cadeau : envoyez le lien à votre proche.', already_rented: 'Vous avez déjà une location active pour ce film. Gardez le lien : il restera valable après.', not_in_country: 'Ce film n’est pas diffusé dans votre pays (simulé).', slow: 'Trop d’essais. Réessayez dans une heure.' },
  },
  notices: { title: 'Notifications', readAll: 'Tout marquer comme lu', none: 'Aucune notification', noneHint: 'Vos paiements, vos cadeaux et les rappels d’échéance apparaîtront ici.', note: 'Affichées dans l’application uniquement : aucun SMS ni e-mail n’est envoyé.' },
  data: {
    title: 'Budget data', intro: 'Fixez une limite : la qualité s’adapte pour que vous puissiez finir votre film.', estimate: 'Données estimées', perEpisode: 'par épisode', setBudget: 'Fixer mon budget', none: 'Aucune limite', session: 'Par séance', month: 'Par mois', limit: 'Limite', used: 'Utilisé ce mois-ci', usedNow: 'Cette séance', reset: 'Remettre le compteur à zéro',
    deviceNote: 'Mesuré et enregistré sur cet appareil uniquement. Les publicités et les images du site ne sont pas comptées.', estimateNote: 'Estimation au débit des vidéos de démonstration.',
    reachedTitle: 'Votre budget data est atteint', reached: (l: string) => `Vous avez utilisé les ${l} que vous aviez fixés. La lecture est en pause.`, goOn: 'Continuer sans limite', stop: 'Arrêter ici', capped: (q: string) => `Qualité limitée à ${q} pour respecter votre budget`, native: 'Votre navigateur gère lui-même la vidéo : la mesure n’est pas disponible.',
  },
  reco: {
    loved: (w: string) => `Parce que vous avez aimé « ${w} »`, picked: (w: string) => `Parce que vous avez choisi « ${w} »`, finished: (w: string) => `Parce que vous avez terminé « ${w} »`, listed: (w: string) => `Proche de « ${w} », dans Ma liste`,
    language: (l: string) => `En ${l.toLowerCase()}, une de vos langues`, discovery: 'À découvrir : encore peu vu', popular: 'Populaire en ce moment', less: 'Moins de ce genre', settings: 'Régler mes goûts',
  },
  voices: {
    name: 'Voix du pays', title: 'Le cinéma,', accent: 'dans votre langue', intro: 'Trouvez les œuvres qui parlent votre langue, et demandez-la pour les autres.',
    listen: (l: string) => `À écouter en ${l.toLowerCase()}`, read: (l: string) => `Sous-titrées en ${l.toLowerCase()}`, ask: (l: string) => `À demander en ${l.toLowerCase()}`, askSub: 'Votre demande est transmise au producteur',
    cardTitle: 'Dans quelle autre langue ?', cardText: 'Demandez jusqu’à trois langues. Le producteur voit la demande avant de payer un doublage.', subtitles: 'Sous-titres', audio: 'Doublage', kind: 'Je préfère',
    votes: (n: number) => (n ? `${n} demande${n > 1 ? 's' : ''}` : 'Soyez la première personne'), login: 'Se connecter pour demander', note: 'Démonstration : aucune promesse de doublage. Seuls les totaux sont transmis, jamais votre nom.',
  },
  tonight: { title: 'Ce soir,', accent: 'on regarde quoi ?', intro: 'Dites-nous le temps que vous avez, votre humeur et votre langue. Trois propositions, pas plus.', time: 'J’ai', mood: 'J’ai envie de', language: 'En', any: 'Peu importe', cta: 'Proposer', more: 'Trois autres', relaxed: { mood: 'Rien ne correspond à cette humeur : voici d’autres idées qui respectent le reste.', language: 'Rien dans cette langue pour ce choix : voici d’autres idées qui respectent le reste.' }, none: 'Aucune œuvre n’est assez courte pour ce choix. Donnez-vous un peu plus de temps.' },
  footer: { prototype: 'Démonstration — aucun service réel', legal: 'Contenus fictifs à des fins de démonstration.' },
} as const;

export type Messages = typeof fr;
export const t = fr;

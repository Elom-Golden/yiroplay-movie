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
  home: { resume: 'Reprendre la lecture', news: 'Nouveautés', newsSub: 'Cette semaine sur Yiroplay', top: (c: string) => `Top 10 · ${c}`, topSub: 'Cette semaine', collections: 'Collections', collectionsSub: 'Sélections de la rédaction', because: 'Parce que vous aimez le drame' },
  detail: { about: 'À propos', audio: 'Langues audio', subtitles: 'Sous-titres', team: 'Équipe', similar: 'Œuvres similaires', country: 'Pays', year: 'Année', duration: 'Durée', genre: 'Genre', rating: 'Classification', producer: 'Producteur', seasons: 'Saisons', episodes: 'épisodes' },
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
    demoVideo: 'Vidéo de démonstration', demoVideoWhy: (audio: string, subs: string) => `Ce film libre remplace l’œuvre, qui est fictive. Langues prévues pour l’œuvre : ${audio}. Sous-titres : ${subs || 'aucun'}.`,
    loading: 'Chargement…', tapToPlay: 'Lancer la lecture', resumeAt: (at: string) => `Reprise à ${at}`, restart: 'Reprendre au début',
    slowTitle: 'Connexion lente détectée', slowText: (q: string) => `Qualité réduite à ${q} pour éviter les coupures.`, slowKeep: (q: string) => `Garder ${q}`, slowSaver: 'Économie de données', slowIgnore: 'Qualité automatique',
    errorTitle: 'La lecture s’est interrompue', errorNetwork: (at: string) => `Nous reprendrons à ${at} dès le retour du réseau.`, errorMedia: 'Votre navigateur n’a pas pu lire cette vidéo.', errorCode: 'Code', retry: 'Réessayer',
    ad: 'Publicité', adOf: (i: number, n: number) => `Publicité · ${i} sur ${n}`, adNote: 'Spot de démonstration', skip: 'Passer la publicité', skipIn: (s: number) => `Passer dans ${s} s`, noAds: 'Pas de publicité avec Premium', noAdsText: 'Un abonnement supprime toutes les coupures.',
    nextUp: 'Ensuite sur Yiroplay', nextEpisode: 'Épisode suivant', playIn: (s: number) => `Lecture dans ${s} s`, playNow: 'Lire maintenant', credits: 'Revoir le générique', liked: 'Vous avez aimé ?', replay: 'Revoir', backToWork: 'Retour à la fiche', theEnd: 'C’est la fin',
    deniedTitle: 'Lecture indisponible', expiredTitle: 'Votre location a expiré', expiredText: (w: string) => `La période d’accès à « ${w} » est terminée.`, deniedPremium: 'Cette œuvre est réservée aux abonnés Premium.', deniedRent: 'Cette œuvre est disponible à la location.', deniedBoth: 'Cette œuvre est incluse dans Premium ou disponible à la location.', deniedCountry: 'Cette œuvre n’est pas diffusée dans votre pays (simulé).', deniedOther: 'Vos droits ont changé pendant la lecture. Revenez à la fiche pour voir les options.',
    trailerNote: 'Bande-annonce de démonstration · animation sans son', trailerEnd: 'Bientôt sur vos écrans', soonOn: 'Sur Yiroplay Movie',
  },
  footer: { prototype: 'Démonstration — aucun service réel', legal: 'Contenus fictifs à des fins de démonstration.' },
} as const;

export type Messages = typeof fr;
export const t = fr;

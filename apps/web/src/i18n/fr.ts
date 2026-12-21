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
  footer: { prototype: 'Démonstration — aucun service réel', legal: 'Contenus fictifs à des fins de démonstration.' },
} as const;

export type Messages = typeof fr;
export const t = fr;

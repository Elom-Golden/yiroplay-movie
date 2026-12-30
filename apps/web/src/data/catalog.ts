/**
 * Catalogue de DÉMONSTRATION — titres, personnes et chiffres fictifs (CdC 11.2).
 * Généré depuis design/presentation/data.py ; toute ressemblance serait fortuite.
 */
import type { Person, Work } from '@/domain/types';
import { defaultRentalTerms } from '@/domain/pricing';

type Seed = Omit<Work, 'rental' | 'publishedAt' | 'status' | 'seasons'> & { rentalTier: 'catalogue' | 'recent' | 'new' | null; seasons: Work['seasons'] | null };

const SEED: Seed[] = [
 {
  "id": "bobines",
  "slug": "les-bobines-de-lome",
  "title": "Les Bobines de Lomé",
  "type": "film",
  "format": "long",
  "labels": [
   "original",
   "nouveaute"
  ],
  "genres": [
   "Drame"
  ],
  "country": "TG",
  "year": 2026,
  "durationMin": 112,
  "synopsis": "Une jeune monteuse retrouve les bobines oubliées de son grand-père, cinéaste des années 70. Chaque plan restauré réveille une histoire que la ville avait choisi de taire.",
  "audioLanguages": [
   "Éwé",
   "Français"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "13+",
  "access": "premium",
  "rentalTier": null,
  "territories": [
   "TG",
   "BJ",
   "GH",
   "CI",
   "SN",
   "CM",
   "FR"
  ],
  "credits": [
   {
    "personId": "kossi-amedzro",
    "role": "realisation"
   },
   {
    "personId": "akossiwa-dogbe",
    "role": "interpretation"
   },
   {
    "personId": "yao-kpelim",
    "role": "interpretation"
   },
   {
    "personId": "edem-atsu",
    "role": "interpretation"
   }
  ],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#FFB36B",
   "#C2410C",
   "#2A1420"
  ],
  "artStyle": "sun",
  "popularity": 1000
 },
 {
  "id": "harmattan",
  "slug": "harmattan",
  "title": "Harmattan",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Drame"
  ],
  "country": "SN",
  "year": 2025,
  "durationMin": 98,
  "synopsis": "Quand le vent de sable ferme la route de Saint-Louis, une conductrice de car et ses passagers doivent passer trois nuits ensemble.",
  "audioLanguages": [
   "Wolof",
   "Français"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "13+",
  "access": "premium",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [
   {
    "personId": "awa-sarr-diallo",
    "role": "realisation"
   },
   {
    "personId": "fatou-ndoye",
    "role": "interpretation"
   },
   {
    "personId": "ibrahima-sow",
    "role": "interpretation"
   }
  ],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#FFC27A",
   "#E0681C",
   "#5B1A3A"
  ],
  "artStyle": "silh",
  "popularity": 977
 },
 {
  "id": "omooba",
  "slug": "omo-oba",
  "title": "Ọmọ Ọba",
  "type": "serie",
  "format": "long",
  "labels": [],
  "genres": [
   "Historique"
  ],
  "country": "NG",
  "year": 2025,
  "durationMin": 50,
  "synopsis": "Au XIXe siècle, l’héritière d’un royaume yoruba doit choisir entre la couronne et la vérité sur la mort de son père.",
  "audioLanguages": [
   "Yoruba",
   "Anglais"
  ],
  "subtitleLanguages": [
   "Anglais",
   "Français"
  ],
  "ageRating": "16+",
  "access": "premium_or_rental",
  "rentalTier": "recent",
  "territories": [
   "WORLD"
  ],
  "credits": [
   {
    "personId": "adewale-ogunsola",
    "role": "realisation"
   },
   {
    "personId": "funmi-ajayi",
    "role": "interpretation"
   },
   {
    "personId": "seun-adebayo",
    "role": "interpretation"
   }
  ],
  "producerId": "lagune-films",
  "seasons": [
   {
    "number": 1,
    "episodes": [
     {
      "id": "omooba-s1e1",
      "number": 1,
      "title": "Le tambour se tait",
      "durationMin": 56,
      "synopsis": ""
     },
     {
      "id": "omooba-s1e2",
      "number": 2,
      "title": "La cour d’Ọyọ",
      "durationMin": 52,
      "synopsis": ""
     },
     {
      "id": "omooba-s1e3",
      "number": 3,
      "title": "Sang royal",
      "durationMin": 48,
      "synopsis": ""
     },
     {
      "id": "omooba-s1e4",
      "number": 4,
      "title": "Le pacte",
      "durationMin": 55,
      "synopsis": ""
     },
     {
      "id": "omooba-s1e5",
      "number": 5,
      "title": "La fuite",
      "durationMin": 51,
      "synopsis": ""
     },
     {
      "id": "omooba-s1e6",
      "number": 6,
      "title": "Couronne de cendres",
      "durationMin": 58,
      "synopsis": ""
     }
    ]
   },
   {
    "number": 2,
    "episodes": [
     {
      "id": "omooba-s2e1",
      "number": 1,
      "title": "Épisode 1",
      "durationMin": 57,
      "synopsis": ""
     },
     {
      "id": "omooba-s2e2",
      "number": 2,
      "title": "Épisode 2",
      "durationMin": 53,
      "synopsis": ""
     },
     {
      "id": "omooba-s2e3",
      "number": 3,
      "title": "Épisode 3",
      "durationMin": 49,
      "synopsis": ""
     },
     {
      "id": "omooba-s2e4",
      "number": 4,
      "title": "Épisode 4",
      "durationMin": 56,
      "synopsis": ""
     },
     {
      "id": "omooba-s2e5",
      "number": 5,
      "title": "Épisode 5",
      "durationMin": 52,
      "synopsis": ""
     },
     {
      "id": "omooba-s2e6",
      "number": 6,
      "title": "Épisode 6",
      "durationMin": 48,
      "synopsis": ""
     }
    ]
   }
  ],
  "palette": [
   "#7FD36B",
   "#14503A",
   "#0F1A1A"
  ],
  "artStyle": "beam",
  "popularity": 954
 },
 {
  "id": "kumasi",
  "slug": "kumasi-gold",
  "title": "Kumasi Gold",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Thriller"
  ],
  "country": "GH",
  "year": 2024,
  "durationMin": 106,
  "synopsis": "Un orfèvre endetté accepte de copier un tabouret d’or sacré. La copie disparaît la veille de la fête de l’Akwasidae.",
  "audioLanguages": [
   "Twi",
   "Anglais"
  ],
  "subtitleLanguages": [
   "Anglais",
   "Français"
  ],
  "ageRating": "13+",
  "access": "free",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [
   {
    "personId": "kwabena-owusu-ansah",
    "role": "realisation"
   },
   {
    "personId": "abena-mensah",
    "role": "interpretation"
   },
   {
    "personId": "kofi-boadu",
    "role": "interpretation"
   }
  ],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#F2C14E",
   "#9A5A1A",
   "#2A1420"
  ],
  "artStyle": "ring",
  "popularity": 931
 },
 {
  "id": "abidjan",
  "slug": "abidjan-nuit",
  "title": "Abidjan Nuit",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Policier"
  ],
  "country": "CI",
  "year": 2025,
  "durationMin": 101,
  "synopsis": "Une nuit, un taxi, une mallette : une chauffeuse traverse Abidjan pour rendre un objet que tout le monde cherche.",
  "audioLanguages": [
   "Français"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "13+",
  "access": "premium",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [
   {
    "personId": "marc-eric-kouassi",
    "role": "realisation"
   },
   {
    "personId": "aya-bamba",
    "role": "interpretation"
   },
   {
    "personId": "serge-yao",
    "role": "interpretation"
   }
  ],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#8F84FF",
   "#2A1F6A",
   "#120F24"
  ],
  "artStyle": "beam",
  "popularity": 908
 },
 {
  "id": "nko",
  "slug": "nko-deka",
  "title": "Ŋkɔ Ɖeka",
  "type": "film",
  "format": "long",
  "labels": [
   "exclusivite"
  ],
  "genres": [
   "Fantastique et surnaturel"
  ],
  "country": "TG",
  "year": 2026,
  "durationMin": 89,
  "synopsis": "À Aného, un enfant né sans nom entend chaque nuit une voix qui l’appelle depuis la lagune.",
  "audioLanguages": [
   "Mina",
   "Éwé"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "13+",
  "access": "rental",
  "rentalTier": "new",
  "territories": [
   "TG",
   "BJ",
   "GH",
   "CI",
   "FR"
  ],
  "credits": [
   {
    "personId": "elikem-dzogbenu",
    "role": "realisation"
   },
   {
    "personId": "sena-akakpo",
    "role": "interpretation"
   },
   {
    "personId": "mawuli-ahiabor",
    "role": "interpretation"
   }
  ],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#FF6A4A",
   "#8A1A2A",
   "#1A0C14"
  ],
  "artStyle": "silh",
  "popularity": 885
 },
 {
  "id": "kribi",
  "slug": "les-marees-de-kribi",
  "title": "Les Marées de Kribi",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Romance"
  ],
  "country": "CM",
  "year": 2024,
  "durationMin": 104,
  "synopsis": "Une architecte de Douala revient sur la côte pour vendre la maison familiale et retrouve le pêcheur qu’elle avait quitté.",
  "audioLanguages": [
   "Français"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "13+",
  "access": "free",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [
   {
    "personId": "nadege-ewondo",
    "role": "realisation"
   },
   {
    "personId": "lucie-mbassi",
    "role": "interpretation"
   },
   {
    "personId": "junior-ngono",
    "role": "interpretation"
   }
  ],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#6FD3E0",
   "#1A6A8A",
   "#0E1A2A"
  ],
  "artStyle": "wave",
  "popularity": 862
 },
 {
  "id": "soweto",
  "slug": "soweto-blues",
  "title": "Soweto Blues",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Musique"
  ],
  "country": "ZA",
  "year": 2023,
  "durationMin": 117,
  "synopsis": "Trois générations de musiciens, un club menacé de fermeture et un dernier concert à organiser.",
  "audioLanguages": [
   "Zoulou",
   "Anglais"
  ],
  "subtitleLanguages": [
   "Anglais",
   "Français"
  ],
  "ageRating": "13+",
  "access": "rental",
  "rentalTier": "catalogue",
  "territories": [
   "ZA",
   "NG",
   "GH",
   "FR"
  ],
  "credits": [
   {
    "personId": "thandiwe-mkhize",
    "role": "realisation"
   },
   {
    "personId": "lerato-zulu",
    "role": "interpretation"
   },
   {
    "personId": "sipho-ndlovu",
    "role": "interpretation"
   }
  ],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#5A8CFF",
   "#26306A",
   "#0E1024"
  ],
  "artStyle": "ring",
  "popularity": 839
 },
 {
  "id": "kano",
  "slug": "la-reine-de-kano",
  "title": "La Reine de Kano",
  "type": "serie",
  "format": "long",
  "labels": [
   "original"
  ],
  "genres": [
   "Drame"
  ],
  "country": "NG",
  "year": 2026,
  "durationMin": 50,
  "synopsis": "Une négociante en tissus bâtit un empire dans le marché de Kurmi, au risque de tout perdre.",
  "audioLanguages": [
   "Haoussa",
   "Anglais"
  ],
  "subtitleLanguages": [
   "Anglais",
   "Français"
  ],
  "ageRating": "13+",
  "access": "premium",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [
   {
    "personId": "halima-danjuma",
    "role": "realisation"
   },
   {
    "personId": "zainab-musa",
    "role": "interpretation"
   },
   {
    "personId": "aliyu-garba",
    "role": "interpretation"
   }
  ],
  "producerId": "lagune-films",
  "seasons": [
   {
    "number": 1,
    "episodes": [
     {
      "id": "kano-s1e1",
      "number": 1,
      "title": "Épisode 1",
      "durationMin": 56,
      "synopsis": ""
     },
     {
      "id": "kano-s1e2",
      "number": 2,
      "title": "Épisode 2",
      "durationMin": 52,
      "synopsis": ""
     },
     {
      "id": "kano-s1e3",
      "number": 3,
      "title": "Épisode 3",
      "durationMin": 48,
      "synopsis": ""
     },
     {
      "id": "kano-s1e4",
      "number": 4,
      "title": "Épisode 4",
      "durationMin": 55,
      "synopsis": ""
     },
     {
      "id": "kano-s1e5",
      "number": 5,
      "title": "Épisode 5",
      "durationMin": 51,
      "synopsis": ""
     },
     {
      "id": "kano-s1e6",
      "number": 6,
      "title": "Épisode 6",
      "durationMin": 58,
      "synopsis": ""
     }
    ]
   }
  ],
  "palette": [
   "#E8B64A",
   "#7A3A12",
   "#1E0F0A"
  ],
  "artStyle": "letter",
  "popularity": 816
 },
 {
  "id": "teranga",
  "slug": "teranga-fc",
  "title": "Teranga FC",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Comédie"
  ],
  "country": "SN",
  "year": 2024,
  "durationMin": 92,
  "synopsis": "Une équipe de football de quartier, un entraîneur improvisé et un tournoi que personne ne devait gagner.",
  "audioLanguages": [
   "Wolof",
   "Français"
  ],
  "subtitleLanguages": [
   "Français"
  ],
  "ageRating": "13+",
  "access": "free",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [
   {
    "personId": "moussa-faye",
    "role": "realisation"
   },
   {
    "personId": "cheikh-ndiaye",
    "role": "interpretation"
   },
   {
    "personId": "astou-gueye",
    "role": "interpretation"
   }
  ],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#7FD36B",
   "#2E8A3A",
   "#0F2A18"
  ],
  "artStyle": "bands",
  "popularity": 793
 },
 {
  "id": "griot",
  "slug": "le-griot-de-bouake",
  "title": "Le Griot de Bouaké",
  "type": "documentaire",
  "format": "court",
  "labels": [],
  "genres": [
   "Société"
  ],
  "country": "CI",
  "year": 2023,
  "durationMin": 58,
  "synopsis": "Portrait d’un griot de 84 ans qui transmet à ses petites-filles les chants de sa lignée.",
  "audioLanguages": [
   "Bambara",
   "Français"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "13+",
  "access": "free",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [
   {
    "personId": "salimata-coulibaly",
    "role": "realisation"
   },
   {
    "personId": "bakary-traore",
    "role": "interpretation"
   }
  ],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#D9A066",
   "#6A3A1E",
   "#1A0F0A"
  ],
  "artStyle": "silh",
  "popularity": 770
 },
 {
  "id": "lagos",
  "slug": "lagos-hustle",
  "title": "Lagos Hustle",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Comédie"
  ],
  "country": "NG",
  "year": 2025,
  "durationMin": 96,
  "synopsis": "Deux cousins montent une agence de livraison à moto dans la ville la plus embouteillée du continent.",
  "audioLanguages": [
   "Anglais",
   "Yoruba"
  ],
  "subtitleLanguages": [
   "Anglais"
  ],
  "ageRating": "13+",
  "access": "free",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [
   {
    "personId": "tunde-bakare-ojo",
    "role": "realisation"
   },
   {
    "personId": "chioma-eze",
    "role": "interpretation"
   },
   {
    "personId": "femi-alabi",
    "role": "interpretation"
   }
  ],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#FF8AC0",
   "#8A1A5A",
   "#1E0A18"
  ],
  "artStyle": "bands",
  "popularity": 747
 },
 {
  "id": "mono",
  "slug": "le-fleuve-mono",
  "title": "Le Fleuve Mono",
  "type": "documentaire",
  "format": "long",
  "labels": [],
  "genres": [
   "Société"
  ],
  "country": "TG",
  "year": 2024,
  "durationMin": 72,
  "synopsis": "De sa source à son embouchure, le fleuve qui sépare et unit le Togo et le Bénin, raconté par ceux qui en vivent.",
  "audioLanguages": [
   "Éwé",
   "Français"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "13+",
  "access": "free",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [
   {
    "personId": "afi-gbedemah",
    "role": "realisation"
   }
  ],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#7AD0C0",
   "#1E6A5A",
   "#0A1E1A"
  ],
  "artStyle": "wave",
  "popularity": 724
 },
 {
  "id": "kara",
  "slug": "les-masques-de-kara",
  "title": "Les Masques de Kara",
  "type": "serie",
  "format": "long",
  "labels": [
   "original"
  ],
  "genres": [
   "Fantastique et surnaturel"
  ],
  "country": "TG",
  "year": 2026,
  "durationMin": 50,
  "synopsis": "Pendant les fêtes d’Evala, des masques sacrés disparaissent un à un. Une inspectrice de Lomé enquête.",
  "audioLanguages": [
   "Français",
   "Éwé"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "13+",
  "access": "premium",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [
   {
    "personId": "komlan-agbeko",
    "role": "realisation"
   },
   {
    "personId": "essi-kodjo",
    "role": "interpretation"
   },
   {
    "personId": "malik-tchedre",
    "role": "interpretation"
   }
  ],
  "producerId": "lagune-films",
  "seasons": [
   {
    "number": 1,
    "episodes": [
     {
      "id": "kara-s1e1",
      "number": 1,
      "title": "Evala",
      "durationMin": 56,
      "synopsis": ""
     },
     {
      "id": "kara-s1e2",
      "number": 2,
      "title": "Le premier masque",
      "durationMin": 52,
      "synopsis": ""
     },
     {
      "id": "kara-s1e3",
      "number": 3,
      "title": "Lutteurs",
      "durationMin": 48,
      "synopsis": ""
     },
     {
      "id": "kara-s1e4",
      "number": 4,
      "title": "Kabyè",
      "durationMin": 55,
      "synopsis": ""
     },
     {
      "id": "kara-s1e5",
      "number": 5,
      "title": "La nuit blanche",
      "durationMin": 51,
      "synopsis": ""
     },
     {
      "id": "kara-s1e6",
      "number": 6,
      "title": "Démasqués",
      "durationMin": 58,
      "synopsis": ""
     }
    ]
   }
  ],
  "palette": [
   "#B07AFF",
   "#4A1F8A",
   "#140A24"
  ],
  "artStyle": "ring",
  "popularity": 701
 },
 {
  "id": "douala",
  "slug": "douala-connexion",
  "title": "Douala Connexion",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Action"
  ],
  "country": "CM",
  "year": 2025,
  "durationMin": 108,
  "synopsis": "Un docker du port de Douala devient malgré lui la clé d’un trafic international.",
  "audioLanguages": [
   "Français",
   "Anglais"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "16+",
  "access": "rental",
  "rentalTier": "recent",
  "territories": [
   "WORLD"
  ],
  "credits": [
   {
    "personId": "patrick-ekwalla",
    "role": "realisation"
   },
   {
    "personId": "rodrigue-nana",
    "role": "interpretation"
   },
   {
    "personId": "ines-tchoua",
    "role": "interpretation"
   }
  ],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#FF7A3A",
   "#8A2A0A",
   "#1E0C06"
  ],
  "artStyle": "beam",
  "popularity": 678
 },
 {
  "id": "accra",
  "slug": "accra-hearts",
  "title": "Accra Hearts",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Romance"
  ],
  "country": "GH",
  "year": 2025,
  "durationMin": 99,
  "synopsis": "Une wedding planner tombe amoureuse du témoin du mariage qu’elle organise.",
  "audioLanguages": [
   "Anglais",
   "Twi"
  ],
  "subtitleLanguages": [
   "Anglais",
   "Français"
  ],
  "ageRating": "13+",
  "access": "premium",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [
   {
    "personId": "efua-asamoah",
    "role": "realisation"
   },
   {
    "personId": "akosua-badu",
    "role": "interpretation"
   },
   {
    "personId": "kwame-ofori",
    "role": "interpretation"
   }
  ],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#FF8A9A",
   "#A82A4A",
   "#2A0A18"
  ],
  "artStyle": "sun",
  "popularity": 655
 },
 {
  "id": "kola",
  "slug": "mere-kola",
  "title": "Mère Kola",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Drame familial"
  ],
  "country": "CI",
  "year": 2024,
  "durationMin": 110,
  "synopsis": "À la mort de leur mère, cinq enfants se disputent sa plantation de kola — et découvrent qui elle était.",
  "audioLanguages": [
   "Français",
   "Bambara"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "13+",
  "access": "free",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [
   {
    "personId": "mariam-ouattara",
    "role": "realisation"
   },
   {
    "personId": "fanta-kone",
    "role": "interpretation"
   },
   {
    "personId": "adama-sangare",
    "role": "interpretation"
   }
  ],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#C8A27C",
   "#6A3A1E",
   "#22170F"
  ],
  "artStyle": "silh",
  "popularity": 632
 },
 {
  "id": "caplumiere",
  "slug": "cap-lumiere",
  "title": "Cap Lumière",
  "type": "documentaire",
  "format": "long",
  "labels": [],
  "genres": [
   "Société"
  ],
  "country": "ZA",
  "year": 2024,
  "durationMin": 81,
  "synopsis": "Des surfeuses de Durban veulent créer la première compétition féminine du pays.",
  "audioLanguages": [
   "Anglais",
   "Zoulou"
  ],
  "subtitleLanguages": [
   "Anglais",
   "Français"
  ],
  "ageRating": "13+",
  "access": "premium",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [
   {
    "personId": "naledi-khumalo",
    "role": "realisation"
   }
  ],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#9AD0FF",
   "#2A5A8A",
   "#0A1A2A"
  ],
  "artStyle": "wave",
  "popularity": 609
 },
 {
  "id": "atakpame",
  "slug": "atakpame-1994",
  "title": "Atakpamé 1994",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Historique"
  ],
  "country": "TG",
  "year": 2025,
  "durationMin": 124,
  "synopsis": "Une institutrice et ses élèves pendant une année qui a changé une ville.",
  "audioLanguages": [
   "Français",
   "Éwé"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "16+",
  "access": "rental",
  "rentalTier": "recent",
  "territories": [
   "WORLD"
  ],
  "credits": [
   {
    "personId": "koffi-adjovi",
    "role": "realisation"
   },
   {
    "personId": "ama-kudjo",
    "role": "interpretation"
   },
   {
    "personId": "dodji-afanou",
    "role": "interpretation"
   }
  ],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#D2B48C",
   "#6A4A2A",
   "#1A120A"
  ],
  "artStyle": "letter",
  "popularity": 586
 },
 {
  "id": "pagne",
  "slug": "petit-pagne",
  "title": "Petit Pagne",
  "type": "court-metrage",
  "format": "court",
  "labels": [],
  "genres": [
   "Animation"
  ],
  "country": "SN",
  "year": 2025,
  "durationMin": 14,
  "synopsis": "Un bout de tissu wax rêve de devenir une robe de fête.",
  "audioLanguages": [
   "Wolof",
   "Français"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "TP",
  "access": "free",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [
   {
    "personId": "rokhaya-mbengue",
    "role": "realisation"
   },
   {
    "personId": "voix-ndeye-fall",
    "role": "interpretation"
   }
  ],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#FFD06A",
   "#E0681C",
   "#3A1A0A"
  ],
  "artStyle": "bands",
  "popularity": 563
 },
 {
  "id": "sahel",
  "slug": "sahel-radio",
  "title": "Sahel Radio",
  "type": "serie",
  "format": "long",
  "labels": [],
  "genres": [
   "Musique"
  ],
  "country": "SN",
  "year": 2026,
  "durationMin": 50,
  "synopsis": "Une radio communautaire de Podor devient le cœur d’une scène musicale inattendue.",
  "audioLanguages": [
   "Wolof",
   "Français"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "13+",
  "access": "premium_or_rental",
  "rentalTier": "new",
  "territories": [
   "WORLD"
  ],
  "credits": [
   {
    "personId": "ousmane-ba",
    "role": "realisation"
   },
   {
    "personId": "mamadou-kane",
    "role": "interpretation"
   },
   {
    "personId": "aida-seck",
    "role": "interpretation"
   }
  ],
  "producerId": "lagune-films",
  "seasons": [
   {
    "number": 1,
    "episodes": [
     {
      "id": "sahel-s1e1",
      "number": 1,
      "title": "Épisode 1",
      "durationMin": 56,
      "synopsis": ""
     },
     {
      "id": "sahel-s1e2",
      "number": 2,
      "title": "Épisode 2",
      "durationMin": 52,
      "synopsis": ""
     },
     {
      "id": "sahel-s1e3",
      "number": 3,
      "title": "Épisode 3",
      "durationMin": 48,
      "synopsis": ""
     },
     {
      "id": "sahel-s1e4",
      "number": 4,
      "title": "Épisode 4",
      "durationMin": 55,
      "synopsis": ""
     },
     {
      "id": "sahel-s1e5",
      "number": 5,
      "title": "Épisode 5",
      "durationMin": 51,
      "synopsis": ""
     },
     {
      "id": "sahel-s1e6",
      "number": 6,
      "title": "Épisode 6",
      "durationMin": 58,
      "synopsis": ""
     }
    ]
   }
  ],
  "palette": [
   "#FFB36B",
   "#8A4A1A",
   "#1E0F08"
  ],
  "artStyle": "ring",
  "popularity": 540
 },
 {
  "id": "ancetres",
  "slug": "la-nuit-des-ancetres",
  "title": "La Nuit des Ancêtres",
  "type": "film",
  "format": "long",
  "labels": [
   "nouveaute"
  ],
  "genres": [
   "Fantastique et surnaturel"
  ],
  "country": "CM",
  "year": 2026,
  "durationMin": 94,
  "synopsis": "Lors d’une veillée funéraire à Bafoussam, les morts ont des comptes à régler.",
  "audioLanguages": [
   "Français"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "16+",
  "access": "premium_or_rental",
  "rentalTier": "new",
  "territories": [
   "WORLD"
  ],
  "credits": [
   {
    "personId": "blaise-fotso",
    "role": "realisation"
   },
   {
    "personId": "carine-ngo",
    "role": "interpretation"
   },
   {
    "personId": "herve-moukoko",
    "role": "interpretation"
   }
  ],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#6A5CFF",
   "#2A1F6A",
   "#0A0818"
  ],
  "artStyle": "silh",
  "popularity": 517
 },
 {
  "id": "yovo",
  "slug": "yovo-yovo",
  "title": "Yovo Yovo",
  "type": "serie",
  "format": "long",
  "labels": [],
  "genres": [
   "Comédie"
  ],
  "country": "TG",
  "year": 2025,
  "durationMin": 50,
  "synopsis": "Un Français s’installe à Lomé pour ouvrir un maquis. Rien ne se passe comme prévu.",
  "audioLanguages": [
   "Français",
   "Mina"
  ],
  "subtitleLanguages": [
   "Français"
  ],
  "ageRating": "13+",
  "access": "free",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [
   {
    "personId": "selom-akpagana",
    "role": "realisation"
   },
   {
    "personId": "kafui-djossou",
    "role": "interpretation"
   },
   {
    "personId": "pierre-lambert",
    "role": "interpretation"
   }
  ],
  "producerId": "lagune-films",
  "seasons": [
   {
    "number": 1,
    "episodes": [
     {
      "id": "yovo-s1e1",
      "number": 1,
      "title": "Épisode 1",
      "durationMin": 56,
      "synopsis": ""
     },
     {
      "id": "yovo-s1e2",
      "number": 2,
      "title": "Épisode 2",
      "durationMin": 52,
      "synopsis": ""
     },
     {
      "id": "yovo-s1e3",
      "number": 3,
      "title": "Épisode 3",
      "durationMin": 48,
      "synopsis": ""
     },
     {
      "id": "yovo-s1e4",
      "number": 4,
      "title": "Épisode 4",
      "durationMin": 55,
      "synopsis": ""
     },
     {
      "id": "yovo-s1e5",
      "number": 5,
      "title": "Épisode 5",
      "durationMin": 51,
      "synopsis": ""
     },
     {
      "id": "yovo-s1e6",
      "number": 6,
      "title": "Épisode 6",
      "durationMin": 58,
      "synopsis": ""
     }
    ]
   },
   {
    "number": 2,
    "episodes": [
     {
      "id": "yovo-s2e1",
      "number": 1,
      "title": "Épisode 1",
      "durationMin": 57,
      "synopsis": ""
     },
     {
      "id": "yovo-s2e2",
      "number": 2,
      "title": "Épisode 2",
      "durationMin": 53,
      "synopsis": ""
     },
     {
      "id": "yovo-s2e3",
      "number": 3,
      "title": "Épisode 3",
      "durationMin": 49,
      "synopsis": ""
     },
     {
      "id": "yovo-s2e4",
      "number": 4,
      "title": "Épisode 4",
      "durationMin": 56,
      "synopsis": ""
     },
     {
      "id": "yovo-s2e5",
      "number": 5,
      "title": "Épisode 5",
      "durationMin": 52,
      "synopsis": ""
     },
     {
      "id": "yovo-s2e6",
      "number": 6,
      "title": "Épisode 6",
      "durationMin": 48,
      "synopsis": ""
     }
    ]
   }
  ],
  "palette": [
   "#FF9A3D",
   "#C2410C",
   "#2A1008"
  ],
  "artStyle": "bands",
  "popularity": 494
 },
 {
  "id": "zinder",
  "slug": "la-route-de-zinder",
  "title": "La Route de Zinder",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Aventure"
  ],
  "country": "NG",
  "year": 2023,
  "durationMin": 115,
  "synopsis": "Deux frères traversent le Sahel en camion pour livrer un chargement mystérieux.",
  "audioLanguages": [
   "Haoussa",
   "Français"
  ],
  "subtitleLanguages": [
   "Anglais",
   "Français"
  ],
  "ageRating": "13+",
  "access": "premium",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [
   {
    "personId": "ibrahim-lawal",
    "role": "realisation"
   },
   {
    "personId": "musa-bello",
    "role": "interpretation"
   },
   {
    "personId": "hadiza-yusuf",
    "role": "interpretation"
   }
  ],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#F2A65A",
   "#9A4A1A",
   "#2A120A"
  ],
  "artStyle": "sun",
  "popularity": 471
 },
 {
  "id": "johannes",
  "slug": "jozi-tapes",
  "title": "Jozi Tapes",
  "type": "serie",
  "format": "long",
  "labels": [],
  "genres": [
   "Thriller"
  ],
  "country": "ZA",
  "year": 2026,
  "durationMin": 50,
  "synopsis": "Une journaliste reçoit des cassettes audio enregistrées en 1989 qui accusent un ministre en exercice.",
  "audioLanguages": [
   "Anglais",
   "Zoulou"
  ],
  "subtitleLanguages": [
   "Anglais",
   "Français"
  ],
  "ageRating": "16+",
  "access": "premium",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [
   {
    "personId": "bongani-dube",
    "role": "realisation"
   },
   {
    "personId": "zanele-mthembu",
    "role": "interpretation"
   },
   {
    "personId": "thabo-nkosi",
    "role": "interpretation"
   }
  ],
  "producerId": "lagune-films",
  "seasons": [
   {
    "number": 1,
    "episodes": [
     {
      "id": "johannes-s1e1",
      "number": 1,
      "title": "Épisode 1",
      "durationMin": 56,
      "synopsis": ""
     },
     {
      "id": "johannes-s1e2",
      "number": 2,
      "title": "Épisode 2",
      "durationMin": 52,
      "synopsis": ""
     },
     {
      "id": "johannes-s1e3",
      "number": 3,
      "title": "Épisode 3",
      "durationMin": 48,
      "synopsis": ""
     },
     {
      "id": "johannes-s1e4",
      "number": 4,
      "title": "Épisode 4",
      "durationMin": 55,
      "synopsis": ""
     },
     {
      "id": "johannes-s1e5",
      "number": 5,
      "title": "Épisode 5",
      "durationMin": 51,
      "synopsis": ""
     },
     {
      "id": "johannes-s1e6",
      "number": 6,
      "title": "Épisode 6",
      "durationMin": 58,
      "synopsis": ""
     }
    ]
   }
  ],
  "palette": [
   "#5AE0B0",
   "#1A6A5A",
   "#081A16"
  ],
  "artStyle": "beam",
  "popularity": 448
 },
 {
  "id": "kente",
  "slug": "fils-de-kente",
  "title": "Fils de Kente",
  "type": "documentaire",
  "format": "court",
  "labels": [],
  "genres": [
   "Société"
  ],
  "country": "GH",
  "year": 2024,
  "durationMin": 52,
  "synopsis": "À Bonwire, des tisserands de kente face à l’industrie du faux.",
  "audioLanguages": [
   "Twi",
   "Anglais"
  ],
  "subtitleLanguages": [
   "Anglais",
   "Français"
  ],
  "ageRating": "13+",
  "access": "free",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [
   {
    "personId": "yaw-darko",
    "role": "realisation"
   }
  ],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#F2C14E",
   "#2E8A3A",
   "#1A1A0A"
  ],
  "artStyle": "bands",
  "popularity": 425
 },
 {
  "id": "bassam-plage",
  "slug": "bassam-plage",
  "title": "Bassam Plage",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Drame"
  ],
  "country": "TG",
  "year": 2019,
  "durationMin": 88,
  "synopsis": "Œuvre fictive du catalogue de démonstration.",
  "audioLanguages": [
   "Éwé",
   "Français"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "TP",
  "access": "free",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#FFB36B",
   "#C2410C",
   "#2A1420"
  ],
  "artStyle": "sun",
  "popularity": 400
 },
 {
  "id": "les-filles-du-wouri",
  "slug": "les-filles-du-wouri",
  "title": "Les Filles du Wouri",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Comédie"
  ],
  "country": "NG",
  "year": 2020,
  "durationMin": 95,
  "synopsis": "Œuvre fictive du catalogue de démonstration.",
  "audioLanguages": [
   "Yoruba",
   "Anglais"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "10+",
  "access": "premium",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [],
  "producerId": "studio-teranga",
  "seasons": null,
  "palette": [
   "#7FD36B",
   "#14503A",
   "#0F1A1A"
  ],
  "artStyle": "beam",
  "popularity": 389
 },
 {
  "id": "ouaga-swing",
  "slug": "ouaga-swing",
  "title": "Ouaga Swing",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Romance"
  ],
  "country": "GH",
  "year": 2021,
  "durationMin": 102,
  "synopsis": "Œuvre fictive du catalogue de démonstration.",
  "audioLanguages": [
   "Twi",
   "Anglais"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "13+",
  "access": "premium",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [],
  "producerId": "bafang-pictures",
  "seasons": null,
  "palette": [
   "#8F84FF",
   "#2A1F6A",
   "#120F24"
  ],
  "artStyle": "ring",
  "popularity": 378
 },
 {
  "id": "tchamba",
  "slug": "tchamba",
  "title": "Tchamba",
  "type": "serie",
  "format": "long",
  "labels": [],
  "genres": [
   "Thriller"
  ],
  "country": "CI",
  "year": 2022,
  "durationMin": 45,
  "synopsis": "Œuvre fictive du catalogue de démonstration.",
  "audioLanguages": [
   "Français",
   "Bambara"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "16+",
  "access": "rental",
  "rentalTier": "catalogue",
  "territories": [
   "WORLD"
  ],
  "credits": [],
  "producerId": "lagune-films",
  "seasons": [
   {
    "number": 1,
    "episodes": [
     {
      "id": "tchamba-s1e1",
      "number": 1,
      "title": "Épisode 1",
      "durationMin": 45,
      "synopsis": ""
     },
     {
      "id": "tchamba-s1e2",
      "number": 2,
      "title": "Épisode 2",
      "durationMin": 45,
      "synopsis": ""
     },
     {
      "id": "tchamba-s1e3",
      "number": 3,
      "title": "Épisode 3",
      "durationMin": 45,
      "synopsis": ""
     },
     {
      "id": "tchamba-s1e4",
      "number": 4,
      "title": "Épisode 4",
      "durationMin": 45,
      "synopsis": ""
     },
     {
      "id": "tchamba-s1e5",
      "number": 5,
      "title": "Épisode 5",
      "durationMin": 45,
      "synopsis": ""
     },
     {
      "id": "tchamba-s1e6",
      "number": 6,
      "title": "Épisode 6",
      "durationMin": 45,
      "synopsis": ""
     }
    ]
   }
  ],
  "palette": [
   "#FF8A9A",
   "#A82A4A",
   "#2A0A18"
  ],
  "artStyle": "bands",
  "popularity": 367
 },
 {
  "id": "saint-louis-jazz",
  "slug": "saint-louis-jazz",
  "title": "Saint-Louis Jazz",
  "type": "documentaire",
  "format": "long",
  "labels": [],
  "genres": [
   "Policier"
  ],
  "country": "SN",
  "year": 2023,
  "durationMin": 52,
  "synopsis": "Œuvre fictive du catalogue de démonstration.",
  "audioLanguages": [
   "Wolof",
   "Français"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "TP",
  "access": "free",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [],
  "producerId": "studio-teranga",
  "seasons": null,
  "palette": [
   "#6FD3E0",
   "#1A6A8A",
   "#0E1A2A"
  ],
  "artStyle": "wave",
  "popularity": 356
 },
 {
  "id": "yaounde-c-ur",
  "slug": "yaounde-c-ur",
  "title": "Yaoundé Cœur",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Historique"
  ],
  "country": "CM",
  "year": 2024,
  "durationMin": 123,
  "synopsis": "Œuvre fictive du catalogue de démonstration.",
  "audioLanguages": [
   "Français"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "10+",
  "access": "premium_or_rental",
  "rentalTier": "catalogue",
  "territories": [
   "WORLD"
  ],
  "credits": [],
  "producerId": "bafang-pictures",
  "seasons": null,
  "palette": [
   "#F2C14E",
   "#9A5A1A",
   "#2A1420"
  ],
  "artStyle": "letter",
  "popularity": 345
 },
 {
  "id": "le-tailleur-de-kpalime",
  "slug": "le-tailleur-de-kpalime",
  "title": "Le Tailleur de Kpalimé",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Action"
  ],
  "country": "ZA",
  "year": 2025,
  "durationMin": 90,
  "synopsis": "Œuvre fictive du catalogue de démonstration.",
  "audioLanguages": [
   "Zoulou",
   "Anglais"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "13+",
  "access": "free",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#D9A066",
   "#6A3A1E",
   "#1A0F0A"
  ],
  "artStyle": "silh",
  "popularity": 334
 },
 {
  "id": "nollywood-dreams",
  "slug": "nollywood-dreams",
  "title": "Nollywood Dreams",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Société"
  ],
  "country": "TG",
  "year": 2026,
  "durationMin": 97,
  "synopsis": "Œuvre fictive du catalogue de démonstration.",
  "audioLanguages": [
   "Éwé",
   "Français"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "16+",
  "access": "premium",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [],
  "producerId": "studio-teranga",
  "seasons": null,
  "palette": [
   "#FFB36B",
   "#C2410C",
   "#2A1420"
  ],
  "artStyle": "sun",
  "popularity": 323
 },
 {
  "id": "tamale-road",
  "slug": "tamale-road",
  "title": "Tamale Road",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Musique"
  ],
  "country": "NG",
  "year": 2019,
  "durationMin": 104,
  "synopsis": "Œuvre fictive du catalogue de démonstration.",
  "audioLanguages": [
   "Yoruba",
   "Anglais"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "TP",
  "access": "premium",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [],
  "producerId": "bafang-pictures",
  "seasons": null,
  "palette": [
   "#7FD36B",
   "#14503A",
   "#0F1A1A"
  ],
  "artStyle": "beam",
  "popularity": 312
 },
 {
  "id": "goree-l-autre-rive",
  "slug": "goree-l-autre-rive",
  "title": "Gorée, l’autre rive",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Drame familial"
  ],
  "country": "GH",
  "year": 2020,
  "durationMin": 111,
  "synopsis": "Œuvre fictive du catalogue de démonstration.",
  "audioLanguages": [
   "Twi",
   "Anglais"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "10+",
  "access": "rental",
  "rentalTier": "catalogue",
  "territories": [
   "WORLD"
  ],
  "credits": [],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#8F84FF",
   "#2A1F6A",
   "#120F24"
  ],
  "artStyle": "ring",
  "popularity": 301
 },
 {
  "id": "durban-heat",
  "slug": "durban-heat",
  "title": "Durban Heat",
  "type": "documentaire",
  "format": "long",
  "labels": [],
  "genres": [
   "Aventure"
  ],
  "country": "CI",
  "year": 2021,
  "durationMin": 52,
  "synopsis": "Œuvre fictive du catalogue de démonstration.",
  "audioLanguages": [
   "Français",
   "Bambara"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "13+",
  "access": "free",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [],
  "producerId": "studio-teranga",
  "seasons": null,
  "palette": [
   "#FF8A9A",
   "#A82A4A",
   "#2A0A18"
  ],
  "artStyle": "bands",
  "popularity": 290
 },
 {
  "id": "la-promesse-d-ama",
  "slug": "la-promesse-d-ama",
  "title": "La Promesse d’Ama",
  "type": "serie",
  "format": "long",
  "labels": [],
  "genres": [
   "Fantastique et surnaturel"
  ],
  "country": "SN",
  "year": 2022,
  "durationMin": 45,
  "synopsis": "Œuvre fictive du catalogue de démonstration.",
  "audioLanguages": [
   "Wolof",
   "Français"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "16+",
  "access": "premium_or_rental",
  "rentalTier": "catalogue",
  "territories": [
   "WORLD"
  ],
  "credits": [],
  "producerId": "bafang-pictures",
  "seasons": [
   {
    "number": 1,
    "episodes": [
     {
      "id": "la-promesse-d-ama-s1e1",
      "number": 1,
      "title": "Épisode 1",
      "durationMin": 45,
      "synopsis": ""
     },
     {
      "id": "la-promesse-d-ama-s1e2",
      "number": 2,
      "title": "Épisode 2",
      "durationMin": 45,
      "synopsis": ""
     },
     {
      "id": "la-promesse-d-ama-s1e3",
      "number": 3,
      "title": "Épisode 3",
      "durationMin": 45,
      "synopsis": ""
     },
     {
      "id": "la-promesse-d-ama-s1e4",
      "number": 4,
      "title": "Épisode 4",
      "durationMin": 45,
      "synopsis": ""
     },
     {
      "id": "la-promesse-d-ama-s1e5",
      "number": 5,
      "title": "Épisode 5",
      "durationMin": 45,
      "synopsis": ""
     },
     {
      "id": "la-promesse-d-ama-s1e6",
      "number": 6,
      "title": "Épisode 6",
      "durationMin": 45,
      "synopsis": ""
     }
    ]
   }
  ],
  "palette": [
   "#6FD3E0",
   "#1A6A8A",
   "#0E1A2A"
  ],
  "artStyle": "wave",
  "popularity": 279
 },
 {
  "id": "fufu-co",
  "slug": "fufu-co",
  "title": "Fufu & Co",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Drame"
  ],
  "country": "CM",
  "year": 2023,
  "durationMin": 92,
  "synopsis": "Œuvre fictive du catalogue de démonstration.",
  "audioLanguages": [
   "Français"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "TP",
  "access": "free",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#F2C14E",
   "#9A5A1A",
   "#2A1420"
  ],
  "artStyle": "letter",
  "popularity": 268
 },
 {
  "id": "les-pecheurs-de-joal",
  "slug": "les-pecheurs-de-joal",
  "title": "Les Pêcheurs de Joal",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Comédie"
  ],
  "country": "ZA",
  "year": 2024,
  "durationMin": 99,
  "synopsis": "Œuvre fictive du catalogue de démonstration.",
  "audioLanguages": [
   "Zoulou",
   "Anglais"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "10+",
  "access": "premium",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [],
  "producerId": "studio-teranga",
  "seasons": null,
  "palette": [
   "#D9A066",
   "#6A3A1E",
   "#1A0F0A"
  ],
  "artStyle": "silh",
  "popularity": 257
 },
 {
  "id": "badou",
  "slug": "badou",
  "title": "Badou",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Romance"
  ],
  "country": "TG",
  "year": 2025,
  "durationMin": 106,
  "synopsis": "Œuvre fictive du catalogue de démonstration.",
  "audioLanguages": [
   "Éwé",
   "Français"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "13+",
  "access": "premium",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [],
  "producerId": "bafang-pictures",
  "seasons": null,
  "palette": [
   "#FFB36B",
   "#C2410C",
   "#2A1420"
  ],
  "artStyle": "sun",
  "popularity": 246
 },
 {
  "id": "ebene",
  "slug": "ebene",
  "title": "Ébène",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Thriller"
  ],
  "country": "NG",
  "year": 2026,
  "durationMin": 113,
  "synopsis": "Œuvre fictive du catalogue de démonstration.",
  "audioLanguages": [
   "Yoruba",
   "Anglais"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "16+",
  "access": "rental",
  "rentalTier": "catalogue",
  "territories": [
   "WORLD"
  ],
  "credits": [],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#7FD36B",
   "#14503A",
   "#0F1A1A"
  ],
  "artStyle": "beam",
  "popularity": 235
 },
 {
  "id": "kpele",
  "slug": "kpele",
  "title": "Kpélé",
  "type": "documentaire",
  "format": "long",
  "labels": [],
  "genres": [
   "Policier"
  ],
  "country": "GH",
  "year": 2019,
  "durationMin": 52,
  "synopsis": "Œuvre fictive du catalogue de démonstration.",
  "audioLanguages": [
   "Twi",
   "Anglais"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "TP",
  "access": "free",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [],
  "producerId": "studio-teranga",
  "seasons": null,
  "palette": [
   "#8F84FF",
   "#2A1F6A",
   "#120F24"
  ],
  "artStyle": "ring",
  "popularity": 224
 },
 {
  "id": "lome-lagos",
  "slug": "lome-lagos",
  "title": "Lomé–Lagos",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Historique"
  ],
  "country": "CI",
  "year": 2020,
  "durationMin": 127,
  "synopsis": "Œuvre fictive du catalogue de démonstration.",
  "audioLanguages": [
   "Français",
   "Bambara"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "10+",
  "access": "premium_or_rental",
  "rentalTier": "catalogue",
  "territories": [
   "WORLD"
  ],
  "credits": [],
  "producerId": "bafang-pictures",
  "seasons": null,
  "palette": [
   "#FF8A9A",
   "#A82A4A",
   "#2A0A18"
  ],
  "artStyle": "bands",
  "popularity": 213
 },
 {
  "id": "kalabule",
  "slug": "kalabule",
  "title": "Kalabule",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Action"
  ],
  "country": "SN",
  "year": 2021,
  "durationMin": 94,
  "synopsis": "Œuvre fictive du catalogue de démonstration.",
  "audioLanguages": [
   "Wolof",
   "Français"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "13+",
  "access": "free",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#6FD3E0",
   "#1A6A8A",
   "#0E1A2A"
  ],
  "artStyle": "wave",
  "popularity": 202
 },
 {
  "id": "les-voix-du-nord",
  "slug": "les-voix-du-nord",
  "title": "Les Voix du Nord",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Société"
  ],
  "country": "CM",
  "year": 2022,
  "durationMin": 101,
  "synopsis": "Œuvre fictive du catalogue de démonstration.",
  "audioLanguages": [
   "Français"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "16+",
  "access": "premium",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [],
  "producerId": "studio-teranga",
  "seasons": null,
  "palette": [
   "#F2C14E",
   "#9A5A1A",
   "#2A1420"
  ],
  "artStyle": "letter",
  "popularity": 191
 },
 {
  "id": "zemidjan",
  "slug": "zemidjan",
  "title": "Zemidjan",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Musique"
  ],
  "country": "ZA",
  "year": 2023,
  "durationMin": 108,
  "synopsis": "Œuvre fictive du catalogue de démonstration.",
  "audioLanguages": [
   "Zoulou",
   "Anglais"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "TP",
  "access": "premium",
  "rentalTier": null,
  "territories": [
   "WORLD"
  ],
  "credits": [],
  "producerId": "bafang-pictures",
  "seasons": null,
  "palette": [
   "#D9A066",
   "#6A3A1E",
   "#1A0F0A"
  ],
  "artStyle": "silh",
  "popularity": 180
 },
 {
  "id": "ndaje",
  "slug": "ndaje",
  "title": "Ndaje",
  "type": "film",
  "format": "long",
  "labels": [],
  "genres": [
   "Drame familial"
  ],
  "country": "TG",
  "year": 2024,
  "durationMin": 115,
  "synopsis": "Œuvre fictive du catalogue de démonstration.",
  "audioLanguages": [
   "Éwé",
   "Français"
  ],
  "subtitleLanguages": [
   "Français",
   "Anglais"
  ],
  "ageRating": "10+",
  "access": "rental",
  "rentalTier": "catalogue",
  "territories": [
   "WORLD"
  ],
  "credits": [],
  "producerId": "lagune-films",
  "seasons": null,
  "palette": [
   "#FFB36B",
   "#C2410C",
   "#2A1420"
  ],
  "artStyle": "sun",
  "popularity": 169
 }
];

/** Film d'animation original (2026) : la vidéo lue est bien celle de l'œuvre. Fabrication : scripts/media/premier-regard/. */
const PREMIER_REGARD: Work = {
  id: 'premier-regard', slug: 'premier-regard', title: 'Premier regard, premier danger scolaire',
  type: 'court-metrage', format: 'court', labels: ['original', 'nouveaute'], genres: ['Animation', 'Comédie'], country: 'TG', year: 2026, durationMin: 3,
  synopsis: 'Joël, élève modèle de Seconde, arrive en avance à son TD de maths. Une camarade est déjà au tableau. Un « Bonsoir », un bic prêté, un fou rire : l’année scolaire va être longue. Très longue.',
  audioLanguages: ['Français'], subtitleLanguages: ['Français', 'Anglais'], ageRating: 'TP', access: 'free', territories: ['WORLD'],
  credits: [{ personId: 'joel', role: 'scenario' }], producerId: 'yiroplay',
  palette: ['#FFC46B', '#D9603A', '#3C2A63'], artStyle: 'sun', poster: { portrait: '/demo/premier-regard/affiche.jpg', landscape: '/demo/premier-regard/paysage.jpg', phone: '/demo/premier-regard/telephone.jpg' },
  popularity: 990, publishedAt: '2026-12-30T12:00:00.000Z', status: 'published',
};

export const WORKS: Work[] = [PREMIER_REGARD, ...SEED.map(({ rentalTier, seasons, ...w }, i) => ({
  ...w,
  seasons: seasons ?? undefined,
  rental: rentalTier ? defaultRentalTerms(rentalTier) : undefined,
  publishedAt: new Date(Date.UTC(2026, 11, 20) - i * 86_400_000 * 3).toISOString(),
  status: 'published' as const,
}))];

export const PEOPLE: Person[] = [
 { id: 'joel', name: 'Joël' },
 {
  "id": "kossi-amedzro",
  "name": "Kossi Amedzro"
 },
 {
  "id": "akossiwa-dogbe",
  "name": "Akossiwa Dogbe"
 },
 {
  "id": "yao-kpelim",
  "name": "Yao Kpelim"
 },
 {
  "id": "edem-atsu",
  "name": "Edem Atsu"
 },
 {
  "id": "awa-sarr-diallo",
  "name": "Awa Sarr Diallo"
 },
 {
  "id": "fatou-ndoye",
  "name": "Fatou Ndoye"
 },
 {
  "id": "ibrahima-sow",
  "name": "Ibrahima Sow"
 },
 {
  "id": "adewale-ogunsola",
  "name": "Adéwálé Ògúnṣọlá"
 },
 {
  "id": "funmi-ajayi",
  "name": "Fúnmi Àjàyí"
 },
 {
  "id": "seun-adebayo",
  "name": "Ṣeun Adébáyọ̀"
 },
 {
  "id": "kwabena-owusu-ansah",
  "name": "Kwabena Owusu-Ansah"
 },
 {
  "id": "abena-mensah",
  "name": "Abena Mensah"
 },
 {
  "id": "kofi-boadu",
  "name": "Kofi Boadu"
 },
 {
  "id": "marc-eric-kouassi",
  "name": "Marc-Éric Kouassi"
 },
 {
  "id": "aya-bamba",
  "name": "Aya Bamba"
 },
 {
  "id": "serge-yao",
  "name": "Serge Yao"
 },
 {
  "id": "elikem-dzogbenu",
  "name": "Elikem Dzogbenu"
 },
 {
  "id": "sena-akakpo",
  "name": "Sena Akakpo"
 },
 {
  "id": "mawuli-ahiabor",
  "name": "Mawuli Ahiabor"
 },
 {
  "id": "nadege-ewondo",
  "name": "Nadège Ewondo"
 },
 {
  "id": "lucie-mbassi",
  "name": "Lucie Mbassi"
 },
 {
  "id": "junior-ngono",
  "name": "Junior Ngono"
 },
 {
  "id": "thandiwe-mkhize",
  "name": "Thandiwe Mkhize"
 },
 {
  "id": "lerato-zulu",
  "name": "Lerato Zulu"
 },
 {
  "id": "sipho-ndlovu",
  "name": "Sipho Ndlovu"
 },
 {
  "id": "halima-danjuma",
  "name": "Halima Danjuma"
 },
 {
  "id": "zainab-musa",
  "name": "Zainab Musa"
 },
 {
  "id": "aliyu-garba",
  "name": "Aliyu Garba"
 },
 {
  "id": "moussa-faye",
  "name": "Moussa Faye"
 },
 {
  "id": "cheikh-ndiaye",
  "name": "Cheikh Ndiaye"
 },
 {
  "id": "astou-gueye",
  "name": "Astou Gueye"
 },
 {
  "id": "salimata-coulibaly",
  "name": "Salimata Coulibaly"
 },
 {
  "id": "bakary-traore",
  "name": "Bakary Traoré"
 },
 {
  "id": "tunde-bakare-ojo",
  "name": "Tunde Bakare-Ojo"
 },
 {
  "id": "chioma-eze",
  "name": "Chioma Eze"
 },
 {
  "id": "femi-alabi",
  "name": "Femi Alabi"
 },
 {
  "id": "afi-gbedemah",
  "name": "Afi Gbedemah"
 },
 {
  "id": "komlan-agbeko",
  "name": "Komlan Agbéko"
 },
 {
  "id": "essi-kodjo",
  "name": "Essi Kodjo"
 },
 {
  "id": "malik-tchedre",
  "name": "Malik Tchedre"
 },
 {
  "id": "patrick-ekwalla",
  "name": "Patrick Ekwalla"
 },
 {
  "id": "rodrigue-nana",
  "name": "Rodrigue Nana"
 },
 {
  "id": "ines-tchoua",
  "name": "Inès Tchoua"
 },
 {
  "id": "efua-asamoah",
  "name": "Efua Asamoah"
 },
 {
  "id": "akosua-badu",
  "name": "Akosua Badu"
 },
 {
  "id": "kwame-ofori",
  "name": "Kwame Ofori"
 },
 {
  "id": "mariam-ouattara",
  "name": "Mariam Ouattara"
 },
 {
  "id": "fanta-kone",
  "name": "Fanta Koné"
 },
 {
  "id": "adama-sangare",
  "name": "Adama Sangaré"
 },
 {
  "id": "naledi-khumalo",
  "name": "Naledi Khumalo"
 },
 {
  "id": "koffi-adjovi",
  "name": "Koffi Adjovi"
 },
 {
  "id": "ama-kudjo",
  "name": "Ama Kudjo"
 },
 {
  "id": "dodji-afanou",
  "name": "Dodji Afanou"
 },
 {
  "id": "rokhaya-mbengue",
  "name": "Rokhaya Mbengue"
 },
 {
  "id": "voix-ndeye-fall",
  "name": "(voix) Ndeye Fall"
 },
 {
  "id": "ousmane-ba",
  "name": "Ousmane Ba"
 },
 {
  "id": "mamadou-kane",
  "name": "Mamadou Kane"
 },
 {
  "id": "aida-seck",
  "name": "Aïda Seck"
 },
 {
  "id": "blaise-fotso",
  "name": "Blaise Fotso"
 },
 {
  "id": "carine-ngo",
  "name": "Carine Ngo"
 },
 {
  "id": "herve-moukoko",
  "name": "Hervé Moukoko"
 },
 {
  "id": "selom-akpagana",
  "name": "Sélom Akpagana"
 },
 {
  "id": "kafui-djossou",
  "name": "Kafui Djossou"
 },
 {
  "id": "pierre-lambert",
  "name": "Pierre Lambert"
 },
 {
  "id": "ibrahim-lawal",
  "name": "Ibrahim Lawal"
 },
 {
  "id": "musa-bello",
  "name": "Musa Bello"
 },
 {
  "id": "hadiza-yusuf",
  "name": "Hadiza Yusuf"
 },
 {
  "id": "bongani-dube",
  "name": "Bongani Dube"
 },
 {
  "id": "zanele-mthembu",
  "name": "Zanele Mthembu"
 },
 {
  "id": "thabo-nkosi",
  "name": "Thabo Nkosi"
 },
 {
  "id": "yaw-darko",
  "name": "Yaw Darko"
 }
];

export const PRODUCERS = [
  { id: 'yiroplay', name: 'Yiroplay Movie', city: 'Lomé' },
  { id: 'lagune-films', name: 'Lagune Films', city: 'Lomé' },
  { id: 'studio-teranga', name: 'Studio Teranga', city: 'Dakar' },
  { id: 'bafang-pictures', name: 'Bafang Pictures', city: 'Douala' },
] as const;

"""Catalogue fictif de démonstration — titres, personnes, chiffres inventés.
Toute ressemblance avec des œuvres ou des personnes réelles serait fortuite."""

def W(id, t, country, year, type_, genre, dur, audio, subs, acc, pal, style, dir_, cast, syn, age='13+', labels=(), prod='Lagune Films', seasons=None):
    return dict(id=id, t=t, country=country, year=year, type=type_, genre=genre, dur=dur, audio=audio, subs=subs,
                acc=acc, pal=pal, style=style, dir=dir_, cast=cast, syn=syn, age=age, labels=list(labels), prod=prod, seasons=seasons)

CATALOG = [
    W('bobines', 'Les Bobines de Lomé', 'Togo', 2026, 'Film', 'Drame', '1 h 52', ['Éwé', 'Français'], ['Français', 'Anglais'], 'prem',
      ('#FFB36B', '#C2410C', '#2A1420'), 'sun', 'Kossi Amedzro', ['Akossiwa Dogbe', 'Yao Kpelim', 'Edem Atsu'],
      'Une jeune monteuse retrouve les bobines oubliées de son grand-père, cinéaste des années 70. Chaque plan restauré réveille une histoire que la ville avait choisi de taire.',
      labels=('Original', 'Nouveauté')),
    W('harmattan', 'Harmattan', 'Sénégal', 2025, 'Film', 'Drame', '1 h 38', ['Wolof', 'Français'], ['Français', 'Anglais'], 'prem',
      ('#FFC27A', '#E0681C', '#5B1A3A'), 'silh', 'Awa Sarr Diallo', ['Fatou Ndoye', 'Ibrahima Sow'],
      'Quand le vent de sable ferme la route de Saint-Louis, une conductrice de car et ses passagers doivent passer trois nuits ensemble.'),
    W('omooba', 'Ọmọ Ọba', 'Nigeria', 2025, 'Série', 'Historique', '2 saisons', ['Yoruba', 'Anglais'], ['Anglais', 'Français'], 'premloc',
      ('#7FD36B', '#14503A', '#0F1A1A'), 'beam', 'Adéwálé Ògúnṣọlá', ['Fúnmi Àjàyí', 'Ṣeun Adébáyọ̀'],
      'Au XIXe siècle, l’héritière d’un royaume yoruba doit choisir entre la couronne et la vérité sur la mort de son père.', age='16+', seasons=2),
    W('kumasi', 'Kumasi Gold', 'Ghana', 2024, 'Film', 'Thriller', '1 h 46', ['Twi', 'Anglais'], ['Anglais', 'Français'], 'free',
      ('#F2C14E', '#9A5A1A', '#2A1420'), 'ring', 'Kwabena Owusu-Ansah', ['Abena Mensah', 'Kofi Boadu'],
      'Un orfèvre endetté accepte de copier un tabouret d’or sacré. La copie disparaît la veille de la fête de l’Akwasidae.'),
    W('abidjan', 'Abidjan Nuit', 'Côte d’Ivoire', 2025, 'Film', 'Policier', '1 h 41', ['Français'], ['Français', 'Anglais'], 'prem',
      ('#8F84FF', '#2A1F6A', '#120F24'), 'beam', 'Marc-Éric Kouassi', ['Aya Bamba', 'Serge Yao'],
      'Une nuit, un taxi, une mallette : une chauffeuse traverse Abidjan pour rendre un objet que tout le monde cherche.'),
    W('nko', 'Ŋkɔ Ɖeka', 'Togo', 2026, 'Film', 'Fantastique et surnaturel', '1 h 29', ['Mina', 'Éwé'], ['Français', 'Anglais'], 'loc',
      ('#FF6A4A', '#8A1A2A', '#1A0C14'), 'silh', 'Elikem Dzogbenu', ['Sena Akakpo', 'Mawuli Ahiabor'],
      'À Aného, un enfant né sans nom entend chaque nuit une voix qui l’appelle depuis la lagune.', labels=('Exclusivité',)),
    W('kribi', 'Les Marées de Kribi', 'Cameroun', 2024, 'Film', 'Romance', '1 h 44', ['Français'], ['Français', 'Anglais'], 'free',
      ('#6FD3E0', '#1A6A8A', '#0E1A2A'), 'wave', 'Nadège Ewondo', ['Lucie Mbassi', 'Junior Ngono'],
      'Une architecte de Douala revient sur la côte pour vendre la maison familiale et retrouve le pêcheur qu’elle avait quitté.'),
    W('soweto', 'Soweto Blues', 'Afrique du Sud', 2023, 'Film', 'Musique', '1 h 57', ['Zoulou', 'Anglais'], ['Anglais', 'Français'], 'loc',
      ('#5A8CFF', '#26306A', '#0E1024'), 'ring', 'Thandiwe Mkhize', ['Lerato Zulu', 'Sipho Ndlovu'],
      'Trois générations de musiciens, un club menacé de fermeture et un dernier concert à organiser.'),
    W('kano', 'La Reine de Kano', 'Nigeria', 2026, 'Série', 'Drame', '1 saison', ['Haoussa', 'Anglais'], ['Anglais', 'Français'], 'prem',
      ('#E8B64A', '#7A3A12', '#1E0F0A'), 'letter', 'Halima Danjuma', ['Zainab Musa', 'Aliyu Garba'],
      'Une négociante en tissus bâtit un empire dans le marché de Kurmi, au risque de tout perdre.', labels=('Original',), seasons=1),
    W('teranga', 'Teranga FC', 'Sénégal', 2024, 'Film', 'Comédie', '1 h 32', ['Wolof', 'Français'], ['Français'], 'free',
      ('#7FD36B', '#2E8A3A', '#0F2A18'), 'bands', 'Moussa Faye', ['Cheikh Ndiaye', 'Astou Gueye'],
      'Une équipe de football de quartier, un entraîneur improvisé et un tournoi que personne ne devait gagner.'),
    W('griot', 'Le Griot de Bouaké', 'Côte d’Ivoire', 2023, 'Documentaire', 'Société', '58 min', ['Bambara', 'Français'], ['Français', 'Anglais'], 'free',
      ('#D9A066', '#6A3A1E', '#1A0F0A'), 'silh', 'Salimata Coulibaly', ['Bakary Traoré'],
      'Portrait d’un griot de 84 ans qui transmet à ses petites-filles les chants de sa lignée.'),
    W('lagos', 'Lagos Hustle', 'Nigeria', 2025, 'Film', 'Comédie', '1 h 36', ['Anglais', 'Yoruba'], ['Anglais'], 'free',
      ('#FF8AC0', '#8A1A5A', '#1E0A18'), 'bands', 'Tunde Bakare-Ojo', ['Chioma Eze', 'Femi Alabi'],
      'Deux cousins montent une agence de livraison à moto dans la ville la plus embouteillée du continent.'),
    W('mono', 'Le Fleuve Mono', 'Togo', 2024, 'Documentaire', 'Société', '1 h 12', ['Éwé', 'Français'], ['Français', 'Anglais'], 'free',
      ('#7AD0C0', '#1E6A5A', '#0A1E1A'), 'wave', 'Afi Gbedemah', ['—'],
      'De sa source à son embouchure, le fleuve qui sépare et unit le Togo et le Bénin, raconté par ceux qui en vivent.'),
    W('kara', 'Les Masques de Kara', 'Togo', 2026, 'Série', 'Fantastique et surnaturel', '1 saison', ['Français', 'Éwé'], ['Français', 'Anglais'], 'prem',
      ('#B07AFF', '#4A1F8A', '#140A24'), 'ring', 'Komlan Agbéko', ['Essi Kodjo', 'Malik Tchedre'],
      'Pendant les fêtes d’Evala, des masques sacrés disparaissent un à un. Une inspectrice de Lomé enquête.', labels=('Original',), seasons=1),
    W('douala', 'Douala Connexion', 'Cameroun', 2025, 'Film', 'Action', '1 h 48', ['Français', 'Anglais'], ['Français', 'Anglais'], 'loc',
      ('#FF7A3A', '#8A2A0A', '#1E0C06'), 'beam', 'Patrick Ekwalla', ['Rodrigue Nana', 'Inès Tchoua'],
      'Un docker du port de Douala devient malgré lui la clé d’un trafic international.', age='16+'),
    W('accra', 'Accra Hearts', 'Ghana', 2025, 'Film', 'Romance', '1 h 39', ['Anglais', 'Twi'], ['Anglais', 'Français'], 'prem',
      ('#FF8A9A', '#A82A4A', '#2A0A18'), 'sun', 'Efua Asamoah', ['Akosua Badu', 'Kwame Ofori'],
      'Une wedding planner tombe amoureuse du témoin du mariage qu’elle organise.'),
    W('kola', 'Mère Kola', 'Côte d’Ivoire', 2024, 'Film', 'Drame familial', '1 h 50', ['Français', 'Bambara'], ['Français', 'Anglais'], 'free',
      ('#C8A27C', '#6A3A1E', '#22170F'), 'silh', 'Mariam Ouattara', ['Fanta Koné', 'Adama Sangaré'],
      'À la mort de leur mère, cinq enfants se disputent sa plantation de kola — et découvrent qui elle était.'),
    W('caplumiere', 'Cap Lumière', 'Afrique du Sud', 2024, 'Documentaire', 'Société', '1 h 21', ['Anglais', 'Zoulou'], ['Anglais', 'Français'], 'prem',
      ('#9AD0FF', '#2A5A8A', '#0A1A2A'), 'wave', 'Naledi Khumalo', ['—'],
      'Des surfeuses de Durban veulent créer la première compétition féminine du pays.'),
    W('atakpame', 'Atakpamé 1994', 'Togo', 2025, 'Film', 'Historique', '2 h 04', ['Français', 'Éwé'], ['Français', 'Anglais'], 'loc',
      ('#D2B48C', '#6A4A2A', '#1A120A'), 'letter', 'Koffi Adjovi', ['Ama Kudjo', 'Dodji Afanou'],
      'Une institutrice et ses élèves pendant une année qui a changé une ville.', age='16+'),
    W('pagne', 'Petit Pagne', 'Sénégal', 2025, 'Court-métrage', 'Animation', '14 min', ['Wolof', 'Français'], ['Français', 'Anglais'], 'free',
      ('#FFD06A', '#E0681C', '#3A1A0A'), 'bands', 'Rokhaya Mbengue', ['(voix) Ndeye Fall'],
      'Un bout de tissu wax rêve de devenir une robe de fête.', age='Tous publics'),
    W('sahel', 'Sahel Radio', 'Sénégal', 2026, 'Série', 'Musique', '1 saison', ['Wolof', 'Français'], ['Français', 'Anglais'], 'premloc',
      ('#FFB36B', '#8A4A1A', '#1E0F08'), 'ring', 'Ousmane Ba', ['Mamadou Kane', 'Aïda Seck'],
      'Une radio communautaire de Podor devient le cœur d’une scène musicale inattendue.', seasons=1),
    W('ancetres', 'La Nuit des Ancêtres', 'Cameroun', 2026, 'Film', 'Fantastique et surnaturel', '1 h 34', ['Français'], ['Français', 'Anglais'], 'premloc',
      ('#6A5CFF', '#2A1F6A', '#0A0818'), 'silh', 'Blaise Fotso', ['Carine Ngo', 'Hervé Moukoko'],
      'Lors d’une veillée funéraire à Bafoussam, les morts ont des comptes à régler.', age='16+', labels=('Nouveauté',)),
    W('yovo', 'Yovo Yovo', 'Togo', 2025, 'Série', 'Comédie', '2 saisons', ['Français', 'Mina'], ['Français'], 'free',
      ('#FF9A3D', '#C2410C', '#2A1008'), 'bands', 'Sélom Akpagana', ['Kafui Djossou', 'Pierre Lambert'],
      'Un Français s’installe à Lomé pour ouvrir un maquis. Rien ne se passe comme prévu.', seasons=2),
    W('zinder', 'La Route de Zinder', 'Nigeria', 2023, 'Film', 'Aventure', '1 h 55', ['Haoussa', 'Français'], ['Anglais', 'Français'], 'prem',
      ('#F2A65A', '#9A4A1A', '#2A120A'), 'sun', 'Ibrahim Lawal', ['Musa Bello', 'Hadiza Yusuf'],
      'Deux frères traversent le Sahel en camion pour livrer un chargement mystérieux.'),
    W('johannes', 'Jozi Tapes', 'Afrique du Sud', 2026, 'Série', 'Thriller', '1 saison', ['Anglais', 'Zoulou'], ['Anglais', 'Français'], 'prem',
      ('#5AE0B0', '#1A6A5A', '#081A16'), 'beam', 'Bongani Dube', ['Zanele Mthembu', 'Thabo Nkosi'],
      'Une journaliste reçoit des cassettes audio enregistrées en 1989 qui accusent un ministre en exercice.', age='16+', seasons=1),
    W('kente', 'Fils de Kente', 'Ghana', 2024, 'Documentaire', 'Société', '52 min', ['Twi', 'Anglais'], ['Anglais', 'Français'], 'free',
      ('#F2C14E', '#2E8A3A', '#1A1A0A'), 'bands', 'Yaw Darko', ['—'],
      'À Bonwire, des tisserands de kente face à l’industrie du faux.'),
]

BY = {w['id']: w for w in CATALOG}

# Compléments pour atteindre 48 œuvres (utilisés dans les tableaux d'administration et les statistiques)
EXTRA_TITLES = ['Bassam Plage', 'Les Filles du Wouri', 'Ouaga Swing', 'Tchamba', 'Saint-Louis Jazz', 'Yaoundé Cœur',
                'Le Tailleur de Kpalimé', 'Nollywood Dreams', 'Tamale Road', 'Gorée, l’autre rive', 'Durban Heat',
                'La Promesse d’Ama', 'Fufu & Co', 'Les Pêcheurs de Joal', 'Badou', 'Ébène', 'Kpélé', 'Lomé–Lagos', 'Kalabule',
                'Les Voix du Nord', 'Zemidjan', 'Ndaje']

N_WORKS = len(CATALOG) + len(EXTRA_TITLES)  # 48
N_SERIES = sum(1 for w in CATALOG if w['type'] == 'Série')

COUNTRIES = ['Togo', 'Nigeria', 'Ghana', 'Côte d’Ivoire', 'Sénégal', 'Cameroun', 'Afrique du Sud']
LANGS = ['Français', 'Anglais', 'Éwé', 'Mina', 'Yoruba', 'Twi', 'Wolof', 'Bambara', 'Haoussa', 'Zoulou']
GENRES = ['Action', 'Comédie', 'Drame', 'Drame familial', 'Romance', 'Thriller', 'Policier', 'Historique', 'Animation',
          'Aventure', 'Fiction', 'Fantastique et surnaturel', 'Société', 'Musique']

PRICES = dict(week=500, month=1500, year=15000, loc_cat=500, loc_rec=1000, loc_new=1500)


def fcfa(n):
    return f'{n:,}'.replace(',', '\u00a0') + ' FCFA'


def episodes(w, n=6):
    names = {
        'omooba': ['Le tambour se tait', 'La cour d’Ọyọ', 'Sang royal', 'Le pacte', 'La fuite', 'Couronne de cendres'],
        'kara': ['Evala', 'Le premier masque', 'Lutteurs', 'Kabyè', 'La nuit blanche', 'Démasqués'],
    }.get(w['id'], [f'Épisode {i}' for i in range(1, n + 1)])
    return names[:n]

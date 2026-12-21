"""Chapitres 9 à 17 et annexes : écrans, états, parcours, démonstration."""
from lib import ic, play_ic, art, poster, land, desk, tab, mob, mob_land, motif, ACC, demo_bar, mstatus, mtop, mtab
from data import BY, PRICES, fcfa, N_WORKS
import screens_viewer as V
import screens_pro as R

P = lambda i: BY[i]


def notes(items, top=170, left=64, width=360, lede=None):
    lede_html = f'<div class="lede" style="margin-bottom:22px">{lede}</div>' if lede else ''
    li = ''.join(f'<li><span class="pin">{i+1}</span><div>{t}</div></li>' for i, t in enumerate(items))
    return f'<div class="col" style="left:{left}px;top:{top}px;width:{width}px">{lede_html}<ul class="notes">{li}</ul></div>'


def pins(pts):
    return ''.join(f'<span class="pin abs" style="left:{x}px;top:{y}px">{i+1}</span>' for i, (x, y) in enumerate(pts))


def fmt(*on):
    return '<div class="fmt">' + ''.join(f'<span class="on">{x}</span>' for x in on) + '</div>'


def big_desk(d, kicker, title, screen, items, pts=(), lede=None, s=0.71, extra=''):
    # écran d'ordinateur à droite, annotations à gauche
    d.page(kicker, title, desk(screen, 470, 150, s) + notes(items, lede=lede, width=370) + pins(pts)
           + f'<div class="col" style="left:64px;bottom:70px">{fmt("Ordinateur · 1440 px")}</div>' + extra)


def build(d):
    # ============================================================ 9. ESPACE SPECTATEUR
    d.chapter('09', 'Espace <i>spectateur</i>', 'Découvrir, choisir, regarder : de la première visite à la reprise de lecture, sur tous les écrans.')

    big_desk(d, '09 · Spectateur', 'Accueil <i>visiteur</i>', V.home_desk(False), [
        '<b>Bandeau de démonstration</b> toujours visible, avec le pays simulé pour tester les restrictions géographiques.',
        '<b>Héros éditorial</b> : une œuvre mise en avant, sa couleur d’ambiance et une rotation de 5 œuvres.',
        '<b>Action principale</b> adaptée au visiteur : créer un compte gratuit pour regarder ; la bande-annonce reste libre.',
        '<b>Catalogue ouvert</b> : le visiteur parcourt tout sans compte, conformément à la décision Q11.'],
        [(490, 177), (640, 410), (580, 560), (520, 610)],
        lede='La première impression : riche visuellement sans surcharge, l’identité cinématographique dès le premier écran.')

    big_desk(d, '09 · Spectateur', 'Accueil <i>connecté</i>', V.home_desk(True), [
        '<b>Reprendre la lecture</b> en premier : vignettes 16:9 avec progression verte et temps restant.',
        '<b>Navigation en verre</b> : Accueil, Films, Séries, Documentaires, Explorer l’Afrique, Ma liste.',
        '<b>Recherche toujours accessible</b> et notifications (pastille orange).',
        '<b>Ambiance</b> : le halo prend la couleur de l’œuvre vedette.'],
        [(520, 565), (620, 205), (1240, 205), (1300, 300)])

    d.page('09 · Spectateur', 'Accueil · <i>suite de la page</i>', desk(V.home_desk_rows(), 470, 150, 0.71) + notes([
        '<b>Accès rapides aux genres</b> par puces, dont les 4 genres ajoutés (Drame familial, Fantastique et surnaturel, Société, Musique).',
        '<b>Top 10 par pays</b> : chiffre en contour, calculé sur le pays du spectateur.',
        '<b>Collections éditoriales</b> signées par la rédaction : le cœur de la différence Yiroplay.',
        '<b>Recommandations</b> simulées à partir de l’historique (« Parce que vous avez aimé… »).'], width=370)
        + pins([(520, 222), (520, 290), (520, 500), (520, 760)]) + f'<div class="col" style="left:64px;bottom:70px">{fmt("Ordinateur · défilement")}</div>')

    d.page('09 · Spectateur', 'Accueil sur <i>tablette et smartphone</i>', (
        tab(V.home_tab(True), 470, 150, 0.53) + mob(V.home_mob(False), 960, 150, 0.78) + mob(V.home_mob(True), 1260, 150, 0.78)
        + notes(['<b>Tablette</b> : barre supérieure réduite à 4 rubriques, rangées plus larges, héros en paysage.',
                 '<b>Smartphone visiteur</b> : « Créer un compte gratuit » remplace « Regarder ».',
                 '<b>Smartphone connecté</b> : affiche plein écran, bouton au pouce, barre d’onglets avec Ma liste.'], width=370)
        + f'<div class="col" style="left:64px;bottom:70px">{fmt("Tablette · 834 px", "Smartphone · 390 px")}</div>'))

    big_desk(d, '09 · Spectateur', 'Catalogue <i>et filtres</i>', V.catalogue_desk(), [
        '<b>Onglets de format</b> : longs-métrages, courts-métrages, Originaux, Exclusivités (taxonomie type × format × label).',
        '<b>Filtres combinables</b> : type, pays, genre, langue, année, durée, popularité et <b>mode d’accès</b> (gratuit, Premium, location).',
        '<b>Filtres actifs</b> en orange, réinitialisables d’un geste.',
        '<b>Grille d’affiches</b> avec badge d’accès lisible sans dépendre de la couleur.'],
        [(520, 290), (560, 345), (720, 345), (520, 400)])

    d.page('09 · Spectateur', 'Filtres et recherche <i>sur smartphone</i>', (
        mob(V.filters_mob(), 470, 150, 0.78) + mob(V.search_results_mob(), 830, 150, 0.78)
        + notes(['<b>Feuille de filtres</b> qui monte du bas ; le bouton indique le nombre de résultats avant de valider.',
                 '<b>Résultats groupés</b> : pays, œuvres, personnes — la recherche couvre titres, acteurs, réalisateurs, producteurs, pays et genres.',
                 '<b>Badges d’accès</b> visibles directement dans les résultats.'], width=370)
        + f'<div class="col" style="left:1200px;top:180px;width:330px"><div class="card-doc"><div class="h-sec">Critères de recherche (CdC 5.3)</div>'
        + ''.join(f'<div style="display:flex;gap:10px;font-size:13px;color:var(--t2);margin-bottom:8px">{ic("check", style="color:var(--green-l)")}{x}</div>' for x in ['Titre du film', 'Nom d’un acteur', 'Nom d’un réalisateur', 'Nom d’un producteur', 'Pays', 'Genre', 'Langue (ajout)'])
        + '</div></div>' + f'<div class="col" style="left:64px;bottom:70px">{fmt("Smartphone · 390 px")}</div>'))

    big_desk(d, '09 · Spectateur', 'Recherche <i>instantanée</i>', V.search_desk(), [
        '<b>Suggestions pendant la saisie</b>, avec la partie tapée surlignée en Ambre.',
        '<b>Types de résultats</b> signalés par une icône : film, personne, pays, langue.',
        '<b>Recherches populaires</b> quand le champ est vide, pour inspirer.'],
        [(640, 268), (640, 345), (640, 530)])

    big_desk(d, '09 · Spectateur', 'Fiche <i>d’une œuvre</i>', V.detail_desk(), [
        '<b>Labels éditoriaux</b> et surtitre pays · année · genre.',
        '<b>Accès en clair</b> : « Inclus dans votre abonnement », ou le prix, ou l’indisponibilité.',
        '<b>Actions selon les droits</b> : Regarder, Ma liste, bande-annonce ; réactions J’aime / J’adore ; partage.',
        '<b>Langues audio et sous-titres présentés séparément</b> (décision Q33), avec l’équipe et le producteur.'],
        [(520, 230), (520, 365), (520, 455), (520, 650)])

    states = [('Visiteur', 'visitor', 'kribi'), ('Gratuit avec publicité', 'free_ads', 'kribi'), ('Premium requis', 'need_prem', 'abidjan'), ('Location', 'need_loc', 'douala'), ('Premium ou location', 'either', 'ancetres'), ('Location en cours', 'rented', 'nko'), ('Indisponible dans le pays', 'geo', 'soweto'), ('Abonné Premium', 'prem_ok', 'bobines')]
    cards = ''.join(f'<div class="card-doc" style="padding:16px 18px"><div style="display:flex;gap:10px;align-items:center;margin-bottom:12px"><b style="font-size:14px">{t}</b><span style="margin-left:auto">{ACC[P(w)["acc"]]}</span></div>'
                    f'<div style="display:flex;gap:8px;flex-wrap:wrap;transform:scale(.82);transform-origin:left top;width:122%">{V.btns_for(P(w), s, "sm")}</div></div>' for t, s, w in states)
    d.page('09 · Spectateur', 'Les actions <i>selon les droits</i>', (
        f'<div class="col" style="left:64px;top:170px;width:360px"><div class="lede">Les boutons d’une fiche ne sont <b>jamais décoratifs</b> : ils sont calculés à partir de la matrice d’accès, du compte, des locations en cours et du pays.</div>'
        f'<div class="note" style="margin-top:20px">Le bouton principal (orange) correspond toujours à l’action la plus utile ; « Louer » utilise la Terre cuite pour être reconnu d’un coup d’œil.</div></div>'
        f'<div class="col" style="left:470px;right:64px;top:170px;display:grid;grid-template-columns:1fr 1fr;gap:14px">{cards}</div>'))

    d.page('09 · Spectateur', 'Fiche sur <i>smartphone</i>', (
        mob(V.detail_mob(P('bobines'), 'prem_ok'), 470, 150, 0.78) + mob(V.detail_mob(P('douala'), 'need_loc'), 800, 150, 0.78) + mob(V.detail_mob(P('ancetres'), 'either'), 1130, 150, 0.78)
        + notes(['<b>Bande-annonce</b> en tête, lisible sans compte.', '<b>Un bouton pleine largeur</b> au pouce, selon les droits.', '<b>Actions secondaires</b> en icônes légendées : Ma liste, J’aime, J’adore, Partager.'], width=370)
        + f'<div class="col" style="left:470px;top:860px;font-size:11px;color:var(--t3);display:flex;gap:250px"><span>Abonné Premium</span><span>Location uniquement</span><span>Premium ou location</span></div>'))

    big_desk(d, '09 · Spectateur', 'Fiche d’une <i>série</i>', V.series_desk(), [
        '<b>Affiche et reprise</b> : « Reprendre S1 · É4 » plutôt qu’un simple « Regarder ».',
        '<b>Accès double</b> : inclus dans Premium ou location de la saison.',
        '<b>Saisons</b> en puces, <b>épisodes</b> avec vignette, durée, résumé et progression.'],
        [(520, 560), (780, 260), (780, 330)])

    big_desk(d, '09 · Spectateur', 'Explorer <i>l’Afrique</i>', V.explore_desk(), [
        '<b>Par pays</b> : 7 pays de la démonstration, chacun avec ses langues et son nombre d’œuvres.',
        '<b>Par langue</b> : les 10 langues retenues, un marqueur fort de l’identité Yiroplay.',
        '<b>Évolutif</b> : de nouveaux pays s’ajoutent depuis l’administration, sans changer l’écran.'],
        [(520, 420), (520, 640), (1360, 560)])

    big_desk(d, '09 · Spectateur', 'Page <i>collection</i>', V.collection_desk(), [
        '<b>Collection éditoriale</b> : titre, texte de présentation, nombre d’œuvres.',
        '<b>Éventail d’affiches</b> qui reprend la composition de la carte collection.',
        '<b>Lecture aléatoire</b> et partage.'],
        [(520, 250), (1150, 230), (520, 420)])

    d.page('09 · Spectateur', 'Espace <i>personnel</i>', (
        mob(V.mylist_mob(), 470, 150, 0.72) + mob(V.history_mob(), 770, 150, 0.72) + mob(V.rentals_mob(), 1070, 150, 0.72)
        + notes(['<b>Ma liste</b> : une seule liste « à regarder plus tard » (décision Q18), avec message de confirmation et annulation.',
                 '<b>Reprendre / Historique</b> : progression, statut « Vu », reprise en un geste.',
                 '<b>Mes locations</b> : temps restant, date limite pour commencer, location expirée à renouveler.'], width=370)
        + f'<div class="col" style="left:64px;bottom:70px">{fmt("Smartphone · 390 px")}</div>'))

    d.page('09 · Spectateur', 'Profil, préférences <i>et notifications</i>', (
        mob(V.profile_mob(), 470, 150, 0.72) + mob(V.notif_mob(), 770, 150, 0.72)
        + notes(['<b>Profil unique</b> par compte (décision Q20) : abonnement, locations, historique, langues, lecture et données.',
                 '<b>Langues</b> : interface en français (anglais prévu), langue audio préférée.',
                 '<b>Notifications</b> : nouveautés, épisodes, fin de location, paiements — non lues signalées en orange.'], width=370)
        + f'<div class="col" style="left:1090px;top:170px;width:440px"><div class="card-doc"><div class="h-sec">Préférences de notification</div>'
        + ''.join(f'<div style="display:flex;gap:12px;align-items:center;padding:11px 0;border-bottom:1px solid var(--line)"><div style="flex:1"><b style="font-size:13.5px">{a}</b><div style="font-size:11.5px;color:var(--t3)">{b}</div></div><span class="tgl{" on" if c else ""}"></span></div>' for a, b, c in [('Nouveautés', 'Selon vos genres et pays préférés', True), ('Nouveaux épisodes', 'Séries de Ma liste', True), ('Fin de location', '6 h avant l’expiration', True), ('Offres Premium', 'Au plus une fois par mois', False), ('Lettre d’information', 'Par e-mail', False)])
        + '</div></div>'))

    # ============================================================ 10. LECTEUR
    d.chapter('10', 'Lecteur <i>et publicité</i>', 'Le cœur de la plateforme : un visionnage confortable, des publicités mesurées pour les comptes gratuits, aucune pour les abonnés Premium.')
    big_desk(d, '10 · Lecteur', 'Lecteur <i>vidéo</i>', V.player_desk(), [
        '<b>Vidéo de démonstration créditée</b> : film libre (Creative Commons BY), jamais présenté comme une œuvre africaine.',
        '<b>Barre de progression</b> orange, mémoire tampon visible, reprise automatique au dernier passage.',
        '<b>Commandes</b> : lecture, ±10 s, volume, qualité, sous-titres, épisodes, Chromecast, image dans l’image, plein écran.'],
        [(1300, 180), (900, 735), (1340, 770)],
        lede='Le lecteur vérifie les droits avant chaque lecture. Il est prêt pour le streaming adaptatif HLS.')

    big_desk(d, '10 · Lecteur', 'Audio, sous-titres <i>et qualité</i>', V.player_desk(panel=True), [
        '<b>Pistes audio</b> : version originale (éwé) et doublage éventuel.',
        '<b>Sous-titres</b> : choix de langue, taille et style réglables (accessibilité).',
        '<b>Qualité</b> : automatique par défaut, mode <b>économie de données</b> pour les connexions mobiles.'],
        [(1010, 600), (1150, 600), (1310, 600)])

    big_desk(d, '10 · Lecteur', 'Coupure <i>publicitaire</i>', V.player_desk(ad=True), [
        '<b>Signalée</b> : « Publicité · 1 sur 2 », durée visible.',
        '<b>Passable après 5 s</b> (bouton grisé puis actif).',
        '<b>Incitation Premium</b> discrète : « Pas de publicité avec Premium ».',
        '<b>Jamais</b> pour un abonné Premium, ni dans les 5 dernières minutes, ni juste après une reprise.'],
        [(500, 185), (1400, 670), (520, 670), (520, 760)])

    d.page('10 · Lecteur', 'Fin de lecture et <i>situations particulières</i>', (
        desk(V.player_desk(end=True), 470, 150, 0.52)
        + mob_land(V.player_mob_land(), 1240, 150, 0.33) + mob_land(V.player_states_mob('slow'), 1240, 310, 0.33) + mob_land(V.player_states_mob('error'), 1240, 470, 0.33) + mob_land(V.player_states_mob('expired'), 1240, 630, 0.33)
        + notes(['<b>Fin de lecture</b> : œuvre suivante avec compte à rebours, réactions, suggestions.',
                 '<b>Smartphone en paysage</b> : commandes au centre, verrouillage tactile.',
                 '<b>Connexion lente</b> : baisse de qualité expliquée, sans couper la lecture.',
                 '<b>Erreur réseau</b> : reprise automatique au bon moment, code d’erreur pour le support.',
                 '<b>Location expirée</b> : proposition claire de louer à nouveau.'], width=370)))

    # ============================================================ 11. ACCÈS ET PAIEMENTS
    d.chapter('11', 'Accès <i>et paiements</i>', 'Inscription, abonnement et location : des parcours courts, adaptés au Mobile Money, entièrement simulés dans la démonstration.')
    big_desk(d, '11 · Accès', 'Visiteur : <i>compte requis</i> pour regarder', V.paywall_desk(), [
        '<b>Au clic sur « Regarder »</b>, une fenêtre explique pourquoi créer un compte et ce qu’il apporte.',
        '<b>Gratuit et sans carte</b>, pour lever la principale objection.',
        '<b>Retour automatique</b> à la lecture après l’inscription.'],
        [(780, 360), (780, 515), (780, 590)])

    big_desk(d, '11 · Accès', 'Formules <i>Premium</i>', V.plans_desk(), [
        f'<b>Trois formules</b> : {fcfa(PRICES["week"])} / semaine, {fcfa(PRICES["month"])} / mois, {fcfa(PRICES["year"])} / an.',
        '<b>Économies explicites</b> : −30 % pour le mois, 2 mois offerts pour l’an.',
        '<b>Prix de démonstration</b> clairement signalés.'],
        [(520, 400), (900, 420), (930, 300)])

    d.page('11 · Paiements', 'Paiement <i>Mobile Money</i> simulé', (
        mob(V.momo_mob(1), 64, 160, 0.68) + mob(V.momo_mob(2), 360, 160, 0.68) + mob(V.momo_mob(3), 656, 160, 0.68) + mob(V.momo_mob(4), 952, 160, 0.68)
        + f'<div class="col" style="left:1260px;top:170px;width:280px"><ul class="notes">'
        + ''.join(f'<li><span class="pin">{i+1}</span><div>{t}</div></li>' for i, t in enumerate(['<b>Choix du moyen</b> : TMoney, Flooz, carte. Numéro fictif proposé.', '<b>Validation sur le téléphone</b> : écran d’attente comme dans un vrai parcours Mobile Money.', '<b>Confirmation</b> avec récapitulatif et référence DEMO.', '<b>Échec</b> : « aucun montant débité », réessayer ou changer de moyen.']))
        + f'</ul><div class="card-doc" style="margin-top:22px;padding:16px"><div class="note"><b>Aucune donnée bancaire</b> n’est collectée. Les futurs parcours respecteront les règles des boutiques Apple et Google pour les achats dans les applications.</div></div></div>'
        + ''.join(f'<div class="col" style="left:{64+i*296}px;top:766px;font-size:11px;color:var(--t3)"><span class="pin" style="width:18px;height:18px;font-size:10px;margin-right:6px">{i+1}</span>{t}</div>' for i, t in enumerate(['Moyen de paiement', 'En attente', 'Confirmé', 'Refusé']))))

    big_desk(d, '11 · Accès', '<i>Location</i> d’un film', V.rent_modal_desk(), [
        '<b>Règles de location</b> rappelées : 30 jours pour commencer, 48 h dès le premier lancement.',
        '<b>Réduction Premium −20 %</b> détaillée ligne par ligne.',
        '<b>Bouton Terre cuite</b> réservé à la location, montant final dans le libellé.'],
        [(1000, 330), (1000, 470), (1200, 570)])

    big_desk(d, '11 · Accès', 'Contenu <i>indisponible dans le pays</i>', V.geo_desk(), [
        '<b>Pays simulé</b> : Sénégal (sélecteur du bandeau de démonstration).',
        '<b>Bouton désactivé</b> avec icône et texte explicites.',
        '<b>Message</b> qui explique la raison (droits de diffusion) et propose Ma liste.'],
        [(1300, 177), (520, 450), (1210, 235)])

    # ============================================================ 12. AUTHENTIFICATION
    d.chapter('12', '<i>Authentification</i>', 'Connexion, inscription spectateur et producteur, mot de passe oublié — et les comptes de démonstration prêts à l’emploi.')
    big_desk(d, '12 · Authentification', 'Connexion et <i>comptes de démonstration</i>', V.login_desk(), [
        '<b>Signature souscrite</b> du logo sur l’image : moment de marque.',
        '<b>Connexion</b> par e-mail ou téléphone, mot de passe affichable.',
        '<b>Quatre comptes de démonstration</b> en un clic : spectateur gratuit, Premium, producteur, administrateur.'],
        [(500, 600), (1030, 280), (1030, 520)])

    d.page('12 · Authentification', 'Inscription <i>et mot de passe oublié</i>', (
        mob(V.signup_mob(False), 470, 150, 0.7) + mob(V.signup_mob(True), 760, 150, 0.7) + mob(V.forgot_mob(1), 1050, 150, 0.7) + mob(V.forgot_mob(2), 1340, 150, 0.7)
        + notes(['<b>Inscription spectateur</b> : 4 champs, erreurs qui disent comment corriger, avertissement « pas de données réelles ».',
                 '<b>Inscription producteur</b> : société, pays, engagement sur les droits ; validation par Yiroplay.',
                 '<b>Mot de passe oublié</b> : code à 6 chiffres par e-mail ou SMS, puis nouveau mot de passe.'], width=370)
        + f'<div class="col" style="left:64px;bottom:70px">{fmt("Smartphone · 390 px")}</div>'))

    # ============================================================ 13. PRODUCTEUR
    d.chapter('13', 'Espace <i>producteur</i>', 'Un véritable tableau de bord professionnel pour soumettre ses œuvres, suivre leur validation et mesurer leur succès.')
    big_desk(d, '13 · Producteur', 'Tableau <i>de bord</i>', R.pro_dashboard(), [
        '<b>Navigation latérale</b> propre aux espaces professionnels, avec compteur de messages.',
        '<b>Indicateurs</b> : productions par statut, vues, locations, revenus estimés.',
        '<b>Dernières activités</b> : refus, examen, Top 10, relevés.',
        '<b>Mes productions</b> avec statut et mode d’accès.'],
        [(490, 260), (680, 225), (1230, 330), (680, 590)])

    d.page('13 · Producteur', 'Sur smartphone <i>et liste des productions</i>', (
        mob(R.pro_dashboard_mob(), 470, 150, 0.72) + desk(R.pro_productions(), 790, 160, 0.52)
        + notes(['<b>Smartphone</b> : indicateurs en grille, barre d’onglets professionnelle, alerte de refus en tête.',
                 '<b>Mes productions</b> : filtres par statut, action adaptée à chaque statut (« Corriger et resoumettre », « Continuer »…).'], width=370)
        + f'<div class="col" style="left:64px;bottom:70px">{fmt("Smartphone", "Ordinateur")}</div>'))

    big_desk(d, '13 · Producteur', 'Soumission · <i>informations</i>', R.pro_submit(0), [
        '<b>Six étapes</b> plutôt qu’un long formulaire (décision Q25), brouillon enregistré automatiquement.',
        '<b>Type de production</b> : le parcours s’adapte (une série ajoute l’étape saisons et épisodes).',
        '<b>Champs obligatoires</b> signalés, compteurs de caractères, listes guidées.'],
        [(680, 270), (1080, 330), (680, 410)])

    d.page('13 · Producteur', 'Soumission · <i>médias et envoi simulé</i>', desk(R.pro_submit(2), 470, 150, 0.71) + notes([
        '<b>Affiche</b> : aperçu réel du fichier sélectionné (décision Q22).',
        '<b>Glisser-déposer</b> avec formats et tailles attendus.',
        '<b>Envoi vidéo simulé</b> : nom, taille, progression, temps restant, pause, confirmation — aucun fichier stocké.'], width=370)
        + pins([(680, 330), (930, 330), (930, 560)]))

    big_desk(d, '13 · Producteur', 'Soumission · <i>droits et territoires</i>', R.pro_submit(3), [
        '<b>Qualité du déclarant</b> : producteur, distributeur mandaté…',
        '<b>Période de diffusion</b> et justificatif (facultatif dans la démo).',
        '<b>Territoires autorisés</b> : ils pilotent les restrictions géographiques côté spectateur.'],
        [(680, 330), (680, 545), (1090, 330)])

    big_desk(d, '13 · Producteur', 'Soumission · <i>conditions commerciales</i>', R.pro_submit(4), [
        '<b>Mode d’accès proposé</b> : gratuit, Premium, location ou Premium ou location.',
        '<b>Prix souhaité</b> : le prix final est fixé par Yiroplay.',
        '<b>Modèles de rémunération</b> combinables — <b>aucun engagement contractuel simulé</b>.'],
        [(680, 330), (1090, 330), (1090, 420)])

    big_desk(d, '13 · Producteur', 'Soumission · <i>saisons et épisodes</i>', R.pro_series(), [
        '<b>Saisons</b> à gauche, ajout en un clic.',
        '<b>Épisodes</b> réordonnables, statut d’envoi de chaque fichier.',
        '<b>L’administration</b> peut ajuster la structure avant publication.'],
        [(680, 330), (930, 330), (930, 620)])

    big_desk(d, '13 · Producteur', 'Suivi, <i>motif de refus</i> et resoumission', R.pro_followup(), [
        '<b>Statut</b> et action principale : « Corriger et resoumettre ».',
        '<b>Motif du refus</b> mis en avant, avec ce qui est conservé.',
        '<b>Historique</b> des statuts et des échanges (décision Q27).',
        '<b>État de chaque élément</b> du dossier : seul l’élément fautif est à reprendre.'],
        [(720, 240), (720, 330), (720, 420), (1250, 330)])

    big_desk(d, '13 · Producteur', 'Statistiques <i>et revenus</i>', R.pro_stats(), [
        '<b>Mention permanente</b> « Estimation de démonstration ».',
        '<b>Performances par production</b> et pays des spectateurs.',
        '<b>Revenus par source</b> : locations, part d’abonnement, publicité — selon des règles fictives.',
        '<b>Relevés</b> mensuels et statuts de reversement (simulés).'],
        [(1240, 210), (690, 345), (1300, 345), (690, 640)])

    d.page('13 · Producteur', 'Compte <i>en attente de validation</i>', (
        mob(R.pro_pending_mob(), 470, 150, 0.78)
        + notes(['<b>Statut explicite</b> « En attente de validation » après l’inscription (décision Q23).', '<b>Que faire en attendant</b> : préparer ses fichiers aux bons formats.', '<b>Pas de cul-de-sac</b> : accès au catalogue spectateur.'], width=370)
        + f'<div class="col" style="left:860px;top:170px;width:670px"><div class="card-doc"><div class="h-sec">Cycle de vie d’une production</div><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:10px">'
        + '<span class="st st-draft">Brouillon</span>' + ic('arrow-right') + '<span class="st st-sub">Soumise</span>' + ic('arrow-right') + '<span class="st st-rev">En cours d’examen</span>' + ic('arrow-right') + '<span class="st st-ok">Approuvée</span>' + ic('arrow-right') + '<span class="st st-pub">Publiée</span></div>'
        + f'<div style="display:flex;align-items:center;gap:8px;margin-top:14px;font-size:13px;color:var(--t2)">En cours d’examen {ic("arrow-right")} <span class="st st-ko">Refusée</span> {ic("arrow-right")} corrigée {ic("arrow-right")} <span class="st st-sub">Soumise</span></div>'
        + '<div class="note" style="margin-top:16px">Chaque changement de statut est horodaté, visible du producteur et de l’administration, et déclenche une notification.</div></div>'
        + f'<div class="card-doc" style="margin-top:16px"><div class="h-sec">Évolutivité prévue</div><div class="note">Plusieurs membres par société de production, rôles internes (super-administrateur, modérateur, gestionnaire financier) : l’architecture les prévoit, la démo utilise un utilisateur par compte et un seul rôle administrateur.</div></div></div>'))

    # ============================================================ 14. ADMINISTRATION
    d.chapter('14', '<i>Administration</i>', 'L’équipe Yiroplay contrôle les contenus, les comptes, l’offre commerciale, la publicité et les règles de diffusion.')
    big_desk(d, '14 · Administration', 'Tableau <i>de bord</i>', R.admin_dashboard(), [
        '<b>Six indicateurs</b> clés : utilisateurs, producteurs, œuvres, à valider, abonnés, revenus.',
        '<b>Revenus par source</b> sur la période.',
        '<b>File de validation</b> accessible directement.',
        '<b>Transactions récentes</b> (références DEMO).'],
        [(680, 225), (680, 330), (1240, 330), (680, 610)])

    big_desk(d, '14 · Administration', 'File <i>de validation</i>', R.admin_queue(), [
        '<b>Aucune publication automatique</b> : toute soumission passe par cette file.',
        '<b>Statut et examinateur</b> visibles pour éviter les doublons.',
        '<b>Comptes producteurs</b> à valider ou refuser au même endroit.'],
        [(680, 300), (1250, 330), (680, 590)])

    big_desk(d, '14 · Administration', 'Examen <i>d’une production</i>', R.admin_review(), [
        '<b>Approuver / Refuser</b> en tête de page.',
        '<b>Tous les éléments</b> : affiche, bande-annonce, fiche, épisodes, droits, conditions, historique.',
        '<b>Liste de contrôle</b> et note interne invisible du producteur.'],
        [(1300, 215), (900, 300), (1250, 300)])

    big_desk(d, '14 · Administration', 'Refus <i>avec motif</i>', R.admin_review(modal=True), [
        '<b>Motif obligatoire</b>, raisons prédéfinies pour gagner du temps.',
        '<b>Le producteur est notifié</b> et retrouve le motif dans son historique.',
        '<b>Bouton de refus</b> en rouge : seule action destructive de l’écran.'],
        [(830, 410), (830, 330), (1200, 630)])

    big_desk(d, '14 · Administration', 'Catalogue <i>et édition</i>', R.admin_catalog(), [
        '<b>Toutes les œuvres</b> avec pays, producteur, accès, statut, langues.',
        '<b>Filtres</b> et export.',
        '<b>Ajout direct</b> d’une œuvre par l’équipe (contenus acquis).'],
        [(680, 330), (680, 290), (1420, 225)])

    big_desk(d, '14 · Administration', 'Accès, prix <i>et durées de location</i>', R.admin_edit(), [
        '<b>Mode d’accès</b> configurable pour chaque production (décision Q12).',
        '<b>Prix, réduction Premium</b> et les <b>deux durées</b> de location (Q14, Q16).',
        '<b>Publication et labels</b> : mise en avant, Exclusivité, Nouveauté.'],
        [(680, 330), (680, 430), (1100, 330)])

    big_desk(d, '14 · Administration', 'Utilisateurs <i>et producteurs</i>', R.admin_users(), [
        '<b>Tous les comptes</b> par rôle, offre, pays et statut.',
        '<b>Fiche latérale</b> : productions associées, message, suspension.',
        '<b>Validation</b> des producteurs en attente.'],
        [(680, 330), (1240, 300), (1140, 470)])

    big_desk(d, '14 · Administration', 'Gestion <i>commerciale</i>', R.admin_commercial(), [
        '<b>Formules Premium</b> activables, prix modifiables.',
        '<b>Paliers de location</b> par défaut et réduction Premium.',
        '<b>Moyens de paiement simulés</b> : TMoney, Flooz, carte ; multi-devises prévu.'],
        [(680, 330), (680, 470), (1100, 470)])

    big_desk(d, '14 · Administration', 'Campagnes <i>publicitaires</i>', R.admin_ads(), [
        '<b>Indicateurs</b> : impressions, complétion, passages après 5 s.',
        '<b>Campagnes</b> d’auto-promotion ou d’annonceurs fictifs, gérées par l’administration seule.',
        '<b>Règles de diffusion</b> rappelées, dont l’absence totale de publicité pour Premium.'],
        [(680, 225), (680, 360), (1250, 360)])

    big_desk(d, '14 · Administration', 'Territoires, taxonomie <i>et démonstration</i>', R.admin_settings(), [
        '<b>Restrictions géographiques</b> testables avec le pays simulé.',
        '<b>Taxonomie administrable</b> : genres, labels, pays, langues sans changer l’architecture.',
        '<b>Réinitialisation</b> de la démonstration, avec confirmation.'],
        [(680, 260), (1000, 260), (1330, 260)])

    d.page('14 · Administration', 'Administration <i>sur tablette</i>', (
        tab(R.admin_dashboard_tab(), 470, 150, 0.55)
        + notes(['<b>Barre latérale repliée</b> en menu sous 1024 px.', '<b>Indicateurs en grille</b> de deux colonnes.', '<b>File de validation</b> utilisable au doigt (cibles de 44 px).'], width=370)
        + f'<div class="col" style="left:1000px;top:170px;width:530px"><div class="card-doc"><div class="h-sec">Tableaux sur petits écrans</div><div class="note">Sur smartphone, chaque ligne de tableau devient une carte (titre, statut, action principale), et les colonnes secondaires passent dans la fiche de détail. Les tableaux de bord restent consultables, la saisie lourde est privilégiée sur ordinateur.</div></div></div>'
        + f'<div class="col" style="left:64px;bottom:70px">{fmt("Tablette · 834 px")}</div>'))

    # ============================================================ 15. ÉTATS
    d.chapter('15', 'États <i>transverses</i>', 'Chargement, vide, erreur, hors ligne : chaque situation a sa réponse, dans le même langage visuel.')
    sk = (f'{V.tnav("Accueil")}<div style="padding:40px 64px"><div class="sk" style="width:520px;height:28px"></div><div class="sk" style="width:380px;height:70px;margin-top:20px"></div><div class="sk" style="width:600px;height:16px;margin-top:22px"></div><div class="sk" style="width:560px;height:16px;margin-top:10px"></div>'
          f'<div style="display:flex;gap:12px;margin-top:26px"><div class="sk" style="width:150px;height:48px;border-radius:999px"></div><div class="sk" style="width:130px;height:48px;border-radius:999px"></div></div>'
          f'<div style="display:flex;gap:16px;margin-top:70px">' + ''.join('<div class="sk" style="width:176px;height:264px;border-radius:14px"></div>' for _ in range(7)) + '</div></div>')
    empty_list = (f'{mstatus()}{mtop()}<div class="abs" style="inset:0">{motif(.06)}</div><div style="padding:120px 30px 0;text-align:center">{ic("bookmark", style="font-size:48px;color:var(--ambre)")}<div style="font-size:22px;font-weight:800;margin-top:16px">Votre liste est vide</div>'
                  f'<p class="syn" style="font-size:14px;margin-top:8px">Ajoutez des films et des séries avec {ic("plus")} pour les retrouver ici.</p><span class="btn p" style="margin-top:22px">Explorer le catalogue</span></div>{mtab("Ma liste")}')
    no_res = (f'{mstatus()}<div style="padding:6px 18px 0"><div class="inp fo" style="border-radius:999px;height:46px">{ic("search", style="color:var(--ambre)")}Zoulou thriller 1980</div></div><div style="padding:90px 30px 0;text-align:center">{ic("search", style="font-size:44px;color:var(--t3)")}'
              f'<div style="font-size:20px;font-weight:800;margin-top:14px">Aucun résultat</div><p class="syn" style="font-size:14px;margin-top:8px">Essayez moins de mots, ou explorez :</p><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:14px"><span class="chip">Thrillers</span><span class="chip">Zoulou</span><span class="chip">Afrique du Sud</span></div></div>{mtab("Recherche")}')
    offline = (f'{mstatus()}<div style="padding:150px 30px 0;text-align:center">{ic("wifi-off", style="font-size:48px;color:var(--ambre)")}<div style="font-size:22px;font-weight:800;margin-top:16px">Vous êtes hors ligne</div>'
               f'<p class="syn" style="font-size:14px;margin-top:8px">Vérifiez votre connexion. Votre progression est enregistrée et reprendra automatiquement.</p><span class="btn p" style="margin-top:22px">{ic("refresh-cw")} Réessayer</span></div>')
    d.page('15 · États', 'Chargement, <i>vide</i>, hors ligne', (
        desk(sk, 64, 160, 0.5) + mob(empty_list, 840, 150, 0.68) + mob(no_res, 1070, 150, 0.68) + mob(offline, 1300, 150, 0.68)
        + f'<div class="col" style="left:64px;top:660px;width:700px"><ul class="notes"><li><span class="pin">1</span><div><b>Squelettes</b> aux proportions finales (pas de saut de mise en page), balayage lent désactivé si l’utilisateur réduit les animations.</div></li>'
        f'<li><span class="pin">2</span><div><b>États vides</b> : une explication, une action, le motif en filigrane.</div></li><li><span class="pin">3</span><div><b>Hors ligne</b> : rassurer, la progression est conservée.</div></li></ul></div>'))

    e404 = (f'{V.tnav("")}<div class="abs" style="inset:0">{motif(.05)}</div><div style="text-align:center;padding-top:150px"><div style="font-size:180px;font-weight:900;letter-spacing:-.05em;line-height:.9;color:transparent;-webkit-text-stroke:2px rgba(255,255,255,.35)">404</div>'
            f'<div style="font-size:30px;font-weight:800;margin-top:20px">Cette scène a été coupée au montage</div><p class="syn" style="margin-top:10px">La page que vous cherchez n’existe pas ou a été déplacée.</p><div style="display:flex;gap:12px;justify-content:center;margin-top:24px"><span class="btn p">Retour à l’accueil</span><span class="btn s">Rechercher</span></div></div>')
    maint = (f'<div class="abs" style="inset:0">{motif(.06)}</div><div style="text-align:center;padding-top:230px"><img src="assets/symbole-negatif.png" style="height:70px;margin:0 auto">'
             f'<div style="font-size:30px;font-weight:800;margin-top:26px">Entracte</div><p class="syn" style="margin-top:10px">Yiroplay Movie est en maintenance jusqu’à 14 h (GMT). Merci de votre patience.</p></div>')
    d.page('15 · États', 'Erreurs <i>et maintenance</i>', (
        desk(e404, 64, 160, 0.48) + desk(maint, 800, 160, 0.48)
        + f'<div class="col" style="left:64px;top:640px;width:1470px;display:grid;grid-template-columns:repeat(4,1fr);gap:14px">'
        + f'<div class="toast er">{ic("circle-x")}<div><b>Erreur serveur</b><span>Un problème est survenu de notre côté. Réessayez dans un instant. (Code 500)</span></div></div>'
        + f'<div class="toast wa">{ic("globe")}<div><b>Indisponible dans votre pays</b><span>Droits de diffusion limités. Ajoutez à Ma liste.</span></div></div>'
        + f'<div class="toast wa">{ic("monitor")}<div><b>Navigateur non pris en charge</b><span>Mettez à jour Chrome, Safari, Firefox ou Edge.</span></div></div>'
        + f'<div class="toast in">{ic("refresh-cw")}<div><b>Nouvelle version disponible</b><span>Rechargez pour en profiter.</span></div></div></div>'))

    # ============================================================ 16. PARCOURS
    d.chapter('16', 'Parcours <i>utilisateurs</i>', 'Les enchaînements d’écrans que la démonstration permettra de tester de bout en bout.')

    def flow(steps):
        out = '<div class="flow">'
        for i, (a, b) in enumerate(steps):
            out += f'<div class="fstep"><div class="nb">ÉTAPE {i+1}</div><h5>{a}</h5><p>{b}</p></div>'
            if i < len(steps) - 1:
                out += '<div class="farrow"></div>'
        return out + '</div>'

    d.page('16 · Parcours', 'Découvrir, <i>s’inscrire</i>, regarder', (
        f'<div class="col" style="left:64px;right:64px;top:170px">{flow([("Accueil visiteur", "Parcourt le catalogue, regarde une bande-annonce."), ("Fiche", "« Créer un compte pour regarder »."), ("Inscription", "4 champs, ou compte de démonstration."), ("Lecture", "Publicité passable après 5 s (compte gratuit)."), ("Reprise", "« Reprendre la lecture » sur un autre appareil.")])}</div>'
        + mob(V.home_mob(False), 64, 360, 0.5) + mob(V.detail_mob(P('kribi'), 'prem_ok'), 360, 360, 0.5) + mob(V.signup_mob(False), 656, 360, 0.5)
        + desk(V.player_desk(ad=True), 900, 380, 0.28) + mob(V.home_mob(True), 1340, 360, 0.5)))

    d.page('16 · Parcours', 'Louer <i>et s’abonner</i>', (
        f'<div class="col" style="left:64px;right:64px;top:170px">{flow([("Fiche", "« Louer · 1 000 FCFA » ou « Passer à Premium »."), ("Formule", "Semaine, mois, an ; ou récapitulatif de location."), ("Mobile Money", "TMoney / Flooz, numéro fictif."), ("Validation", "Attente simulée, puis confirmation."), ("Accès", "Lecture immédiate ; location visible dans Mes locations.")])}</div>'
        + mob(V.detail_mob(P('douala'), 'need_loc'), 64, 360, 0.5) + desk(V.plans_desk(), 330, 380, 0.24) + mob(V.momo_mob(1), 720, 360, 0.5) + mob(V.momo_mob(2), 950, 360, 0.5) + mob(V.momo_mob(3), 1180, 360, 0.5) + mob(V.rentals_mob(), 1360, 360, 0.43)))

    d.page('16 · Parcours', 'Soumettre <i>et valider</i>, sur deux appareils', (
        f'<div class="col" style="left:64px;right:64px;top:170px">{flow([("Producteur · téléphone", "Soumet « Les Masques de Kara » (6 étapes)."), ("Statut « Soumise »", "Visible immédiatement dans Mes productions."), ("Admin · ordinateur", "Retrouve la soumission dans la file."), ("Décision", "Approuve, ou refuse avec motif."), ("Producteur", "Voit le nouveau statut et l’historique.")])}</div>'
        + mob(R.pro_dashboard_mob(), 64, 360, 0.5) + desk(R.admin_queue(), 330, 380, 0.4) + desk(R.admin_review(modal=True), 940, 380, 0.4)
        + f'<div class="col" style="left:330px;top:780px;font-size:12px;color:var(--t2)">{ic("refresh-cw", style="color:var(--green-l)")} Données partagées en temps réel grâce à la base de données de la démonstration (décision Q34).</div>'))

    d.page('16 · Parcours', 'Refus, correction <i>et publication</i>', (
        f'<div class="col" style="left:64px;right:64px;top:170px">{flow([("Refus notifié", "Notification et e-mail avec le motif."), ("Suivi", "Seul l’élément fautif est à reprendre."), ("Correction", "Nouvelle bande-annonce envoyée."), ("Resoumission", "Retour dans la file, historique complet."), ("Publication", "Approuvée puis publiée, visible des spectateurs.")])}</div>'
        + desk(R.pro_followup(), 64, 370, 0.42) + desk(R.pro_submit(2), 700, 370, 0.42) + mob(V.home_mob(True), 1340, 360, 0.5)))

    # ============================================================ 17. DÉMONSTRATION
    d.chapter('17', 'La <i>démonstration</i>', 'Ce que verront les personnes qui testeront Yiroplay Movie sur l’adresse Vercel publique.')
    acc = [('user', 'Spectateur gratuit', 'spectateur@demo.yiroplay', 'Gratuit avec publicité, Ma liste, location'), ('crown', 'Spectateur Premium', 'premium@demo.yiroplay', 'Sans publicité, −20 % sur les locations'), ('clapperboard', 'Producteur', 'producteur@demo.yiroplay', 'Lagune Films · 9 productions'), ('shield-check', 'Administrateur', 'admin@demo.yiroplay', 'Validation, catalogue, commercial, réinitialisation')]
    ac = ''.join(f'<div class="card-doc" style="padding:18px"><span style="font-size:24px;color:var(--ambre)">{ic(a)}</span><div style="font-size:16px;font-weight:800;margin:10px 0 4px">{b}</div><div style="font-size:12.5px;color:var(--t2);font-family:monospace">{c}</div><div class="note" style="margin-top:8px">{e}</div></div>' for a, b, c, e in acc)
    d.page('17 · Démonstration', 'Comptes, bandeau <i>et règles du jeu</i>', (
        f'<div class="col" style="left:64px;top:170px;width:700px"><div class="h-sec">Comptes de démonstration</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">{ac}</div>'
        f'<div class="note" style="margin-top:14px">Mot de passe commun documenté dans le guide d’utilisation. L’inscription simulée reste ouverte.</div></div>'
        f'<div class="col" style="left:820px;right:64px;top:170px"><div class="h-sec">Bandeau permanent</div><div class="app" style="width:716px;height:28px;border-radius:8px;overflow:hidden">{demo_bar()}</div>'
        f'<div style="display:flex;flex-direction:column;gap:10px;margin-top:24px">'
        + ''.join(f'<div class="do">{ic("circle-check")}<div>{x}</div></div>' for x in ['Adresse Vercel publique, <b>non indexée</b> par les moteurs de recherche', 'Données partagées entre appareils et <b>réinitialisables</b>', 'Pays simulé pour tester les restrictions géographiques', 'Prix, revenus et statistiques marqués « démonstration »'])
        + ''.join(f'<div class="dont">{ic("circle-x")}<div>{x}</div></div>' for x in ['Aucun paiement réel, aucune donnée bancaire', 'Aucune vidéo présentée comme une œuvre africaine si elle ne l’est pas'])
        + '</div></div>'))

    # ============================================================ ANNEXES
    tokens = [('Couleurs', '--orange #FF7A1A · --ambre #FF9A3D · --terre #C2410C · --green #3AAA35 · --green-l #7FD36B · --bg #0C0B12 · --bg2 #0F0D16 · --s2 #1D1A26 · --t1 #FBF7F0 · --t2 #C9C1B6 · --t3 #9A9186 · --red #E5484D'),
              ('Espacements', '4 · 8 · 12 · 16 · 20 · 24 · 32 · 48 · 64 px'), ('Rayons', 'badges 6 · champs 12 · cartes 14 · panneaux 16 · modales 22 · boutons et puces 999 (pilule)'),
              ('Ombres', 'cartes : 0 18px 40px -14px (teinte de l’affiche) · bouton principal : 0 8px 28px rgba(255,122,26,.40) · modales : 0 40px 100px rgba(0,0,0,.7)'),
              ('Typographie', 'Montserrat variable 300–900, italique · affiche 76/44 · titre 42/28 · rangée 19 · texte 15 · interface 13 · surtitre 12 +38 %'),
              ('Mouvement', 'durées 150 / 250 / 400 ms · courbe (0.2, 0.8, 0.2, 1) · fondu de couleur d’ambiance 600 ms · désactivé si « réduire les animations »'),
              ('Points de rupture', '480 · 768 · 1024 · 1440 · 1920 px'), ('Icônes', 'Lucide · trait 2 px · 20 px interface · 24 px lecteur')]
    d.toc.append(('A', 'Annexe · Jetons <i>de design</i>', len(d.pages) + 1))
    d.page('Annexe', 'Jetons <i>de design</i>', f'<div class="col" style="left:64px;right:64px;top:170px"><div class="card-doc" style="padding:8px 14px"><table class="tb" style="font-size:13.5px">'
           + ''.join(f'<tr><td style="width:200px"><b>{a}</b></td><td style="font-family:monospace;font-size:12.5px;line-height:1.6">{b}</td></tr>' for a, b in tokens) + '</table></div>'
           + '<div class="note" style="margin-top:16px">Ces valeurs alimenteront directement la configuration Tailwind CSS et les variables CSS du projet Next.js (phase 3).</div></div>')

    d.page('', None, (
        f'<div class="abs" style="inset:0;background:radial-gradient(50% 60% at 50% 45%,rgba(255,154,61,.35),rgba(107,31,58,.2) 50%,transparent 75%)"></div><div class="motif-bg" style="opacity:.05"></div>'
        f'<div class="col" style="left:0;right:0;top:250px;text-align:center"><img src="assets/logo-negatif.png" style="height:110px;margin:0 auto"><div style="font-size:20px;font-weight:600;letter-spacing:.55em;color:#3AAA35;margin-top:8px">MOVIE</div>'
        f'<div style="font-size:30px;font-weight:800;margin-top:50px">Prochaine étape : votre validation</div>'
        f'<div class="lede" style="max-width:820px;margin:16px auto 0">Après examen de cette présentation et du prototype interactif, et sur accord explicite, le développement de la démonstration Web pourra commencer (phase 3) : Next.js, TypeScript, Tailwind CSS, Motion, Lucide, Vercel.</div></div>'), foot=False)

"""Génère le prototype interactif (site statique) à partir des écrans de la présentation.
Usage : python3 build.py   → écrit screens.js et copie styles, polices et ressources."""
import json
import os
import shutil
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'presentation')
sys.path.insert(0, SRC)

import screens_viewer as V  # noqa: E402
import screens_pro as R  # noqa: E402
from data import BY  # noqa: E402

P = lambda i: BY[i]

# ------------------------------------------------------------------ registre des écrans
# id : (titre, groupe, {appareil: html}, liens propres à l'écran)
# appareil : desk (1440×900), tab (834×1194), mob (390×844), land (844×390)
S = {}


def add(id, title, group, desk=None, tab=None, mob=None, land=None, links=None, auto=None):
    v = {k: f() if callable(f) else f for k, f in (('desk', desk), ('tab', tab), ('mob', mob), ('land', land)) if f is not None}
    S[id] = dict(title=title, group=group, v=v, links=links or [], auto=auto)


# --- Spectateur
add('home_visitor', 'Accueil visiteur', 'Spectateur', lambda: V.home_desk(False), mob=lambda: V.home_mob(False),
    links=[('Créer un compte pour regarder', 'paywall'), ('Créer un compte gratuit', 'signup'), ('Créer un compte', 'signup'), ('Se connecter', 'login'), ('Bande-annonce', 'player')])
add('home', 'Accueil connecté', 'Spectateur', lambda: V.home_desk(True), lambda: V.home_tab(True), lambda: V.home_mob(True),
    links=[('Regarder', 'player'), ('Bande-annonce', 'player'), ('Ma liste', 'mylist'), ('Tout voir', 'catalogue'), ('Tout', 'history')])
add('home_rows', 'Accueil · suite (Top 10, collections)', 'Spectateur', V.home_desk_rows,
    links=[('COLLECTION', 'collection'), ('Collection', 'collection'), ('Toutes les collections', 'collection'), ('Voix de femmes', 'collection'), ('Contes et légendes', 'collection'), ('Lagos, Accra, Abidjan', 'collection'), ('Drame', 'catalogue'), ('Tous', 'catalogue')])
add('catalogue', 'Catalogue et filtres', 'Spectateur', V.catalogue_desk, mob=V.filters_mob,
    links=[('Voir 18 résultats', 'catalogue'), ('Réinitialiser', 'catalogue')])
add('search', 'Recherche', 'Spectateur', V.search_desk, mob=V.search_results_mob,
    links=[('Kuma', 'detail_kumasi'), ('Kwabena', 'detail_kumasi'), ('Ghana', 'explore'), ('Twi', 'explore')])
add('detail', 'Fiche film · Premium inclus', 'Spectateur', lambda: V.detail_desk(), mob=lambda: V.detail_mob(),
    links=[('Regarder', 'player'), ('Bande-annonce', 'player'), ('Ma liste', 'mylist')])
add('detail_kumasi', 'Fiche film · gratuit avec publicité', 'Spectateur', lambda: V.detail_desk(P('kumasi'), 'free_ads'), mob=lambda: V.detail_mob(P('kumasi'), 'prem_ok'),
    links=[('Regarder', 'player_ad'), ('Bande-annonce', 'player')])
add('detail_rent', 'Fiche film · location', 'Spectateur', lambda: V.detail_desk(P('douala'), 'need_loc'), mob=lambda: V.detail_mob(P('douala'), 'need_loc'),
    links=[('Louer', 'rent'), ('Bande-annonce', 'player')])
add('detail_either', 'Fiche film · Premium ou location', 'Spectateur', lambda: V.detail_desk(P('ancetres'), 'either'), mob=lambda: V.detail_mob(P('ancetres'), 'either'),
    links=[('Passer à Premium', 'plans'), ('Louer', 'rent'), ('Bande-annonce', 'player')])
add('series', 'Fiche série', 'Spectateur', V.series_desk, links=[('Reprendre', 'player'), ('Ma liste', 'mylist'), ('ou location', 'rent')])
add('explore', 'Explorer l’Afrique', 'Spectateur', V.explore_desk, mob=V.explore_mob,
    links=[('Togo', 'catalogue'), ('Nigeria', 'catalogue'), ('Ghana', 'catalogue'), ('Côte', 'catalogue'), ('Sénégal', 'catalogue'), ('Cameroun', 'catalogue'), ('Afrique du Sud', 'catalogue')])
add('collection', 'Collection « Voix de femmes »', 'Spectateur', V.collection_desk, links=[('Lecture aléatoire', 'player')])
add('mylist', 'Ma liste', 'Spectateur', mob=V.mylist_mob, links=[('Annuler', 'mylist')])
add('history', 'Reprendre / historique', 'Spectateur', mob=V.history_mob, links=[('Reprendre', 'player')])
add('rentals', 'Mes locations', 'Spectateur', mob=V.rentals_mob, links=[('Louer à nouveau', 'detail_rent'), ('Abonné Premium', 'plans')])
add('profile', 'Profil', 'Spectateur', mob=V.profile_mob,
    links=[('Mon abonnement', 'plans'), ('Mes locations', 'rentals'), ('Historique', 'history'), ('Notifications', 'notif'), ('Se déconnecter', 'home_visitor')])
add('notif', 'Notifications', 'Spectateur', mob=V.notif_mob, links=[('Nouveau : La Nuit', 'detail_either'), ('Location bientôt', 'rentals'), ('Nouvel épisode', 'series')])

# --- Lecteur
add('player', 'Lecteur vidéo', 'Lecteur', V.player_desk, land=V.player_mob_land, links=[('HD', 'player_panel'), ('Audio et sous-titres', 'player_panel')])
add('player_panel', 'Audio, sous-titres, qualité', 'Lecteur', lambda: V.player_desk(panel=True), links=[('Français', 'player'), ('Auto', 'player')])
add('player_ad', 'Coupure publicitaire', 'Lecteur', lambda: V.player_desk(ad=True), links=[('Passer la publicité', 'player'), ('Découvrir', 'plans')])
add('player_end', 'Fin de lecture', 'Lecteur', lambda: V.player_desk(end=True), links=[('Lecture dans', 'player'), ('Revoir', 'player')])
add('player_slow', 'Connexion lente', 'Lecteur', land=lambda: V.player_states_mob('slow'), links=[('Garder', 'player'), ('Économie', 'player')])
add('player_error', 'Erreur de lecture', 'Lecteur', land=lambda: V.player_states_mob('error'), links=[('Réessayer', 'player')])
add('player_expired', 'Location expirée', 'Lecteur', land=lambda: V.player_states_mob('expired'), links=[('Louer à nouveau', 'rent')])

# --- Accès et paiements
add('paywall', 'Visiteur : compte requis', 'Accès et paiements', V.paywall_desk,
    links=[('Créer un compte gratuit', 'signup'), ('Se connecter', 'login')])
add('plans', 'Formules Premium', 'Accès et paiements', V.plans_desk, mob=V.plans_mob, links=[('Choisir', 'momo1')])
add('rent', 'Location', 'Accès et paiements', V.rent_modal_desk, mob=V.rent_mob, links=[('Louer pour', 'momo1'), ('Annuler', 'detail_rent')])
add('momo1', 'Paiement · moyen de paiement', 'Accès et paiements', mob=lambda: V.momo_mob(1), links=[('Payer', 'momo2')])
add('momo2', 'Paiement · validation sur le téléphone', 'Accès et paiements', mob=lambda: V.momo_mob(2), links=[('Annuler', 'momo4')], auto=('momo3', 3500))
add('momo3', 'Paiement · confirmé', 'Accès et paiements', mob=lambda: V.momo_mob(3), links=[('Commencer à regarder', 'player')])
add('momo4', 'Paiement · refusé', 'Accès et paiements', mob=lambda: V.momo_mob(4), links=[('Réessayer', 'momo2'), ('Changer de moyen', 'momo1')])
add('geo', 'Indisponible dans le pays', 'Accès et paiements', V.geo_desk)

# --- Authentification
add('login', 'Connexion et comptes de démonstration', 'Authentification', V.login_desk, mob=V.login_mob,
    links=[('Entrer', ['home', 'home', 'pro_dash', 'admin_dash']), ('Se connecter', 'home'), ('Créer un compte', 'signup'), ('Espace producteur', 'signup_pro'), ('Mot de passe oublié', 'forgot1')])
add('signup', 'Inscription spectateur', 'Authentification', mob=lambda: V.signup_mob(False), links=[('Créer mon compte', 'home')])
add('signup_pro', 'Inscription producteur', 'Authentification', mob=lambda: V.signup_mob(True), links=[('Envoyer ma demande', 'pro_pending')])
add('forgot1', 'Mot de passe oublié', 'Authentification', mob=lambda: V.forgot_mob(1), links=[('Recevoir un code', 'forgot2')])
add('forgot2', 'Code de vérification', 'Authentification', mob=lambda: V.forgot_mob(2), links=[('Réinitialiser', 'login'), ('Modifier', 'forgot1')])

# --- Producteur
add('pro_dash', 'Tableau de bord producteur', 'Producteur', R.pro_dashboard, mob=R.pro_dashboard_mob,
    links=[('Soumettre une œuvre', 'pro_s0'), ('Atakpamé', 'pro_follow'), ('Voir', 'pro_follow')])
add('pro_list', 'Mes productions', 'Producteur', R.pro_productions, links=[('Corriger et resoumettre', 'pro_follow'), ('Continuer', 'pro_s0'), ('Voir', 'pro_dash'), ('Soumettre une œuvre', 'pro_s0')])
add('pro_s0', 'Soumission · 1. informations', 'Producteur', lambda: R.pro_submit(0), links=[('Continuer', 'pro_series'), ('Enregistrer et quitter', 'pro_list')])
add('pro_series', 'Soumission · 2. saisons et épisodes', 'Producteur', R.pro_series, links=[('Ajouter un épisode', 'pro_series')])
add('pro_s2', 'Soumission · 3. médias et envoi', 'Producteur', lambda: R.pro_submit(2), links=[('Continuer', 'pro_s3'), ('Précédent', 'pro_series')])
add('pro_s3', 'Soumission · 4. droits et territoires', 'Producteur', lambda: R.pro_submit(3), links=[('Continuer', 'pro_s4'), ('Précédent', 'pro_s2')])
add('pro_s4', 'Soumission · 5. conditions', 'Producteur', lambda: R.pro_submit(4), links=[('Continuer', 'pro_list'), ('Précédent', 'pro_s3')])
add('pro_follow', 'Suivi, refus et resoumission', 'Producteur', R.pro_followup, links=[('Corriger et resoumettre', 'pro_s2'), ('Mes productions', 'pro_list')])
add('pro_stats', 'Statistiques et revenus', 'Producteur', R.pro_stats)
add('pro_pending', 'Compte en attente de validation', 'Producteur', mob=R.pro_pending_mob, links=[('Découvrir le catalogue', 'home')])

# --- Administration
add('admin_dash', 'Tableau de bord admin', 'Administration', R.admin_dashboard, tab=R.admin_dashboard_tab, links=[('Examiner', 'admin_review'), ('Tout voir', 'admin_queue')])
add('admin_queue', 'File de validation', 'Administration', R.admin_queue, links=[('Reprendre', 'admin_review'), ('Examiner', 'admin_review'), ('Valider', 'admin_users'), ('Refuser', 'admin_users')])
add('admin_review', 'Examen d’une production', 'Administration', R.admin_review, links=[('Refuser', 'admin_refuse'), ('Approuver', 'admin_queue')])
add('admin_refuse', 'Refus avec motif', 'Administration', lambda: R.admin_review(modal=True), links=[('Refuser et notifier', 'pro_follow'), ('Annuler', 'admin_review')])
add('admin_catalog', 'Catalogue', 'Administration', R.admin_catalog, links=[('Ŋkɔ Ɖeka', 'admin_edit'), ('Ajouter une œuvre', 'admin_edit')])
add('admin_edit', 'Accès, prix et durées', 'Administration', R.admin_edit, links=[('Voir la fiche', 'detail_rent'), ('Enregistrer', 'admin_catalog')])
add('admin_users', 'Utilisateurs et producteurs', 'Administration', R.admin_users, links=[('Voir ses productions', 'pro_list')])
add('admin_commercial', 'Gestion commerciale', 'Administration', R.admin_commercial)
add('admin_ads', 'Campagnes publicitaires', 'Administration', R.admin_ads)
add('admin_settings', 'Territoires, taxonomie, démo', 'Administration', R.admin_settings, links=[('Réinitialiser la démo', 'home_visitor')])

# ------------------------------------------------------------------ liens communs, par espace
NAV_VIEWER = [('Accueil', 'home'), ('Films', 'catalogue'), ('Séries', 'series'), ('Documentaires', 'catalogue'), ('Explorer l’Afrique', 'explore'), ('Explorer', 'explore'),
              ('Recherche', 'search'), ('Profil', 'profile'), ('Pays simulé', 'geo'), ('Titre, acteur', 'search'), ('Rechercher', 'search')]
NAV_PRO = [('Tableau de bord', 'pro_dash'), ('Mes productions', 'pro_list'), ('Soumettre une œuvre', 'pro_s0'), ('Statistiques', 'pro_stats'), ('Revenus', 'pro_stats'),
           ('Productions', 'pro_list'), ('Soumettre', 'pro_s0'), ('Stats', 'pro_stats'), ('Accueil', 'pro_dash')]
NAV_ADMIN = [('Tableau de bord', 'admin_dash'), ('Validation', 'admin_queue'), ('Catalogue', 'admin_catalog'), ('Utilisateurs', 'admin_users'), ('Producteurs', 'admin_users'),
             ('Commercial', 'admin_commercial'), ('Publicité', 'admin_ads'), ('Territoires', 'admin_settings'), ('Paramètres', 'admin_settings')]
GROUP_NAV = {'Producteur': NAV_PRO, 'Administration': NAV_ADMIN}

# Parcours proposés dans la barre du prototype
FLOWS = [
    ('Découvrir et regarder', ['home_visitor', 'paywall', 'signup', 'home', 'detail', 'player', 'player_end']),
    ('Gratuit avec publicité', ['detail_kumasi', 'player_ad', 'player']),
    ('S’abonner (Mobile Money)', ['detail_either', 'plans', 'momo1', 'momo2', 'momo3']),
    ('Louer un film', ['detail_rent', 'rent', 'momo1', 'momo2', 'momo3', 'rentals']),
    ('Soumettre une œuvre', ['pro_dash', 'pro_s0', 'pro_series', 'pro_s2', 'pro_s3', 'pro_s4', 'pro_list']),
    ('Valider ou refuser', ['admin_dash', 'admin_queue', 'admin_review', 'admin_refuse', 'pro_follow', 'pro_s2']),
]


def main():
    for f in ('styles.css',):
        shutil.copy(os.path.join(SRC, f), os.path.join(HERE, f))
    for d in ('assets', 'fonts'):
        dst = os.path.join(HERE, d)
        if os.path.exists(dst):
            shutil.rmtree(dst)
        shutil.copytree(os.path.join(SRC, d), dst)
    data = dict(screens=S, groupNav=GROUP_NAV, viewerNav=NAV_VIEWER, flows=FLOWS, start='home_visitor')
    with open(os.path.join(HERE, 'screens.js'), 'w') as fh:
        fh.write('// Généré par build.py — ne pas modifier à la main.\nwindow.PROTO = ' + json.dumps(data, ensure_ascii=False) + ';\n')
    nv = sum(len(s['v']) for s in S.values())
    print(f'{len(S)} écrans, {nv} variantes · {os.path.getsize(os.path.join(HERE, "screens.js")) / 1e6:.1f} Mo')


main()

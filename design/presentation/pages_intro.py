"""Chapitres 0 à 8 : ouverture, concept, direction artistique, marque, couleurs, typographie, images, composants, grilles."""
from lib import ic, play_ic, art, poster, land, desk, tab, mob, motif, ACC
from data import BY, CATALOG, PRICES, fcfa, N_WORKS, N_SERIES, LANGS, GENRES
import screens_viewer as V

P = lambda i: BY[i]
G = '<i>'


def cover(d):
    posters = ''.join(f'<div style="transform:rotate({r}deg) translateY({t}px);margin-left:-8px">{poster(P(i), w, badges=False, fs=int(w*0.092))}</div>'
                      for i, r, t, w in [('harmattan', -6, 30, 180), ('bobines', 1, 0, 230), ('omooba', 7, 24, 190), ('nko', 13, 70, 165)])
    d.page('', None, (
        f'<div class="abs" style="position:absolute;inset:0;background:radial-gradient(55% 70% at 78% 40%,rgba(255,154,61,.45),rgba(194,65,12,.25) 35%,rgba(107,31,58,.2) 60%,transparent 75%)"></div>'
        f'<div class="motif-bg" style="opacity:.05"></div>'
        f'<div class="col" style="left:96px;top:110px;width:640px">'
        f'<img src="assets/logo-negatif.png" style="height:120px"><div style="display:flex;justify-content:flex-end;width:250px;margin-top:6px"><span style="font-size:22px;font-weight:600;letter-spacing:.55em;color:#3AAA35">MOVIE</span></div>'
        f'<div style="font-size:14px;font-weight:800;letter-spacing:.24em;color:var(--t3);text-transform:uppercase;margin-top:70px">Présentation de la plateforme</div>'
        f'<div style="font-size:54px;font-weight:900;letter-spacing:-.025em;line-height:1.04;margin-top:14px">La maison numérique<br>du <i style="font-weight:800;color:#5BD455">cinéma africain</i></div>'
        f'<div style="font-size:15px;color:var(--t2);margin-top:26px;line-height:1.7">Direction artistique · Système de design · Interfaces spectateur, producteur et administration<br>Smartphone, tablette et ordinateur · Parcours et prototype</div>'
        f'<div style="display:flex;gap:30px;margin-top:40px;font-size:12px;color:var(--t3)"><div><b style="display:block;color:var(--t1);font-size:13px">Version</b>1.0 — Décembre 2026</div><div><b style="display:block;color:var(--t1);font-size:13px">Phase</b>Conception UI/UX</div><div><b style="display:block;color:var(--t1);font-size:13px">Statut</b>Soumis à validation</div></div></div>'
        f'<div class="col" style="left:820px;top:190px;display:flex">{posters}</div>'), foot=False)


def toc(d, entries):
    left = entries[:9]
    right = entries[9:]
    def col(es):
        return ''.join(f'<div style="display:flex;align-items:baseline;gap:16px;padding:12px 0;border-bottom:1px solid var(--line)"><span style="font-size:13px;font-weight:800;color:var(--green);width:28px">{n}</span>'
                       f'<span style="font-size:17px;font-weight:600">{t}</span><span style="margin-left:auto;font-size:13px;color:var(--t3);font-weight:700">p. {p}</span></div>' for n, t, p in es)
    d.page('Sommaire', 'Ce que contient <i>ce document</i>', (
        f'<div class="col" style="left:64px;top:170px;width:700px">{col(left)}</div><div class="col" style="left:836px;top:170px;width:700px">{col(right)}</div>'))


def guide(d):
    items = [('monitor', 'Trois formats', 'Les écrans majeurs sont présentés sur ordinateur (1440 px), tablette (834 px) et smartphone (390 px). Les étiquettes <span class="fmt"><span class="on">Ordinateur</span></span> indiquent le format montré.'),
             ('sparkles', 'Bandeau de démonstration', 'Chaque écran de l’application porte le bandeau orange « Version de démonstration » et le sélecteur de pays simulé, comme dans la future démo publique.'),
             ('image', 'Affiches provisoires', 'Les affiches sont des compositions graphiques abstraites, en attendant les visuels définitifs (IA ou photographies libres, à décider en phase 3).'),
             ('info', 'Contenus fictifs', f'Les {N_WORKS} œuvres, les personnes, les prix et les statistiques sont inventés. Les montants sont en FCFA et marqués « démonstration ».'),
             ('circle-play', 'Annotations', 'Les pastilles orange numérotées sur les écrans renvoient aux explications de la colonne de gauche.'),
             ('layers', 'Référence de développement', 'Couleurs, tailles et composants décrits ici serviront directement au développement de la démonstration (phase 3).')]
    cards = ''.join(f'<div class="card-doc" style="height:200px"><span class="ibtn" style="color:var(--ambre);border-color:rgba(255,122,26,.4);width:44px;height:44px;font-size:20px">{ic(a)}</span>'
                    f'<div style="font-size:17px;font-weight:700;margin:16px 0 8px">{b}</div><div class="note">{c}</div></div>' for a, b, c in items)
    d.page('Mode d’emploi', 'Comment lire <i>cette présentation</i>', f'<div class="col" style="left:64px;right:64px;top:180px;display:grid;grid-template-columns:repeat(3,1fr);gap:20px">{cards}</div>')


# ------------------------------------------------------------------ 1. Concept
def concept(d):
    d.chapter('01', 'Le <i>concept</i>', 'Pourquoi Yiroplay Movie, pour qui, et comment la plateforme crée de la valeur pour les spectateurs comme pour les ayants droit.')
    pr = [('compass', 'La découverte', 'Rendre visibles des œuvres africaines souvent introuvables après leur diffusion : par pays, par langue, par collection éditoriale.'),
          ('circle-play', 'L’expérience', 'Une navigation fluide et un visionnage confortable, même sur un smartphone d’entrée de gamme et une connexion 3G/4G.'),
          ('coins', 'La valorisation', 'Un canal de diffusion et de revenus durable pour les producteurs, réalisateurs et détenteurs de droits.')]
    cards = ''.join(f'<div class="card-doc" style="height:270px"><div style="font-size:12px;font-weight:800;color:var(--green);letter-spacing:.2em">0{i+1}</div>'
                    f'<span style="font-size:34px;color:var(--ambre);display:block;margin:18px 0 14px">{ic(a)}</span><div style="font-size:22px;font-weight:800">{b}</div><div class="note" style="margin-top:10px;font-size:13.5px">{c}</div></div>' for i, (a, b, c) in enumerate(pr))
    d.page('01 · Le concept', 'La vitrine numérique <i>du cinéma africain</i>', (
        f'<div class="col" style="left:64px;top:170px;width:560px"><div class="lede">Beaucoup de productions africaines passent à la télévision ou en salle, puis <b>deviennent difficiles à voir</b>. Leurs producteurs manquent de moyens pour prolonger leur vie commerciale.'
        f'<br><br>Yiroplay Movie <b>centralise ces œuvres</b> — films, séries, courts-métrages, documentaires, productions indépendantes et originales — et les rend accessibles <b>sur smartphone, tablette et ordinateur</b>, au public du continent comme à la diaspora.</div>'
        f'<div style="display:flex;gap:30px;margin-top:34px">' + ''.join(f'<div><div style="font-size:40px;font-weight:900;letter-spacing:-.02em">{a}</div><div style="font-size:12px;color:var(--t3);margin-top:2px">{b}</div></div>' for a, b in [('7', 'pays dans la démo'), ('10', 'langues'), (str(N_WORKS), 'œuvres fictives')]) + '</div></div>'
        f'<div class="col" style="left:680px;right:64px;top:170px;display:grid;grid-template-columns:repeat(3,1fr);gap:18px">{cards}</div>'
        f'<div class="col" style="left:680px;right:64px;top:480px"><div class="h-sec">Trois principes d’expérience</div><div class="note">Chaque décision de conception de ce document sert au moins l’un de ces trois principes.</div></div>'))

    spaces = [('user', 'Spectateurs', 'Découvrent, recherchent, regardent, louent, s’abonnent, gèrent Ma liste et reprennent leur lecture.', ['Catalogue et recherche', 'Fiches et bandes-annonces', 'Lecture gratuite, Premium ou location', 'Ma liste, historique, locations', 'Profil, langues, notifications']),
              ('clapperboard', 'Producteurs et ayants droit', 'Soumettent leurs œuvres, suivent leur validation, consultent statistiques et revenus estimés.', ['Inscription validée par Yiroplay', 'Soumission film / série par étapes', 'Droits et territoires', 'Suivi, motif de refus, resoumission', 'Statistiques et revenus']),
              ('shield-check', 'Administration Yiroplay', 'Contrôle les contenus, les comptes, l’offre commerciale, la publicité et les règles de diffusion.', ['File de validation', 'Catalogue, saisons, médias', 'Utilisateurs et producteurs', 'Tarifs, abonnements, campagnes', 'Territoires, taxonomie, réinitialisation'])]
    cards = ''.join(f'<div class="card-doc" style="padding:28px"><span class="ibtn" style="width:52px;height:52px;font-size:24px;color:{c}">{ic(a)}</span><div style="font-size:24px;font-weight:800;margin:18px 0 8px">{b}</div>'
                    f'<div class="note" style="font-size:13.5px;min-height:62px">{t}</div><div style="height:1px;background:var(--line);margin:16px 0"></div>'
                    + ''.join(f'<div style="display:flex;gap:10px;font-size:13px;color:var(--t2);margin-bottom:9px">{ic("check", style="color:var(--green-l)")}{x}</div>' for x in li) + '</div>'
                    for (a, b, t, li), c in zip(spaces, ['var(--ambre)', 'var(--green-l)', '#A9B6FF']))
    d.page('01 · Le concept', 'Trois espaces, <i>une seule identité</i>', (
        f'<div class="col" style="left:64px;right:64px;top:170px"><div class="lede" style="max-width:900px">Les trois espaces partagent le même univers visuel sombre, la même typographie et les mêmes composants. Ils se distinguent par leur <b>navigation</b> : barre supérieure pour les spectateurs, barre latérale pour les tableaux de bord professionnels.</div></div>'
        f'<div class="col" style="left:64px;right:64px;top:270px;display:grid;grid-template-columns:repeat(3,1fr);gap:20px">{cards}</div>'))

    rows = [('Gratuit', 'Lecture <b>avec publicité</b>', 'Lecture <b>sans publicité</b>', '—'),
            ('Premium', '« Passer à Premium »', '<b>Inclus</b>', '—'),
            ('Location uniquement', '« Louer » (prix plein)', '« Louer » (<b>−20 %</b>)', '<b>Accès temporaire</b>'),
            ('Premium ou location', '« Passer à Premium » ou « Louer »', '<b>Inclus</b>', '<b>Accès temporaire</b>')]
    tb = ''.join(f'<tr><td>{ACC[["free","prem","loc","premloc"][i]]} <b style="margin-left:8px">{a}</b></td><td>{b}</td><td>{c}</td><td>{e}</td></tr>' for i, (a, b, c, e) in enumerate(rows))
    mods = [('megaphone', 'Gratuit avec publicité', 'Une partie du catalogue, pour les comptes gratuits. Pré-roll et coupures mesurées, passables après 5 s.'),
            ('crown', 'Premium', f'Hebdomadaire {fcfa(PRICES["week"])}, mensuel {fcfa(PRICES["month"])}, annuel {fcfa(PRICES["year"])}. Sans publicité, HD, exclusivités, −20 % sur les locations.'),
            ('ticket', 'Location', '30 jours pour commencer, puis 48 h après le premier lancement — deux durées configurables par œuvre.')]
    mc = ''.join(f'<div class="card-doc" style="padding:20px"><span style="font-size:24px;color:var(--ambre)">{ic(a)}</span><div style="font-size:17px;font-weight:800;margin:10px 0 6px">{b}</div><div class="note">{c}</div></div>' for a, b, c in mods)
    d.page('01 · Le concept', 'Un modèle <i>hybride</i> et ses règles d’accès', (
        f'<div class="col" style="left:64px;top:170px;width:470px;display:flex;flex-direction:column;gap:14px">{mc}<div class="note" style="margin-top:4px">Prix de démonstration en FCFA (XOF). Le mode d’accès est <b>configurable pour chaque production</b>, selon les droits et accords conclus avec le producteur.</div></div>'
        f'<div class="col" style="left:580px;right:64px;top:170px"><div class="card-doc" style="padding:8px 12px"><table class="tb" style="font-size:13.5px"><tr><th>Mode d’accès de l’œuvre</th><th>Compte gratuit</th><th>Abonné Premium</th><th>Location active</th></tr>{tb}</table></div>'
        f'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:20px">'
        f'<div class="do">{ic("globe")}<div><b>Territoire</b><br>Une œuvre hors de ses territoires autorisés est affichée « indisponible dans votre pays ».</div></div>'
        f'<div class="do">{ic("user")}<div><b>Compte requis</b><br>Visiteurs : catalogue et bandes-annonces libres, lecture après inscription gratuite.</div></div>'
        f'<div class="do">{ic("ban")}<div><b>Jamais de publicité</b><br>pendant la lecture pour un abonné Premium.</div></div></div>'
        f'<div class="note" style="margin-top:20px">Les boutons de la fiche d’une œuvre sont calculés à partir de cette matrice (voir chapitre 9, « Les actions selon les droits »).</div></div>'))

    sim = ['Inscription et connexion (comptes de démonstration prêts à l’emploi)', 'Catalogue, recherche, fiches, bandes-annonces', 'Lecture de vidéos libres de droits, reprise de lecture', 'Ma liste, réactions J’aime / J’adore, historique', 'Location et abonnement (paiements simulés TMoney, Flooz, carte)', 'Espace producteur et soumission (envoi vidéo simulé)', 'Administration : validation ou refus avec motif', 'Restrictions géographiques via un pays simulé']
    lim = ['Aucun paiement réel, aucune donnée bancaire collectée', 'Aucun reversement réel aux producteurs', 'Pas de protection vidéo complète (DRM) revendiquée', 'Statistiques et revenus : estimations fictives', 'Aucun film commercial sans autorisation']
    d.page('01 · Le concept', 'Le périmètre de <i>la démonstration</i>', (
        f'<div class="col" style="left:64px;top:170px;width:560px"><div class="lede">La première version est une <b>démonstration Web fonctionnelle</b>, publique, non indexée par les moteurs de recherche. Les données sont <b>partagées entre appareils</b> : un producteur soumet depuis son téléphone, l’administrateur valide depuis son ordinateur, le producteur voit le nouveau statut.</div>'
        f'<div class="card-doc" style="margin-top:28px;display:flex;gap:16px;align-items:center"><span style="font-size:28px;color:var(--ambre)">{ic("refresh-cw")}</span><div class="note"><b>Réinitialisation</b> : l’administration peut remettre la démo dans son état initial (catalogue et comptes de démonstration).</div></div></div>'
        f'<div class="col" style="left:680px;top:170px;width:400px"><div class="h-sec" style="color:var(--green-l)">Simulé et testable</div>' + ''.join(f'<div class="do" style="margin-bottom:8px;padding:10px 14px">{ic("circle-check")}{x}</div>' for x in sim) + '</div>'
        f'<div class="col" style="left:1110px;right:64px;top:170px"><div class="h-sec" style="color:#FF8A8D">Volontairement exclu</div>' + ''.join(f'<div class="dont" style="margin-bottom:8px;padding:10px 14px">{ic("circle-x")}{x}</div>' for x in lim) + '</div>'))


# ------------------------------------------------------------------ 2. Direction artistique
def direction(d):
    d.chapter('02', 'Direction <i>artistique</i>', 'Piste « Crépuscule », retenue le 21 décembre 2026 : chaleureuse, vivante, immersive — une identité qui n’emprunte rien aux grandes plateformes existantes.')
    w = P('bobines')
    d.page('02 · Direction artistique', '« Crépuscule » : <i>chaque film colore la page</i>', (
        desk(V.home_desk(True), 600, 150, 0.66)
        + f'<div class="col" style="left:64px;top:170px;width:480px"><div class="lede">L’heure du crépuscule, quand la lumière devient chaude et que la ville s’allume : c’est l’ambiance de Yiroplay Movie. L’interface est sombre, mais <b>jamais plate</b> : la couleur de l’affiche mise en avant baigne l’arrière-plan, les surfaces ont de la profondeur, le motif de la marque affleure.</div>'
        f'<ul class="notes" style="margin-top:28px"><li><span class="pin">1</span><div><b>Couleur d’ambiance</b> — teinte extraite de l’affiche vedette, diffusée en halo derrière l’interface ; elle change en douceur d’un film à l’autre.</div></li>'
        f'<li><span class="pin">2</span><div><b>Barre de navigation en verre</b> — toujours lisible, quelle que soit l’image derrière.</div></li>'
        f'<li><span class="pin">3</span><div><b>Motif Yiroplay en filigrane</b> — 3 à 4 % d’opacité, sur les zones calmes.</div></li>'
        f'<li><span class="pin">4</span><div><b>Orange lumineux pour l’action</b>, vert pour la marque et les mots signature.</div></li></ul></div>'
        f'<span class="pin abs" style="left:1240px;top:240px">1</span><span class="pin abs" style="left:880px;top:196px">2</span><span class="pin abs" style="left:1300px;top:600px">3</span><span class="pin abs" style="left:640px;top:520px">4</span>'))

    dos = ['Laisser les affiches porter la couleur', 'Un seul bouton orange plein par zone d’action', 'Grands titres très gras, surtitres espacés', 'Motif de marque discret, sur les zones calmes', 'Mouvements doux : fondus de couleur, parallaxe légère', 'Texte toujours lisible : contraste ≥ 4,5:1']
    donts = ['Copier la grille ou les codes d’une autre plateforme', 'Aplats orange et vert côte à côte', 'Motif derrière un texte long', 'Texte blanc sur bouton orange ou vert', 'Animations qui retardent l’accès au contenu', 'Information portée par la seule couleur']
    d.page('02 · Direction artistique', 'Principes, à faire <i>et à éviter</i>', (
        f'<div class="col" style="left:64px;top:170px;width:470px">'
        + ''.join(f'<div style="margin-bottom:22px"><div style="font-size:18px;font-weight:800">{a}</div><div class="note" style="margin-top:6px;font-size:13.5px">{b}</div></div>' for a, b in [
            ('Le film est la lumière', 'L’interface s’efface au profit des images. Les surfaces sont translucides et prennent la teinte de l’œuvre.'),
            ('Africain contemporain, sans folklore', 'Pas de clichés décoratifs : la personnalité vient des récits, des langues, des visages et du motif de la marque.'),
            ('Éditorial avant algorithmique', 'Collections signées, mises en avant par pays et par langue, fiches qui racontent le contexte des œuvres.'),
            ('Frugal par conception', 'Images adaptées à l’écran, effets désactivés sur les appareils modestes et si l’utilisateur réduit les animations.')])
        + '</div>'
        f'<div class="col" style="left:600px;top:170px;width:450px"><div class="h-sec" style="color:var(--green-l)">À faire</div>' + ''.join(f'<div class="do" style="margin-bottom:10px">{ic("circle-check")}{x}</div>' for x in dos) + '</div>'
        f'<div class="col" style="left:1086px;right:64px;top:170px"><div class="h-sec" style="color:#FF8A8D">À éviter</div>' + ''.join(f'<div class="dont" style="margin-bottom:10px">{ic("circle-x")}{x}</div>' for x in donts) + '</div>'))


# ------------------------------------------------------------------ 3. Marque
def brand(d):
    d.chapter('03', 'La marque <i>à l’écran</i>', 'Logo officiel YiroPlay, signature « MOVIE » et icône : les règles d’usage dans l’application.')
    d.page('03 · Marque', 'Logo et <i>signature « MOVIE »</i>', (
        f'<div class="col" style="left:64px;top:170px;width:440px"><div class="lede">Le logo officiel n’est <b>jamais modifié</b>. « MOVIE » est une signature secondaire placée à côté, en Montserrat. Sur fond sombre, le gris du mot « Play » passe en blanc (variante négative, formes inchangées).</div>'
        f'<div class="note" style="margin-top:22px">Les trois compositions ont été validées le 21/12/2026, chacune pour un usage. Faute de fichiers vectoriels, les PNG haute définition officiels sont utilisés ; un SVG fourni par le designer de la marque sera préféré dès qu’il existera.</div></div>'
        f'<div class="col" style="left:560px;right:64px;top:170px;display:grid;grid-template-columns:1fr 1fr;gap:18px">'
        f'<div class="card-doc" style="height:250px;position:relative"><div class="h-sec">1 · Latérale</div><div style="display:flex;align-items:center;gap:22px;margin-top:40px"><img src="assets/logo-negatif.png" style="height:84px"><span style="width:1px;height:56px;background:rgba(255,255,255,.35)"></span><span style="font-size:22px;font-weight:300;letter-spacing:.42em">MOVIE</span></div><div class="note abs" style="left:24px;bottom:20px">En-têtes ordinateur, connexion, documents</div></div>'
        f'<div class="card-doc" style="height:250px;position:relative"><div class="h-sec">2 · Souscrite</div><div style="margin:26px 0 0 60px;width:260px"><img src="assets/logo-negatif.png" style="height:96px"><div style="text-align:right;font-size:18px;font-weight:600;letter-spacing:.55em;color:var(--green);margin-top:4px">MOVIE</div></div><div class="note abs" style="left:24px;bottom:20px">Accueil public, écran de démarrage, promotion</div></div>'
        f'<div class="card-doc" style="height:250px;position:relative"><div class="h-sec">3 · Compacte</div><div style="display:flex;align-items:center;gap:14px;margin-top:50px"><img src="assets/symbole-negatif.png" style="height:70px"><span style="font-size:20px;font-weight:600;letter-spacing:.32em">MOVIE</span></div><div class="note abs" style="left:24px;bottom:20px">Navigation smartphone (moins de 480 px)</div></div>'
        f'<div class="card-doc" style="height:250px;position:relative"><div class="h-sec">Icône d’application</div><div style="display:flex;gap:22px;align-items:flex-end;margin-top:30px">'
        + ''.join(f'<div style="width:{s}px;height:{s}px;border-radius:{s*0.23:.0f}px;background:#0E0E0D;border:1px solid rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center"><img src="assets/symbole-negatif.png" style="height:{s*0.6:.0f}px;margin-left:{s*0.04:.0f}px"></div>' for s in [110, 72, 44, 28])
        + f'</div><div class="note abs" style="left:24px;bottom:20px">Symbole sur fond sombre (retenu) · 1024 → 16 px</div></div></div>'))

    d.page('03 · Marque', 'Règles <i>d’usage</i>', (
        f'<div class="col" style="left:64px;top:170px;width:700px"><div class="card-doc" style="height:330px;position:relative;display:flex;align-items:center;justify-content:center">'
        f'<div style="position:relative;padding:44px 52px;border:1.5px dashed rgba(255,154,61,.55)"><img src="assets/logo-negatif.png" style="height:110px">'
        f'<span class="abs" style="left:-1px;top:-1px;width:44px;height:44px;background:rgba(255,154,61,.12)"></span><span class="abs" style="right:-1px;bottom:-1px;width:44px;height:44px;background:rgba(255,154,61,.12)"></span>'
        f'<span class="abs" style="left:6px;top:12px;font-size:11px;color:var(--ambre);font-weight:700">x</span></div>'
        f'<div class="note abs" style="left:24px;bottom:18px">Zone de protection : <b>x</b> = hauteur du « P » de « Play », sur les quatre côtés.</div></div>'
        f'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:18px">'
        + ''.join(f'<div class="card-doc" style="padding:16px"><div style="font-size:26px;font-weight:900">{a}</div><div class="note">{b}</div></div>' for a, b in [('120 px', 'Largeur minimale du logo complet'), ('24 px', 'Hauteur minimale du symbole seul'), ('16 px', 'Favicon : symbole simplifié, fond sombre')])
        + '</div></div>'
        f'<div class="col" style="left:820px;right:64px;top:170px"><div class="h-sec" style="color:#FF8A8D">Interdits</div>'
        + ''.join(f'<div class="dont" style="margin-bottom:10px">{ic("circle-x")}<div>{x}</div></div>' for x in [
            'Déformer, incliner, étirer ou recadrer le logo', 'Changer les couleurs officielles (seul le passage gris → blanc est autorisé sur fond sombre)', 'Placer le logo bicolore sur un fond sombre sans la variante négative', 'Intégrer « MOVIE » à l’intérieur du logo ou l’écrire en orange', 'Poser le logo sur une zone chargée d’une affiche sans voile sombre', 'Recréer le symbole à la main ou avec une autre police'])
        + '</div>'))


# ------------------------------------------------------------------ 4. Couleurs
def colors(d):
    d.chapter('04', '<i>Couleurs</i>', 'Une palette à rôles uniques : le vert signe, l’orange agit, les surfaces profondes laissent parler les images.')
    sw = [('#0C0B12', 'Nuit', 'Fond de page', '#C9C1B6'), ('#0F0D16', 'Nuit 2', 'Fond des écrans', '#C9C1B6'), ('#1D1A26', 'Surface', 'Panneaux, modales', '#C9C1B6'), ('rgba(255,255,255,.05)', 'Verre', 'Cartes translucides', '#C9C1B6'),
          ('#3AAA35', 'Vert Yiro', 'Marque, Premium, progression', '#0B0B0A'), ('#7FD36B', 'Vert lumière', 'Dégradés, texte vert', '#0B0B0A'), ('#FF7A1A', 'Braise', 'Action principale, focus', '#0B0B0A'), ('#FF9A3D', 'Ambre', 'Survol, accents, alertes douces', '#0B0B0A'),
          ('#C2410C', 'Terre cuite', 'Location, état pressé', '#FFFFFF'), ('#FBF7F0', 'Ivoire', 'Texte principal', '#0B0B0A'), ('#C9C1B6', 'Sable', 'Texte secondaire', '#0B0B0A'), ('#9A9186', 'Taupe', 'Texte tertiaire', '#0B0B0A')]
    cells = ''.join(f'<div class="swatch"><div class="c" style="background:{c};color:{fg};height:96px">{n}</div><div class="t"><b>{c if c.startswith("#") else "blanc 5 %"}</b>{u}</div></div>' for c, n, u, fg in sw)
    d.page('04 · Couleurs', 'Palette et <i>rôles</i>', (
        f'<div class="col" style="left:64px;top:170px;width:380px"><div class="lede">Chaque couleur a <b>un rôle unique</b>. Le vert officiel <b>#3AAA35</b> signe la marque et les états positifs ; l’orange <b>Braise</b> désigne ce sur quoi on peut agir.</div>'
        f'<div style="margin-top:24px" class="kv"><b>Vert</b><span>Logo, badge Premium, progression, confirmations, mots signature</span><b>Orange</b><span>Bouton principal, onglet actif, focus clavier, sélection</span><b>Terre cuite</b><span>Tout ce qui concerne la location</span><b>Rouge</b><span>Erreurs uniquement (#E5484D)</span></div></div>'
        f'<div class="col" style="left:490px;right:64px;top:170px;display:grid;grid-template-columns:repeat(4,1fr);gap:14px">{cells}</div>'))

    pairs = [('#0B0B0A', '#FF7A1A', 'Texte noir sur Braise', '7,6:1', True), ('#FFFFFF', '#FF7A1A', 'Texte blanc sur Braise', '2,6:1', False), ('#0B0B0A', '#3AAA35', 'Texte noir sur vert', '6,6:1', True), ('#FFFFFF', '#3AAA35', 'Texte blanc sur vert', '3,0:1', False),
             ('#FFFFFF', '#C2410C', 'Texte blanc sur Terre cuite', '5,2:1', True), ('#FBF7F0', '#0F0D16', 'Ivoire sur Nuit', '17,6:1', True), ('#9A9186', '#0F0D16', 'Taupe sur Nuit', '6,2:1', True), ('#FF7A1A', '#0F0D16', 'Braise sur Nuit', '7,3:1', True)]
    pc = ''.join(f'<div class="card-doc" style="padding:0;overflow:hidden"><div style="background:{b};color:{f};height:90px;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:800">Regarder</div>'
                 f'<div style="padding:12px 16px;display:flex;align-items:center;gap:10px"><div style="flex:1"><b style="font-size:13px">{t}</b><div style="font-size:12px;color:var(--t3)">Contraste {r}</div></div>'
                 f'<span style="font-size:22px;color:{"var(--green-l)" if ok else "#FF8A8D"}">{ic("circle-check" if ok else "circle-x")}</span></div></div>' for f, b, t, r, ok in pairs)
    d.page('04 · Couleurs', 'Contrastes <i>mesurés</i> et accessibilité', (
        f'<div class="col" style="left:64px;top:170px;width:400px"><div class="lede">La couleur du texte posé sur un bouton est choisie <b>d’après le contraste mesuré</b> (norme WCAG 2.2, seuil 4,5:1) : <b>noir</b> sur Braise et sur vert, <b>blanc</b> sur Terre cuite.</div>'
        f'<div class="card-doc" style="margin-top:24px"><div style="display:flex;gap:10px;align-items:center;font-weight:700">{ic("eye", style="color:var(--ambre);font-size:20px")}Daltonisme</div><div class="note" style="margin-top:8px">Le vert et l’orange ont presque la même luminosité (1,1:1) et peuvent être confondus. <b>Aucune information n’est portée par la seule couleur</b> : chaque badge porte un mot (« Premium », « Location », « Gratuit ») et chaque état une icône.</div></div></div>'
        f'<div class="col" style="left:520px;right:64px;top:170px;display:grid;grid-template-columns:repeat(4,1fr);gap:16px">{pc}</div>'))


# ------------------------------------------------------------------ 5. Typographie
def typo(d):
    d.chapter('05', '<i>Typographie</i>', 'Montserrat, la police sur laquelle est construit le logotype YiroPlay, du Light au Black.')
    scale = [('Affiche', 'Black 900 · 76 / 44 px', 900, 64, 'Les Bobines de Lomé'), ('Titre 1', 'ExtraBold 800 · 42 / 28 px', 800, 40, 'Explorer l’Afrique'), ('Titre 2', 'Bold 700 · 26 / 20 px', 700, 26, 'Reprendre la lecture'),
             ('Accent', 'ExtraBold Italique 800', 800, 30, '<i style="color:#5BD455">de Lomé</i>'),
             ('Surtitre', 'Light 300 · capitales · +38 %', 300, 13, '<span style="letter-spacing:.38em">TOGO · 2026 · DRAME</span>'), ('Texte', 'Regular 400 · 15 / 14 px · interligne 1,6', 400, 15, 'Une jeune monteuse retrouve les bobines oubliées de son grand-père.'),
             ('Interface', 'SemiBold 600 · 13 px', 600, 13, '1 h 52 · 13+ · HD · Sous-titres FR · EN'), ('Bouton', 'Bold 700 · 15 px', 700, 15, 'Regarder')]
    rows = ''.join(f'<div style="display:flex;align-items:center;gap:24px;padding:12px 0;border-bottom:1px solid var(--line)"><div style="width:220px;flex:none"><b style="font-size:13px">{a}</b><div style="font-size:11.5px;color:var(--t3)">{b}</div></div>'
                   f'<div style="font-weight:{w};font-size:{s}px;line-height:1.1;letter-spacing:{"-.02em" if s > 30 else "0"}">{t}</div></div>' for a, b, w, s, t in scale)
    d.page('05 · Typographie', 'Échelle <i>typographique</i>', (
        f'<div class="col" style="left:64px;top:170px;width:360px"><div class="lede">Une seule famille, chargée une fois (fichier variable) : <b>performances</b> et <b>cohérence</b> avec le logotype. Les tailles s’adaptent à l’écran (ordinateur / smartphone).</div>'
        f'<div class="note" style="margin-top:20px">Lignes de texte limitées à environ <b>65 caractères</b> ; interligne généreux car Montserrat est une police large.</div></div>'
        f'<div class="col" style="left:470px;right:64px;top:150px">{rows}</div>'))
    samples = [('Éwé', 'Ŋkɔ Ɖeka', 'Ɖ ɖ Ɛ ɛ Ƒ ƒ Ɣ ɣ Ŋ ŋ Ɔ ɔ Ʋ ʋ'), ('Yoruba', 'Ọmọ Ọba', 'Ẹ ẹ Ọ ọ Ṣ ṣ · à á'), ('Haoussa', 'Ƙasar Mu', 'Ɓ ɓ Ɗ ɗ Ƙ ƙ Ƴ ƴ'), ('Wolof', 'Ñaari Ŋoon', 'Ñ ñ Ŋ ŋ Ë ë'), ('Twi', 'Ɔdɔ Nnwom', 'Ɛ ɛ Ɔ ɔ'), ('Bambara', 'Ɲɔgɔn', 'Ɛ ɛ Ɔ ɔ Ɲ ɲ')]
    sc = ''.join(f'<div class="card-doc" style="padding:20px"><div class="h-sec" style="margin-bottom:6px">{a}</div><div style="font-size:34px;font-weight:900;letter-spacing:-.01em">{b}</div><div style="font-size:15px;color:var(--t2);margin-top:8px">{c}</div></div>' for a, b, c in samples)
    d.page('05 · Typographie', 'Les langues africaines, <i>sans compromis</i>', (
        f'<div class="col" style="left:64px;top:170px;width:420px"><div class="lede">Titres de films, noms de cinéastes et sous-titres contiennent des lettres propres aux langues africaines. Montserrat est l’une des rares polices libres qui les couvre <b>toutes</b> pour les langues retenues.</div>'
        f'<div class="note" style="margin-top:20px">Pour l’arabe, le guèze ou le tifinagh, des polices de secours (Noto) seront chargées uniquement si ces caractères apparaissent.</div></div>'
        f'<div class="col" style="left:540px;right:64px;top:170px;display:grid;grid-template-columns:repeat(3,1fr);gap:16px">{sc}</div>'))


# ------------------------------------------------------------------ 6. Images et langage graphique
def images(d):
    d.chapter('06', 'Images et <i>langage graphique</i>', 'Affiches, couleur d’ambiance, motif de la marque, trait segmenté et icônes.')
    w = P('omooba')
    d.page('06 · Images', 'Formats <i>d’image</i> d’une œuvre', (
        f'<div class="col" style="left:64px;top:170px;width:380px"><div class="lede">Chaque œuvre dispose de <b>trois visuels</b> fournis par le producteur ou l’administration, et d’une <b>couleur d’ambiance</b> extraite automatiquement de l’affiche.</div>'
        f'<div class="kv" style="margin-top:24px"><b>Affiche</b><span>2:3 · 1000 × 1500 px · cartes, fiches</span><b>Bannière</b><span>16:9 · 1920 × 1080 px · héros, lecteur</span><b>Vignette</b><span>16:9 · épisodes, reprise de lecture</span><b>Ambiance</b><span>couleur dominante, halo d’arrière-plan</span></div>'
        f'<div class="note" style="margin-top:20px">Images servies en AVIF/WebP à la taille de l’écran ; flou de chargement aux couleurs de l’œuvre.</div></div>'
        f'<div class="col" style="left:500px;top:170px">{poster(w, 280)}<div class="cap"><b>Affiche 2:3</b></div></div>'
        f'<div class="col" style="left:820px;top:170px">{land(w, 520, None, "Série · Nigeria · 2025", play=False)}<div class="cap"><b>Bannière 16:9</b></div>'
        f'<div style="display:flex;gap:16px;margin-top:22px">{land(w, 250, 62, "S1 · É4 · Sang royal")}<div><div style="display:flex;gap:8px">' + ''.join(f'<div style="width:54px;height:54px;border-radius:12px;background:{c}"></div>' for c in w['pal']) + f'</div><div class="cap" style="text-align:left"><b>Couleurs extraites</b> · la 2<sup>e</sup> sert d’ambiance</div></div></div></div>'))

    icons = ['house', 'compass', 'search', 'bookmark', 'user', 'bell', 'play', 'plus', 'thumbs-up', 'heart', 'share-2', 'crown', 'ticket', 'subtitles', 'volume-2', 'cast', 'maximize', 'globe', 'languages', 'cloud-upload', 'chart-column', 'shield-check', 'megaphone', 'coins']
    ig = ''.join(f'<div style="width:62px;height:62px;border-radius:14px;border:1px solid var(--line);display:flex;align-items:center;justify-content:center;font-size:24px;color:var(--t1)">{ic(n)}</div>' for n in icons)
    d.page('06 · Langage graphique', 'Motif, trait segmenté <i>et icônes</i>', (
        f'<div class="col" style="left:64px;top:170px;width:440px"><div class="card-doc" style="height:240px;position:relative;overflow:hidden"><div class="motif-bg" style="opacity:.12;background-size:110px"></div><div style="position:relative"><div class="h-sec">Motif de marque</div><div class="note">Pavage du symbole officiel, en filigrane à <b>3–4 % d’opacité</b> : connexion, états vides, bas des pages d’accueil. Jamais derrière un texte long.</div></div></div>'
        f'<div class="card-doc" style="margin-top:18px"><div class="h-sec">Trait segmenté</div><div class="note">Les coupures du symbole inspirent un détail discret : la <b>progression segmentée</b>, utilisée pour la force d’un mot de passe et les étapes.</div>'
        f'<div class="seg" style="margin-top:14px"><i class="f"></i><i class="f"></i><i class="f"></i><i class="f"></i><i class="f"></i><i></i><i></i><i></i></div></div></div>'
        f'<div class="col" style="left:560px;right:64px;top:170px"><div class="h-sec">Icônes · Lucide (trait 2 px, coins arrondis)</div><div style="display:flex;flex-wrap:wrap;gap:12px">{ig}</div>'
        f'<div class="note" style="margin-top:20px">Bibliothèque <b>Lucide</b> (imposée par le cahier des charges, licence ISC) : un trait régulier et arrondi, cohérent avec les extrémités arrondies du logo. Taille 20 px dans l’interface, 24 px dans le lecteur.</div></div>'))


# ------------------------------------------------------------------ 7. Composants
def components(d):
    d.chapter('07', 'Système de <i>composants</i>', 'Les briques réutilisables des trois espaces : boutons, champs, badges, cartes, navigation, fenêtres, messages, tableaux.')
    # Boutons
    st = ''.join(f'<div style="display:flex;flex-direction:column;gap:8px;align-items:flex-start"><span class="btn p {c}">{play_ic(16)}Regarder</span><span style="font-size:11px;color:var(--t3)">{t}</span></div>' for c, t in [('', 'Repos'), ('hov', 'Survol (Ambre)'), ('press', 'Pressé'), ('focus', 'Focus clavier'), ('dis', 'Désactivé')])
    d.page('07 · Composants', 'Boutons <i>et liens</i>', (
        f'<div class="col" style="left:64px;top:170px;width:360px"><div class="lede">Boutons en pilule, hauteur <b>48 px</b> (38 et 32 px en compact). <b>Un seul bouton orange plein</b> par zone d’action. Libellés à l’infinitif ou à l’impératif, explicites.</div>'
        f'<div class="note" style="margin-top:18px">Cible tactile minimale 44 × 44 px. Focus clavier : anneau Ambre de 3 px, toujours visible.</div></div>'
        f'<div class="col" style="left:470px;right:64px;top:170px">'
        f'<div class="h-sec">Hiérarchie</div><div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center">'
        f'<span class="btn p">{play_ic(16)}Principal</span><span class="btn s">{ic("plus")} Secondaire</span><span class="btn t">Tertiaire</span><span class="btn l">{ic("ticket")} Location</span><span class="btn gr">{ic("crown")} Premium</span><span class="btn d">{ic("trash-2")} Supprimer</span></div>'
        f'<div class="h-sec" style="margin-top:30px">États du bouton principal</div><div style="display:flex;gap:22px">{st}</div>'
        f'<div class="h-sec" style="margin-top:30px">Tailles et formes</div><div style="display:flex;gap:14px;align-items:center"><span class="btn p lg">Grand · 56</span><span class="btn p">Normal · 48</span><span class="btn p sm">Compact · 38</span><span class="btn p xs">Mini · 32</span>'
        f'<span class="ibtn" style="width:48px;height:48px">{ic("heart")}</span><span class="ibtn">{ic("share-2")}</span><span class="btn s sm">{ic("loader-circle")} Chargement…</span></div>'
        f'<div class="h-sec" style="margin-top:30px">Liens</div><div style="display:flex;gap:30px;align-items:center;font-size:14px"><span class="lnk">Mot de passe oublié ?</span><span style="color:var(--t2)">Toujours soulignés : un lien n’est jamais signalé par la seule couleur.</span></div></div>'))

    d.page('07 · Composants', 'Champs <i>et formulaires</i>', (
        f'<div class="col" style="left:64px;top:170px;width:360px"><div class="lede">Champs de <b>50 px</b>, texte 15 px (pas de zoom forcé sur iOS), libellé toujours visible au-dessus. Un message d’erreur dit <b>comment corriger</b>, pas seulement ce qui ne va pas.</div></div>'
        f'<div class="col" style="left:470px;width:330px;top:170px;display:flex;flex-direction:column;gap:18px">'
        f'<div class="fld"><label>Repos</label><div class="inp ph">{ic("mail")}vous@exemple.com</div></div>'
        f'<div class="fld"><label>Focus</label><div class="inp fo">{ic("mail")}amaka@exemple</div></div>'
        f'<div class="fld"><label>Erreur</label><div class="inp er">{ic("mail")}amaka@exemple</div><div class="hint er">{ic("circle-alert")} Ajoutez le domaine, par ex. « @gmail.com ».</div></div>'
        f'<div class="fld"><label>Validé</label><div class="inp ok">{ic("smartphone")}<span style="color:var(--t2)">TG +228</span> 90 12 34 56</div><div class="hint ok">{ic("check")} Format valide</div></div></div>'
        f'<div class="col" style="left:850px;right:64px;top:170px;display:flex;flex-direction:column;gap:20px">'
        f'<div class="fld"><label>Code reçu par SMS</label><div style="display:flex;gap:8px"><span class="otp">4</span><span class="otp">8</span><span class="otp">1</span><span class="otp fo"></span><span class="otp"></span><span class="otp"></span></div></div>'
        f'<div class="fld"><label>Synopsis</label><div class="inp ta">Une jeune monteuse retrouve les bobines oubliées de son grand-père…<span style="margin-left:auto;align-self:flex-end;font-size:11px;color:var(--t3)">142 / 600</span></div></div>'
        f'<div style="display:flex;gap:28px;align-items:center;font-size:13.5px;color:var(--t2)"><span style="display:flex;gap:8px;align-items:center"><span class="chk on">{ic("check")}</span>Case cochée</span><span style="display:flex;gap:8px;align-items:center"><span class="rad on"></span>Choix</span><span style="display:flex;gap:8px;align-items:center"><span class="tgl on"></span>Activé</span><span style="display:flex;gap:8px;align-items:center"><span class="tgl"></span>Désactivé</span></div>'
        f'<div class="fld"><label>Recherche</label><div class="inp ph" style="border-radius:999px">{ic("search")}Titre, acteur, pays…</div></div>'
        f'<div class="steps"><div class="sp done"><i>{ic("check")}</i>Infos</div><span class="ln"></span><div class="sp on"><i>2</i>Médias</div><span class="ln"></span><div class="sp"><i>3</i>Droits</div><span class="ln"></span><div class="sp"><i>4</i>Envoi</div></div></div>'))

    d.page('07 · Composants', 'Badges, puces <i>et statuts</i>', (
        f'<div class="col" style="left:64px;top:170px;width:360px"><div class="lede">Chaque famille d’information a <b>sa propre forme</b> pour ne jamais être confondue avec une autre : badges carrés pour l’accès, puces arrondies pour les filtres, pastilles à point pour les statuts.</div></div>'
        f'<div class="col" style="left:470px;right:64px;top:170px;display:flex;flex-direction:column;gap:26px">'
        f'<div><div class="h-sec">Mode d’accès · sur les affiches et les fiches</div><div style="display:flex;gap:12px;align-items:center"><span class="bdg b-free">Gratuit</span><span class="bdg b-prem">Premium</span><span class="bdg b-loc">Location</span><span class="bdg b-loc">{ic("timer")} 41 h restantes</span><span class="bdg b-free">{ic("globe")} Indisponible</span></div></div>'
        f'<div><div class="h-sec">Labels éditoriaux</div><div style="display:flex;gap:12px"><span class="bdg b-orig">Original Yiroplay</span><span class="bdg b-excl">Exclusivité</span><span class="bdg b-new">Nouveauté</span></div></div>'
        f'<div><div class="h-sec">Filtres et sélection</div><div style="display:flex;gap:10px"><span class="chip on">Drame</span><span class="chip or">Pays : Togo {ic("x")}</span><span class="chip">Éwé</span><span class="chip">{ic("sliders-horizontal")} Filtres</span></div></div>'
        f'<div><div class="h-sec">Statut d’une production · espaces producteur et administration</div><div style="display:flex;gap:10px;flex-wrap:wrap"><span class="st st-draft">Brouillon</span><span class="st st-sub">Soumise</span><span class="st st-rev">En cours d’examen</span><span class="st st-ok">Approuvée</span><span class="st st-pub">Publiée</span><span class="st st-ko">Refusée</span></div></div>'
        f'<div><div class="h-sec">Statut d’un compte producteur</div><div style="display:flex;gap:10px"><span class="st st-wait">En attente de validation</span><span class="st st-ok">Validé</span><span class="st st-ko">Suspendu</span></div></div>'
        f'<div><div class="h-sec">Données fictives</div><span class="est">{ic("info")} Estimation de démonstration</span></div></div>'))

    top = ''.join(f'<div class="top10" style="margin-right:18px"><span class="n" style="font-size:120px;margin-right:-22px">{i+1}</span>{poster(P(k), 112, badges=(i==0), fs=13)}</div>' for i, k in enumerate(['abidjan', 'omooba']))
    d.page('07 · Composants', 'Cartes <i>de contenu</i>', (
        f'<div class="col" style="left:64px;top:170px;width:320px"><div class="lede">Cinq formats de carte, une règle : <b>l’image d’abord</b>, puis le titre, puis l’information d’accès.</div>'
        f'<ul class="notes" style="margin-top:22px"><li><span class="pin">1</span><div><b>Affiche</b> — catalogue, rangées. Survol / focus : contour orange et ombre colorée.</div></li><li><span class="pin">2</span><div><b>Reprise</b> — vignette 16:9 avec progression verte.</div></li>'
        f'<li><span class="pin">3</span><div><b>Top 10</b> — chiffre en contour, par pays.</div></li><li><span class="pin">4</span><div><b>Épisode</b> — numéro, durée, résumé.</div></li><li><span class="pin">5</span><div><b>Collection</b> — éventail d’affiches.</div></li></ul></div>'
        f'<div class="col" style="left:420px;top:170px;display:flex;gap:16px;align-items:flex-end">{poster(P("harmattan"), 180)}{poster(P("bobines"), 180, focus=True)}</div><span class="pin abs" style="left:410px;top:160px">1</span>'
        f'<div class="col" style="left:836px;top:170px">{land(P("omooba"), 340, 62, "S1 · É4 · 21 min restantes")}</div><span class="pin abs" style="left:826px;top:160px">2</span>'
        f'<div class="col" style="left:420px;top:500px;display:flex;gap:0">{top}</div><span class="pin abs" style="left:410px;top:490px">3</span>'
        f'<div class="col" style="left:836px;top:400px;width:640px"><div style="display:flex;gap:16px;align-items:center;padding:14px;border-radius:14px;background:rgba(255,255,255,.05)"><span style="font-size:22px;font-weight:800;color:var(--t3)">4</span>{land(P("omooba"), 180, 62, "", play=True, extra="flex:none")}<div><b>Le pacte</b><div class="note">51 min · Un pacte avec les marchands du Nord.</div></div></div></div><span class="pin abs" style="left:826px;top:390px">4</span>'
        f'<div class="col" style="left:836px;top:560px"><div class="panel" style="width:640px;height:170px;position:relative;overflow:hidden"><div class="abs" style="right:10px;top:16px;display:flex"><div style="transform:rotate(-8deg) translate(40px,8px)">{poster(P("nko"), 90, badges=False, title=False)}</div><div style="z-index:2">{poster(P("ancetres"), 98, badges=False, title=False)}</div><div style="transform:rotate(8deg) translate(-40px,8px)">{poster(P("kara"), 90, badges=False, title=False)}</div></div><div class="abs" style="left:24px;bottom:22px"><div class="kicker" style="font-size:10px">Collection</div><div style="font-size:22px;font-weight:800;margin-top:6px">Contes et légendes</div><div class="note">9 œuvres</div></div></div></div><span class="pin abs" style="left:826px;top:550px">5</span>'))

    d.page('07 · Composants', '<i>Navigation</i> selon le format', (
        f'<div class="col" style="left:64px;top:170px;width:340px"><div class="lede">La navigation change de forme avec l’écran, pas de logique : les mêmes rubriques, dans le même ordre.</div>'
        f'<div class="kv" style="margin-top:24px"><b>Ordinateur</b><span>Barre supérieure en verre, logo latéral, recherche ouverte</span><b>Tablette</b><span>Barre supérieure réduite à 4 rubriques</span><b>Smartphone</b><span>Barre inférieure à 5 onglets (pouce), logo compact en haut</span><b>Pro / admin</b><span>Barre latérale avec compteurs</span></div></div>'
        f'<div class="col" style="left:450px;right:64px;top:170px"><div class="h-sec">Ordinateur</div><div style="width:1090px;height:68px;border-radius:14px;overflow:hidden;position:relative;background:linear-gradient(90deg,#3a1a2a,#C2410C88)" class="app">{V.tnav("Accueil")}</div>'
        f'<div class="h-sec" style="margin-top:28px">Onglets</div><div class="tabs" style="width:640px"><div class="on">À propos</div><div>Distribution</div><div>Bande-annonce</div><div>Similaires</div></div>'
        f'<div style="display:flex;gap:40px;margin-top:30px"><div><div class="h-sec">Smartphone · haut</div><div class="app" style="width:390px;height:58px;border-radius:14px">{V.mtop()}</div>'
        f'<div class="h-sec" style="margin-top:24px">Smartphone · bas</div><div class="app" style="width:390px;height:84px;border-radius:14px;position:relative">{V.mtab("Accueil")}</div></div>'
        f'<div><div class="h-sec">Menu de compte</div><div class="menu" style="width:260px"><div class="it on">{ic("user")}Mon profil</div><div class="it">{ic("crown")}Mon abonnement</div><div class="it">{ic("ticket")}Mes locations</div><div class="it">{ic("settings")}Paramètres</div><hr><div class="it">{ic("log-out")}Se déconnecter</div></div></div></div></div>'))

    d.page('07 · Composants', 'Fenêtres, feuilles <i>et messages</i>', (
        f'<div class="col" style="left:64px;top:170px;width:340px"><div class="lede">Les <b>fenêtres modales</b> (ordinateur) deviennent des <b>feuilles</b> qui montent du bas (smartphone). Les messages disent ce qui s’est passé et quoi faire.</div></div>'
        f'<div class="col" style="left:450px;top:170px;width:470px"><div class="modal" style="padding:28px"><div style="display:flex;gap:12px;align-items:center"><span class="ibtn" style="color:#FF8A8D;border-color:rgba(229,72,77,.5)">{ic("triangle-alert")}</span><b style="font-size:19px">Refuser cette production ?</b></div>'
        f'<p class="note" style="margin:14px 0">Le producteur recevra le motif et pourra corriger puis resoumettre.</p><div class="fld"><label>Motif du refus (obligatoire)</label><div class="inp ta" style="min-height:80px">La bande-annonce dépasse 3 minutes…</div></div>'
        f'<div style="display:flex;gap:10px;justify-content:flex-end;margin-top:18px"><span class="btn s sm">Annuler</span><span class="btn d sm">Refuser la production</span></div></div></div>'
        f'<div class="col" style="left:970px;right:64px;top:170px;display:flex;flex-direction:column;gap:12px">'
        f'<div class="toast ok">{ic("circle-check")}<div><b>Paiement confirmé</b><span>Premium mensuel actif jusqu’au 21 janvier (démo).</span></div></div>'
        f'<div class="toast er">{ic("circle-x")}<div><b>Paiement refusé par l’opérateur</b><span>Aucun montant n’a été débité. Vérifiez votre solde.</span></div></div>'
        f'<div class="toast wa">{ic("timer")}<div><b>Location bientôt expirée</b><span>Il vous reste 6 h pour finir Ŋkɔ Ɖeka.</span></div></div>'
        f'<div class="toast in">{ic("info")}<div><b>Production en cours d’examen</b><span>Délai indicatif : 3 jours ouvrés.</span></div></div>'
        f'<div class="h-sec" style="margin-top:10px">Squelette de chargement</div><div style="display:flex;gap:12px">' + ''.join('<div class="sk" style="width:96px;height:144px"></div>' for _ in range(4)) + '</div></div>'))


# ------------------------------------------------------------------ 8. Grilles et responsive
def grids(d):
    d.chapter('08', 'Grilles et <i>responsive</i>', 'Des interfaces pensées pour chaque format, pas simplement réduites.')
    bps = [('Smartphone', '360 – 479 px', '4 colonnes · marges 18 px', 'Barre d’onglets en bas · affiches 3 par ligne · fiches en une colonne'), ('Grand smartphone', '480 – 767 px', '4 colonnes · marges 22 px', 'Comme smartphone, rangées plus larges'),
           ('Tablette', '768 – 1023 px', '8 colonnes · marges 28 px', 'Barre supérieure réduite · affiches 5 par ligne'), ('Portable', '1024 – 1439 px', '12 colonnes · marges 48 px', 'Barre supérieure complète · tableaux de bord avec barre latérale'),
           ('Bureau', '1440 – 1919 px', '12 colonnes · marges 64 px', 'Format de référence de ce document'), ('Grand écran', '1920 px et +', '12 colonnes · largeur max. 1760 px', 'Plus d’affiches par rangée, textes plafonnés')]
    tb = ''.join(f'<tr><td><b>{a}</b></td><td>{b}</td><td>{c}</td><td>{e}</td></tr>' for a, b, c, e in bps)
    d.page('08 · Grilles', 'Points de rupture <i>et grilles</i>', (
        f'<div class="col" style="left:64px;right:64px;top:170px"><div class="card-doc" style="padding:8px 12px"><table class="tb" style="font-size:14px"><tr><th>Format</th><th>Largeur</th><th>Grille</th><th>Adaptations</th></tr>{tb}</table></div>'
        f'<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:24px">'
        + ''.join(f'<div class="card-doc" style="padding:18px"><div style="font-size:24px;font-weight:900">{a}</div><div class="note">{b}</div></div>' for a, b in [('4 px', 'Base des espacements : 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64'), ('14 px', 'Rayon des cartes ; pilule pour boutons et puces ; 22 px pour les modales'), ('44 px', 'Cible tactile minimale sur smartphone et tablette'), ('65 car.', 'Longueur maximale d’une ligne de texte courant')])
        + '</div></div>'))

    d.page('08 · Responsive', 'Un même écran, <i>trois formats</i>', (
        desk(V.home_desk(True), 64, 170, 0.5)
        + tab(V.home_tab(True), 820, 150, 0.5)
        + mob(V.home_mob(True), 1290, 170, 0.62)
        + f'<div class="col" style="left:64px;top:660px;width:700px"><div class="fmt"><span class="on">Ordinateur · 1440 px</span></div><div class="note" style="margin-top:8px">Héros en largeur, texte à gauche, rangées horizontales.</div></div>'
        f'<div class="col" style="left:820px;top:790px;width:420px"><div class="fmt"><span class="on">Tablette · 834 px</span></div></div>'
        f'<div class="col" style="left:1290px;top:730px;width:260px"><div class="fmt"><span class="on">Smartphone · 390 px</span></div><div class="note" style="margin-top:8px">Affiche plein écran, actions au pouce, barre d’onglets.</div></div>'))

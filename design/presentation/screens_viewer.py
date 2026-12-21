"""Écrans de l'espace spectateur (taille réelle)."""
from lib import ic, play_ic, art, poster, land, demo_bar, tnav, mstatus, mtop, mtab, motif, ACC
from data import BY, CATALOG, PRICES, fcfa, episodes

F = BY['bobines']


def P(id):
    return BY[id]


def hero_bg(w, x='60%'):
    return f'<div class="abs" style="left:32%;top:0;right:0;bottom:0">{art(w, kind="land")}</div>'


def btns_for(w, state='prem_ok', size=''):
    """Actions de la fiche selon les droits (matrice d'accès)."""
    s = f' {size}' if size else ''
    pl = f'<span class="btn p{s}">{play_ic(16)}Regarder</span>'
    ml = f'<span class="btn s{s}">{ic("plus")} Ma liste</span>'
    ba = f'<span class="btn s{s}">{ic("clapperboard")} Bande-annonce</span>'
    m = {
        'visitor': f'<span class="btn p{s}">{play_ic(16)}Créer un compte pour regarder</span>{ba}',
        'free_ads': f'{pl}{ml}{ba}',
        'prem_ok': f'{pl}{ml}{ba}',
        'need_prem': f'<span class="btn p{s}">{ic("crown")} Passer à Premium</span>{ba}{ml}',
        'need_loc': f'<span class="btn l{s}">{ic("ticket")} Louer · {fcfa(PRICES["loc_rec"])}</span>{ba}{ml}',
        'either': f'<span class="btn p{s}">{ic("crown")} Passer à Premium</span><span class="btn l{s}">{ic("ticket")} Louer · {fcfa(PRICES["loc_new"])}</span>{ba}',
        'rented': f'{pl}<span class="btn s{s}">{ic("timer")} 41 h restantes</span>{ba}',
        'geo': f'<span class="btn dis{s}">{ic("globe")} Indisponible dans votre pays</span>{ba}',
    }
    return m[state]


# ======================================================================= ACCUEIL
def home_desk(logged=True):
    w = F
    rows_y = 618
    if logged:
        row1 = ('<div class="rowh"><h3>Reprendre la lecture</h3><span class="sub">Akossiwa, continuez où vous en étiez</span><span class="more">Tout voir ' + ic('chevron-right') + '</span></div><div class="cards">'
                + land(P('omooba'), 318, 62, 'S1 · É4 · Sang royal · 21 min restantes')
                + land(P('abidjan'), 318, 35, '1 h 06 restantes')
                + land(P('mono'), 318, 80, 'Documentaire · 14 min restantes')
                + land(P('kara'), 318, 12, 'S1 · É2 · Le premier masque') + '</div>')
    else:
        row1 = ('<div class="rowh"><h3>Nouveautés</h3><span class="sub">Cette semaine sur Yiroplay</span><span class="more">Tout voir ' + ic('chevron-right') + '</span></div><div class="cards">'
                + ''.join(poster(P(i), 178) for i in ['harmattan', 'ancetres', 'kano', 'nko', 'kribi', 'soweto', 'teranga']) + '</div>')
    cta = btns_for(w, 'prem_ok' if logged else 'visitor')
    return (f'<div class="amb" style="background:radial-gradient(70% 60% at 78% 10%,{w["pal"][1]}66,transparent 70%)"></div>'
            f'<div class="hero abs" style="left:0;top:0;right:0;height:640px">{hero_bg(w)}'
            f'<div class="shade" style="background:linear-gradient(90deg,rgba(15,13,22,.96) 0%,rgba(15,13,22,.7) 36%,rgba(15,13,22,0) 70%),linear-gradient(0deg,#0F0D16 0%,rgba(15,13,22,0) 42%)"></div>'
            f'<div class="cp" style="left:64px;top:180px;width:600px">'
            f'<div style="display:flex;gap:8px;margin-bottom:18px"><span class="bdg b-orig">Original Yiroplay</span><span class="bdg b-new">Nouveauté</span></div>'
            f'<div class="kicker">Togo · 2026 · Drame · VO éwé</div>'
            f'<div class="htitle" style="font-size:76px;margin:14px 0 16px">Les Bobines<br><i>de Lomé</i></div>'
            f'<div class="meta"><span class="bdg b-prem">Premium</span><span>1 h 52</span><span class="d"></span><span>13+</span><span class="d"></span><span>HD</span><span class="d"></span><span>Audio éwé, français</span><span class="d"></span><span>Sous-titres FR · EN</span></div>'
            f'<p class="syn" style="margin:16px 0 24px;max-width:540px">{w["syn"]}</p>'
            f'<div style="display:flex;gap:12px">{cta}</div></div>'
            f'<div class="cp" style="right:64px;bottom:60px"><div class="dots"><i class="on"></i><i></i><i></i><i></i><i></i></div></div></div>'
            f'<div class="abs" style="left:0;right:0;top:0">{demo_bar()}{tnav("Accueil", logged)}</div>'
            f'{motif(.035, rows_y - 30)}'
            f'<div class="abs" style="left:64px;right:0;top:{rows_y}px">{row1}</div>')


def home_desk_rows():
    """Suite de la page d'accueil (défilement)."""
    top10 = ''.join(f'<div class="top10"><span class="n">{i+1}</span>{poster(P(k), 150, badges=(i==0), fs=15)}</div>'
                    for i, k in enumerate(['abidjan', 'omooba', 'kumasi', 'bobines', 'lagos']))
    genres = ''.join(f'<span class="chip{" on" if i==0 else ""}">{g}</span>' for i, g in enumerate(['Tous', 'Drame', 'Comédie', 'Thriller', 'Romance', 'Fantastique et surnaturel', 'Historique', 'Société', 'Musique', 'Documentaires']))
    coll = ''
    for k, (t, s, ids) in enumerate([('Voix de femmes', '12 films', ['harmattan', 'kola', 'kano']), ('Contes et légendes', '9 œuvres', ['nko', 'ancetres', 'kara']), ('Lagos, Accra, Abidjan', '14 films', ['lagos', 'accra', 'abidjan'])]):
        a, b, c = (P(i) for i in ids)
        coll += (f'<div class="panel" style="width:416px;height:200px;position:relative;overflow:hidden;flex:none">'
                 f'<div class="abs" style="right:-20px;top:22px;display:flex;gap:0">'
                 f'<div style="transform:rotate(-8deg) translate(40px,10px)">{poster(a, 104, badges=False, title=False)}</div>'
                 f'<div style="transform:rotate(0deg);z-index:2">{poster(b, 112, badges=False, title=False)}</div>'
                 f'<div style="transform:rotate(8deg) translate(-40px,10px)">{poster(c, 104, badges=False, title=False)}</div></div>'
                 f'<div class="abs" style="left:24px;bottom:24px;width:200px"><div class="kicker" style="font-size:10px">Collection</div>'
                 f'<div style="font-size:22px;font-weight:800;margin:8px 0 4px;line-height:1.1">{t}</div><div style="font-size:12.5px;color:var(--t2)">{s}</div></div></div>')
    return (f'<div class="amb" style="background:radial-gradient(60% 50% at 20% 0%,rgba(255,122,26,.18),transparent 70%)"></div>{motif(.03)}'
            f'<div class="abs" style="left:0;right:0;top:0">{tnav("Accueil")}</div>'
            f'<div class="abs" style="left:64px;right:0;top:100px">'
            f'<div style="display:flex;gap:10px;margin-bottom:34px">{genres}</div>'
            f'<div class="rowh"><h3>Top 10 au Togo</h3><span class="sub">Cette semaine</span></div><div class="cards" style="gap:6px">{top10}</div>'
            f'<div class="rowh" style="margin-top:36px"><h3>Collections</h3><span class="sub">Sélections de la rédaction</span><span class="more" style="margin-right:64px">Toutes les collections {ic("chevron-right")}</span></div>'
            f'<div class="cards">{coll}</div>'
            f'<div class="rowh" style="margin-top:36px"><h3>Parce que vous avez aimé Harmattan</h3><span class="sub">Recommandations</span></div>'
            f'<div class="cards">' + ''.join(poster(P(i), 160) for i in ['kola', 'griot', 'sahel', 'pagne', 'teranga', 'zinder', 'mono', 'kente']) + '</div></div>')


def home_mob(logged=True):
    w = F
    cont = (f'<div class="rowh" style="margin-bottom:12px"><h3 style="font-size:17px">Reprendre</h3><span class="more">Tout {ic("chevron-right")}</span></div>'
            f'<div class="cards" style="gap:12px">{land(P("omooba"), 250, 62, "S1 · É4 · 21 min restantes")}{land(P("abidjan"), 250, 35, "1 h 06 restantes")}</div>') if logged else \
           (f'<div class="rowh" style="margin-bottom:12px"><h3 style="font-size:17px">Nouveautés</h3><span class="more">Tout {ic("chevron-right")}</span></div>'
            f'<div class="cards" style="gap:12px">' + ''.join(poster(P(i), 124, fs=13) for i in ['harmattan', 'ancetres', 'kano']) + '</div>')
    cta = (f'<span class="btn p" style="flex:1">{play_ic(16)}Regarder</span><span class="ibtn" style="width:48px;height:48px">{ic("plus")}</span>'
           if logged else f'<span class="btn p" style="flex:1">Créer un compte gratuit</span><span class="ibtn" style="width:48px;height:48px">{ic("clapperboard")}</span>')
    return (f'<div class="amb" style="background:radial-gradient(90% 50% at 60% 10%,{w["pal"][1]}77,transparent 70%)"></div>'
            f'<div class="abs" style="left:0;right:0;top:0;height:560px">{art(w)}'
            f'<div class="abs" style="inset:0;background:linear-gradient(0deg,#0F0D16 4%,rgba(15,13,22,.2) 50%,rgba(15,13,22,.5) 100%)"></div></div>'
            f'<div class="abs" style="left:0;right:0;top:0">{mstatus()}{demo_bar(short=True)}{mtop()}</div>'
            f'<div class="abs" style="left:22px;right:22px;top:300px">'
            f'<div style="display:flex;gap:6px;margin-bottom:12px"><span class="bdg b-orig">Original</span><span class="bdg b-prem">Premium</span></div>'
            f'<div class="kicker" style="font-size:10px;letter-spacing:.3em">Togo · Drame · VO éwé</div>'
            f'<div class="htitle" style="font-size:44px;margin:10px 0 12px">Les Bobines<br><i>de Lomé</i></div>'
            f'<div style="display:flex;gap:10px">{cta}</div></div>'
            f'<div class="abs" style="left:22px;right:0;top:580px">{cont}</div>{mtab("Accueil")}')


def home_tab(logged=True):
    w = F
    return (f'<div class="amb" style="background:radial-gradient(80% 50% at 70% 8%,{w["pal"][1]}77,transparent 70%)"></div>'
            f'<div class="abs" style="left:0;right:0;top:0;height:640px">{art(w, kind="land")}'
            f'<div class="abs" style="inset:0;background:linear-gradient(90deg,rgba(15,13,22,.9),rgba(15,13,22,.2) 70%),linear-gradient(0deg,#0F0D16 5%,rgba(15,13,22,0) 50%)"></div></div>'
            f'<div class="abs" style="left:0;right:0;top:0">{demo_bar()}'
            f'<div class="tnav" style="padding:0 28px;gap:22px"><div class="lg"><img src="assets/logo-negatif.png" style="height:30px"><span>MOVIE</span></div>'
            f'<a class="on">Accueil</a><a>Films</a><a>Séries</a><a>Explorer</a><div class="rt"><span class="ibtn">{ic("search")}</span><span class="avatar">A</span></div></div></div>'
            f'<div class="abs" style="left:40px;top:250px;width:520px">'
            f'<div style="display:flex;gap:8px;margin-bottom:14px"><span class="bdg b-orig">Original Yiroplay</span><span class="bdg b-prem">Premium</span></div>'
            f'<div class="kicker">Togo · 2026 · Drame</div><div class="htitle" style="font-size:62px;margin:12px 0 14px">Les Bobines<br><i>de Lomé</i></div>'
            f'<p class="syn" style="margin-bottom:22px">{w["syn"]}</p><div style="display:flex;gap:12px">{btns_for(w,"prem_ok")}</div></div>'
            f'{motif(.035, 640)}'
            f'<div class="abs" style="left:40px;right:0;top:680px">'
            f'<div class="rowh"><h3>Reprendre la lecture</h3></div><div class="cards">{land(P("omooba"), 300, 62, "S1 · É4 · 21 min restantes")}{land(P("abidjan"), 300, 35, "1 h 06 restantes")}{land(P("mono"), 300, 80)}</div>'
            f'<div class="rowh" style="margin-top:30px"><h3>Top 10 au Togo</h3></div><div class="cards">'
            + ''.join(poster(P(i), 150) for i in ['abidjan', 'omooba', 'kumasi', 'bobines', 'lagos']) + '</div></div>')


# ======================================================================= CATALOGUE / RECHERCHE
def catalogue_desk():
    filters = [('Type', 'Films'), ('Pays', 'Togo, Ghana'), ('Genre', 'Tous'), ('Langue', 'Toutes'), ('Année', '2020 – 2026'), ('Durée', 'Toutes'), ('Accès', 'Gratuit')]
    fl = ''.join(f'<span class="chip{" or" if v not in ("Tous","Toutes") else ""}">{k} : <b style="color:var(--t1)">{v}</b>{ic("chevron-down")}</span>' for k, v in filters)
    ids = ['kumasi', 'mono', 'teranga', 'kribi', 'kola', 'lagos', 'yovo', 'kente', 'griot', 'pagne', 'abidjan', 'harmattan', 'accra', 'bobines']
    grid = ''.join(poster(P(i), 176, fs=16) for i in ids)
    return (f'<div class="amb" style="background:radial-gradient(60% 40% at 80% 0%,rgba(255,122,26,.16),transparent 70%)"></div>{motif(.03, 300)}'
            f'<div class="abs" style="left:0;right:0;top:0">{demo_bar()}{tnav("Films")}</div>'
            f'<div class="abs" style="left:64px;right:64px;top:124px">'
            f'<div style="display:flex;align-items:flex-end;gap:20px"><div><div class="kicker">Catalogue</div><div style="font-size:42px;font-weight:900;letter-spacing:-.02em;margin-top:8px">Films</div></div>'
            f'<div style="margin-left:auto;display:flex;gap:10px;align-items:center;color:var(--t2);font-size:13px">126 résultats · Trier par <span class="chip">Popularité {ic("chevron-down")}</span>'
            f'<span class="ibtn">{ic("layout-dashboard")}</span></div></div>'
            f'<div class="tabs" style="margin:22px 0 18px"><div class="on">Tous les films</div><div>Longs-métrages</div><div>Courts-métrages</div><div>Originaux Yiroplay</div><div>Exclusivités</div></div>'
            f'<div style="display:flex;gap:9px;flex-wrap:wrap;align-items:center">{ic("sliders-horizontal", style="font-size:18px;color:var(--t2)")}{fl}<span class="lnk" style="font-size:13px;margin-left:6px">Réinitialiser</span></div>'
            f'<div style="display:flex;flex-wrap:wrap;gap:22px 16px;margin-top:24px">{grid}</div></div>')


def filters_mob():
    def grp(t, items, on):
        return (f'<div style="margin-top:18px"><div style="font-size:13px;font-weight:700;margin-bottom:10px">{t}</div><div style="display:flex;flex-wrap:wrap;gap:8px">'
                + ''.join(f'<span class="chip{" on" if x in on else ""}" style="height:32px;font-size:12.5px">{x}</span>' for x in items) + '</div></div>')
    return (f'{mstatus()}{mtop(back=True, title="Films")}'
            f'<div class="abs" style="left:18px;right:0;top:120px;display:flex;flex-wrap:wrap;gap:12px">' + ''.join(poster(P(i), 166) for i in ['kumasi', 'mono', 'teranga', 'kribi']) + '</div>'
            f'<div class="scrim"></div>'
            f'<div class="sheet abs" style="left:0;right:0;bottom:0;height:640px;z-index:50"><div class="grab"></div>'
            f'<div style="padding:14px 22px 0;display:flex;align-items:center"><b style="font-size:19px">Filtres</b><span class="lnk" style="margin-left:auto;font-size:13px">Réinitialiser</span></div>'
            f'<div style="padding:0 22px">'
            + grp('Mode d’accès', ['Gratuit', 'Premium', 'Location'], ['Gratuit'])
            + grp('Pays', ['Togo', 'Nigeria', 'Ghana', 'Côte d’Ivoire', 'Sénégal', 'Cameroun', 'Afrique du Sud'], ['Togo', 'Ghana'])
            + grp('Langue', ['Français', 'Anglais', 'Éwé', 'Mina', 'Yoruba', 'Twi', 'Wolof', 'Bambara', 'Haoussa', 'Zoulou'], [])
            + grp('Durée', ['< 30 min', '30 – 90 min', '> 90 min'], [])
            + f'</div><div class="abs" style="left:22px;right:22px;bottom:30px"><span class="btn p blk">Voir 18 résultats</span></div></div>')


def search_desk():
    sug = [('film', 'Kumasi Gold', 'Film · Ghana · 2024'), ('film', 'Kumasi, la nuit', 'Documentaire · Ghana'), ('user', 'Kwabena Owusu-Ansah', 'Réalisateur · 3 œuvres'),
           ('map-pin', 'Ghana', 'Pays · 46 œuvres'), ('languages', 'Twi', 'Langue · 21 œuvres')]
    sg = ''.join(f'<div class="it{" on" if i==0 else ""}" style="padding:12px 14px">{ic(a)}<div><div style="color:var(--t1);font-weight:600"><b style="color:var(--ambre)">Kuma</b>{b[4:] if b.startswith("Kuma") else b}</div><div style="font-size:11.5px;color:var(--t3);margin-top:2px">{c}</div></div></div>' for i, (a, b, c) in enumerate(sug))
    return (f'<div class="amb" style="background:radial-gradient(50% 40% at 50% 0%,rgba(255,122,26,.14),transparent 70%)"></div>{motif(.03)}'
            f'<div class="abs" style="left:0;right:0;top:0">{demo_bar()}{tnav("")}</div>'
            f'<div class="abs" style="left:240px;right:240px;top:150px">'
            f'<div class="inp fo" style="height:64px;border-radius:999px;font-size:20px;padding:0 26px">{ic("search", style="font-size:22px;color:var(--ambre)")}<span>Kuma</span><span style="width:2px;height:26px;background:var(--orange)"></span><span style="margin-left:auto" class="hint">Titre, acteur, réalisateur, producteur, pays, genre</span></div>'
            f'<div class="menu" style="margin-top:10px;padding:8px">{sg}</div>'
            f'<div style="margin-top:34px"><div class="h-sec">Recherches populaires</div><div style="display:flex;gap:9px;flex-wrap:wrap">'
            + ''.join(f'<span class="chip">{ic("trending-up")}{x}</span>' for x in ['Ọmọ Ọba', 'Comédies ivoiriennes', 'Films en éwé', 'Nollywood', 'Documentaires', 'Halima Danjuma'])
            + '</div></div></div>')


def search_results_mob():
    res = ['kumasi', 'kente', 'accra']
    return (f'{mstatus()}<div style="padding:6px 18px 0"><div class="inp fo" style="border-radius:999px;height:46px">{ic("search", style="color:var(--ambre)")}<span>Ghana</span><span style="margin-left:auto">{ic("x")}</span></div></div>'
            f'<div style="padding:16px 18px 0;display:flex;gap:8px"><span class="chip on" style="height:30px">Tout</span><span class="chip" style="height:30px">Films</span><span class="chip" style="height:30px">Séries</span><span class="chip" style="height:30px">Personnes</span></div>'
            f'<div style="padding:18px 18px 0"><div class="h-sec">Pays</div><div class="panel" style="padding:14px;display:flex;gap:12px;align-items:center"><span class="ibtn" style="background:rgba(255,122,26,.12);border-color:rgba(255,122,26,.4);color:var(--ambre)">{ic("map-pin")}</span><div><b>Ghana</b><div style="font-size:12px;color:var(--t3)">46 œuvres · twi, anglais</div></div><span style="margin-left:auto">{ic("chevron-right")}</span></div>'
            f'<div class="h-sec" style="margin-top:20px">Œuvres</div>'
            + ''.join(f'<div style="display:flex;gap:12px;margin-bottom:12px;align-items:center">{poster(P(i), 64, badges=False, title=False)}<div><b style="font-size:15px">{P(i)["t"]}</b><div style="font-size:12px;color:var(--t3);margin:3px 0 6px">{P(i)["type"]} · {P(i)["year"]} · {P(i)["genre"]}</div>{ACC[P(i)["acc"]]}</div></div>' for i in res)
            + f'<div class="h-sec" style="margin-top:14px">Personnes</div><div style="display:flex;gap:12px;align-items:center"><span class="avatar g">KO</span><div><b>Kwabena Owusu-Ansah</b><div style="font-size:12px;color:var(--t3)">Réalisateur · Ghana</div></div></div></div>{mtab("Recherche")}')


# ======================================================================= FICHE FILM
def detail_desk(w=F, state='prem_ok', country='Togo'):
    cast = ''.join(f'<div style="display:flex;gap:10px;align-items:center;width:200px"><span class="avatar{" g" if i%2 else ""}" style="width:44px;height:44px">{n[0]}{n.split()[-1][0]}</span><div><b style="font-size:13.5px">{n}</b><div style="font-size:11.5px;color:var(--t3)">{r}</div></div></div>'
                   for i, (n, r) in enumerate([(w['dir'], 'Réalisation'), (w['cast'][0], 'Rôle principal'), (w['cast'][1] if len(w['cast']) > 1 else '—', 'Rôle principal'), (w['prod'], 'Production')]))
    info = [('Pays', w['country']), ('Année', w['year']), ('Durée', w['dur']), ('Genre', w['genre']), ('Classification', w['age']), ('Producteur', w['prod'])]
    infos = ''.join(f'<div><div style="font-size:11px;color:var(--t3);text-transform:uppercase;letter-spacing:.12em;font-weight:700">{k}</div><div style="font-size:14px;font-weight:600;margin-top:4px">{v}</div></div>' for k, v in info)
    langs = (f'<div style="display:flex;gap:28px;margin-top:22px"><div><div class="h-sec" style="margin-bottom:8px">{ic("volume-2")} Langues audio</div><div style="display:flex;gap:6px">'
             + ''.join(f'<span class="chip" style="height:28px;font-size:12px">{l}</span>' for l in w['audio'])
             + f'</div></div><div><div class="h-sec" style="margin-bottom:8px">{ic("subtitles")} Sous-titres</div><div style="display:flex;gap:6px">'
             + ''.join(f'<span class="chip" style="height:28px;font-size:12px">{l}</span>' for l in w['subs']) + '</div></div></div>')
    sim = ''.join(poster(P(i), 150, fs=14) for i in ['harmattan', 'kola', 'mono', 'atakpame', 'griot', 'nko'])
    acc_line = {'prem_ok': '<span class="bdg b-prem">Premium</span> <span style="color:var(--green-l);font-weight:700">Inclus dans votre abonnement</span>',
                'need_loc': '<span class="bdg b-loc">Location</span> 48 h après lancement · 30 jours pour commencer',
                'geo': f'<span class="bdg b-free">{ic("globe")} Indisponible</span> Non diffusé en {country}'}.get(state, '')
    return (f'<div class="amb" style="background:radial-gradient(70% 60% at 75% 10%,{w["pal"][1]}77,transparent 70%)"></div>'
            f'<div class="abs" style="left:30%;top:0;right:0;height:600px">{art(w, kind="land")}'
            f'<div class="abs" style="inset:0;background:linear-gradient(90deg,rgba(15,13,22,.97) 0%,rgba(15,13,22,.75) 40%,rgba(15,13,22,.1) 75%),linear-gradient(0deg,#0F0D16 0%,rgba(15,13,22,0) 50%)"></div></div>'
            f'<div class="abs" style="left:0;right:0;top:0">{demo_bar(country)}{tnav("Films")}</div>'
            f'<div class="abs" style="left:64px;top:132px;width:720px">'
            f'<div style="display:flex;gap:8px;margin-bottom:14px">' + ''.join(f'<span class="bdg {"b-orig" if l=="Original" else "b-new" if l=="Nouveauté" else "b-excl"}">{l}</span>' for l in w['labels']) + '</div>'
            f'<div class="kicker">{w["country"]} · {w["year"]} · {w["genre"]}</div>'
            f'<div class="htitle" style="font-size:72px;margin:12px 0 16px">{w["t"]}</div>'
            f'<div class="meta">{acc_line}</div>'
            f'<div class="meta" style="margin-top:10px"><span>{w["dur"]}</span><span class="d"></span><span style="border:1px solid var(--line2);padding:1px 6px;border-radius:4px">{w["age"]}</span><span class="d"></span><span>HD</span><span class="d"></span><span>{ic("thumbs-up")} 2 140</span><span>{ic("heart")} 860</span></div>'
            f'<p class="syn" style="margin:16px 0 24px;max-width:600px">{w["syn"]}</p>'
            f'<div style="display:flex;gap:12px;align-items:center">{btns_for(w, state)}'
            f'<span class="ibtn" style="width:48px;height:48px">{ic("thumbs-up")}</span><span class="ibtn" style="width:48px;height:48px">{ic("heart")}</span><span class="ibtn" style="width:48px;height:48px">{ic("share-2")}</span></div></div>'
            f'{motif(.03, 560)}'
            f'<div class="abs" style="left:64px;right:64px;top:600px">'
            f'<div class="tabs"><div class="on">À propos</div><div>Distribution</div><div>Bande-annonce et extraits</div><div>Œuvres similaires</div></div>'
            f'<div style="display:grid;grid-template-columns:1fr 520px;gap:48px;margin-top:22px">'
            f'<div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:18px 24px">{infos}</div>{langs}</div>'
            f'<div><div class="h-sec">Équipe</div><div style="display:flex;flex-wrap:wrap;gap:16px">{cast}</div></div></div></div>')


def detail_mob(w=F, state='prem_ok'):
    big = {'prem_ok': f'<span class="btn p blk">{play_ic(16)}Regarder</span>',
           'need_loc': f'<span class="btn l blk">{ic("ticket")} Louer · {fcfa(PRICES["loc_rec"])}</span>',
           'either': f'<span class="btn p blk">{ic("crown")} Passer à Premium</span><span class="btn l blk" style="margin-top:10px">{ic("ticket")} Louer · {fcfa(PRICES["loc_new"])}</span>'}[state]
    return (f'<div class="amb" style="background:radial-gradient(90% 50% at 50% 0%,{w["pal"][1]}88,transparent 70%)"></div>'
            f'<div class="abs" style="left:0;right:0;top:0;height:300px">{art(w, kind="land")}<div class="abs" style="inset:0;background:linear-gradient(0deg,#0F0D16 0%,rgba(15,13,22,0) 60%)"></div>'
            f'<div class="abs" style="left:50%;top:150px;transform:translate(-50%,-50%);width:64px;height:64px;border-radius:50%;background:rgba(15,13,22,.55);border:1px solid rgba(255,255,255,.35);display:flex;align-items:center;justify-content:center">{play_ic(24,"#fff")}</div>'
            f'<div class="abs" style="left:16px;bottom:44px;font-size:11px;font-weight:600;color:var(--t2)">{ic("clapperboard")} Bande-annonce · 2 min 10</div></div>'
            f'<div class="abs" style="left:0;right:0;top:0">{mstatus()}<div style="display:flex;justify-content:space-between;padding:4px 16px"><span class="ibtn" style="background:rgba(15,13,22,.5)">{ic("arrow-left")}</span><span class="ibtn" style="background:rgba(15,13,22,.5)">{ic("share-2")}</span></div></div>'
            f'<div class="abs" style="left:20px;right:20px;top:282px">'
            f'<div class="kicker" style="font-size:10px">{w["country"]} · {w["year"]} · {w["genre"]}</div>'
            f'<div class="htitle" style="font-size:36px;margin:8px 0 10px">{w["t"]}</div>'
            f'<div class="meta" style="font-size:12.5px">{ACC[w["acc"]]}<span>{w["dur"]}</span><span class="d"></span><span>{w["age"]}</span><span class="d"></span><span>HD</span></div>'
            f'<div style="margin-top:16px">{big}</div>'
            f'<div style="display:flex;justify-content:space-around;margin:18px 0 6px;font-size:11px;color:var(--t2);text-align:center">'
            f'<div>{ic("plus", style="font-size:22px;display:block;margin:0 auto 5px")}Ma liste</div><div>{ic("thumbs-up", style="font-size:22px;display:block;margin:0 auto 5px")}J’aime</div><div>{ic("heart", style="font-size:22px;display:block;margin:0 auto 5px")}J’adore</div><div>{ic("share-2", style="font-size:22px;display:block;margin:0 auto 5px")}Partager</div></div>'
            f'<p class="syn" style="font-size:14px;margin-top:12px">{w["syn"]}</p>'
            f'<div style="margin-top:14px;font-size:12.5px;line-height:1.7;color:var(--t2)"><b style="color:var(--t1)">Audio :</b> {", ".join(w["audio"])}<br><b style="color:var(--t1)">Sous-titres :</b> {", ".join(w["subs"])}<br><b style="color:var(--t1)">Réalisation :</b> {w["dir"]}</div></div>')


def series_desk():
    w = P('omooba')
    eps = episodes(w)
    rows = ''.join(f'<div style="display:flex;gap:18px;align-items:center;padding:14px;border-radius:14px;{"background:rgba(255,255,255,.05);" if i==3 else ""}">'
                   f'<span style="font-size:22px;font-weight:800;color:var(--t3);width:26px">{i+1}</span>{land(w, 200, [100,100,100,62,None,None][i], "", play=(i==3), extra="flex:none")}'
                   f'<div style="flex:1"><div style="display:flex;gap:10px;align-items:center"><b style="font-size:15.5px">{e}</b><span style="margin-left:auto;font-size:12.5px;color:var(--t3)">{[52,48,55,51,49,58][i]} min</span></div>'
                   f'<p style="font-size:13px;color:var(--t2);line-height:1.5;margin-top:6px">{["La mort du roi plonge la cour dans le silence.", "Les chefs de lignée se réunissent en secret.", "Adéṣọlá découvre le poison.", "Un pacte avec les marchands du Nord.", "La princesse doit quitter Ọyọ.", "Le couronnement tourne au drame."][i]}</p></div></div>'
                   for i, e in enumerate(eps))
    return (f'<div class="amb" style="background:radial-gradient(60% 50% at 80% 0%,{w["pal"][1]}88,transparent 70%)"></div>'
            f'<div class="abs" style="left:0;right:0;top:0">{demo_bar()}{tnav("Séries")}</div>'
            f'<div class="abs" style="left:64px;top:124px;width:400px">{poster(w, 300, badges=True)}'
            f'<div style="margin-top:18px;display:flex;flex-direction:column;gap:10px"><span class="btn p">{play_ic(16)}Reprendre S1 · É4</span><span class="btn s">{ic("plus")} Ma liste</span></div></div>'
            f'<div class="abs" style="left:430px;right:64px;top:124px">'
            f'<div class="kicker">Nigeria · 2025 · Série historique · VO yoruba</div><div class="htitle" style="font-size:56px;margin:10px 0 12px">Ọmọ Ọba</div>'
            f'<div class="meta"><span class="bdg b-prem">Premium</span><span class="bdg b-loc">ou location de la saison · {fcfa(PRICES["loc_new"])}</span><span>2 saisons</span><span class="d"></span><span>16+</span></div>'
            f'<div style="display:flex;align-items:center;gap:14px;margin:22px 0 8px"><span class="chip on">Saison 1</span><span class="chip">Saison 2</span><span style="margin-left:auto;font-size:13px;color:var(--t3)">6 épisodes</span></div>'
            f'<div style="display:flex;flex-direction:column;gap:2px">{rows}</div></div>')


def explore_desk():
    tiles = [('Togo', 132, '#FF9A3D', 'Éwé · Mina · Français'), ('Nigeria', 214, '#3AAA35', 'Yoruba · Haoussa · Anglais'), ('Ghana', 46, '#F2C14E', 'Twi · Anglais'),
             ('Côte d’Ivoire', 88, '#FF7A1A', 'Bambara · Français'), ('Sénégal', 71, '#7FD36B', 'Wolof · Français'), ('Cameroun', 64, '#6FD3E0', 'Français · Anglais'), ('Afrique du Sud', 39, '#8F84FF', 'Zoulou · Anglais')]
    tl = ''.join(f'<div class="panel" style="height:150px;padding:20px;position:relative;overflow:hidden;{"outline:2px solid var(--orange);outline-offset:2px;" if i==0 else ""}">'
                 f'<div class="abs" style="right:-40px;top:-40px;width:180px;height:180px;border-radius:50%;background:radial-gradient(circle,{c}66,transparent 70%)"></div>'
                 f'<div style="font-size:24px;font-weight:800;position:relative">{n}</div><div style="font-size:12.5px;color:var(--t2);margin-top:4px;position:relative">{l}</div>'
                 f'<div class="abs" style="left:20px;bottom:18px;font-size:13px;font-weight:700">{k} œuvres {ic("arrow-right")}</div></div>' for i, (n, k, c, l) in enumerate(tiles))
    langs = ''.join(f'<span class="chip" style="height:40px;font-size:14px">{l}</span>' for l in ['Français', 'Anglais', 'Éwé', 'Mina', 'Yoruba', 'Twi', 'Wolof', 'Bambara', 'Haoussa', 'Zoulou'])
    return (f'<div class="amb" style="background:radial-gradient(60% 40% at 30% 0%,rgba(58,170,53,.18),transparent 70%)"></div>{motif(.035)}'
            f'<div class="abs" style="left:0;right:0;top:0">{demo_bar()}{tnav("Explorer l’Afrique")}</div>'
            f'<div class="abs" style="left:64px;right:64px;top:130px">'
            f'<div class="kicker">Explorer l’Afrique</div><div style="font-size:46px;font-weight:900;letter-spacing:-.02em;margin:10px 0 6px">Un continent, <i style="font-weight:800;color:#5BD455">mille récits</i></div>'
            f'<p class="syn" style="max-width:640px">Parcourez le catalogue par pays d’origine ou par langue parlée. Chaque fiche distingue la langue audio des sous-titres disponibles.</p>'
            f'<div class="h-sec" style="margin-top:30px">Par pays</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px">{tl}'
            f'<div class="panel" style="height:150px;padding:20px;display:flex;flex-direction:column;justify-content:center;color:var(--t2);font-size:13px;border-style:dashed">{ic("plus", style="font-size:22px")}<br>D’autres pays arrivent au fil des partenariats</div></div>'
            f'<div class="h-sec" style="margin-top:30px">Par langue</div><div style="display:flex;gap:10px;flex-wrap:wrap">{langs}</div></div>')


def collection_desk():
    ids = ['harmattan', 'kola', 'kano', 'accra', 'kribi', 'griot', 'pagne', 'bobines', 'caplumiere', 'nko']
    return (f'<div class="amb" style="background:radial-gradient(70% 60% at 80% 0%,#A82A4A88,transparent 70%)"></div>'
            f'<div class="abs" style="left:0;right:0;top:0">{demo_bar()}{tnav("Accueil")}</div>'
            f'<div class="abs" style="left:64px;top:140px;width:560px"><div class="kicker">Collection · 12 œuvres</div>'
            f'<div class="htitle" style="font-size:64px;margin:12px 0 16px">Voix <i>de femmes</i></div>'
            f'<p class="syn">Réalisatrices, héroïnes, conteuses : douze œuvres qui racontent l’Afrique contemporaine à la première personne. Une sélection de la rédaction Yiroplay, renouvelée chaque mois.</p>'
            f'<div style="display:flex;gap:12px;margin-top:22px"><span class="btn p">{play_ic(16)}Lecture aléatoire</span><span class="btn s">{ic("share-2")} Partager</span></div></div>'
            f'<div class="abs" style="right:40px;top:120px;display:flex">'
            + ''.join(f'<div style="transform:rotate({r}deg) translateY({t}px);margin-left:-60px">{poster(P(i), 210, badges=False)}</div>' for i, r, t in [('kano', -8, 30), ('harmattan', -2, 0), ('kola', 6, 24)])
            + f'</div>{motif(.03, 520)}<div class="abs" style="left:64px;right:0;top:560px;display:flex;gap:16px">' + ''.join(poster(P(i), 180) for i in ids) + '</div>')


# ======================================================================= ESPACE PERSONNEL (mobile)
def mylist_mob():
    ids = ['kara', 'zinder', 'accra', 'soweto', 'caplumiere', 'sahel']
    return (f'{mstatus()}{mtop(right="<span class=\'ibtn\'>" + ic("sliders-horizontal") + "</span>")}'
            f'<div style="padding:8px 18px 0"><div style="font-size:28px;font-weight:800">Ma liste</div><div style="font-size:12.5px;color:var(--t3);margin-top:4px">6 œuvres à regarder plus tard</div>'
            f'<div style="display:flex;gap:8px;margin-top:14px"><span class="chip on" style="height:30px">Tout</span><span class="chip" style="height:30px">Films</span><span class="chip" style="height:30px">Séries</span></div>'
            f'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:16px">' + ''.join(poster(P(i), 110, fs=12, credit=False) for i in ids) + '</div></div>'
            f'<div class="toast ok abs" style="left:16px;right:16px;bottom:100px;z-index:35">{ic("circle-check")}<div><b>Ajouté à Ma liste</b><span>Jozi Tapes · <span class="lnk">Annuler</span></span></div></div>{mtab("Ma liste")}')


def history_mob():
    items = [('omooba', 62, 'S1 · É4 · hier'), ('abidjan', 35, 'Il y a 2 jours'), ('mono', 80, 'Il y a 3 jours'), ('kumasi', 100, 'Terminé · 12 déc.'), ('teranga', 100, 'Terminé · 9 déc.')]
    rows = ''.join(f'<div style="display:flex;gap:12px;align-items:center;margin-bottom:14px">{land(P(i), 132, p, "", play=False, extra="flex:none")}'
                   f'<div style="flex:1"><b style="font-size:14px">{P(i)["t"]}</b><div style="font-size:11.5px;color:var(--t3);margin-top:3px">{s}</div>'
                   f'<div style="margin-top:8px;font-size:11.5px;font-weight:700;color:{"var(--green-l)" if p==100 else "var(--ambre)"}">{"Vu " + ic("check") if p==100 else "Reprendre " + ic("arrow-right")}</div></div></div>' for i, p, s in items)
    return (f'{mstatus()}{mtop(back=True, title="Historique")}<div style="padding:10px 18px 0">'
            f'<div class="tabs" style="gap:20px;margin-bottom:16px"><div class="on">Reprendre</div><div>Historique</div></div>{rows}'
            f'<div class="lnk" style="font-size:12.5px;text-align:center;margin-top:8px">Effacer l’historique</div></div>{mtab("Profil")}')


def rentals_mob():
    def item(w, s, t, cls):
        return (f'<div class="panel" style="padding:12px;display:flex;gap:12px;margin-bottom:12px">{poster(w, 70, badges=False, title=False)}'
                f'<div style="flex:1"><b style="font-size:14.5px">{w["t"]}</b><div style="margin:6px 0 8px"><span class="st {cls}">{s}</span></div><div style="font-size:12px;color:var(--t2);line-height:1.45">{t}</div></div></div>')
    return (f'{mstatus()}{mtop(back=True, title="Mes locations")}<div style="padding:10px 18px 0">'
            + item(P('nko'), 'En cours', f'{ic("timer")} <b style="color:var(--t1)">41 h 12 min</b> restantes<div class="pbar or" style="margin-top:8px"><b style="width:14%"></b></div>', 'st-rev')
            + item(P('douala'), 'Non commencée', f'{ic("calendar")} À commencer avant le <b style="color:var(--t1)">14 janvier</b> · 48 h dès le premier lancement', 'st-sub')
            + item(P('soweto'), 'Expirée', 'Expirée le 2 décembre · <span class="lnk">Louer à nouveau</span>', 'st-draft')
            + f'<div class="panel" style="padding:16px;margin-top:6px;display:flex;gap:12px;align-items:center;background:rgba(58,170,53,.08);border-color:rgba(58,170,53,.3)">{ic("crown", style="font-size:22px;color:var(--green-l)")}<div style="font-size:12.5px;color:var(--t2)"><b style="color:var(--t1)">Abonné Premium ?</b> −20 % sur les locations éligibles.</div></div></div>{mtab("Profil")}')


def profile_mob():
    rows = [('crown', 'Mon abonnement', 'Premium mensuel · renouvellement le 21 janv.'), ('ticket', 'Mes locations', '1 en cours'), ('history', 'Historique', ''),
            ('languages', 'Langues', 'Interface : français · Audio préféré : VO'), ('bell', 'Notifications', ''), ('settings', 'Lecture et données', 'Qualité automatique'),
            ('shield-check', 'Confidentialité', ''), ('log-out', 'Se déconnecter', '')]
    rr = ''.join(f'<div style="display:flex;gap:14px;align-items:center;padding:13px 0;border-bottom:1px solid var(--line)">{ic(a, style="font-size:19px;color:var(--t2)")}<div style="flex:1"><div style="font-size:14.5px;font-weight:600">{b}</div>{f"<div style=font-size:11.5px;color:var(--t3);margin-top:2px>{c}</div>" if c else ""}</div>{ic("chevron-right", style="color:var(--t3)")}</div>' for a, b, c in rows)
    return (f'{mstatus()}{mtop(right="")}<div style="padding:6px 20px 0">'
            f'<div style="display:flex;gap:14px;align-items:center"><span class="avatar" style="width:58px;height:58px;font-size:20px">AD</span><div><div style="font-size:20px;font-weight:800">Akossiwa D.</div><div style="font-size:12.5px;color:var(--t3)">spectateur.premium@demo.yiroplay</div></div></div>'
            f'<div class="panel" style="margin-top:16px;padding:14px 16px;display:flex;align-items:center;gap:12px;background:linear-gradient(90deg,rgba(58,170,53,.16),rgba(58,170,53,.04));border-color:rgba(58,170,53,.35)">'
            f'<span class="bdg b-prem">Premium</span><span style="font-size:12.5px;color:var(--t2)">Sans publicité · HD · Exclusivités</span></div>{rr}</div>{mtab("Profil")}')


def notif_mob():
    items = [('sparkles', 'Nouveau : La Nuit des Ancêtres', 'Le film de Blaise Fotso est disponible.', 'Il y a 2 h', True),
             ('timer', 'Location bientôt expirée', 'Il vous reste 6 h pour finir Ŋkɔ Ɖeka.', 'Il y a 5 h', True),
             ('circle-check', 'Paiement confirmé', 'Premium mensuel · 1 500 FCFA (démo).', 'Hier', False),
             ('play', 'Nouvel épisode', 'Ọmọ Ọba · S2 É1 est en ligne.', '18 déc.', False)]
    it = ''.join(f'<div style="display:flex;gap:12px;padding:14px 0;border-bottom:1px solid var(--line)"><span class="ibtn" style="{"color:var(--ambre);border-color:rgba(255,122,26,.4)" if n else ""}">{ic(a)}</span>'
                 f'<div style="flex:1"><b style="font-size:14px">{b}</b><div style="font-size:12.5px;color:var(--t2);margin-top:3px">{c}</div><div style="font-size:11px;color:var(--t3);margin-top:5px">{d}</div></div>{"<span style=width:8px;height:8px;border-radius:50%;background:var(--orange);margin-top:6px></span>" if n else ""}</div>' for a, b, c, d, n in items)
    return f'{mstatus()}{mtop(back=True, title="Notifications", right="<span class=lnk style=font-size:12px>Tout lire</span>")}<div style="padding:0 18px">{it}</div>{mtab("Profil")}'


# ======================================================================= LECTEUR
def player_desk(ad=False, panel=False, end=False):
    w = F
    frame = f'<div class="frame">{art(w, kind="land")}</div>'
    top = (f'<div class="abs" style="left:32px;right:32px;top:28px;display:flex;align-items:center;gap:16px;z-index:5">'
           f'<span class="ibtn" style="background:rgba(0,0,0,.4)">{ic("arrow-left")}</span><div><div style="font-size:12px;color:var(--t2)">Vous regardez</div><b style="font-size:17px">Les Bobines de Lomé</b></div>'
           f'<span style="margin-left:auto;position:static" class="democred">{ic("info")} Vidéo de démonstration — film libre (Creative Commons BY), crédité</span></div>')
    bottom = (f'<div class="abs ctrl" style="left:32px;right:32px;bottom:26px;z-index:5">'
              f'<div style="display:flex;align-items:center;gap:14px;font-size:13px;font-weight:600"><span>48:12</span><div class="tl" style="flex:1"><div class="buf" style="width:55%"></div><div class="pl" style="width:43%"></div><div class="kn" style="left:43%"></div></div><span>1:52:00</span></div>'
              f'<div style="display:flex;align-items:center;gap:22px;margin-top:16px;font-size:26px">{ic("circle-pause", style="font-size:34px")}{ic("rotate-ccw")}{ic("rotate-cw")}{ic("volume-2")}'
              f'<div style="width:90px;height:4px;border-radius:2px;background:rgba(255,255,255,.3);position:relative"><b style="position:absolute;left:0;top:0;bottom:0;width:70%;background:#fff;border-radius:2px"></b></div>'
              f'<span style="margin-left:auto;font-size:13px;font-weight:700;border:1px solid rgba(255,255,255,.4);border-radius:6px;padding:3px 8px">HD</span>{ic("subtitles")}{ic("list-video")}{ic("cast")}{ic("picture-in-picture-2")}{ic("maximize")}</div></div>')
    extra = ''
    if panel:
        extra = (f'<div class="menu abs" style="right:32px;bottom:120px;width:520px;padding:18px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:20px;z-index:6">'
                 f'<div><div class="h-sec">{ic("volume-2")} Audio</div>' + ''.join(f'<div class="it{" on" if i==0 else ""}">{ic("check") if i==0 else "<span style=width:16px></span>"}{l}</div>' for i, l in enumerate(['Éwé (VO)', 'Français'])) + '</div>'
                 f'<div><div class="h-sec">{ic("subtitles")} Sous-titres</div>' + ''.join(f'<div class="it{" on" if i==1 else ""}">{ic("check") if i==1 else "<span style=width:16px></span>"}{l}</div>' for i, l in enumerate(['Désactivés', 'Français', 'Anglais'])) + '<div class="lnk" style="font-size:12px;padding:6px 12px">Taille et style…</div></div>'
                 f'<div><div class="h-sec">{ic("gauge")} Qualité</div>' + ''.join(f'<div class="it{" on" if i==0 else ""}">{ic("check") if i==0 else "<span style=width:16px></span>"}{l}</div>' for i, l in enumerate(['Auto (720p)', '1080p HD', '480p', 'Économie de données'])) + '</div></div>')
        extra += '<div class="abs" style="left:0;right:0;bottom:140px;text-align:center;z-index:5"><span style="background:rgba(0,0,0,.6);padding:6px 12px;border-radius:6px;font-size:22px;font-weight:600">— Grand-père filmait tout. Même ce qu’il ne fallait pas.</span></div>'
    if ad:
        frame = f'<div class="frame" style="background:radial-gradient(60% 60% at 50% 40%,#3AAA35,#0F2A18 80%)"></div><div class="abs" style="left:0;right:0;top:330px;text-align:center;z-index:3"><img src="assets/logo-negatif.png" style="height:120px;margin:0 auto"><div style="font-size:22px;font-weight:300;letter-spacing:.5em;margin-top:18px">LE CINÉMA AFRICAIN, PARTOUT</div></div>'
        top = (f'<div class="abs" style="left:32px;top:28px;z-index:5;display:flex;gap:10px;align-items:center"><span class="bdg b-new" style="font-size:11px">Publicité · 1 sur 2</span><span style="font-size:13px;color:var(--t2)">Spot de démonstration — auto-promotion Yiroplay</span></div>'
               f'<div class="abs" style="right:32px;bottom:110px;z-index:5"><span class="btn s" style="background:rgba(0,0,0,.6)">Passer la publicité {ic("skip-forward")}</span><div style="font-size:11.5px;color:var(--t2);text-align:right;margin-top:8px">Disponible après 5 s</div></div>'
               f'<div class="abs" style="left:32px;bottom:110px;z-index:5;width:520px" class="panel"><div style="display:flex;gap:12px;align-items:center;background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.15);border-radius:12px;padding:12px 14px">{ic("crown", style="font-size:22px;color:var(--green-l)")}<div style="font-size:13px;color:var(--t2)"><b style="color:var(--t1)">Pas de publicité avec Premium</b> · dès {fcfa(PRICES["week"])} / semaine</div><span class="btn gr xs" style="margin-left:auto">Découvrir</span></div></div>')
        bottom = (f'<div class="abs ctrl" style="left:32px;right:32px;bottom:30px;z-index:5"><div style="display:flex;align-items:center;gap:14px;font-size:13px;font-weight:600">{ic("circle-pause", style="font-size:26px")}<span>0:07 / 0:20</span>'
                  f'<div class="tl" style="flex:1"><div class="pl" style="width:35%;background:var(--ambre)"></div></div><span>{ic("volume-2")}</span></div></div>')
    if end:
        extra = (f'<div class="abs" style="inset:0;background:rgba(10,8,16,.72);z-index:4"></div>'
                 f'<div class="abs" style="left:80px;top:220px;z-index:6;width:560px"><div class="kicker">Ensuite sur Yiroplay</div><div style="font-size:44px;font-weight:900;margin:12px 0 8px">Harmattan</div>'
                 f'<p class="syn">{P("harmattan")["syn"]}</p><div style="display:flex;gap:12px;margin-top:20px"><span class="btn p">{play_ic(16)}Lecture dans 8 s</span><span class="btn s">Revoir le générique</span></div>'
                 f'<div style="display:flex;gap:12px;align-items:center;margin-top:26px;font-size:13px;color:var(--t2)">Vous avez aimé ? <span class="chip">{ic("thumbs-up")} J’aime</span><span class="chip or">{ic("heart")} J’adore</span></div></div>'
                 f'<div class="abs" style="right:80px;top:200px;z-index:6;display:flex;gap:14px">' + ''.join(poster(P(i), 170) for i in ['harmattan', 'kola', 'mono']) + '</div>')
        bottom = ''
    return f'{frame}<div class="ov"></div>{top}{extra}{bottom}'


def player_mob_land():
    w = F
    return (f'<div class="frame abs" style="inset:0">{art(w, kind="land")}</div><div class="ov abs" style="inset:0;background:linear-gradient(0deg,rgba(0,0,0,.85),rgba(0,0,0,0) 40%,rgba(0,0,0,0) 70%,rgba(0,0,0,.6))"></div>'
            f'<div class="abs" style="left:40px;right:40px;top:22px;display:flex;align-items:center;gap:12px;font-size:20px">{ic("arrow-left")}<b style="font-size:14px">Les Bobines de Lomé</b><span style="margin-left:auto;display:flex;gap:18px">{ic("cast")}{ic("lock")}</span></div>'
            f'<div class="abs" style="left:50%;top:50%;transform:translate(-50%,-50%);display:flex;gap:56px;align-items:center;font-size:30px">{ic("rotate-ccw")}<span style="width:68px;height:68px;border-radius:50%;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center">{ic("pause", style="font-size:32px")}</span>{ic("rotate-cw")}</div>'
            f'<div class="abs" style="left:40px;right:40px;bottom:26px"><div style="display:flex;gap:12px;align-items:center;font-size:12px;font-weight:600"><span>48:12</span><div class="tl" style="flex:1"><div class="pl" style="width:43%"></div><div class="kn" style="left:43%"></div></div><span>-1:03:48</span></div>'
            f'<div style="display:flex;gap:22px;margin-top:12px;font-size:12.5px;font-weight:600;color:var(--t2)"><span>{ic("subtitles")} Audio et sous-titres</span><span>{ic("gauge")} Qualité auto</span><span style="margin-left:auto">{ic("list-video")} Épisodes</span></div></div>')


def player_states_mob(kind):
    w = F
    base = f'<div class="abs" style="inset:0">{art(w, kind="land")}</div><div class="abs" style="inset:0;background:rgba(5,4,8,.78)"></div>'
    if kind == 'slow':
        return (base + f'<div class="abs" style="left:50%;top:50%;transform:translate(-50%,-50%);text-align:center;width:420px">{ic("loader-circle", style="font-size:40px;color:var(--ambre)")}'
                f'<div style="font-size:16px;font-weight:700;margin-top:12px">Connexion lente détectée</div><div style="font-size:12.5px;color:var(--t2);margin-top:6px">Qualité réduite à 360p pour éviter les coupures.</div>'
                f'<div style="display:flex;gap:10px;justify-content:center;margin-top:14px"><span class="btn s xs">Garder 360p</span><span class="btn s xs">Économie de données</span></div></div>')
    if kind == 'error':
        return (base + f'<div class="abs" style="left:50%;top:50%;transform:translate(-50%,-50%);text-align:center;width:460px">{ic("wifi-off", style="font-size:40px;color:#FF8A8D")}'
                f'<div style="font-size:16px;font-weight:700;margin-top:12px">La lecture s’est interrompue</div><div style="font-size:12.5px;color:var(--t2);margin-top:6px">Nous reprendrons à 48:12 dès le retour du réseau. Code : RES-01</div>'
                f'<div style="display:flex;gap:10px;justify-content:center;margin-top:14px"><span class="btn p xs">{ic("refresh-cw")} Réessayer</span><span class="btn s xs">Signaler un problème</span></div></div>')
    return (base + f'<div class="abs" style="left:50%;top:50%;transform:translate(-50%,-50%);text-align:center;width:460px">{ic("lock", style="font-size:40px;color:var(--ambre)")}'
            f'<div style="font-size:16px;font-weight:700;margin-top:12px">Votre location a expiré</div><div style="font-size:12.5px;color:var(--t2);margin-top:6px">Les 48 h d’accès à Ŋkɔ Ɖeka sont écoulées.</div>'
            f'<div style="display:flex;gap:10px;justify-content:center;margin-top:14px"><span class="btn l xs">{ic("ticket")} Louer à nouveau · 1 000 FCFA</span></div></div>')


# ======================================================================= ACCÈS ET PAIEMENTS
def paywall_desk():
    return (detail_desk(P('kribi'), 'free_ads')
            + f'<div class="scrim"></div><div class="modal abs" style="left:50%;top:50%;transform:translate(-50%,-50%);width:520px;padding:34px;z-index:50">'
            f'<span class="abs" style="right:20px;top:20px;color:var(--t3)">{ic("x", style="font-size:20px")}</span>'
            f'<img src="assets/symbole-negatif.png" style="height:44px"><div style="font-size:26px;font-weight:800;margin:18px 0 8px;line-height:1.15">Créez votre compte gratuit pour regarder « Les Marées de Kribi »</div>'
            f'<p class="syn" style="font-size:14px">Le catalogue et les bandes-annonces sont libres d’accès. Pour lancer un film, il suffit d’un compte gratuit — sans carte bancaire.</p>'
            f'<div style="display:flex;flex-direction:column;gap:10px;margin:18px 0"><div style="display:flex;gap:10px;font-size:13.5px;color:var(--t2)">{ic("circle-check", style="color:var(--green-l)")}Films gratuits avec publicité</div>'
            f'<div style="display:flex;gap:10px;font-size:13.5px;color:var(--t2)">{ic("circle-check", style="color:var(--green-l)")}Ma liste et reprise de lecture sur tous vos écrans</div>'
            f'<div style="display:flex;gap:10px;font-size:13.5px;color:var(--t2)">{ic("circle-check", style="color:var(--green-l)")}Passez à Premium quand vous voulez</div></div>'
            f'<span class="btn p blk lg">Créer un compte gratuit</span><div style="text-align:center;font-size:13px;color:var(--t2);margin-top:14px">Déjà inscrit ? <span class="lnk">Se connecter</span></div></div>')


def plans_desk():
    def plan(n, p, per, note, hl=False, save=''):
        return (f'<div class="panel" style="width:330px;padding:28px;position:relative;{"border-color:var(--orange);background:linear-gradient(180deg,rgba(255,122,26,.12),rgba(255,255,255,.03));box-shadow:0 30px 60px -20px rgba(255,122,26,.35);" if hl else ""}">'
                + (f'<span class="bdg b-new abs" style="top:-12px;left:28px;background:var(--orange);color:var(--ink);border:0">Le plus choisi</span>' if hl else '')
                + f'<div style="font-size:15px;font-weight:700;color:var(--t2)">{n}</div><div style="display:flex;align-items:baseline;gap:6px;margin:14px 0 4px"><span style="font-size:44px;font-weight:900;letter-spacing:-.03em">{p}</span><span style="font-size:14px;color:var(--t2);font-weight:600">FCFA / {per}</span></div>'
                f'<div style="font-size:12.5px;color:{"var(--green-l)" if save else "var(--t3)"};font-weight:600;min-height:18px">{save or note}</div>'
                f'<div style="height:1px;background:var(--line);margin:18px 0"></div>'
                + ''.join(f'<div style="display:flex;gap:10px;font-size:13.5px;color:var(--t2);margin-bottom:10px">{ic("check", style="color:var(--green-l)")}{x}</div>' for x in ['Catalogue Premium et exclusivités', 'Aucune publicité', 'Qualité HD si disponible', '−20 % sur les locations'])
                + f'<span class="btn {"p" if hl else "s"} blk" style="margin-top:12px">Choisir {n.lower()}</span></div>')
    return (f'<div class="amb" style="background:radial-gradient(60% 50% at 50% 0%,rgba(58,170,53,.2),transparent 70%)"></div>{motif(.035)}'
            f'<div class="abs" style="left:0;right:0;top:0">{demo_bar()}{tnav("")}</div>'
            f'<div class="abs" style="left:0;right:0;top:120px;text-align:center"><span class="bdg b-prem">Premium</span><div style="font-size:44px;font-weight:900;letter-spacing:-.02em;margin:14px 0 8px">Le cinéma africain, <i style="font-weight:800;color:#5BD455">sans interruption</i></div>'
            f'<p class="syn">Payez à la semaine, au mois ou à l’année avec Mobile Money ou carte. Sans engagement.</p>'
            f'<div style="margin-top:10px"><span class="est">{ic("info")} Prix de démonstration — aucun paiement réel</span></div></div>'
            f'<div class="abs" style="left:0;right:0;top:350px;display:flex;justify-content:center;gap:24px">'
            + plan('Hebdomadaire', '500', 'semaine', 'Idéal pour essayer')
            + plan('Mensuelle', '1 500', 'mois', '', True, 'Économisez 30 % par rapport à la semaine')
            + plan('Annuelle', '15 000', 'an', '', False, '2 mois offerts')
            + '</div>')


def momo_mob(step):
    head = f'{mstatus()}{mtop(back=True, title="Paiement", right="<span class=est style=font-size:9px>Démo</span>")}'
    recap = (f'<div class="panel" style="padding:14px 16px;display:flex;align-items:center;gap:12px"><span class="bdg b-prem">Premium</span><div style="flex:1;font-size:13px;color:var(--t2)">Mensuelle · sans engagement</div><b>1 500 FCFA</b></div>')
    if step == 1:
        ops = [('TMoney', 'Togocom', True), ('Flooz', 'Moov Africa', False), ('Carte bancaire', 'Visa, Mastercard', False)]
        body = recap + '<div class="h-sec" style="margin-top:22px">Moyen de paiement</div>' + ''.join(
            f'<div class="panel" style="padding:16px;display:flex;gap:14px;align-items:center;margin-bottom:10px;{"border-color:var(--orange);background:rgba(255,122,26,.08)" if on else ""}">'
            f'<span class="ibtn" style="width:42px;height:42px;border-radius:12px">{ic("smartphone" if i<2 else "credit-card")}</span><div style="flex:1"><b>{n}</b><div style="font-size:12px;color:var(--t3)">{o}</div></div><span class="rad{" on" if on else ""}"></span></div>' for i, (n, o, on) in enumerate(ops))
        body += f'<div class="fld" style="margin-top:14px"><label>Numéro TMoney</label><div class="inp fo"><span style="color:var(--t2);font-weight:600">TG +228</span><span style="width:1px;height:22px;background:var(--line2)"></span>90 12 34 56</div><div class="hint">{ic("info")} Numéro fictif proposé pour la démonstration</div></div>'
        cta = '<span class="btn p blk lg">Payer 1 500 FCFA</span>'
    elif step == 2:
        body = (recap + f'<div style="text-align:center;margin-top:60px"><div style="width:110px;height:110px;border-radius:50%;margin:0 auto;border:3px solid rgba(255,122,26,.25);border-top-color:var(--orange);display:flex;align-items:center;justify-content:center">{ic("smartphone", style="font-size:40px;color:var(--ambre)")}</div>'
                f'<div style="font-size:20px;font-weight:800;margin-top:24px">Validez sur votre téléphone</div><p class="syn" style="font-size:14px;margin-top:8px">Une demande de paiement TMoney a été envoyée au <b style="color:var(--t1)">90 12 34 56</b>. Saisissez votre code secret pour confirmer.</p>'
                f'<div style="font-size:13px;color:var(--t3);margin-top:16px">{ic("clock")} En attente · 1 min 42</div></div>')
        cta = '<span class="btn s blk">Annuler</span><div style="text-align:center;font-size:12px;color:var(--t3);margin-top:10px">Démo : la validation est simulée automatiquement</div>'
    elif step == 3:
        body = (f'<div style="text-align:center;margin-top:70px"><div style="width:110px;height:110px;border-radius:50%;margin:0 auto;background:radial-gradient(circle,rgba(58,170,53,.35),transparent 70%);display:flex;align-items:center;justify-content:center">{ic("circle-check", style="font-size:64px;color:var(--green-l)")}</div>'
                f'<div style="font-size:24px;font-weight:800;margin-top:20px">Bienvenue dans Premium</div><p class="syn" style="font-size:14px;margin-top:8px">Paiement de démonstration confirmé. Votre abonnement est actif jusqu’au <b style="color:var(--t1)">21 janvier 2027</b>.</p></div>'
                f'<div class="panel" style="margin-top:26px;padding:16px;font-size:13px;color:var(--t2);line-height:1.8"><div style="display:flex"><span>Formule</span><b style="margin-left:auto;color:var(--t1)">Mensuelle</b></div><div style="display:flex"><span>Montant</span><b style="margin-left:auto;color:var(--t1)">1 500 FCFA</b></div><div style="display:flex"><span>Référence</span><b style="margin-left:auto;color:var(--t1)">DEMO-7F3A21</b></div></div>')
        cta = '<span class="btn p blk lg">Commencer à regarder</span>'
    else:
        body = (f'<div style="text-align:center;margin-top:70px">{ic("circle-x", style="font-size:64px;color:#FF8A8D")}'
                f'<div style="font-size:22px;font-weight:800;margin-top:20px">Paiement non abouti</div><p class="syn" style="font-size:14px;margin-top:8px">L’opérateur a refusé la demande. <b style="color:var(--t1)">Aucun montant n’a été débité.</b> Vérifiez votre solde ou choisissez un autre moyen.</p></div>')
        cta = '<span class="btn p blk lg">Réessayer</span><span class="btn s blk" style="margin-top:10px">Changer de moyen de paiement</span>'
    return f'{head}<div style="padding:12px 20px">{body}</div><div class="abs" style="left:20px;right:20px;bottom:34px">{cta}</div>'


def rent_modal_desk():
    w = P('douala')
    return (detail_desk(w, 'need_loc')
            + f'<div class="scrim"></div><div class="modal abs" style="left:50%;top:50%;transform:translate(-50%,-50%);width:600px;padding:32px;z-index:50">'
            f'<div style="display:flex;gap:20px">{poster(w, 130, badges=False)}<div><div class="kicker" style="font-size:10px">Location</div><div style="font-size:26px;font-weight:800;margin:8px 0">Douala Connexion</div>'
            f'<div style="font-size:13px;color:var(--t2);line-height:1.7">{ic("calendar")} 30 jours pour commencer<br>{ic("timer")} 48 h d’accès dès le premier lancement<br>{ic("monitor")} Sur tous vos écrans</div></div></div>'
            f'<div class="panel" style="padding:16px;margin:22px 0;font-size:13.5px;color:var(--t2);line-height:1.9"><div style="display:flex"><span>Prix de location</span><span style="margin-left:auto;text-decoration:line-through">1 000 FCFA</span></div>'
            f'<div style="display:flex"><span>{ic("crown", style="color:var(--green-l)")} Réduction Premium −20 %</span><b style="margin-left:auto;color:var(--green-l)">−200 FCFA</b></div><div style="height:1px;background:var(--line);margin:6px 0"></div>'
            f'<div style="display:flex;font-size:16px"><b style="color:var(--t1)">Total</b><b style="margin-left:auto;color:var(--t1)">800 FCFA</b></div></div>'
            f'<div style="display:flex;gap:12px"><span class="btn s" style="flex:1">Annuler</span><span class="btn l" style="flex:2">{ic("ticket")} Louer pour 800 FCFA</span></div>'
            f'<div style="text-align:center;margin-top:12px"><span class="est">{ic("info")} Paiement de démonstration</span></div></div>')


# ======================================================================= AUTHENTIFICATION
def login_desk():
    acc = [('user', 'Spectateur gratuit', 'spectateur@demo.yiroplay', ''), ('crown', 'Spectateur Premium', 'premium@demo.yiroplay', 'g'), ('clapperboard', 'Producteur', 'producteur@demo.yiroplay', ''), ('shield-check', 'Administrateur', 'admin@demo.yiroplay', '')]
    ac = ''.join(f'<div class="panel" style="padding:9px 14px;display:flex;gap:12px;align-items:center"><span class="ibtn" style="{"color:var(--green-l);border-color:rgba(58,170,53,.5)" if g else ""}">{ic(a)}</span><div style="flex:1"><b style="font-size:14px">{b}</b><div style="font-size:11.5px;color:var(--t3)">{c}</div></div><span class="btn s xs">Entrer {ic("arrow-right")}</span></div>' for a, b, c, g in acc)
    w = P('harmattan')
    return (f'<div class="abs" style="left:0;top:0;bottom:0;width:720px">{art(w, s="sun")}<div class="abs" style="inset:0;background:linear-gradient(90deg,rgba(15,13,22,.1),#0F0D16 98%)"></div>'
            f'<div class="abs" style="left:56px;bottom:60px;width:480px"><img src="assets/logo-negatif.png" style="height:64px"><div style="display:flex;gap:14px;align-items:center;margin-top:-2px"><span style="width:1px;height:0"></span></div>'
            f'<div style="font-size:15px;font-weight:300;letter-spacing:.5em;margin-top:10px;color:var(--green-l)">M O V I E</div>'
            f'<div style="font-size:30px;font-weight:800;margin-top:26px;line-height:1.2">Le cinéma africain, sur tous vos écrans.</div></div></div>'
            f'<div class="abs" style="left:0;right:0;top:0;z-index:20">{demo_bar()}</div>'
            f'<div class="abs" style="left:800px;right:110px;top:70px">'
            f'<div style="font-size:32px;font-weight:800">Connexion</div><div style="font-size:14px;color:var(--t2);margin-top:6px">Heureux de vous revoir.</div>'
            f'<div style="display:flex;flex-direction:column;gap:16px;margin-top:26px"><div class="fld"><label>Adresse e-mail ou téléphone</label><div class="inp ph">{ic("mail")}vous@exemple.com</div></div>'
            f'<div class="fld"><label>Mot de passe</label><div class="inp ph">{ic("key-round")}••••••••<span style="margin-left:auto">{ic("eye")}</span></div><span class="lnk" style="font-size:12.5px;align-self:flex-end">Mot de passe oublié ?</span></div>'
            f'<span class="btn p blk lg">Se connecter</span><div style="text-align:center;font-size:13px;color:var(--t2)">Pas encore de compte ? <span class="lnk">Créer un compte</span> · <span class="lnk">Espace producteur</span></div></div>'
            f'<div style="display:flex;align-items:center;gap:12px;margin:28px 0 14px"><span style="flex:1;height:1px;background:var(--line)"></span><span class="est">{ic("sparkles")} Comptes de démonstration</span><span style="flex:1;height:1px;background:var(--line)"></span></div>'
            f'<div style="display:flex;flex-direction:column;gap:8px">{ac}</div></div>')


def signup_mob(producer=False):
    if producer:
        body = (f'<div style="font-size:26px;font-weight:800">Espace producteur</div><div style="font-size:13.5px;color:var(--t2);margin-top:6px;line-height:1.5">Proposez vos œuvres à Yiroplay Movie. Chaque compte est validé par notre équipe.</div>'
                f'<div style="display:flex;flex-direction:column;gap:14px;margin-top:22px"><div class="fld"><label>Société ou nom professionnel</label><div class="inp">Lagune Films</div></div>'
                f'<div class="fld"><label>Pays</label><div class="inp">Togo<span style="margin-left:auto">{ic("chevron-down")}</span></div></div>'
                f'<div class="fld"><label>E-mail professionnel</label><div class="inp ok">contact@lagune.demo{ic("circle-check", style="margin-left:auto;color:var(--green-l)")}</div></div>'
                f'<div class="fld"><label>Mot de passe</label><div class="inp">••••••••••</div><div class="seg" style="margin-top:4px"><i class="f"></i><i class="f"></i><i class="f"></i><i></i></div><div class="hint ok">Mot de passe solide</div></div>'
                f'<div style="display:flex;gap:10px;font-size:12.5px;color:var(--t2);line-height:1.45"><span class="chk on">{ic("check")}</span>Je certifie détenir les droits des œuvres que je soumettrai.</div></div>')
    else:
        body = (f'<div style="font-size:26px;font-weight:800">Créer un compte</div><div style="font-size:13.5px;color:var(--t2);margin-top:6px">Gratuit, sans carte bancaire.</div>'
                f'<div style="display:flex;flex-direction:column;gap:14px;margin-top:22px"><div class="fld"><label>Prénom</label><div class="inp">Amaka</div></div>'
                f'<div class="fld"><label>Adresse e-mail</label><div class="inp er">amaka@exemple</div><div class="hint er">{ic("circle-alert")} Ajoutez le domaine, par ex. « @gmail.com ».</div></div>'
                f'<div class="fld"><label>Mot de passe</label><div class="inp fo">••••<span style="width:2px;height:20px;background:var(--orange)"></span></div><div class="hint">8 caractères minimum</div></div>'
                f'<div class="fld"><label>Langue préférée</label><div style="display:flex;gap:8px"><span class="chip on">Français</span><span class="chip">English</span></div></div>'
                f'<div class="panel" style="padding:12px;font-size:12px;color:var(--t2);display:flex;gap:10px">{ic("info", style="color:var(--ambre);font-size:16px")}Démonstration : n’utilisez pas de données personnelles réelles.</div></div>')
    cta = 'Envoyer ma demande' if producer else 'Créer mon compte'
    return f'{mstatus()}{mtop(back=True, title="", right="")}<div style="padding:6px 22px">{body}</div><div class="abs" style="left:22px;right:22px;bottom:34px"><span class="btn p blk lg">{cta}</span></div>'


def forgot_mob(step=1):
    if step == 1:
        body = (f'{ic("key-round", style="font-size:34px;color:var(--ambre)")}<div style="font-size:24px;font-weight:800;margin-top:14px">Mot de passe oublié</div><p class="syn" style="font-size:14px;margin-top:8px">Recevez un code à 6 chiffres par e-mail ou SMS.</p>'
                f'<div class="fld" style="margin-top:20px"><label>E-mail ou téléphone</label><div class="inp">+228 90 12 34 56</div></div>')
        cta = 'Recevoir un code'
    else:
        body = (f'{ic("message-square", style="font-size:34px;color:var(--ambre)")}<div style="font-size:24px;font-weight:800;margin-top:14px">Saisissez le code</div><p class="syn" style="font-size:14px;margin-top:8px">Envoyé au +228 90 •• •• 56. <span class="lnk">Modifier</span></p>'
                f'<div style="display:flex;gap:8px;margin-top:22px"><span class="otp">4</span><span class="otp">8</span><span class="otp">1</span><span class="otp fo"></span><span class="otp"></span><span class="otp"></span></div>'
                f'<div class="hint" style="margin-top:12px">Renvoyer le code dans 0:42 · Démo : code 000000</div>'
                f'<div class="fld" style="margin-top:22px"><label>Nouveau mot de passe</label><div class="inp ph">••••••••</div></div>')
        cta = 'Réinitialiser'
    return f'{mstatus()}{mtop(back=True, title="", right="")}<div style="padding:16px 22px">{body}</div><div class="abs" style="left:22px;right:22px;bottom:34px"><span class="btn p blk lg">{cta}</span></div>'


def geo_desk():
    return (detail_desk(P('soweto'), 'geo', 'Sénégal')
            + f'<div class="toast wa abs" style="right:40px;top:120px;width:420px;z-index:30">{ic("globe")}<div><b>Indisponible au Sénégal</b><span>Les droits de diffusion de cette œuvre ne couvrent pas votre pays. Vous pouvez l’ajouter à Ma liste pour être prévenu.</span></div></div>')


# ======================================================================= VARIANTES SMARTPHONE (prototype)
def login_mob():
    acc = [('user', 'Spectateur gratuit'), ('crown', 'Spectateur Premium'), ('clapperboard', 'Producteur'), ('shield-check', 'Administrateur')]
    ac = ''.join(f'<div class="panel" style="padding:10px 12px;display:flex;gap:10px;align-items:center"><span class="ibtn" style="width:34px;height:34px">{ic(a)}</span><b style="flex:1;font-size:13.5px">{b}</b><span class="btn s xs">Entrer {ic("arrow-right")}</span></div>' for a, b in acc)
    return (f'{mstatus()}{demo_bar(short=True)}<div style="padding:22px 22px 0"><img src="assets/logo-negatif.png" style="height:46px"><div style="font-size:12px;font-weight:600;letter-spacing:.5em;color:var(--green);margin:4px 0 0 92px">MOVIE</div>'
            f'<div style="font-size:26px;font-weight:800;margin-top:22px">Connexion</div>'
            f'<div style="display:flex;flex-direction:column;gap:12px;margin-top:16px"><div class="inp ph">{ic("mail")}E-mail ou téléphone</div><div class="inp ph">{ic("key-round")}Mot de passe</div>'
            f'<span class="btn p blk">Se connecter</span><div style="text-align:center;font-size:12.5px;color:var(--t2)"><span class="lnk">Créer un compte</span> · <span class="lnk">Espace producteur</span> · <span class="lnk">Mot de passe oublié</span></div></div>'
            f'<div style="text-align:center;margin:18px 0 10px"><span class="est">{ic("sparkles")} Comptes de démonstration</span></div><div style="display:flex;flex-direction:column;gap:8px">{ac}</div></div>')


def plans_mob():
    def pl(n, p, per, note, hl=False):
        return (f'<div class="panel" style="padding:16px;display:flex;align-items:center;gap:12px;{"border-color:var(--orange);background:rgba(255,122,26,.1)" if hl else ""}">'
                f'<span class="rad{" on" if hl else ""}"></span><div style="flex:1"><b>{n}</b><div style="font-size:11.5px;color:{"var(--green-l)" if note else "var(--t3)"}">{note or "Idéal pour essayer"}</div></div>'
                f'<div style="text-align:right"><b style="font-size:20px">{p}</b><div style="font-size:11px;color:var(--t3)">FCFA / {per}</div></div></div>')
    return (f'{mstatus()}{mtop(back=True, title="Premium", right="")}<div style="padding:6px 20px 0">'
            f'<span class="bdg b-prem">Premium</span><div style="font-size:26px;font-weight:900;margin:10px 0 6px;line-height:1.1">Le cinéma africain, <span style="color:#5BD455;font-style:italic">sans interruption</span></div>'
            f'<div style="display:flex;flex-direction:column;gap:6px;margin:14px 0">' + ''.join(f'<div style="display:flex;gap:8px;font-size:13px;color:var(--t2)">{ic("check", style="color:var(--green-l)")}{x}</div>' for x in ['Aucune publicité', 'Catalogue Premium et exclusivités', '−20 % sur les locations'])
            + '</div><div style="display:flex;flex-direction:column;gap:10px">' + pl('Hebdomadaire', '500', 'semaine', '') + pl('Mensuelle', '1 500', 'mois', 'Économisez 30 %', True) + pl('Annuelle', '15 000', 'an', '2 mois offerts')
            + f'</div><div style="text-align:center;margin-top:12px"><span class="est">{ic("info")} Prix de démonstration</span></div></div>'
            f'<div class="abs" style="left:20px;right:20px;bottom:34px"><span class="btn p blk lg">Choisir mensuelle · 1 500 FCFA</span></div>')


def explore_mob():
    tiles = [('Togo', 132, '#FF9A3D'), ('Nigeria', 214, '#3AAA35'), ('Ghana', 46, '#F2C14E'), ('Côte d’Ivoire', 88, '#FF7A1A'), ('Sénégal', 71, '#7FD36B'), ('Cameroun', 64, '#6FD3E0'), ('Afrique du Sud', 39, '#8F84FF')]
    tl = ''.join(f'<div class="panel" style="height:96px;padding:14px;position:relative;overflow:hidden"><div class="abs" style="right:-30px;top:-30px;width:110px;height:110px;border-radius:50%;background:radial-gradient(circle,{c}66,transparent 70%)"></div><b style="font-size:16px;position:relative">{n}</b><div class="abs" style="left:14px;bottom:12px;font-size:11.5px;color:var(--t2)">{k} œuvres</div></div>' for n, k, c in tiles)
    return (f'{mstatus()}{mtop()}<div class="abs" style="left:0;right:0;top:0;bottom:0">{motif(.04)}</div><div style="padding:8px 18px 0"><div class="kicker" style="font-size:10px">Explorer l’Afrique</div><div style="font-size:26px;font-weight:900;margin:6px 0 14px">Un continent, <span style="color:#5BD455;font-style:italic">mille récits</span></div>'
            f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">{tl}</div><div class="h-sec" style="margin-top:18px">Par langue</div><div style="display:flex;flex-wrap:wrap;gap:7px">'
            + ''.join(f'<span class="chip" style="height:30px;font-size:12px">{l}</span>' for l in ['Éwé', 'Mina', 'Yoruba', 'Twi', 'Wolof', 'Bambara', 'Haoussa', 'Zoulou']) + f'</div></div>{mtab("Explorer")}')


def rent_mob():
    w = P('douala')
    return (detail_mob(w, 'need_loc') + f'<div class="scrim"></div><div class="sheet abs" style="left:0;right:0;bottom:0;height:520px;z-index:50"><div class="grab"></div><div style="padding:18px 22px">'
            f'<div style="display:flex;gap:14px">{poster(w, 84, badges=False, title=False)}<div><div class="kicker" style="font-size:10px">Location</div><b style="font-size:19px;display:block;margin:6px 0">Douala Connexion</b>'
            f'<div style="font-size:12px;color:var(--t2);line-height:1.6">30 jours pour commencer<br>48 h dès le premier lancement</div></div></div>'
            f'<div class="panel" style="padding:14px;margin:18px 0;font-size:13px;color:var(--t2);line-height:1.9"><div style="display:flex"><span>Prix</span><span style="margin-left:auto;text-decoration:line-through">1 000 FCFA</span></div>'
            f'<div style="display:flex"><span>Réduction Premium −20 %</span><b style="margin-left:auto;color:var(--green-l)">−200 FCFA</b></div><div style="display:flex;font-size:15px"><b style="color:var(--t1)">Total</b><b style="margin-left:auto;color:var(--t1)">800 FCFA</b></div></div>'
            f'<span class="btn l blk lg">{ic("ticket")} Louer pour 800 FCFA</span><span class="btn t blk" style="margin-top:6px">Annuler</span></div></div>')

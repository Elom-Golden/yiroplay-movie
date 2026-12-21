"""Écrans de l'espace producteur et de l'administration (taille réelle)."""
from lib import ic, play_ic, art, poster, land, demo_bar, mstatus, mtop, motif, ACC
from data import BY, CATALOG, PRICES, fcfa, N_WORKS, EXTRA_TITLES

P = lambda i: BY[i]


# ------------------------------------------------------------------ cadre commun
def sidebar(kind, active):
    if kind == 'pro':
        items = [('layout-dashboard', 'Tableau de bord'), ('film', 'Mes productions'), ('cloud-upload', 'Soumettre une œuvre'), ('chart-column', 'Statistiques'), ('coins', 'Revenus'), ('message-square', 'Messages', 2), ('settings', 'Mon compte')]
        role = ('LF', 'Lagune Films', 'Producteur · Lomé')
        sub = 'ESPACE PRO'
    else:
        items = [('layout-dashboard', 'Tableau de bord'), ('folder-open', 'Validation', 4), ('film', 'Catalogue'), ('users', 'Utilisateurs'), ('clapperboard', 'Producteurs', 2), ('coins', 'Commercial'), ('megaphone', 'Publicité'), ('globe', 'Territoires'), ('sliders-horizontal', 'Paramètres')]
        role = ('AD', 'Admin démo', 'Administrateur')
        sub = 'ADMINISTRATION'
    it = ''.join(f'<div class="it{" on" if x[1] == active else ""}">{ic(x[0])}{x[1]}{f"<span class=cnt>{x[2]}</span>" if len(x) > 2 else ""}</div>' for x in items)
    return (f'<div class="side"><div class="lg"><img src="assets/logo-negatif.png"><span>MOVIE<br>{sub}</span></div>{it}'
            f'<div class="role"><span class="avatar{" g" if kind == "admin" else ""}">{role[0]}</span><div><b style="font-size:12.5px">{role[1]}</b><div style="font-size:11px;color:var(--t3)">{role[2]}</div></div>{ic("chevron-down", style="margin-left:auto")}</div></div>')


def shell(kind, active, body, tint='rgba(255,122,26,.14)'):
    return (f'<div class="amb" style="background:radial-gradient(50% 40% at 85% 0%,{tint},transparent 70%)"></div>'
            f'<div class="abs" style="left:248px;right:0;top:0;z-index:20">{demo_bar()}</div>'
            f'{sidebar(kind, active)}<div class="dash" style="top:28px">{body}</div>')


def kpi(icon, label, val, unit='', delta='', cls=''):
    return (f'<div class="kpi"><div class="l">{ic(icon)}{label}</div><div class="v">{val}<small>{unit}</small></div>'
            + (f'<div class="dl {cls}">{delta}</div>' if delta else '') + '</div>')


def line_chart(w, h, series, labels=None, colors=('#FF7A1A', '#3AAA35'), fill=True):
    n = len(series[0])
    mx = max(max(s) for s in series) * 1.15
    out = f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}">'
    for g in range(4):
        y = h - 20 - (h - 30) * g / 3
        out += f'<line x1="0" x2="{w}" y1="{y:.0f}" y2="{y:.0f}" stroke="rgba(255,255,255,.07)"/>'
    for k, s in enumerate(series):
        pts = [(i * w / (n - 1), h - 20 - (h - 30) * v / mx) for i, v in enumerate(s)]
        d = 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts)
        c = colors[k]
        if fill and k == 0:
            out += f'<defs><linearGradient id="gf{w}{k}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="{c}" stop-opacity=".35"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></linearGradient></defs>'
            out += f'<path d="{d} L{w} {h-20} L0 {h-20} Z" fill="url(#gf{w}{k})"/>'
        out += f'<path d="{d}" fill="none" stroke="{c}" stroke-width="2.5" stroke-linejoin="round"/>'
    if labels:
        for i, l in enumerate(labels):
            out += f'<text x="{i * w / (len(labels) - 1):.0f}" y="{h-2}" fill="#9A9186" font-size="10" font-family="M" text-anchor="{"start" if i == 0 else "end" if i == len(labels)-1 else "middle"}">{l}</text>'
    return out + '</svg>'


def bars(w, h, vals, labels, color='#FF7A1A', hl=None):
    n = len(vals); mx = max(vals) * 1.1; bw = w / n * 0.56
    out = f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}">'
    for i, v in enumerate(vals):
        bh = (h - 22) * v / mx; x = i * w / n + (w / n - bw) / 2
        out += f'<rect x="{x:.0f}" y="{h-18-bh:.0f}" width="{bw:.0f}" height="{bh:.0f}" rx="4" fill="{color if (hl is None or i == hl) else "rgba(255,255,255,.18)"}"/>'
        out += f'<text x="{x+bw/2:.0f}" y="{h-3}" fill="#9A9186" font-size="10" font-family="M" text-anchor="middle">{labels[i]}</text>'
    return out + '</svg>'


def donut(size, parts):
    import math
    r = size / 2 - 10; c = 2 * math.pi * r; off = 0; out = f'<svg width="{size}" height="{size}" viewBox="0 0 {size} {size}"><g transform="rotate(-90 {size/2} {size/2})">'
    for v, col in parts:
        out += f'<circle cx="{size/2}" cy="{size/2}" r="{r}" fill="none" stroke="{col}" stroke-width="16" stroke-dasharray="{c*v:.1f} {c:.1f}" stroke-dashoffset="{-off*c:.1f}"/>'
        off += v
    return out + '</g></svg>'


# ================================================================== PRODUCTEUR
def pro_dashboard():
    k = ('<div class="kpis" style="grid-template-columns:repeat(4,1fr)">'
         + kpi('film', 'Productions', '9', '', '5 publiées · 2 en attente · 1 refusée', 'nt')
         + kpi('eye', 'Vues · 30 jours', '48 210', '', '▲ 18 % vs mois précédent')
         + kpi('ticket', 'Locations · 30 jours', '1 342', '', '▲ 9 %')
         + kpi('coins', 'Revenus estimés · décembre', '612 400', 'FCFA', 'Estimation de démonstration', 'nt') + '</div>')
    prods = [('bobines', 'st-pub', 'Publiée', '21 480'), ('nko', 'st-pub', 'Publiée', '12 905'), ('kara', 'st-rev', 'En cours d’examen', '—'), ('atakpame', 'st-ko', 'Refusée', '—'), ('mono', 'st-pub', 'Publiée', '6 330')]
    rows = ''.join(f'<tr{" class=hl" if s=="st-ko" else ""}><td><div class="cell"><div class="thumb" style="overflow:hidden;position:relative">{art(P(i))}</div><div><b>{P(i)["t"]}</b><small>{P(i)["type"]} · {P(i)["year"]}</small></div></div></td><td><span class="st {s}">{l}</span></td><td>{ACC[P(i)["acc"]]}</td><td><b>{v}</b></td><td style="text-align:right">{ic("chevron-right")}</td></tr>' for i, s, l, v in prods)
    act = [('circle-x', '#FF8A8D', '« Atakpamé 1994 » refusée', 'Motif : bande-annonce trop longue · il y a 2 h'), ('folder-open', 'var(--ambre)', '« Les Masques de Kara » en cours d’examen', 'Prise en charge par l’équipe · hier'), ('trending-up', 'var(--green-l)', '« Les Bobines de Lomé » dans le Top 10 Togo', '18 déc.'), ('coins', 'var(--ambre)', 'Relevé de novembre disponible', 'Estimation de démonstration · 1er déc.')]
    ac = ''.join(f'<div style="display:flex;gap:12px;padding:11px 0;border-bottom:1px solid var(--line)"><span style="color:{c};font-size:18px">{ic(a)}</span><div><b style="font-size:13px">{t}</b><div style="font-size:11.5px;color:var(--t3);margin-top:2px">{s}</div></div></div>' for a, c, t, s in act)
    body = (f'<div class="dtop"><div><h1>Bonjour, Lagune Films</h1><div class="sub">Voici l’activité de vos productions sur Yiroplay Movie.</div></div><div class="rt"><span class="est">{ic("info")} Données fictives</span><span class="btn p sm">{ic("plus")} Soumettre une œuvre</span></div></div>'
            f'{k}<div style="display:grid;grid-template-columns:1fr 360px;gap:16px;margin-top:16px">'
            f'<div class="panel" style="padding:18px 20px"><div style="display:flex;align-items:center"><b>Vues des 30 derniers jours</b><div class="legend" style="margin-left:auto"><span><i style="background:#FF7A1A"></i>Vues</span><span><i style="background:#3AAA35"></i>Locations ×10</span></div></div>'
            f'{line_chart(780, 190, [[1200,1350,1280,1500,1620,1580,1710,1900,1850,1700,1980,2100,2050,2240],[600,640,610,700,720,690,800,820,860,780,900,960,940,1000]], ["22 nov.", "29 nov.", "6 déc.", "13 déc.", "20 déc."])}</div>'
            f'<div class="panel" style="padding:18px 20px"><b>Dernières activités</b>{ac}</div></div>'
            f'<div class="panel" style="padding:8px 12px;margin-top:16px"><table class="tb"><tr><th>Production</th><th>Statut</th><th>Accès</th><th>Vues 30 j</th><th></th></tr>{rows}</table></div>')
    return shell('pro', 'Tableau de bord', body)


def pro_dashboard_mob():
    return (f'{mstatus()}{mtop(right="<span class=avatar style=width:34px;height:34px;font-size:12px>LF</span>")}'
            f'<div style="padding:8px 18px"><div style="font-size:22px;font-weight:800">Tableau de bord</div><div style="font-size:12px;color:var(--t3);margin-top:2px">Lagune Films · espace producteur</div>'
            f'<div class="kpis" style="grid-template-columns:1fr 1fr;margin-top:14px;gap:10px">{kpi("film","Productions","9")}{kpi("eye","Vues 30 j","48 210","","▲ 18 %")}{kpi("ticket","Locations","1 342","","▲ 9 %")}{kpi("coins","Revenus est.","612 k","FCFA","Démo","nt")}</div>'
            f'<div class="panel" style="padding:14px;margin-top:12px"><b style="font-size:13.5px">Vues</b>{line_chart(320, 110, [[1200,1350,1280,1500,1620,1580,1710,1900,1850,1700,1980,2100]])}</div>'
            f'<div class="toast er" style="margin-top:12px">{ic("circle-x")}<div><b>« Atakpamé 1994 » refusée</b><span>Consultez le motif et resoumettez. <span class="lnk">Voir</span></span></div></div></div>'
            f'<div class="mtab">' + ''.join(f'<div class="{"on" if n=="Accueil" else ""}">{ic(i)}{n}</div>' for i, n in [('layout-dashboard', 'Accueil'), ('film', 'Productions'), ('cloud-upload', 'Soumettre'), ('chart-column', 'Stats'), ('user', 'Compte')]) + '</div>')


def pro_productions():
    items = [('bobines', 'st-pub', 'Publiée'), ('nko', 'st-pub', 'Publiée'), ('kara', 'st-rev', 'En cours d’examen'), ('atakpame', 'st-ko', 'Refusée'), ('mono', 'st-pub', 'Publiée'), ('yovo', 'st-sub', 'Soumise'), ('kola', 'st-draft', 'Brouillon'), ('ancetres', 'st-ok', 'Approuvée')]
    cards = ''.join(f'<div class="panel" style="padding:12px;display:flex;gap:14px"><div style="flex:none">{poster(P(i), 92, badges=False, title=False)}</div><div style="flex:1;min-width:0"><span class="st {s}">{l}</span><b style="display:block;font-size:15px;margin:10px 0 4px">{P(i)["t"]}</b>'
                    f'<div style="font-size:12px;color:var(--t3)">{P(i)["type"]} · {P(i)["genre"]}</div><div style="font-size:12px;color:var(--t2);margin-top:10px">{"Mise à jour il y a 2 h" if s=="st-ko" else "Mise à jour le 18 déc."}</div>'
                    f'<div style="margin-top:10px"><span class="btn {"p" if s=="st-ko" else "s"} xs">{"Corriger et resoumettre" if s=="st-ko" else "Continuer" if s=="st-draft" else "Voir"}</span></div></div></div>' for i, s, l in items)
    body = (f'<div class="dtop"><div><h1>Mes productions</h1><div class="sub">9 œuvres · triées par dernière mise à jour</div></div><div class="rt"><div class="srch" style="width:240px">{ic("search")} Rechercher</div><span class="btn p sm">{ic("plus")} Soumettre une œuvre</span></div></div>'
            f'<div style="display:flex;gap:8px;margin-bottom:16px"><span class="chip on">Toutes · 9</span><span class="chip">Publiées · 5</span><span class="chip">En attente · 2</span><span class="chip">Refusées · 1</span><span class="chip">Brouillons · 1</span></div>'
            f'<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px">{cards}</div>')
    return shell('pro', 'Mes productions', body)


def stepper(cur):
    names = ['Informations', 'Équipe et langues', 'Médias', 'Droits et territoires', 'Conditions', 'Récapitulatif']
    out = '<div class="steps" style="margin-bottom:22px">'
    for i, n in enumerate(names):
        cls = 'done' if i < cur else 'on' if i == cur else ''
        out += f'<div class="sp {cls}"><i>{ic("check") if i < cur else i+1}</i>{n}</div>' + ('<span class="ln"></span>' if i < len(names) - 1 else '')
    return out + '</div>'


def pro_submit(step):
    head = (f'<div class="dtop" style="margin-bottom:16px"><div><h1>Soumettre une œuvre</h1><div class="sub">Brouillon enregistré automatiquement · 18:42</div></div><div class="rt"><span class="btn t sm">Enregistrer et quitter</span></div></div>{stepper(step)}')
    if step == 0:
        f = (f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:18px">'
             f'<div class="fld"><label>Titre de l’œuvre *</label><div class="inp">Les Masques de Kara</div></div>'
             f'<div class="fld"><label>Type de production *</label><div style="display:flex;gap:8px"><span class="chip">Film</span><span class="chip on">Série</span><span class="chip">Documentaire</span><span class="chip">Court-métrage</span></div></div>'
             f'<div class="fld" style="grid-column:1/3"><label>Synopsis *</label><div class="inp ta">Pendant les fêtes d’Evala, des masques sacrés disparaissent un à un. Une inspectrice de Lomé, originaire de la région, enquête entre traditions et rivalités politiques.<span style="margin-left:auto;align-self:flex-end;font-size:11px;color:var(--t3)">168 / 600</span></div></div>'
             f'<div class="fld"><label>Genres (2 maximum) *</label><div class="inp" style="gap:8px"><span class="chip or" style="height:28px">Fantastique et surnaturel {ic("x")}</span><span class="chip or" style="height:28px">Policier {ic("x")}</span></div></div>'
             f'<div class="fld"><label>Pays d’origine *</label><div class="inp">Togo<span style="margin-left:auto">{ic("chevron-down")}</span></div></div>'
             f'<div class="fld"><label>Année de sortie *</label><div class="inp">2026</div></div>'
             f'<div class="fld"><label>Classification *</label><div style="display:flex;gap:8px"><span class="chip">Tous publics</span><span class="chip">10+</span><span class="chip">13+</span><span class="chip on">16+</span><span class="chip">18+</span></div></div></div>')
    elif step == 2:
        f = (f'<div style="display:grid;grid-template-columns:300px 1fr;gap:24px">'
             f'<div class="fld"><label>Affiche (2:3) *</label><div style="position:relative">{poster(P("kara"), 300, badges=False)}<span class="btn s xs abs" style="right:10px;top:10px;background:rgba(15,13,22,.7)">{ic("pencil")} Remplacer</span></div><div class="hint ok">{ic("check")} affiche-kara.jpg · 1000 × 1500 · 840 Ko</div></div>'
             f'<div style="display:flex;flex-direction:column;gap:16px">'
             f'<div class="fld"><label>Bannière (16:9)</label><div style="height:150px;border-radius:14px;border:1.5px dashed var(--line2);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:var(--t2);font-size:13px">{ic("image", style="font-size:26px")}Glissez une image ou <span class="lnk">parcourez</span><span style="font-size:11.5px;color:var(--t3)">JPG ou PNG · 1920 × 1080 recommandé · 5 Mo max.</span></div></div>'
             f'<div class="fld"><label>Bande-annonce</label><div class="panel" style="padding:14px;display:flex;gap:14px;align-items:center">{ic("file-video", style="font-size:26px;color:var(--green-l)")}<div style="flex:1"><b style="font-size:13.5px">kara-bande-annonce.mp4</b><div style="font-size:11.5px;color:var(--t3)">186 Mo · 2 min 12</div></div><span class="st st-ok">Envoyée</span></div></div>'
             f'<div class="fld"><label>Épisode 1 · fichier vidéo *</label><div class="panel" style="padding:14px;border-color:rgba(255,122,26,.4)"><div style="display:flex;gap:14px;align-items:center">{ic("file-video", style="font-size:26px;color:var(--ambre)")}<div style="flex:1"><b style="font-size:13.5px">kara-s01e01-master.mov</b><div style="font-size:11.5px;color:var(--t3)">3,8 Go · envoi en cours — 2,4 Go sur 3,8 Go · environ 6 min</div></div><b style="font-size:15px">63 %</b><span class="ibtn">{ic("pause")}</span></div>'
             f'<div class="pbar or" style="margin-top:12px;height:6px"><b style="width:63%"></b></div></div><div class="hint">{ic("info")} Démonstration : l’envoi est simulé, aucun fichier n’est réellement stocké.</div></div></div></div>')
    elif step == 3:
        cs = ['Togo', 'Bénin', 'Ghana', 'Nigeria', 'Côte d’Ivoire', 'Sénégal', 'Cameroun', 'Afrique du Sud', 'France', 'Reste du monde']
        on = {'Togo', 'Bénin', 'Ghana', 'Côte d’Ivoire', 'Sénégal', 'Cameroun', 'France'}
        f = (f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:26px"><div style="display:flex;flex-direction:column;gap:16px">'
             f'<div class="fld"><label>Vous êtes *</label><div style="display:flex;flex-direction:column;gap:8px">'
             + ''.join(f'<div class="panel" style="padding:12px 14px;display:flex;gap:12px;align-items:center;{"border-color:var(--orange)" if i==0 else ""}"><span class="rad{" on" if i==0 else ""}"></span><span style="font-size:13.5px">{t}</span></div>' for i, t in enumerate(['Producteur et détenteur de l’ensemble des droits', 'Distributeur mandaté par le détenteur des droits', 'Autre (préciser)']))
             + f'</div></div><div class="fld"><label>Période de diffusion</label><div style="display:flex;gap:10px"><div class="inp" style="flex:1">01/02/2027</div><div class="inp" style="flex:1">31/01/2030</div></div></div>'
             f'<div class="fld"><label>Justificatif de droits</label><div class="inp ph">{ic("upload")} Facultatif pour la démonstration</div></div></div>'
             f'<div class="fld"><label>Territoires autorisés * <span style="color:var(--t3);font-weight:500">· 7 sélectionnés</span></label><div class="panel" style="padding:8px 14px">'
             + ''.join(f'<div style="display:flex;gap:12px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line);font-size:13.5px"><span class="chk{" on" if c in on else ""}">{ic("check") if c in on else ""}</span>{c}</div>' for c in cs)
             + '</div></div></div>')
    elif step == 4:
        f = (f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:26px"><div class="fld"><label>Mode d’accès proposé *</label><div style="display:flex;flex-direction:column;gap:8px">'
             + ''.join(f'<div class="panel" style="padding:14px;display:flex;gap:12px;align-items:flex-start;{"border-color:var(--orange);background:rgba(255,122,26,.06)" if i==3 else ""}"><span class="rad{" on" if i==3 else ""}" style="margin-top:2px"></span><div>{b}<div style="font-size:12px;color:var(--t3);margin-top:4px">{t}</div></div></div>'
                       for i, (b, t) in enumerate([(ACC['free'], 'Accessible aux comptes gratuits, avec publicité'), (ACC['prem'], 'Réservé aux abonnés Premium'), (ACC['loc'], 'Uniquement à la location'), (ACC['prem'] + ' ' + ACC['loc'], 'Inclus dans Premium ou disponible à la location')]))
             + f'</div></div><div style="display:flex;flex-direction:column;gap:16px"><div class="fld"><label>Prix de location souhaité</label><div class="inp">1 500<span style="margin-left:auto;color:var(--t3)">FCFA</span></div><div class="hint">Le prix final est fixé par Yiroplay. Abonnés Premium : −20 %.</div></div>'
             f'<div class="fld"><label>Modèle de rémunération envisagé</label><div style="display:flex;flex-wrap:wrap;gap:8px"><span class="chip on">% des locations</span><span class="chip on">Part des abonnements</span><span class="chip">Part publicitaire</span><span class="chip">Licence forfaitaire</span></div></div>'
             f'<div class="fld"><label>Commentaire pour l’équipe Yiroplay</label><div class="inp ta" style="min-height:90px">Nous souhaitons une sortie coordonnée avec les fêtes d’Evala en juillet.</div></div>'
             f'<div class="panel" style="padding:14px;font-size:12.5px;color:var(--t2);display:flex;gap:10px">{ic("info", style="color:var(--ambre);font-size:18px")}Ces conditions sont une proposition. Elles seront confirmées par un accord écrit — aucun engagement n’est simulé dans la démonstration.</div></div></div>')
    else:
        f = ''
    foot = (f'<div style="display:flex;gap:12px;margin-top:24px;border-top:1px solid var(--line);padding-top:18px"><span class="btn s">{ic("arrow-left")} Précédent</span>'
            f'<span style="margin-left:auto" class="btn p">Continuer {ic("arrow-right")}</span></div>')
    return shell('pro', 'Soumettre une œuvre', head + f + foot)


def pro_series():
    eps = ['Evala', 'Le premier masque', 'Lutteurs', 'Kabyè', 'La nuit blanche', 'Démasqués']
    st = [('st-ok', 'Vidéo envoyée'), ('st-ok', 'Vidéo envoyée'), ('st-ok', 'Vidéo envoyée'), ('st-rev', 'Envoi 63 %'), ('st-draft', 'Vidéo manquante'), ('st-draft', 'Vidéo manquante')]
    rows = ''.join(f'<div style="display:flex;gap:14px;align-items:center;padding:12px 14px;border-bottom:1px solid var(--line)">{ic("grip-vertical", style="color:var(--t3)")}<b style="width:44px;color:var(--t3)">É{i+1}</b><div style="flex:1"><b style="font-size:14px">{e}</b><div style="font-size:11.5px;color:var(--t3)">{[52,48,55,51,0,0][i] or "—"} min</div></div><span class="st {s[0]}">{s[1]}</span><span class="ibtn">{ic("pencil")}</span></div>' for i, (e, s) in enumerate(zip(eps, st)))
    body = (f'<div class="dtop" style="margin-bottom:16px"><div><h1>Saisons et épisodes</h1><div class="sub">Les Masques de Kara · série</div></div></div>{stepper(1)}'
            f'<div style="display:grid;grid-template-columns:260px 1fr;gap:20px"><div class="panel" style="padding:10px">'
            f'<div class="it" style="display:flex;gap:10px;align-items:center;padding:12px;border-radius:10px;background:rgba(255,122,26,.12);font-weight:700">{ic("layers")}Saison 1<span style="margin-left:auto;font-size:12px;color:var(--t3)">6 ép.</span></div>'
            f'<div style="display:flex;gap:10px;align-items:center;padding:12px;color:var(--t2);font-size:13.5px">{ic("plus")}Ajouter une saison</div></div>'
            f'<div class="panel" style="padding:4px 4px 10px"><div style="display:flex;align-items:center;padding:12px 14px"><b>Saison 1 · 6 épisodes</b><span style="margin-left:auto" class="btn s xs">{ic("plus")} Ajouter un épisode</span></div>{rows}'
            f'<div class="hint" style="padding:12px 14px">{ic("info")} Glissez pour réordonner. L’équipe Yiroplay peut ajuster la structure avant publication.</div></div></div>')
    return shell('pro', 'Soumettre une œuvre', body)


def pro_followup():
    hist = [('circle-x', '#FF8A8D', 'Refusée par l’administration', '20 déc. · 16:05', 'Motif : « La bande-annonce dépasse la durée maximale de 3 minutes (4 min 20). Merci d’envoyer une version courte. Le reste du dossier est conforme. »'),
            ('folder-open', 'var(--ambre)', 'En cours d’examen', '19 déc. · 10:12', 'Prise en charge par l’équipe de validation.'),
            ('send', '#A9B6FF', 'Soumise', '18 déc. · 18:44', 'Dossier complet envoyé.'),
            ('pencil', 'var(--t3)', 'Brouillon créé', '15 déc. · 09:30', '')]
    tl = ''.join(f'<div style="display:flex;gap:14px;position:relative;padding-bottom:20px"><span class="ibtn" style="color:{c};flex:none;background:var(--bg2)">{ic(a)}</span>'
                 f'<div><b style="font-size:14px">{t}</b><span style="font-size:12px;color:var(--t3);margin-left:10px">{d}</span>{f"<div class=panel style=padding:12px;margin-top:8px;font-size:13px;color:var(--t2);line-height:1.5>{m}</div>" if m else ""}</div></div>' for a, c, t, d, m in hist)
    w = P('atakpame')
    body = (f'<div class="dtop"><div style="display:flex;gap:16px;align-items:center">{poster(w, 64, badges=False, title=False)}<div><div class="sub" style="margin:0 0 4px">Mes productions ›</div><h1>Atakpamé 1994</h1><div style="margin-top:6px"><span class="st st-ko">Refusée</span></div></div></div>'
            f'<div class="rt"><span class="btn s sm">{ic("message-square")} Écrire à l’équipe</span><span class="btn p sm">{ic("pencil")} Corriger et resoumettre</span></div></div>'
            f'<div style="display:grid;grid-template-columns:1fr 420px;gap:20px">'
            f'<div><div class="toast er" style="box-shadow:none;margin-bottom:18px">{ic("circle-x")}<div><b>Un élément est à corriger</b><span>Bande-annonce trop longue (4 min 20, maximum 3 min). Les autres informations sont conservées : seule la bande-annonce est à remplacer.</span></div></div>'
            f'<div class="h-sec">Historique des statuts et des échanges</div>{tl}</div>'
            f'<div class="panel" style="padding:18px"><div class="h-sec">Éléments du dossier</div>'
            + ''.join(f'<div style="display:flex;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid var(--line);font-size:13.5px">{ic("circle-check" if ok else "circle-alert", style=f"color:{chr(39)}{chr(39)}" if False else ("color:var(--green-l)" if ok else "color:#FF8A8D"))}{n}<span style="margin-left:auto;font-size:12px;color:var(--t3)">{s}</span></div>' for n, ok, s in [('Informations', True, 'Conforme'), ('Équipe et langues', True, 'Conforme'), ('Affiche', True, 'Conforme'), ('Bande-annonce', False, 'À remplacer'), ('Fichier vidéo', True, 'Conforme'), ('Droits et territoires', True, 'Conforme')])
            + '</div></div>')
    return shell('pro', 'Mes productions', body)


def pro_stats():
    body = (f'<div class="dtop"><div><h1>Statistiques et revenus</h1><div class="sub">Décembre 2026 · toutes productions</div></div><div class="rt"><span class="est">{ic("info")} Estimation de démonstration</span><span class="chip">Décembre 2026 {ic("chevron-down")}</span><span class="btn s sm">{ic("download")} Exporter</span></div></div>'
            '<div class="kpis" style="grid-template-columns:repeat(4,1fr)">' + kpi('eye', 'Visionnages', '48 210', '', '▲ 18 %') + kpi('clock', 'Heures regardées', '31 640', 'h', '▲ 12 %') + kpi('ticket', 'Locations', '1 342', '', '▲ 9 %') + kpi('coins', 'Revenus estimés', '612 400', 'FCFA', 'Non contractuel', 'nt') + '</div>'
            f'<div style="display:grid;grid-template-columns:1fr 1fr 360px;gap:16px;margin-top:16px">'
            f'<div class="panel" style="padding:18px"><b>Visionnages par production</b><div style="margin-top:12px">'
            + ''.join(f'<div style="margin-bottom:12px"><div style="display:flex;font-size:12.5px;margin-bottom:6px"><span>{P(i)["t"]}</span><b style="margin-left:auto">{v:,}</b></div><div class="pbar or" style="height:6px"><b style="width:{v/215:.0f}%"></b></div></div>'.replace(',', '\u00a0') for i, v in [('bobines', 21480), ('nko', 12905), ('mono', 6330), ('yovo', 4870), ('ancetres', 2625)])
            + f'</div></div><div class="panel" style="padding:18px"><b>Pays des spectateurs</b><div style="display:flex;gap:20px;align-items:center;margin-top:14px">{donut(150, [(.46,"#FF7A1A"),(.18,"#3AAA35"),(.12,"#FF9A3D"),(.09,"#7FD36B"),(.15,"rgba(255,255,255,.2)")])}'
            f'<div style="font-size:12.5px;line-height:2;color:var(--t2)"><div><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#FF7A1A;margin-right:8px"></i>Togo 46 %</div><div><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#3AAA35;margin-right:8px"></i>Côte d’Ivoire 18 %</div><div><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#FF9A3D;margin-right:8px"></i>Ghana 12 %</div><div><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#7FD36B;margin-right:8px"></i>France 9 %</div><div><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:rgba(255,255,255,.3);margin-right:8px"></i>Autres 15 %</div></div></div></div>'
            f'<div class="panel" style="padding:18px"><b>Revenus estimés par source</b><div style="font-size:12px;color:var(--t3);margin:4px 0 12px">Selon les règles fictives de la démonstration</div>'
            + ''.join(f'<div style="display:flex;padding:9px 0;border-bottom:1px solid var(--line);font-size:13px"><span style="color:var(--t2)">{a}</span><b style="margin-left:auto">{b}</b></div>' for a, b in [('Locations (part producteur)', '402 600 FCFA'), ('Part des abonnements', '168 300 FCFA'), ('Publicité', '41 500 FCFA'), ('Total estimé', '612 400 FCFA')])
            + '</div></div>'
            f'<div class="panel" style="padding:8px 12px;margin-top:16px"><table class="tb"><tr><th>Relevé</th><th>Période</th><th>Montant estimé</th><th>Statut</th><th></th></tr>'
            + ''.join(f'<tr><td><b>{a}</b></td><td>{b}</td><td><b>{c}</b></td><td><span class="st {d}">{e}</span></td><td style="text-align:right"><span class="lnk" style="font-size:12px">Détail</span></td></tr>' for a, b, c, d, e in [('REL-2026-11', 'Novembre 2026', '544 900 FCFA', 'st-ok', 'Validé (démo)'), ('REL-2026-10', 'Octobre 2026', '488 300 FCFA', 'st-pub', 'Payé (démo)'), ('REL-2026-12', 'Décembre 2026', '612 400 FCFA', 'st-rev', 'Estimé')])
            + '</table></div>')
    return shell('pro', 'Statistiques', body)


def pro_pending_mob():
    return (f'{mstatus()}<div class="abs" style="left:0;right:0;top:0;bottom:0">{motif(.06)}</div>'
            f'<div style="padding:70px 26px 0;text-align:center"><img src="assets/symbole-negatif.png" style="height:56px;margin:0 auto">'
            f'<div style="width:96px;height:96px;border-radius:50%;margin:40px auto 0;background:radial-gradient(circle,rgba(255,154,61,.3),transparent 70%);display:flex;align-items:center;justify-content:center">{ic("hourglass", style="font-size:46px;color:var(--ambre)")}</div>'
            f'<div style="margin-top:18px"><span class="st st-wait">En attente de validation</span></div><div style="font-size:24px;font-weight:800;margin-top:16px">Merci, Lagune Films !</div>'
            f'<p class="syn" style="font-size:14px;margin-top:10px">Votre demande de compte producteur a bien été reçue. Notre équipe la vérifie : vous serez prévenu par e-mail dès sa validation.</p>'
            f'<div class="panel" style="text-align:left;padding:16px;margin-top:22px;font-size:13px;color:var(--t2);line-height:1.6"><b style="color:var(--t1)">En attendant</b>, vous pouvez préparer vos fichiers : affiche 2:3, bannière 16:9, bande-annonce de 3 minutes maximum.</div></div>'
            f'<div class="abs" style="left:22px;right:22px;bottom:34px"><span class="btn s blk">Découvrir le catalogue spectateur</span></div>')


# ================================================================== ADMINISTRATION
def admin_dashboard():
    k = ('<div class="kpis" style="grid-template-columns:repeat(6,1fr)">'
         + kpi('users', 'Utilisateurs', '12 480', '', '▲ 640 ce mois') + kpi('clapperboard', 'Producteurs', '38', '', '2 en attente', 'nt') + kpi('film', 'Œuvres', str(N_WORKS), '', '40 films · 8 séries', 'nt')
         + kpi('folder-open', 'À valider', '4', '', 'Plus ancienne : 3 j', 'dn') + kpi('crown', 'Abonnés Premium', '2 316', '', '▲ 11 %') + kpi('coins', 'Revenus · déc.', '4,1 M', 'FCFA', 'Démonstration', 'nt') + '</div>')
    q = [('kara', 'Lagune Films', 'Série', '2 j'), ('yovo', 'Studio Wli', 'Série', '1 j'), ('ancetres', 'Bafang Pictures', 'Film', '5 h'), ('kente', 'Ashanti Docs', 'Documentaire', '1 h')]
    qr = ''.join(f'<div style="display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)"><div class="thumb" style="overflow:hidden;position:relative">{art(P(i))}</div><div style="flex:1"><b style="font-size:13.5px">{P(i)["t"]}</b><div style="font-size:11.5px;color:var(--t3)">{p} · {t}</div></div><span style="font-size:11.5px;color:var(--t3)">{a}</span><span class="btn s xs">Examiner</span></div>' for i, p, t, a in q)
    tx = ''.join(f'<tr><td><b>{a}</b></td><td>{b}</td><td>{c}</td><td><b>{d}</b></td><td><span class="st {e}">{f}</span></td></tr>' for a, b, c, d, e, f in [
        ('DEMO-7F3A21', 'Akossiwa D.', 'Premium mensuel · TMoney', '1 500', 'st-ok', 'Confirmé'), ('DEMO-7F3A1C', 'Kofi B.', 'Location · Douala Connexion', '800', 'st-ok', 'Confirmé'), ('DEMO-7F3A18', 'Mariama S.', 'Premium hebdo · Flooz', '500', 'st-ko', 'Refusé'), ('DEMO-7F3A10', 'Yann K.', 'Premium annuel · Carte', '15 000', 'st-ok', 'Confirmé')])
    body = (f'<div class="dtop"><div><h1>Tableau de bord</h1><div class="sub">Lundi 21 décembre 2026 · vue d’ensemble de la plateforme</div></div><div class="rt"><span class="est">{ic("info")} Données de démonstration</span><span class="chip">30 derniers jours {ic("chevron-down")}</span></div></div>'
            f'{k}<div style="display:grid;grid-template-columns:1fr 420px;gap:16px;margin-top:16px">'
            f'<div class="panel" style="padding:18px 20px"><div style="display:flex"><b>Revenus par source</b><div class="legend" style="margin-left:auto"><span><i style="background:#FF7A1A"></i>Abonnements</span><span><i style="background:#3AAA35"></i>Locations</span></div></div>'
            f'{line_chart(720, 200, [[80,92,88,104,110,118,126,131,129,140,152,160,158,171],[40,44,41,52,50,55,61,58,66,70,68,74,79,83]], ["22 nov.","29 nov.","6 déc.","13 déc.","20 déc."])}</div>'
            f'<div class="panel" style="padding:18px 20px"><div style="display:flex;align-items:center"><b>File de validation</b><span class="lnk" style="margin-left:auto;font-size:12.5px">Tout voir</span></div>{qr}</div></div>'
            f'<div class="panel" style="padding:8px 12px;margin-top:16px"><table class="tb"><tr><th>Transaction</th><th>Client</th><th>Objet · moyen</th><th>FCFA</th><th>Statut</th></tr>{tx}</table></div>')
    return shell('admin', 'Tableau de bord', body, 'rgba(58,170,53,.14)')


def admin_queue():
    rows = [('kara', 'Lagune Films', 'Série · 6 ép.', '18 déc.', 'st-rev', 'En cours d’examen', 'Admin démo'), ('yovo', 'Studio Wli', 'Série · 10 ép.', '19 déc.', 'st-sub', 'Soumise', '—'), ('ancetres', 'Bafang Pictures', 'Film', '20 déc.', 'st-sub', 'Soumise', '—'),
            ('kente', 'Ashanti Docs', 'Documentaire', '21 déc.', 'st-sub', 'Soumise', '—'), ('atakpame', 'Lagune Films', 'Film', '20 déc.', 'st-ko', 'Refusée', 'Admin démo'), ('zinder', 'Sahel Road Films', 'Film', '16 déc.', 'st-ok', 'Approuvée', 'Admin démo')]
    tr = ''.join(f'<tr{" class=hl" if i==0 else ""}><td><div class="cell"><div class="thumb" style="overflow:hidden;position:relative">{art(P(a))}</div><div><b>{P(a)["t"]}</b><small>{c}</small></div></div></td><td>{b}</td><td>{P(a)["country"]}</td><td>{d}</td><td><span class="st {e}">{f}</span></td><td>{g}</td><td style="text-align:right"><span class="btn {"p" if i==0 else "s"} xs">{"Reprendre" if i==0 else "Examiner"}</span></td></tr>' for i, (a, b, c, d, e, f, g) in enumerate(rows))
    body = (f'<div class="dtop"><div><h1>File de validation</h1><div class="sub">Toute production soumise est examinée avant publication.</div></div><div class="rt"><div class="srch" style="width:240px">{ic("search")} Titre, producteur…</div></div></div>'
            f'<div class="tabs" style="margin-bottom:14px"><div class="on">À traiter · 4</div><div>Approuvées · 12</div><div>Refusées · 3</div><div>Comptes producteurs · 2</div></div>'
            f'<div class="panel" style="padding:8px 12px"><table class="tb"><tr><th>Production</th><th>Producteur</th><th>Pays</th><th>Soumise le</th><th>Statut</th><th>Examinateur</th><th></th></tr>{tr}</table></div>'
            f'<div class="h-sec" style="margin-top:24px">Comptes producteurs en attente</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">'
            + ''.join(f'<div class="panel" style="padding:14px;display:flex;gap:12px;align-items:center"><span class="avatar">{a[:2].upper()}</span><div style="flex:1"><b>{a}</b><div style="font-size:11.5px;color:var(--t3)">{b}</div></div><span class="btn s xs">Refuser</span><span class="btn gr xs">{ic("check")} Valider</span></div>' for a, b in [('Studio Wli', 'Kpalimé, Togo · inscrit le 19 déc.'), ('Kribi Waves', 'Douala, Cameroun · inscrit le 20 déc.')])
            + '</div>')
    return shell('admin', 'Validation', body, 'rgba(58,170,53,.14)')


def admin_review(modal=False):
    w = P('kara')
    chk = [('Informations complètes', True), ('Affiche et bannière conformes', True), ('Bande-annonce ≤ 3 min', True), ('Fichiers vidéo reçus (4 / 6)', False), ('Droits et territoires déclarés', True), ('Classification cohérente (16+)', True)]
    body = (f'<div class="dtop"><div><div class="sub" style="margin:0 0 4px">Validation ›</div><h1>Les Masques de Kara</h1><div style="margin-top:8px;display:flex;gap:8px"><span class="st st-rev">En cours d’examen</span><span class="st st-draft">Soumise par Lagune Films · 18 déc.</span></div></div>'
            f'<div class="rt"><span class="btn d sm">{ic("circle-x")} Refuser</span><span class="btn gr sm">{ic("circle-check")} Approuver</span></div></div>'
            f'<div style="display:grid;grid-template-columns:250px 1fr 340px;gap:20px">'
            f'<div>{poster(w, 250)}<div style="margin-top:12px">{land(w, 250, None, "Bande-annonce · 2 min 12")}</div></div>'
            f'<div class="panel" style="padding:20px"><div class="tabs" style="margin-bottom:16px"><div class="on">Fiche</div><div>Épisodes</div><div>Droits</div><div>Conditions</div><div>Historique</div></div>'
            f'<p class="syn" style="font-size:14px">{w["syn"]}</p><div class="kv" style="margin-top:16px;grid-template-columns:150px 1fr"><b>Type</b><span>Série · 1 saison · 6 épisodes</span><b>Genres</b><span>Fantastique et surnaturel, Policier</span><b>Pays · année</b><span>Togo · 2026</span>'
            f'<b>Audio</b><span>Français, Éwé</span><b>Sous-titres</b><span>Français, Anglais</span><b>Territoires</b><span>Togo, Bénin, Ghana, Côte d’Ivoire, Sénégal, Cameroun, France</span><b>Accès proposé</b><span>{ACC["prem"]} {ACC["loc"]} · 1 500 FCFA</span><b>Période</b><span>01/02/2027 → 31/01/2030</span></div></div>'
            f'<div class="panel" style="padding:18px"><div class="h-sec">Liste de contrôle</div>'
            + ''.join(f'<div style="display:flex;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid var(--line);font-size:13px"><span class="chk{" on" if ok else ""}">{ic("check") if ok else ""}</span>{t}</div>' for t, ok in chk)
            + f'<div class="fld" style="margin-top:14px"><label>Note interne</label><div class="inp ta" style="min-height:70px;font-size:13px">Attendre les épisodes 5 et 6 avant publication.</div></div></div></div>')
    out = shell('admin', 'Validation', body, 'rgba(58,170,53,.14)')
    if modal:
        out += (f'<div class="scrim"></div><div class="modal abs" style="left:50%;top:50%;transform:translate(-50%,-50%);width:560px;padding:30px;z-index:60">'
                f'<div style="display:flex;gap:12px;align-items:center"><span class="ibtn" style="color:#FF8A8D;border-color:rgba(229,72,77,.5)">{ic("triangle-alert")}</span><b style="font-size:20px">Refuser « Les Masques de Kara » ?</b></div>'
                f'<p class="note" style="margin:14px 0">Le producteur sera notifié et pourra corriger puis resoumettre. Le motif apparaîtra dans son historique.</p>'
                f'<div class="fld"><label>Raisons</label><div style="display:flex;flex-wrap:wrap;gap:8px"><span class="chip">Informations incomplètes</span><span class="chip or">Fichiers manquants</span><span class="chip">Qualité vidéo</span><span class="chip">Droits insuffisants</span></div></div>'
                f'<div class="fld" style="margin-top:14px"><label>Motif détaillé (obligatoire)</label><div class="inp ta fo">Les épisodes 5 et 6 n’ont pas été reçus. Merci de les envoyer pour que la saison complète puisse être publiée.</div></div>'
                f'<div style="display:flex;gap:10px;justify-content:flex-end;margin-top:20px"><span class="btn s sm">Annuler</span><span class="btn d sm">Refuser et notifier</span></div></div>')
    return out


def admin_edit():
    w = P('nko')
    body = (f'<div class="dtop"><div><div class="sub" style="margin:0 0 4px">Catalogue ›</div><h1>Ŋkɔ Ɖeka</h1><div style="margin-top:8px;display:flex;gap:8px"><span class="st st-pub">Publiée</span><span class="bdg b-excl">Exclusivité</span></div></div>'
            f'<div class="rt"><span class="btn s sm">{ic("eye")} Voir la fiche</span><span class="btn p sm">Enregistrer</span></div></div>'
            f'<div class="tabs" style="margin-bottom:18px"><div>Fiche</div><div>Médias</div><div class="on">Accès et prix</div><div>Territoires</div><div>Publicité</div><div>Revenus</div></div>'
            f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">'
            f'<div class="panel" style="padding:20px"><div class="h-sec">Mode d’accès</div><div style="display:flex;gap:8px;flex-wrap:wrap"><span class="chip">Gratuit avec publicité</span><span class="chip">Premium</span><span class="chip on">Location uniquement</span><span class="chip">Premium ou location</span></div>'
            f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:18px"><div class="fld"><label>Prix de location</label><div class="inp">1 000<span style="margin-left:auto;color:var(--t3)">FCFA</span></div></div>'
            f'<div class="fld"><label>Réduction Premium</label><div class="inp">20<span style="margin-left:auto;color:var(--t3)">%</span></div><div class="hint">Prix abonné : 800 FCFA</div></div>'
            f'<div class="fld"><label>Délai pour commencer</label><div class="inp">30<span style="margin-left:auto;color:var(--t3)">jours</span></div></div>'
            f'<div class="fld"><label>Durée après 1<sup>er</sup> lancement</label><div class="inp fo">48<span style="margin-left:auto;color:var(--t3)">heures</span></div></div></div></div>'
            f'<div class="panel" style="padding:20px"><div class="h-sec">Publication</div>'
            + ''.join(f'<div style="display:flex;gap:12px;align-items:center;padding:11px 0;border-bottom:1px solid var(--line)"><div style="flex:1"><b style="font-size:13.5px">{a}</b><div style="font-size:11.5px;color:var(--t3)">{b}</div></div><span class="tgl{" on" if c else ""}"></span></div>' for a, b, c in [('Publiée', 'Visible dans le catalogue', True), ('Mise en avant (héros)', 'Accueil, rotation de 5 œuvres', False), ('Label « Exclusivité »', '', True), ('Label « Nouveauté »', 'Retiré automatiquement après 30 jours', False)])
            + f'<div class="h-sec" style="margin-top:18px">Langues</div><div class="kv"><b>Audio</b><span>Mina, Éwé</span><b>Sous-titres</b><span>Français, Anglais</span></div></div></div>')
    return shell('admin', 'Catalogue', body, 'rgba(58,170,53,.14)')


def admin_catalog():
    ids = ['bobines', 'harmattan', 'omooba', 'kumasi', 'abidjan', 'nko', 'kribi', 'soweto', 'kano']
    st = {'kano': ('st-ok', 'Approuvée'), 'nko': ('st-pub', 'Publiée')}
    tr = ''.join(f'<tr><td><div class="cell"><div class="thumb" style="overflow:hidden;position:relative">{art(P(i))}</div><div><b>{P(i)["t"]}</b><small>{P(i)["type"]} · {P(i)["genre"]}</small></div></div></td><td>{P(i)["country"]}</td><td>{P(i)["prod"] if i in ("bobines","nko") else "—"}</td><td>{ACC[P(i)["acc"]]}</td>'
                 f'<td><span class="st {st.get(i, ("st-pub","Publiée"))[0]}">{st.get(i, ("st-pub","Publiée"))[1]}</span></td><td>{", ".join(P(i)["audio"])}</td><td style="text-align:right">{ic("ellipsis")}</td></tr>' for i in ids)
    body = (f'<div class="dtop"><div><h1>Catalogue</h1><div class="sub">{N_WORKS} œuvres · 40 films · 8 séries</div></div><div class="rt"><div class="srch" style="width:220px">{ic("search")} Rechercher</div><span class="btn s sm">{ic("download")} Exporter</span><span class="btn p sm">{ic("plus")} Ajouter une œuvre</span></div></div>'
            f'<div style="display:flex;gap:8px;margin-bottom:14px"><span class="chip">Type {ic("chevron-down")}</span><span class="chip">Pays {ic("chevron-down")}</span><span class="chip">Accès {ic("chevron-down")}</span><span class="chip">Statut {ic("chevron-down")}</span><span class="chip">Langue {ic("chevron-down")}</span></div>'
            f'<div class="panel" style="padding:8px 12px"><table class="tb"><tr><th>Œuvre</th><th>Pays</th><th>Producteur</th><th>Accès</th><th>Statut</th><th>Audio</th><th></th></tr>{tr}</table></div>')
    return shell('admin', 'Catalogue', body, 'rgba(58,170,53,.14)')


def admin_users():
    us = [('AD', 'Akossiwa D.', 'premium@demo.yiroplay', 'Spectateur', 'b-prem', 'Premium mensuel', 'Actif', 'Togo'), ('KB', 'Kofi B.', 'kofi.b@exemple', 'Spectateur', 'b-free', 'Gratuit', 'Actif', 'Ghana'),
          ('LF', 'Lagune Films', 'producteur@demo.yiroplay', 'Producteur', 'b-free', '9 œuvres', 'Validé', 'Togo'), ('SW', 'Studio Wli', 'contact@wli.demo', 'Producteur', 'b-free', '—', 'En attente', 'Togo'),
          ('MS', 'Mariama S.', 'mariama@exemple', 'Spectateur', 'b-free', 'Gratuit', 'Actif', 'Sénégal'), ('YK', 'Yann K.', 'yann@exemple', 'Spectateur', 'b-prem', 'Premium annuel', 'Actif', 'Côte d’Ivoire'),
          ('XX', 'Compte signalé', 'spam@exemple', 'Spectateur', 'b-free', 'Gratuit', 'Suspendu', 'Cameroun')]
    stc = {'Actif': 'st-ok', 'Validé': 'st-ok', 'En attente': 'st-wait', 'Suspendu': 'st-ko'}
    tr = ''.join(f'<tr><td><div class="cell"><span class="avatar" style="width:32px;height:32px;font-size:11px">{a}</span><div><b>{b}</b><small>{c}</small></div></div></td><td>{d}</td><td><span class="bdg {e}">{f}</span></td><td>{h}</td><td><span class="st {stc[g]}">{g}</span></td><td style="text-align:right">{ic("ellipsis")}</td></tr>' for a, b, c, d, e, f, g, h in us)
    body = (f'<div class="dtop"><div><h1>Utilisateurs et producteurs</h1><div class="sub">12 480 comptes · 38 producteurs</div></div><div class="rt"><div class="srch" style="width:260px">{ic("search")} Nom, e-mail…</div></div></div>'
            f'<div class="tabs" style="margin-bottom:14px"><div class="on">Tous</div><div>Spectateurs</div><div>Abonnés Premium</div><div>Producteurs</div><div>Suspendus</div></div>'
            f'<div style="display:grid;grid-template-columns:1fr 330px;gap:16px"><div class="panel" style="padding:8px 12px"><table class="tb"><tr><th>Compte</th><th>Rôle</th><th>Offre</th><th>Pays</th><th>Statut</th><th></th></tr>{tr}</table></div>'
            f'<div class="panel" style="padding:20px"><div style="display:flex;gap:12px;align-items:center"><span class="avatar" style="width:52px;height:52px">LF</span><div><b style="font-size:16px">Lagune Films</b><div style="font-size:12px;color:var(--t3)">Producteur · Lomé, Togo</div></div></div>'
            f'<div style="margin:14px 0"><span class="st st-ok">Compte validé le 2 nov.</span></div><div class="kv"><b>Œuvres</b><span>9 (5 publiées)</span><b>Membres</b><span>1 (plusieurs plus tard)</span><b>Inscrit</b><span>28 oct. 2026</span></div>'
            f'<div style="display:flex;flex-direction:column;gap:8px;margin-top:18px"><span class="btn s sm">{ic("film")} Voir ses productions</span><span class="btn s sm">{ic("message-square")} Envoyer un message</span><span class="btn d sm">{ic("ban")} Suspendre le compte</span></div></div></div>')
    return shell('admin', 'Utilisateurs', body, 'rgba(58,170,53,.14)')


def admin_commercial():
    plans = [('Hebdomadaire', '500', '612'), ('Mensuelle', '1 500', '1 404'), ('Annuelle', '15 000', '300')]
    pc = ''.join(f'<div class="panel" style="padding:16px"><div style="display:flex;align-items:center"><b>{a}</b><span class="tgl on" style="margin-left:auto"></span></div><div style="display:flex;gap:10px;margin-top:12px"><div class="inp" style="flex:1;height:44px">{b}<span style="margin-left:auto;color:var(--t3);font-size:12px">FCFA</span></div></div><div style="font-size:12px;color:var(--t3);margin-top:8px">{c} abonnés actifs</div></div>' for a, b, c in plans)
    body = (f'<div class="dtop"><div><h1>Commercial</h1><div class="sub">Formules, tarifs de location, transactions</div></div><div class="rt"><span class="est">{ic("info")} Prix de démonstration</span><span class="btn p sm">Enregistrer</span></div></div>'
            f'<div class="tabs" style="margin-bottom:18px"><div class="on">Abonnements</div><div>Locations</div><div>Transactions</div><div>Devises</div></div>'
            f'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px">{pc}</div>'
            f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px"><div class="panel" style="padding:18px"><div class="h-sec">Paliers de location par défaut</div>'
            + ''.join(f'<div style="display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)"><b style="flex:1;font-size:13.5px">{a}</b><div class="inp" style="width:140px;height:40px">{b}<span style="margin-left:auto;color:var(--t3);font-size:12px">FCFA</span></div></div>' for a, b in [('Catalogue', '500'), ('Récent (moins de 2 ans)', '1 000'), ('Nouveauté / Exclusivité', '1 500')])
            + f'<div style="display:flex;gap:12px;align-items:center;padding:12px 0"><b style="flex:1;font-size:13.5px">Réduction Premium</b><div class="inp" style="width:140px;height:40px">20<span style="margin-left:auto;color:var(--t3)">%</span></div></div></div>'
            f'<div class="panel" style="padding:18px"><div class="h-sec">Moyens de paiement (simulés)</div>'
            + ''.join(f'<div style="display:flex;gap:12px;align-items:center;padding:11px 0;border-bottom:1px solid var(--line)"><span class="ibtn">{ic(i)}</span><div style="flex:1"><b style="font-size:13.5px">{a}</b><div style="font-size:11.5px;color:var(--t3)">{b}</div></div><span class="tgl{" on" if c else ""}"></span></div>' for i, a, b, c in [('smartphone', 'TMoney', 'Togocom · Togo', True), ('smartphone', 'Flooz', 'Moov Africa · Togo', True), ('credit-card', 'Carte bancaire', 'Visa, Mastercard', True), ('wallet', 'Autres Mobile Money', 'Selon les pays · version de production', False)])
            + f'<div class="hint" style="margin-top:10px">{ic("info")} Devise d’affichage : FCFA (XOF). Multi-devises prévu en production.</div></div></div>')
    return shell('admin', 'Commercial', body, 'rgba(58,170,53,.14)')


def admin_ads():
    camp = [('Yiroplay Premium — hiver', 'Auto-promotion', '01/12 → 31/12', '48 210', '3,2 %', 'st-pub', 'En diffusion'), ('Café Kpalimé (fictif)', 'Annonceur fictif', '15/12 → 15/01', '21 540', '1,8 %', 'st-pub', 'En diffusion'),
            ('Festival Lomé Ciné (fictif)', 'Annonceur fictif', '05/01 → 20/01', '—', '—', 'st-sub', 'Programmée'), ('Rentrée Premium', 'Auto-promotion', '01/09 → 30/09', '96 400', '2,9 %', 'st-draft', 'Terminée')]
    tr = ''.join(f'<tr><td><b>{a}</b><small style="display:block;color:var(--t3);font-size:11.5px">{b}</small></td><td>{c}</td><td><b>{d}</b></td><td>{e}</td><td><span class="st {f}">{g}</span></td><td style="text-align:right">{ic("ellipsis")}</td></tr>' for a, b, c, d, e, f, g in camp)
    rules = [('Pré-roll', '1 spot avant chaque contenu gratuit'), ('Moins de 15 min', 'Pré-roll uniquement'), ('15 à 45 min', '+ 1 coupure au milieu'), ('Plus de 45 min', '+ 1 coupure toutes les ~20 min, 3 maximum'), ('Durée d’une coupure', '30 s max. · passable après 5 s'), ('Jamais', 'Pour un abonné Premium · dans les 5 dernières min · dans les 3 min après une reprise')]
    body = (f'<div class="dtop"><div><h1>Publicité</h1><div class="sub">Campagnes gérées exclusivement par l’administration</div></div><div class="rt"><span class="btn p sm">{ic("plus")} Nouvelle campagne</span></div></div>'
            '<div class="kpis" style="grid-template-columns:repeat(4,1fr)">' + kpi('eye', 'Impressions · 30 j', '69 750') + kpi('circle-play', 'Taux de complétion', '72', '%') + kpi('skip-forward', 'Passées après 5 s', '41', '%') + kpi('coins', 'Recettes estimées', '312 k', 'FCFA', 'Démonstration', 'nt') + '</div>'
            f'<div style="display:grid;grid-template-columns:1fr 380px;gap:16px;margin-top:16px"><div class="panel" style="padding:8px 12px"><table class="tb"><tr><th>Campagne</th><th>Période</th><th>Impressions</th><th>Clics</th><th>Statut</th><th></th></tr>{tr}</table></div>'
            f'<div class="panel" style="padding:18px"><div class="h-sec">Règles de diffusion</div>' + ''.join(f'<div style="padding:8px 0;border-bottom:1px solid var(--line)"><b style="font-size:13px">{a}</b><div style="font-size:12px;color:var(--t2);margin-top:2px">{b}</div></div>' for a, b in rules) + '</div></div>')
    return shell('admin', 'Publicité', body, 'rgba(58,170,53,.14)')


def admin_settings():
    cs = ['Togo', 'Bénin', 'Ghana', 'Nigeria', 'Côte d’Ivoire', 'Sénégal', 'Cameroun', 'Afrique du Sud', 'France', 'Reste du monde']
    body = (f'<div class="dtop"><div><h1>Territoires et paramètres</h1><div class="sub">Restrictions géographiques, taxonomie et démonstration</div></div></div>'
            f'<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px">'
            f'<div class="panel" style="padding:18px"><div class="h-sec">{ic("globe")} Territoires · Soweto Blues</div>'
            + ''.join(f'<div style="display:flex;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid var(--line);font-size:13px"><span class="chk{" on" if c in ("Afrique du Sud","Nigeria","Ghana","France") else ""}">{ic("check") if c in ("Afrique du Sud","Nigeria","Ghana","France") else ""}</span>{c}</div>' for c in cs)
            + f'<div class="panel" style="padding:12px;margin-top:12px;font-size:12px;color:var(--t2)"><b style="color:var(--t1)">Tester :</b> pays simulé <span class="chip" style="height:26px;font-size:11.5px">Sénégal {ic("chevron-down")}</span> → <span class="st st-ko">Indisponible</span></div></div>'
            f'<div class="panel" style="padding:18px"><div class="h-sec">{ic("layers")} Taxonomie administrable</div>'
            + ''.join(f'<div style="display:flex;align-items:center;padding:9px 0;border-bottom:1px solid var(--line);font-size:13px"><b style="width:110px">{a}</b><span style="color:var(--t2);flex:1">{b}</span>{ic("pencil", style="color:var(--t3)")}</div>' for a, b in [('Types', '4'), ('Formats', 'Court, long'), ('Labels', 'Original, Exclusivité, Nouveauté'), ('Genres', '14'), ('Pays', '7 + 3'), ('Langues', '10'), ('Classifications', 'TP, 10+, 13+, 16+, 18+'), ('Qualités', '360p → 1080p')])
            + f'<span class="btn s xs" style="margin-top:12px">{ic("plus")} Ajouter un genre</span></div>'
            f'<div class="panel" style="padding:18px;border-color:rgba(255,122,26,.35)"><div class="h-sec">{ic("refresh-cw")} Démonstration</div><div style="font-size:13px;color:var(--t2);line-height:1.6">Remet la démonstration dans son état initial : catalogue de {N_WORKS} œuvres, 4 comptes de démonstration, statistiques fictives. Les comptes créés par les testeurs sont supprimés.</div>'
            f'<div class="kv" style="margin:14px 0"><b>Dernière remise à zéro</b><span>15 déc. · 08:00</span><b>Automatique</b><span>Chaque lundi (facultatif)</span></div>'
            f'<span class="btn p blk sm">{ic("refresh-cw")} Réinitialiser la démo</span><div class="hint" style="margin-top:10px">{ic("triangle-alert")} Confirmation demandée avant exécution.</div></div></div>')
    return shell('admin', 'Paramètres', body, 'rgba(58,170,53,.14)')


def admin_dashboard_tab():
    return (f'{demo_bar(short=True)}<div style="padding:18px 24px"><div style="display:flex;align-items:center;gap:12px"><span class="ibtn">{ic("menu")}</span><img src="assets/logo-negatif.png" style="height:28px"><span style="font-size:10px;font-weight:600;letter-spacing:.3em;color:var(--t2)">ADMIN</span><span class="avatar g" style="margin-left:auto">AD</span></div>'
            f'<div style="font-size:26px;font-weight:800;margin-top:20px">Tableau de bord</div>'
            '<div class="kpis" style="grid-template-columns:1fr 1fr;margin-top:16px">' + kpi('users', 'Utilisateurs', '12 480', '', '▲ 640') + kpi('folder-open', 'À valider', '4', '', 'Plus ancienne : 3 j', 'dn') + kpi('crown', 'Premium', '2 316', '', '▲ 11 %') + kpi('coins', 'Revenus déc.', '4,1 M', 'FCFA', 'Démo', 'nt') + '</div>'
            f'<div class="panel" style="padding:16px;margin-top:14px"><b>Revenus</b>{line_chart(740, 180, [[80,92,88,104,110,118,126,131,129,140,152,160],[40,44,41,52,50,55,61,58,66,70,68,74]])}</div>'
            f'<div class="panel" style="padding:16px;margin-top:14px"><b>File de validation</b>'
            + ''.join(f'<div style="display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)"><div class="thumb" style="overflow:hidden;position:relative">{art(P(i))}</div><div style="flex:1"><b style="font-size:13.5px">{P(i)["t"]}</b><div style="font-size:11.5px;color:var(--t3)">{P(i)["type"]}</div></div><span class="btn s xs">Examiner</span></div>' for i in ['kara', 'yovo', 'ancetres', 'kente'])
            + '</div></div>')

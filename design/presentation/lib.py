"""Briques communes de la présentation Yiroplay Movie (piste 2 « Crépuscule »)."""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ICONS = json.load(open(os.path.join(HERE, 'assets', 'icons.json')))


def ic(name, cls='', style=''):
    """Icône Lucide en SVG inline."""
    st = f' style="{style}"' if style else ''
    return f'<svg class="i i-{name} {cls}" viewBox="0 0 24 24"{st}>{ICONS[name]}</svg>'


def play_ic(size=18, color='var(--ink)'):
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" style="flex:none">'
            f'<path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" fill="{color}"/></svg>')


# ------------------------------------------------------------------ affiches
SILH = ('<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMax meet" style="position:absolute;left:0;right:0;bottom:0;width:100%;height:{h}%">'
        '<path d="M100 40c17 0 30 14 30 32s-13 34-30 34-30-16-30-34 13-32 30-32zM28 200c4-46 34-78 72-78s68 32 72 78z" fill="{c}" stroke="{r}" stroke-width="1.6" stroke-opacity=".85"/></svg>')


def art(w, s=None, kind='poster'):
    """Composition abstraite d'affiche (provisoire) à partir de la palette de l'œuvre."""
    c1, c2, c3 = w['pal']
    st = s or w.get('style', 'sun')
    if st == 'sun':
        return (f'<div class="art" style="background:radial-gradient(70% 55% at 62% 34%,{c1} 0%,{c2} 38%,{c3} 78%)"></div>'
                f'<div class="art" style="background:radial-gradient(circle at 62% 34%,rgba(255,255,255,.55) 0,rgba(255,255,255,.12) 13%,transparent 22%)"></div>'
                f'<div class="art" style="top:58%;background:{c3};opacity:.9;clip-path:polygon(0 30%,10% 12%,18% 26%,28% 4%,38% 22%,47% 10%,58% 28%,68% 8%,78% 24%,88% 6%,100% 20%,100% 100%,0 100%)"></div>')
    if st == 'silh':
        return (f'<div class="art" style="background:radial-gradient(65% 50% at 50% 30%,{c1} 0%,{c2} 45%,{c3} 85%)"></div>'
                + SILH.format(h=80, c=c3, r=c1))
    if st == 'beam':
        return (f'<div class="art" style="background:linear-gradient(180deg,{c3},{c2} 70%,{c3})"></div>'
                f'<div class="art" style="background:repeating-linear-gradient(100deg,transparent 0 18%,{c1}55 22%,transparent 30%);mix-blend-mode:screen"></div>'
                f'<div class="art" style="background:radial-gradient(40% 30% at 50% 0%,{c1},transparent 70%)"></div>')
    if st == 'ring':
        return (f'<div class="art" style="background:radial-gradient(circle at 50% 42%,{c1} 0 9%,{c2} 9.5% 10.5%,transparent 11% 19%,{c2}aa 19.5% 20.5%,transparent 21% 30%,{c2}66 30.5% 31.5%,transparent 32%),linear-gradient(170deg,{c2},{c3} 75%)"></div>')
    if st == 'bands':
        return (f'<div class="art" style="background:linear-gradient(135deg,{c3} 0 30%,{c2} 30% 52%,{c1} 52% 60%,{c3} 60%)"></div>'
                f'<div class="art" style="background:radial-gradient(60% 40% at 70% 30%,{c1}66,transparent 70%)"></div>')
    if st == 'letter':
        L = w['t'][0]
        return (f'<div class="art" style="background:linear-gradient(160deg,{c1},{c2} 45%,{c3} 90%)"></div>'
                f'<div class="art" style="display:flex;align-items:center;justify-content:center;font-weight:900;font-size:{"260%" if kind=="poster" else "200%"};color:rgba(255,255,255,.16);line-height:1"><span style="font-size:12em">{L}</span></div>')
    if st == 'wave':
        return (f'<div class="art" style="background:linear-gradient(180deg,{c1} 0%,{c2} 45%,{c3} 100%)"></div>'
                f'<div class="art" style="background:repeating-radial-gradient(ellipse at 50% 120%,transparent 0 14px,rgba(255,255,255,.10) 15px 16px)"></div>')
    return f'<div class="art" style="background:linear-gradient(160deg,{c1},{c3})"></div>'


ACC = {
    'free': '<span class="bdg b-free">Gratuit</span>',
    'prem': '<span class="bdg b-prem">Premium</span>',
    'loc': '<span class="bdg b-loc">Location</span>',
    'premloc': '<span class="bdg b-prem">Premium</span>',
}


def poster(w, width=170, focus=False, badges=True, title=True, fs=None, credit=True, extra=''):
    h = int(width * 1.5)
    fs = fs or max(13, int(width * 0.115))
    bd = ''
    if badges:
        bd = ACC[w['acc']]
        if 'Original' in w.get('labels', []):
            bd += '<span class="bdg b-orig">Original</span>'
        elif 'Nouveauté' in w.get('labels', []):
            bd += '<span class="bdg b-new">Nouveau</span>'
    tt = ''
    if title:
        tt = f'<div class="tt" style="font-size:{fs}px;bottom:{int(width*0.12)}px"><small style="font-size:{max(6,int(width*0.045))}px">{w["country"]}</small>{w["t"]}</div>'
        if credit and width >= 120:
            tt += f'<div class="cr">Un film de {w["dir"]}</div>'
    glow = f'--glow:{w["pal"][1]}88;' if focus else ''
    return (f'<div class="poster{" focus" if focus else ""}" style="width:{width}px;height:{h}px;{glow}{extra}">'
            f'{art(w)}<div class="vig"></div><div class="bd">{bd}</div>{tt}</div>')


def land(w, width=300, prog=None, sub=None, play=True, ratio=0.5625, extra=''):
    h = int(width * ratio)
    p = f'<div class="pbar"><b style="width:{prog}%"></b></div>' if prog is not None else ''
    sub = sub or f'{w["type"]} · {w["country"]}'
    pl = f'<div class="pl">{play_ic(12, "#fff")}</div>' if play else ''
    return (f'<div class="land" style="width:{width}px;height:{h}px;{extra}">{art(w, kind="land")}<div class="vig"></div>{pl}'
            f'<div class="tx" style="bottom:{18 if prog is not None else 12}px"><b>{w["t"]}</b><span>{sub}</span></div>{p}</div>')


# ------------------------------------------------------------------ appareils
def desk(inner, x, y, s, w=1440, h=900, url='yiroplay-movie.vercel.app', cls=''):
    H = h + 34
    return (f'<div class="dev {cls}" style="left:{x}px;top:{y}px;width:{w*s:.0f}px;height:{H*s:.0f}px">'
            f'<div class="scale" style="width:{w}px;height:{H}px;transform:scale({s})">'
            f'<div class="dev-desk" style="width:{w}px;height:{H}px"><div class="bar"><i></i><i></i><i></i>'
            f'<div class="url">{ic("lock")} {url}</div></div>'
            f'<div class="app" style="width:{w}px;height:{h}px">{inner}</div></div></div></div>')


def tab(inner, x, y, s, w=834, h=1194):
    W, H = w + 32, h + 32
    return (f'<div class="dev" style="left:{x}px;top:{y}px;width:{W*s:.0f}px;height:{H*s:.0f}px">'
            f'<div class="scale" style="width:{W}px;height:{H}px;transform:scale({s})">'
            f'<div class="dev-tab" style="width:{W}px;height:{H}px"><div class="scr"><div class="app" style="width:{w}px;height:{h}px">{inner}</div></div></div></div></div>')


def mob(inner, x, y, s, w=390, h=844, island=True):
    W, H = w + 22, h + 22
    isl = '<div class="island"></div>' if island else ''
    return (f'<div class="dev" style="left:{x}px;top:{y}px;width:{W*s:.0f}px;height:{H*s:.0f}px">'
            f'<div class="scale" style="width:{W}px;height:{H}px;transform:scale({s})">'
            f'<div class="dev-mob" style="width:{W}px;height:{H}px"><div class="scr">{isl}<div class="app" style="width:{w}px;height:{h}px">{inner}</div></div></div></div></div>')


def mob_land(inner, x, y, s, w=844, h=390):
    W, H = w + 22, h + 22
    return (f'<div class="dev" style="left:{x}px;top:{y}px;width:{W*s:.0f}px;height:{H*s:.0f}px">'
            f'<div class="scale" style="width:{W}px;height:{H}px;transform:scale({s})">'
            f'<div class="dev-mob" style="width:{W}px;height:{H}px;border-radius:50px"><div class="scr" style="border-radius:40px"><div class="app" style="width:{w}px;height:{h}px">{inner}</div></div></div></div></div>')


# ------------------------------------------------------------------ chrome de l'application
def demo_bar(country='Togo', short=False):
    txt = 'Démo · données fictives' if short else 'Version de démonstration · contenus, prix et paiements fictifs'
    r = f'<span class="r">{ic("map-pin")} Pays simulé : <b>{country}</b> {ic("chevron-down")}</span>'
    return f'<div class="demo-bar"><span class="dot"></span>{txt}{r}</div>'


def tnav(active='Accueil', logged=True, user='A', search=True):
    links = ['Accueil', 'Films', 'Séries', 'Documentaires', 'Explorer l’Afrique', 'Ma liste']
    if not logged:
        links = links[:-1]
    ls = ''.join(f'<a class="{"on" if l == active else ""}">{l}</a>' for l in links)
    if logged:
        rt = (f'<div class="srch" style="width:230px">{ic("search")} Titre, acteur, pays…</div>'
              f'<span class="ibtn">{ic("bell")}<span class="dt"></span></span><span class="avatar">{user}</span>')
    else:
        rt = (f'<span class="ibtn">{ic("search")}</span><span class="btn t sm">Se connecter</span>'
              f'<span class="btn p sm">Créer un compte</span>')
    return (f'<div class="tnav"><div class="lg"><img src="assets/logo-negatif.png"><span>MOVIE</span></div>{ls}'
            f'<div class="rt">{rt}</div></div>')


def mstatus(t='9:41'):
    return (f'<div class="status"><span>{t}</span><span class="ic">{ic("wifi-off", style="display:none")}'
            f'<svg width="18" height="12" viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" fill="#fff"/><rect x="5" y="5" width="3" height="7" rx="1" fill="#fff"/><rect x="10" y="2.5" width="3" height="9.5" rx="1" fill="#fff"/><rect x="15" y="0" width="3" height="12" rx="1" fill="#fff"/></svg>'
            f'<svg width="26" height="12" viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3" stroke="#fff" fill="none" opacity=".5"/><rect x="2" y="2" width="16" height="8" rx="2" fill="#fff"/><rect x="23.5" y="4" width="2" height="4" rx="1" fill="#fff" opacity=".5"/></svg></span></div>')


def mtop(right=None, back=None, title=None):
    if back:
        left = f'<span class="ibtn">{ic("arrow-left")}</span><b style="font-size:16px;margin-left:4px">{title or ""}</b>'
    else:
        left = '<div class="lg"><img src="assets/symbole-negatif.png"><span>MOVIE</span></div>'
    rt = right if right is not None else f'<span class="ibtn">{ic("search")}</span><span class="ibtn">{ic("bell")}<span class="dt"></span></span>'
    return f'<div class="mtop">{left}<div class="rt">{rt}</div></div>'


def mtab(active='Accueil'):
    items = [('house', 'Accueil'), ('compass', 'Explorer'), ('search', 'Recherche'), ('bookmark', 'Ma liste'), ('user', 'Profil')]
    return '<div class="mtab">' + ''.join(
        f'<div class="{"on" if n == active else ""}">{ic(i)}{n}</div>' for i, n in items) + '</div>'


def amb(c, x='75%', y='18%', strength='.55'):
    """Couleur d'ambiance tirée de l'affiche vedette."""
    return (f'<div class="amb" style="background:radial-gradient(70% 60% at {x} {y},{c}{"" if c.startswith("rgba") else ""} 0%,transparent 70%);opacity:{strength}"></div>')


def motif(op=.035, top=0, size=150):
    return f'<div class="abs" style="left:0;right:0;top:{top}px;bottom:0;background:url(assets/motif.png);background-size:{size}px;opacity:{op};z-index:0"></div>'


# ------------------------------------------------------------------ pages du document
class Doc:
    def __init__(self):
        self.pages = []
        self.toc = []

    def page(self, kicker, title, body, foot=True, cls=''):
        n = len(self.pages) + 1
        head = ''
        if title is not None:
            head = f'<div class="pg-head"><div><div class="pg-kick">{kicker}</div><div class="pg-title">{title}</div></div></div>'
        ft = ''
        if foot:
            ft = (f'<div class="pg-foot"><img src="assets/logo-negatif.png"><span class="sep"></span>'
                  f'<span>Présentation de la plateforme · v1.0 · Décembre 2026</span><span class="sep"></span>'
                  f'<span>Document de conception — contenus et chiffres fictifs</span><span class="n">{n:02d}</span></div>')
        self.pages.append(f'<section class="page {cls}">{head}{body}{ft}</section>')
        return n

    def chapter(self, num, title, desc, toc_title=None):
        n = self.page('', None, (f'<div class="glow"></div><div class="motif-bg" style="opacity:.04"></div>'
                                 f'<div style="position:relative"><div class="num">{num}</div><h2>{title}</h2><p>{desc}</p></div>'),
                      cls='divider')
        self.toc.append((num, toc_title or title, n))
        return n

    def html(self):
        return ('<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Yiroplay Movie — Présentation de la plateforme</title>'
                '<link rel="stylesheet" href="styles.css"></head><body>' + ''.join(self.pages) + '</body></html>')

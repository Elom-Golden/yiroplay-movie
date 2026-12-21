"""Assemble la présentation : python3 build.py → index.html (puis node render.js)."""
import sys
from lib import Doc
import pages_intro as I

PARTS = sys.argv[1:] or ['all']


def build():
    d = Doc()
    I.cover(d)
    toc_index = len(d.pages)
    d.pages.append('')            # sommaire, rempli à la fin
    I.guide(d)
    I.concept(d); I.direction(d); I.brand(d); I.colors(d); I.typo(d); I.images(d); I.components(d); I.grids(d)
    try:
        import pages_app as A
        A.build(d)
    except ImportError:
        pass
    # sommaire
    tmp = Doc(); I.toc(tmp, d.toc)
    page = tmp.pages[0].replace('<span class="n">01</span>', f'<span class="n">{toc_index+1:02d}</span>')
    d.pages[toc_index] = page
    open('index.html', 'w').write(d.html())
    print(len(d.pages), 'pages')


build()

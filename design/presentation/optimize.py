"""Réduit la taille du PDF fusionné en dédupliquant les objets identiques (images, motif).
Usage : python3 optimize.py <entrée.pdf> [sortie.pdf]   — nécessite PyMuPDF (pip install pymupdf)."""
import os
import sys

import pymupdf

src = sys.argv[1]
dst = sys.argv[2] if len(sys.argv) > 2 else src
doc = pymupdf.open(src)
tmp = dst + '.tmp'
doc.save(tmp, garbage=4, deflate=True, clean=True)
doc.close()
os.replace(tmp, dst)
print(f'{dst} : {os.path.getsize(dst) / 1e6:.1f} Mo')

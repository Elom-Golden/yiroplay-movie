# Présentation de la plateforme — source du PDF

Génère [`docs/maquette/Yiroplay-Movie-Presentation-v1.pdf`](../../docs/maquette/Yiroplay-Movie-Presentation-v1.pdf) (98 pages, 16:9, français).

Les écrans sont des maquettes HTML/CSS haute fidélité rendues à leur taille réelle (ordinateur 1440 px, tablette 834 px, smartphone 390 px) dans des cadres d'appareils, puis imprimées par Chromium.

## Structure

| Fichier | Rôle |
|---|---|
| `styles.css` | Mise en page du document + système d'interface de la piste 2 « Crépuscule » (jetons, composants) |
| `lib.py` | Icônes Lucide, affiches abstraites, cadres d'appareils, barres de navigation, classe `Doc` |
| `data.py` | Catalogue fictif (48 œuvres, 7 pays, 10 langues), prix de démonstration |
| `screens_viewer.py` | Écrans de l'espace spectateur, du lecteur, des paiements et de l'authentification |
| `screens_pro.py` | Écrans de l'espace producteur et de l'administration |
| `pages_intro.py` | Chapitres 0 à 8 (concept, direction artistique, marque, couleurs, typographie, composants, grilles) |
| `pages_app.py` | Chapitres 9 à 17 et annexes (écrans annotés, états, parcours, démonstration) |
| `build.py` | Assemble `index.html` |
| `render.js` | Imprime chaque page séparément (échelle 1:1) et fusionne le PDF ; option d'aperçus PNG |
| `optimize.py` | Déduplique les objets du PDF (≈ 43 Mo → 16,5 Mo) |
| `assets/` | Logos (dont variantes négatives **en attente de validation officielle**), symbole, motif, icônes Lucide |
| `fonts/` | Montserrat (SIL Open Font License, voir `OFL.txt`) |

## Générer

```bash
npm install
```

```bash
python3 build.py
```

```bash
node render.js index.html ../../docs/maquette/Yiroplay-Movie-Presentation-v1.pdf
```

```bash
pip install pymupdf && python3 optimize.py ../../docs/maquette/Yiroplay-Movie-Presentation-v1.pdf
```

Aperçus PNG de pages choisies : `node render.js index.html - ./apercus 1,10,51`.

Prérequis : Python 3.11+, Node.js et Playwright avec Chromium.

## Avertissements

- Affiches : compositions graphiques abstraites **provisoires**. Les visuels définitifs (IA ou photographies libres) seront décidés en phase 3.
- Titres, personnes, prix et statistiques : **fictifs**.
- Icônes : [Lucide](https://lucide.dev) (licence ISC, voir `assets/LUCIDE-LICENSE.txt`).

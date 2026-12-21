# Yiroplay Movie — Proposition typographique

> Statut : ✅ **validé — Piste 1 « Signature » (Montserrat)** · décision D4 du cadrage · 21/12/2026 · voir [ADR 0001](adr/0001-typographie-montserrat.md)

## 1. Ce que dit le logo

Les lettres du logotype ont été superposées, lettre par lettre, à des polices candidates (taux de recouvrement des formes, 1 = identique) :

| Élément du logo | Police identifiée | Recouvrement |
|---|---|---|
| « Play » (droit) | **Montserrat SemiBold (≈ 600)** | 0,82 · proportions à 5 % près |
| « iro » (italique) | **Montserrat ExtraBold Italic (≈ 700–800)** | 0,91 |
| Baseline « Y I R O P L A Y » | Géométrique fine de type Futura (proche de Jost / Outfit Light) | 0,75–0,78 |

Le « P », le « a » et le « o » se superposent presque parfaitement ; seuls le « y » et la terminaison du « r » ont été retouchés par le designer. Le logotype est donc **construit sur Montserrat**.

![Superposition logo / Montserrat](brand/analyse-logotype-montserrat.png)
*En noir : formes communes · en rouge : logo seul · en bleu : Montserrat seule.*

Les autres candidates obtiennent nettement moins : Red Hat Display 0,77, Plus Jakarta Sans 0,77, Figtree 0,79 (proportions 7 à 15 % différentes), Outfit 0,65.

## 2. Critère décisif : les langues africaines

Les titres de films, noms de cinéastes et sous-titres contiendront des lettres propres aux langues africaines. Couverture vérifiée dans les fichiers de police :

| Police | Éwé / Fon | Yoruba | Haoussa | Wolof / Peul | Lingala / Bambara | Akan |
|---|---|---|---|---|---|---|
| **Montserrat** | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| **Onest** | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| **Unbounded** | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| Lexend | ½ | ✔ | ✘ | ✔ | ½ | ✘ |
| Plus Jakarta Sans | ½ | ✔ | ✘ | ✔ | ✘ | ✘ |
| Jost, Outfit, Figtree, Red Hat, Sora, Syne, Gabarito, Instrument Serif | ½ | ½ | ✘ | ✔ | ✘ | ✘ |
| Urbanist | ✘ | ✔ | ✘ | ½ | ✘ | ✘ |

(½ = certaines lettres manquent, par ex. « Ɖ », « Ɛ », « Ŋ », « Ɔ », « Ƙ ».)

Aucune de ces polices ne couvre **l'arabe, le guèze (Éthiopie) ni le tifinagh** : prévoir les polices de secours **Noto Sans Arabic, Noto Sans Ethiopic, Noto Sans Tifinagh**, chargées uniquement quand ces caractères apparaissent (`unicode-range`).

## 3. Trois pistes

![Pistes typographiques](brand/pistes-typographiques.png)

### Piste 1 — Signature (recommandée)
**Montserrat seule**, du Light au Black, droite et italique.
- Grands titres : ExtraBold / Black · accents : ExtraBold Italic (écho à « iro ») · surtitres : Light en capitales très espacées (écho à la baseline) · texte et interface : Regular / Medium / SemiBold.
- ✔ Continuité parfaite avec le logo · couverture africaine complète · une seule famille variable à charger (performances) · disponible pour le web et React Native.
- ✘ Police très répandue ; un peu large pour les longs textes sur petit écran (compensé par l'interlignage et la largeur des colonnes).

### Piste 2 — Éditoriale
**Montserrat** pour la marque et les titres · **Onest** pour la lecture et l'interface.
- ✔ Texte courant plus compact et plus lisible aux petites tailles, ton plus contemporain · couverture africaine complète.
- ✘ Deux familles à charger et à maintenir ; contraste léger entre les deux.

### Piste 3 — Spectacle
**Unbounded** pour les grands titres · **Montserrat** pour tout le reste.
- ✔ Très affirmé, cinématographique, se démarque fortement · couverture africaine complète.
- ✘ Risque de faire concurrence au logo ; réservé aux très grands titres (héros, événements), lisibilité limitée en dessous de 24 px.

## 4. Recommandation

**Piste 1**, avec la possibilité d'adopter Onest pour le texte courant (piste 2) si les tests sur smartphones d'entrée de gamme montrent un manque de lisibilité.

Points techniques :
- Toutes les polices proposées sont sous licence **SIL Open Font License** : gratuites, utilisables sur le web, dans les applications mobiles et en impression, auto-hébergeables.
- Chargement via `next/font` (auto-hébergé, sans requête vers Google), fichiers variables, sous-ensembles latin + latin étendu, `font-display: swap`.
- Les mêmes fichiers alimenteront l'application Expo (Android / iOS).
- Si le designer de la marque dispose d'une police commerciale officielle, elle prime : il faudra alors vérifier sa licence web/application et sa couverture des langues africaines.

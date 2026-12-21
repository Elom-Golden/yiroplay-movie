# ADR 0001 — Typographie : Montserrat seule

- **Statut** : accepté
- **Date** : 21/12/2026
- **Décision** : D4 du [cadrage](../CADRAGE.md)

## Contexte

La charte graphique ne précise pas de police. L'analyse lettre par lettre montre que le logotype « iroPlay » est construit sur Montserrat (SemiBold droit, ExtraBold italique). Le catalogue contiendra des titres et des noms dans des langues africaines (éwé, fon, yoruba, haoussa, wolof, lingala, akan…). Détails : [`TYPOGRAPHIE.md`](../TYPOGRAPHIE.md).

## Décision

**Montserrat** (fichiers variables droit et italique, graisses 300 à 900) est l'unique famille de l'interface, sur le web comme dans les futures applications mobiles.

| Usage | Style |
|---|---|
| Grands titres (héros, fiches) | ExtraBold 800 / Black 900 |
| Mots mis en valeur | ExtraBold Italic 800 (écho à « iro ») |
| Surtitres, étiquettes | Light 300, capitales, lettres très espacées (écho à la baseline) |
| Titres de rangées, boutons | SemiBold 600 / Bold 700 |
| Texte courant | Regular 400 / Medium 500 |

Polices de secours, chargées uniquement si nécessaire (`unicode-range`) : Noto Sans Arabic, Noto Sans Ethiopic, Noto Sans Tifinagh.

## Conséquences

- Continuité totale avec le logo ; une seule famille à charger (performances).
- Couverture complète des langues africaines à alphabet latin.
- Licence SIL Open Font License : web, applications et impression autorisés, auto-hébergement via `next/font`.
- Montserrat étant large, le texte courant demandera des colonnes limitées (≈ 65 caractères) et un interlignage généreux ; si les tests sur smartphones d'entrée de gamme révèlent un problème de lisibilité, Onest pourra être ajoutée pour le texte courant (piste 2) par un nouvel ADR.
- Si une police commerciale officielle est fournie ultérieurement par le designer de la marque, cette décision sera réexaminée.

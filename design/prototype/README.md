# Prototype interactif — Yiroplay Movie

Prototype navigable de la plateforme (livrable 2 de la phase de conception). Site **statique** : aucune compilation n'est nécessaire pour l'héberger.

- **57 écrans**, 73 variantes (ordinateur 1440 px, tablette 834 px, smartphone 390 px, smartphone paysage pour le lecteur).
- **Parcours guidés** : découvrir et regarder, gratuit avec publicité, s'abonner (Mobile Money simulé), louer un film, soumettre une œuvre, valider ou refuser (parcours producteur ↔ administrateur).
- **Zones cliquables** : cliquer dans l'écran pour naviguer ; touche `H` ou bouton « Zones cliquables » pour les afficher ; `←` `→` pour avancer dans un parcours ; menu ☰ pour accéder à tous les écrans.
- **Liens directs** vers un écran : `…/#detail~mob` (écran `detail`, format smartphone).
- Sur un téléphone, le prototype s'affiche en plein écran, sans cadre d'appareil.
- Non indexé par les moteurs de recherche (`vercel.json`, `robots.txt`, balise `robots`).

Les écrans sont **les mêmes** que ceux du PDF de présentation : ils sont générés à partir de [`../presentation`](../presentation).

## Régénérer

```bash
python3 build.py
```

Écrit `screens.js` et recopie `styles.css`, `assets/` et `fonts/` depuis `../presentation`. Les liens entre écrans sont déclarés dans `build.py` (registre des écrans, liens par espace, parcours).

## Héberger sur Vercel

1. Sur vercel.com : **Add New… → Project**, importer le dépôt GitHub `yiroplay-movie`.
2. **Root Directory** : `design/prototype` · **Framework Preset** : `Other` · laisser les commandes de build vides.
3. Déployer. Chaque branche poussée obtient une URL de prévisualisation.

## Limites

- Prototype de conception : contenus, prix, paiements et statistiques **fictifs** ; aucune donnée n'est enregistrée.
- Interactions simulées par navigation entre écrans (interrupteurs, cases et puces basculent visuellement) ; le comportement réel sera développé en phase 3.
- Affiches : compositions graphiques provisoires.

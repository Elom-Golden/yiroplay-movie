# Yiroplay Movie — Phase 3 : développement de la démonstration Web

> Démarrée le 21/12/2026 · Application : [`apps/web`](../apps/web) · Référence visuelle : [PDF v1](maquette/Yiroplay-Movie-Presentation-v1.pdf) et [prototype](https://yiroplay-movie.vercel.app).

## Principes

- **Fidélité** au PDF et au prototype validés (piste 2 « Crépuscule », Montserrat, signature MOVIE).
- **Règles métier isolées** dans `src/domain/` (TypeScript pur, testé), réutilisables par une API et l'application mobile (CdC §10.3).
- **Données derrière des services** (`src/services/`) : implémentation de démonstration d'abord, Supabase ensuite, sans changer les écrans.
- **Démonstration honnête** : bandeau permanent, prix et revenus marqués « démonstration », aucun paiement ni donnée réelle (CdC §11.3).
- Chaque lot est vérifié (tests unitaires, parcours automatisés dans un navigateur, mobile et ordinateur) avant d'être livré.

## Lots

| Lot | Contenu | Statut | Dépend de |
|---|---|---|---|
| **1 · Socle et espace spectateur** | Next.js 16, système de design, règles métier (21 tests), catalogue fictif de 48 œuvres, accueil, catalogue filtrable, fiche avec actions selon les droits, recherche, Explorer l'Afrique, Ma liste, réactions, compte, connexion (4 comptes de démo), inscription simulée, pays simulé | ✅ Livré (21/12) | — |
| **2 · Données partagées** | Supabase : authentification, tables (catalogue, comptes, Ma liste, progression, locations, abonnements, soumissions, historique), sécurité par rôle, données de démonstration, **réinitialisation**, parcours multi-appareils (Q34) | ⏳ | **Accès Supabase** |
| **3 · Lecteur et publicité** | Lecteur compatible HLS, vidéos libres créditées, reprise de lecture, audio / sous-titres / qualité, coupures publicitaires selon les règles Q17, fin de lecture, erreurs et connexion lente | ⏳ | Choix des vidéos libres |
| **4 · Abonnement et location** | Formules Premium, location 30 j / 48 h, parcours Mobile Money simulé (TMoney, Flooz, carte), confirmation et échec, Mes locations, historique, notifications | ⏳ | Lot 2 |
| **5 · Espace producteur** | Inscription validée par l'administration, tableau de bord, soumission par étapes (film et série), envoi vidéo simulé, aperçu d'affiche, suivi, motif de refus et resoumission, statistiques et revenus « estimation de démonstration » | ⏳ | Lot 2 |
| **6 · Administration** | Tableau de bord, file de validation, examen et refus motivé, catalogue et édition (accès, prix, durées), utilisateurs et producteurs, commercial, campagnes publicitaires, territoires, taxonomie, réinitialisation | ⏳ | Lot 2 |
| **7 · Qualité et mise en ligne** | Tests de bout en bout (Playwright), accessibilité, performances, vérification responsive, guide d'utilisation, **mise en production après votre confirmation** | ⏳ | Lots 2 à 6 |

## Lot 1 — vérifications effectuées

- Compilation de production réussie ; 48 fiches d'œuvres pré-rendues ; pages personnelles rendues à la requête.
- 21 tests unitaires des règles métier (accès, location, publicité, statuts, revenus).
- 17 vérifications de parcours dans un navigateur, toutes réussies : inscription (erreur explicite puis succès), actions selon les droits (visiteur, gratuit, Premium, location à −20 %), Ma liste, réaction « J'adore », restriction géographique (pays simulé Sénégal), catalogue filtré, recherche par langue et par réalisatrice, absence de débordement sur mobile.
- Aucune erreur JavaScript ni serveur.

## Limite provisoire du lot 1

La session et l'état personnel (Ma liste, progression, réactions) sont conservés dans un **cookie du navigateur** : ils ne se partagent pas entre appareils. Le lot 2 (Supabase) lève cette limite, comme décidé en Q34.

## Accès nécessaires

| Pour | Quoi | Comment |
|---|---|---|
| Suivre la démo en ligne pendant le développement | Projet Vercel « yiroplay-movie-demo » (racine `apps/web`, prévisualisations protégées) | Création par l'API Vercel avec votre accord |
| Lot 2 | Projet Supabase | Recommandé : depuis Vercel, onglet **Storage → Supabase** (crée le projet et ses variables d'environnement), puis un jeton d'accès Supabase saisi dans le formulaire sécurisé pour créer les tables |
| Lot 3 | Vidéos de démonstration | Films libres Creative Commons (Blender Foundation), crédités ; ou extraits africains autorisés si vous en disposez |
| Affiches | Option A, B ou C (propositions de phase 2, §7.2) | Votre choix ; en attendant, compositions graphiques provisoires |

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
| **2 · Données partagées** | Supabase : comptes (Supabase Auth), tables (comptes, producteurs, Ma liste, progression, réactions, locations, productions, historique, réglages du catalogue), sécurité par rôle, données de démonstration, **réinitialisation**, parcours multi-appareils (Q34) | ✅ Livré (21/12) | — |
| **3 · Lecteur et publicité** | Lecteur compatible HLS, vidéos libres créditées, reprise de lecture, audio / sous-titres / qualité, coupures publicitaires selon les règles Q17, fin de lecture, erreurs et connexion lente | ⏳ | Choix des vidéos libres |
| **4 · Abonnement et location** | Formules Premium, location 30 j / 48 h, parcours Mobile Money simulé (TMoney, Flooz, carte), confirmation et échec, Mes locations, historique, notifications | ⏳ | Lot 2 |
| **5 · Espace producteur** | Inscription validée par l'administration, tableau de bord, soumission par étapes (film et série), envoi vidéo simulé, aperçu d'affiche, suivi, motif de refus et resoumission, statistiques et revenus « estimation de démonstration » | ✅ Livré (21/12) | — |
| **6 · Administration** | Tableau de bord, file de validation, examen et refus motivé, publication, catalogue (accès, prix, visibilité), producteurs (validation, refus motivé, suspension), utilisateurs, réinitialisation | ✅ Livré (21/12) | — |
| **6 bis · Administration commerciale** | Formules et tarifs, campagnes publicitaires, territoires et taxonomie administrables | ⏳ | Lots 3 et 4 (lecteur, publicité, abonnements) |
| **7 · Qualité et mise en ligne** | Tests de bout en bout (Playwright), accessibilité, performances, vérification responsive, guide d'utilisation, **mise en production après votre confirmation** | ⏳ | Lots 2 à 6 |

## Lots 2, 5 et 6 — livrés le 21/12

**Base partagée (lot 2)**
- Projet Supabase relié au projet Vercel `yiroplay-movie-demo` (variables d'environnement gérées par l'intégration).
- Schéma et données : `apps/web/supabase/migrations/` ; fonction `reset_demo()` (bouton dans l'administration).
- Sécurité : accès à la base **depuis le serveur uniquement** ; sécurité au niveau des lignes sur les 10 tables, sans aucun droit pour la clé publique (vérifié en base) ; cookie de session signé, rôle relu en base à chaque requête.
- Comptes créés pendant la démo : Supabase Auth, sans envoi d'e-mail, connexion par e-mail et mot de passe sur **n'importe quel appareil** ; supprimés à la réinitialisation.

**Espace producteur (lot 5)** — `/pro`
- Candidature (`/pro/candidature`) validée ou refusée avec motif par l'administration, puis resoumission.
- Tableau de bord, Mes productions (filtres par statut), soumission en 6 étapes (film, documentaire, court-métrage, **série avec saisons et épisodes**), aperçu de l'affiche provisoire, **envoi vidéo simulé** (aucun fichier transmis), brouillon, retrait d'une soumission, suivi avec historique et motif de refus, correction et resoumission.
- Statistiques et revenus : chiffres **simulés et déterministes**, revenus estimés selon des règles fictives (60 % des locations, fonds Premium au prorata des minutes, 50 % de la publicité), toujours marqués « Estimation de démonstration ».

**Administration (lot 6)** — `/admin`
- Tableau de bord, file de validation, examen avec liste de contrôle automatique, prise en charge, approbation, **refus avec motif obligatoire**, publication et retrait du catalogue.
- Une œuvre publiée apparaît immédiatement dans le catalogue, les Nouveautés et la recherche.
- Catalogue : mode d'accès, prix de location et visibilité de chaque œuvre (appliqués immédiatement aux fiches et aux règles d'accès).
- Producteurs (validation, refus motivé, suspension, réactivation), utilisateurs, réinitialisation de la démonstration.

**Vérifications**
- 38 tests unitaires (règles d'accès, location, statuts, fiche de soumission, statistiques, jeton de session).
- 27 vérifications de parcours dans un navigateur, sur le serveur de production local : non-régression du lot 1, inscription et retour sur un autre appareil, cookie falsifié refusé, contrôles d'accès par rôle, soumission complète, refus motivé puis resoumission, approbation et publication visible par un visiteur, réglages du catalogue, candidature producteur refusée puis validée, mobile sans débordement, réinitialisation, aucune erreur JavaScript. Script : `apps/web/e2e/parcours.mjs`.

## Lot 1 — vérifications effectuées

- Compilation de production réussie ; 48 fiches d'œuvres pré-rendues ; pages personnelles rendues à la requête.
- 21 tests unitaires des règles métier (accès, location, publicité, statuts, revenus).
- 17 vérifications de parcours dans un navigateur, toutes réussies : inscription (erreur explicite puis succès), actions selon les droits (visiteur, gratuit, Premium, location à −20 %), Ma liste, réaction « J'adore », restriction géographique (pays simulé Sénégal), catalogue filtré, recherche par langue et par réalisatrice, absence de débordement sur mobile.
- Aucune erreur JavaScript ni serveur.

## Limite du lot 1 (levée par le lot 2)

Au lot 1, l'état personnel était conservé dans un cookie du navigateur. Depuis le lot 2, il est stocké dans la base partagée et suit le compte sur tous les appareils (Q34).

## Accès nécessaires

| Pour | Quoi | Comment |
|---|---|---|
| Suivre la démo en ligne pendant le développement | Projet Vercel « yiroplay-movie-demo » (racine `apps/web`, prévisualisations protégées) | ✅ Créé le 21/12 |
| Lot 2 | Projet Supabase | ✅ Créé depuis Vercel (Storage → Supabase) ; jeton d'accès et clé secrète saisis dans le formulaire sécurisé |
| Lot 3 | Vidéos de démonstration | Films libres Creative Commons (Blender Foundation), crédités ; ou extraits africains autorisés si vous en disposez |
| Affiches | Option A, B ou C (propositions de phase 2, §7.2) | Votre choix ; en attendant, compositions graphiques provisoires |

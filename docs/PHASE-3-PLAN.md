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
| **3 · Lecteur et publicité** | Lecteur compatible HLS, vidéos libres créditées, reprise de lecture, audio / sous-titres / qualité, coupures publicitaires selon les règles Q17, fin de lecture, erreurs et connexion lente, bandes-annonces animées | ✅ En ligne (30/12) | — |
| **4 · Abonnement et location (enrichi)** | Formules Premium, location 30 j / 48 h, parcours Mobile Money simulé (TMoney, Flooz, carte), confirmation et échec, Mes locations, historique, notifications, **pass 24 h, offrir un film ou un abonnement, budget data, premières corrections de sécurité** | ✅ En ligne (30/12) | Lot 2 |
| **5 · Espace producteur** | Inscription validée par l'administration, tableau de bord, soumission par étapes (film et série), envoi vidéo simulé, aperçu d'affiche, suivi, motif de refus et resoumission, statistiques et revenus « estimation de démonstration » | ✅ Livré (21/12) | — |
| **6 · Administration** | Tableau de bord, file de validation, examen et refus motivé, publication, catalogue (accès, prix, visibilité), producteurs (validation, refus motivé, suspension), utilisateurs, réinitialisation | ✅ Livré (21/12) | — |
| **6 bis · Pays et administration commerciale** | 21 pays et 11 monnaies, moyens de paiement simulés de chaque pays ; tarifs, campagnes publicitaires, pays de diffusion, genres et langues administrables | ✅ En ligne (31/12) | Lot 4 (abonnements) |
| **7 · Qualité et mise en ligne** | Tests de bout en bout (Playwright), accessibilité, performances, vérification responsive, guide d'utilisation, **mise en production après votre confirmation** | ✅ En ligne (31/12) | Lots 2 à 6 |

## Langues et découverte (plan enrichi) — développé le 31/12, à publier

- **Voix du pays** (nom provisoire) : parcourir le catalogue par langue parlée, demander une langue pour une œuvre (trois au plus par personne et par œuvre, sous-titres ou doublage). Seuls les totaux sont transmis.
- **Carte de la demande** : langues et pays réclamés, pour chaque producteur (ses œuvres) et pour l'administration (tout le catalogue). Les votes de la démonstration et les demandes simulées sont affichés séparément, jamais additionnés.
- **Pour vous** : écarter (pays, langue incomprise, film terminé), noter, équilibrer, une place sur cinq à la découverte. Chaque proposition affiche sa raison, « Moins de ce genre » est à portée de main. Aucune mise en avant payée n'y est mêlée.
- **Mes goûts** : langues comprises, trois films au départ, genres écartés, remise à zéro.
- **Ce soir** : temps, humeur, langue, puis trois propositions.
- Base : `0006_langues_gouts.sql`. Sans ce script, le site reste utilisable et ces fonctions l'annoncent clairement.
- Vérifications : `src/domain/lot8.test.ts` et `e2e/langues.mjs`.

## Lot 7 — en ligne le 31/12

- **Accessibilité** : 42 écrans contrôlés en deux tailles (1440 et 320 px) avec axe-core, règles WCAG 2.2 A et AA. 33 défauts au départ, 0 à l'arrivée. Lien « Aller au contenu », noms lisibles, tableaux utilisables au clavier.
- **Affichage** : plus de débordement à 320 px ; l'en-tête ne se chevauche plus entre 1024 et 1440 px.
- **Vitesse** (Lighthouse mobile, serveur local) : accueil de 1 794 à 729 Kio. Les polices sont réduites au latin, aux signes africains et aux monnaies ; les `.ttf` complets restent dans `src/app/fonts`.
- **Guide d'utilisation** : https://claude.ai/artifact/TCVgjYkxnWTuEfvucvTKDS
- **Non vérifié** : Safari, téléphone réel, essai avec un lecteur d'écran.

## Lot 6 bis — en ligne le 31/12

**Base** : `0005_pays_offres_campagnes.sql` appliquée dans Supabase le 31/12. La version précédente du site fonctionne avec cette base. Sans le script, le nouveau site reste consultable, mais les achats simulés et les réglages affichent un message.

**Pays et paiements** (`src/domain/markets.ts`)
- Afrique de l'Ouest : Togo, Bénin, Côte d'Ivoire, Sénégal, Mali, Burkina Faso, Niger, Guinée. Afrique centrale et océan Indien : Cameroun, Gabon, Congo-Brazzaville, Tchad, Centrafrique, RD Congo, Madagascar. Diaspora : France, États-Unis, Canada. Conservés : Nigeria, Ghana, Afrique du Sud.
- Pas encore couverts : Rwanda, Burundi, Djibouti, Comores.
- Chaque pays a sa monnaie, ses moyens de paiement et son format de numéro. **Tout est simulé** : aucun opérateur n'est contacté, le numéro ne quitte pas le navigateur.
- Le pays et la monnaie sont figés à l'ouverture du paiement. Un moyen mémorisé dans un autre pays n'est pas réutilisé au renouvellement.
- Opérateurs relevés le 31/12 dans les listes de pawaPay et Payfonte ; TMoney s'appelle désormais Mixx by Yas. À revérifier avec un prestataire avant tout paiement réel.

**Administration**
- *Tarifs* : une grille par monnaie (4 formules, 3 paliers de location). Ce sont des prix fictifs, pas des conversions. Les mentions « 2 mois offerts » et « Économisez 30 % » sont recalculées.
- *Publicité* : campagnes fictives par pays, période, priorité et plafond d'affichages ; sans campagne en cours, la lecture se fait sans coupure. Les vidéos restent les 3 spots de démonstration.
- *Pays et diffusion* : pays ouverts, moyens suspendus, pays où chaque œuvre peut être regardée. Le Togo reste toujours ouvert.
- *Genres et langues* : ajout, masquage, suppression d'un ajout inutilisé. Pas de renommage.
- *Transactions* : totaux par monnaie, jamais additionnés entre elles.
- Les revenus estimés des producteurs restent en FCFA.

**Vérifications** : 73 tests unitaires ; `pays.mjs` (12), `achats.mjs` (10), `parcours.mjs` (27) et `lecteur.mjs` (15) dans Chromium, sur un serveur local et une copie locale de la base.

## Films libres — en ligne le 31/12

Sept films réels, gratuits, dans une rubrique à part de l'accueil : *Spring*, *Charge*, *Wing It!*, *Coffee Run* (Blender Studio), *Cupidon*, *Monkaa* et le documentaire français *La vie de bergère*. Licence lue au générique de chaque film, sauf *Cupidon* (CC BY 3.0 d'après FrostClick, CC BY d'après HorsCiné).

- Fiches, crédits et licences : `apps/web/src/data/libres.ts`. Pas de bande-annonce, qui serait fictive.
- Vidéos réencodées par `apps/web/scripts/media/encode-libres.py` et servies par le site : le serveur d'origine est trop lent pour une lecture directe. À déplacer vers l'hébergement vidéo définitif.
- Contrôle : `apps/web/e2e/libres.mjs`.

## Lot 4 enrichi — développé le 30/12

**Base** : `0003_lecture.sql` et `0004_paiements.sql` appliquées dans Supabase le 30/12. Sans la seconde, le reste du site fonctionne, mais tout achat simulé affiche « La base de démonstration n'est pas à jour ».

**Achats simulés**
- Formules `/premium` : pass 24 h (200 FCFA), semaine, mois, année. Les jours achetés s'ajoutent à la suite ; renouvellement en un geste, sans prélèvement automatique.
- Location `/location/[œuvre]` : 30 jours pour commencer, 48 h pour regarder, −20 % pour les abonnés, une seule location active par œuvre.
- Paiement `/paiement/[référence]` : TMoney, Flooz ou carte ; attente, refus simulé, nouvel essai, changement de moyen, annulation. Rien n'est débité et le numéro saisi ne quitte pas le navigateur.
- Offrir `/offrir` : un film ou un abonnement, lien à usage unique valable 90 jours, à envoyer par WhatsApp ; le donneur est prévenu à l'ouverture.
- Compte : mes locations, historique, cadeaux, paiements. Administration : liste des transactions simulées.
- Notifications et rappels d'échéance **dans l'application uniquement** : ni SMS ni e-mail.

**Budget data** : limite par séance ou par mois, qualité adaptée à la limite, lecture en pause quand elle est atteinte. Réglage et compteur propres à chaque appareil. Les coupures publicitaires et la lecture native (Safari) ne sont pas comptées avec précision.

**Sécurité** : limites de tentatives (connexion : 5 par compte et adresse IP, 100 par adresse IP, en 15 minutes ; inscription : 30 par heure), en-têtes de protection (CSP, interdiction d'affichage dans un autre site…), redirections extérieures refusées. La CSP autorise encore les scripts en ligne, nécessaires aux pages pré-rendues.

**Vérifications** : 63 tests unitaires ; `achats.mjs` (10), `lecteur.mjs` (15) et `parcours.mjs` (27) dans Chromium, sur un serveur local et une **copie locale** de la base. Non testé sur Safari ni sur un vrai téléphone.

## Lot 3 — développé le 30/12

**Base** : `0003_lecture.sql` appliquée dans Supabase le 30/12. Sans elle, la lecture fonctionne, mais la reprise est approximative (en %), la reprise par épisode n'est pas gardée et les affichages publicitaires ne sont pas comptés.

**Lecteur** — `/lecture/[œuvre]`
- Flux HLS en 5 qualités (240p à 1080p), qualité automatique ou choisie, économie de données ; lecture native si le navigateur ne prend pas en charge hls.js.
- Sous-titres français et anglais, deux tailles, réglages mémorisés sur l'appareil ; raccourcis clavier (espace, flèches, F, M), image dans l'image, plein écran conservé d'un épisode à l'autre.
- Reprise à la seconde sur tous les appareils, par œuvre et par épisode ; liste des épisodes dans le lecteur.
- Fin de lecture : épisode ou œuvre suivante après 8 s, annulable ; générique toujours accessible ; une location n'est jamais lancée automatiquement (elle démarrerait ses 48 h).
- Premier lancement d'une location enregistré au début réel de la lecture ; droits revérifiés par le serveur pendant la lecture.
- Coupure réseau (RES-01, reprise automatique), vidéo illisible (MED-01), connexion lente (qualité réduite à 360p).

**Publicité** (règles Q17)
- 3 spots fictifs. Les coupures sont calculées sur la durée de l'œuvre, puis ramenées à celle de la vidéo de démonstration, plus courte. « 3 minutes sans coupure après une reprise » et « jamais dans les 5 dernières minutes » suivent la même échelle.
- Passer met fin à toute la coupure. Affichages et passages comptés dans le tableau de bord de l'administration ; aucun affichage possible pour un abonné Premium.

**Vidéos de démonstration** (Q31)
- *Sintel* et *Tears of Steel*, © Blender Foundation, CC BY 3.0, crédités dans le lecteur. La traduction française des sous-titres de *Tears of Steel* a été faite pour la démonstration.
- Les fichiers vidéo sont lus depuis un espace public de démonstration de Google (projet Shaka Player), sans garantie de durée : à héberger chez nous avant tout usage commercial.
- Une seule piste audio (anglais) : les films libres n'existent pas dans les langues du catalogue. Le lecteur l'indique.
- Bandes-annonces : cartons animés à partir de la fiche, sans son.

**Reporté** : Chromecast et AirPlay, verrouillage tactile, réglage des campagnes (lot 6 bis).

**Vérifications** : 50 tests unitaires ; 14 vérifications du lecteur dans Chromium (`apps/web/e2e/lecteur.mjs`) et non-régression (`parcours.mjs`), sur un serveur local et une **copie locale** de la base. Non testé sur Safari ni sur un vrai téléphone.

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
| Lot 3 | Vidéos de démonstration | ✅ Films libres de la Blender Foundation ; remplaçables par des extraits africains autorisés (`src/data/media.ts`) |
| Affiches | Option A, B ou C (propositions de phase 2, §7.2) | Votre choix ; en attendant, compositions graphiques provisoires |

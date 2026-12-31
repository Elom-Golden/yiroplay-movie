# Yiroplay Movie — Registre des décisions

> Synthèse des réponses du 21/12/2026 aux 43 questions de la [phase 1](PHASE-1-ANALYSE.md). Ce registre fait foi pour la conception et le développement de la **démonstration Web**.
> Légende : ✅ décidé · 🟡 décidé sous réserve d'une proposition à valider (voir [`PHASE-2-PROPOSITIONS.md`](PHASE-2-PROPOSITIONS.md)) · ⏳ reporté.

## A. Identité visuelle et marque

| # | Décision | Statut |
|---|---|---|
| Q1 | Sur fond sombre : **symbole officiel blanc + mot-symbole en blanc**, sans déformation. Logo officiel à privilégier sur fonds adaptés. Toute variante absente des ressources est **soumise avant usage définitif**. | 🟡 variante négative proposée |
| Q2 | Le produit s'appelle **Yiroplay Movie** ; Yiroplay est la marque mère (multi-services). Démo : logo officiel YiroPlay + « MOVIE » en signature secondaire. **Compositions validées le 21/12** : latérale (en-têtes, connexion, documents), souscrite (accueil, démarrage, promotion), compacte (navigation smartphone). **Icône : symbole sur fond sombre.** | ✅ |
| Q3 | Le dépôt ne contient **que des PNG et JPG** (aucun SVG, AI ou PDF). Originaux conservés ; aucune vectorisation définitive sans présentation préalable. | ✅ |
| Q4 | Copies renommées / optimisées autorisées, **originaux conservés intégralement**. | ✅ |
| Q5 | **Vert = identité** (signature, progression, états positifs) · **Orange = action** (actions principales, interactions, sélections, mises en évidence). L'orange participe à la personnalité sans remplacer le vert. | ✅ |
| Q6 | Dominante sombre **sans proportion imposée** ; refus des interfaces plates et monotones : nuances de noir, gris, surfaces contrastées, visuels, espaces lumineux. Après comparaison avec la piste 3 (orange adouci), **la piste 2 est retenue telle quelle** : Braise `#FF7A1A`, Ambre `#FF9A3D`, Terre cuite `#C2410C`. | ✅ |
| Q7 | Couleur du texte sur bouton choisie **selon le contraste mesuré** (noir ou blanc). Aucune information portée par la seule couleur. | ✅ |
| Q8 | Identité originale ; inspiration des standards de qualité (composition, navigation, affiches, animations) sans reproduction. Trois pistes présentées, **piste 2 retenue**. | ✅ |
| Q9 | **Direction artistique retenue le 21/12 : piste 2 « Crépuscule »** (couleur d'ambiance tirée de l'affiche, barre de navigation en verre, motif en filigrane, orange lumineux pour l'action). Piste 3 écartée. | ✅ |
| Q10 | **Interface sombre pour les trois espaces** ; mode clair possible plus tard (architecture prête). | ✅ |

## B. Modèle économique et règles d'accès

| # | Décision | Statut |
|---|---|---|
| Q11 | Visiteur non connecté : catalogue ✅, bandes-annonces ✅, lecture ❌ (compte gratuit obligatoire). | ✅ |
| Q12 | Matrice d'accès validée (ci-dessous). **Mode d'accès configurable par production.** | ✅ |
| Q13 | **Jamais de publicité vidéo pour un abonné Premium.** Les messages promotionnels de l'interface ne sont pas des publicités. | ✅ |
| Q14 | Réduction Premium de **20 %** sur les locations éligibles (démo), configurable plus tard. | ✅ |
| Q15 | Trois formules : **hebdomadaire, mensuelle, annuelle** ; tarifs fictifs en FCFA, signalés comme tels. | 🟡 grille proposée |
| Q16 | Location : **délai pour commencer** + **durée après premier lancement** (ex. 30 jours / 48 h), configurables par production. | ✅ |
| Q17 | Pré-roll + mid-rolls sur contenus longs, **passer après 5 s**, campagnes gérées par l'administration seule, spots fictifs ou auto-promotion. | 🟡 fréquence proposée |

**Matrice d'accès (Q12)**

| Mode d'accès de la production | Compte gratuit | Premium | Location active |
|---|---|---|---|
| Gratuit | Lecture avec publicité | Lecture sans publicité | — |
| Premium | Abonnement requis | Inclus | — |
| Location uniquement | Location (prix plein) | Location (−20 %) | Accès temporaire |
| Premium ou location | Abonnement ou location | Inclus | Accès temporaire |

Restrictions transverses : territoire autorisé (Q29), compte connecté (Q11), statut « publié ».

## C. Expérience spectateur

| # | Décision | Statut |
|---|---|---|
| Q18 | Une seule fonction **« Ma liste »** (à regarder plus tard). | ✅ |
| Q19 | Taxonomie : **Type** × **Format** × **Labels** (Original Yiroplay, Exclusivité, Nouveauté…) × **Genres**. Genres ajoutés : Drame familial, Fantastique et surnaturel, Société, Musique. **Taxonomie administrable.** | ✅ |
| Q20 | Un compte = un profil ; pas de profils multiples ni de contrôle parental (architecture prête). | ✅ |
| Q21 | Réactions **J'aime / J'adore** ; pas de commentaires. | ✅ |

Genres de la démo (14) : Action, Comédie, Drame, Drame familial, Romance, Thriller, Policier, Historique, Animation, Aventure, Fiction, Fantastique et surnaturel, Société, Musique.

## D. Espace producteur

| # | Décision | Statut |
|---|---|---|
| Q22 | Vidéo : **envoi simulé réaliste** (sélection, nom, taille, progression, chargement, confirmation). Affiche : **aperçu réel**. | ✅ |
| Q23 | Inscription producteur ouverte, **validation par l'administration** (statut « En attente de validation »), sans justificatifs dans la démo. | ✅ |
| Q24 | Un utilisateur par compte producteur (architecture prête pour plusieurs membres). | ✅ |
| Q25 | Séries : saisons et épisodes saisis par le producteur dans un **formulaire par étapes** ; l'administration peut corriger la structure avant publication. | ✅ |
| Q26 | Revenus **fictifs** avec la mention « Estimation de démonstration ». Architecture multi-modèles (pourcentage location, part d'abonnement, publicité, licence). | 🟡 structure proposée |
| Q27 | Motif de refus obligatoire ; le producteur consulte, corrige, resoumet ; **historique des échanges et des statuts**. | ✅ |

Statuts d'une production : Brouillon → Soumise → En cours d'examen → Approuvée → Publiée, ou Refusée → (corrigée) → Soumise.

## E. Administration

| # | Décision | Statut |
|---|---|---|
| Q28 | Un seul rôle administrateur (architecture prête pour super-admin, modérateur, financier). | ✅ |
| Q29 | **Sélecteur de pays simulé** ; message clair quand un contenu est indisponible dans le pays. | ✅ |

## F. Données et contenus de démonstration

| # | Décision | Statut |
|---|---|---|
| Q30 | Visuels : IA (personnages fictifs), photos libres de droits, compositions graphiques originales. Aucune affiche commerciale, aucun visage de personnalité réelle. | 🟡 voir point de vigilance R8 |
| Q31 | Vidéos légalement exploitables ; **jamais présentées comme des productions africaines** ; prévoir l'intégration future d'extraits partenaires. | 🟡 solution proposée |
| Q32 | **40 à 60 œuvres**, dont 6 à 8 séries, réparties entre les pays retenus. | ✅ |
| Q33 | Langues : français, anglais, éwé, mina, yoruba, twi, wolof, bambara, haoussa, zoulou. **Audio et sous-titres affichés séparément.** | ✅ |

Pays de la démo : Togo, Nigeria, Ghana, Côte d'Ivoire, Sénégal, Cameroun, Afrique du Sud.

## G. Technique et diffusion

| # | Décision | Statut |
|---|---|---|
| Q34 | **Base de données partagée** (multi-appareils), aucune donnée bancaire ni sensible, **réinitialisation** possible. Architecture, coûts et limites à présenter avant intégration. | 🟡 solution proposée |
| Q35 | Comptes prêts à l'emploi : spectateur gratuit, spectateur Premium, producteur, administrateur — depuis l'écran de connexion ; identifiants documentés ; inscription simulée conservée. | ✅ |
| Q36 | Démo **publique** avec **bandeau « Démonstration »** visible, **non indexée**. Prévisualisation protégée possible pendant les tests internes. | ✅ |
| Q37 | Adresse `*.vercel.app` pour l'instant. | ✅ |
| Q38 | Interface **en français**, textes centralisés pour une future version anglaise. | ✅ |

## H. Livrables de conception

| # | Décision | Statut |
|---|---|---|
| Q39 | Pas de Figma : **PDF professionnel + prototype interactif + ressources et composants**. | ✅ |
| Q40 | ✅ **PDF v1 livré le 21/12** : [`maquette/Yiroplay-Movie-Presentation-v1.pdf`](maquette/Yiroplay-Movie-Presentation-v1.pdf) (98 pages). PDF **16:9, en français**, couvrant les trois espaces, variantes smartphone / tablette / ordinateur des écrans majeurs, écrans secondaires, formulaires, modales, menus, états, notifications, parcours, composants. ~30 écrans comme base, sans limite artificielle. | 🟡 organisation proposée |
| Q41 | Prototype **hébergé** (prévisualisation Vercel) **et** conservé dans le dépôt. ✅ **Prototype v1 livré le 21/12** : [`design/prototype`](../design/prototype) (57 écrans) — hébergement Vercel à activer par Yiroplay. | ✅ |
| Q42 | Choix de l'approche Android reporté à la phase mobile (comparaison des trois approches à présenter). | ⏳ |

## I. Production

| # | Décision | Statut |
|---|---|---|
| Q43 | Démo en **FCFA (XOF)** ; **Togo** marché de référence ; architecture **multi-devises** sans conversion automatique ni paiement réel. | ✅ |

## J. Fonctionnalités distinctives (30/12)

| # | Décision | Statut |
|---|---|---|
| Q44 | **Lot 4 enrichi** choisi comme première étape : abonnement, location, pass 24 h, offrir un film, budget data, premières corrections de sécurité. | ✅ |
| Q45 | Prix de démonstration du **pass 24 h : 200 FCFA** ; il ouvre aussi la réduction de 20 % sur les locations pendant ces 24 h, comme les autres formules. | 🟡 proposé |
| Q46 | Couverture visée : la plupart des pays d'**Afrique francophone**, plus la **diaspora** (France, États-Unis, Canada), avec les moyens de paiement mobiles et bancaires de chaque pays. Développé le 31/12 : 21 pays, 11 monnaies. | ✅ |
| Q47 | Rubrique **« Films libres »** : 7 vrais films sous licence Creative Commons Attribution, sous leur vrai titre, avec auteurs, licence et source. Sintel et Tears of Steel restent les vidéos des œuvres fictives. Le film d'animation « Premier regard » n'est pas retenu. | ✅ demandé le 30/12 |
| Q48 | **Tarifs de départ hors zone FCFA** : une grille fictive par monnaie, plus élevée pour la diaspora (formule mensuelle : 6,99 €, 7,49 $ US, 9,99 $ CA), modifiable dans l'administration. | 🟡 proposé |
| Q49 | Étape **« Langues et découverte »** choisie après la démonstration de base. | ✅ demandé le 31/12 |
| Q50 | Nom de la rubrique **« Voix du pays »** ; un nom éwé ou mina reste possible. | 🟡 proposé |
| Q51 | **Trois langues au plus** par personne et par œuvre dans les demandes, pour que la demande garde un sens. | 🟡 proposé |

## Décisions antérieures

- [ADR 0001](adr/0001-typographie-montserrat.md) — Typographie : Montserrat seule.

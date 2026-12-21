# Yiroplay Movie — Document de cadrage (phase 0)

> Statut : **proposition à valider** · Date : 21/12/2026 · Aucune ligne de code applicatif à ce stade.
>
> ℹ️ Le cahier des charges v1.0 fixe d'abord une **démonstration Web** : les ajustements de périmètre et d'architecture sont décrits dans [`PHASE-1-ANALYSE.md` §4](PHASE-1-ANALYSE.md#4-ce-qui-change-par-rapport-au-cadrage-initial).

Sommaire

1. Audit des ressources graphiques
2. Analyse du concept et orientations
3. Éléments indispensables d'une plateforme de streaming premium
4. Architecture technique Next.js / TypeScript
5. Organisation du projet
6. Dépendances et outils
7. Stratégie UI/UX
8. Liste exhaustive des écrans
9. Décisions à prendre
10. Feuille de route proposée

---

## 1. Audit des ressources graphiques

### 1.1 Inventaire (`YIROPLAY_MOVIE_ASSETS/`)

| Fichier | Contenu | Format | Dimensions | Usage |
|---|---|---|---|---|
| `YIROPLAY-LOGO-FINI_…png` | Logo complet (symbole + « iroPlay » + baseline « YIROPLAY ») | PNG RGBA | 4961×5197 | Source écran HD |
| `YIROPLAY-LOGO-FINI_…jpg` | Logo complet sur fond blanc | JPG **CMJN** + ICC | 3307×3465 | Impression |
| `VERSION POUR ECRAN/{1-4}x` | Logo complet | PNG RGBA | 596×624 → 2382×2495 | Écran |
| `LOGO-ICONE_…png` | Symbole seul, vert + noir | PNG RGBA | 4961×5197 | Source |
| `ICONE-VERSION ECRAN/{1-4}x` | Symbole seul, vert + noir | PNG RGBA | 596×624 → 2382×2495 | Écran |
| `LOGO-ICONE.DECLINAISON NOIR_…png` + `DECLINAISON NOIR-V-E/{1-3}x` | Symbole monochrome noir | PNG RGBA | | Fonds clairs |
| `LOGO-ICONE.DECLINAISON BLANC_…png` + `DECLINAISON BLANC-V-E/{1-3}x` | Symbole monochrome blanc | PNG RGBA | | Fonds sombres |
| `DECLINAISON_…jpg` | Planche : symbole noir sur blanc / blanc sur noir | JPG CMJN | 3307×3465 | Référence |
| `MOTIF_…jpg` | Motif répété du symbole, blanc sur noir | JPG CMJN | 3307×3465 | Texture de marque |

### 1.2 Lecture de l'identité

- **Symbole** : un « Y » inscrit dans un **triangle « play »** aux angles arrondis, tracé en **segments interrompus** (coupures nettes), avec un crochet en « L » qui ancre la base. Il dit à la fois *lecture* (play), *cadre* (écran) et *montage* (les coupures rappellent les coupes du film).
- **Logotype** : le « Y » du symbole sert d'initiale ; « iro » en sans-serif géométrique **gras italique** (vert/noir), « Play » en gras droit, baseline « YIROPLAY » en capitales très espacées.
- **Couleurs officielles mesurées** (identiques dans tous les PNG écran) :

| Rôle | Écran (sRGB) | Impression (CMJN) |
|---|---|---|
| **Vert Yiro** | `#3AAA35` | C75 M0 J100 N0 |
| **Noir Yiro** (noir riche) | `#20201E` | C73 M64 J62 N79 |
| Monochromes | `#000000` / `#FFFFFF` | — |

> ⚠️ Le JPG est en CMJN : affiché sans gestion de profil ICC, le vert apparaît « fluo » (`#40FF00`). **La référence écran est `#3AAA35`**. Ne jamais prélever une couleur depuis les JPG.

- **Motif** : pavage serré du symbole — matière idéale pour textures, fonds d'écrans de chargement, packaging, cartes cadeaux.

### 1.3 Contrastes (WCAG 2.2)

| Combinaison | Ratio | Verdict |
|---|---|---|
| Vert `#3AAA35` sur noir `#000` | 6,98:1 | ✅ AA texte |
| Vert sur fond UI `#0B0B0B` | 6,54:1 | ✅ AA texte |
| **Texte blanc sur vert** | **3,01:1** | ❌ texte courant · ✅ gros texte/icônes seulement |
| Texte noir sur vert | 6,98:1 | ✅ AA |
| Noir Yiro `#20201E` sur fond sombre | 1,21:1 | ❌ invisible |

Conséquences : les boutons primaires verts porteront un **libellé noir** (ou blanc en très gros/gras uniquement) ; le logotype bicolore ne peut **pas** être posé sur l'interface sombre tel quel.

### 1.4 Manques et anomalies à corriger

1. **Aucun fichier vectoriel** (SVG / AI / PDF / EPS) → indispensable pour un rendu net à toutes tailles, les favicons, l'icône d'app et l'animation du logo.
2. **Pas de logo complet en version négative** (blanc + vert, ou tout blanc) : or une plateforme de streaming est à 95 % sur fond sombre. Le gris `#20201E` du mot « Play » disparaît sur noir. Seul le symbole existe en blanc.
3. **Le logo ne contient pas le mot « Movie »** : il indique « YiroPlay / YIROPLAY ». À clarifier (voir §9).
4. **Charte graphique non fournie** : pas de typographie officielle (l'analyse montre que le logotype est construit sur Montserrat, voir [`TYPOGRAPHIE.md`](TYPOGRAPHIE.md)), de zone de protection, de taille minimale, de palette secondaire ni d'interdits.
5. **Marges d'artboard** : chaque PNG conserve sa page Illustrator (~9 % de marge, logo complet n'occupant que 37 % de la hauteur) et un format non carré (596×624). Il faut des exports **rognés** et des **carrés** pour icônes.
6. **Noms de fichiers** non exploitables en code (espaces, « Plan de travail 1 », points).
7. **Pas de déclinaisons techniques** : favicon (16/32/48), `apple-touch-icon` 180, icônes PWA 192/512 + *maskable*, icônes Android adaptatives, iOS 1024, image Open Graph 1200×630, écran de démarrage.
8. **Motif uniquement en JPG CMJN** : prévoir une **tuile SVG raccordable**.
9. **Aucune référence visuelle** (moodboard) déposée pour l'instant.

---

## 2. Analyse du concept et orientations

**Promesse** : la maison numérique du cinéma africain — films, séries, documentaires, courts métrages, classiques restaurés — pour le public du continent **et** de la diaspora.

**Différenciation proposée (ne pas copier Netflix)** :

| Netflix | Yiroplay Movie |
|---|---|
| Rangées infinies algorithmiques | **Curation éditoriale** : collections, cycles, « regards » de réalisateurs, carte des cinémas d'Afrique |
| Fiche film minimale | **Fiche-récit** : contexte culturel, lieux de tournage, langues, prix et festivals, équipe |
| Talents peu visibles | **Pages cinéastes et acteurs** de premier plan |
| Navigation par genre | Navigation par **genre, pays/région, langue, époque, humeur** |
| Pensé pour fibre | **Pensé pour la 3G/4G** : mode économie de données, aperçus légers |
| Carte bancaire | **Mobile money** d'abord + carte |

**Direction artistique proposée — « La salle obscure »** :
- **Noir profond légèrement chaud** (dérivé du Noir Yiro) comme toile, à la manière d'une salle de projection ; la lumière vient des **images des films**.
- **Le vert Yiro est une lumière, pas un aplat** : faisceau, halo, état actif, progression, bouton principal. Utilisé avec parcimonie, il gagne en impact.
- **Le trait segmenté du symbole devient le langage graphique** : cadres coupés, soulignements interrompus, transitions en « coupe franche », barre de progression segmentée, chargement animé du triangle.
- **Le motif** en texture à très faible opacité (fonds d'auth, écrans vides, cartes cadeau), jamais derrière du contenu.
- **Typographie éditoriale à grande échelle** (titres XXL, chiffres de classement, citations), contrastée avec une sans-serif géométrique de lecture cohérente avec le logotype.
- **Mouvement cinématographique** : héros vidéo muet en boucle, parallaxe douce, ouvertures en fondu au noir, transitions partagées carte → fiche. Tout est désactivé si `prefers-reduced-motion`.

---

## 3. Éléments indispensables d'une plateforme de streaming premium

**Contenu & catalogue**
- Modèle de données : œuvre, saison, épisode, personne, rôle, genre, pays, langue, collection, festival/prix, droits territoriaux, fenêtres de disponibilité, classification d'âge.
- Visuels multiples par œuvre : affiche 2:3, backdrop 16:9, logo-titre transparent, vignettes d'épisodes, bande-annonce, extraits.
- Back-office éditorial (CMS) pour programmer la page d'accueil, les collections, les mises en avant.

**Vidéo**
- Ingestion, transcodage multi-débits, diffusion **HLS (+ CMAF)** adaptative, CDN.
- **DRM** multi-plateforme (Widevine, FairPlay, PlayReady) pour les contenus sous licence, URL signées pour le reste.
- Sous-titres et audio multiples (FR, EN, langues locales), audiodescription si disponible.
- Lecteur : reprise de lecture, saut d'intro/récap, épisode suivant automatique, choix qualité, vitesse, mini-lecteur, Picture-in-Picture, Chromecast / AirPlay, raccourcis clavier, verrouillage tactile mobile.
- Téléchargement hors ligne : **réservé aux futures apps natives** (non faisable proprement avec DRM sur le web).

**Utilisateurs**
- Comptes, profils multiples (adulte / enfant), avatars, PIN parental, limite d'appareils et de flux simultanés, gestion des appareils connectés.
- Ma liste, Continuer à regarder, historique, notes (j'aime / j'adore), recommandations.

**Monétisation**
- Abonnements (SVOD), éventuellement location/achat (TVOD) et offre gratuite avec publicité (AVOD) — à trancher.
- **Paiements locaux** : Mobile Money (MTN MoMo, Orange Money, Moov, Wave, M-Pesa, Airtel Money) via agrégateur + cartes internationales ; prix multi-devises (XOF, XAF, NGN, GHS, KES, EUR, USD…), essai, codes promo, cartes cadeaux, factures.

**Transverse**
- Recherche instantanée tolérante aux fautes (titres, personnes, langues).
- Internationalisation (FR/EN au lancement) et géolocalisation des droits.
- Notifications (e-mail, push web, in-app), SEO des pages publiques (fiches films partageables), analytique produit et QoE vidéo, supervision des erreurs.
- Conformité : RGPD, lois locales de protection des données (ex. Sénégal, Côte d'Ivoire, Nigeria NDPA, Kenya DPA, Togo), consentement cookies, CGU/CGV, signalement de contenu.
- Accessibilité WCAG 2.2 AA.

---

## 4. Architecture technique proposée

### 4.1 Principes

1. **Monorepo** : le web d'aujourd'hui et le mobile de demain partagent les types, la logique métier, le client d'API, les traductions et les *design tokens*.
2. **API contractuelle et versionnée** (`/api/v1`, schémas Zod → OpenAPI) consommable par web, Android, iOS et plus tard TV — pas de logique enfermée dans des composants React.
3. **Services gérés** pour ce qui n'est pas notre cœur de métier (vidéo, paiement, recherche, auth) derrière des **interfaces internes** (adaptateurs) pour pouvoir en changer.
4. **Server-first** : React Server Components, rendu statique/ISR des pages catalogue, dynamique uniquement pour le personnalisé.

### 4.2 Structure du dépôt

```
yiroplay-movie/
├─ apps/
│  ├─ web/                  # Next.js (App Router) — application publique + espace abonné
│  ├─ admin/                # Back-office (plus tard ; ou CMS hébergé)
│  └─ mobile/               # Expo / React Native (phase ultérieure)
├─ packages/
│  ├─ brand/                # Logos SVG normalisés, motif, icônes générées
│  ├─ tokens/               # Design tokens (JSON) → CSS vars, Tailwind, React Native
│  ├─ ui/                   # Design system web (composants accessibles)
│  ├─ core/                 # Domaine : types, schémas Zod, règles métier pures
│  ├─ api-client/           # Client typé de l'API, partagé web/mobile
│  ├─ i18n/                 # Dictionnaires et utilitaires de traduction
│  ├─ player/               # Abstraction lecteur (web aujourd'hui, natif demain)
│  └─ config/               # tsconfig, ESLint, Prettier, presets partagés
├─ docs/                    # Cadrage, ADR (décisions d'architecture), guides
├─ .github/                 # CI, modèles d'issues/PR, CODEOWNERS
├─ turbo.json · pnpm-workspace.yaml · package.json
```

### 4.3 Organisation interne de `apps/web`

```
apps/web/src/
├─ app/[locale]/
│  ├─ (marketing)/          # accueil public, offres, FAQ, légal — statique/ISR, SEO
│  ├─ (auth)/               # connexion, inscription, mot de passe
│  ├─ (onboarding)/         # choix d'offre, paiement, profils, préférences
│  ├─ (app)/                # espace abonné : accueil, explorer, fiches, recherche, ma liste…
│  ├─ watch/[id]/           # lecteur plein écran (layout dédié)
│  └─ account/              # compte, abonnement, appareils, paramètres
├─ app/api/v1/              # BFF / routes API versionnées + webhooks (paiement, vidéo)
├─ features/                # découpage par domaine : catalog, player, profiles, billing, search…
│  └─ <feature>/{components,server,hooks,schemas}
├─ components/              # composants d'assemblage propres au web
├─ lib/                     # adaptateurs de services (video, payments, search, auth, analytics)
└─ middleware.ts            # locale, géolocalisation des droits, protection des routes
```

### 4.4 Services (recommandation initiale, à valider)

| Besoin | Recommandation | Alternatives |
|---|---|---|
| Hébergement web | **Vercel** (imposé) | — |
| Base de données | **PostgreSQL** (Neon ou Supabase) + **Drizzle ORM** | Prisma |
| Authentification | **Better Auth** ou Supabase Auth (jetons utilisables par le mobile) | Clerk, Auth.js |
| Vidéo + DRM | **Mux** (ingestion, HLS, DRM, données QoE) | Cloudflare Stream ; AWS MediaConvert + CloudFront + fournisseur DRM |
| CMS éditorial | **Sanity** ou **Payload** (auto-hébergé, Next natif) | Strapi |
| Recherche | **Algolia** ou **Typesense / Meilisearch** | Postgres FTS (MVP) |
| Paiements | **Agrégateur africain** (CinetPay, Flutterwave, Paystack, FedaPay…) + **Stripe** pour cartes/diaspora | — |
| Images | `next/image` (Vercel) ou Cloudinary / ImageKit | — |
| E-mails | Resend + React Email | Postmark |
| Analytique | PostHog (produit) + Mux Data (vidéo) + Vercel Analytics | — |
| Erreurs | Sentry | — |
| Stockage fichiers | S3 / Cloudflare R2 | Vercel Blob |

### 4.5 Préparation mobile (Android / iOS)

- **Expo / React Native** dans `apps/mobile`, réutilisant `core`, `api-client`, `i18n`, `tokens` (le design system natif sera distinct mais alimenté par les mêmes tokens).
- Authentification par **jetons** (pas seulement des cookies) dès la v1.
- Lecteur natif (`react-native-video`, DRM natif) et téléchargement hors ligne côté mobile.
- **Point de vigilance** : les achats d'abonnement dans les apps iOS/Android sont soumis aux règles des stores (commission, achats intégrés). La stratégie de paiement mobile doit être décidée tôt.
- En attendant, l'application web sera une **PWA** installable (icône, écran de démarrage, mode plein écran).

---

## 5. Organisation professionnelle du projet

- **Branches** : *trunk-based* — `main` protégée (revue obligatoire + CI verte), branches courtes `feat/…`, `fix/…`, `chore/…`, `docs/…`.
- **Commits** : *Conventional Commits* (vérifiés par commitlint), versions/changelog via Changesets.
- **Environnements** : `preview` (une URL Vercel par PR), `staging` (branche dédiée ou projet Vercel), `production` (`main`). Variables d'environnement validées au démarrage (Zod / `@t3-oss/env-nextjs`).
- **CI GitHub Actions** : installation en cache, lint, typecheck, tests unitaires, build, tests E2E Playwright sur la preview, Lighthouse CI (budgets de performance), audit d'accessibilité (axe).
- **Qualité** : TypeScript strict, ESLint + Prettier, Husky + lint-staged, Renovate pour les mises à jour.
- **Documentation** : `docs/adr/` (une décision d'architecture = un fichier), `CONTRIBUTING.md`, guide de marque technique.
- **Gestion** : GitHub Projects (tableau Kanban), jalons par phase, modèles d'issues (bug, fonctionnalité, contenu), labels (`area:player`, `area:billing`…), `CODEOWNERS`.
- **Ressources de marque** : déplacer les sources vers `packages/brand/source/` et produire des exports normalisés, par exemple :

| Actuel | Proposé |
|---|---|
| `YIROPLAY-LOGO-FINI_Plan de travail 1.png` | `logo-full-color.png` (+ `.svg`) |
| `LOGO-ICONE_Plan de travail 1.png` | `symbol-color.png` (+ `.svg`) |
| `LOGO-ICONE.DECLINAISON BLANC_…png` | `symbol-white.png` |
| `LOGO-ICONE.DECLINAISON NOIR_…png` | `symbol-black.png` |
| `MOTIF_Plan de travail 1.jpg` | `pattern.svg` (tuile) |
| *(manquant)* | `logo-full-negative.svg`, `logo-full-white.svg` |

---

## 6. Dépendances et outils

**Socle** : Node.js 22 LTS, pnpm, Turborepo, TypeScript (strict), Next.js (App Router, dernière version stable), React.

**Interface** : Tailwind CSS v4 (alimenté par les tokens), Radix UI (primitives accessibles), `class-variance-authority` + `tailwind-merge`, Motion (ex-Framer Motion), Embla Carousel, Lucide (icônes, complétées par des icônes maison dérivées du trait du logo), `next/font` (typographies auto-hébergées), Sonner (notifications).

**Données & état** : TanStack Query (données client), Zustand (état du lecteur), Zod (validation partagée), React Hook Form, Drizzle ORM, `nuqs` (filtres dans l'URL).

**Vidéo** : Mux Player / hls.js, ou Shaka Player / Video.js si fournisseur différent ; Google Cast SDK.

**i18n** : `next-intl` (routes localisées, formats de devises et dates).

**Qualité & tests** : Vitest, Testing Library, Playwright, Storybook (catalogue du design system + tests visuels), axe-core, ESLint, Prettier, Husky, lint-staged, commitlint, Knip.

**Design** : Figma (+ Tokens Studio pour synchroniser les tokens), Style Dictionary (tokens → CSS / Tailwind / RN), SVGO, générateur d'icônes PWA/app.

**Services** : voir §4.4.

---

## 7. Stratégie de conception UI/UX

### 7.1 Démarche

1. **Fondations de marque numérique** — exports vectoriels, logo négatif, règles d'usage écran, choix typographique.
2. **Moodboard + 2 pistes de direction artistique** sur 3 écrans clés (accueil, fiche film, lecteur), sur mobile et desktop.
3. **Design tokens** : couleurs (primitives + sémantiques), typographie, espacements (base 4 px), rayons (cohérents avec les angles arrondis du symbole), ombres/lueurs, durées et courbes d'animation, z-index.
4. **Design system** dans Figma puis Storybook : boutons, champs, cartes (affiche, paysage, Top 10, épisode, personne), rangées, héros, onglets, modales, feuilles mobiles, lecteur, états vides/erreur, squelettes.
5. **Parcours et maquettes** mobile-first puis tablette et desktop, prototype interactif, **tests utilisateurs** (idéalement dans 2–3 pays cibles, sur appareils Android d'entrée de gamme).

### 7.2 Principes directeurs

- **Le contenu est la lumière** : l'interface s'efface, les images portent l'émotion.
- **Vert = action/état** : un seul appel à l'action principal par écran.
- **Mobile d'abord, cinéma ensuite** : navigation basse sur smartphone, barre latérale ou supérieure sur desktop, interactions tactiles et clavier/télécommande (focus visibles) prévues dès le départ.
- **Frugalité** : images AVIF/WebP adaptées, bandes-annonces au survol uniquement en Wi-Fi/desktop, mode économie de données, objectifs Core Web Vitals (LCP < 2,5 s sur 4G).
- **Accessible** : contrastes AA, sous-titres stylables, navigation clavier complète, mouvements réduits.

### 7.3 Points de rupture

| Nom | Largeur | Cible |
|---|---|---|
| `xs` | 360 px | smartphones d'entrée de gamme |
| `sm` | 480 px | grands smartphones |
| `md` | 768 px | tablettes portrait |
| `lg` | 1024 px | tablettes paysage / petits portables |
| `xl` | 1440 px | ordinateurs |
| `2xl` | 1920 px + | grands écrans (préparer le mode TV « 10 pieds ») |

---

## 8. Liste exhaustive des écrans

Chaque écran est à concevoir en **mobile, tablette et desktop**, avec ses états (chargement/squelette, vide, erreur).

### A. Public / découverte (non connecté) — 10
1. Page d'accueil vitrine (héros, promesse, extraits du catalogue, offres, FAQ)
2. Page des offres et tarifs (par pays/devise)
3. Fiche film publique (SEO / partage, sans lecture)
4. Fiche série publique
5. Page cinéaste / acteur publique
6. Page collection publique
7. Catalogue public / « Ce qui est disponible »
8. À propos / manifeste Yiroplay
9. FAQ / centre d'aide (accueil)
10. Article d'aide

### B. Authentification — 8
11. Inscription (e-mail / téléphone)
12. Connexion
13. Vérification OTP (SMS / e-mail)
14. Mot de passe oublié
15. Réinitialisation du mot de passe
16. Connexion d'un appareil par code (TV / autre écran)
17. Session expirée / déconnexion
18. Compte suspendu / bloqué

### C. Souscription & onboarding — 9
19. Choix de l'offre
20. Choix du moyen de paiement (Mobile Money / carte)
21. Paiement Mobile Money (saisie numéro, validation sur téléphone, attente)
22. Paiement par carte
23. Confirmation de paiement / bienvenue
24. Échec ou paiement en attente
25. Choix de la langue et préférences de contenu (genres, pays, langues)
26. Création du premier profil
27. Utiliser un code promo / carte cadeau

### D. Profils — 6
28. « Qui regarde ? » (sélection de profil)
29. Création / édition de profil
30. Choix d'avatar
31. Saisie du code PIN de profil
32. Gestion des profils
33. Contrôle parental (classification, titres bloqués)

### E. Exploration (abonné) — 12
34. Accueil personnalisé (héros, Continuer à regarder, rangées éditoriales)
35. Films
36. Séries
37. Documentaires
38. Courts métrages
39. Explorer par pays / région (carte interactive de l'Afrique)
40. Explorer par langue
41. Page genre / humeur
42. Liste des collections
43. Page collection (éditoriale, avec texte)
44. Nouveautés et prochainement (calendrier de sorties)
45. Top 10 / tendances (par pays)

### F. Contenu — 9
46. Fiche film (héros, synopsis, infos, distribution, bande-annonce, similaires, contexte culturel, prix)
47. Fiche série (saisons et épisodes)
48. Détail d'un épisode
49. Lecteur de bande-annonce / extraits
50. Page cinéaste / acteur (filmographie, biographie)
51. Page festival / prix
52. Contenu indisponible dans le pays
53. Contenu bientôt disponible (avec « Me prévenir »)
54. Partage (feuille de partage / aperçu)

### G. Lecteur vidéo — 12
55. Lecteur plein écran (commandes, progression)
56. Panneau audio et sous-titres
57. Panneau qualité / économie de données
58. Paramètres de sous-titres (taille, couleur, fond)
59. Liste des épisodes dans le lecteur
60. Épisode suivant / compte à rebours
61. Fin de film (crédits réduits + suggestions)
62. Mise en mémoire tampon / reconnexion
63. Erreur de lecture (DRM, réseau, appareil non pris en charge)
64. Limite de flux simultanés atteinte
65. Lecture en cours sur Chromecast / AirPlay
66. Mini-lecteur / Picture-in-Picture

### H. Recherche — 4
67. Recherche (suggestions, recherches récentes, tendances)
68. Résultats (titres, personnes, collections, filtres)
69. Aucun résultat (avec propositions)
70. Recherche vocale (mobile)

### I. Espace personnel — 6
71. Ma liste
72. Continuer à regarder (gestion)
73. Historique de visionnage
74. Mes évaluations
75. Notifications (centre)
76. Téléchargements *(apps natives uniquement)*

### J. Compte & abonnement — 12
77. Tableau de bord du compte
78. Informations personnelles
79. Sécurité (mot de passe, e-mail, téléphone, 2FA)
80. Mon abonnement (offre, prochaine échéance)
81. Changer d'offre
82. Moyens de paiement
83. Historique de facturation / factures
84. Résiliation (parcours de rétention)
85. Réactivation de l'abonnement
86. Appareils connectés
87. Cartes cadeaux / parrainage
88. Suppression du compte et export des données

### K. Paramètres — 4
89. Langue de l'interface et du contenu
90. Lecture (lecture auto, qualité, économie de données)
91. Notifications (préférences)
92. Confidentialité et cookies

### L. Univers enfants — 4
93. Accueil enfants
94. Fiche contenu enfants
95. Recherche enfants
96. Sortie du profil enfant (PIN)

### M. Aide, légal, support — 7
97. Contact / support
98. Signaler un problème (vidéo, sous-titres, contenu)
99. Conditions générales d'utilisation
100. Conditions générales de vente
101. Politique de confidentialité
102. Politique cookies (+ bandeau de consentement)
103. Mentions légales

### N. États système — 8
104. 404
105. 500 / erreur générale
106. Hors ligne
107. Maintenance
108. Service non disponible dans le pays
109. Navigateur non pris en charge
110. Écran de démarrage (splash PWA / app)
111. Mise à jour disponible (PWA / app)

### O. E-mails et notifications transactionnels — 8
112. Bienvenue · 113. Vérification · 114. Réinitialisation du mot de passe · 115. Reçu de paiement · 116. Échec de paiement / relance · 117. Renouvellement à venir · 118. Nouvelle connexion d'appareil · 119. Nouveautés / « contenu disponible »

### P. Back-office (phase ultérieure) — 12
120. Tableau de bord · 121. Catalogue (liste) · 122. Édition d'une œuvre · 123. Saisons / épisodes · 124. Médias (vidéos, sous-titres, visuels) · 125. Personnes · 126. Collections et programmation de l'accueil · 127. Droits et territoires · 128. Utilisateurs · 129. Abonnements, paiements et promotions · 130. Signalements / modération · 131. Statistiques

**Total : 131 écrans ou vues**, dont environ **35 prioritaires pour le MVP** (à arbitrer ensemble).

---

## 9. Décisions à prendre

| # | Sujet | Question | Recommandation |
|---|---|---|---|
| D1 | **Nom et logo** | Le logo dit « YiroPlay ». Faut-il un logo « Yiroplay **Movie** » (lockup) ou « Movie » est-il seulement un nom de service ? | Faire produire un lockup officiel par le designer ; sinon utiliser le logo actuel + « MOVIE » en baseline selon des règles écrites. |
| D2 | **Fichiers source** | Pouvez-vous fournir les **vecteurs** (AI/SVG/PDF) et la **charte complète** ? | Indispensable avant toute maquette. |
| D3 | **Logo négatif** | Valider une version du logo complet pour fond sombre (blanc + vert). | La faire produire par le designer de la marque. |
| D4 | **Typographie** | ✅ **Décidé le 21/12/2026** | **Montserrat seule (piste 1 « Signature »)**, voir [`TYPOGRAPHIE.md`](TYPOGRAPHIE.md) et [ADR 0001](adr/0001-typographie-montserrat.md). |
| D5 | **Modèle économique** | SVOD seul, ou + TVOD (location) / AVOD (gratuit avec pub) ? | SVOD au lancement, architecture ouverte au TVOD. |
| D6 | **Marchés de lancement** | Quels pays ? Quelles devises ? | Détermine paiements, droits, langues et conformité. |
| D7 | **Paiements** | Quel(s) agrégateur(s) Mobile Money ? Compte marchand existant ? | 1 agrégateur couvrant les pays cibles + Stripe pour la diaspora. |
| D8 | **Vidéo / DRM** | Les ayants droit exigent-ils un DRM ? Volume d'heures de catalogue ? | Mux au départ ; DRM si contrats l'exigent. |
| D9 | **Back-office** | CMS hébergé (Sanity) ou intégré au dépôt (Payload) ? | Payload si l'équipe veut tout maîtriser, Sanity pour la rapidité éditoriale. |
| D10 | **Langues** | FR + EN au lancement ? Langues africaines pour l'interface ? | FR/EN interface ; langues locales pour l'audio/sous-titres. |
| D11 | **Mobile** | Échéance des apps natives ? Paiement in-app ou « application lecteur » ? | Web/PWA d'abord, Expo ensuite ; décider la politique stores avant la phase mobile. |
| D12 | **Équipe** | Designer dédié ? Développeurs ? Budget services mensuel ? | Conditionne le choix géré vs auto-hébergé. |
| D13 | **Organisation des assets** | Autorisez-vous la réorganisation/renommage des fichiers de marque (§5) ? | Oui, en conservant les originaux dans `source/`. |

---

## 10. Feuille de route proposée

| Phase | Contenu | Livrables |
|---|---|---|
| **0 — Cadrage** (en cours) | Analyse, décisions §9 | Ce document validé, ADR initiaux |
| **1 — Fondations** | Monorepo, CI/CD Vercel, tokens, marque normalisée, Storybook | Dépôt prêt, previews automatiques |
| **2 — Direction artistique** | Moodboard, 2 pistes, écrans clés | Piste retenue |
| **3 — Design system & maquettes MVP** | ~35 écrans prioritaires × 3 formats | Figma + prototype |
| **4 — MVP web** | Catalogue, fiches, lecteur, comptes, abonnement, paiement | Bêta privée |
| **5 — Lancement & mesure** | SEO, analytique, QoE, retours | V1 publique |
| **6 — Mobile** | Apps Expo Android/iOS, téléchargements | Apps en stores |

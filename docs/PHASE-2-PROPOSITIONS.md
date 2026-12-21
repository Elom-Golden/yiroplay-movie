# Yiroplay Movie — Propositions avant la conception (phase 2)

> 21/12/2026 · Statut : ✅ **piste 2 « Crépuscule » retenue** (piste 3 écartée) · PDF de présentation v1 livré : [`maquette/Yiroplay-Movie-Presentation-v1.pdf`](maquette/Yiroplay-Movie-Presentation-v1.pdf).
> Décisions de référence : [`DECISIONS.md`](DECISIONS.md).

Sommaire

1. Signature « MOVIE » et logo sur fond sombre
2. Palette : verts, oranges, neutres
3. Deux directions artistiques
4. Grille tarifaire de démonstration
5. Fréquence publicitaire
6. Revenus des producteurs : structure évolutive
7. Vidéos et visuels de démonstration
8. Organisation du PDF de présentation
9. Persistance des données de démonstration
10. Dernières questions avant la conception

---

## 1. Signature « MOVIE » et logo sur fond sombre

![Compositions de la signature MOVIE](brand/propositions/signature-movie-compositions.png)

**Constat (Q3)** : le dépôt ne contient aucun fichier vectoriel ; le logo complet n'existe qu'en version claire.

**Variante négative proposée (Q1, à valider)** — [`logo-complet-negatif-PROPOSITION.png`](brand/propositions/logo-complet-negatif-PROPOSITION.png) : obtenue à partir du PNG officiel en remplaçant **uniquement** la couleur gris foncé `#20201E` par du blanc. Les formes, proportions, espacements et le vert sont strictement identiques. Une version **tout blanc** existe aussi ([`logo-complet-blanc-PROPOSITION.png`](brand/propositions/logo-complet-blanc-PROPOSITION.png)) pour les fonds photographiques chargés. Ces fichiers restent marqués « PROPOSITION » tant que vous ne les avez pas validés.

**Compositions « MOVIE » (Q2)** — « MOVIE » n'entre jamais dans le logo, il se place à côté, en Montserrat :

| # | Composition | Usage proposé |
|---|---|---|
| 1 | **Latérale** : filet vertical fin puis « MOVIE » en Light, capitales très espacées, blanc | En-têtes desktop, écran de connexion, documents |
| 2 | **Souscrite** : « MOVIE » en SemiBold espacé, **vert**, aligné à droite sous le logo | Accueil public, écran de démarrage, supports promotionnels |
| 3 | **Compacte** : symbole seul + « MOVIE » | Navigation smartphone (< 480 px) |
| 4 | **Icônes** : symbole centré sur carré arrondi (fond sombre recommandé) | Icône d'application, favicon |

*Recommandation : 1 comme signature principale, 2 pour les moments de marque, 3 sur mobile.*

**Limite à connaître** : les PNG suffisent pour l'écran jusqu'à environ 1 000 px de large. Pour le favicon (16 px) et l'icône Android adaptative, un fichier vectoriel donnerait un rendu plus net : si le designer de la marque peut le fournir, ce sera préférable à toute vectorisation de ma part.

---

## 2. Palette

### 2.1 Les oranges (Q6) — contrastes mesurés (WCAG 2.2)

| Nom | HEX | Texte noir | Texte blanc | Sur fond sombre | Usages |
|---|---|---|---|---|---|
| **Braise** (principal) | `#FF7A1A` | **7,6:1** ✅ | 2,6:1 ❌ | 7,4:1 | Bouton principal (« Regarder », « Continuer »), focus clavier, sélection, carte active, curseur du lecteur |
| **Ambre** (clair) | `#FF9A3D` | 9,3:1 ✅ | 2,1:1 ❌ | 9,1:1 | Survol, texte et icônes d'accent sur fond sombre, halos lumineux |
| **Terre cuite** (profond) | `#C2410C` | 3,8:1 | **5,2:1** ✅ | 3,7:1 | Location (bouton « Louer », badge « Location 48 h »), promotions, état pressé — **avec texte blanc** |

Conformément à Q7, la couleur du texte suit la mesure : **noir sur Braise et Ambre, blanc sur Terre cuite**.

### 2.2 Les verts

| Nom | HEX | Texte noir | Texte blanc | Usages |
|---|---|---|---|---|
| **Vert Yiro** (officiel) | `#3AAA35` | **6,6:1** ✅ | 3,0:1 ❌ | Logo, badge Premium, progression, confirmations, mots signature |
| Vert lumière | `#5BD455` | 10,3:1 | — | Texte vert sur fond sombre de petite taille, dégradés |
| Vert profond | `#1F6B1C` | — | 6,6:1 ✅ | Fonds de messages de succès avec texte blanc |

### 2.3 Neutres et textes

| Rôle | Piste 1 | Piste 2 | Contraste du texte |
|---|---|---|---|
| Fond | `#0E0E0D` noir chaud | `#0F0D16` nuit indigo | — |
| Surface 1 / 2 / 3 | `#161614` · `#1C1B19` · `#26241F` | verre `rgba(255,255,255,.05)` · `#1D1A26` | — |
| Texte principal | `#F5F3EE` ivoire | `#FBF7F0` | 17,4:1 |
| Texte secondaire | `#B9B5AC` | `#C9C1B6` | 9,4:1 |
| Texte tertiaire | `#8A867E` | `#9A9186` | 5,3:1 (≥ 4,5 ✅) |

**Règles d'accessibilité** : orange et vert ont la même luminosité (contraste mutuel ≈ 1,1:1) → jamais d'information portée par cette seule différence. Chaque badge d'accès porte **un mot** (« Premium », « Location », « Gratuit ») et chaque état une icône.

---

## 3. Deux directions artistiques (Q8, Q9)

Les deux pistes partagent le logo, Montserrat, le vert identitaire et l'orange d'action ; elles diffèrent par la **matière**, la **couleur d'ambiance** et le **mouvement**. Les affiches sont ici des compositions abstraites provisoires.

### Piste 1 — « La salle obscure » · sobre, éditoriale, intemporelle

![Piste 1](brand/propositions/piste-1-salle-obscure.png)

- **Le film est la seule lumière** : noirs chauds étagés sur quatre niveaux de surfaces ; la couleur vient des affiches et de leurs halos.
- **Rigueur éditoriale** : titres très gras, surtitres espacés (écho de la baseline du logo), grille stricte, beaucoup d'air.
- **Trait segmenté, avec retenue** : coins de cadre sur l'image vedette, barre de progression segmentée, indicateur d'onglet — rien de plus.
- **Formes** : angles peu arrondis (6 px), boutons rectangulaires.
- **Mouvement** : fondus au noir, coupes franches, survols sobres.
- *Forces* : élégance durable, très lisible, les affiches ressortent au maximum. *Risque* : peut sembler austère si les visuels sont faibles.

### Piste 2 — « Crépuscule » · chaleureuse, vivante, immersive

![Piste 2](brand/propositions/piste-2-crepuscule.png)

- **Chaque film colore la page** : la teinte dominante de l'affiche vedette (extraite automatiquement) baigne l'arrière-plan et change en douceur d'un film à l'autre.
- **Profondeur et matière** : halos de couleur, surfaces en verre dépoli, ombres colorées sous les cartes, grain argentique léger.
- **Motif Yiroplay en filigrane** (3–4 % d'opacité) sur les zones calmes : connexion, états vides, pied de page.
- **Formes** : angles plus ronds (14 px), boutons en pilule, orange à léger halo, vert en dégradé sur les mots signature.
- **Mouvement** : fondus de couleur, parallaxe légère.
- *Forces* : répond à votre demande de « profondeur, couleurs et vie », plus mémorable, très « africain contemporain » sans folklore. *Risques* : plus exigeante en performances (flous, dégradés) — à doser sur smartphone d'entrée de gamme ; plus forte dépendance à la qualité des affiches.

### Piste 3 — « Crépuscule doux » · chaleureuse, vivante, apaisée *(ajoutée le 21/12 suite à vos retours)*

![Piste 3](brand/propositions/piste-3-crepuscule-doux.png)

Vos retours : la piste 2 est préférée (motif de marque, barre de menu bien visible), mais l'orange est trop prononcé. La piste 3 garde **toute la structure de la piste 2** et change :

| | Piste 2 | Piste 3 |
|---|---|---|
| Orange principal | Braise `#FF7A1A` (saturation 100 %) | **Braise douce `#E8843F`** (79 %) — texte noir 7,1:1 |
| Orange clair | Ambre `#FF9A3D` | **Ambre `#F2A66B`** — survol, texte d'accent (9,3:1 sur fond) |
| Orange profond | Terre cuite `#C2410C` | **Cuivre `#9A4A1C`** — bouton « Louer », texte blanc 6,2:1 |
| Halo des boutons | Fort | Discret |
| Badge « Location » | Aplat orange | **Teinte légère** (fond orange à 14 %, contour, texte ambre) |
| Fonds | Nuit indigo `#0F0D16` | **Café nuit `#15110E`**, surfaces `#2A221B` |
| Ambiance du héros | Orange et magenta saturés | Ambres poudrés, plus proches d'une lumière d'Harmattan |
| Textes | `#FBF7F0` / `#C9C1B6` / `#9A9186` | `#F6EFE6` (16,5:1) / `#CDBFAF` (10,4:1) / `#9E8F7F` (6,0:1) |

Règle d'usage : l'orange **en aplat uniquement sur l'action principale** de chaque écran ; partout ailleurs en contour, teinte légère ou texte. Le vert reste la couleur identitaire (Premium, progression, mots signature), comme dans votre référence où chaque couleur a un rôle unique.

*Recommandation initiale (avant vos retours)* : **Piste 2 comme base, avec la rigueur typographique et la grille de la piste 1.** Elle répond le mieux à votre exigence d'une interface « non uniformément noire » ; les effets coûteux (flou de verre) seront désactivés automatiquement sur les appareils modestes et si l'utilisateur réduit les animations.

---

## 4. Grille tarifaire de démonstration (Q15, Q14)

Prix **fictifs**, affichés avec la mention « Prix de démonstration ».

| Formule | Prix | Logique |
|---|---|---|
| **Hebdomadaire** | **500 FCFA** | Petit montant compatible Mobile Money, porte d'entrée |
| **Mensuelle** | **1 500 FCFA** | = 3 semaines payées pour ~4,3 utilisées (≈ 30 % d'économie) |
| **Annuelle** | **15 000 FCFA** | = 10 mois payés, **2 mois offerts** |

| Location (48 h après lancement, 30 jours pour commencer) | Prix | Premium (−20 %) |
|---|---|---|
| Catalogue | 500 FCFA | 400 FCFA |
| Récent (< 2 ans) | 1 000 FCFA | 800 FCFA |
| Nouveauté / Exclusivité | 1 500 FCFA | 1 200 FCFA |

Cohérence : une nouveauté louée (1 500) coûte autant qu'un mois de Premium, ce qui pousse vers l'abonnement sans dévaloriser la location ; la location reste attractive pour qui ne regarde qu'un film. Les montants sont stockés par production et par formule, modifiables par l'administration.

---

## 5. Fréquence publicitaire (Q17)

Uniquement pour les **comptes gratuits** sur les **contenus gratuits**.

| Durée du contenu | Publicités |
|---|---|
| < 15 min (courts-métrages) | 1 pré-roll |
| 15 – 45 min (épisodes) | 1 pré-roll + 1 coupure au milieu |
| > 45 min (longs-métrages) | 1 pré-roll + 1 coupure toutes les ~20 min, **3 coupures au maximum** |

Règles de confort :
- Coupure de **30 s maximum** (1 ou 2 spots), **passable après 5 s**, compteur visible.
- Coupures placées sur des **points de montage** définis par l'administration (repli : positions automatiques).
- Jamais dans les **5 dernières minutes** ni pendant le générique.
- Une coupure déjà vue n'est pas rejouée après un retour en arrière ; un saut en avant au-delà d'une coupure ne la joue qu'une fois.
- Pas de coupure dans les **3 minutes** qui suivent une reprise de lecture.
- Enchaînement d'épisodes : **une pré-roll par tranche de 30 min** au plus.
- Démo : 3 à 4 spots fictifs (auto-promotion Yiroplay, marques inventées) et comptage des impressions affiché dans l'administration.

---

## 6. Revenus des producteurs : structure évolutive (Q26)

Aucun engagement contractuel n'est simulé : la démo calcule des **estimations** à partir de règles fictives, clairement signalées.

| Entité | Rôle |
|---|---|
| **Accord** (par production ou par catalogue d'un producteur) | Type de modèle et paramètres : `partage_location` (%), `part_abonnement` (% d'un fonds réparti au prorata des minutes vues), `part_publicitaire` (% des recettes des impressions), `licence_forfaitaire` (montant, période) ; territoires, devise, dates de validité |
| **Événement de revenu** (journal) | Chaque location, allocation mensuelle d'abonnement ou lot d'impressions : source, production, montant brut, part producteur, devise, période |
| **Relevé / reversement** | Agrégation par période et producteur, statut (estimé, validé, payé) |

Ce découpage accepte plusieurs modèles simultanés et de nouveaux modèles sans changer l'architecture ; seul le calcul de l'« Événement de revenu » dépend du type d'accord.

---

## 7. Vidéos et visuels de démonstration

### 7.1 Vidéos (Q31)

- **Longs contenus** : films sous licence libre de la Blender Foundation (Creative Commons BY), **toujours crédités** et affichés avec un bandeau « Vidéo de démonstration — [titre, auteur, licence] » dans le lecteur. Ils ne sont jamais rattachés à une fiche comme s'ils étaient l'œuvre africaine présentée.
- **Bandes-annonces et spots publicitaires** : courtes vidéos en motion design aux couleurs de Yiroplay Movie (titres, typographie, couleur de l'affiche), produites pour la démo.
- **Intégration future des extraits partenaires** : chaque média est un enregistrement indépendant (`source` : démo libre / partenaire / flux HLS ; `licence` ; `crédit` ; `autorisé_jusqu'au`). Remplacer une vidéo de démonstration par un extrait partenaire revient à changer cette source depuis l'administration, sans toucher au code.

### 7.2 Visuels (Q30) — limite importante

**Je ne dispose pas d'outil de génération d'images**, et les banques de photos libres (Unsplash, Pexels…) ne sont pas accessibles depuis mon environnement. Options :

- **A.** Je rédige un **brief et un texte de consigne (prompt)** pour chacune des ~50 affiches ; vous les générez avec l'outil d'IA de votre choix et les déposez dans le dépôt ; je les intègre et harmonise (recadrages, titres, dégradés).
- **B.** Vous autorisez l'accès réseau à une banque d'images libres (réglage de l'environnement) ; je sélectionne et compose les affiches.
- **C.** Affiches **graphiques et typographiques** originales que je produis entièrement (comme sur les planches), sans photographie.

*Recommandation : A pour les ~12 œuvres mises en avant (héros, collections), C pour le reste du catalogue — cohérent et réalisable rapidement.*

---

## 8. Organisation du PDF de présentation (Q40)

Format 16:9, français. Estimation : **80 à 95 pages**. ★ = présenté en smartphone, tablette **et** ordinateur.

| Chapitre | Contenu | Pages |
|---|---|---|
| 0. Ouverture | Couverture, sommaire, mode d'emploi du document | 3 |
| 1. Le concept | Problématique, vision, les trois espaces, modèle hybride | 4 |
| 2. Direction artistique | Piste retenue, principes, ambiance, à faire / à éviter | 4 |
| 3. Marque à l'écran | Logo, signature MOVIE, fonds, zones de protection, icônes | 3 |
| 4. Couleurs | Palette, usages, contrastes, règles d'accessibilité | 3 |
| 5. Typographie | Échelle, graisses, langues africaines, exemples | 2 |
| 6. Images et langage graphique | Affiches, recadrages, motif, trait segmenté, iconographie | 3 |
| 7. Système de composants | Boutons, champs, cartes (affiche, paysage, Top 10, épisode, personne), badges d'accès, navigation, onglets, filtres, modales, feuilles mobiles, notifications, squelettes, tableaux, graphiques | 8 |
| 8. Grilles et responsive | Points de rupture, grilles, navigation par format | 2 |
| 9. Espace spectateur | ★ Accueil (visiteur et connecté) · ★ Catalogue et filtres · ★ Recherche · ★ Fiche film · Fiche série et épisodes · Page pays / langue · Collection · Ma liste · Historique / reprendre · Mes locations · Profil et préférences · Notifications | 22 |
| 10. Lecteur et publicité | ★ Lecteur · Audio / sous-titres / qualité · Coupure publicitaire · Fin de lecture · Erreurs et connexion lente | 6 |
| 11. Accès et paiements simulés | Visiteur bloqué → inscription · Choix de la formule · ★ Paiement Mobile Money simulé · Location et confirmation · Contenu indisponible dans le pays | 6 |
| 12. Authentification | Connexion + comptes de démonstration · Inscription spectateur · Inscription producteur · Mot de passe oublié | 3 |
| 13. Espace producteur | ★ Tableau de bord · Mes productions · Soumission par étapes (film) · Soumission série (saisons / épisodes) · Envoi vidéo simulé · Suivi et motif de refus · Statistiques · Revenus « estimation de démonstration » · Compte en attente de validation | 10 |
| 14. Administration | ★ Tableau de bord · File de validation · Examen d'une production (accepter / refuser + motif) · Catalogue · Édition d'une production · Utilisateurs et producteurs · Abonnements, tarifs, locations · Transactions · Campagnes publicitaires · Restrictions géographiques · Taxonomie et paramètres · Réinitialisation de la démo | 12 |
| 15. États transverses | Chargement, vide, erreur, hors ligne, 404, notifications et confirmations | 4 |
| 16. Parcours utilisateurs | Découverte → inscription → lecture · Location · Abonnement · Soumission → validation (multi-appareils) · Refus → correction → publication | 5 |
| 17. La démonstration | Bandeau, comptes de démonstration, sélecteur de pays, réinitialisation, limites | 1 |
| Annexes | Matrice d'accès, jetons de design (couleurs, espacements, rayons, ombres) | 2 |

Le **prototype interactif** reprendra les chapitres 9 à 14 et les parcours du chapitre 16.

---

## 9. Persistance des données de démonstration (Q34)

### 9.1 Solution recommandée : Supabase

```
Navigateur (téléphone, tablette, ordinateur)
        │
        ▼
Application Next.js sur Vercel
  ├─ Interface (React, Tailwind, Motion)
  ├─ Règles métier en TypeScript pur (accès, location, publicité, statuts)  ← réutilisables par une API / l'app mobile
  └─ Services (interfaces) ── implémentation Supabase
        │
        ▼
Supabase
  ├─ PostgreSQL : catalogue, comptes, Ma liste, progression, locations, abonnements simulés,
  │               soumissions + historique, campagnes, impressions, revenus estimés
  ├─ Authentification : e-mail + mot de passe, sans vérification d'e-mail (démo)
  ├─ Sécurité par rôle (Row Level Security) : spectateur, producteur, administrateur
  └─ Stockage : affiches envoyées par les producteurs (images ≤ 2 Mo)

Vidéos et affiches du catalogue de démo : fichiers statiques sur un stockage à bas coût d'egress
(Cloudflare R2, ou fichiers de l'application sur Vercel pour les plus légers)
```

**Pourquoi Supabase** : base relationnelle (adaptée au catalogue, aux droits et aux statuts), authentification, stockage et sécurité par rôle dans un seul service, offre gratuite, aucune dépendance bloquante (PostgreSQL standard, migrable).

**Réinitialisation** : un script de données de démonstration (seed) recrée le catalogue et les quatre comptes ; un bouton « Réinitialiser la démo » dans l'administration le relance. Option : réinitialisation automatique hebdomadaire.

**Aucune donnée sensible** : paiements entièrement simulés (aucun champ de carte réel, numéros Mobile Money fictifs proposés), message invitant à ne pas utiliser de données réelles à l'inscription, aucune pièce justificative.

### 9.2 Coûts et limites

| Service | Offre | Coût | Limites à connaître |
|---|---|---|---|
| **Supabase** | Gratuite | 0 $ | 500 Mo de base, 1 Go de stockage, ~5 Go de trafic sortant / mois ; **le projet est mis en pause après 1 semaine sans activité** (réveil manuel, ou appel quotidien automatique pour l'éviter). Offre Pro : 25 $/mois si nécessaire. |
| **Vercel** | Hobby (gratuite) ou Pro | 0 $ ou ~20 $/mois par membre | ⚠️ **L'offre Hobby est réservée à un usage personnel non commercial** selon les conditions de Vercel. Une démonstration d'entreprise relève probablement d'un usage commercial → **offre Pro recommandée** (tarif à vérifier lors de la souscription). |
| **Cloudflare R2** | Gratuite | 0 $ | 10 Go de stockage ; pas de frais de trafic sortant — adapté aux vidéos (à confirmer lors de l'intégration) |

Les tarifs sont donnés à titre indicatif d'après les pages publiques des fournisseurs ; je les revérifierai au moment de l'intégration.

**Limites fonctionnelles** : les données sont **partagées par tous les testeurs** (tout le monde peut se connecter avec le compte administrateur de démo et valider ou refuser) — c'est voulu pour la démonstration, d'où la réinitialisation. La démo ne protège pas les vidéos (pas de DRM), conformément au cahier des charges.

**Alternatives écartées** : Neon + Vercel Blob + Auth.js (pas de mise en pause, mais trois briques à assembler) ; Firebase (base non relationnelle, moins adaptée aux droits et statuts).

**Ce qu'il vous faudra faire (phase 3)** : créer les comptes Supabase et Vercel au nom de Yiroplay (je ne peux pas créer de comptes) et y relier le dépôt GitHub ; les clés seront ensuite configurées dans Vercel, jamais dans le code.

---

## 10. Dernières questions avant la conception

| # | Question | Ma recommandation |
|---|---|---|
| R1 | Quelle direction artistique : **piste 1**, **piste 2**, ou **piste 2 avec la rigueur de la piste 1** ? | Piste 2 + rigueur de la piste 1 |
| R2 | Validez-vous la **variante négative** du logo (gris foncé → blanc, formes intactes) ? | Oui, en attendant un fichier officiel |
| R3 | Quelles **compositions « MOVIE »** retenez-vous ? | 1 principale, 2 marque, 3 mobile |
| R4 | Validez-vous les **trois oranges** (Braise, Ambre, Terre cuite) et leurs usages ? | Oui |
| R5 | Validez-vous la **grille tarifaire** de démonstration ? | Oui |
| R6 | Validez-vous les **règles de fréquence publicitaire** ? | Oui |
| R7 | Validez-vous l'usage de **films libres crédités** pour la lecture longue et de **spots en motion design** pour bandes-annonces et publicités ? | Oui |
| R8 | Pour les **affiches** : option A, B ou C (§7.2) ? | A pour ~12 œuvres phares + C |
| R9 | **Vercel** : qui détient le compte, et acceptez-vous l'offre Pro pour respecter les conditions d'usage commercial ? | Compte Yiroplay, offre Pro |
| R10 | Validez-vous **Supabase** (offre gratuite) pour la persistance partagée ? | Oui |

Dès réception de vos réponses et de votre **accord explicite**, je lancerai la conception complète (PDF puis prototype).

---

## 11. Retours du 21/12/2026

- **Direction** : piste 2 préférée (motif, barre de menu) avec un orange moins intense → **piste 3 « Crépuscule doux » proposée** (§3), à valider avant le PDF.
- **Signature « MOVIE »** : les trois compositions sont **validées** pour leurs usages respectifs (latérale, souscrite, compacte).
- **Icône d'application** : **symbole sur fond sombre** retenu.
- **Points à traiter au démarrage de la phase 3** (accès fournis par Yiroplay à ce moment) : offre Vercel (usage commercial), comptes Supabase et Vercel, visuels des affiches (option A/B/C du §7.2).

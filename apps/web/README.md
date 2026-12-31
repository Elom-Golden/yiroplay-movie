# Yiroplay Movie — démonstration Web (phase 3)

Application Next.js de la démonstration publique de Yiroplay Movie. **Contenus, prix, paiements, envois vidéo et statistiques fictifs.**

## Lancer

```bash
npm install
```

Créer `.env.local` (jamais commité) :

```bash
SUPABASE_URL=https://<projet>.supabase.co
SUPABASE_SECRET_KEY=<clé secrète Supabase, sb_secret_…>
SESSION_SECRET=<32 caractères aléatoires minimum>
```

```bash
npm run dev
```

Autres commandes : `npm run build`, `npm test` (règles métier, 63 tests), `npm run lint`, `npm run typecheck`.

Parcours de bout en bout (Playwright installé sur la machine ; **écrit dans la base de démo puis la réinitialise**) :

```bash
BASE=http://localhost:3000 node e2e/parcours.mjs   # lots 1, 2, 5, 6
BASE=http://localhost:3000 node e2e/lecteur.mjs    # lot 3 : lecteur et publicité
BASE=http://localhost:3000 node e2e/achats.mjs     # lot 4 : achats simulés, cadeaux, budget data, limites
BASE=http://localhost:3000 node e2e/pays.mjs       # lot 6 bis : pays, monnaies, tarifs, campagnes, diffusion, genres
BASE=http://localhost:3000 node e2e/langues.mjs    # langues, demandes, goûts, recommandations, « Ce soir »
BASE=http://localhost:3000 node e2e/accessibilite.mjs  # lot 7 : WCAG 2.2 AA (axe), 320 px, titres ; lecture seule
```

## Architecture

| Dossier | Rôle |
|---|---|
| `src/domain/` | Règles métier en TypeScript pur : accès, location, publicité, tarifs, statuts de production, **fiche de soumission** (`submission.ts`), **statistiques simulées et revenus estimés** (`stats.ts`), **recommandations** (`recommend.ts`), **demande de langues** (`demand.ts`). Réutilisables par une API et l'application mobile. Testées. |
| `src/data/` | Catalogue de référence (48 œuvres fictives) et données de référence (pays, langues, genres). |
| `src/services/` | Accès aux données, **serveur uniquement** : `db.ts` (API REST Supabase, sans SDK), `session.ts` (cookie signé, état personnel en base), `guards.ts` (contrôles par rôle), `catalog.ts` (catalogue de référence + productions publiées + réglages admin, mis en cache et invalidé à chaque modification), `productions.ts`. |
| `src/services/payments.ts` | Paiements **simulés** : prix recalculé par le serveur, effets (abonnement, location, cadeau) appliqués en une seule fois par des fonctions SQL. Aucun numéro ne quitte le navigateur. Avec `notifications.ts` (messages et rappels) et `rate-limit.ts` (limites de tentatives). |
| `src/ui/` | Système de design de la piste 2 « Crépuscule » (jetons dans `src/app/globals.css`) ; `dashboard.tsx` pour les espaces de gestion. |
| `src/ui/player/` | Lecteur : `player.tsx`, coupures (`ad-break.tsx`), fin de lecture, bande-annonce animée. Suivi envoyé à `/api/lecture`. |
| `src/data/media.ts` | Vidéos libres (crédit, licence) et spots fictifs. Listes HLS et spots fabriqués par `scripts/media/`. |
| `src/i18n/` | Textes de l'interface (français ; anglais prévu). |
| `src/app/` | Routes : `(site)` espace spectateur, `(auth)` connexion et inscription, `pro/` espace producteur, `admin/` administration. |
| `supabase/migrations/` | Schéma, sécurité et fonction `reset_demo()` (données de démonstration). |

Next.js 16 avec Cache Components : les parties qui lisent la session ou l'heure sont rendues à la requête, dans des `<Suspense>`.

## Base partagée (Supabase)

- Tables : `profiles`, `producers`, `my_list`, `progress`, `reactions`, `rentals`, `productions`, `production_events` (historique des statuts), `catalog_overrides`, `demo_meta`, `playback` (position de lecture), `ad_events` (spots affichés), `tastes` (goûts et langues), `language_votes` (demandes de langues, totaux dans la vue `language_demand`).
- **Sécurité** : l'application n'accède à la base que depuis le serveur. La sécurité au niveau des lignes est activée sur toutes les tables **sans aucune politique** pour la clé publique : celle-ci ne peut rien lire ni écrire. Les règles par rôle sont appliquées par le serveur, dans chaque page et chaque action.
- **Session** : cookie `httpOnly` signé (HMAC) ne contenant que l'identifiant du compte ; le rôle est relu en base à chaque requête.
- **Comptes créés** : Supabase Auth (mot de passe haché par Supabase), confirmés d'office, sans envoi d'e-mail ; supprimés à la réinitialisation.
- **Réinitialisation** : `/admin/parametres` (ou `select public.reset_demo();`).
- Appliquer les migrations : exécuter les fichiers de `supabase/migrations/` dans l'ordre (éditeur SQL de Supabase ou API de gestion).

## Démonstration

- Comptes de démonstration sur `/connexion` : spectateur gratuit, spectateur Premium, producteur (Lagune Films), administrateur. Les comptes créés se connectent par e-mail et mot de passe depuis n'importe quel appareil.
- Bandeau « Version de démonstration » et pays simulé (restrictions géographiques).
- Envoi vidéo **simulé** : le fichier choisi reste sur l'appareil, rien n'est transmis.
- Non indexée par les moteurs de recherche (`robots`).

# Yiroplay Movie — démonstration Web (phase 3)

Application Next.js de la démonstration publique de Yiroplay Movie. **Contenus, prix, paiements et statistiques fictifs.**

## Lancer

```bash
npm install
```

```bash
npm run dev
```

Autres commandes : `npm run build`, `npm test` (règles métier), `npm run lint`.

## Architecture

| Dossier | Rôle |
|---|---|
| `src/domain/` | Règles métier en TypeScript pur (accès, location, publicité, tarifs, statuts de production, revenus) — réutilisables par une API et l'application mobile. Testées (`domain.test.ts`). |
| `src/data/` | Catalogue de démonstration (48 œuvres fictives) et données de référence (pays, langues, genres). |
| `src/services/` | Accès aux données. Implémentation actuelle : mémoire + cookie de session de démonstration ; **sera remplacée par Supabase** (base partagée multi-appareils, Q34) sans changer les écrans. |
| `src/ui/` | Système de design de la piste 2 « Crépuscule » (jetons dans `src/app/globals.css`). |
| `src/i18n/` | Textes de l'interface (français ; anglais prévu). |
| `src/app/` | Routes : `(site)` espace spectateur, `(auth)` connexion et inscription. |

Next.js 16 avec Cache Components : les parties qui lisent la session ou l'heure sont rendues à la requête, dans des `<Suspense>`.

## Démonstration

- Comptes de démonstration sur `/connexion` : spectateur gratuit, spectateur Premium, producteur, administrateur.
- Bandeau « Version de démonstration » et pays simulé (restrictions géographiques).
- Non indexée par les moteurs de recherche (`robots`).

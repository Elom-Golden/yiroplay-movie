/**
 * Modèle de domaine de Yiroplay Movie.
 * TypeScript pur : aucune dépendance à React, Next.js ou à la base de données,
 * afin d'être réutilisé tel quel par une future API et par l'application mobile.
 */

export type ISODate = string; // « 2026-12-21T10:00:00.000Z »
/** Pays où la plateforme peut être ouverte : une monnaie et des moyens de paiement chacun (src/domain/markets.ts). */
export type MarketCode =
  | 'TG' | 'BJ' | 'CI' | 'SN' | 'ML' | 'BF' | 'NE' | 'GN'
  | 'CM' | 'GA' | 'CG' | 'TD' | 'CF' | 'CD' | 'MG'
  | 'FR' | 'US' | 'CA' | 'NG' | 'GH' | 'ZA';
export type CountryCode = MarketCode | 'NL' | 'IN' | 'WORLD';
export type Currency = 'XOF' | 'XAF' | 'GNF' | 'CDF' | 'MGA' | 'NGN' | 'GHS' | 'ZAR' | 'EUR' | 'USD' | 'CAD';

/** Montant dans l'unité de la devise : 1500 FCFA, 6.99 € (deux décimales au plus). */
export interface Money {
  amount: number;
  currency: Currency;
}

// ------------------------------------------------------------------ catalogue
export type WorkType = 'film' | 'serie' | 'documentaire' | 'court-metrage';
export type WorkFormat = 'court' | 'long';
export type WorkLabel = 'original' | 'exclusivite' | 'nouveaute';
export type AgeRating = 'TP' | '10+' | '13+' | '16+' | '18+';

/** Mode d'accès configurable par production (décision Q12). */
export type AccessMode = 'free' | 'premium' | 'rental' | 'premium_or_rental';

export interface Person {
  id: string;
  name: string;
}

export interface Credit {
  personId: string;
  role: 'realisation' | 'interpretation' | 'production' | 'scenario';
  character?: string;
}

export interface Episode {
  id: string;
  number: number;
  title: string;
  durationMin: number;
  synopsis: string;
}

export interface Season {
  number: number;
  episodes: Episode[];
}

export interface RentalTerms {
  price: Money;
  /** Délai pour commencer le visionnage après la location (Q16). */
  startWindowDays: number;
  /** Durée d'accès après le premier lancement (Q16). */
  accessHours: number;
  /** Réduction accordée aux abonnés Premium, en pourcentage (Q14). */
  premiumDiscountPct: number;
}

export interface Work {
  id: string;
  slug: string;
  title: string;
  type: WorkType;
  format: WorkFormat;
  labels: WorkLabel[];
  genres: string[];
  country: CountryCode;
  year: number;
  durationMin: number; // pour une série : durée moyenne d'un épisode
  synopsis: string;
  audioLanguages: string[];
  subtitleLanguages: string[];
  ageRating: AgeRating;
  access: AccessMode;
  rental?: RentalTerms;
  /** Territoires où la diffusion est autorisée ; « WORLD » = partout. */
  territories: CountryCode[];
  credits: Credit[];
  /** Noms des personnes propres à l'œuvre (productions soumises par un producteur). */
  creditNames?: Record<string, string>;
  producerId: string;
  seasons?: Season[];
  /** Palette de l'affiche provisoire : [clair, moyen (ambiance), sombre]. */
  palette: [string, string, string];
  artStyle: 'sun' | 'silh' | 'beam' | 'ring' | 'bands' | 'letter' | 'wave';
  /** Image du film, à la place de la composition abstraite. */
  poster?: { portrait: string; landscape: string; phone: string };
  /** Vrai film sous licence libre (rubrique « Films libres ») : auteurs et licence toujours affichés. */
  freeLicence?: { licence: string; licenceUrl: string; credit: string; sourceUrl: string; maxQuality: '480p' | '720p' };
  popularity: number;
  publishedAt: ISODate;
  status: ProductionStatus;
}

// ------------------------------------------------------------------ utilisateurs
export type Role = 'viewer' | 'producer' | 'admin';

export interface User {
  id: string;
  role: Role;
  displayName: string;
  email: string;
  isDemoAccount: boolean;
  /** Producteurs : compte validé par l'administration (Q23). */
  producerStatus?: 'pending' | 'approved' | 'suspended';
  createdAt: ISODate;
}

export type PlanId = 'day' | 'week' | 'month' | 'year';

export interface Subscription {
  userId: string;
  plan: PlanId;
  startedAt: ISODate;
  endsAt: ISODate;
}

export interface Rental {
  id: string;
  userId: string;
  workId: string;
  rentedAt: ISODate;
  /** Renseigné au premier lancement de la lecture. */
  firstPlayedAt?: ISODate;
  terms: RentalTerms;
  pricePaid: Money;
}

// ------------------------------------------------------------------ productions (espace producteur)
export type ProductionStatus = 'draft' | 'submitted' | 'in_review' | 'approved' | 'published' | 'rejected';

export interface StatusChange {
  from: ProductionStatus | null;
  to: ProductionStatus;
  at: ISODate;
  byUserId: string;
  /** Obligatoire en cas de refus (Q27). */
  reason?: string;
}

// ------------------------------------------------------------------ revenus (Q26)
export type AgreementModel =
  | { kind: 'rental_share'; producerPct: number }
  | { kind: 'subscription_pool'; producerPct: number }
  | { kind: 'ad_share'; producerPct: number }
  | { kind: 'flat_license'; amount: Money; periodMonths: number };

export interface Agreement {
  id: string;
  producerId: string;
  workIds: string[] | 'all';
  models: AgreementModel[];
  territories: CountryCode[];
  validFrom: ISODate;
  validTo?: ISODate;
}

export type RevenueSource = 'rental' | 'subscription_allocation' | 'ads' | 'license';

export interface RevenueEvent {
  id: string;
  producerId: string;
  workId: string;
  source: RevenueSource;
  gross: Money;
  producerShare: Money;
  period: string; // « 2026-12 »
  /** Toujours vrai dans la démonstration (Q26). */
  estimated: true;
}

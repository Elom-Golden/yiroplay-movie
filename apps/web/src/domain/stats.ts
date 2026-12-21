/**
 * Statistiques et revenus SIMULÉS de l'espace producteur (CdC 6.4, Q26).
 * Aucune mesure réelle : les chiffres sont dérivés de façon déterministe de l'identifiant de l'œuvre
 * et de sa popularité fictive, puis les revenus sont estimés avec les règles de src/domain/revenue.ts.
 * Toujours affichés avec la mention « Estimation de démonstration ».
 */
import type { Agreement, Work } from './types';
import { allocateSubscriptionPool, producerShare } from './revenue';

/** Accord fictif appliqué à tous les producteurs de la démonstration. */
export const DEMO_AGREEMENT: Agreement = {
  id: 'demo',
  producerId: '*',
  workIds: 'all',
  models: [
    { kind: 'rental_share', producerPct: 60 },
    { kind: 'subscription_pool', producerPct: 100 },
    { kind: 'ad_share', producerPct: 50 },
  ],
  territories: ['WORLD'],
  validFrom: '2026-01-01T00:00:00.000Z',
};

/** Fonds Premium fictif du mois (part reversée aux producteurs, FCFA). */
export const DEMO_SUBSCRIPTION_POOL = 1_500_000;
/** Recettes publicitaires fictives par vue gratuite (FCFA). */
export const AD_REVENUE_PER_FREE_VIEW = 4;

/** Générateur pseudo-aléatoire stable (mulberry32) initialisé par une chaîne. */
export function seeded(key: string): () => number {
  let h = 1779033703 ^ key.length;
  for (let i = 0; i < key.length; i++) {
    h = Math.imul(h ^ key.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface WorkStats {
  workId: string;
  views30: number;
  rentals30: number;
  minutes30: number;
  completionPct: number;
  /** Vues quotidiennes sur 30 jours (du plus ancien au plus récent). */
  daily: number[];
  topCountries: { code: string; pct: number }[];
}

export function workStats(work: Pick<Work, 'id' | 'popularity' | 'access' | 'durationMin' | 'country'>): WorkStats {
  const rnd = seeded(work.id);
  const base = Math.max(10, work.popularity) * (5 + rnd() * 4);
  const daily = Array.from({ length: 30 }, (_, i) => Math.round((base / 30) * (0.75 + i / 60 + rnd() * 0.35)));
  const views30 = daily.reduce((a, b) => a + b, 0);
  const rentalRate = work.access === 'rental' ? 0.11 : work.access === 'premium_or_rental' ? 0.05 : 0;
  const completionPct = Math.round(55 + rnd() * 35);
  const others = ['NG', 'GH', 'CI', 'SN', 'CM', 'FR'].filter((c) => c !== work.country);
  const home = Math.round(38 + rnd() * 20);
  const second = Math.round((100 - home) * (0.35 + rnd() * 0.2));
  const third = Math.round((100 - home - second) * 0.5);
  return {
    workId: work.id,
    views30,
    rentals30: Math.round(views30 * rentalRate),
    minutes30: Math.round(views30 * Math.max(work.durationMin, 20) * (completionPct / 100)),
    completionPct,
    daily,
    topCountries: [
      { code: work.country, pct: home },
      { code: others[Math.floor(rnd() * others.length)], pct: second },
      { code: 'autres', pct: 100 - home - second - third },
      { code: others[(Math.floor(rnd() * others.length) + 1) % others.length], pct: third },
    ].sort((a, b) => b.pct - a.pct),
  };
}

export interface RevenueLine {
  workId: string;
  rental: number;
  subscription: number;
  ads: number;
  total: number;
}

/**
 * Revenus estimés d'un producteur pour le mois, par œuvre.
 * `platformMinutes` = minutes Premium de toute la plateforme (pour répartir le fonds au prorata).
 */
export function estimateRevenue(works: Pick<Work, 'id' | 'access' | 'rental'>[], stats: Map<string, WorkStats>, platformMinutes: number): RevenueLine[] {
  const premiumMinutes: Record<string, number> = {};
  for (const w of works) if (w.access !== 'free' && w.access !== 'rental') premiumMinutes[w.id] = stats.get(w.id)?.minutes30 ?? 0;
  const ownMinutes = Object.values(premiumMinutes).reduce((a, b) => a + b, 0);
  // part du fonds revenant à ce producteur, puis répartition entre ses œuvres
  const producerPool = { amount: platformMinutes ? Math.round((DEMO_SUBSCRIPTION_POOL * ownMinutes) / platformMinutes) : 0, currency: 'XOF' as const };
  const allocation = allocateSubscriptionPool(producerPool, premiumMinutes);
  return works.map((w) => {
    const s = stats.get(w.id);
    const rentalGross = { amount: (s?.rentals30 ?? 0) * (w.rental?.price.amount ?? 0), currency: 'XOF' as const };
    const adsGross = { amount: w.access === 'free' ? (s?.views30 ?? 0) * AD_REVENUE_PER_FREE_VIEW : 0, currency: 'XOF' as const };
    const rental = producerShare(DEMO_AGREEMENT, 'rental', rentalGross).amount;
    const subscription = producerShare(DEMO_AGREEMENT, 'subscription_allocation', allocation[w.id] ?? { amount: 0, currency: 'XOF' }).amount;
    const ads = producerShare(DEMO_AGREEMENT, 'ads', adsGross).amount;
    return { workId: w.id, rental, subscription, ads, total: rental + subscription + ads };
  });
}

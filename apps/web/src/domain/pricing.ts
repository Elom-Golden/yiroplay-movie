/**
 * Formules Premium et prix de démonstration (Q15, grille validée en phase 2 ; Q46, une grille par monnaie).
 * Les grilles sont FICTIVES et fixées par l'administration : ce ne sont pas des conversions de change.
 */
import type { Currency, Money, PlanId, RentalTerms } from './types';

export interface Plan {
  id: PlanId;
  label: string;
  durationDays: number;
  /** « / semaine » : unité affichée après le prix. */
  per: string;
}

export const PLANS: Record<PlanId, Plan> = {
  day: { id: 'day', label: 'Pass 24 h', per: 'pour 24 h', durationDays: 1 },
  week: { id: 'week', label: 'Hebdomadaire', per: '/ semaine', durationDays: 7 },
  month: { id: 'month', label: 'Mensuelle', per: '/ mois', durationDays: 30 },
  year: { id: 'year', label: 'Annuelle', per: '/ an', durationDays: 365 },
};

export const PLAN_IDS = Object.keys(PLANS) as [PlanId, ...PlanId[]];

/** « Pass 24 h », « Premium mensuelle » : nom de la formule dans une phrase ou un reçu. */
export function planName(id: PlanId): string {
  return id === 'day' ? PLANS.day.label : `Premium ${PLANS[id].label.toLowerCase()}`;
}

/** Paliers de location par défaut (modifiables par l'administration). */
export const RENTAL_TIERS = {
  catalogue: 500,
  recent: 1000,
  new: 1500,
} as const;

export function defaultRentalTerms(tier: keyof typeof RENTAL_TIERS): RentalTerms {
  return { price: { amount: RENTAL_TIERS[tier], currency: 'XOF' }, startWindowDays: 30, accessHours: 48, premiumDiscountPct: 20 };
}

export type RentalPrice = (typeof RENTAL_TIERS)[keyof typeof RENTAL_TIERS];
export const RENTAL_PRICES: RentalPrice[] = [500, 1000, 1500];

/** Conditions de location pour un prix donné (500, 1 000 ou 1 500 FCFA). */
export function rentalTermsForPrice(amount: RentalPrice): RentalTerms {
  return { price: { amount, currency: 'XOF' }, startWindowDays: 30, accessHours: 48, premiumDiscountPct: 20 };
}

/** `step` : pas d'arrondi des réductions, toujours en faveur du client. */
export const CURRENCIES: Record<Currency, { name: string; symbol: string; decimals: 0 | 2; step: number }> = {
  XOF: { name: 'Franc CFA (Afrique de l’Ouest)', symbol: 'FCFA', decimals: 0, step: 10 },
  XAF: { name: 'Franc CFA (Afrique centrale)', symbol: 'FCFA', decimals: 0, step: 10 },
  GNF: { name: 'Franc guinéen', symbol: 'GNF', decimals: 0, step: 100 },
  CDF: { name: 'Franc congolais', symbol: 'FC', decimals: 0, step: 50 },
  MGA: { name: 'Ariary malgache', symbol: 'Ar', decimals: 0, step: 100 },
  NGN: { name: 'Naira nigérian', symbol: '₦', decimals: 0, step: 10 },
  GHS: { name: 'Cedi ghanéen', symbol: 'GH₵', decimals: 2, step: 0.01 },
  ZAR: { name: 'Rand sud-africain', symbol: 'R', decimals: 2, step: 0.01 },
  EUR: { name: 'Euro', symbol: '€', decimals: 2, step: 0.01 },
  USD: { name: 'Dollar américain', symbol: '$ US', decimals: 2, step: 0.01 },
  CAD: { name: 'Dollar canadien', symbol: '$ CA', decimals: 2, step: 0.01 },
};
export const CURRENCY_IDS = Object.keys(CURRENCIES) as [Currency, ...Currency[]];

/** Tarifs d'une monnaie : les 4 formules et les 3 paliers de location (catalogue, récent, nouveauté). */
export interface PriceGrid {
  currency: Currency;
  plans: Record<PlanId, number>;
  rental: [number, number, number];
}
const grid = (currency: Currency, day: number, week: number, month: number, year: number, ...rental: [number, number, number]): PriceGrid => ({ currency, plans: { day, week, month, year }, rental });

export const DEFAULT_GRIDS: Record<Currency, PriceGrid> = {
  XOF: grid('XOF', 200, 500, 1500, 15000, 500, 1000, 1500),
  XAF: grid('XAF', 200, 500, 1500, 15000, 500, 1000, 1500),
  GNF: grid('GNF', 3000, 7500, 22000, 220000, 7500, 15000, 22000),
  CDF: grid('CDF', 800, 2000, 6000, 60000, 2000, 4000, 6000),
  MGA: grid('MGA', 1600, 4000, 12000, 120000, 4000, 8000, 12000),
  NGN: grid('NGN', 500, 1200, 3500, 35000, 1000, 2000, 3000),
  GHS: grid('GHS', 3, 8, 25, 250, 8, 15, 25),
  ZAR: grid('ZAR', 9, 19, 59, 590, 19, 29, 49),
  EUR: grid('EUR', 0.99, 2.49, 6.99, 69.9, 1.99, 2.99, 3.99),
  USD: grid('USD', 0.99, 2.49, 7.49, 74.9, 1.99, 2.99, 3.99),
  CAD: grid('CAD', 1.49, 3.49, 9.99, 99.9, 2.99, 3.99, 5.99),
};

export const planPrice = (g: PriceGrid, id: PlanId): Money => ({ amount: g.plans[id], currency: g.currency });

/** Conditions de location dans la monnaie du pays : le palier FCFA de l'œuvre désigne le palier de la grille. */
export function localRental(terms: RentalTerms, g: PriceGrid): RentalTerms {
  const tier = Math.max(0, RENTAL_PRICES.indexOf(terms.price.amount as RentalPrice));
  return { ...terms, price: { amount: g.rental[tier], currency: g.currency } };
}

/** Avantage d'une formule, recalculé sur la grille : la mention reste vraie si l'administration change un prix. */
export function planNote(g: PriceGrid, id: PlanId): string {
  if (id === 'day') return 'Une soirée, sans engagement';
  if (id === 'week') return 'Idéal pour essayer';
  if (id === 'month') {
    const pct = Math.round((1 - g.plans.month / ((g.plans.week * 30) / 7)) * 100);
    return pct > 0 ? `Économisez ${pct} % par rapport à la semaine` : 'Un mois complet';
  }
  const months = Math.floor(12 - g.plans.year / g.plans.month + 1e-9);
  return months > 0 ? `${months} mois offert${months > 1 ? 's' : ''}` : 'Une année complète';
}

/** Grille cohérente ? Renvoie le premier problème, en français. */
export function gridIssue(g: PriceGrid): string | null {
  const { decimals } = CURRENCIES[g.currency];
  const all = [...Object.values(g.plans), ...g.rental];
  if (all.some((n) => !Number.isFinite(n) || n <= 0 || n > 10_000_000)) return 'Chaque prix doit être supérieur à zéro.';
  if (all.some((n) => Math.abs(n * 10 ** decimals - Math.round(n * 10 ** decimals)) > 1e-6)) return decimals ? 'Deux décimales au maximum.' : 'Cette monnaie s’utilise sans décimales.';
  const up = (xs: number[]) => xs.every((x, i) => i === 0 || x > xs[i - 1]);
  if (!up([g.plans.day, g.plans.week, g.plans.month, g.plans.year])) return 'Une formule plus longue doit coûter plus cher que la précédente.';
  if (!up(g.rental)) return 'Les paliers de location doivent être croissants.';
  return null;
}

/** « 1 500 FCFA », « 6,99 € » — espaces insécables ; décimales seulement si le montant en a. */
export function formatMoney(m: Money): string {
  const digits = Number.isInteger(m.amount) ? 0 : CURRENCIES[m.currency].decimals;
  const n = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(m.amount);
  return `${n.replace(/\u202f/g, '\u00a0')}\u00a0${CURRENCIES[m.currency].symbol.replace(' ', '\u00a0')}`;
}

export function addDays(iso: string | Date, days: number): Date {
  const d = new Date(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

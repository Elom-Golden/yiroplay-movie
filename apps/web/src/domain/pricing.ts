/** Formules Premium et prix de démonstration (Q15, grille validée en phase 2). */
import type { Money, PlanId, RentalTerms } from './types';

export interface Plan {
  id: PlanId;
  label: string;
  price: Money;
  durationDays: number;
  /** « / semaine » : unité affichée après le prix. */
  per: string;
  note?: string;
}

export const PLANS: Record<PlanId, Plan> = {
  day: { id: 'day', label: 'Pass 24 h', per: 'pour 24 h', price: { amount: 200, currency: 'XOF' }, durationDays: 1, note: 'Une soirée, sans engagement' },
  week: { id: 'week', label: 'Hebdomadaire', per: '/ semaine', price: { amount: 500, currency: 'XOF' }, durationDays: 7, note: 'Idéal pour essayer' },
  month: { id: 'month', label: 'Mensuelle', per: '/ mois', price: { amount: 1500, currency: 'XOF' }, durationDays: 30, note: 'Économisez 30 % par rapport à la semaine' },
  year: { id: 'year', label: 'Annuelle', per: '/ an', price: { amount: 15000, currency: 'XOF' }, durationDays: 365, note: '2 mois offerts' },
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

const SYMBOL: Record<Money['currency'], string> = { XOF: 'FCFA', XAF: 'FCFA', NGN: '₦', GHS: 'GH₵', ZAR: 'R', EUR: '€', USD: '$' };

/** « 1 500 FCFA » — espace insécable, sans décimales pour le franc CFA. */
export function formatMoney(m: Money): string {
  const n = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: m.currency === 'XOF' || m.currency === 'XAF' ? 0 : 2 }).format(m.amount);
  return `${n.replace(/\u202f/g, '\u00a0')}\u00a0${SYMBOL[m.currency]}`;
}

export function addDays(iso: string | Date, days: number): Date {
  const d = new Date(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

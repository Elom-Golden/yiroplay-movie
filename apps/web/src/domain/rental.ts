/**
 * Location : X jours pour commencer, puis Y heures après le premier lancement (Q16).
 */
import type { Money, Rental, RentalTerms } from './types';
import { CURRENCIES } from './pricing';

const H = 3_600_000;
const DAY = 24 * H;

export type RentalPhase = 'not_started' | 'watching' | 'expired';

export interface RentalState {
  phase: RentalPhase;
  canWatch: boolean;
  /** Date limite : pour commencer (not_started) ou pour finir (watching). */
  deadline: Date;
  msLeft: number;
}

export function rentalState(r: Rental, now: Date): RentalState {
  const rentedAt = new Date(r.rentedAt).getTime();
  const t = now.getTime();
  if (!r.firstPlayedAt) {
    const deadline = rentedAt + r.terms.startWindowDays * DAY;
    return t < deadline
      ? { phase: 'not_started', canWatch: true, deadline: new Date(deadline), msLeft: deadline - t }
      : { phase: 'expired', canWatch: false, deadline: new Date(deadline), msLeft: 0 };
  }
  const end = new Date(r.firstPlayedAt).getTime() + r.terms.accessHours * H;
  return t < end
    ? { phase: 'watching', canWatch: true, deadline: new Date(end), msLeft: end - t }
    : { phase: 'expired', canWatch: false, deadline: new Date(end), msLeft: 0 };
}

/** Enregistre le premier lancement ; ne change rien s'il a déjà eu lieu ou si la location a expiré. */
export function markFirstPlay(r: Rental, now: Date): Rental {
  if (r.firstPlayedAt || !rentalState(r, now).canWatch) return r;
  return { ...r, firstPlayedAt: now.toISOString() };
}

/** Prix de location, avec la réduction Premium éventuelle (Q14). Arrondi en faveur du client, au pas de la monnaie. */
export function rentalPrice(terms: RentalTerms, premium: boolean): Money {
  if (!premium || terms.premiumDiscountPct <= 0) return terms.price;
  const discounted = (terms.price.amount * (100 - terms.premiumDiscountPct)) / 100;
  const { step, decimals } = CURRENCIES[terms.price.currency];
  // + 1e-9 : 2,99 × 0,8 et ses semblables ne perdent pas un centime à cause des nombres à virgule.
  return { amount: Number((Math.floor(discounted / step + 1e-9) * step).toFixed(decimals)), currency: terms.price.currency };
}

/** « 41 h 12 min », « 3 j 4 h », « 12 min » */
export function formatRemaining(ms: number): string {
  if (ms <= 0) return 'expirée';
  const totalMin = Math.floor(ms / 60_000);
  const d = Math.floor(totalMin / 1440);
  const h = Math.floor((totalMin % 1440) / 60);
  const m = totalMin % 60;
  if (d >= 2) return `${d} j ${h} h`;
  if (d * 24 + h >= 1) return `${d * 24 + h} h ${String(m).padStart(2, '0')} min`;
  return `${m} min`;
}

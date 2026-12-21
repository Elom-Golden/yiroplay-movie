/**
 * Règles d'accès à une œuvre — matrice validée (Q11, Q12, Q13, Q14, Q29).
 * Fonctions pures : l'heure et le pays sont toujours passés en paramètres.
 */
import type { CountryCode, Rental, Subscription, Work } from './types';
import { rentalState } from './rental';

export interface Viewer {
  /** null = visiteur non connecté. */
  userId: string | null;
  subscription: Subscription | null;
  rentals: Rental[];
  country: CountryCode;
}

/** Action principale à proposer sur la fiche d'une œuvre. */
export type AccessDecision =
  | { kind: 'watch'; withAds: boolean; via: 'free' | 'premium' | 'rental' }
  | { kind: 'sign_up' }
  | { kind: 'subscribe' }
  | { kind: 'rent' }
  | { kind: 'subscribe_or_rent' }
  | { kind: 'unavailable_in_country' };

export function isPremium(sub: Subscription | null, now: Date): boolean {
  return !!sub && new Date(sub.startedAt) <= now && now < new Date(sub.endsAt);
}

export function isAvailableIn(work: Work, country: CountryCode): boolean {
  return work.territories.includes('WORLD') || work.territories.includes(country);
}

export function activeRental(work: Work, rentals: Rental[], now: Date): Rental | null {
  return rentals.find((r) => r.workId === work.id && rentalState(r, now).canWatch) ?? null;
}

export function decideAccess(work: Work, viewer: Viewer, now: Date): AccessDecision {
  // 1. Territoire (Q29) : prioritaire sur tout le reste.
  if (!isAvailableIn(work, viewer.country)) return { kind: 'unavailable_in_country' };

  const premium = isPremium(viewer.subscription, now);
  const rented = !!activeRental(work, viewer.rentals, now);

  // 2. Visiteur : catalogue et bandes-annonces libres, lecture après inscription (Q11).
  if (!viewer.userId) {
    return { kind: 'sign_up' };
  }

  switch (work.access) {
    case 'free':
      // Jamais de publicité pour un abonné Premium (Q13).
      return { kind: 'watch', withAds: !premium, via: premium ? 'premium' : 'free' };
    case 'premium':
      return premium ? { kind: 'watch', withAds: false, via: 'premium' } : { kind: 'subscribe' };
    case 'rental':
      // Premium ne donne pas accès aux œuvres « location uniquement » (CdC 4.2).
      return rented ? { kind: 'watch', withAds: false, via: 'rental' } : { kind: 'rent' };
    case 'premium_or_rental':
      if (premium) return { kind: 'watch', withAds: false, via: 'premium' };
      if (rented) return { kind: 'watch', withAds: false, via: 'rental' };
      return { kind: 'subscribe_or_rent' };
  }
}

/** Les bandes-annonces sont libres pour tous, partout où l'œuvre est diffusée. */
export function canWatchTrailer(work: Work, viewer: Viewer): boolean {
  return isAvailableIn(work, viewer.country);
}

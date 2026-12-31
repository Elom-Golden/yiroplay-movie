/**
 * Campagnes publicitaires FICTIVES gérées par l'administration (Q17) : quand, où et à quel rythme
 * un spot est diffusé. Les règles de coupure (src/domain/ads.ts) restent les mêmes pour toutes.
 */
import type { CountryCode } from './types';

export interface Campaign {
  id: string;
  name: string;
  spotId: string;
  /** Vide : tous les pays. */
  countries: string[];
  startsOn: string | null; // « 2027-01-15 », premier jour compris
  endsOn: string | null; // dernier jour compris
  /** 1 = normale, 2 = renforcée, 3 = prioritaire : nombre de passages par tour. */
  weight: 1 | 2 | 3;
  active: boolean;
  /** Nombre maximal d'affichages, null = sans limite. */
  maxImpressions: number | null;
}

export type CampaignState = 'live' | 'paused' | 'scheduled' | 'ended' | 'capped';

export function campaignState(c: Campaign, impressions: number, now: Date): CampaignState {
  const today = now.toISOString().slice(0, 10); // Lomé est à l'heure UTC toute l'année
  if (c.endsOn && today > c.endsOn) return 'ended';
  if (c.maxImpressions !== null && impressions >= c.maxImpressions) return 'capped';
  if (!c.active) return 'paused';
  return c.startsOn && today < c.startsOn ? 'scheduled' : 'live';
}

/** Tour de diffusion pour un pays : les campagnes prioritaires y reviennent plus souvent, sans se suivre. */
export function rotation(campaigns: Campaign[], impressions: Map<string, number>, country: CountryCode, now: Date): Campaign[] {
  const live = campaigns.filter((c) => campaignState(c, impressions.get(c.id) ?? 0, now) === 'live' && (!c.countries.length || c.countries.includes(country)));
  return [1, 2, 3].flatMap((round) => live.filter((c) => c.weight >= round));
}

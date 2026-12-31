/** Campagnes publicitaires fictives. SERVEUR UNIQUEMENT. */
import 'server-only';
import { rotation, type Campaign } from '@/domain/campaigns';
import type { CountryCode } from '@/domain/types';
import { AD_SPOTS, type AdSpot } from '@/data/media';
import { db, optional } from './db';
import { SETTINGS_MIGRATION } from './settings';

interface CampaignRow { id: string; name: string; spot_id: string; countries: string[]; starts_on: string | null; ends_on: string | null; weight: Campaign['weight']; active: boolean; max_impressions: number | null }
export interface CampaignStats { campaign_id: string; impressions: number; completes: number; skips: number }

/** null : migration absente, la rotation de départ (les trois spots, partout) s'applique. */
export async function listCampaigns(): Promise<Campaign[] | null> {
  const rows = await optional<CampaignRow[] | null>(db.select<CampaignRow>('ad_campaigns', { order: 'created_at.asc,name.asc' }), null, SETTINGS_MIGRATION);
  return rows?.map((r) => ({ id: r.id, name: r.name, spotId: r.spot_id, countries: r.countries, startsOn: r.starts_on, endsOn: r.ends_on, weight: r.weight, active: r.active, maxImpressions: r.max_impressions })) ?? null;
}
export const campaignStats = () => optional(db.select<CampaignStats>('campaign_stats'), [], SETTINGS_MIGRATION);

/** Spots à faire tourner pour un spectateur ; liste vide : aucune campagne, donc aucune coupure. */
export async function spotsFor(country: CountryCode, now: Date): Promise<AdSpot[]> {
  const campaigns = await listCampaigns();
  if (!campaigns) return [...AD_SPOTS];
  const stats = new Map((await campaignStats()).map((s) => [s.campaign_id, s.impressions]));
  return rotation(campaigns, stats, country, now).flatMap((c) => {
    const spot = AD_SPOTS.find((s) => s.id === c.spotId);
    return spot ? [{ ...spot, campaignId: c.id }] : [];
  });
}

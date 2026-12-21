import 'server-only';
import { estimateRevenue, workStats, type RevenueLine, type WorkStats } from '@/domain/stats';
import { listWorks } from '@/services/catalog';
import { portfolio, type PortfolioItem } from '@/services/productions';

export interface Insights {
  items: PortfolioItem[];
  published: PortfolioItem[];
  stats: Map<string, WorkStats>;
  revenue: RevenueLine[];
  totals: { views: number; rentals: number; minutes: number; revenue: number; rentalRevenue: number; subscriptionRevenue: number; adsRevenue: number };
  daily: { views: number[]; rentals: number[] };
  counts: { total: number; published: number; pending: number; rejected: number; drafts: number };
}

/** Statistiques SIMULÉES et revenus ESTIMÉS d'un producteur (déterministes, voir src/domain/stats.ts). */
export async function producerInsights(producerId: string): Promise<Insights> {
  const all = await listWorks();
  const items = await portfolio(producerId, all);
  const published = items.filter((i) => i.status === 'published' && i.work);
  const stats = new Map(all.map((w) => [w.id, workStats(w)]));
  const platformMinutes = all.filter((w) => w.access !== 'free' && w.access !== 'rental').reduce((s, w) => s + (stats.get(w.id)?.minutes30 ?? 0), 0);
  const works = published.map((i) => i.work!);
  const revenue = estimateRevenue(works, stats, platformMinutes);
  const own = works.map((w) => stats.get(w.id)!);
  const daily = {
    views: Array.from({ length: 30 }, (_, d) => own.reduce((s, x) => s + x.daily[d], 0)),
    rentals: Array.from({ length: 30 }, (_, d) => own.reduce((s, x) => s + Math.round((x.daily[d] * x.rentals30) / Math.max(1, x.views30)), 0)),
  };
  return {
    items, published, stats, revenue, daily,
    totals: {
      views: own.reduce((s, x) => s + x.views30, 0),
      rentals: own.reduce((s, x) => s + x.rentals30, 0),
      minutes: own.reduce((s, x) => s + x.minutes30, 0),
      revenue: revenue.reduce((s, r) => s + r.total, 0),
      rentalRevenue: revenue.reduce((s, r) => s + r.rental, 0),
      subscriptionRevenue: revenue.reduce((s, r) => s + r.subscription, 0),
      adsRevenue: revenue.reduce((s, r) => s + r.ads, 0),
    },
    counts: {
      total: items.length,
      published: published.length,
      pending: items.filter((i) => i.status === 'submitted' || i.status === 'in_review' || i.status === 'approved').length,
      rejected: items.filter((i) => i.status === 'rejected').length,
      drafts: items.filter((i) => i.status === 'draft').length,
    },
  };
}

/** Libellés de l'axe des 30 derniers jours (5 repères). */
export function dayLabels(now: Date): string[] {
  const f = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', timeZone: 'Africa/Lome' });
  return [29, 22, 15, 8, 0].map((d) => f.format(new Date(now.getTime() - d * 86_400_000)));
}

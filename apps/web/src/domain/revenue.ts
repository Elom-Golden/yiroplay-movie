/**
 * Estimation des revenus producteurs (Q26).
 * Les règles sont fictives et les résultats toujours marqués « estimés » :
 * aucun engagement contractuel n'est simulé.
 */
import type { Agreement, Money, RevenueEvent, RevenueSource } from './types';

const MODEL_FOR: Record<RevenueSource, string> = {
  rental: 'rental_share',
  subscription_allocation: 'subscription_pool',
  ads: 'ad_share',
  license: 'flat_license',
};

export function producerShare(agreement: Agreement, source: RevenueSource, gross: Money): Money {
  const model = agreement.models.find((m) => m.kind === MODEL_FOR[source]);
  if (!model) return { amount: 0, currency: gross.currency };
  if (model.kind === 'flat_license') return model.amount;
  return { amount: Math.round((gross.amount * model.producerPct) / 100), currency: gross.currency };
}

/** Répartit un fonds d'abonnement au prorata des minutes regardées. */
export function allocateSubscriptionPool(pool: Money, minutesByWork: Record<string, number>): Record<string, Money> {
  const total = Object.values(minutesByWork).reduce((a, b) => a + b, 0);
  const out: Record<string, Money> = {};
  for (const [workId, min] of Object.entries(minutesByWork)) {
    out[workId] = { amount: total ? Math.round((pool.amount * min) / total) : 0, currency: pool.currency };
  }
  return out;
}

export function totalShare(events: RevenueEvent[]): Money {
  const currency = events[0]?.producerShare.currency ?? 'XOF';
  return { amount: events.reduce((s, e) => s + e.producerShare.amount, 0), currency };
}

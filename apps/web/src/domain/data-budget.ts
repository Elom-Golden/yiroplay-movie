/**
 * Budget data (lot 4) : estimer et plafonner la consommation de données mobiles (TypeScript pur).
 * 1 Mo = 1 000 000 octets, comme les forfaits des opérateurs.
 */
export const QUALITIES = ['240p', '360p', '480p', '720p', '1080p'] as const;
export type Quality = (typeof QUALITIES)[number];

/**
 * Débit moyen par qualité, son compris (bits/s) : valeur la plus haute des deux films de démonstration
 * (« AVERAGE-BANDWIDTH » des listes HLS de public/demo). À remplacer par le débit réel de chaque film.
 */
export const AVERAGE_BPS: Record<Quality, number> = { '240p': 550_355, '360p': 905_427, '480p': 1_176_055, '720p': 2_755_165, '1080p': 4_848_698 };

export const estimateBytes = (sec: number, q: Quality) => Math.round((Math.max(0, sec) * AVERAGE_BPS[q]) / 8);

/** « 370 Mo », « 3,3 Go » : deux chiffres significatifs suffisent pour une estimation. */
export function formatBytes(bytes: number): string {
  const mo = bytes / 1e6;
  if (mo >= 1000) return `${(mo / 1000).toFixed(1).replace('.', ',').replace(',0', '')} Go`;
  if (mo >= 100) return `${Math.round(mo / 10) * 10} Mo`.replace('1000 Mo', '1 Go');
  return mo > 0 && mo < 1 ? 'moins de 1 Mo' : `${Math.round(mo)} Mo`;
}

export type BudgetPeriod = 'session' | 'month';
export interface DataBudget { limitMo: number | null; period: BudgetPeriod }
export const NO_BUDGET: DataBudget = { limitMo: null, period: 'session' };
export const LIMIT_CHOICES: Record<BudgetPeriod, number[]> = { session: [100, 300, 500, 1000], month: [1000, 3000, 5000, 10_000] };

/** Meilleure qualité qui permet de finir avec les données restantes ; la plus basse si aucune ne suffit. */
export function qualityForBudget(remainingBytes: number, remainingSec: number): { quality: Quality; fits: boolean } {
  for (const quality of [...QUALITIES].reverse()) if (estimateBytes(remainingSec, quality) <= remainingBytes) return { quality, fits: true };
  return { quality: '240p', fits: false };
}

/** Clé du mois en cours, à l'heure de l'appareil : « 2026-12 ». */
export const monthKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

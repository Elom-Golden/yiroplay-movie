/**
 * Réglages de l'administration : tarifs par monnaie, pays ouverts, moyens de paiement, genres et langues.
 * SERVEUR UNIQUEMENT. Chaque valeur lue est revérifiée : une valeur absente ou invalide est remplacée
 * par celle de départ, pour qu'un réglage abîmé ne puisse jamais bloquer le site.
 */
import 'server-only';
import { cache } from 'react';
import { cacheLife, cacheTag } from 'next/cache';
import { z } from 'zod';
import { CURRENCY_IDS, DEFAULT_GRIDS, gridIssue, type PriceGrid } from '@/domain/pricing';
import { MARKET_CODES, MARKETS, METHOD_IDS, openMethods, type MarketSettings, type PaymentMethod } from '@/domain/markets';
import type { Currency, MarketCode } from '@/domain/types';
import { GENRES, LANGUAGES } from '@/data/reference';
import { db, isMissing } from './db';

export const SETTINGS_TAG = 'settings';
export const SETTINGS_MIGRATION = '0005_pays_offres_campagnes.sql';

const Price = z.number();
export const PlansSchema = z.object({ day: Price, week: Price, month: Price, year: Price });
const Grid = z.object({ plans: PlansSchema, rental: z.tuple([Price, Price, Price]) });
const MarketsValue = z.object({ closed: z.array(z.enum(MARKET_CODES)), off: z.partialRecord(z.enum(MARKET_CODES), z.array(z.enum(METHOD_IDS))) });
const Name = z.string().min(2).max(40);
const ListValue = z.object({ added: z.array(Name).max(40), hidden: z.array(Name).max(80) });
const TaxonomyValue = z.object({ genres: ListValue, languages: ListValue });

export type TaxonomyKind = keyof z.infer<typeof TaxonomyValue>;
export type TaxonomySettings = z.infer<typeof TaxonomyValue>;
export const EMPTY_TAXONOMY: TaxonomySettings = { genres: { added: [], hidden: [] }, languages: { added: [], hidden: [] } };

export interface Settings {
  grids: Record<Currency, PriceGrid>;
  /** Monnaies dont la grille a été modifiée par l'administration. */
  customized: Currency[];
  markets: MarketSettings;
  taxonomy: TaxonomySettings;
}

interface SettingRow { key: string; value: unknown }
const DEFAULTS: Settings = { grids: DEFAULT_GRIDS, customized: [], markets: { closed: [], off: {} }, taxonomy: EMPTY_TAXONOMY };

export async function getSettings(): Promise<Settings> {
  'use cache';
  cacheTag(SETTINGS_TAG);
  let rows: SettingRow[];
  try {
    rows = await db.select<SettingRow>('settings', { select: 'key,value' });
    cacheLife('hours');
  } catch (e) {
    console.warn(isMissing(e) ? `[base] migration ${SETTINGS_MIGRATION} non appliquée` : `[réglages] base indisponible : ${(e as Error).message}`);
    cacheLife('minutes'); // « seconds » empêcherait de pré-calculer les pages : la mise en ligne échouerait
    return DEFAULTS;
  }
  const value = (key: string) => rows.find((r) => r.key === key)?.value;
  const grids = { ...DEFAULT_GRIDS };
  const customized: Currency[] = [];
  for (const currency of CURRENCY_IDS) {
    const parsed = Grid.safeParse(value(`tariff:${currency}`));
    if (!parsed.success || gridIssue({ currency, ...parsed.data })) continue;
    grids[currency] = { currency, ...parsed.data };
    customized.push(currency);
  }
  return {
    grids, customized,
    markets: MarketsValue.safeParse(value('markets')).data ?? DEFAULTS.markets,
    taxonomy: TaxonomyValue.safeParse(value('taxonomy')).data ?? DEFAULTS.taxonomy,
  };
}

/** Ce qu'il faut pour vendre dans un pays : sa monnaie, ses prix et ses moyens de paiement ouverts. */
export interface Market { country: MarketCode; currency: Currency; grid: PriceGrid; methods: PaymentMethod[] }

export const marketOf = cache(async (country: MarketCode): Promise<Market> => {
  const s = await getSettings();
  const { currency } = MARKETS[country];
  return { country, currency, grid: s.grids[currency], methods: openMethods(s.markets, country) };
});

// ------------------------------------------------------------------ genres et langues
export interface TaxonomyEntry { name: string; hidden: boolean; added: boolean }
const BASE: Record<TaxonomyKind, readonly string[]> = { genres: GENRES, languages: LANGUAGES };

export function taxonomyEntries(t: TaxonomySettings, kind: TaxonomyKind): TaxonomyEntry[] {
  return [...BASE[kind].map((name) => ({ name, added: false })), ...t[kind].added.map((name) => ({ name, added: true }))]
    .map((e) => ({ ...e, hidden: t[kind].hidden.includes(e.name) }));
}

/** Genres et langues proposés aux spectateurs et aux producteurs. */
export async function taxonomy(): Promise<{ genres: string[]; languages: string[] }> {
  const { taxonomy: t } = await getSettings();
  const shown = (kind: TaxonomyKind) => taxonomyEntries(t, kind).filter((e) => !e.hidden).map((e) => e.name);
  return { genres: shown('genres'), languages: shown('languages') };
}

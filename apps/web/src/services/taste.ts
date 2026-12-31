/**
 * Goûts du spectateur et demandes de langues (« Voix du pays »). SERVEUR UNIQUEMENT.
 * Sans la migration 0006, les pages restent consultables avec des recommandations sans préférence.
 */
import 'server-only';
import { cache } from 'react';
import { cacheLife, cacheTag, io } from 'next/cache';
import type { MarketCode } from '@/domain/types';
import type { VoteKind, VoteTotal } from '@/domain/demand';
import { hasSignals, NO_TASTES, recommend, type TasteInput } from '@/domain/recommend';
import { listWorks } from './catalog';
import { db, eq, isMissing, optional } from './db';
import { readCountry, readState } from './session';

export const TASTE_MIGRATION = '0006_langues_gouts.sql';
export const DEMAND_TAG = 'demand';

interface TasteRow { user_id: string; languages: string[]; picks: string[]; less: string[]; reset_at: string | null }

/** Tout ce que l'on sait des goûts de la personne connectée ; les signaux antérieurs à une remise à zéro sont ignorés. */
export const readTastes = cache(async (): Promise<{ input: TasteInput; signedIn: boolean; chosen: boolean; signals: boolean }> => {
  const [s, country] = await Promise.all([readState(), readCountry()]);
  await io();
  const now = new Date();
  const none: TasteInput = { tastes: NO_TASTES, reactions: {}, progress: [], list: [], country, now };
  if (!s) return { input: none, signedIn: false, chosen: false, signals: false };
  const [row, reactions, progress, list] = await Promise.all([
    optional(db.one<TasteRow>('tastes', { user_id: eq(s.userId) }), null, TASTE_MIGRATION),
    optional(db.select<{ work_id: string; reaction: 'like' | 'love'; reacted_at: string }>('reactions', { user_id: eq(s.userId), select: 'work_id,reaction,reacted_at' }),
      Object.entries(s.reactions).map(([work_id, reaction]) => ({ work_id, reaction, reacted_at: now.toISOString() })), TASTE_MIGRATION),
    db.select<{ work_id: string; pct: number; updated_at: string }>('progress', { user_id: eq(s.userId), select: 'work_id,pct,updated_at' }),
    db.select<{ work_id: string; added_at: string }>('my_list', { user_id: eq(s.userId), select: 'work_id,added_at' }),
  ]);
  const since = row?.reset_at ? Date.parse(row.reset_at) : 0;
  const after = (at: string) => Date.parse(at) > since;
  const input: TasteInput = {
    tastes: row ? { languages: row.languages, picks: row.picks, less: row.less } : NO_TASTES,
    reactions: Object.fromEntries(reactions.filter((r) => after(r.reacted_at)).map((r) => [r.work_id, r.reaction])),
    progress: progress.filter((p) => after(p.updated_at)).map((p) => ({ workId: p.work_id, pct: p.pct, at: p.updated_at })),
    list: list.filter((l) => after(l.added_at)).map((l) => l.work_id),
    country, now,
  };
  return { input, signedIn: true, chosen: input.tastes.languages.length > 0 || input.tastes.picks.length > 0, signals: hasSignals(input) };
});

export async function forYou(count = 12) {
  const [works, r] = await Promise.all([listWorks(), readTastes()]);
  return { ...r, items: r.signals ? recommend(works, r.input, count) : [] };
}

// ------------------------------------------------------------------ Voix du pays
/** Totaux des votes, sans l'identité des personnes. */
export async function voteTotals(): Promise<VoteTotal[]> {
  'use cache';
  cacheTag(DEMAND_TAG);
  try {
    const rows = await db.select<VoteTotal>('language_demand');
    cacheLife('hours');
    return rows;
  } catch (e) {
    console.warn(isMissing(e) ? `[base] migration ${TASTE_MIGRATION} non appliquée` : `[demandes] base indisponible : ${(e as Error).message}`);
    cacheLife('minutes');
    return [];
  }
}

export const myVotes = cache(async (): Promise<{ work_id: string; language: string; kind: VoteKind }[]> => {
  const s = await readState();
  return s ? optional(db.select('language_votes', { user_id: eq(s.userId), select: 'work_id,language,kind' }), [], TASTE_MIGRATION) : [];
});

export const castVote = (userId: string, workId: string, language: string, kind: VoteKind, country: MarketCode) =>
  db.rpc<'ok' | 'full' | 'missing'>('vote_language', { p_user: userId, p_work: workId, p_language: language, p_kind: kind, p_country: country });

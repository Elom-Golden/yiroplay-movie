/**
 * Lecture : position enregistrée, premier lancement d'une location, journal des spots.
 * SERVEUR UNIQUEMENT. Les droits sont revérifiés à chaque appel : la page seule ne suffit pas.
 */
import 'server-only';
import { io } from 'next/cache';
import { activeRental, decideAccess, type AccessDecision } from '@/domain/access';
import { episodesOf, overallPct, watchedFraction, type PlaybackMark } from '@/domain/playback';
import { markFirstPlay } from '@/domain/rental';
import type { Work } from '@/domain/types';
import { mediaFor } from '@/data/media';
import { db, DbError, eq } from './db';
import { getWork } from './catalog';
import { currentViewer } from './session';

/** Table absente : la migration 0003 n'est pas encore appliquée. La lecture reste possible, avec la reprise en % seulement. */
const isMissing = (e: unknown) => e instanceof DbError && (e.code === 'PGRST205' || e.code === '42P01');
async function optional<T>(p: Promise<T>, fallback: T): Promise<T> {
  try {
    return await p;
  } catch (e) {
    if (!isMissing(e)) throw e;
    console.warn('[lecture] migration 0003_lecture.sql non appliquée');
    return fallback;
  }
}

export async function playbackMarks(userId: string, workId: string): Promise<PlaybackMark[]> {
  const rows = await optional(db.select<{ episode_id: string; position_sec: number; updated_at: string }>('playback', { user_id: eq(userId), work_id: eq(workId) }), []);
  return rows.map((r) => ({ episodeId: r.episode_id, positionSec: r.position_sec, updatedAt: r.updated_at }));
}

type Granted = { work: Work; userId: string; decision: Extract<AccessDecision, { kind: 'watch' }>; now: Date; rentals: Awaited<ReturnType<typeof currentViewer>>['viewer']['rentals'] };

async function authorize(workId: string): Promise<Granted | null> {
  const [work, { viewer }] = await Promise.all([getWork(workId), currentViewer()]);
  if (!work || !viewer.userId) return null;
  await io();
  const now = new Date();
  const decision = decideAccess(work, viewer, now);
  return decision.kind === 'watch' ? { work, userId: viewer.userId, decision, now, rentals: viewer.rentals } : null;
}

/** Premier lancement réel : démarre la période de 48 h d'une location (Q16). Renvoie false si l'accès est refusé. */
export async function startPlayback(workId: string): Promise<boolean> {
  const g = await authorize(workId);
  if (!g) return false;
  if (g.decision.via === 'rental') {
    const r = activeRental(g.work, g.rentals, g.now);
    const started = r && markFirstPlay(r, g.now);
    // « is.null » : deux appareils lancés en même temps ne décalent pas la période.
    if (r && started !== r) await db.update('rentals', { id: eq(r.id), first_played_at: 'is.null' }, { first_played_at: started!.firstPlayedAt });
  }
  return true;
}

export async function saveProgress(workId: string, episodeId: string, positionSec: number): Promise<boolean> {
  const g = await authorize(workId);
  if (!g) return false;
  const episodes = episodesOf(g.work);
  const index = episodes.findIndex((e) => e.id === episodeId);
  if (episodes.length ? index < 0 : episodeId !== '') return false;
  const media = mediaFor(g.work);
  const position = Math.min(Math.round(positionSec), media.durationSec);
  const pct = overallPct(watchedFraction(position, media.creditsAtSec), Math.max(0, index), Math.max(1, episodes.length));
  const updated_at = g.now.toISOString();
  await Promise.all([
    db.insert('progress', { user_id: g.userId, work_id: g.work.id, pct, updated_at }, { upsert: true, onConflict: 'user_id,work_id' }),
    optional(db.insert('playback', { user_id: g.userId, work_id: g.work.id, episode_id: episodeId, position_sec: position, updated_at }, { upsert: true, onConflict: 'user_id,work_id,episode_id' }), []),
  ]);
  return true;
}

export async function logAdEvent(workId: string, e: { spotId: string; breakKind: 'preroll' | 'midroll'; kind: 'impression' | 'complete' | 'skip' }): Promise<boolean> {
  const g = await authorize(workId);
  if (!g || !g.decision.withAds) return false; // jamais d'impression pour un abonné Premium (Q13)
  await optional(db.insert('ad_events', { spot_id: e.spotId, work_id: g.work.id, user_id: g.userId, break_kind: e.breakKind, kind: e.kind }), []);
  return true;
}

export interface AdStats { spot_id: string; impressions: number; completes: number; skips: number }
export const adStats = () => optional(db.select<AdStats>('ad_stats'), [] as AdStats[]);

/**
 * Règles de lecture : reprise, avancement, enchaînement des épisodes (TypeScript pur).
 *
 * Dans la démonstration, l'œuvre est fictive et la vidéo est un film libre plus court.
 * Les coupures publicitaires sont planifiées sur la durée de l'ŒUVRE (règles Q17), puis
 * ramenées à la durée de la vidéo : `ratio` = durée de l'œuvre ÷ durée de la vidéo.
 */
import type { Episode, Work } from './types';

/** En dessous, on repart du début : la reprise n'apporterait rien. */
export const MIN_RESUME_SEC = 5;

export interface EpisodeRef extends Episode { season: number }

/** Ligne de reprise enregistrée pour une œuvre (episodeId vide) ou un épisode. */
export interface PlaybackMark { episodeId: string; positionSec: number; updatedAt: string }

export function episodesOf(work: Pick<Work, 'seasons'>): EpisodeRef[] {
  return (work.seasons ?? []).flatMap((s) => s.episodes.map((e) => ({ ...e, season: s.number })));
}

/** Part regardée, de 0 à 1 ; 1 dès le début du générique de fin. */
export function watchedFraction(positionSec: number, creditsAtSec: number): number {
  return creditsAtSec <= 0 ? 0 : Math.min(1, Math.max(0, positionSec / creditsAtSec));
}

/** Avancement de l'œuvre entière en % : 100 uniquement quand tout (dernier épisode compris) est vu. */
export function overallPct(fraction: number, episodeIndex = 0, episodeCount = 1): number {
  const total = (episodeIndex + fraction) / Math.max(1, episodeCount);
  return total >= 1 ? 100 : Math.min(99, Math.max(1, Math.round(total * 100)));
}

export interface StartPoint { episodeIndex: number; positionSec: number }

/**
 * Où démarrer : épisode demandé, sinon le dernier regardé (ou le suivant s'il est terminé),
 * sinon l'avancement global seul (comptes de démonstration, appareils sans détail).
 */
export function startPoint(o: { episodes: EpisodeRef[]; requestedEpisodeId?: string; marks: PlaybackMark[]; pct?: number; creditsAtSec: number; fromStart?: boolean }): StartPoint {
  const n = o.episodes.length;
  const resume = (sec: number) => (o.fromStart || sec < MIN_RESUME_SEC || sec >= o.creditsAtSec ? 0 : Math.floor(sec));
  const markOf = (id: string) => o.marks.find((m) => m.episodeId === id);
  const finished = o.pct !== undefined && o.pct >= 100;

  if (!n) {
    const m = markOf('');
    return { episodeIndex: 0, positionSec: resume(m ? m.positionSec : finished ? 0 : ((o.pct ?? 0) / 100) * o.creditsAtSec) };
  }
  const asked = o.requestedEpisodeId ? o.episodes.findIndex((e) => e.id === o.requestedEpisodeId) : -1;
  if (asked >= 0) return { episodeIndex: asked, positionSec: resume(markOf(o.episodes[asked].id)?.positionSec ?? 0) };
  if (finished) return { episodeIndex: 0, positionSec: 0 };

  const last = o.marks.filter((m) => o.episodes.some((e) => e.id === m.episodeId)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
  if (last) {
    const i = o.episodes.findIndex((e) => e.id === last.episodeId);
    if (last.positionSec >= o.creditsAtSec && i + 1 < n) return { episodeIndex: i + 1, positionSec: 0 };
    return { episodeIndex: i, positionSec: resume(last.positionSec) };
  }
  const total = ((o.pct ?? 0) / 100) * n;
  const i = Math.min(n - 1, Math.floor(total));
  return { episodeIndex: i, positionSec: resume((total - i) * o.creditsAtSec) };
}

/** « 48:12 », « 1:52:00 » */
export function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(Number.isFinite(sec) ? sec : 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

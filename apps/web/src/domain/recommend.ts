/**
 * Recommandations : des règles lisibles, pas un modèle entraîné (peu d'œuvres, peu de visionnages).
 * Quatre étapes : écarter, noter, équilibrer, réserver une place à la découverte. Chaque proposition porte sa raison.
 * Le but est de proposer des films terminés et aimés, pas d'allonger le temps passé. Aucune mise en avant payée.
 */
import { isAvailableIn } from './access';
import type { CountryCode, Work } from './types';

export interface Tastes {
  /** Langues comprises ; vide : aucune préférence. */
  languages: string[];
  picks: string[];
  /** Genres dont la personne veut moins. */
  less: string[];
}
export const NO_TASTES: Tastes = { languages: [], picks: [], less: [] };

export interface TasteInput {
  tastes: Tastes;
  reactions: Record<string, 'like' | 'love'>;
  progress: { workId: string; pct: number; at: string }[];
  list: string[];
  country: CountryCode;
  now: Date;
}

export type Reason =
  | { kind: 'loved' | 'picked' | 'finished' | 'listed'; title: string }
  | { kind: 'language'; language: string }
  | { kind: 'discovery' }
  | { kind: 'popular' };
export interface Recommendation { work: Work; reason: Reason }

const FINISHED_PCT = 95;
const QUICK_EXIT_PCT = 15;
const DAY = 86_400_000;
/** Une place sur cinq pour les œuvres peu vues. */
const DISCOVERY_EVERY = 5;

interface Seed { work: Work; weight: number; kind: 'loved' | 'picked' | 'finished' | 'listed' | 'abandoned' }

function seedsOf(works: Work[], i: TasteInput): Seed[] {
  const byId = new Map(works.map((w) => [w.id, w]));
  const best = new Map<string, Seed>();
  const add = (id: string, weight: number, kind: Seed['kind']) => {
    const work = byId.get(id);
    const known = best.get(id);
    if (work && (!known || Math.abs(weight) > Math.abs(known.weight))) best.set(id, { work, weight, kind });
  };
  for (const [id, r] of Object.entries(i.reactions)) add(id, r === 'love' ? 3 : 2, 'loved');
  for (const id of i.tastes.picks) add(id, 2.5, 'picked');
  for (const p of i.progress) {
    if (p.pct >= FINISHED_PCT) add(p.workId, 1.5, 'finished');
    else if (p.pct < QUICK_EXIT_PCT && i.now.getTime() - Date.parse(p.at) > 3 * DAY) add(p.workId, -1, 'abandoned');
  }
  for (const id of i.list) add(id, 1, 'listed');
  return [...best.values()];
}

/** Ressemblance entre deux œuvres, de 0 à 1 environ : genres, puis langues africaines, pays et équipe. */
export function likeness(a: Work, b: Work): number {
  const shared = (x: string[], y: string[]) => x.filter((v) => y.includes(v)).length;
  const local = (w: Work) => w.audioLanguages.filter((l) => l !== 'Français' && l !== 'Anglais');
  const team = shared(a.credits.map((c) => c.personId), b.credits.map((c) => c.personId));
  return 0.55 * (shared(a.genres, b.genres) / Math.max(1, Math.min(a.genres.length, b.genres.length)))
    + (shared(local(a), local(b)) ? 0.2 : 0) + (a.country === b.country ? 0.1 : 0) + (team ? 0.15 : 0);
}

/** Vrai si l'œuvre se suit dans une des langues choisies, à l'oreille ou en sous-titres. */
export function understands(w: Work, languages: string[]): boolean {
  return !languages.length || [...w.audioLanguages, ...w.subtitleLanguages].some((l) => languages.includes(l));
}

/** Le spectateur a-t-il donné assez d'indications pour une sélection personnelle ? */
export function hasSignals(i: Pick<TasteInput, 'tastes' | 'reactions' | 'progress'>): boolean {
  return !!(i.tastes.languages.length || i.tastes.picks.length || Object.keys(i.reactions).length || i.progress.some((p) => p.pct >= FINISHED_PCT));
}

export function recommend(works: Work[], input: TasteInput, count = 12): Recommendation[] {
  const { tastes } = input;
  const seeds = seedsOf(works, input);
  const known = new Set([...Object.keys(input.reactions), ...tastes.picks, ...input.progress.filter((p) => p.pct >= FINISHED_PCT).map((p) => p.workId)]);

  // 1. Écarter : pays, langue incomprise, œuvre déjà terminée ou déjà jugée.
  const open = works.filter((w) => isAvailableIn(w, input.country) && understands(w, tastes.languages) && !known.has(w.id));
  const top = Math.max(1, ...open.map((w) => w.popularity));
  const obscure = [...open].sort((a, b) => a.popularity - b.popularity)[Math.floor(open.length / 2)]?.popularity ?? 0;

  // 2. Noter.
  const scored = open.map((work) => {
    const links = seeds.map((s) => ({ s, v: s.weight * likeness(work, s.work) }));
    const spoken = tastes.languages.find((l) => l !== 'Français' && l !== 'Anglais' && work.audioLanguages.includes(l));
    const best = links.filter((l) => l.v > 0).sort((a, b) => b.v - a.v)[0];
    const base = links.reduce((n, l) => n + l.v, 0) / Math.max(1, Math.sqrt(seeds.length)) + (spoken ? 0.8 : 0) + 0.4 * (work.popularity / top);
    const less = work.genres.some((g) => tastes.less.includes(g));
    const reason: Reason = best && best.v >= 0.8 && best.s.kind !== 'abandoned' ? { kind: best.s.kind, title: best.s.work.title }
      : spoken ? { kind: 'language', language: spoken } : { kind: 'popular' };
    return { work, reason, score: less ? base - 2 : base, less };
  }).sort((a, b) => b.score - a.score || a.work.id.localeCompare(b.work.id));

  // 3 et 4. Équilibrer les genres, avec une place régulière pour les œuvres peu vues.
  const out: Recommendation[] = [];
  const left = [...scored];
  const seen = new Map<string, number>();
  while (out.length < count && left.length) {
    const discovery = (out.length + 1) % DISCOVERY_EVERY === 0 ? left.find((c) => c.work.popularity <= obscure && !c.less) : undefined;
    const next = discovery ?? left.reduce((a, b) => (value(b) > value(a) ? b : a));
    left.splice(left.indexOf(next), 1);
    const main = next.work.genres[0];
    seen.set(main, (seen.get(main) ?? 0) + 1);
    out.push({ work: next.work, reason: discovery ? { kind: 'discovery' } : next.reason });
  }
  return out;
  function value(c: (typeof scored)[number]) { return c.score - 0.35 * (seen.get(c.work.genres[0]) ?? 0); }
}

// ------------------------------------------------------------------ « Ce soir »
export const MOODS = {
  rire: { label: 'Rire', genres: ['Comédie', 'Animation'] },
  emotion: { label: 'Être touché', genres: ['Drame', 'Drame familial', 'Romance'] },
  frisson: { label: 'Frissonner', genres: ['Thriller', 'Policier', 'Action'] },
  evasion: { label: 'M’évader', genres: ['Aventure', 'Fantastique et surnaturel', 'Animation', 'Fiction'] },
  apprendre: { label: 'Apprendre', genres: ['Historique', 'Société', 'Musique'] },
} as const satisfies Record<string, { label: string; genres: string[] }>;
export type Mood = keyof typeof MOODS;
export const TIMES = [30, 60, 90, 150] as const;

export interface TonightWish { minutes?: number; mood?: Mood; language?: string }
export interface TonightResult {
  picks: Recommendation[];
  /** Critère abandonné faute de propositions suffisantes ; toujours dit à l'écran. */
  relaxed: 'mood' | 'language' | null;
  total: number;
}

/** Trois propositions selon le temps, l'humeur et la langue. Le temps disponible n'est jamais dépassé. */
export function tonight(works: Work[], input: TasteInput, wish: TonightWish, page = 0): TonightResult {
  const fits = (w: Work, ignore?: 'mood' | 'language') =>
    (!wish.minutes || w.durationMin <= wish.minutes)
    && (ignore === 'mood' || !wish.mood || w.genres.some((g) => (MOODS[wish.mood!].genres as readonly string[]).includes(g)))
    && (ignore === 'language' || !wish.language || w.audioLanguages.includes(wish.language));
  // La langue demandée ce soir remplace les langues habituelles.
  const ask = wish.language ? { ...input, tastes: { ...input.tastes, languages: [wish.language] } } : input;
  const rank = (ignore?: 'mood' | 'language') => recommend(works, ignore === 'language' ? input : ask, works.length).filter((r) => fits(r.work, ignore));
  let relaxed: TonightResult['relaxed'] = null;
  let all = rank();
  if (!all.length && wish.mood) { all = rank('mood'); if (all.length) relaxed = 'mood'; }
  if (!all.length && wish.language) { all = rank('language'); if (all.length) relaxed = 'language'; }
  const pages = Math.max(1, Math.ceil(all.length / 3));
  const at = (page % pages) * 3;
  return { picks: all.slice(at, at + 3), relaxed, total: all.length };
}

/**
 * Voix du pays : langues demandées par le public pour chaque œuvre.
 * Les votes de la démonstration sont réels ; les demandes « simulées » sont déduites de façon stable de la
 * popularité fictive, comme les statistiques (src/domain/stats.ts). Les deux ne sont jamais additionnées.
 */
import { seeded } from './stats';
import type { CountryCode, Work } from './types';

export const MAX_VOTES_PER_WORK = 3;
export type VoteKind = 'audio' | 'subtitles';
export interface VoteTotal { work_id: string; language: string; kind: VoteKind; country: CountryCode; votes: number }

/** Pays où chaque langue est la plus parlée, dans l'ordre utilisé pour la simulation. */
const SPOKEN_IN: Record<string, CountryCode[]> = {
  'Éwé': ['TG', 'GH'], Mina: ['TG', 'BJ'], Yoruba: ['NG', 'BJ'], Twi: ['GH'], Wolof: ['SN'], Bambara: ['ML', 'CI', 'BF'],
  Haoussa: ['NE', 'NG'], Zoulou: ['ZA'], Français: ['CI', 'CM', 'FR'], Anglais: ['NG', 'GH', 'US'],
};

/** Langues que l'on peut demander : ni à l'audio, ni déjà en sous-titres. */
export function requestable(work: Pick<Work, 'audioLanguages' | 'subtitleLanguages' | 'freeLicence'>, languages: string[]): string[] {
  if (work.freeLicence) return []; // film libre : aucun producteur à qui transmettre la demande
  return languages.filter((l) => !work.audioLanguages.includes(l) && !work.subtitleLanguages.includes(l));
}

export interface DemandLine { workId: string; language: string; simulated: number; votes: number; audioPct: number; countries: { code: CountryCode; simulated: number }[] }

export function demandFor(work: Work, languages: string[], totals: VoteTotal[]): DemandLine[] {
  const own = totals.filter((v) => v.work_id === work.id);
  return requestable(work, languages).map((language) => {
    const rnd = seeded(`${work.id}:${language}`);
    const homes = SPOKEN_IN[language] ?? [];
    const near = homes.includes(work.country) ? 2.4 : 1;
    const simulated = homes.length ? Math.round(work.popularity * near * (0.4 + rnd())) : 0;
    const first = homes.length > 1 ? Math.round(simulated * (0.55 + rnd() * 0.2)) : simulated;
    const rest = homes.length > 1 ? Math.floor((simulated - first) / (homes.length - 1)) : 0;
    const mine = own.filter((v) => v.language === language);
    return {
      workId: work.id, language, simulated, votes: mine.reduce((n, v) => n + v.votes, 0), audioPct: Math.round(45 + rnd() * 35),
      countries: homes.map((code, i) => ({ code, simulated: i === 0 ? simulated - rest * (homes.length - 1) : rest })),
    };
  }).sort((a, b) => b.votes - a.votes || b.simulated - a.simulated);
}

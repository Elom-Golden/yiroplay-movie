import { describe, expect, it } from 'vitest';
import { WORKS } from '@/data/catalog';
import { LANGUAGES } from '@/data/reference';
import { demandFor, requestable } from './demand';
import { hasSignals, NO_TASTES, recommend, tonight, understands, type TasteInput } from './recommend';

const now = new Date('2026-12-31T12:00:00Z');
const base: TasteInput = { tastes: NO_TASTES, reactions: {}, progress: [], list: [], country: 'TG', now };
const old = '2026-12-01T00:00:00Z';
const ids = (r: { work: { id: string } }[]) => r.map((x) => x.work.id);

describe('recommandations', () => {
  it('écarte le pays, la langue incomprise, le film terminé et le film déjà jugé', () => {
    const finished = WORKS[0].id, liked = WORKS[1].id;
    const r = recommend(WORKS, { ...base, tastes: { ...NO_TASTES, languages: ['Zoulou'] }, reactions: { [liked]: 'like' }, progress: [{ workId: finished, pct: 100, at: old }] }, 99);
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((x) => understands(x.work, ['Zoulou']) && (x.work.territories.includes('WORLD') || x.work.territories.includes('TG')))).toBe(true);
    expect(ids(r)).not.toContain(finished);
    expect(ids(r)).not.toContain(liked);
  });
  it('explique par l’œuvre aimée et rapproche les genres', () => {
    const loved = WORKS.find((w) => w.genres[0] === 'Comédie')!;
    const r = recommend(WORKS, { ...base, reactions: { [loved.id]: 'love' } }, 4);
    expect(r[0].reason).toEqual({ kind: 'loved', title: loved.title });
    expect(r.filter((x) => x.work.genres.includes('Comédie')).length).toBeGreaterThanOrEqual(2);
  });
  it('« Moins de ce genre » relègue le genre', () => {
    const loved = WORKS.find((w) => w.genres[0] === 'Comédie')!;
    const r = recommend(WORKS, { ...base, reactions: { [loved.id]: 'love' }, tastes: { ...NO_TASTES, less: ['Comédie'] } }, 10);
    expect(r.some((x) => x.work.genres.includes('Comédie'))).toBe(false);
  });
  it('réserve une place sur cinq à la découverte, sans doublon, et varie les genres', () => {
    const r = recommend(WORKS, { ...base, tastes: { ...NO_TASTES, languages: ['Français'] } }, 10);
    expect(r[4].reason.kind).toBe('discovery');
    expect(r[9].reason.kind).toBe('discovery');
    expect(new Set(ids(r)).size).toBe(10);
    expect(new Set(r.map((x) => x.work.genres[0])).size).toBeGreaterThanOrEqual(4);
  });
  it('un abandon rapide ne sert jamais de raison', () => {
    const w = WORKS[5];
    const r = recommend(WORKS, { ...base, progress: [{ workId: w.id, pct: 4, at: old }] }, 60);
    expect(r.some((x) => 'title' in x.reason)).toBe(false);
  });
  it('sans indication, pas de sélection personnelle', () => {
    expect(hasSignals(base)).toBe(false);
    expect(hasSignals({ ...base, tastes: { ...NO_TASTES, languages: ['Éwé'] } })).toBe(true);
  });
});

describe('Ce soir', () => {
  it('respecte le temps, l’humeur et la langue', () => {
    const r = tonight(WORKS, base, { minutes: 90, mood: 'rire' });
    expect(r.relaxed).toBeNull();
    expect(r.picks.length).toBeGreaterThan(0);
    expect(r.picks.every((p) => p.work.durationMin <= 90)).toBe(true);
  });
  it('ne dépasse jamais le temps, même en élargissant, et le dit', () => {
    for (const language of LANGUAGES) for (const mood of ['rire', 'emotion', 'frisson', 'evasion', 'apprendre'] as const) {
      const r = tonight(WORKS, base, { minutes: 60, mood, language });
      expect(r.picks.every((p) => p.work.durationMin <= 60)).toBe(true);
      if (!r.relaxed) expect(r.picks.every((p) => p.work.audioLanguages.includes(language))).toBe(true);
    }
  });
  it('« Trois autres » donne d’autres œuvres puis revient au début', () => {
    const a = tonight(WORKS, base, {}, 0), b = tonight(WORKS, base, {}, 1);
    expect(ids(a.picks).some((x) => ids(b.picks).includes(x))).toBe(false);
    expect(ids(tonight(WORKS, base, {}, Math.ceil(a.total / 3)).picks)).toEqual(ids(a.picks));
  });
});

describe('Voix du pays', () => {
  it('ne propose que des langues absentes', () => {
    for (const w of WORKS) expect(requestable(w, [...LANGUAGES]).some((l) => w.audioLanguages.includes(l) || w.subtitleLanguages.includes(l))).toBe(false);
  });
  it('sépare votes et demandes simulées, avec des pays qui font le total', () => {
    const w = WORKS.find((x) => requestable(x, [...LANGUAGES]).includes('Éwé'))!;
    const l = demandFor(w, [...LANGUAGES], [{ work_id: w.id, language: 'Éwé', kind: 'audio', country: 'TG', votes: 2 }]);
    expect(l[0]).toMatchObject({ language: 'Éwé', votes: 2 });
    for (const x of l) expect(x.countries.reduce((n, c) => n + c.simulated, 0)).toBe(x.simulated);
  });
});

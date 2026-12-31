import { describe, expect, it } from 'vitest';
import { dueBreak, needsPreroll, pickSpots, planAdBreaks } from './ads';
import { episodesOf, formatClock, overallPct, startPoint, watchedFraction, type PlaybackMark } from './playback';
import { AD_SPOTS, DEMO_FILMS, mediaFor } from '@/data/media';
import { existsSync } from 'node:fs';
import { PEOPLE, PRODUCERS, WORKS } from '@/data/catalog';

const ep = (n: number) => ({ id: `s1e${n}`, number: n, title: `É${n}`, durationMin: 50, synopsis: '' });
const episodes = episodesOf({ seasons: [{ number: 1, episodes: [ep(1), ep(2)] }, { number: 2, episodes: [{ ...ep(1), id: 's2e1' }] }] });
const mark = (episodeId: string, positionSec: number, updatedAt = '2026-12-30T10:00:00Z'): PlaybackMark => ({ episodeId, positionSec, updatedAt });
const base = { marks: [] as PlaybackMark[], creditsAtSec: 700 };

describe('reprise de lecture', () => {
  it('film : position exacte, sinon pourcentage, sinon début', () => {
    expect(startPoint({ ...base, episodes: [], marks: [mark('', 312)], pct: 10 }).positionSec).toBe(312);
    expect(startPoint({ ...base, episodes: [], pct: 40 }).positionSec).toBe(280);
    expect(startPoint({ ...base, episodes: [] }).positionSec).toBe(0);
  });
  it('film terminé, à peine commencé ou « au début » : repart de zéro', () => {
    expect(startPoint({ ...base, episodes: [], marks: [mark('', 720)], pct: 100 }).positionSec).toBe(0);
    expect(startPoint({ ...base, episodes: [], pct: 100 }).positionSec).toBe(0);
    expect(startPoint({ ...base, episodes: [], marks: [mark('', 3)] }).positionSec).toBe(0);
    expect(startPoint({ ...base, episodes: [], marks: [mark('', 312)], fromStart: true }).positionSec).toBe(0);
  });
  it('série : dernier épisode regardé, ou le suivant s’il est terminé, même en changeant de saison', () => {
    const marks = [mark('s1e1', 720, '2026-12-28T10:00:00Z'), mark('s1e2', 200, '2026-12-29T10:00:00Z')];
    expect(startPoint({ ...base, episodes, marks })).toEqual({ episodeIndex: 1, positionSec: 200 });
    expect(startPoint({ ...base, episodes, marks: [mark('s1e2', 700)] })).toEqual({ episodeIndex: 2, positionSec: 0 });
  });
  it('série : épisode demandé prioritaire, identifiant inconnu ignoré', () => {
    expect(startPoint({ ...base, episodes, marks: [mark('s1e1', 100), mark('s1e2', 200)], requestedEpisodeId: 's1e1' })).toEqual({ episodeIndex: 0, positionSec: 100 });
    expect(startPoint({ ...base, episodes, marks: [mark('s1e2', 200)], requestedEpisodeId: 'nimporte' }).episodeIndex).toBe(1);
  });
  it('série : un avancement global seul donne l’épisode et la position ; série finie, retour au premier', () => {
    expect(startPoint({ ...base, episodes, pct: 50 })).toEqual({ episodeIndex: 1, positionSec: 350 });
    expect(startPoint({ ...base, episodes, marks: [mark('s2e1', 700)], pct: 100 })).toEqual({ episodeIndex: 0, positionSec: 0 });
  });
  it('avancement : 100 % seulement à la toute fin', () => {
    expect(overallPct(watchedFraction(720, 700))).toBe(100);
    expect(overallPct(1, 0, 3)).toBe(33);
    expect(overallPct(1, 2, 3)).toBe(100);
    expect(overallPct(0.999)).toBe(99);
    expect(overallPct(0)).toBe(1);
  });
  it('horloge', () => {
    expect([formatClock(0), formatClock(2892), formatClock(6720), formatClock(NaN)]).toEqual(['0:00', '48:12', '1:52:00', '0:00']);
  });
});

describe('publicité dans le lecteur (Q17)', () => {
  const D = 112 * 60;
  const b = planAdBreaks(D);
  it('aucune coupure dans les 5 dernières minutes, même après un saut', () => {
    expect(dueBreak(b, D - 200, new Set([0]), null, D)).toBeNull();
    expect(dueBreak(b, D - 400, new Set([0]), null, D)?.atSec).toBe(3600);
  });
  it('une coupure retardée par une reprise se joue après 3 minutes', () => {
    expect(dueBreak(b, 1300, new Set([0]), 1190, D)).toBeNull();
    expect(dueBreak(b, 1371, new Set([0]), 1190, D)?.atSec).toBe(1200);
  });
  it('épisodes : une pré-roll par tranche de 30 minutes', () => {
    const now = 10_000_000;
    expect(needsPreroll({ isEpisode: true, lastPrerollAt: now - 29 * 60_000, now })).toBe(false);
    expect(needsPreroll({ isEpisode: true, lastPrerollAt: now - 30 * 60_000, now })).toBe(true);
    expect(needsPreroll({ isEpisode: false, lastPrerollAt: now - 1000, now })).toBe(true);
  });
  it('30 secondes au maximum par coupure, quelle que soit la rotation', () => {
    for (const brk of b) for (let turn = 0; turn < 6; turn++) {
      const spots = pickSpots(AD_SPOTS, brk, D, turn);
      expect(spots.length).toBe(brk.kind === 'preroll' ? 2 : 1);
      expect(spots.reduce((s, x) => s + x.durationSec, 0)).toBeLessThanOrEqual(30);
    }
  });
});

describe('vidéos de démonstration (Q31)', () => {
  it('toutes créditées, et rien de cru pour les œuvres tous publics', () => {
    for (const f of Object.values(DEMO_FILMS)) expect(f.credit).toContain('Blender Foundation');
    for (const w of WORKS.filter((x) => !x.freeLicence && (x.ageRating === 'TP' || x.ageRating === '10+'))) expect(mediaFor(w).id).toBe('sintel');
  });
  it('films libres : leur propre vidéo, leurs auteurs, leur licence et leurs fichiers', () => {
    const libres = WORKS.filter((w) => w.freeLicence);
    expect(libres.length).toBeGreaterThan(0);
    for (const w of libres) {
      const m = mediaFor(w);
      expect([m.title, m.source, m.credit]).toEqual([w.title, 'film_libre', w.freeLicence!.credit]);
      expect(m.licence).toMatch(/^CC BY( \d\.\d)?$/);
      expect(m.creditsAtSec).toBeLessThan(m.durationSec);
      expect(w.access).toBe('free');
      expect(w.credits.every((c) => PEOPLE.some((p) => p.id === c.personId)) && PRODUCERS.some((p) => p.id === w.producerId)).toBe(true);
      for (const f of [m.src, w.poster!.portrait, w.poster!.landscape]) expect(existsSync(`public${f}`), f).toBe(true);
    }
    expect(new Set(WORKS.map((w) => w.slug)).size).toBe(WORKS.length);
  });
});

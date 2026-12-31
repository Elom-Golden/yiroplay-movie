import { describe, expect, it } from 'vitest';
import { isComplete, slugify, SubmissionDraftSchema, submissionIssues, submissionToWork, type SubmissionData } from './submission';
import { canTransition, transition, TransitionError } from './production';
import { DEMO_SUBSCRIPTION_POOL, estimateRevenue, seeded, workStats } from './stats';
import { rentalTermsForPrice } from './pricing';

const complete: SubmissionData = SubmissionDraftSchema.parse({
  title: 'Les Gardiens du Mono', type: 'film', synopsis: 'Une garde forestière et un pêcheur protègent une réserve menacée par un barrage.',
  genres: ['Drame'], country: 'TG', year: 2026, ageRating: 'TP', durationMin: 95, director: 'Akpéné Lawson', cast: ['Sena Amegee'],
  audioLanguages: ['Français', 'Mina'], subtitleLanguages: ['Anglais'], videoReceived: true, trailerSec: 120, territories: ['WORLD'],
  access: 'premium_or_rental', rentalTier: 1000, rightsDeclared: true,
});

describe('soumission d’une œuvre', () => {
  it('un brouillon n’exige que le titre', () => {
    expect(SubmissionDraftSchema.safeParse({ title: 'Sur la route de Kpalimé' }).success).toBe(true);
    expect(SubmissionDraftSchema.safeParse({ title: '  ' }).success).toBe(false);
  });

  it('une fiche complète peut être soumise', () => {
    expect(submissionIssues(complete)).toEqual({});
    expect(isComplete(complete)).toBe(true);
  });

  it('signale chaque manque en français, champ par champ', () => {
    const d = SubmissionDraftSchema.parse({ title: 'X', access: 'rental' });
    const issues = submissionIssues(d);
    expect(Object.keys(issues).sort()).toEqual(['audioLanguages', 'director', 'durationMin', 'genres', 'rentalTier', 'rightsDeclared', 'synopsis', 'trailerSec', 'videoReceived']);
    expect(issues.rightsDeclared).toMatch(/droits/);
  });

  it('refuse une bande-annonce de plus de 3 minutes', () => {
    expect(submissionIssues({ ...complete, trailerSec: 250 }).trailerSec).toMatch(/3 minutes/);
  });

  it('exige des épisodes titrés et minutés pour une série', () => {
    const serie = { ...complete, type: 'serie' as const, seasons: [{ episodes: [{ title: 'La crue', durationMin: 0 }] }] };
    expect(submissionIssues(serie).episodes).toBeDefined();
    expect(submissionIssues({ ...serie, seasons: [{ episodes: [{ title: 'La crue', durationMin: 42 }] }] }).episodes).toBeUndefined();
  });

  it('limite les genres à deux', () => {
    expect(SubmissionDraftSchema.safeParse({ ...complete, genres: ['Drame', 'Action', 'Comédie'] }).success).toBe(false);
  });

  it('produit des adresses lisibles', () => {
    expect(slugify('Lumière d’Aného')).toBe('lumiere-d-aneho');
    expect(slugify('Saint-Louis, dernier train')).toBe('saint-louis-dernier-train');
  });

  it('transforme une production publiée en œuvre du catalogue', () => {
    const { work, people } = submissionToWork({ id: 'x', slug: 'les-gardiens-du-mono', producerId: 'lagune-films', publishedAt: '2026-12-21T10:00:00Z', data: complete });
    expect(work.status).toBe('published');
    expect(work.labels).toContain('nouveaute');
    expect(work.rental?.price.amount).toBe(1000);
    expect(people.map((p) => p.name)).toEqual(['Akpéné Lawson', 'Sena Amegee']);
    expect(work.creditNames?.[work.credits[0].personId]).toBe('Akpéné Lawson');
    expect(submissionToWork({ id: 'y', slug: 'z', producerId: 'p', publishedAt: '', data: { ...complete, access: 'premium' } }).work.rental).toBeUndefined();
  });
});

describe('validation par l’administration', () => {
  const admin = { id: 'a', role: 'admin' as const };
  it('un producteur ne peut ni approuver ni publier', () => {
    expect(canTransition('in_review', 'approved', 'producer')).toBe(false);
    expect(canTransition('approved', 'published', 'producer')).toBe(false);
  });
  it('un refus exige un motif', () => {
    expect(() => transition('in_review', 'rejected', admin, new Date())).toThrow(TransitionError);
    expect(transition('in_review', 'rejected', admin, new Date(), 'Bande-annonce trop longue').reason).toBe('Bande-annonce trop longue');
  });
  it('une production refusée peut être corrigée puis resoumise par le producteur', () => {
    expect(canTransition('rejected', 'submitted', 'producer')).toBe(true);
  });
});

describe('statistiques simulées et revenus estimés', () => {
  const work = { id: 'bobines', popularity: 120, access: 'rental' as const, durationMin: 98, country: 'TG' as const, rental: rentalTermsForPrice(1000) };
  it('sont déterministes (mêmes chiffres à chaque affichage)', () => {
    expect(workStats(work)).toEqual(workStats(work));
    expect(seeded('a')()).toBe(seeded('a')());
  });
  it('restent cohérentes', () => {
    const s = workStats(work);
    expect(s.daily).toHaveLength(30);
    expect(s.daily.reduce((a, b) => a + b, 0)).toBe(s.views30);
    expect(s.rentals30).toBeGreaterThan(0);
    expect(s.topCountries.reduce((a, c) => a + c.pct, 0)).toBe(100);
    expect(workStats({ ...work, access: 'free' }).rentals30).toBe(0);
  });
  it('appliquent les parts fictives (60 % des locations, fonds Premium au prorata)', () => {
    const premium = { ...work, id: 'p', access: 'premium' as const, rental: undefined };
    const stats = new Map([[work.id, workStats(work)], [premium.id, workStats(premium)]]);
    const minutes = stats.get('p')!.minutes30;
    const [r, p] = estimateRevenue([work, premium], stats, minutes * 2);
    expect(r.rental).toBe(Math.round(stats.get(work.id)!.rentals30 * 1000 * 0.6));
    expect(r.subscription).toBe(0);
    expect(p.subscription).toBe(Math.round(DEMO_SUBSCRIPTION_POOL / 2));
    expect(p.total).toBe(p.rental + p.subscription + p.ads);
  });
});

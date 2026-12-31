import { describe, expect, it } from 'vitest';
import { decideAccess, type Viewer } from './access';
import { formatRemaining, markFirstPlay, rentalPrice, rentalState } from './rental';
import { dueBreak, planAdBreaks } from './ads';
import { defaultRentalTerms, formatMoney } from './pricing';
import { canTransition, transition, TransitionError } from './production';
import { allocateSubscriptionPool, producerShare } from './revenue';
import type { Rental, Subscription, Work } from './types';

const NOW = new Date('2026-12-21T12:00:00Z');
const work = (over: Partial<Work>): Work => ({
  id: 'w1', slug: 'w1', title: 'Test', type: 'film', format: 'long', labels: [], genres: ['Drame'], country: 'TG', year: 2026,
  durationMin: 100, synopsis: '', audioLanguages: ['Éwé'], subtitleLanguages: ['Français'], ageRating: '13+', access: 'free',
  rental: defaultRentalTerms('recent'), territories: ['TG', 'GH'], credits: [], producerId: 'p1', palette: ['#fff', '#888', '#000'],
  artStyle: 'sun', popularity: 1, publishedAt: '2026-01-01T00:00:00Z', status: 'published', ...over,
});
const sub: Subscription = { userId: 'u1', plan: 'month', startedAt: '2026-12-01T00:00:00Z', endsAt: '2026-12-31T00:00:00Z' };
const rental = (over: Partial<Rental> = {}): Rental => ({
  id: 'r1', userId: 'u1', workId: 'w1', rentedAt: '2026-12-20T12:00:00Z', terms: defaultRentalTerms('recent'), pricePaid: { amount: 1000, currency: 'XOF' }, ...over,
});
const viewer = (over: Partial<Viewer> = {}): Viewer => ({ userId: 'u1', subscription: null, rentals: [], country: 'TG', ...over });

describe('matrice d’accès (Q11–Q13)', () => {
  it('visiteur : inscription requise pour regarder', () => {
    expect(decideAccess(work({}), viewer({ userId: null }), NOW)).toEqual({ kind: 'sign_up' });
  });
  it('gratuit : avec publicité pour un compte gratuit, sans pour Premium', () => {
    expect(decideAccess(work({ access: 'free' }), viewer(), NOW)).toEqual({ kind: 'watch', withAds: true, via: 'free' });
    expect(decideAccess(work({ access: 'free' }), viewer({ subscription: sub }), NOW)).toEqual({ kind: 'watch', withAds: false, via: 'premium' });
  });
  it('Premium : abonnement requis', () => {
    expect(decideAccess(work({ access: 'premium' }), viewer(), NOW).kind).toBe('subscribe');
    expect(decideAccess(work({ access: 'premium' }), viewer({ subscription: sub }), NOW).kind).toBe('watch');
  });
  it('abonnement expiré = pas Premium', () => {
    const old = { ...sub, endsAt: '2026-12-10T00:00:00Z' };
    expect(decideAccess(work({ access: 'premium' }), viewer({ subscription: old }), NOW).kind).toBe('subscribe');
  });
  it('location uniquement : Premium ne suffit pas', () => {
    expect(decideAccess(work({ access: 'rental' }), viewer({ subscription: sub }), NOW).kind).toBe('rent');
    expect(decideAccess(work({ access: 'rental' }), viewer({ rentals: [rental()] }), NOW)).toEqual({ kind: 'watch', withAds: false, via: 'rental' });
  });
  it('Premium ou location', () => {
    expect(decideAccess(work({ access: 'premium_or_rental' }), viewer(), NOW).kind).toBe('subscribe_or_rent');
    expect(decideAccess(work({ access: 'premium_or_rental' }), viewer({ subscription: sub }), NOW).kind).toBe('watch');
  });
  it('territoire prioritaire (Q29), même pour un visiteur', () => {
    expect(decideAccess(work({}), viewer({ country: 'SN' }), NOW).kind).toBe('unavailable_in_country');
    expect(decideAccess(work({ territories: ['WORLD'] }), viewer({ country: 'SN', userId: null }), NOW).kind).toBe('sign_up');
  });
});

describe('location (Q14, Q16)', () => {
  it('30 jours pour commencer', () => {
    expect(rentalState(rental(), NOW).phase).toBe('not_started');
    expect(rentalState(rental({ rentedAt: '2026-11-01T00:00:00Z' }), NOW).phase).toBe('expired');
  });
  it('48 h après le premier lancement', () => {
    const r = markFirstPlay(rental(), new Date('2026-12-21T10:00:00Z'));
    expect(rentalState(r, NOW).phase).toBe('watching');
    expect(formatRemaining(rentalState(r, NOW).msLeft)).toBe('46 h 00 min');
    expect(rentalState(r, new Date('2026-12-23T10:00:01Z')).phase).toBe('expired');
  });
  it('le premier lancement n’est enregistré qu’une fois', () => {
    const a = markFirstPlay(rental(), NOW);
    expect(markFirstPlay(a, new Date('2026-12-22T00:00:00Z')).firstPlayedAt).toBe(a.firstPlayedAt);
  });
  it('réduction Premium de 20 %', () => {
    const t = defaultRentalTerms('recent');
    expect(rentalPrice(t, false).amount).toBe(1000);
    expect(rentalPrice(t, true).amount).toBe(800);
    expect(formatMoney(rentalPrice(t, true))).toBe('800\u00a0FCFA');
    expect(formatMoney({ amount: 15000, currency: 'XOF' })).toBe('15\u00a0000\u00a0FCFA');
  });
});

describe('publicité (Q17)', () => {
  it('court-métrage : pré-roll seulement', () => {
    expect(planAdBreaks(14 * 60)).toEqual([{ atSec: 0, kind: 'preroll' }]);
  });
  it('épisode de 40 min : une coupure au milieu', () => {
    expect(planAdBreaks(40 * 60).map((b) => b.atSec)).toEqual([0, 1200]);
  });
  it('film de 1 h 52 : coupures toutes les 20 min, 3 au maximum, jamais dans les 5 dernières minutes', () => {
    const b = planAdBreaks(112 * 60);
    expect(b.filter((x) => x.kind === 'midroll').length).toBe(3);
    expect(Math.max(...b.map((x) => x.atSec))).toBeLessThan(107 * 60);
  });
  it('recalage sur un point de montage proche', () => {
    expect(planAdBreaks(40 * 60, [1290]).map((b) => b.atSec)).toEqual([0, 1290]);
  });
  it('pas de coupure juste après une reprise ; une seule après un saut', () => {
    const b = planAdBreaks(112 * 60);
    expect(dueBreak(b, 1300, new Set([0]), 1250)).toBeNull();
    expect(dueBreak(b, 3700, new Set([0]), null)?.atSec).toBe(3600);
  });
});

describe('statuts de production (Q27)', () => {
  const admin = { id: 'a', role: 'admin' as const };
  const prod = { id: 'p', role: 'producer' as const };
  it('le producteur soumet, l’administration examine et décide', () => {
    expect(canTransition('draft', 'submitted', 'producer')).toBe(true);
    expect(canTransition('draft', 'published', 'producer')).toBe(false);
    expect(canTransition('in_review', 'approved', 'admin')).toBe(true);
  });
  it('un refus exige un motif', () => {
    expect(() => transition('in_review', 'rejected', admin, NOW)).toThrow(TransitionError);
    expect(transition('in_review', 'rejected', admin, NOW, 'Bande-annonce trop longue').reason).toBe('Bande-annonce trop longue');
  });
  it('une production refusée peut être resoumise', () => {
    expect(transition('rejected', 'submitted', prod, NOW).to).toBe('submitted');
  });
});

describe('revenus estimés (Q26)', () => {
  const ag = { id: 'a', producerId: 'p', workIds: 'all' as const, territories: ['TG' as const], validFrom: '2026-01-01', models: [{ kind: 'rental_share' as const, producerPct: 70 }] };
  it('part producteur sur les locations', () => {
    expect(producerShare(ag, 'rental', { amount: 1000, currency: 'XOF' }).amount).toBe(700);
    expect(producerShare(ag, 'ads', { amount: 1000, currency: 'XOF' }).amount).toBe(0);
  });
  it('fonds d’abonnement au prorata des minutes', () => {
    const r = allocateSubscriptionPool({ amount: 1000, currency: 'XOF' }, { a: 30, b: 10 });
    expect(r.a.amount).toBe(750);
    expect(r.b.amount).toBe(250);
  });
});

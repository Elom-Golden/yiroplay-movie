import { describe, expect, it } from 'vitest';
import { WORKS } from '@/data/catalog';
import { estimateBytes, formatBytes, monthKey, qualityForBudget } from './data-budget';
import { extendedEnd, giftShareText, quote, type Buyer } from './payment';
import { isMobileNumber } from './markets';
import { DEFAULT_GRIDS, planName, planPrice } from './pricing';
import { rentalReminder, subscriptionReminder } from './reminders';
import type { Rental, Subscription } from './types';

const XOF = DEFAULT_GRIDS.XOF;
const now = new Date('2026-12-30T12:00:00Z');
const work = (id: string) => WORKS.find((w) => w.id === id)!;
const sub = (plan: Subscription['plan'], endsAt: string): Subscription => ({ userId: 'u', plan, startedAt: '2026-12-01T00:00:00Z', endsAt });
const rental = (workId: string, rentedAt: string, firstPlayedAt?: string): Rental => ({ id: 'r', userId: 'u', workId, rentedAt, firstPlayedAt, terms: work('nko').rental!, pricePaid: { amount: 1000, currency: 'XOF' } });
const free: Buyer = { subscription: null, rentals: [], country: 'TG' };
const premium: Buyer = { ...free, subscription: sub('month', '2027-01-20T00:00:00Z') };

describe('devis', () => {
  it('formules : prix de la grille, pass 24 h compris', () => {
    for (const plan of ['day', 'week', 'month', 'year'] as const) expect(quote({ kind: 'subscription', plan }, free, now, XOF)).toMatchObject({ ok: true, amount: planPrice(XOF, plan) });
    expect(planName('day')).toBe('Pass 24 h');
  });
  it('pass 24 h inutile pour un abonné, mais on peut l’offrir ou le prolonger', () => {
    expect(quote({ kind: 'subscription', plan: 'day' }, premium, now, XOF)).toEqual({ ok: false, reason: 'already_premium' });
    expect(quote({ kind: 'gift_pass', plan: 'day' }, premium, now, XOF).ok).toBe(true);
    expect(quote({ kind: 'subscription', plan: 'day' }, { ...free, subscription: sub('day', '2026-12-30T20:00:00Z') }, now, XOF).ok).toBe(true);
  });
  it('location : −20 % pour Premium, y compris pour offrir', () => {
    const base = work('nko').rental!.price.amount;
    expect(quote({ kind: 'rental', work: work('nko') }, free, now, XOF)).toMatchObject({ amount: { amount: base }, discountPct: 0 });
    expect(quote({ kind: 'gift_rental', work: work('nko') }, premium, now, XOF)).toMatchObject({ amount: { amount: base * 0.8 }, discountPct: 20 });
  });
  it('location refusée : déjà louée, incluse, non louable, hors territoire', () => {
    const rentals = [rental('nko', '2026-12-29T12:00:00Z')];
    expect(quote({ kind: 'rental', work: work('nko') }, { ...free, rentals }, now, XOF)).toEqual({ ok: false, reason: 'already_rented' });
    expect(quote({ kind: 'gift_rental', work: work('nko') }, { ...free, rentals }, now, XOF).ok).toBe(true);
    expect(quote({ kind: 'rental', work: work('ancetres') }, premium, now, XOF)).toEqual({ ok: false, reason: 'included' });
    expect(quote({ kind: 'rental', work: work('kumasi') }, free, now, XOF)).toEqual({ ok: false, reason: 'not_rentable' });
    expect(quote({ kind: 'rental', work: work('soweto') }, { ...free, country: 'SN' }, now, XOF)).toEqual({ ok: false, reason: 'not_in_country' });
  });
  it('une location expirée peut être reprise', () => {
    expect(quote({ kind: 'rental', work: work('nko') }, { ...free, rentals: [rental('nko', '2026-12-01T12:00:00Z', '2026-12-02T12:00:00Z')] }, now, XOF).ok).toBe(true);
  });
});

describe('abonnement', () => {
  it('prolonge à la suite de la période en cours, ou à partir d’aujourd’hui', () => {
    expect(extendedEnd(premium.subscription, 'week', now).toISOString()).toBe('2027-01-27T00:00:00.000Z');
    expect(extendedEnd(null, 'day', now).toISOString()).toBe('2026-12-31T12:00:00.000Z');
    expect(extendedEnd(sub('month', '2026-12-10T00:00:00Z'), 'day', now).toISOString()).toBe('2026-12-31T12:00:00.000Z');
  });
  it('rappelle 3 jours avant la fin (6 h pour un pass), puis signale la fin pendant une semaine', () => {
    expect(subscriptionReminder(sub('month', '2027-01-05T12:00:00Z'), now)).toBeNull();
    expect(subscriptionReminder(sub('month', '2027-01-01T12:00:00Z'), now)).toMatchObject({ ended: false, body: expect.stringContaining('2 j 0 h') });
    expect(subscriptionReminder(sub('day', '2026-12-30T22:00:00Z'), now)).toBeNull();
    expect(subscriptionReminder(sub('day', '2026-12-30T16:00:00Z'), now)?.title).toMatch(/pass 24 h/);
    expect(subscriptionReminder(sub('month', '2026-12-28T12:00:00Z'), now)?.ended).toBe(true);
    expect(subscriptionReminder(sub('month', '2026-12-01T12:00:00Z'), now)).toBeNull();
  });
  it('rappelle une location à commencer ou à finir', () => {
    expect(rentalReminder(rental('nko', '2026-12-29T12:00:00Z'), 'X', now)).toBeNull();
    expect(rentalReminder(rental('nko', '2026-12-02T12:00:00Z'), 'X', now)?.title).toBe('Location à commencer');
    expect(rentalReminder(rental('nko', '2026-12-20T12:00:00Z', '2026-12-28T18:00:00Z'), 'X', now)?.body).toContain('6 h 00 min');
    expect(rentalReminder(rental('nko', '2026-12-20T12:00:00Z', '2026-12-28T10:00:00Z'), 'X', now)).toBeNull();
  });
});

describe('saisie et partage', () => {
  it('numéro togolais', () => {
    for (const ok of ['90 12 34 56', '+228 70123456', '0022890123456']) expect(isMobileNumber('TG', ok)).toBe(true);
    for (const ko of ['12345678', '9012345', '90 12 34 567', '']) expect(isMobileNumber('TG', ko)).toBe(false);
  });
  it('message du cadeau : le mot facultatif ne laisse pas de ligne vide', () => {
    expect(giftShareText({ giver: 'Kofi', what: 'un film', url: 'https://x/1' }).split('\n')).toHaveLength(2);
  });
});

describe('budget data', () => {
  it('estime la consommation d’un film de 90 minutes', () => {
    expect(formatBytes(estimateBytes(5400, '240p'))).toBe('370 Mo');
    expect(formatBytes(estimateBytes(5400, '360p'))).toBe('610 Mo');
    expect(formatBytes(estimateBytes(5400, '1080p'))).toBe('3,3 Go');
    expect(formatBytes(998e6)).toBe('1 Go');
    expect(formatBytes(0)).toBe('0 Mo');
  });
  it('choisit la meilleure qualité qui tient dans le budget', () => {
    expect(qualityForBudget(650e6, 5400)).toEqual({ quality: '360p', fits: true });
    expect(qualityForBudget(5e9, 5400)).toEqual({ quality: '1080p', fits: true });
    expect(qualityForBudget(100e6, 5400)).toEqual({ quality: '240p', fits: false });
  });
  it('clé de mois', () => expect(monthKey(new Date(2027, 0, 3))).toBe('2027-01'));
});

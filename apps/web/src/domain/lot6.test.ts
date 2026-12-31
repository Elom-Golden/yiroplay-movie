import { describe, expect, it } from 'vitest';
import { WORKS } from '@/data/catalog';
import { COUNTRIES } from '@/data/reference';
import { pickSpots } from './ads';
import { campaignState, rotation, type Campaign } from './campaigns';
import { HOME_MARKET, isMobileNumber, isOpen, MARKET_CODES, MARKETS, METHODS, openMethods } from './markets';
import { quote, type Buyer } from './payment';
import { CURRENCIES, CURRENCY_IDS, DEFAULT_GRIDS, defaultRentalTerms, formatMoney, gridIssue, planNote } from './pricing';

const now = new Date('2027-01-15T12:00:00Z');
const nko = { ...WORKS.find((w) => w.id === 'nko')!, rental: defaultRentalTerms('recent') }; // palier 1 000 FCFA
const buyer = (premium: boolean): Buyer => ({ rentals: [], country: 'FR', subscription: premium ? { userId: 'u', plan: 'month', startedAt: '2027-01-01T00:00:00Z', endsAt: '2027-02-01T00:00:00Z' } : null });

describe('pays', () => {
  it('chaque pays a un nom, une grille et au moins deux moyens ; un numéro d’exemple valide là où il en faut un', () => {
    expect(new Set(MARKET_CODES).size).toBe(Object.keys(MARKETS).length);
    for (const c of MARKET_CODES) {
      const { currency, methods, phone } = MARKETS[c];
      expect(COUNTRIES[c].name).toBeTruthy();
      expect(DEFAULT_GRIDS[currency].currency).toBe(currency);
      expect(methods.length).toBeGreaterThan(1);
      expect(methods.some((m) => METHODS[m].flow === 'phone')).toBe(!!phone);
      if (phone) for (const n of [phone.example, `+${phone.dial} ${phone.example}`]) expect(isMobileNumber(c, n), `${c} ${n}`).toBe(true);
      expect(isMobileNumber(c, '123')).toBe(false);
    }
  });
  it('un moyen suspendu ou un pays fermé disparaît ; le pays de lancement reste ouvert', () => {
    const s = { closed: ['SN' as const, HOME_MARKET], off: { CI: ['wave' as const] } };
    expect(isOpen(s, 'SN')).toBe(false);
    expect(isOpen(s, HOME_MARKET)).toBe(true);
    expect(openMethods(s, 'CI')).toEqual(['orange', 'mtn', 'moov', 'card']);
    expect(openMethods(s, 'BJ')).toEqual(MARKETS.BJ.methods);
  });
});

describe('prix par monnaie', () => {
  it('les grilles de départ sont cohérentes', () => {
    for (const c of CURRENCY_IDS) expect(gridIssue(DEFAULT_GRIDS[c]), c).toBeNull();
  });
  it('refuse une grille incohérente', () => {
    const g = DEFAULT_GRIDS.XOF;
    expect(gridIssue({ ...g, plans: { ...g.plans, week: 100 } })).toMatch(/plus longue/);
    expect(gridIssue({ ...g, plans: { ...g.plans, day: 0 } })).toMatch(/zéro/);
    expect(gridIssue({ ...g, rental: [500, 1000.5, 1500] })).toMatch(/sans décimales/);
    expect(gridIssue({ ...DEFAULT_GRIDS.EUR, rental: [1.99, 2.999, 3.99] })).toMatch(/Deux décimales/);
    expect(gridIssue({ ...g, rental: [500, 500, 1500] })).toMatch(/croissants/);
  });
  it('affiche les montants à la française', () => {
    const f = (amount: number, currency: keyof typeof CURRENCIES) => formatMoney({ amount, currency }).replaceAll('\u00a0', ' ');
    expect([f(1500, 'XAF'), f(6.9, 'EUR'), f(2.99, 'USD'), f(220000, 'GNF'), f(8, 'GHS')]).toEqual(['1 500 FCFA', '6,90 €', '2,99 $ US', '220 000 GNF', '8 GH₵']);
  });
  it('le palier de l’œuvre suit la monnaie du pays, réduction Premium arrondie en faveur du client', () => {
    expect(quote({ kind: 'rental', work: nko }, buyer(false), now, DEFAULT_GRIDS.EUR)).toMatchObject({ amount: { amount: 2.99, currency: 'EUR' } });
    expect(quote({ kind: 'gift_rental', work: nko }, buyer(true), now, DEFAULT_GRIDS.EUR)).toMatchObject({ amount: { amount: 2.39, currency: 'EUR' }, discountPct: 20 });
    expect(quote({ kind: 'gift_rental', work: nko }, buyer(true), now, DEFAULT_GRIDS.GHS)).toMatchObject({ amount: { amount: 12, currency: 'GHS' } });
    expect(quote({ kind: 'gift_pass', plan: 'year' }, buyer(true), now, DEFAULT_GRIDS.CAD)).toMatchObject({ amount: { amount: 99.9, currency: 'CAD' } });
  });
  it('les avantages annoncés suivent la grille', () => {
    expect(planNote(DEFAULT_GRIDS.XOF, 'month')).toBe('Économisez 30 % par rapport à la semaine');
    for (const c of CURRENCY_IDS) expect(planNote(DEFAULT_GRIDS[c], 'year'), c).toMatch(/^2 mois offerts$/);
    const g = { ...DEFAULT_GRIDS.XOF, plans: { day: 200, week: 300, month: 1500, year: 18000 } };
    expect([planNote(g, 'month'), planNote(g, 'year')]).toEqual(['Un mois complet', 'Une année complète']);
  });
});

describe('campagnes', () => {
  const c = (id: string, o: Partial<Campaign> = {}): Campaign => ({ id, name: id, spotId: id, countries: [], startsOn: null, endsOn: null, weight: 1, active: true, maxImpressions: null, ...o });
  it('statut selon la date, la pause et le plafond', () => {
    expect(campaignState(c('a'), 0, now)).toBe('live');
    expect(campaignState(c('a', { startsOn: '2027-01-15', endsOn: '2027-01-15' }), 0, now)).toBe('live');
    expect(campaignState(c('a', { startsOn: '2027-01-16' }), 0, now)).toBe('scheduled');
    expect(campaignState(c('a', { endsOn: '2027-01-14' }), 0, now)).toBe('ended');
    expect(campaignState(c('a', { active: false }), 0, now)).toBe('paused');
    expect(campaignState(c('a', { maxImpressions: 5 }), 5, now)).toBe('capped');
  });
  it('tourne selon le pays et la priorité, sans deux fois le même spot dans une coupure', () => {
    const list = [c('a', { weight: 3 }), c('b'), c('fr', { countries: ['FR'] })];
    const ids = (country: 'FR' | 'TG') => rotation(list, new Map(), country, now).map((x) => x.id);
    expect(ids('FR')).toEqual(['a', 'b', 'fr', 'a', 'a']);
    expect(ids('TG')).toEqual(['a', 'b', 'a', 'a']);
    const spots = ids('TG').map((id) => ({ id, durationSec: 10 }));
    for (let turn = 0; turn < 6; turn++) expect(new Set(pickSpots(spots, { atSec: 0, kind: 'preroll' }, 5400, turn).map((s) => s.id)).size).toBe(2);
  });
});

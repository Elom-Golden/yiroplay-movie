/**
 * Pays desservis : monnaie, moyens de paiement, format des numéros (Q46).
 * TOUT EST SIMULÉ : aucun opérateur n'est contacté. La liste reprend les services réellement
 * utilisés dans chaque pays (relevé de décembre 2026, voir docs/DECISIONS.md, Q46).
 */
import type { Currency, MarketCode } from './types';

/** `phone` : validation sur le téléphone ; `card` : page de la banque ; `redirect` : page du service. */
export type MethodFlow = 'phone' | 'card' | 'redirect';

export const METHODS = {
  tmoney: { label: 'Mixx by Yas', operator: 'Mobile Money, ex-TMoney', flow: 'phone' },
  flooz: { label: 'Flooz', operator: 'Mobile Money, Moov Africa', flow: 'phone' },
  yas: { label: 'Mixx by Yas', operator: 'Mobile Money, ex-Free Money', flow: 'phone' },
  mtn: { label: 'MTN MoMo', operator: 'Mobile Money, MTN', flow: 'phone' },
  moov: { label: 'Moov Money', operator: 'Mobile Money, Moov Africa', flow: 'phone' },
  orange: { label: 'Orange Money', operator: 'Mobile Money, Orange', flow: 'phone' },
  wave: { label: 'Wave', operator: 'Portefeuille mobile', flow: 'phone' },
  airtel: { label: 'Airtel Money', operator: 'Mobile Money, Airtel', flow: 'phone' },
  mvola: { label: 'MVola', operator: 'Mobile Money', flow: 'phone' },
  mpesa: { label: 'M-Pesa', operator: 'Mobile Money, Vodacom', flow: 'phone' },
  afrimoney: { label: 'AfriMoney', operator: 'Mobile Money, Africell', flow: 'phone' },
  telecel: { label: 'Telecel Cash', operator: 'Mobile Money, Telecel', flow: 'phone' },
  at: { label: 'AT Money', operator: 'Mobile Money, AT', flow: 'phone' },
  opay: { label: 'OPay', operator: 'Portefeuille mobile', flow: 'phone' },
  palmpay: { label: 'PalmPay', operator: 'Portefeuille mobile', flow: 'phone' },
  card: { label: 'Carte bancaire', operator: 'Visa, Mastercard', flow: 'card' },
  transfer: { label: 'Virement bancaire', operator: 'Depuis votre banque', flow: 'redirect' },
  eft: { label: 'EFT instantané', operator: 'Depuis votre banque', flow: 'redirect' },
  sepa: { label: 'Prélèvement SEPA', operator: 'Compte bancaire européen', flow: 'redirect' },
  interac: { label: 'Interac', operator: 'Depuis votre banque canadienne', flow: 'redirect' },
  paypal: { label: 'PayPal', operator: 'Compte PayPal', flow: 'redirect' },
  applepay: { label: 'Apple Pay', operator: 'iPhone, iPad, Mac', flow: 'redirect' },
  googlepay: { label: 'Google Pay', operator: 'Android, Chrome', flow: 'redirect' },
} as const satisfies Record<string, { label: string; operator: string; flow: MethodFlow }>;

export type PaymentMethod = keyof typeof METHODS;
export const METHOD_IDS = Object.keys(METHODS) as [PaymentMethod, ...PaymentMethod[]];
/** Libellé d'un moyen enregistré, même si l'identifiant n'est plus connu. */
export const methodLabel = (id: string | null) => (id ? METHODS[id as PaymentMethod]?.label ?? id : '—');

export interface MarketInfo {
  currency: Currency;
  methods: PaymentMethod[];
  /** Absent là où aucun moyen proposé ne demande un numéro de téléphone. */
  phone?: { dial: string; pattern: RegExp; example: string };
}
const m = (currency: Currency, methods: PaymentMethod[], dial?: string, pattern?: RegExp, example?: string): MarketInfo =>
  ({ currency, methods, ...(dial ? { phone: { dial, pattern: pattern!, example: example! } } : {}) });

export const MARKETS: Record<MarketCode, MarketInfo> = {
  TG: m('XOF', ['tmoney', 'flooz', 'card'], '228', /^[79]\d{7}$/, '90 12 34 56'),
  BJ: m('XOF', ['mtn', 'moov', 'card'], '229', /^01\d{8}$/, '01 90 12 34 56'),
  CI: m('XOF', ['orange', 'mtn', 'moov', 'wave', 'card'], '225', /^0[157]\d{8}$/, '07 01 23 45 67'),
  SN: m('XOF', ['wave', 'orange', 'yas', 'card'], '221', /^7\d{8}$/, '77 123 45 67'),
  ML: m('XOF', ['orange', 'moov', 'wave', 'card'], '223', /^[5-9]\d{7}$/, '70 12 34 56'),
  BF: m('XOF', ['orange', 'moov', 'card'], '226', /^[0567]\d{7}$/, '70 12 34 56'),
  NE: m('XOF', ['airtel', 'moov', 'card'], '227', /^[789]\d{7}$/, '90 12 34 56'),
  GN: m('GNF', ['orange', 'mtn', 'card'], '224', /^6\d{8}$/, '620 12 34 56'),
  CM: m('XAF', ['mtn', 'orange', 'card'], '237', /^6\d{8}$/, '6 70 12 34 56'),
  GA: m('XAF', ['airtel', 'moov', 'card'], '241', /^0?[67]\d{7}$/, '074 12 34 56'),
  CG: m('XAF', ['mtn', 'airtel', 'card'], '242', /^0[456]\d{7}$/, '06 612 34 56'),
  TD: m('XAF', ['airtel', 'moov', 'card'], '235', /^[3679]\d{7}$/, '66 12 34 56'),
  CF: m('XAF', ['orange', 'card'], '236', /^7\d{7}$/, '72 12 34 56'),
  CD: m('CDF', ['mpesa', 'airtel', 'orange', 'afrimoney', 'card'], '243', /^0?[89]\d{8}$/, '081 234 56 78'),
  MG: m('MGA', ['mvola', 'orange', 'airtel', 'card'], '261', /^0?3\d{8}$/, '034 12 345 67'),
  FR: m('EUR', ['card', 'paypal', 'applepay', 'googlepay', 'sepa']),
  US: m('USD', ['card', 'paypal', 'applepay', 'googlepay']),
  CA: m('CAD', ['card', 'interac', 'paypal', 'applepay', 'googlepay']),
  NG: m('NGN', ['card', 'transfer', 'opay', 'palmpay'], '234', /^0?[789]\d{9}$/, '0803 123 4567'),
  GH: m('GHS', ['mtn', 'telecel', 'at', 'card'], '233', /^0?[25]\d{8}$/, '024 123 4567'),
  ZA: m('ZAR', ['card', 'eft']),
};

export const MARKET_REGIONS: { label: string; countries: MarketCode[] }[] = [
  { label: 'Afrique de l’Ouest francophone', countries: ['TG', 'BJ', 'CI', 'SN', 'ML', 'BF', 'NE', 'GN'] },
  { label: 'Afrique centrale et océan Indien', countries: ['CM', 'GA', 'CG', 'TD', 'CF', 'CD', 'MG'] },
  { label: 'Diaspora', countries: ['FR', 'US', 'CA'] },
  { label: 'Autres pays africains', countries: ['NG', 'GH', 'ZA'] },
];
export const MARKET_CODES = MARKET_REGIONS.flatMap((r) => r.countries) as [MarketCode, ...MarketCode[]];
/** Pays de lancement : toujours ouvert, il sert de repli quand un autre est fermé. */
export const HOME_MARKET: MarketCode = 'TG';

/** Le numéro saisi a-t-il la forme attendue ? Vérifié dans le navigateur uniquement ; jamais enregistré. */
export function isMobileNumber(country: MarketCode, input: string): boolean {
  const phone = MARKETS[country].phone;
  return !!phone && phone.pattern.test(input.replace(/[\s.()-]/g, '').replace(new RegExp(`^(\\+|00)${phone.dial}`), ''));
}

// ------------------------------------------------------------------ réglages de l'administration
/** Pays fermés et moyens suspendus ; une liste absente signifie « tout est ouvert ». */
export interface MarketSettings { closed: MarketCode[]; off: Partial<Record<MarketCode, PaymentMethod[]>> }

export const isOpen = (s: MarketSettings, c: MarketCode) => c === HOME_MARKET || !s.closed.includes(c);
export const openMethods = (s: MarketSettings, c: MarketCode): PaymentMethod[] => MARKETS[c].methods.filter((x) => !s.off[c]?.includes(x));

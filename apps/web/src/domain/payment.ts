/**
 * Paiements SIMULÉS (lot 4) : devis, moyens de paiement, cadeaux (TypeScript pur).
 * Les effets d'un paiement accepté sont appliqués par la base, en une transaction
 * (supabase/migrations/0004_paiements.sql, fonction « settle_payment »).
 */
import type { CountryCode, Money, PlanId, Rental, Subscription, Work } from './types';
import { activeRental, isAvailableIn, isPremium } from './access';
import { addDays, PLANS } from './pricing';
import { rentalPrice } from './rental';

export type PaymentKind = 'subscription' | 'rental' | 'gift_pass' | 'gift_rental';
export type PaymentStatus = 'pending' | 'succeeded' | 'failed' | 'cancelled';
export type PaymentMethod = 'tmoney' | 'flooz' | 'card';

export const METHODS: Record<PaymentMethod, { label: string; operator: string; mobile: boolean }> = {
  tmoney: { label: 'TMoney', operator: 'Mobile Money, Togo', mobile: true },
  flooz: { label: 'Flooz', operator: 'Moov Africa', mobile: true },
  card: { label: 'Carte bancaire', operator: 'Visa, Mastercard', mobile: false },
};
export const METHOD_IDS = Object.keys(METHODS) as [PaymentMethod, ...PaymentMethod[]];

/** Une demande non validée est abandonnée après ce délai (même valeur dans « settle_payment »). */
export const PAYMENT_TIMEOUT_MIN = 15;
/** Un cadeau non ouvert expire après ce délai (même valeur dans « settle_payment »). */
export const GIFT_VALID_DAYS = 90;

export interface Buyer { subscription: Subscription | null; rentals: Rental[]; country: CountryCode }

export type PurchaseRequest =
  | { kind: 'subscription' | 'gift_pass'; plan: PlanId }
  | { kind: 'rental' | 'gift_rental'; work: Work };

export type RefusalReason = 'already_premium' | 'already_rented' | 'not_rentable' | 'not_in_country' | 'included';
export type Quote = { ok: true; amount: Money; discountPct: number } | { ok: false; reason: RefusalReason };

export function isRentable(work: Work): boolean {
  return !!work.rental && (work.access === 'rental' || work.access === 'premium_or_rental');
}

/** Prix à payer, ou raison pour laquelle l'achat n'a pas de sens. Toujours calculé par le serveur. */
export function quote(req: PurchaseRequest, buyer: Buyer, now: Date): Quote {
  const premium = isPremium(buyer.subscription, now);
  if ('plan' in req) {
    // Un pass 24 h n'apporte rien à qui est déjà abonné pour plus longtemps.
    if (req.kind === 'subscription' && req.plan === 'day' && premium && buyer.subscription!.plan !== 'day') return { ok: false, reason: 'already_premium' };
    return { ok: true, amount: PLANS[req.plan].price, discountPct: 0 };
  }
  const { work } = req;
  if (!isRentable(work)) return { ok: false, reason: 'not_rentable' };
  if (req.kind === 'rental') {
    if (!isAvailableIn(work, buyer.country)) return { ok: false, reason: 'not_in_country' };
    if (activeRental(work, buyer.rentals, now)) return { ok: false, reason: 'already_rented' };
    if (premium && work.access === 'premium_or_rental') return { ok: false, reason: 'included' };
  }
  // La réduction Premium vaut aussi pour une location offerte : c'est l'abonné qui paie.
  return { ok: true, amount: rentalPrice(work.rental!, premium), discountPct: premium ? work.rental!.premiumDiscountPct : 0 };
}

/** Fin de l'abonnement après l'achat d'une formule : les jours restants sont conservés. */
export function extendedEnd(sub: Subscription | null, plan: PlanId, now: Date): Date {
  return addDays(isPremium(sub, now) ? sub!.endsAt : now, PLANS[plan].durationDays);
}

/** Numéro togolais à 8 chiffres. Sert à vérifier la saisie dans le navigateur ; jamais enregistré. */
export function isTogoMobile(input: string): boolean {
  return /^[79]\d{7}$/.test(input.replace(/[\s.-]/g, '').replace(/^(\+|00)228/, ''));
}

/** Message prêt à envoyer avec un cadeau. */
export function giftShareText(o: { giver: string; what: string; message?: string | null; url: string }): string {
  return [`🎁 ${o.giver} vous offre ${o.what} sur Yiroplay Movie (démonstration).`, o.message ? `« ${o.message} »` : '', o.url].filter(Boolean).join('\n');
}

/**
 * Paiements SIMULÉS et cadeaux. SERVEUR UNIQUEMENT.
 * Aucun opérateur n'est contacté, aucun numéro n'est transmis ni enregistré.
 * Le prix est toujours recalculé ici ; le navigateur n'envoie que ce qu'il veut acheter.
 */
import 'server-only';
import { randomBytes } from 'node:crypto';
import type { Currency, MarketCode, PlanId, Work } from '@/domain/types';
import { PLANS, planName } from '@/domain/pricing';
import { quote, type PaymentKind, type PaymentStatus, type PurchaseRequest, type RefusalReason } from '@/domain/payment';
import type { PaymentMethod } from '@/domain/markets';
import { db, eq, optional } from './db';
import { currentViewer } from './session';
import { marketOf } from './settings';

const MIGRATION = '0004_paiements.sql';

export interface PaymentRow {
  id: string; reference: string; user_id: string; kind: PaymentKind; status: PaymentStatus; amount: number; discount_pct: number;
  plan: PlanId | null; plan_days: number | null; work_id: string | null; back_to: string | null; method: PaymentMethod | null;
  recipient: string | null; message: string | null; reason: 'refused' | 'timeout' | 'already_rented' | null;
  created_at: string; requested_at: string | null; settled_at: string | null;
  /** Pays et monnaie au moment de l'achat : le prix ne change plus ensuite. */
  country: MarketCode; currency: Currency;
}
export interface GiftRow {
  id: string; code: string; payment_id: string; giver_id: string; kind: 'pass' | 'rental'; plan: PlanId | null; plan_days: number | null; work_id: string | null;
  recipient: string | null; message: string | null; created_at: string; expires_at: string; claimed_by: string | null; claimed_at: string | null;
}

export type NewPayment = PurchaseRequest & { backTo?: string | null; method?: PaymentMethod | null; recipient?: string | null; message?: string | null };

/** Ouvre un paiement. Avec un moyen déjà connu (renouvellement en un geste), la demande part tout de suite. */
export async function openPayment(p: NewPayment): Promise<{ reference: string } | { refused: RefusalReason | 'unavailable' }> {
  const { state, viewer, market } = await currentViewer();
  if (!state) throw new Error('Connexion requise');
  const now = new Date();
  const q = quote(p, viewer, now, market.grid);
  if (!q.ok) return { refused: q.reason };
  // Un moyen mémorisé dans un autre pays, ou suspendu depuis, est redemandé.
  const method = p.method && market.methods.includes(p.method) ? p.method : null;
  const row = {
    reference: `DEMO-${randomBytes(5).toString('hex').toUpperCase()}`, user_id: state.userId, kind: p.kind, amount: q.amount.amount, currency: q.amount.currency, country: market.country, discount_pct: q.discountPct,
    plan: 'plan' in p ? p.plan : null, plan_days: 'plan' in p ? PLANS[p.plan].durationDays : null, work_id: 'work' in p ? p.work.id : null,
    back_to: p.backTo ?? null, method, requested_at: method ? now.toISOString() : null, recipient: p.recipient || null, message: p.message || null,
  };
  const saved = await optional(db.insert<PaymentRow>('payments', row), [], '0005_pays_offres_campagnes.sql');
  return saved[0] ? { reference: saved[0].reference } : { refused: 'unavailable' };
}

// Avant la migration 0005, tous les paiements étaient en FCFA, au Togo.
const located = (r: PaymentRow): PaymentRow => ({ ...r, country: r.country ?? 'TG', currency: r.currency ?? 'XOF' });

/** Paiement du compte connecté ; celui d'un autre compte est introuvable. */
export async function getPayment(reference: string, userId: string): Promise<PaymentRow | null> {
  const row = await optional(db.one<PaymentRow>('payments', { reference: eq(reference), user_id: eq(userId) }), null, MIGRATION);
  return row && located(row);
}

export async function listPayments(userId: string): Promise<PaymentRow[]> {
  return (await optional(db.select<PaymentRow>('payments', { user_id: eq(userId), status: 'in.(succeeded,failed)', order: 'created_at.desc', limit: '50' }), [], MIGRATION)).map(located);
}

/** Derniers paiements de tous les comptes (administration). */
export async function latestPayments(limit: number): Promise<PaymentRow[]> {
  return (await optional(db.select<PaymentRow>('payments', { order: 'created_at.desc', limit: String(limit) }), [], MIGRATION)).map(located);
}

/** Dernier moyen accepté, pour renouveler en un geste. */
export async function lastMethod(userId: string): Promise<PaymentMethod | null> {
  const rows = await optional(db.select<PaymentRow>('payments', { user_id: eq(userId), status: eq('succeeded'), select: 'method', order: 'created_at.desc', limit: '1' }), [], MIGRATION);
  return rows[0]?.method ?? null;
}

/** Choisit le moyen et envoie la demande (simulée). Possible aussi après un échec : « Réessayer ». */
export async function requestPayment(row: PaymentRow, method: PaymentMethod): Promise<void> {
  if (row.status === 'succeeded' || row.status === 'cancelled') return;
  if (!(await marketOf(row.country)).methods.includes(method)) return clearMethod(row); // moyen d'un autre pays ou suspendu
  await db.update('payments', { id: eq(row.id), status: 'in.(pending,failed)' }, { status: 'pending', method, reason: null, settled_at: null, requested_at: new Date().toISOString() });
}

/** Retour au choix du moyen de paiement. */
export async function clearMethod(row: PaymentRow): Promise<void> {
  await db.update('payments', { id: eq(row.id), status: 'in.(pending,failed)' }, { status: 'pending', method: null, reason: null, settled_at: null, requested_at: null });
}

export async function cancelPayment(row: PaymentRow): Promise<void> {
  await db.update('payments', { id: eq(row.id), status: 'in.(pending,failed)' }, { status: 'cancelled', settled_at: new Date().toISOString() });
}

/** Réponse simulée de l'opérateur, puis notification. */
export async function settlePayment(row: PaymentRow, accept: boolean, title: string | null): Promise<PaymentStatus> {
  const status = await db.rpc<PaymentStatus>('settle_payment', { p_id: row.id, p_user: row.user_id, p_accept: accept, p_gift_code: randomBytes(16).toString('base64url') });
  if (status === 'succeeded') {
    await notify(row.user_id, `pay:${row.id}`, 'payment', 'Paiement de démonstration confirmé', `${paymentLabel(row, title)} · référence ${row.reference}`, `/paiement/${row.reference}`);
  }
  return status;
}

export function paymentLabel(p: Pick<PaymentRow, 'kind' | 'plan'>, title: string | null): string {
  switch (p.kind) {
    case 'subscription': return planName(p.plan!);
    case 'gift_pass': return `Cadeau : ${planName(p.plan!)}`;
    case 'rental': return `Location de ${title ?? 'l’œuvre'}`;
    case 'gift_rental': return `Cadeau : ${title ?? 'une œuvre'}`;
  }
}

// ------------------------------------------------------------------ cadeaux
export const giftOf = (paymentId: string) => optional(db.one<GiftRow>('gifts', { payment_id: eq(paymentId) }), null, MIGRATION);
export const giftsGiven = (userId: string) => optional(db.select<GiftRow>('gifts', { giver_id: eq(userId), order: 'created_at.desc', limit: '50' }), [], MIGRATION);
export const giftByCode = (code: string) => (/^[\w-]{22}$/.test(code) ? optional(db.one<GiftRow>('gifts', { code: eq(code) }), null, MIGRATION) : Promise.resolve(null));

export const giftWhat = (g: Pick<GiftRow, 'kind' | 'plan'>, work: Pick<Work, 'title'> | null) => (g.kind === 'pass' ? (g.plan === 'day' ? 'un pass 24 h' : `Premium pour ${PLANS[g.plan!].durationDays} jours`) : `« ${work?.title ?? 'un film'} »`);

export type ClaimResult = 'ok' | 'missing' | 'mine' | 'taken' | 'expired' | 'own' | 'already_rented';
export async function claimGift(g: GiftRow, who: { id: string; name: string }, what: string): Promise<ClaimResult> {
  const r = await db.rpc<ClaimResult>('claim_gift', { p_code: g.code, p_user: who.id });
  if (r === 'ok') await notify(g.giver_id, `gift:${g.id}`, 'gift', 'Votre cadeau a été ouvert', `${who.name} a reçu ${what}.`, '/compte/cadeaux');
  return r;
}

// ------------------------------------------------------------------ notifications enregistrées
export interface NotificationRow { id: number; user_id: string; key: string; kind: 'payment' | 'gift' | 'reminder'; title: string; body: string; href: string; created_at: string; read_at: string | null }

/** Une notification en échec ne doit jamais faire échouer l'opération qu'elle annonce. */
async function notify(userId: string, key: string, kind: NotificationRow['kind'], title: string, body: string, href: string): Promise<void> {
  try {
    await db.insert('notifications', { user_id: userId, key, kind, title, body, href }, { upsert: true, onConflict: 'user_id,key' });
  } catch (e) {
    console.error('[notification]', (e as Error).message);
  }
}

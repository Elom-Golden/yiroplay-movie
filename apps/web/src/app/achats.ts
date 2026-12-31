'use server';
/**
 * Achats SIMULÉS : abonnement, location, cadeaux, notifications.
 * Chaque action revérifie la session et recalcule le prix ; aucun numéro de téléphone n'est reçu.
 */
import { redirect } from 'next/navigation';
import { refresh } from 'next/cache';
import { z } from 'zod';
import { METHOD_IDS } from '@/domain/markets';
import { PLAN_IDS } from '@/domain/pricing';
import { isAvailableIn } from '@/domain/access';
import { getWork, getWorksByIds } from '@/services/catalog';
import { requireUser } from '@/services/guards';
import { markNoticesRead } from '@/services/notifications';
import { cancelPayment, claimGift, clearMethod, getPayment, giftByCode, giftWhat, openPayment, requestPayment, settlePayment, type ClaimResult, type PaymentRow } from '@/services/payments';
import { allow } from '@/services/rate-limit';
import { readCountry } from '@/services/session';

const Slug = z.string().min(1).max(80).regex(/^[a-z0-9-]+$/);
const Plan = z.enum(PLAN_IDS);
const Method = z.enum(METHOD_IDS);
const Reference = z.string().regex(/^DEMO-[A-Z0-9]{4,20}$/);
const optionalField = (v: FormDataEntryValue | null) => (typeof v === 'string' && v ? v : undefined);

export async function subscribe(formData: FormData) {
  const plan = Plan.parse(formData.get('plan'));
  const from = Slug.optional().parse(optionalField(formData.get('oeuvre')));
  const page = `/premium${from ? `?oeuvre=${from}` : ''}`;
  await requireUser(page);
  const r = await openPayment({ kind: 'subscription', plan, backTo: from, method: Method.optional().parse(optionalField(formData.get('method'))) });
  redirect('reference' in r ? `/paiement/${r.reference}` : `${page}${from ? '&' : '?'}erreur=${r.refused}`);
}

export async function rent(formData: FormData) {
  const slug = Slug.parse(formData.get('oeuvre'));
  await requireUser(`/location/${slug}`);
  const work = await getWork(slug);
  if (!work) redirect('/catalogue');
  const r = await openPayment({ kind: 'rental', work, backTo: work.slug });
  redirect('reference' in r ? `/paiement/${r.reference}` : `/location/${slug}?erreur=${r.refused}`);
}

export interface GiftFormState { error: string }

export async function offer(_prev: GiftFormState | null, formData: FormData): Promise<GiftFormState> {
  await requireUser('/offrir');
  const parsed = z.object({ choix: z.string(), recipient: z.string().trim().max(40), message: z.string().trim().max(200) }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: 'Le prénom est limité à 40 caractères et le mot à 200.' };
  const { choix, recipient, message } = parsed.data;
  const plan = Plan.safeParse(choix);
  const work = plan.success ? null : await getWork(Slug.safeParse(choix).data ?? '-');
  if (!plan.success && !work) return { error: 'Choisissez un film ou une durée à offrir.' };
  const r = await openPayment({ ...(plan.success ? { kind: 'gift_pass' as const, plan: plan.data } : { kind: 'gift_rental' as const, work: work! }), recipient, message });
  if ('refused' in r) return { error: r.refused === 'unavailable' ? 'La base de démonstration n’est pas à jour : les paiements simulés sont indisponibles.' : 'Cette œuvre ne peut pas être offerte.' };
  redirect(`/paiement/${r.reference}`);
}

// ------------------------------------------------------------------ étapes du paiement
async function own(reference: string): Promise<PaymentRow> {
  const ref = Reference.parse(reference);
  const s = await requireUser(`/paiement/${ref}`);
  const row = await getPayment(ref, s.userId);
  if (!row) redirect('/compte/paiements');
  return row;
}

export async function pay(reference: string, method: string) {
  await requestPayment(await own(reference), Method.parse(method));
  refresh();
}

export async function changeMethod(reference: string) {
  await clearMethod(await own(reference));
  refresh();
}

export async function cancel(reference: string) {
  const row = await own(reference);
  await cancelPayment(row);
  redirect(row.kind === 'rental' && row.back_to ? `/oeuvre/${row.back_to}` : row.kind === 'subscription' ? '/premium' : '/offrir');
}

/** Réponse simulée de l'opérateur. Le navigateur la déclenche : c'est une démonstration, rien n'est débité. */
export async function answer(reference: string, accept: boolean) {
  const row = await own(reference);
  const work = row.work_id ? (await getWorksByIds([row.work_id]))[0] : null;
  await settlePayment(row, accept === true, work?.title ?? null);
  refresh();
}

// ------------------------------------------------------------------ cadeau reçu, notifications
export interface ClaimState { result: ClaimResult | 'not_in_country' | 'slow' }

export async function claim(_prev: ClaimState | null, formData: FormData): Promise<ClaimState> {
  const code = String(formData.get('code') ?? '');
  const s = await requireUser(`/cadeau/${code}`);
  if (!(await allow('cadeau', s.userId, 20, 3600))) return { result: 'slow' };
  const gift = await giftByCode(code);
  if (!gift) return { result: 'missing' };
  const work = gift.work_id ? (await getWorksByIds([gift.work_id]))[0] ?? null : null;
  if (gift.kind === 'rental' && (!work || !isAvailableIn(work, await readCountry()))) return { result: 'not_in_country' };
  const result = await claimGift(gift, { id: s.userId, name: s.name }, giftWhat(gift, work));
  if (result === 'ok') refresh();
  return { result };
}

export async function readAllNotices() {
  await markNoticesRead();
  refresh();
}

'use server';
/**
 * Actions de l'administration. Chacune revérifie le rôle « admin » côté serveur.
 */
import { redirect } from 'next/navigation';
import { refresh, updateTag } from 'next/cache';
import { z } from 'zod';
import type { ProductionStatus } from '@/domain/types';
import { STATUS_LABEL, TransitionError } from '@/domain/production';
import { db, eq } from '@/services/db';
import { requireAdmin, type ProducerRow } from '@/services/guards';
import { applyTransition, getProduction } from '@/services/productions';
import { CATALOG_TAG } from '@/services/catalog';

const Reason = z.string().trim().min(10, 'Expliquez le motif en 10 caractères au moins : il sera transmis au producteur.').max(600);

export interface ReviewResult { ok: boolean; message?: string; error?: string }

/** Change le statut d'une production : examen, approbation, refus (motif obligatoire), publication, dépublication. */
export async function reviewProduction(_prev: ReviewResult | null, formData: FormData): Promise<ReviewResult> {
  const admin = await requireAdmin();
  const to = z.enum(['in_review', 'approved', 'rejected', 'published']).parse(formData.get('to')) as ProductionStatus;
  const row = await getProduction(String(formData.get('id') ?? ''));
  if (!row) return { ok: false, error: 'Production introuvable.' };
  let reason: string | undefined;
  if (to === 'rejected') {
    const r = Reason.safeParse(formData.get('reason') ?? '');
    if (!r.success) return { ok: false, error: r.error.issues[0].message };
    reason = r.data;
  }
  // « Approuvée » → « Publiée » est direct ; « Publiée » → « Approuvée » = dépublier
  const target: ProductionStatus = to === 'approved' && row.status === 'published' ? 'approved' : to;
  try {
    await applyTransition(row, target, { id: admin.userId, role: 'admin', name: admin.name }, reason);
  } catch (e) {
    return { ok: false, error: e instanceof TransitionError || e instanceof Error ? e.message : 'Action impossible.' };
  }
  if (target === 'published' || row.status === 'published') updateTag(CATALOG_TAG);
  else refresh();
  const done: Partial<Record<ProductionStatus, string>> = {
    in_review: 'Production prise en charge.',
    approved: row.status === 'published' ? 'Production retirée du catalogue.' : 'Production approuvée : elle peut être publiée.',
    rejected: 'Production refusée : le motif a été transmis au producteur.',
    published: 'Production publiée : elle est visible dans le catalogue.',
  };
  return { ok: true, message: done[target] ?? `Statut : ${STATUS_LABEL[target]}` };
}

export interface ProducerReviewResult { ok: boolean; error?: string; message?: string }

/** Validation d'un producteur (Q23) : approuver, refuser avec motif, suspendre, réactiver. */
export async function reviewProducer(_prev: ProducerReviewResult | null, formData: FormData): Promise<ProducerReviewResult> {
  await requireAdmin('/admin/producteurs');
  const decision = z.enum(['approve', 'reject', 'suspend', 'reactivate']).parse(formData.get('decision'));
  const p = await db.one<ProducerRow>('producers', { id: eq(String(formData.get('id') ?? '')) });
  if (!p) return { ok: false, error: 'Producteur introuvable.' };
  const now = new Date().toISOString();
  if (decision === 'approve' || decision === 'reactivate') {
    if (decision === 'approve' && p.status !== 'pending') return { ok: false, error: 'Cette demande a déjà été traitée.' };
    await db.update('producers', { id: eq(p.id) }, { status: 'approved', reason: null, reviewed_at: now });
    if (p.applicant_id) await db.update('profiles', { id: eq(p.applicant_id) }, { role: 'producer', producer_id: p.id });
  } else if (decision === 'reject') {
    if (p.status !== 'pending') return { ok: false, error: 'Cette demande a déjà été traitée.' };
    const r = Reason.safeParse(formData.get('reason') ?? '');
    if (!r.success) return { ok: false, error: r.error.issues[0].message };
    await db.update('producers', { id: eq(p.id) }, { status: 'rejected', reason: r.data, reviewed_at: now });
  } else {
    if (p.status !== 'approved') return { ok: false, error: 'Seul un producteur validé peut être suspendu.' };
    await db.update('producers', { id: eq(p.id) }, { status: 'suspended', reviewed_at: now });
  }
  updateTag(CATALOG_TAG);
  const msg = { approve: `${p.name} est validé : le compte accède à l’espace producteur.`, reject: `Demande de ${p.name} refusée ; le motif lui est affiché.`, suspend: `${p.name} est suspendu.`, reactivate: `${p.name} est réactivé.` };
  return { ok: true, message: msg[decision] };
}

export interface CatalogResult { ok: boolean; error?: string; message?: string }

/** Réglages d'une œuvre par l'administration : mode d'accès, prix de location, visibilité. */
export async function updateCatalogEntry(_prev: CatalogResult | null, formData: FormData): Promise<CatalogResult> {
  const admin = await requireAdmin('/admin/catalogue');
  const parsed = z.object({
    workId: z.string().min(1).max(80).regex(/^[a-z0-9-]+$/),
    access: z.enum(['free', 'premium', 'rental', 'premium_or_rental']),
    rentalPrice: z.coerce.number().pipe(z.union([z.literal(500), z.literal(1000), z.literal(1500)])),
    hidden: z.enum(['0', '1']),
  }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, error: 'Valeurs invalides.' };
  const { workId, access, rentalPrice, hidden } = parsed.data;
  await db.insert('catalog_overrides', { work_id: workId, access, rental_price: rentalPrice, hidden: hidden === '1', updated_at: new Date().toISOString(), updated_by: admin.name }, { upsert: true, onConflict: 'work_id' });
  updateTag(CATALOG_TAG);
  return { ok: true, message: 'Réglages enregistrés : la fiche et le catalogue sont à jour.' };
}

/** Remet la démonstration dans son état de départ (CdC 11.3). */
export async function resetDemo(formData: FormData) {
  await requireAdmin('/admin/parametres');
  if (formData.get('confirm') !== 'REINITIALISER') redirect('/admin/parametres?erreur=confirmation');
  await db.rpc('reset_demo');
  updateTag(CATALOG_TAG);
  redirect('/admin/parametres?reinitialise=1');
}

'use server';
/**
 * Actions de l'espace producteur. Chacune revérifie la session et le rôle côté serveur.
 */
import { redirect } from 'next/navigation';
import { refresh } from 'next/cache';
import { z } from 'zod';
import { isComplete, ORIGIN_COUNTRIES, slugify, SubmissionDraftSchema, submissionIssues, type SubmissionIssues } from '@/domain/submission';
import { canTransition } from '@/domain/production';
import { db, eq } from '@/services/db';
import { requireProducer, requireUser, type ProducerRow } from '@/services/guards';
import { getSettings, taxonomyEntries, type TaxonomyKind } from '@/services/settings';
import { applyTransition, getProduction, uniqueSlug, type ProductionRow } from '@/services/productions';

// ------------------------------------------------------------------ candidature producteur (Q23)
const ApplicationSchema = z.object({
  name: z.string().trim().min(2, 'Indiquez le nom de la société (2 caractères minimum).').max(60),
  city: z.string().trim().min(2, 'Indiquez la ville.').max(40),
  country: z.enum(ORIGIN_COUNTRIES, { message: 'Choisissez un pays.' }),
  bio: z.string().trim().min(30, 'Présentez votre société en 30 caractères au moins.').max(600),
});

export interface ApplicationResult { errors: Partial<Record<'name' | 'city' | 'country' | 'bio' | 'form', string>>; values: Record<string, string> }

export async function applyAsProducer(_prev: ApplicationResult | null, formData: FormData): Promise<ApplicationResult> {
  const s = await requireUser('/pro/candidature');
  const values = { name: String(formData.get('name') ?? ''), city: String(formData.get('city') ?? ''), country: String(formData.get('country') ?? ''), bio: String(formData.get('bio') ?? '') };
  if (s.role !== 'viewer') return { errors: { form: 'Ce compte a déjà accès à un espace de gestion.' }, values };
  const parsed = ApplicationSchema.safeParse(values);
  if (!parsed.success) {
    const errors: ApplicationResult['errors'] = {};
    for (const i of parsed.error.issues) errors[i.path[0] as keyof ApplicationResult['errors']] ??= i.message;
    return { errors, values };
  }
  const existing = s.producerId ? await db.one<ProducerRow>('producers', { id: eq(s.producerId) }) : null;
  if (existing && existing.status === 'pending') return { errors: { form: 'Votre demande est déjà en cours d’examen.' }, values };
  if (existing && existing.applicant_id === s.userId && existing.status === 'rejected') {
    // resoumission après refus : même dossier, motif effacé
    await db.update('producers', { id: eq(existing.id) }, { ...parsed.data, status: 'pending', reason: null, reviewed_at: null, created_at: new Date().toISOString() });
  } else {
    const base = slugify(parsed.data.name);
    let id = base;
    for (let i = 2; await db.one('producers', { id: eq(id), select: 'id' }); i++) id = `${base}-${i}`;
    await db.insert('producers', { id, ...parsed.data, status: 'pending', applicant_id: s.userId });
    await db.update('profiles', { id: eq(s.userId) }, { producer_id: id });
  }
  redirect('/pro/candidature');
}

// ------------------------------------------------------------------ soumission d'une œuvre
export interface SaveResult { ok: boolean; message?: string; issues?: SubmissionIssues }

/**
 * Enregistre la fiche (brouillon) et, si demandé, la soumet à l'administration.
 * Formulaire : `payload` (JSON de la fiche), `intent` (« draft » | « submit »), `id` (modification).
 */
export async function saveProduction(_prev: SaveResult | null, formData: FormData): Promise<SaveResult> {
  const { state, producer } = await requireProducer();
  const intent = z.enum(['draft', 'submit']).parse(formData.get('intent'));
  let raw: unknown;
  try {
    raw = JSON.parse(String(formData.get('payload') ?? '{}'));
  } catch {
    return { ok: false, message: 'Fiche illisible. Rechargez la page.' };
  }
  const parsed = SubmissionDraftSchema.safeParse(raw);
  if (!parsed.success) {
    const issues: SubmissionIssues = {};
    for (const i of parsed.error.issues) issues[i.path[0] as keyof SubmissionIssues] ??= i.message;
    return { ok: false, message: 'Certains champs sont invalides.', issues };
  }
  const data = parsed.data;
  // Un genre masqué depuis reste accepté sur une fiche qui l'utilisait déjà.
  const { taxonomy: names } = await getSettings();
  const known = (kind: TaxonomyKind, xs: string[]) => xs.every((x) => taxonomyEntries(names, kind).some((e) => e.name === x));
  if (!known('genres', data.genres) || !known('languages', [...data.audioLanguages, ...data.subtitleLanguages])) return { ok: false, message: 'Un genre ou une langue n’est plus proposé : rechargez la page et choisissez dans la liste.' };
  if (intent === 'submit' && !isComplete(data)) {
    return { ok: false, message: 'La fiche est incomplète : corrigez les points signalés avant de la soumettre.', issues: submissionIssues(data) };
  }
  const actor = { id: state.userId, role: 'producer' as const, name: producer.name };
  const id = String(formData.get('id') ?? '');
  let row: ProductionRow;
  if (id) {
    const current = await getProduction(id);
    if (!current || current.producer_id !== producer.id) return { ok: false, message: 'Production introuvable.' };
    if (current.status !== 'draft' && current.status !== 'rejected') return { ok: false, message: 'Cette production est en cours d’examen : elle ne peut plus être modifiée.' };
    const slug = current.status === 'draft' && slugify(data.title) !== slugify(current.title) ? await uniqueSlug(data.title, current.id) : current.slug;
    [row] = await db.update<ProductionRow>('productions', { id: eq(current.id) }, { title: data.title, type: data.type, data, slug, updated_at: new Date().toISOString() });
  } else {
    [row] = await db.insert<ProductionRow>('productions', { producer_id: producer.id, slug: await uniqueSlug(data.title), title: data.title, type: data.type, status: 'draft', data });
    await db.insert('production_events', { production_id: row.id, from_status: null, to_status: 'draft', by_user_id: actor.id, by_name: actor.name });
  }
  if (intent === 'submit') {
    await applyTransition(row, 'submitted', actor);
    redirect(`/pro/oeuvres/${row.id}?soumise=1`);
  }
  if (!id) redirect(`/pro/oeuvres/${row.id}/modifier?enregistre=1`);
  refresh();
  return { ok: true, message: 'Brouillon enregistré.' };
}

/** Retire une soumission pas encore prise en charge (Soumise → Brouillon). */
export async function withdrawSubmission(formData: FormData) {
  const { state, producer } = await requireProducer();
  const row = await getProduction(String(formData.get('id') ?? ''));
  if (!row || row.producer_id !== producer.id || !canTransition(row.status, 'draft', 'producer')) redirect('/pro/oeuvres');
  await applyTransition(row, 'draft', { id: state.userId, role: 'producer', name: producer.name });
  redirect(`/pro/oeuvres/${row.id}/modifier`);
}

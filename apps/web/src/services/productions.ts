/**
 * Productions soumises par les producteurs (base partagée) — SERVEUR UNIQUEMENT.
 * Les règles (transitions, motif de refus, complétude) sont dans src/domain ; ce service ne fait que lire et écrire.
 */
import 'server-only';
import type { ProductionStatus, Role, Work } from '@/domain/types';
import { slugify, SubmissionDraftSchema, type SubmissionData } from '@/domain/submission';
import { transition } from '@/domain/production';
import { WORKS } from '@/data/catalog';
import { db, eq, inList } from './db';

export interface ProductionRow {
  id: string;
  producer_id: string;
  slug: string;
  title: string;
  type: Work['type'];
  status: ProductionStatus;
  data: SubmissionData;
  is_seed: boolean;
  created_at: string;
  updated_at: string;
  submitted_at: string | null;
  published_at: string | null;
}

export interface EventRow {
  id: number;
  production_id: string;
  from_status: ProductionStatus | null;
  to_status: ProductionStatus;
  at: string;
  by_user_id: string | null;
  by_name: string;
  reason: string | null;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Relit la fiche stockée avec le schéma du domaine (valeurs par défaut pour les champs manquants). */
function normalize(row: ProductionRow): ProductionRow {
  const parsed = SubmissionDraftSchema.safeParse(row.data);
  return parsed.success ? { ...row, data: parsed.data } : row;
}

export async function productionsOf(producerId: string): Promise<ProductionRow[]> {
  return (await db.select<ProductionRow>('productions', { producer_id: eq(producerId), order: 'updated_at.desc' })).map(normalize);
}

export async function getProduction(id: string): Promise<ProductionRow | null> {
  if (!UUID.test(id)) return null;
  const row = await db.one<ProductionRow>('productions', { id: eq(id) });
  return row ? normalize(row) : null;
}

export async function eventsOf(productionId: string): Promise<EventRow[]> {
  return db.select<EventRow>('production_events', { production_id: eq(productionId), order: 'at.asc,id.asc' });
}

export async function latestRejection(productionIds: string[]): Promise<Map<string, EventRow>> {
  if (!productionIds.length) return new Map();
  const rows = await db.select<EventRow>('production_events', { production_id: inList(productionIds), to_status: eq('rejected'), order: 'at.desc' });
  const out = new Map<string, EventRow>();
  for (const r of rows) if (!out.has(r.production_id)) out.set(r.production_id, r);
  return out;
}

/** File de validation de l'administration : soumises, en cours d'examen, approuvées (à publier). */
export async function reviewQueue(): Promise<ProductionRow[]> {
  return (await db.select<ProductionRow>('productions', { status: inList(['submitted', 'in_review', 'approved']), order: 'submitted_at.asc.nullslast' })).map(normalize);
}

export async function recentEvents(limit = 8, producerId?: string): Promise<(EventRow & { title: string })[]> {
  const filters: Record<string, string> = { select: '*,productions!inner(title,producer_id)', order: 'at.desc,id.desc', limit: String(limit) };
  if (producerId) filters['productions.producer_id'] = eq(producerId);
  const rows = await db.select<EventRow & { productions: { title: string } }>('production_events', filters);
  return rows.map(({ productions, ...e }) => ({ ...e, title: productions.title }));
}

/** Œuvres du catalogue de référence appartenant à un producteur (publiées avant la démonstration). */
export function catalogWorksOf(producerId: string): Work[] {
  return WORKS.filter((w) => w.producerId === producerId);
}

/** Adresse de fiche unique : « atakpame-1994 », puis « atakpame-1994-2 »… */
export async function uniqueSlug(title: string, exceptId?: string): Promise<string> {
  const base = slugify(title);
  const taken = new Set([
    ...WORKS.map((w) => w.slug),
    ...(await db.select<{ id: string; slug: string }>('productions', { slug: `like.${encodeURIComponent(base)}*`, select: 'id,slug' })).filter((r) => r.id !== exceptId).map((r) => r.slug),
  ]);
  if (!taken.has(base)) return base;
  for (let i = 2; ; i++) if (!taken.has(`${base}-${i}`)) return `${base}-${i}`;
}

/**
 * Applique une transition de statut (règles du domaine) et l'inscrit dans l'historique.
 * `expectFrom` protège contre deux actions concurrentes sur la même production.
 */
export async function applyTransition(row: ProductionRow, to: ProductionStatus, actor: { id: string; role: Role; name: string }, reason?: string, extra: Partial<ProductionRow> = {}): Promise<void> {
  const change = transition(row.status, to, actor, new Date(), reason);
  const patch: Partial<ProductionRow> = { status: to, updated_at: change.at, ...extra };
  if (to === 'submitted') patch.submitted_at = change.at;
  if (to === 'published') patch.published_at = change.at;
  const updated = await db.update<ProductionRow>('productions', { id: eq(row.id), status: eq(row.status) }, patch);
  if (!updated.length) throw new Error('Cette production a été modifiée entre-temps. Rechargez la page.');
  await db.insert('production_events', { production_id: row.id, from_status: change.from, to_status: change.to, at: change.at, by_user_id: actor.id, by_name: actor.name, reason: change.reason ?? null });
}

// ------------------------------------------------------------------ vue d'ensemble d'un producteur
export interface PortfolioItem {
  key: string;
  title: string;
  type: Work['type'];
  year: number;
  status: ProductionStatus;
  access: Work['access'];
  palette: Work['palette'];
  artStyle: Work['artStyle'];
  updatedAt: string;
  /** Page de suivi (soumissions) ou fiche publique (œuvres du catalogue). */
  href: string;
  production?: ProductionRow;
  /** Œuvre telle qu'elle apparaît au catalogue (publiée), pour les statistiques. */
  work?: Work;
}

export async function portfolio(producerId: string, publishedWorks: Work[]): Promise<PortfolioItem[]> {
  const rows = await productionsOf(producerId);
  const fromRows: PortfolioItem[] = rows.map((p) => ({
    key: p.id, title: p.title, type: p.type, year: p.data.year, status: p.status, access: p.data.access,
    palette: p.data.poster.palette, artStyle: p.data.poster.artStyle, updatedAt: p.updated_at,
    href: `/pro/oeuvres/${p.id}`, production: p, work: publishedWorks.find((w) => w.id === p.slug),
  }));
  const published = new Set(rows.map((r) => r.slug));
  const fromCatalog: PortfolioItem[] = publishedWorks
    .filter((w) => w.producerId === producerId && !published.has(w.id))
    .map((w) => ({ key: w.id, title: w.title, type: w.type, year: w.year, status: 'published', access: w.access, palette: w.palette, artStyle: w.artStyle, updatedAt: w.publishedAt, href: `/oeuvre/${w.slug}`, work: w }));
  return [...fromRows, ...fromCatalog].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

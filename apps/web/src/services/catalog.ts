/**
 * Service catalogue.
 * Source : catalogue fictif de référence (48 œuvres, src/data/catalog.ts)
 *        + productions soumises par les producteurs et PUBLIÉES par l'administration (base partagée)
 *        + réglages de l'administration (mode d'accès, prix de location, masquage).
 * Mis en cache (étiquette « catalog ») et invalidé dès qu'un administrateur modifie le catalogue.
 */
import { cacheLife, cacheTag } from 'next/cache';
import type { AccessMode, CountryCode, Person, Work, WorkType } from '@/domain/types';
import { isVisibleToViewers } from '@/domain/production';
import { rentalTermsForPrice, type RentalPrice } from '@/domain/pricing';
import { submissionToWork, type SubmissionData } from '@/domain/submission';
import { PEOPLE, PRODUCERS, WORKS } from '@/data/catalog';
import { COUNTRIES } from '@/data/reference';
import { db, eq } from './db';

export const CATALOG_TAG = 'catalog';
const STATIC_IDS = new Set(WORKS.map((w) => w.id));

export interface CatalogFilter {
  type?: WorkType;
  country?: CountryCode;
  genre?: string;
  language?: string;
  access?: AccessMode;
  yearFrom?: number;
  maxDurationMin?: number;
  label?: Work['labels'][number];
  sort?: 'popularity' | 'recent' | 'title';
}

export interface CatalogOverride { work_id: string; access: AccessMode | null; rental_price: RentalPrice | null; hidden: boolean; /** null ou absent : territoires de la fiche. */ territories?: CountryCode[] | null; updated_at: string; updated_by: string | null }
export interface ProducerInfo { id: string; name: string; city: string }

interface Dataset {
  works: Work[];          // visibles des spectateurs
  hidden: string[];       // œuvres masquées par l'administration
  people: Person[];       // personnes citées par les productions publiées
  producers: ProducerInfo[];
}

/** Applique un réglage de l'administration à une œuvre. */
export function applyOverride(w: Work, o: CatalogOverride | undefined): Work {
  if (!o) return w;
  const access = o.access ?? w.access;
  const needsRental = access === 'rental' || access === 'premium_or_rental';
  const price = o.rental_price ?? (w.rental?.price.amount as RentalPrice | undefined) ?? 1000;
  return { ...w, access, territories: o.territories?.length ? o.territories : w.territories, rental: needsRental ? rentalTermsForPrice(price) : undefined };
}

async function dataset(): Promise<Dataset> {
  'use cache';
  cacheTag(CATALOG_TAG);
  try {
    const [overrides, published, producers] = await Promise.all([
      db.select<CatalogOverride>('catalog_overrides'),
      db.select<{ id: string; slug: string; producer_id: string; published_at: string; data: SubmissionData }>('productions', { status: eq('published'), select: 'id,slug,producer_id,published_at,data' }),
      db.select<ProducerInfo>('producers', { status: eq('approved'), select: 'id,name,city' }),
    ]);
    cacheLife('hours');
    const byId = new Map(overrides.map((o) => [o.work_id, o]));
    const people: Person[] = [];
    const fromProducers = published.map((p) => {
      const r = submissionToWork({ id: p.id, slug: p.slug, producerId: p.producer_id, publishedAt: p.published_at, data: p.data });
      people.push(...r.people);
      return r.work;
    });
    const all = [...fromProducers, ...WORKS.filter((w) => isVisibleToViewers(w.status))].map((w) => applyOverride(w, byId.get(w.id)));
    return {
      works: all.filter((w) => !byId.get(w.id)?.hidden),
      hidden: overrides.filter((o) => o.hidden).map((o) => o.work_id),
      people,
      producers,
    };
  } catch (e) {
    // Base indisponible : le catalogue de référence reste consultable (et le cache expire vite).
    console.error('[catalogue] base indisponible, catalogue de référence seul :', (e as Error).message);
    cacheLife('seconds');
    return { works: WORKS.filter((w) => isVisibleToViewers(w.status)), hidden: [], people: [], producers: [...PRODUCERS] };
  }
}

/** Toutes les œuvres (y compris masquées) pour l'administration, avec leur réglage éventuel. */
export async function adminCatalog(): Promise<{ work: Work; hidden: boolean; override?: CatalogOverride }[]> {
  const [overrides, ds] = await Promise.all([db.select<CatalogOverride>('catalog_overrides'), dataset()]);
  const byId = new Map(overrides.map((o) => [o.work_id, o]));
  const visible = new Set(ds.works.map((w) => w.id));
  const base = [...ds.works, ...WORKS.filter((w) => !visible.has(w.id)).map((w) => applyOverride(w, byId.get(w.id)))];
  return base.map((work) => ({ work, hidden: !!byId.get(work.id)?.hidden, override: byId.get(work.id) }));
}

export async function listWorks(filter: CatalogFilter = {}): Promise<Work[]> {
  'use cache';
  cacheTag(CATALOG_TAG);
  cacheLife('hours');
  const { works } = await dataset();
  const out = works.filter((w) =>
    (!filter.type || w.type === filter.type) &&
    (!filter.country || w.country === filter.country) &&
    (!filter.genre || w.genres.includes(filter.genre)) &&
    (!filter.language || w.audioLanguages.includes(filter.language)) &&
    (!filter.access || w.access === filter.access || (filter.access === 'premium' && w.access === 'premium_or_rental') || (filter.access === 'rental' && w.access === 'premium_or_rental')) &&
    (!filter.yearFrom || w.year >= filter.yearFrom) &&
    (!filter.maxDurationMin || w.durationMin <= filter.maxDurationMin) &&
    (!filter.label || w.labels.includes(filter.label)),
  );
  const sort = filter.sort ?? 'popularity';
  // « Récents » : les productions publiées pendant la démonstration passent en tête.
  const fresh = (w: Work) => Number(!STATIC_IDS.has(w.id));
  return [...out].sort((a, b) =>
    sort === 'title' ? a.title.localeCompare(b.title, 'fr')
      : sort === 'recent' ? fresh(b) - fresh(a) || b.year - a.year || b.publishedAt.localeCompare(a.publishedAt)
      : b.popularity - a.popularity,
  );
}

export async function getWork(slug: string): Promise<Work | null> {
  'use cache';
  cacheTag(CATALOG_TAG);
  cacheLife('hours');
  const { works } = await dataset();
  return works.find((w) => w.slug === slug || w.id === slug) ?? null;
}

export async function getWorksByIds(ids: string[]): Promise<Work[]> {
  const { works } = await dataset();
  return ids.map((id) => works.find((w) => w.id === id)).filter((w): w is Work => !!w);
}

export function personById(id: string): Person | undefined {
  return PEOPLE.find((p) => p.id === id);
}

/** Nom d'une personne du générique d'une œuvre (catalogue de référence ou fiche soumise). */
export function creditName(work: Work, personId: string): string | undefined {
  return personById(personId)?.name ?? work.creditNames?.[personId];
}

export async function getProducer(id: string): Promise<ProducerInfo | undefined> {
  const { producers } = await dataset();
  return producers.find((p) => p.id === id) ?? PRODUCERS.find((p) => p.id === id);
}

export interface SearchResults {
  works: Work[];
  people: (Person & { works: number })[];
  countries: { code: CountryCode; name: string; works: number }[];
}

const norm = (s: string) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Recherche par titre, personne (acteur, réalisateur), producteur, pays, genre, langue (CdC 5.3). */
export async function search(q: string): Promise<SearchResults> {
  'use cache';
  cacheTag(CATALOG_TAG);
  cacheLife('hours');
  const n = norm(q.trim());
  if (n.length < 2) return { works: [], people: [], countries: [] };
  const ds = await dataset();
  const all = ds.works;
  const producerName = new Map(ds.producers.map((p) => [p.id, p.name]));
  const people = [...PEOPLE, ...ds.people].filter((p) => norm(p.name).includes(n)).map((p) => ({ ...p, works: all.filter((w) => w.credits.some((c) => c.personId === p.id)).length }));
  const peopleIds = new Set(people.map((p) => p.id));
  const works = all.filter((w) =>
    norm(w.title).includes(n) ||
    w.credits.some((c) => peopleIds.has(c.personId)) ||
    norm(producerName.get(w.producerId) ?? '').includes(n) ||
    norm(COUNTRIES[w.country].name).includes(n) ||
    w.genres.some((g) => norm(g).includes(n)) ||
    w.audioLanguages.some((l) => norm(l).includes(n)),
  ).sort((a, b) => Number(norm(b.title).startsWith(n)) - Number(norm(a.title).startsWith(n)) || b.popularity - a.popularity);
  const countries = (Object.entries(COUNTRIES) as [CountryCode, { name: string }][])
    .filter(([, c]) => norm(c.name).includes(n))
    .map(([code, c]) => ({ code, name: c.name, works: all.filter((w) => w.country === code).length }))
    .filter((c) => c.works > 0);
  return { works: works.slice(0, 24), people: people.slice(0, 6), countries };
}

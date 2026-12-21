/**
 * Service catalogue — interface stable, implémentation actuelle : données de démonstration en mémoire.
 * L'implémentation Supabase respectera la même interface (phase 3, sprint « données partagées »).
 */
import { cacheLife } from 'next/cache';
import type { AccessMode, CountryCode, Person, Work, WorkType } from '@/domain/types';
import { isVisibleToViewers } from '@/domain/production';
import { PEOPLE, PRODUCERS, WORKS } from '@/data/catalog';
import { COUNTRIES } from '@/data/reference';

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

const visible = () => WORKS.filter((w) => isVisibleToViewers(w.status));

export async function listWorks(filter: CatalogFilter = {}): Promise<Work[]> {
  'use cache';
  cacheLife('hours');
  let out = visible().filter((w) =>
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
  out = [...out].sort((a, b) =>
    sort === 'title' ? a.title.localeCompare(b.title, 'fr') : sort === 'recent' ? b.year - a.year || b.publishedAt.localeCompare(a.publishedAt) : b.popularity - a.popularity,
  );
  return out;
}

export async function getWork(slug: string): Promise<Work | null> {
  'use cache';
  cacheLife('hours');
  return visible().find((w) => w.slug === slug || w.id === slug) ?? null;
}

export async function getWorksByIds(ids: string[]): Promise<Work[]> {
  const all = visible();
  return ids.map((id) => all.find((w) => w.id === id)).filter((w): w is Work => !!w);
}

export function personById(id: string): Person | undefined {
  return PEOPLE.find((p) => p.id === id);
}

export function producerById(id: string) {
  return PRODUCERS.find((p) => p.id === id);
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
  cacheLife('hours');
  const n = norm(q.trim());
  if (n.length < 2) return { works: [], people: [], countries: [] };
  const all = visible();
  const people = PEOPLE.filter((p) => norm(p.name).includes(n)).map((p) => ({ ...p, works: all.filter((w) => w.credits.some((c) => c.personId === p.id)).length }));
  const peopleIds = new Set(people.map((p) => p.id));
  const works = all.filter((w) =>
    norm(w.title).includes(n) ||
    w.credits.some((c) => peopleIds.has(c.personId)) ||
    norm(producerById(w.producerId)?.name ?? '').includes(n) ||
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

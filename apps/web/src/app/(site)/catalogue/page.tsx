import Link from 'next/link';
import { Suspense } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import type { Metadata } from 'next';
import type { AccessMode, CountryCode, WorkType } from '@/domain/types';
import { listWorks, type CatalogFilter } from '@/services/catalog';
import { COUNTRIES, TYPE_LABEL } from '@/data/reference';
import { getSettings, taxonomy, taxonomyEntries, type TaxonomySettings } from '@/services/settings';
import { PosterCard } from '@/ui/cards';
import { cn } from '@/ui/primitives';
import { t } from '@/i18n/fr';

export const metadata: Metadata = { title: 'Catalogue' };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function parse(sp: SP, names: TaxonomySettings): CatalogFilter & { collection?: string } {
  const type = one(sp.type) as WorkType | undefined;
  const access = one(sp.acces) as AccessMode | undefined;
  const country = one(sp.pays) as CountryCode | undefined;
  return {
    type: type && type in TYPE_LABEL ? type : undefined,
    access: access && ['free', 'premium', 'rental'].includes(access) ? access : undefined,
    country: country && country in COUNTRIES ? country : undefined,
    genre: taxonomyEntries(names, 'genres').find((g) => g.name === one(sp.genre))?.name,
    language: taxonomyEntries(names, 'languages').find((l) => l.name === one(sp.langue))?.name,
    label: one(sp.label) === 'original' ? 'original' : one(sp.label) === 'exclusivite' ? 'exclusivite' : undefined,
    sort: one(sp.tri) === 'recent' ? 'recent' : one(sp.tri) === 'titre' ? 'title' : 'popularity',
  };
}

export default function CataloguePage(props: PageProps<'/catalogue'>) {
  return (
    <div className="px-5 pt-8 sm:px-10 lg:px-16">
      <Suspense fallback={<CatalogueSkeleton />}>
        <Catalogue searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

const PARAM: Record<string, string> = { type: 'type', access: 'acces', country: 'pays', genre: 'genre', language: 'langue', label: 'label', sort: 'tri' };

async function Catalogue({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const [{ taxonomy: names }, shown] = await Promise.all([getSettings(), taxonomy()]);
  const f = parse(sp, names);
  const works = await listWorks(f);
  const href = (patch: Partial<Record<keyof typeof PARAM, string | undefined>>) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...{ type: f.type, access: f.access, country: f.country, genre: f.genre, language: f.language, label: f.label, sort: f.sort === 'popularity' ? undefined : f.sort === 'title' ? 'titre' : f.sort }, ...patch })) {
      if (v) q.set(PARAM[k], v);
    }
    const s = q.toString();
    return s ? `/catalogue?${s}` : '/catalogue';
  };
  const title = f.type ? TYPE_LABEL[f.type].many : f.label === 'original' ? 'Originaux Yiroplay' : 'Tout le catalogue';
  const chips: [string, keyof typeof PARAM][] = [];
  if (f.country) chips.push([`Pays : ${COUNTRIES[f.country].name}`, 'country']);
  if (f.genre) chips.push([`Genre : ${f.genre}`, 'genre']);
  if (f.language) chips.push([`Langue : ${f.language}`, 'language']);
  if (f.access) chips.push([`Accès : ${{ free: t.access.free, premium: t.access.premium, rental: t.access.rental, premium_or_rental: t.access.premium }[f.access]}`, 'access']);

  return (
    <>
      <div className="flex flex-wrap items-end gap-5">
        <div>
          <p className="kicker">{t.catalogue.title}</p>
          <h1 className="mt-2 text-[34px] font-black tracking-tight sm:text-[42px]">{title}</h1>
        </div>
        <div className="ml-auto flex items-center gap-2 text-[13px] text-sand">
          {t.catalogue.results(works.length)} · {t.catalogue.sort}
          {(['popularity', 'recent', 'title'] as const).map((s) => (
            <Link key={s} href={href({ sort: s === 'popularity' ? undefined : s === 'title' ? 'titre' : 'recent' })} className={cn('rounded-full border px-3 py-1.5 text-xs font-semibold', f.sort === s ? 'border-ivory bg-ivory text-ink' : 'border-line-2 text-sand hover:text-ivory')}>
              {{ popularity: 'Popularité', recent: 'Récents', title: 'A → Z' }[s]}
            </Link>
          ))}
        </div>
      </div>

      <nav aria-label="Types" className="no-scrollbar mt-6 flex gap-6 overflow-x-auto border-b border-line">
        {([undefined, 'film', 'serie', 'documentaire', 'court-metrage'] as (WorkType | undefined)[]).map((ty) => (
          <Link key={ty ?? 'all'} href={href({ type: ty })} className={cn('relative shrink-0 pb-3 text-sm font-semibold', f.type === ty ? 'text-ivory after:absolute after:inset-x-0 after:-bottom-px after:h-[3px] after:rounded-full after:bg-ember' : 'text-taupe hover:text-sand')}>
            {ty ? TYPE_LABEL[ty].many : 'Tout'}
          </Link>
        ))}
      </nav>

      <form action="/catalogue" className="mt-5 flex flex-wrap items-center gap-2.5" aria-label={t.catalogue.filters}>
        <SlidersHorizontal className="size-[18px] text-sand" aria-hidden="true" />
        {f.type && <input type="hidden" name="type" value={f.type} />}
        <Select name="pays" label="Pays" value={f.country} options={(Object.keys(COUNTRIES) as CountryCode[]).filter((c) => COUNTRIES[c].demo).map((c) => [c, COUNTRIES[c].name])} />
        <Select name="genre" label="Genre" value={f.genre} options={shown.genres.map((g) => [g, g])} />
        <Select name="langue" label="Langue" value={f.language} options={shown.languages.map((l) => [l, l])} />
        <Select name="acces" label="Accès" value={f.access} options={[['free', t.access.free], ['premium', t.access.premium], ['rental', t.access.rental]]} />
        <button className="h-[34px] rounded-full bg-ember px-4 text-[13px] font-bold text-ink">Filtrer</button>
        {chips.map(([label, key]) => (
          <Link key={key} href={href({ [key]: undefined })} className="flex h-[34px] items-center gap-1.5 rounded-full border border-ember bg-ember/10 px-3.5 text-[13px] font-semibold text-amber">
            {label} <X className="size-3.5" aria-label="retirer" />
          </Link>
        ))}
        {chips.length > 0 && <Link href={href({ country: undefined, genre: undefined, language: undefined, access: undefined })} className="ml-1 text-[13px] font-semibold text-amber underline underline-offset-4">{t.actions.reset}</Link>}
      </form>

      {works.length ? (
        <div className="mt-7 grid grid-cols-[repeat(auto-fill,minmax(138px,1fr))] gap-x-3 gap-y-5 sm:grid-cols-[repeat(auto-fill,minmax(176px,1fr))] sm:gap-x-4">
          {works.map((w) => <div key={w.id} className="[&>a]:w-full"><PosterCard work={w} /></div>)}
        </div>
      ) : (
        <p className="mt-16 text-center text-sand">{t.catalogue.empty}</p>
      )}
    </>
  );
}

function Select({ name, label, value, options }: { name: string; label: string; value?: string; options: (readonly [string, string])[] }) {
  return (
    <label className="relative">
      <span className="sr-only">{label}</span>
      <select name={name} defaultValue={value ?? ''} className={cn('h-[34px] cursor-pointer appearance-none rounded-full border bg-white/3 pl-3.5 pr-8 text-[13px] font-semibold', value ? 'border-ember text-amber' : 'border-line-2 text-sand')}>
        <option value="" className="bg-surface">{label} : tous</option>
        {options.map(([v, l]) => <option key={v} value={v} className="bg-surface text-ivory">{l}</option>)}
      </select>
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-taupe">▼</span>
    </label>
  );
}

function CatalogueSkeleton() {
  return (
    <div aria-busy="true" aria-label="Chargement du catalogue">
      <div className="h-10 w-60 rounded-lg bg-white/6" />
      <div className="mt-8 grid grid-cols-[repeat(auto-fill,minmax(138px,1fr))] gap-4 sm:grid-cols-[repeat(auto-fill,minmax(176px,1fr))]">
        {Array.from({ length: 14 }).map((_, i) => <div key={i} className="aspect-[2/3] animate-pulse rounded-card bg-white/6" />)}
      </div>
    </div>
  );
}

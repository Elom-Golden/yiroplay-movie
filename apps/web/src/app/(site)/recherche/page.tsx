import Link from 'next/link';
import { Suspense } from 'react';
import { MapPin, Search, TrendingUp } from 'lucide-react';
import type { Metadata } from 'next';
import { search } from '@/services/catalog';
import { PosterCard } from '@/ui/cards';
import { t } from '@/i18n/fr';

export const metadata: Metadata = { title: 'Recherche' };

const POPULAR = ['Ọmọ Ọba', 'Comédie', 'Éwé', 'Ghana', 'Halima Danjuma', 'Documentaire'];

export default function SearchPage(props: PageProps<'/recherche'>) {
  return (
    <div className="mx-auto max-w-[1100px] px-5 pt-8 sm:px-10">
      <h1 className="sr-only">{t.search.title}</h1>
      <Suspense fallback={<SearchForm q="" />}>
        <Results searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

function SearchForm({ q }: { q: string }) {
  return (
    <form action="/recherche" role="search" className="flex h-14 items-center gap-3 rounded-full border border-ember bg-white/4 px-5 shadow-[0_0_0_4px_rgba(255,122,26,.14)] sm:h-16 sm:px-6">
      <Search className="size-5 shrink-0 text-amber" aria-hidden="true" />
      <label htmlFor="q" className="sr-only">{t.search.placeholder}</label>
      <input id="q" name="q" defaultValue={q} autoFocus placeholder={t.search.placeholder} className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-taupe sm:text-lg" />
      <button className="rounded-full bg-ember px-4 py-2 text-sm font-bold text-ink">OK</button>
    </form>
  );
}

async function Results({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw ?? '').slice(0, 80);
  const r = await search(q);
  const none = q.trim().length >= 2 && !r.works.length && !r.people.length && !r.countries.length;
  return (
    <>
      <SearchForm q={q} />
      {q.trim().length < 2 && (
        <div className="mt-9">
          <h2 className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.2em] text-taupe">{t.search.popular}</h2>
          <div className="flex flex-wrap gap-2">
            {POPULAR.map((p) => <Link key={p} href={`/recherche?q=${encodeURIComponent(p)}`} className="flex h-[34px] items-center gap-1.5 rounded-full border border-line-2 px-3.5 text-[13px] font-semibold text-sand hover:text-ivory"><TrendingUp className="size-3.5" />{p}</Link>)}
          </div>
        </div>
      )}
      {none && (
        <div className="mt-16 text-center">
          <Search className="mx-auto size-10 text-taupe" />
          <p className="mt-3 text-xl font-extrabold">{t.search.none}</p>
          <p className="mt-1 text-sand">{t.search.noneHint}</p>
          <div className="mt-4 flex justify-center gap-2"><Link href="/explorer" className="rounded-full border border-line-2 px-3.5 py-2 text-sm">Explorer l’Afrique</Link><Link href="/catalogue" className="rounded-full border border-line-2 px-3.5 py-2 text-sm">Catalogue</Link></div>
        </div>
      )}
      {r.countries.length > 0 && (
        <section className="mt-9"><h2 className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.2em] text-taupe">{t.search.countries}</h2>
          <div className="flex flex-wrap gap-3">{r.countries.map((c) => <Link key={c.code} href={`/catalogue?pays=${c.code}`} className="flex items-center gap-3 rounded-panel border border-line bg-white/4 px-4 py-3"><MapPin className="size-5 text-amber" /><span><b>{c.name}</b><span className="block text-xs text-taupe">{c.works} œuvres</span></span></Link>)}</div>
        </section>
      )}
      {r.people.length > 0 && (
        <section className="mt-9"><h2 className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.2em] text-taupe">{t.search.people}</h2>
          <ul className="flex flex-wrap gap-5">{r.people.map((p) => <li key={p.id} className="flex items-center gap-3"><span className="flex size-11 items-center justify-center rounded-full bg-[linear-gradient(135deg,#7FD36B,#1F6B1C)] font-extrabold">{p.name.split(' ').map((x) => x[0]).join('').slice(0, 2)}</span><span><b className="text-sm">{p.name}</b><span className="block text-xs text-taupe">{p.works} œuvre{p.works > 1 ? 's' : ''}</span></span></li>)}</ul>
        </section>
      )}
      {r.works.length > 0 && (
        <section className="mt-9"><h2 className="mb-4 text-[11px] font-extrabold uppercase tracking-[0.2em] text-taupe">{t.search.works} · {r.works.length}</h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(138px,1fr))] gap-4 sm:grid-cols-[repeat(auto-fill,minmax(160px,1fr))]">{r.works.map((w) => <div key={w.id} className="[&>a]:w-full"><PosterCard work={w} size="sm" /></div>)}</div>
        </section>
      )}
    </>
  );
}

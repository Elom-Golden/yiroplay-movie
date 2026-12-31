import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import type { CountryCode } from '@/domain/types';
import { taxonomy } from '@/services/settings';
import { listWorks } from '@/services/catalog';
import { COUNTRIES } from '@/data/reference';

export const metadata: Metadata = { title: 'Explorer l’Afrique' };

const GLOW: Partial<Record<CountryCode, string>> = { TG: '#FF9A3D', NG: '#3AAA35', GH: '#F2C14E', CI: '#FF7A1A', SN: '#7FD36B', CM: '#6FD3E0', ZA: '#8F84FF' };

export default async function ExplorePage() {
  const [works, { languages }] = await Promise.all([listWorks(), taxonomy()]);
  const countries = (Object.keys(GLOW) as CountryCode[]).map((c) => ({
    code: c, name: COUNTRIES[c].name, count: works.filter((w) => w.country === c).length,
    langs: [...new Set(works.filter((w) => w.country === c).flatMap((w) => w.audioLanguages))].slice(0, 3),
  }));
  return (
    <div className="relative px-5 pt-10 sm:px-10 lg:px-16">
      <div className="motif pointer-events-none absolute inset-0 opacity-[.035]" aria-hidden="true" />
      <p className="kicker relative">Explorer l’Afrique</p>
      <h1 className="relative mb-2 mt-2.5 text-[34px] font-black tracking-tight sm:text-[46px]">Un continent, <span className="accent">mille récits</span></h1>
      <p className="relative max-w-[640px] text-[15px] leading-relaxed text-sand">Parcourez le catalogue par pays d’origine ou par langue parlée. Chaque fiche distingue la langue audio des sous-titres disponibles.</p>

      <h2 className="relative mb-3 mt-9 text-[11px] font-extrabold uppercase tracking-[0.2em] text-taupe">Par pays</h2>
      <div className="relative grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {countries.map((c) => (
          <Link key={c.code} href={`/catalogue?pays=${c.code}`} className="group relative h-[120px] overflow-hidden rounded-panel border border-line bg-white/4 p-4 transition hover:border-ember sm:h-[150px] sm:p-5">
            <div className="absolute -right-10 -top-10 size-44 rounded-full opacity-60 transition group-hover:opacity-90" style={{ background: `radial-gradient(circle, ${GLOW[c.code]}88, transparent 70%)` }} />
            <div className="relative text-lg font-extrabold sm:text-2xl">{c.name}</div>
            <div className="relative mt-1 hidden text-[12.5px] text-sand sm:block">{c.langs.join(' · ')}</div>
            <div className="absolute bottom-4 left-4 flex items-center gap-1 text-[13px] font-bold sm:left-5">{c.count} œuvres <ArrowRight className="size-3.5" /></div>
          </Link>
        ))}
        <div className="flex h-[120px] flex-col justify-center rounded-panel border border-dashed border-line-2 p-5 text-[13px] text-sand sm:h-[150px]">D’autres pays arrivent au fil des partenariats.</div>
      </div>

      <h2 className="relative mb-3 mt-9 text-[11px] font-extrabold uppercase tracking-[0.2em] text-taupe">Par langue</h2>
      <div className="relative flex flex-wrap gap-2.5">
        {languages.map((l) => (
          <Link key={l} href={`/voix-du-pays?langue=${encodeURIComponent(l)}`} className="flex h-10 items-center rounded-full border border-line-2 bg-white/3 px-4 text-sm font-semibold text-sand hover:border-ember hover:text-amber">{l}</Link>
        ))}
      </div>
    </div>
  );
}

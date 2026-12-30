import Link from 'next/link';
import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import type { Work } from '@/domain/types';
import { COUNTRIES, TYPE_LABEL } from '@/data/reference';
import { creditName } from '@/services/catalog';
import { AccessBadge, LabelBadge, PlayIcon, PosterArt, cn } from './primitives';
import { t } from '@/i18n/fr';

/** Carte affiche 2:3 — catalogue, rangées. Survol / focus : contour orange et ombre teintée (PDF §7). */
export function PosterCard({ work, size = 'md', priority }: { work: Work; size?: 'sm' | 'md' | 'lg'; priority?: boolean }) {
  const w = { sm: 'w-[124px] sm:w-[150px]', md: 'w-[138px] sm:w-[176px]', lg: 'w-[160px] sm:w-[210px]' }[size];
  const director = work.credits.find((c) => c.role === 'realisation');
  return (
    <Link
      href={`/oeuvre/${work.slug}`}
      className={cn(w, 'group relative block aspect-[2/3] shrink-0 overflow-hidden rounded-card outline-none transition-transform duration-250 ease-cine hover:-translate-y-1 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ember')}
      style={{ boxShadow: `0 18px 40px -14px ${work.palette[1]}88` }}
      aria-label={`${work.title} — ${TYPE_LABEL[work.type].one}, ${COUNTRIES[work.country].name}`}
      prefetch={priority ? true : undefined}
    >
      <PosterArt work={work} />
      <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(10,8,16,.88),rgba(10,8,16,0)_52%)]" />
      <div className="absolute left-2.5 top-2.5 z-10 flex gap-1">
        <AccessBadge access={work.access} />
        {work.labels.includes('original') ? <LabelBadge label="original" short /> : work.labels.includes('nouveaute') ? <LabelBadge label="nouveaute" short /> : null}
      </div>
      <div className="absolute inset-x-3 bottom-3 z-10">
        <div className="mb-1.5 text-[9px] font-light uppercase tracking-[0.3em] text-white/70">{COUNTRIES[work.country].name}</div>
        <div className="text-[15px] font-extrabold leading-[1.05] tracking-tight sm:text-[17px]">{work.title}</div>
        {director && creditName(work, director.personId) && size !== 'sm' && <div className="mt-1.5 hidden truncate text-[7px] uppercase tracking-[0.14em] text-white/45 sm:block">Un film de {creditName(work, director.personId)}</div>}
      </div>
      <div className="pointer-events-none absolute inset-0 rounded-card ring-0 ring-ember transition group-hover:ring-3" />
    </Link>
  );
}

/** Carte paysage 16:9 avec progression (reprise de lecture). */
export function ResumeCard({ work, progress, subtitle }: { work: Work; progress: number; subtitle?: string }) {
  return (
    <Link href={`/lecture/${work.slug}`} prefetch={false} className="group relative block aspect-video w-[250px] shrink-0 overflow-hidden rounded-xl sm:w-[318px]">
      <PosterArt work={work} landscape />
      <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(10,8,16,.9),rgba(10,8,16,0)_60%)]" />
      <span className="absolute right-3 top-3 z-10 flex size-[34px] items-center justify-center rounded-full border border-white/25 bg-night-2/60 text-white transition group-hover:bg-ember group-hover:text-ink">
        <PlayIcon className="size-3.5" />
      </span>
      <div className="absolute inset-x-3.5 bottom-5 z-10">
        <b className="block text-[15px]">{work.title}</b>
        <span className="text-[11.5px] text-sand">{subtitle ?? `${TYPE_LABEL[work.type].one} · ${COUNTRIES[work.country].name}`}</span>
      </div>
      <div className="absolute inset-x-3.5 bottom-2 z-10 h-1 overflow-hidden rounded-full bg-white/18" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Progression">
        <div className="h-full rounded-full bg-green" style={{ width: `${progress}%` }} />
      </div>
    </Link>
  );
}

/** Rangée horizontale défilante. */
export function Row({ title, sub, href, children }: { title: string; sub?: string; href?: string; children: ReactNode }) {
  return (
    <section className="mt-9" aria-label={title}>
      <div className="mb-3.5 flex items-baseline gap-3.5 px-5 sm:px-10 lg:px-16">
        <h2 className="text-[17px] font-bold tracking-tight sm:text-[19px]">{title}</h2>
        {sub && <span className="hidden text-[10.5px] font-light uppercase tracking-[0.32em] text-taupe sm:inline">{sub}</span>}
        {href && (
          <Link href={href} className="ml-auto flex items-center gap-1 text-[13px] font-semibold text-sand hover:text-ivory">
            {t.actions.seeAll} <ChevronRight className="size-4" />
          </Link>
        )}
      </div>
      <div className="no-scrollbar flex gap-3 overflow-x-auto scroll-smooth px-5 pb-6 pt-1 sm:gap-4 sm:px-10 lg:px-16">{children}</div>
    </section>
  );
}

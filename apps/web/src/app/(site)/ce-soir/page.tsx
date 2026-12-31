import Link from 'next/link';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { RefreshCw } from 'lucide-react';
import { MOODS, TIMES, tonight, type Mood } from '@/domain/recommend';
import { COUNTRIES, TYPE_LABEL } from '@/data/reference';
import { listWorks } from '@/services/catalog';
import { taxonomy } from '@/services/settings';
import { readTastes } from '@/services/taste';
import { PosterCard } from '@/ui/cards';
import { formatDuration } from '@/ui/format';
import { Button, ButtonLink } from '@/ui/primitives';
import { reasonText } from '@/ui/reco';
import { t } from '@/i18n/fr';

export const metadata: Metadata = { title: 'Ce soir' };

export default function TonightPage(props: PageProps<'/ce-soir'>) {
  return (
    <div className="mx-auto max-w-[1100px] px-5 pt-10 sm:px-10">
      <h1 className="text-[34px] font-black tracking-tight sm:text-[46px]">{t.tonight.title} <span className="accent">{t.tonight.accent}</span></h1>
      <p className="mt-2 max-w-[640px] text-[15px] leading-relaxed text-sand">{t.tonight.intro}</p>
      <Suspense fallback={<div className="mt-7 h-96 animate-pulse rounded-panel bg-white/5" />}><Tonight searchParams={props.searchParams} /></Suspense>
    </div>
  );
}

const hours = (m: number) => (m < 60 ? `${m} min` : m === 60 ? '1 heure' : m === 90 ? '1 h 30' : '2 h 30');

async function Tonight({ searchParams }: Pick<PageProps<'/ce-soir'>, 'searchParams'>) {
  const [sp, works, { languages }, { input }] = await Promise.all([searchParams, listWorks(), taxonomy(), readTastes()]);
  const minutes = TIMES.find((m) => String(m) === sp.temps);
  const mood = (Object.keys(MOODS) as Mood[]).find((m) => m === sp.humeur);
  const language = languages.find((l) => l === sp.langue);
  const page = typeof sp.suite === 'string' && /^\d{1,3}$/.test(sp.suite) ? Number(sp.suite) : 0;
  const asked = 'temps' in sp || 'humeur' in sp || 'langue' in sp;
  const r = tonight(works, input, { minutes, mood, language }, page);
  const more = `/ce-soir?${new URLSearchParams({ temps: String(minutes ?? ''), humeur: mood ?? '', langue: language ?? '', suite: String(page + 1) })}`;
  return (
    <>
      <form action="/ce-soir" className="mt-7 grid gap-3 rounded-panel border border-line bg-white/4 p-4 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end sm:p-5">
        <Choice name="temps" label={t.tonight.time} value={minutes ? String(minutes) : ''} options={TIMES.map((m) => [String(m), hours(m)])} />
        <Choice name="humeur" label={t.tonight.mood} value={mood ?? ''} options={(Object.keys(MOODS) as Mood[]).map((m) => [m, MOODS[m].label])} />
        <Choice name="langue" label={t.tonight.language} value={language ?? ''} options={languages.map((l) => [l, l])} />
        <Button type="submit">{t.tonight.cta}</Button>
      </form>
      {asked && (
        <section className="mt-8" aria-label="Propositions" aria-live="polite">
          {r.relaxed && <p className="mb-5 rounded-xl border border-amber/30 bg-amber/8 px-4 py-3 text-[13.5px] text-sand">{t.tonight.relaxed[r.relaxed]}</p>}
          {r.picks.length === 0 ? <p className="py-10 text-center text-sand">{t.tonight.none}</p> : (
            <ul className="grid gap-4 md:grid-cols-3">
              {r.picks.map(({ work: w, reason }) => (
                <li key={w.id} className="flex gap-4 rounded-panel border border-line bg-white/4 p-4 md:flex-col">
                  <div className="w-[104px] shrink-0 md:w-full [&>a]:w-full"><PosterCard work={w} size="sm" /></div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-[17px] font-extrabold leading-tight"><Link href={`/oeuvre/${w.slug}`} className="hover:text-amber">{w.title}</Link></h2>
                    <p className="mt-1 text-[12.5px] text-taupe">{TYPE_LABEL[w.type].one} · {COUNTRIES[w.country].name} · {formatDuration(w.durationMin)}{w.type === 'serie' && ' par épisode'}</p>
                    <p className="mt-1 text-[12.5px] text-taupe">{w.genres.join(', ')} · {w.audioLanguages.join(', ')}</p>
                    <p className="mt-2.5 text-[13px] font-semibold text-amber">{reasonText(reason)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {r.total > 3 && <div className="mt-6 text-center"><ButtonLink href={more} scroll={false} prefetch={false} variant="secondary"><RefreshCw className="size-4" aria-hidden="true" />{t.tonight.more}</ButtonLink></div>}
        </section>
      )}
    </>
  );
}

function Choice({ name, label, value, options }: { name: string; label: string; value: string; options: [string, string][] }) {
  return (
    <div>
      <label htmlFor={`ce-soir-${name}`} className="text-[13px] font-semibold text-sand">{label}</label>
      <select id={`ce-soir-${name}`} key={value} name={name} defaultValue={value} className="mt-1.5 h-12 w-full rounded-xl border border-line-2 bg-night px-4 text-[15px] font-semibold [&>option]:bg-night">
        <option value="">{t.tonight.any}</option>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );
}

import Link from 'next/link';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { isAvailableIn } from '@/domain/access';
import { requestable } from '@/domain/demand';
import { listWorks } from '@/services/catalog';
import { readCountry, readState } from '@/services/session';
import { taxonomy } from '@/services/settings';
import { myVotes, readTastes, voteTotals } from '@/services/taste';
import { PosterCard, Row } from '@/ui/cards';
import { ButtonLink, cn } from '@/ui/primitives';
import { AskButton } from '@/ui/voices-client';
import { t } from '@/i18n/fr';

export const metadata: Metadata = { title: 'Voix du pays' };

export default function VoicesPage(props: PageProps<'/voix-du-pays'>) {
  return (
    <div className="relative pt-10">
      <div className="motif pointer-events-none absolute inset-0 opacity-[.035]" aria-hidden="true" />
      <div className="relative px-5 sm:px-10 lg:px-16">
        <p className="kicker">{t.voices.name}</p>
        <h1 className="mb-2 mt-2.5 text-[34px] font-black tracking-tight sm:text-[46px]">{t.voices.title} <span className="accent">{t.voices.accent}</span></h1>
        <p className="max-w-[640px] text-[15px] leading-relaxed text-sand">{t.voices.intro}</p>
      </div>
      <Suspense fallback={<div className="mx-5 mt-8 h-96 animate-pulse rounded-panel bg-white/5 sm:mx-10 lg:mx-16" />}><Voices searchParams={props.searchParams} /></Suspense>
    </div>
  );
}

async function Voices({ searchParams }: Pick<PageProps<'/voix-du-pays'>, 'searchParams'>) {
  const [sp, { languages }, all, country, totals, mine, s, { input }] = await Promise.all([searchParams, taxonomy(), listWorks(), readCountry(), voteTotals(), myVotes(), readState(), readTastes()]);
  const works = all.filter((w) => isAvailableIn(w, country));
  const spoken = languages.map((l) => ({ l, n: works.filter((w) => w.audioLanguages.includes(l)).length }));
  // Sans choix : une langue des goûts, sinon l'éwé, langue du pays de lancement.
  const language = languages.find((l) => l === sp.langue) ?? input.tastes.languages.find((l) => languages.includes(l) && l !== 'Français' && l !== 'Anglais') ?? languages.find((l) => l === 'Éwé') ?? languages[0];
  if (!language) return null;
  const listen = works.filter((w) => w.audioLanguages.includes(language));
  const read = works.filter((w) => !w.audioLanguages.includes(language) && w.subtitleLanguages.includes(language));
  const votes = (id: string) => totals.filter((v) => v.work_id === id && v.language === language).reduce((n, v) => n + v.votes, 0);
  const ask = works.filter((w) => requestable(w, languages).includes(language)).sort((a, b) => votes(b.id) - votes(a.id) || b.popularity - a.popularity).slice(0, 12);
  return (
    <>
      <nav aria-label="Langues" className="relative mt-7 flex flex-wrap gap-2.5 px-5 sm:px-10 lg:px-16">
        {spoken.map(({ l, n }) => (
          <Link key={l} href={`/voix-du-pays?langue=${encodeURIComponent(l)}`} scroll={false} aria-current={l === language ? 'page' : undefined}
            className={cn('flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold', l === language ? 'border-ember bg-ember/12 text-ivory' : 'border-line-2 bg-white/3 text-sand hover:border-ember hover:text-amber')}>
            {l}<span className="text-xs text-taupe">{n}</span>
          </Link>
        ))}
      </nav>
      {listen.length > 0
        ? <Row title={t.voices.listen(language)} href={`/catalogue?langue=${encodeURIComponent(language)}`}>{listen.map((w) => <PosterCard key={w.id} work={w} />)}</Row>
        : <p className="relative mt-9 px-5 text-sand sm:px-10 lg:px-16">Aucune œuvre n’est encore parlée dans cette langue. Demandez-la ci-dessous.</p>}
      {read.length > 0 && <Row title={t.voices.read(language)}>{read.map((w) => <PosterCard key={w.id} work={w} />)}</Row>}
      {ask.length > 0 && (
        <Row title={t.voices.ask(language)} sub={t.voices.askSub}>
          {ask.map((w) => (
            <div key={w.id} className="w-[138px] shrink-0 sm:w-[176px]">
              <PosterCard work={w} />
              {s && <AskButton workId={w.id} title={w.title} choice={{ language, votes: votes(w.id), mine: mine.find((v) => v.work_id === w.id && v.language === language)?.kind ?? null }} />}
            </div>
          ))}
        </Row>
      )}
      <div className="relative mt-2 flex flex-wrap items-center gap-4 px-5 sm:px-10 lg:px-16">
        {!s && <ButtonLink href={`/connexion?suite=${encodeURIComponent(`/voix-du-pays?langue=${encodeURIComponent(language)}`)}`} size="sm">{t.voices.login}</ButtonLink>}
        <p className="text-[12px] text-taupe">{t.voices.note}</p>
      </div>
    </>
  );
}

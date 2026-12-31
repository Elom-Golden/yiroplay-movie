import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { Gauge, Subtitles, Volume2 } from 'lucide-react';
import type { Metadata } from 'next';
import { WORKS } from '@/data/catalog';
import { COUNTRIES, TYPE_LABEL } from '@/data/reference';
import { estimateBytes, formatBytes } from '@/domain/data-budget';
import { creditName, getProducer, getWork, listWorks } from '@/services/catalog';
import { PosterCard, Row } from '@/ui/cards';
import { AccessBadge, LabelBadge, PlayIcon, PosterArt, SplitTitle } from '@/ui/primitives';
import { VoicesCard } from '@/ui/voices';
import { WorkActions } from '@/ui/work-actions';
import { formatDuration } from '@/ui/format';
import { t } from '@/i18n/fr';

export async function generateStaticParams() {
  return WORKS.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata(props: PageProps<'/oeuvre/[slug]'>): Promise<Metadata> {
  const w = await getWork((await props.params).slug);
  return { title: w ? w.title : 'Œuvre introuvable' };
}

const ROLE: Record<string, string> = { realisation: 'Réalisation', interpretation: 'Rôle principal', production: 'Production', scenario: 'Scénario' };

export default function WorkPage(props: PageProps<'/oeuvre/[slug]'>) {
  // Fiches pré-calculées pour le catalogue de référence ; rendues à la demande pour les œuvres publiées pendant la démo.
  return <Suspense fallback={<div className="h-[70vh] animate-pulse bg-white/3" />}><WorkContent params={props.params} /></Suspense>;
}

async function WorkContent({ params }: { params: PageProps<'/oeuvre/[slug]'>['params'] }) {
  const { slug } = await params;
  const work = await getWork(slug);
  if (!work) notFound();
  const similar = (await listWorks({ genre: work.genres[0] })).filter((w) => w.id !== work.id).slice(0, 10);
  const producer = await getProducer(work.producerId);
  const info: [string, string][] = [
    [t.detail.country, COUNTRIES[work.country].name],
    [t.detail.year, String(work.year)],
    [t.detail.duration, work.type === 'serie' ? `${work.seasons?.length ?? 1} saison(s) · ${formatDuration(work.durationMin)} / épisode` : formatDuration(work.durationMin)],
    [t.detail.genre, work.genres.join(', ')],
    [t.detail.rating, work.ageRating === 'TP' ? 'Tous publics' : work.ageRating],
    [t.detail.producer, producer?.name ?? '—'],
  ];

  return (
    <>
      <section className="relative overflow-hidden" aria-label={work.title}>
        <div className="absolute inset-0" style={{ background: `radial-gradient(70% 60% at 75% 10%, ${work.palette[1]}77, transparent 70%)` }} />
        <div className="absolute inset-y-0 right-0 w-full lg:left-[30%]"><PosterArt work={work} landscape hero /></div>
        <div className="absolute inset-0 bg-[linear-gradient(0deg,#0F0D16_2%,rgba(15,13,22,.45)_60%,rgba(15,13,22,.6)_100%)] lg:bg-[linear-gradient(90deg,rgba(15,13,22,.97)_0%,rgba(15,13,22,.75)_40%,rgba(15,13,22,.1)_75%),linear-gradient(0deg,#0F0D16_0%,rgba(15,13,22,0)_50%)]" />
        <div className="relative z-10 px-5 pb-10 pt-56 sm:px-10 lg:px-16 lg:pb-14 lg:pt-16">
          <div className="max-w-[720px]">
            <div className="mb-3.5 flex flex-wrap gap-2">
              <AccessBadge access={work.access} />
              {work.labels.map((l) => <LabelBadge key={l} label={l} />)}
            </div>
            <p className="kicker">{COUNTRIES[work.country].name} · {work.year} · {TYPE_LABEL[work.type].one} · {work.genres[0]}</p>
            <h1 className="my-3 text-[38px] font-black leading-[.95] tracking-[-0.025em] sm:text-[56px] lg:text-[72px]"><SplitTitle title={work.title} /></h1>
            <div className="flex flex-wrap items-center gap-2.5 text-[13.5px] font-semibold text-sand">
              <span>{work.seasons ? `${work.seasons.length} saison${work.seasons.length > 1 ? 's' : ''} · ${work.seasons.reduce((n, s) => n + s.episodes.length, 0)} épisodes` : formatDuration(work.durationMin)}</span> · <span className="rounded border border-line-2 px-1.5">{work.ageRating === 'TP' ? 'Tous publics' : work.ageRating}</span> · <span>{work.freeLicence?.maxQuality === '480p' ? 'SD' : 'HD'}</span>
            </div>
            <p className="my-5 max-w-[600px] text-[15px] leading-relaxed text-sand">{work.synopsis}</p>
            <Suspense fallback={<div className="h-20" aria-busy="true" />}>
              <WorkActions work={work} withReactions />
            </Suspense>
          </div>
        </div>
      </section>

      <section className="grid gap-12 px-5 pt-6 sm:px-10 lg:grid-cols-[1fr_480px] lg:px-16">
        <div>
          <h2 className="mb-5 text-lg font-bold">{t.detail.about}</h2>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
            {info.map(([k, v]) => (
              <div key={k}><dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-taupe">{k}</dt><dd className="mt-1 text-sm font-semibold">{v}</dd></div>
            ))}
          </dl>
          {/* Langues audio et sous-titres présentés séparément (Q33) */}
          <div className="mt-7 flex flex-wrap gap-8">
            <LangList icon={<Volume2 className="size-3.5" />} title={t.detail.audio} items={work.audioLanguages} />
            <LangList icon={<Subtitles className="size-3.5" />} title={t.detail.subtitles} items={work.subtitleLanguages} />
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-panel border border-line bg-white/4 px-4 py-3 text-[13px] text-sand">
            <span className="flex items-center gap-2 font-bold text-ivory"><Gauge className="size-4 text-amber" aria-hidden="true" />{t.data.estimate}{work.type === 'serie' && ` ${t.data.perEpisode}`}</span>
            {(['240p', '360p', work.freeLicence?.maxQuality ?? '1080p'] as const).map((q) => <span key={q}>{q} : <b className="text-ivory">{formatBytes(estimateBytes(work.durationMin * 60, q))}</b></span>)}
            <Link href="/compte/donnees" className="font-semibold text-amber underline underline-offset-4">{t.data.setBudget}</Link>
          </div>
          <Suspense fallback={null}><VoicesCard work={work} /></Suspense>
          {work.freeLicence && (
            <p className="mt-4 rounded-panel border border-line bg-white/4 px-4 py-3 text-[13px] leading-relaxed text-sand">
              <b className="text-ivory">{t.detail.licence}</b> · {t.detail.licenceText} <a href={work.freeLicence.licenceUrl} target="_blank" rel="noreferrer license" className="font-semibold text-amber underline underline-offset-4">{work.freeLicence.licence}</a>. {work.freeLicence.credit}. <a href={work.freeLicence.sourceUrl} target="_blank" rel="noreferrer" className="font-semibold text-amber underline underline-offset-4">{t.detail.licenceSource}</a>
            </p>
          )}
          {work.seasons && (
            <div className="mt-9">
              <h2 className="mb-4 text-lg font-bold">{t.detail.seasons}</h2>
              {work.seasons.map((s) => (
                <div key={s.number} className="mb-5">
                  <p className="mb-2 text-sm font-bold text-sand">Saison {s.number} · {s.episodes.length} {t.detail.episodes}</p>
                  <ol className="divide-y divide-line rounded-panel border border-line bg-white/3">
                    {s.episodes.map((e) => (
                      <li key={e.id}>
                        <Link href={`/lecture/${work.slug}?episode=${e.id}`} prefetch={false} className="group flex items-center gap-4 px-4 py-3 text-sm hover:bg-white/5">
                          <span className="w-6 font-extrabold text-taupe">{e.number}</span>
                          <span className="flex-1 font-semibold group-hover:text-amber">{e.title}</span>
                          <span className="text-xs text-taupe">{e.durationMin} min</span>
                          <PlayIcon className="size-3.5 text-taupe group-hover:text-amber" />
                        </Link>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          )}
        </div>
        <div>
          <h2 className="mb-5 text-lg font-bold">{t.detail.team}</h2>
          <ul className="grid grid-cols-2 gap-4">
            {work.credits.map((c) => {
              const name = creditName(work, c.personId) ?? '—';
              const initials = name.split(' ').map((x) => x[0]).join('').slice(0, 2);
              return (
                <li key={c.personId + c.role} className="flex items-center gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#FF9A3D,#6B1F3A)] text-sm font-extrabold">{initials}</span>
                  <span><b className="block text-[13.5px]">{name}</b><span className="text-[11.5px] text-taupe">{ROLE[c.role]}</span></span>
                </li>
              );
            })}
            {producer && (
              <li className="flex items-center gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#7FD36B,#1F6B1C)] text-sm font-extrabold">{producer.name.slice(0, 2).toUpperCase()}</span>
                <span><b className="block text-[13.5px]">{producer.name}</b><span className="text-[11.5px] text-taupe">Production · {producer.city}</span></span>
              </li>
            )}
          </ul>
        </div>
      </section>

      {similar.length > 0 && <Row title={t.detail.similar}>{similar.map((w) => <PosterCard key={w.id} work={w} size="sm" />)}</Row>}
    </>
  );
}

function LangList({ icon, title, items }: { icon: React.ReactNode; title: string; items: string[] }) {
  return (
    <div>
      <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.2em] text-taupe">{icon}{title}</h3>
      <ul className="flex flex-wrap gap-1.5">{(items.length ? items : [t.detail.none]).map((l) => <li key={l} className="rounded-full border border-line-2 px-3 py-1 text-xs font-semibold text-sand">{l}</li>)}</ul>
    </div>
  );
}

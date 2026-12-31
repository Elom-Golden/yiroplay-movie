import Link from 'next/link';
import { ChevronRight, Languages, MoonStar } from 'lucide-react';
import { Suspense } from 'react';
import type { Work } from '@/domain/types';
import { getWork, getWorksByIds, listWorks } from '@/services/catalog';
import { currentViewer, readState } from '@/services/session';
import { forYou } from '@/services/taste';
import { COUNTRIES, TYPE_LABEL } from '@/data/reference';
import { PosterCard, ResumeCard, Row } from '@/ui/cards';
import { RecoCard } from '@/ui/reco';
import { AccessBadge, ButtonLink, LabelBadge, PosterArt, SplitTitle } from '@/ui/primitives';
import { WorkActions } from '@/ui/work-actions';
import { t } from '@/i18n/fr';
import { formatDuration } from '@/ui/format';

export default async function HomePage() {
  const featured = (await getWork('les-bobines-de-lome'))!;
  const [news, series, all, drama] = await Promise.all([
    listWorks({ sort: 'recent' }),
    listWorks({ type: 'serie' }),
    listWorks(),
    listWorks({ genre: 'Drame' }),
  ]);
  const free = all.filter((w) => w.access === 'free' && !w.freeLicence);
  const libres = all.filter((w) => w.freeLicence);
  return (
    <>
      <Hero work={featured} />
      <Suspense fallback={null}><ResumeRow /></Suspense>
      <Suspense fallback={null}><ForYouRow /></Suspense>
      <Doors />
      <Row title={t.home.news} sub={t.home.newsSub} href="/catalogue?tri=recent">{news.slice(0, 12).map((w, i) => <PosterCard key={w.id} work={w} priority={i < 4} />)}</Row>
      <Suspense fallback={<div className="h-80" />}><TopRow /></Suspense>
      <Collections />
      <Row title="Séries" sub="Saisons complètes" href="/catalogue?type=serie">{series.map((w) => <PosterCard key={w.id} work={w} />)}</Row>
      <Row title="Gratuit avec publicité" sub="Avec un compte gratuit" href="/catalogue?acces=free">{free.slice(0, 12).map((w) => <PosterCard key={w.id} work={w} />)}</Row>
      {libres.length > 0 && <Row title={t.home.free} sub={t.home.freeSub}>{libres.map((w) => <PosterCard key={w.id} work={w} />)}</Row>}
      <Row title={t.home.drama} sub={t.home.dramaSub} href="/catalogue?genre=Drame">{drama.map((w) => <PosterCard key={w.id} work={w} size="sm" />)}</Row>
    </>
  );
}

function Hero({ work }: { work: Work }) {
  const [, ambiance] = work.palette;
  return (
    <section className="relative -mt-[96px] overflow-hidden pt-[96px] lg:-mt-[96px]" aria-label="À la une">
      <div className="absolute inset-0" style={{ background: `radial-gradient(70% 60% at 78% 10%, ${ambiance}66, transparent 70%)` }} />
      <div className="absolute inset-y-0 right-0 w-full lg:left-[32%]"><PosterArt work={work} landscape hero /></div>
      <div className="absolute inset-0 bg-[linear-gradient(0deg,#0F0D16_4%,rgba(15,13,22,.25)_55%,rgba(15,13,22,.55)_100%)] lg:bg-[linear-gradient(90deg,rgba(15,13,22,.96)_0%,rgba(15,13,22,.7)_36%,rgba(15,13,22,0)_70%),linear-gradient(0deg,#0F0D16_0%,rgba(15,13,22,0)_42%)]" />
      <div className="relative z-10 flex min-h-[560px] flex-col justify-end px-5 pb-10 sm:px-10 lg:min-h-[600px] lg:justify-center lg:px-16 lg:pb-16 lg:pt-10">
        <div className="max-w-[600px]">
          <div className="mb-4 flex gap-2">{work.labels.map((l) => <LabelBadge key={l} label={l} />)}</div>
          <p className="kicker">{COUNTRIES[work.country].name} · {work.year} · {work.genres[0]} · VO {work.audioLanguages[0].toLowerCase()}</p>
          <h1 className="my-3.5 text-[44px] font-black leading-[.95] tracking-[-0.025em] sm:text-[64px] lg:text-[76px]">
            <SplitTitle title={work.title} />
          </h1>
          <div className="flex flex-wrap items-center gap-2.5 text-[13.5px] font-semibold text-sand">
            <AccessBadge access={work.access} /> <span>{formatDuration(work.durationMin)}</span> · <span>{work.ageRating}</span> · <span>HD</span>
            <span className="hidden sm:inline">· Audio {work.audioLanguages.join(', ').toLowerCase()} · Sous-titres FR · EN</span>
          </div>
          <p className="mb-6 mt-4 hidden max-w-[540px] text-[15px] leading-relaxed text-sand sm:block">{work.synopsis}</p>
          <div className="mt-5 sm:mt-0">
            <Suspense fallback={<div className="h-12" />}><WorkActions work={work} compact /></Suspense>
          </div>
        </div>
      </div>
    </section>
  );
}

async function ResumeRow() {
  const s = await readState();
  const ids = Object.entries(s?.progress ?? {}).filter(([, p]) => p < 100).map(([id]) => id);
  if (!s || !ids.length) return null;
  const works = await getWorksByIds(ids);
  return (
    <Row title={t.home.resume} sub={`${s.name.split(' ')[0]}, continuez où vous en étiez`}>
      {works.map((w) => <ResumeCard key={w.id} work={w} progress={s.progress[w.id]} subtitle={`${TYPE_LABEL[w.type].one} · ${100 - s.progress[w.id]} % restants`} />)}
    </Row>
  );
}

/** Sélection personnelle, raison affichée sous chaque affiche. Sans indication de goûts : invitation à les choisir. */
async function ForYouRow() {
  const [s, { signedIn, signals, items }] = await Promise.all([readState(), forYou()]);
  if (!s || !signedIn) return null;
  if (!signals) {
    return (
      <section className="mx-5 mt-9 flex flex-wrap items-center gap-x-6 gap-y-4 rounded-panel border border-ember/35 bg-ember/8 p-5 sm:mx-10 lg:mx-16" aria-labelledby="gouts">
        <div className="min-w-0 flex-1 basis-64"><h2 id="gouts" className="text-lg font-extrabold">{t.home.startTitle}</h2><p className="mt-1 text-[13.5px] text-sand">{t.home.startText}</p></div>
        <ButtonLink href="/compte/gouts" size="sm">{t.home.startCta}</ButtonLink>
      </section>
    );
  }
  return (
    <Row title={t.home.forYou} sub={t.home.forYouSub(s.name.split(' ')[0])} href="/compte/gouts" more={t.reco.settings}>
      {items.map((r) => <RecoCard key={r.work.id} work={r.work} reason={r.reason} canRefuse />)}
    </Row>
  );
}

/** Deux entrées de découverte : une proposition pour ce soir, et le catalogue par langue. */
function Doors() {
  const card = 'group flex items-center gap-4 rounded-panel border border-line bg-white/4 p-5 transition hover:border-ember';
  return (
    <div className="mt-9 grid gap-3 px-5 sm:gap-4 sm:px-10 md:grid-cols-2 lg:px-16">
      <Link href="/ce-soir" className={card}><MoonStar className="size-7 shrink-0 text-amber" aria-hidden="true" /><span><b className="block text-[17px] font-extrabold">Ce soir, on regarde quoi ?</b><span className="text-[13px] text-sand">Trois idées selon votre temps et votre humeur</span></span><ChevronRight className="ml-auto size-5 shrink-0 text-taupe group-hover:text-amber" aria-hidden="true" /></Link>
      <Link href="/voix-du-pays" className={card}><Languages className="size-7 shrink-0 text-green-text" aria-hidden="true" /><span><b className="block text-[17px] font-extrabold">{t.voices.name}</b><span className="text-[13px] text-sand">Le cinéma dans votre langue, et vos demandes</span></span><ChevronRight className="ml-auto size-5 shrink-0 text-taupe group-hover:text-amber" aria-hidden="true" /></Link>
    </div>
  );
}

async function TopRow() {
  const { viewer } = await currentViewer();
  const all = await listWorks();
  const top = [...all.filter((w) => w.country === viewer.country), ...all.filter((w) => w.country !== viewer.country)].slice(0, 10);
  return (
    <Row title={t.home.top(COUNTRIES[viewer.country].name)} sub={t.home.topSub}>
      {top.map((w, i) => (
        <div key={w.id} className="flex shrink-0 items-end">
          <span aria-hidden="true" className="pointer-events-none relative z-0 -mr-6 text-[120px] font-black leading-[.8] tracking-[-0.08em] text-transparent sm:text-[150px]" style={{ WebkitTextStroke: '2px rgba(255,255,255,.5)' }}>{i + 1}</span>
          <PosterCard work={w} size="sm" />
        </div>
      ))}
    </Row>
  );
}

const COLLECTIONS = [
  { slug: 'voix-de-femmes', title: 'Voix de femmes', count: 12, ids: ['harmattan', 'kola', 'kano'] },
  { slug: 'contes-et-legendes', title: 'Contes et légendes', count: 9, ids: ['nko', 'ancetres', 'kara'] },
  { slug: 'lagos-accra-abidjan', title: 'Lagos, Accra, Abidjan', count: 14, ids: ['lagos', 'accra', 'abidjan'] },
];

async function Collections() {
  const sets = await Promise.all(COLLECTIONS.map((c) => getWorksByIds(c.ids)));
  return (
    <Row title={t.home.collections} sub={t.home.collectionsSub}>
      {COLLECTIONS.map((c, k) => (
        <Link key={c.slug} href={`/catalogue?collection=${c.slug}`} className="relative block h-[200px] w-[300px] shrink-0 overflow-hidden rounded-panel border border-line bg-white/4 transition hover:border-white/25 sm:w-[416px]">
          <div className="absolute -right-5 top-5 flex">
            {sets[k].map((w, i) => (
              <div key={w.id} className={['translate-x-10 translate-y-2 -rotate-[8deg]', 'z-10', '-translate-x-10 translate-y-2 rotate-[8deg]'][i]}>
                <div className="relative aspect-[2/3] w-[96px] overflow-hidden rounded-card shadow-xl sm:w-[110px]"><PosterArt work={w} /></div>
              </div>
            ))}
          </div>
          <div className="absolute bottom-6 left-6 z-20 w-[200px]">
            <div className="kicker text-[10px]">Collection</div>
            <div className="mb-1 mt-2 text-[22px] font-extrabold leading-tight">{c.title}</div>
            <div className="text-[12.5px] text-sand">{c.count} œuvres</div>
          </div>
        </Link>
      ))}
    </Row>
  );
}

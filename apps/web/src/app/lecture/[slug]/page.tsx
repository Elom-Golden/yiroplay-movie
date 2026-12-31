import { Suspense } from 'react';
import { notFound, redirect } from 'next/navigation';
import { io } from 'next/cache';
import type { Metadata } from 'next';
import { Lock } from 'lucide-react';
import { canWatchTrailer, decideAccess } from '@/domain/access';
import { AD_RULES, planAdBreaks } from '@/domain/ads';
import { episodesOf, startPoint, watchedFraction } from '@/domain/playback';
import { rentalState } from '@/domain/rental';
import type { Work } from '@/domain/types';
import { COUNTRIES } from '@/data/reference';
import { mediaFor } from '@/data/media';
import { creditName, getWork, listWorks } from '@/services/catalog';
import { spotsFor } from '@/services/campaigns';
import { playbackMarks } from '@/services/playback';
import { currentViewer } from '@/services/session';
import { ButtonLink, PosterArt } from '@/ui/primitives';
import { Player, type PlayerProps } from '@/ui/player/player';
import { TrailerPlayer } from '@/ui/player/trailer';
import { t } from '@/i18n/fr';

export async function generateMetadata(props: PageProps<'/lecture/[slug]'>): Promise<Metadata> {
  const w = await getWork((await props.params).slug);
  return { title: w ? `Lecture · ${w.title}` : 'Œuvre introuvable' };
}

export default function WatchPage(props: PageProps<'/lecture/[slug]'>) {
  return (
    <main id="contenu" className="fixed inset-0 overflow-hidden bg-black">
      <Suspense fallback={<p role="status" className="flex h-full items-center justify-center text-sm text-sand">{t.player.loading}</p>}>
        <Watch params={props.params} searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}

const card = (w: Work) => ({ slug: w.slug, title: w.title, palette: w.palette, artStyle: w.artStyle, poster: w.poster });

async function Watch({ params, searchParams }: PageProps<'/lecture/[slug]'>) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const work = await getWork(slug);
  if (!work) notFound();
  const { viewer, state } = await currentViewer();
  await io();
  const now = new Date();
  const back = `/oeuvre/${work.slug}`;

  if (query['bande-annonce']) {
    if (!canWatchTrailer(work, viewer)) return <Denied work={work} title={t.player.deniedTitle} text={t.player.deniedCountry} />;
    const director = work.credits.find((c) => c.role === 'realisation');
    return <TrailerPlayer work={{ ...card(work), synopsis: work.synopsis, year: work.year, country: COUNTRIES[work.country].name, genre: work.genres[0], director: director ? creditName(work, director.personId) ?? null : null }} backHref={back} />;
  }

  const decision = decideAccess(work, viewer, now);
  const episodeId = typeof query.episode === 'string' ? query.episode : undefined;
  if (decision.kind === 'sign_up') redirect(`/inscription?suite=${encodeURIComponent(`/lecture/${work.slug}${episodeId ? `?episode=${episodeId}` : ''}`)}`);
  if (decision.kind !== 'watch') {
    const expired = decision.kind !== 'unavailable_in_country' && viewer.rentals.some((r) => r.workId === work.id && rentalState(r, now).phase === 'expired');
    if (expired) return <Denied work={work} title={t.player.expiredTitle} text={t.player.expiredText(work.title)} />;
    const text = { subscribe: t.player.deniedPremium, rent: t.player.deniedRent, subscribe_or_rent: t.player.deniedBoth, unavailable_in_country: t.player.deniedCountry }[decision.kind];
    return <Denied work={work} title={t.player.deniedTitle} text={text} />;
  }

  const media = mediaFor(work);
  const episodes = episodesOf(work);
  const marks = await playbackMarks(viewer.userId!, work.id);
  const start = startPoint({ episodes, requestedEpisodeId: episodeId, marks, pct: state?.progress[work.id], creditsAtSec: media.creditsAtSec, fromStart: !!query.debut });
  const current = episodes[start.episodeIndex];
  const workDurationSec = (current?.durationMin || work.durationMin) * 60;

  // Suite : œuvres du même genre que ce compte peut lancer sans rien payer. Une location n'est jamais
  // proposée ici : la lancer démarrerait ses 48 h.
  const suggestions = (await listWorks({ genre: work.genres[0] }))
    .filter((w) => { const d = decideAccess(w, viewer, now); return w.id !== work.id && d.kind === 'watch' && d.via !== 'rental'; }).slice(0, 3);

  // Aucune campagne en cours dans ce pays : la lecture se fait sans coupure.
  const spots = decision.withAds ? await spotsFor(viewer.country, now) : [];

  const props: PlayerProps = {
    work: { id: work.id, ...card(work), audio: work.audioLanguages, subtitles: work.subtitleLanguages },
    episode: current ? { id: current.id, label: `S${current.season} É${current.number}`, title: current.title } : null,
    episodes: episodes.map((e) => ({ id: e.id, season: e.season, number: e.number, title: e.title, durationMin: e.durationMin, pct: Math.round(watchedFraction(marks.find((m) => m.episodeId === e.id)?.positionSec ?? 0, media.creditsAtSec) * 100) })),
    media,
    startAtSec: start.positionSec,
    workDurationSec,
    breaks: spots.length ? planAdBreaks(workDurationSec) : null,
    spots,
    skipAfterSec: AD_RULES.skippableAfterSec,
    reaction: state?.reactions[work.id] ?? null,
    suggestions: suggestions.map((w) => ({ ...card(w), synopsis: w.synopsis })),
  };
  return <Player key={`${work.id}/${current?.id ?? ''}`} {...props} />;
}

function Denied({ work, title, text }: { work: Work; title: string; text: string }) {
  return (
    <div className="relative flex h-full items-center justify-center px-6 text-center">
      <PosterArt work={work} landscape />
      <div className="absolute inset-0 bg-[rgba(5,4,8,.82)]" />
      <div className="relative max-w-[460px]">
        <Lock className="mx-auto size-10 text-amber" aria-hidden="true" />
        <h1 className="mt-3 text-xl font-bold">{title}</h1>
        <p className="mt-2 text-sm text-sand">{text}</p>
        <ButtonLink href={`/oeuvre/${work.slug}`} className="mt-6">{t.player.backToWork}</ButtonLink>
      </div>
    </div>
  );
}

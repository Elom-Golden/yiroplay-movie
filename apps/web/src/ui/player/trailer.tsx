'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { ArrowLeft, Pause, RotateCcw } from 'lucide-react';
import { formatClock } from '@/domain/playback';
import type { Work } from '@/domain/types';
import { t } from '@/i18n/fr';
import { Button, ButtonLink, PlayIcon, PosterArt } from '../primitives';

interface TrailerWork extends Pick<Work, 'title' | 'palette' | 'artStyle' | 'poster' | 'synopsis' | 'year'> { country: string; genre: string; director: string | null }

const SCENE_SEC = 4.2;

/** Bande-annonce de démonstration : cartons animés aux couleurs de l'affiche, à partir de la fiche (aucune vidéo). */
export function TrailerPlayer({ work, backHref }: { work: TrailerWork; backHref: string }) {
  const router = useRouter();
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(true);
  const phrases = work.synopsis.split(/(?<=[.!?…])\s+/).filter(Boolean).slice(0, 4);
  const scenes: { kicker?: string; big: string }[] = [
    { kicker: t.player.soonOn, big: `${work.country}, ${work.year}` },
    ...phrases.map((big) => ({ big })),
    ...(work.director ? [{ kicker: work.genre, big: work.director }] : []),
  ];
  const total = (scenes.length + 1) * SCENE_SEC;
  const last = useRef(0);

  useEffect(() => {
    if (!playing) return;
    last.current = performance.now();
    let raf = requestAnimationFrame(function tick(now) {
      const dt = (now - last.current) / 1000;
      last.current = now;
      setTime((x) => Math.min(total, x + Math.max(0, dt)));
      raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [playing, total]);

  const ended = time >= total;
  const toggle = useCallback(() => { if (ended) { setTime(0); setPlaying(true); } else setPlaying((p) => !p); }, [ended]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') router.push(backHref);
      if (e.key === ' ' && !(e.target instanceof HTMLElement && e.target.closest('button,a,input'))) { e.preventDefault(); toggle(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggle, router, backHref]);

  const i = Math.min(scenes.length, Math.floor(time / SCENE_SEC));
  const p = i === scenes.length ? Math.min(1, (time - i * SCENE_SEC) / SCENE_SEC) : (time % SCENE_SEC) / SCENE_SEC;
  const opacity = Math.min(1, p / 0.16, i === scenes.length ? 1 : (1 - p) / 0.12);
  const scene = scenes[i];

  return (
    <div className="absolute inset-0 overflow-hidden">
      <h1 className="sr-only">Bande-annonce : {work.title}</h1>
      <div className="absolute inset-0 motion-reduce:!transform-none" style={{ transform: `scale(${1.05 + (time / total) * 0.25})` }}><PosterArt work={work} landscape /></div>
      <div className="absolute inset-0" style={{ background: `rgba(8,6,12,${scene ? 0.62 : 0.4})` }} />
      <div className="absolute inset-0 flex items-center justify-center px-6 pb-16 text-center sm:px-24">
        <div style={{ opacity, transform: `translateY(${(1 - Math.min(1, p / 0.2)) * 18}px)` }} className="max-w-[1000px]">
          {scene ? (
            <>
              {scene.kicker && <p className="kicker mb-4">{scene.kicker}</p>}
              <p className="text-[26px] font-extrabold leading-tight tracking-tight sm:text-[44px]">{scene.big}</p>
            </>
          ) : (
            <>
              <p className="text-[44px] font-black leading-[.95] tracking-[-0.03em] sm:text-[92px]">{work.title}</p>
              <Image src="/brand/logo-negatif.png" alt="Yiroplay Movie" width={1200} height={570} className="mx-auto mt-8 h-14 w-auto" />
            </>
          )}
          {ended && (
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <ButtonLink href={backHref}>{t.player.backToWork}</ButtonLink>
              <Button variant="secondary" onClick={toggle}><RotateCcw className="size-[18px]" aria-hidden="true" /> {t.player.replay}</Button>
            </div>
          )}
        </div>
      </div>
      <div className="absolute inset-x-4 top-4 flex items-center gap-3 sm:inset-x-8 sm:top-7">
        <ButtonLink href={backHref} variant="secondary" aria-label={t.player.back} className="size-12 px-0"><ArrowLeft className="size-5" /></ButtonLink>
        <span className="text-[12px] text-sand">{t.player.trailerNote}</span>
      </div>
      <div className="absolute inset-x-4 bottom-5 flex items-center gap-4 text-[13px] font-semibold tabular-nums sm:inset-x-8 sm:bottom-7">
        <button type="button" onClick={toggle} aria-label={ended ? t.player.replay : playing ? t.player.pause : t.player.play} className="flex size-11 items-center justify-center">{ended ? <RotateCcw className="size-6" /> : playing ? <Pause className="size-7" fill="currentColor" /> : <PlayIcon className="size-7" />}</button>
        <span>{formatClock(time)}</span>
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/25"><div className="h-full bg-ember" style={{ width: `${(time / total) * 100}%` }} /></div>
        <span>{formatClock(total)}</span>
      </div>
    </div>
  );
}

'use client';
import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { Work } from '@/domain/types';
import { t } from '@/i18n/fr';
import { Button, PlayIcon, PosterArt } from '../primitives';
import { Reactions } from '../work-actions-client';

export interface NextUp { href: string; kicker: string; title: string; synopsis: string }
export type PosterInfo = Pick<Work, 'slug' | 'title' | 'palette' | 'artStyle' | 'poster'>;

const COUNTDOWN_SEC = 8;

/** Fin de lecture : épisode ou œuvre suivante, avec compte à rebours annulable. */
export function EndScreen({ next, posters, workId, reaction, ended, onGo, onCredits, onReplay, backHref }: {
  next: NextUp | null; posters: PosterInfo[]; workId: string; reaction: 'like' | 'love' | null; ended: boolean;
  onGo: (href: string) => void; onCredits: () => void; onReplay: () => void; backHref: string;
}) {
  const [left, setLeft] = useState(COUNTDOWN_SEC);
  const href = next?.href; // et non l'objet, recréé à chaque avancée de la vidéo : le compte à rebours repartirait sans fin
  useEffect(() => {
    if (!href) return;
    if (left <= 0) { onGo(href); return; }
    const id = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(id);
  }, [left, href, onGo]);

  return (
    <section aria-label={t.player.nextUp} className="absolute inset-0 z-20 flex items-center overflow-y-auto bg-[rgba(10,8,16,.8)] px-5 py-20 sm:px-20">
      <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-10">
        <div className="max-w-[560px]">
          <p className="kicker">{next ? next.kicker : t.player.theEnd}</p>
          {next && <h2 className="mb-2 mt-3 text-[30px] font-black leading-none tracking-tight sm:text-[44px]">{next.title}</h2>}
          {next?.synopsis && <p className="line-clamp-3 text-[14px] leading-relaxed text-sand">{next.synopsis}</p>}
          <div className="mt-5 flex flex-wrap gap-3">
            {next && <Button autoFocus onClick={() => onGo(next.href)}><PlayIcon /> <span aria-hidden="true">{t.player.playIn(Math.max(0, left))}</span><span className="sr-only">{t.player.playNow}</span></Button>}
            {ended ? <Button variant="secondary" onClick={onReplay}><RotateCcw className="size-[18px]" aria-hidden="true" /> {t.player.replay}</Button> : <Button variant="secondary" onClick={onCredits}>{t.player.credits}</Button>}
            <Button variant="ghost" onClick={() => onGo(backHref)}>{t.player.backToWork}</Button>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3 text-[13px] text-sand">{t.player.liked} <Reactions workId={workId} current={reaction} /></div>
        </div>
        <div className="hidden gap-3.5 lg:flex">
          {posters.map((p) => (
            <button key={p.slug} type="button" onClick={() => onGo(`/oeuvre/${p.slug}`)} aria-label={p.title} className="relative aspect-[2/3] w-[150px] overflow-hidden rounded-card text-left">
              <PosterArt work={p} />
              <span className="absolute inset-0 bg-[linear-gradient(0deg,rgba(10,8,16,.88),transparent_55%)]" />
              <b className="absolute inset-x-3 bottom-3 text-[15px] leading-tight">{p.title}</b>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

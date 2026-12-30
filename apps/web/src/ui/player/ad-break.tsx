'use client';
import { useEffect, useRef, useState } from 'react';
import { Crown, SkipForward, Volume2, VolumeX } from 'lucide-react';
import type { AdSpot } from '@/data/media';
import { formatClock } from '@/domain/playback';
import { t } from '@/i18n/fr';
import { PlayIcon, buttonClass } from '../primitives';

export type AdEventKind = 'impression' | 'complete' | 'skip';

/** Coupure publicitaire : un ou deux spots, passable après quelques secondes (Q17). */
export function AdBreakView({ spots, skipAfterSec, volume, muted, onMute, onEvent, onDone }: {
  spots: AdSpot[]; skipAfterSec: number; volume: number; muted: boolean; onMute: () => void;
  onEvent: (spotId: string, kind: AdEventKind) => void; onDone: () => void;
}) {
  const [i, setI] = useState(0);
  const [time, setTime] = useState(0);
  const [blocked, setBlocked] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  const seen = useRef(new Set<string>());
  const spot = spots[i];

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.volume = volume;
    v.muted = muted;
  }, [volume, muted, i]);

  useEffect(() => {
    const v = ref.current;
    // Lecture avec son refusée sans geste (iPhone, ouverture directe du lien) : on propose un bouton.
    v?.play().catch((e: Error) => { if (e.name === 'NotAllowedError') setBlocked(true); });
    return () => v?.pause();
  }, [i]);

  const next = () => {
    if (i + 1 < spots.length) { setTime(0); setI(i + 1); } else onDone();
  };
  const left = Math.max(0, Math.ceil(skipAfterSec - time));

  return (
    <section aria-label={t.player.ad} className="absolute inset-0 z-30 bg-black">
      <video
        ref={ref} key={spot.id} src={spot.src} playsInline preload="auto" className="size-full object-contain"
        onPlaying={() => { setBlocked(false); if (!seen.current.has(spot.id)) { seen.current.add(spot.id); onEvent(spot.id, 'impression'); } }}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onEnded={() => { onEvent(spot.id, 'complete'); next(); }}
        onError={next} // un spot en panne ne doit jamais empêcher de voir le film
      />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,.7),transparent_35%,transparent_75%,rgba(0,0,0,.55))]" />
      <div className="absolute inset-x-4 top-4 flex flex-wrap items-center gap-2.5 sm:inset-x-8 sm:top-7">
        <span className="rounded-badge border border-amber/40 bg-night/70 px-2 py-1 text-[11px] font-extrabold uppercase tracking-[0.1em] text-amber">{spots.length > 1 ? t.player.adOf(i + 1, spots.length) : t.player.ad}</span>
        <span className="text-[13px] text-sand">{t.player.adNote} · {spot.advertiser}</span>
      </div>
      {blocked && (
        <button type="button" autoFocus aria-label={t.player.tapToPlay} onClick={() => ref.current?.play().catch(() => {})} className="absolute left-1/2 top-1/2 flex size-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-ember text-ink shadow-cta"><PlayIcon className="size-8" /></button>
      )}
      <div className="absolute inset-x-4 bottom-4 sm:inset-x-8 sm:bottom-7">
        <div className="mb-4 flex flex-wrap-reverse items-end justify-between gap-3">
          <div className="hidden items-center gap-3 rounded-field border border-white/15 bg-black/55 px-3.5 py-3 text-[13px] text-sand sm:flex">
            <Crown className="size-5 text-green-light" aria-hidden="true" />
            <span><b className="text-ivory">{t.player.noAds}</b> · {t.player.noAdsText}</span>
          </div>
          <button type="button" disabled={left > 0} onClick={() => { onEvent(spot.id, 'skip'); onDone(); }} className={buttonClass('secondary', 'md', 'ml-auto bg-black/70 disabled:cursor-default disabled:text-sand')}>
            {left > 0 ? t.player.skipIn(left) : <>{t.player.skip} <SkipForward className="size-[18px]" aria-hidden="true" /></>}
          </button>
        </div>
        <div className="flex items-center gap-3.5 text-[13px] font-semibold tabular-nums">
          <span>{formatClock(time)} / {formatClock(spot.durationSec)}</span>
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/25"><div className="h-full bg-amber" style={{ width: `${Math.min(100, (time / spot.durationSec) * 100)}%` }} /></div>
          <button type="button" onClick={onMute} aria-label={muted ? t.player.unmute : t.player.mute} className="flex size-10 items-center justify-center">{muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}</button>
        </div>
      </div>
    </section>
  );
}

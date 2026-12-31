'use client';
/**
 * Lecteur vidéo (lot 3). Flux HLS via hls.js, ou lecture native quand le navigateur ne le permet pas (anciens iPhone).
 * Maquette : PDF §10 « Lecteur et publicité ».
 */
import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type Hls from 'hls.js';
import { ArrowLeft, Check, Gauge, Info, ListVideo, LoaderCircle, Lock, Maximize, Minimize, Pause, PictureInPicture2, RefreshCw, RotateCcw, RotateCw, Subtitles, Volume2, VolumeX, WifiOff } from 'lucide-react';
import type { PlaybackEvent } from '@/app/api/lecture/route';
import type { AdSpot, MediaSource } from '@/data/media';
import { dueBreak, needsPreroll, pickSpots, type AdBreak } from '@/domain/ads';
import { formatBytes, qualityForBudget } from '@/domain/data-budget';
import { formatClock } from '@/domain/playback';
import { t } from '@/i18n/fr';
import { BudgetPicker, countBytes, readBudget, remainingBytes, sessionBytes } from '../data-budget-client';
import { Button, PlayIcon, cn } from '../primitives';
import { AdBreakView, type AdEventKind } from './ad-break';
import { EndScreen, type NextUp, type PosterInfo } from './end-screen';

export interface PlayerProps {
  work: PosterInfo & { id: string; audio: string[]; subtitles: string[] };
  episode: { id: string; label: string; title: string } | null;
  episodes: { id: string; season: number; number: number; title: string; durationMin: number; pct: number }[];
  media: MediaSource;
  startAtSec: number;
  /** Durée de l'œuvre (fictive) : les coupures sont planifiées sur elle. */
  workDurationSec: number;
  /** null : aucune publicité (Premium, location). */
  breaks: AdBreak[] | null;
  /** Tour de diffusion des campagnes en cours dans le pays du spectateur. */
  spots: AdSpot[];
  skipAfterSec: number;
  reaction: 'like' | 'love' | null;
  suggestions: (PosterInfo & { synopsis: string })[];
}

const SAVE_EVERY_SEC = 15;
const SLOW_AFTER_MS = 5000;
const SAVER_LABEL = '240p';
const SLOW_LABEL = '360p';
const LAST_PREROLL_KEY = 'yp_preroll';
const PREFS_KEY = 'yp_player';

interface Prefs { subs: string; large: boolean; volume: number; muted: boolean; saver: boolean }
const DEFAULTS: Prefs = { subs: 'fr', large: false, volume: 1, muted: false, saver: false };
function readPrefs(): Prefs {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{}') }; } catch { return DEFAULTS; }
}

function post(event: PlaybackEvent, beacon = false): Promise<number> {
  const body = JSON.stringify(event);
  if (beacon) { navigator.sendBeacon('/api/lecture', new Blob([body], { type: 'application/json' })); return Promise.resolve(204); }
  return fetch('/api/lecture', { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, keepalive: true }).then((r) => r.status, () => 0);
}

type Failure = { kind: 'network' | 'media'; at: number } | null;
type Menu = 'settings' | 'episodes' | null;

export function Player({ work, episode, episodes, media, startAtSec, workDurationSec, breaks, spots, skipAfterSec, reaction, suggestions }: PlayerProps) {
  const router = useRouter();
  const video = useRef<HTMLVideoElement>(null);
  const hls = useRef<Hls | null>(null);
  const position = useRef(startAtSec);
  const saved = useRef(startAtSec);
  const started = useRef(false);
  const prerollDone = useRef(false);
  const seenBreaks = useRef(new Set<number>());
  const resumedAt = useRef<number | null>(null);
  const adTurn = useRef(0);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const creditsDismissed = useRef(false);
  const slowShown = useRef(false);
  const cap = useRef<string | null>(null); // plafond choisi (économie de données, connexion lente)
  const budgetIgnored = useRef(false);

  const [attempt, setAttempt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(true);
  const [blocked, setBlocked] = useState(false);
  const [time, setTime] = useState(startAtSec);
  const [duration, setDuration] = useState(media.durationSec);
  const [buffered, setBuffered] = useState(0);
  const [prefs, setPrefs] = useState<Prefs>(DEFAULTS);
  const [cue, setCue] = useState('');
  const [levels, setLevels] = useState<string[]>([]);
  const [quality, setQuality] = useState('auto');
  const [currentLevel, setCurrentLevel] = useState('');
  const [ad, setAd] = useState<{ brk: AdBreak; spots: AdSpot[] } | null>(null);
  const [menu, setMenu] = useState<Menu>(null);
  const [active, setActive] = useState(true);
  const [end, setEnd] = useState<'credits' | 'ended' | null>(null);
  const [failure, setFailure] = useState<Failure>(null);
  const [slow, setSlow] = useState(false);
  const [denied, setDenied] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [canPip, setCanPip] = useState(false);
  const [budget, setBudget] = useState<{ reached: string | null; quality: string | null }>({ reached: null, quality: null });
  const [used, setUsed] = useState(0);

  const ratio = workDurationSec / media.durationSec;
  const backHref = `/oeuvre/${work.slug}`;
  const episodeId = episode?.id ?? '';

  // ---------------------------------------------------------------- enregistrement
  const save = useCallback((beacon = false) => {
    if (!started.current || Math.abs(position.current - saved.current) < 1) return Promise.resolve();
    saved.current = position.current;
    return post({ type: 'progress', workId: work.id, episodeId, positionSec: position.current }, beacon).then((status) => {
      if (status === 403) { video.current?.pause(); setDenied(true); }
    });
  }, [work.id, episodeId]);

  const updatePrefs = useCallback((patch: Partial<Prefs>) => {
    const next = { ...readPrefs(), ...patch };
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(next)); } catch { /* stockage refusé : réglage valable pour cette lecture */ }
    setPrefs((p) => ({ ...p, ...patch }));
  }, []);

  // ---------------------------------------------------------------- lecture et coupures
  const playContent = useCallback(async () => {
    const v = video.current;
    if (!v) return;
    try {
      await v.play();
      setBlocked(false);
    } catch (e) {
      if ((e as Error).name === 'NotAllowedError') setBlocked(true);
    }
  }, []);

  const openBreak = useCallback((brk: AdBreak) => {
    video.current?.pause();
    setMenu(null);
    setAd({ brk, spots: pickSpots(spots, brk, workDurationSec, adTurn.current) });
    adTurn.current += 1;
  }, [workDurationSec, spots]);

  /** Lance la lecture : pré-roll d'abord si elle est due. */
  const begin = useCallback(() => {
    if (breaks && !prerollDone.current) {
      prerollDone.current = true;
      // Les coupures situées avant le point de reprise sont considérées comme déjà vues.
      for (const b of breaks) if (b.atSec <= startAtSec * ratio) seenBreaks.current.add(b.atSec);
      let last: number | null = null;
      try { last = Number(sessionStorage.getItem(LAST_PREROLL_KEY)) || null; } catch { /* stockage refusé */ }
      if (needsPreroll({ isEpisode: !!episodeId, lastPrerollAt: last, now: Date.now() })) { openBreak(breaks[0]); return; }
    }
    void playContent();
  }, [breaks, startAtSec, ratio, episodeId, openBreak, playContent]);

  const adDone = useCallback(() => {
    if (ad?.brk.kind === 'preroll') { try { sessionStorage.setItem(LAST_PREROLL_KEY, String(Date.now())); } catch { /* stockage refusé */ } }
    setAd(null);
    void playContent();
  }, [ad, playContent]);
  const adEvent = useCallback((spot: AdSpot, kind: AdEventKind) => { void post({ type: 'ad', workId: work.id, spotId: spot.id, campaignId: spot.campaignId, breakKind: ad?.brk.kind ?? 'preroll', kind }); }, [work.id, ad]);

  // ---------------------------------------------------------------- source vidéo
  /** Plafond effectif de la qualité automatique : le plus bas entre le choix du spectateur et son budget data. */
  const applyCap = useCallback((label: string | null = cap.current) => {
    cap.current = label;
    const h = hls.current;
    if (!h?.levels.length) return;
    // Qualité absente de cette vidéo : on prend celle juste en dessous, sinon la plus basse.
    const rank = (name: string) => h.levels.reduce((best, l, i) => (parseInt(l.name ?? `${l.height}`) <= parseInt(name) ? i : best), 0);
    const left = budgetIgnored.current ? null : remainingBytes();
    const v = video.current;
    const paid = v?.buffered.length ? v.buffered.end(v.buffered.length - 1) : position.current; // déjà téléchargé
    const fit = left === null ? null : qualityForBudget(left, media.durationSec - Math.max(paid, position.current)).quality;
    const limits = [label, fit].filter((x) => x !== null).map(rank);
    h.autoLevelCapping = limits.length ? Math.min(...limits) : -1;
    setBudget((b) => (b.quality === fit ? b : { ...b, quality: fit }));
  }, [media.durationSec]);

  /** Vérifie le budget ; true s'il est épuisé (la lecture et le téléchargement s'arrêtent). */
  const overBudget = useCallback(() => {
    const left = budgetIgnored.current ? null : remainingBytes();
    if (left === null || left > 0) return false;
    hls.current?.stopLoad();
    video.current?.pause();
    setMenu(null);
    setBudget((b) => ({ ...b, reached: formatBytes((readBudget().limitMo ?? 0) * 1e6) }));
    return true;
  }, []);

  // « Effect Event » : un rafraîchissement de la page (réaction J'aime…) ne doit pas recharger la vidéo.
  const onReady = useEffectEvent(() => begin());
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    let cancelled = false;
    const at = position.current;
    (async () => {
      const { default: HlsLib } = await import('hls.js');
      if (cancelled) return;
      if (!HlsLib.isSupported()) {
        v.src = `${media.src}#t=${at}`;
        onReady();
        return;
      }
      const h = new HlsLib({ startPosition: at, capLevelToPlayerSize: true, maxBufferLength: 30, backBufferLength: 60 });
      hls.current = h;
      let recovered = false;
      h.on(HlsLib.Events.MANIFEST_PARSED, () => {
        setLevels(h.levels.map((l) => l.name ?? `${l.height}p`));
        const saver = readPrefs().saver || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
        if (saver) setQuality('saver');
        applyCap(saver ? SAVER_LABEL : null);
        setUsed(sessionBytes());
        if (!overBudget()) onReady();
      });
      h.on(HlsLib.Events.FRAG_LOADED, (_e, d) => {
        countBytes(d.frag.stats.loaded);
        setUsed(sessionBytes());
        if (!overBudget()) applyCap();
      });
      h.on(HlsLib.Events.LEVEL_SWITCHED, (_e, d) => setCurrentLevel(h.levels[d.level]?.name ?? ''));
      h.on(HlsLib.Events.ERROR, (_e, d) => {
        if (!d.fatal) return;
        if (d.type === HlsLib.ErrorTypes.MEDIA_ERROR && !recovered) { recovered = true; h.recoverMediaError(); return; }
        v.pause();
        setFailure({ kind: d.type === HlsLib.ErrorTypes.NETWORK_ERROR ? 'network' : 'media', at: position.current });
      });
      h.loadSource(media.src);
      h.attachMedia(v);
    })();
    return () => {
      // Aussi exécuté quand Next masque la page sans la détruire : rien ne doit continuer à jouer.
      cancelled = true;
      v.pause();
      hls.current?.destroy();
      hls.current = null;
    };
  }, [media.src, attempt, applyCap, overBudget]); // `attempt` relance après une erreur

  const retry = useCallback(() => { setFailure(null); setWaiting(true); setAttempt((n) => n + 1); }, []);
  useEffect(() => {
    if (failure?.kind !== 'network') return;
    window.addEventListener('online', retry);
    return () => window.removeEventListener('online', retry);
  }, [failure, retry]);

  // Connexion lente : l'image attend depuis plusieurs secondes alors que la lecture a commencé.
  useEffect(() => {
    if (!waiting || ad || blocked || failure || denied || end || slowShown.current) return;
    const id = setTimeout(() => {
      if (!hls.current || hls.current.levels.length === 0) return;
      slowShown.current = true;
      applyCap(SLOW_LABEL);
      setSlow(true);
    }, SLOW_AFTER_MS);
    return () => clearTimeout(id);
  }, [waiting, ad, blocked, failure, denied, end, applyCap]);

  // ---------------------------------------------------------------- réglages mémorisés, sous-titres
  useEffect(() => {
    const id = setTimeout(() => {
      const p = readPrefs();
      setPrefs(p);
      setCanPip(document.pictureInPictureEnabled === true);
      setFullscreen(!!document.fullscreenElement);
    }, 0);
    const onFs = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFs);
    return () => { clearTimeout(id); document.removeEventListener('fullscreenchange', onFs); };
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.volume = prefs.volume;
    v.muted = prefs.muted;
  }, [prefs.volume, prefs.muted]);

  useEffect(() => {
    const tracks = [...(video.current?.textTracks ?? [])].filter((x) => x.kind === 'subtitles');
    const read = (e: Event) => setCue([...((e.target as TextTrack).activeCues ?? [])].map((c) => (c as VTTCue).text.replace(/<[^>]+>/g, '')).join('\n'));
    for (const x of tracks) {
      const on = x.language === prefs.subs;
      x.mode = on ? 'hidden' : 'disabled'; // « hidden » : chargés, mais dessinés par nous, au-dessus des commandes
      if (on) x.addEventListener('cuechange', read);
    }
    return () => { for (const x of tracks) x.removeEventListener('cuechange', read); };
  }, [prefs.subs]);

  // ---------------------------------------------------------------- sortie, fermeture
  useEffect(() => {
    const leave = () => { if (document.visibilityState === 'hidden') void save(true); };
    const hide = () => void save(true);
    document.addEventListener('visibilitychange', leave);
    window.addEventListener('pagehide', hide);
    return () => { document.removeEventListener('visibilitychange', leave); window.removeEventListener('pagehide', hide); hide(); };
  }, [save]);

  const go = useCallback(async (href: string) => {
    video.current?.pause();
    await save(); // avant de naviguer : la page suivante doit afficher la bonne progression
    if (!href.startsWith('/lecture/') && document.fullscreenElement) await document.exitFullscreen().catch(() => {});
    router.push(href);
  }, [save, router]);

  // ---------------------------------------------------------------- commandes
  const wake = useCallback(() => {
    setActive(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setActive(false), 3200);
  }, []);
  useEffect(() => () => clearTimeout(hideTimer.current), []);

  const toggle = useCallback(() => {
    const v = video.current;
    if (!v || ad) return;
    if (v.paused) begin(); else v.pause();
  }, [ad, begin]);
  const seek = useCallback((sec: number) => {
    const v = video.current;
    if (!v) return;
    v.currentTime = Math.min(Math.max(0, sec), (v.duration || media.durationSec) - 0.5);
    position.current = v.currentTime;
    setTime(v.currentTime);
    if (v.currentTime < media.creditsAtSec) { creditsDismissed.current = false; setEnd(null); }
  }, [media]);
  const toggleFullscreen = useCallback(() => {
    // La page entière : le plein écran est conservé d'un épisode à l'autre.
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) void document.documentElement.requestFullscreen().catch(() => {});
    else (video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null)?.webkitEnterFullscreen?.();
  }, []);
  const toggleMute = useCallback(() => updatePrefs({ muted: !prefs.muted }), [prefs.muted, updatePrefs]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (ad || end || failure || denied || budget.reached || e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target instanceof HTMLElement ? e.target : null;
      if (el?.closest('input')) return;
      const k = e.key.toLowerCase();
      if ((k === ' ' && !el?.closest('button,a')) || k === 'k') toggle();
      else if (k === 'arrowleft') seek(position.current - 10);
      else if (k === 'arrowright') seek(position.current + 10);
      else if (k === 'f') toggleFullscreen();
      else if (k === 'm') toggleMute();
      else if (k === 'escape' && menu) setMenu(null);
      else { if (k === 'tab') wake(); return; }
      e.preventDefault();
      wake();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ad, end, failure, denied, budget.reached, menu, toggle, seek, toggleFullscreen, toggleMute, wake]);

  const onTime = () => {
    const v = video.current;
    if (!v || v.seeking) return;
    position.current = v.currentTime;
    setTime(v.currentTime);
    if (v.paused) return;
    if (Math.abs(v.currentTime - saved.current) >= SAVE_EVERY_SEC) void save();
    if (breaks) {
      const due = dueBreak(breaks, v.currentTime * ratio, seenBreaks.current, resumedAt.current, workDurationSec);
      if (due) {
        for (const b of breaks) if (b.atSec <= due.atSec) seenBreaks.current.add(b.atSec); // un saut par-dessus plusieurs coupures n'en joue qu'une
        openBreak(due);
        return;
      }
    }
    if (v.currentTime >= media.creditsAtSec && !creditsDismissed.current) { creditsDismissed.current = true; setMenu(null); setEnd('credits'); void save(); }
  };

  const setLevel = (choice: string) => {
    const h = hls.current;
    if (!h) return;
    setSlow(false);
    setQuality(choice);
    updatePrefs({ saver: choice === 'saver' });
    if (choice === 'auto' || choice === 'saver') { applyCap(choice === 'saver' ? SAVER_LABEL : null); h.nextLevel = -1; }
    else { applyCap(null); h.nextLevel = h.levels.findIndex((l) => l.name === choice); }
  };

  // ---------------------------------------------------------------- suite
  const index = episodes.findIndex((e) => e.id === episodeId);
  const nextEp = index >= 0 ? episodes[index + 1] : undefined;
  const nextUp: NextUp | null = nextEp
    ? { href: `/lecture/${work.slug}?episode=${nextEp.id}`, kicker: t.player.nextEpisode, title: `S${nextEp.season} É${nextEp.number} · ${nextEp.title}`, synopsis: '' }
    : suggestions[0] ? { href: `/lecture/${suggestions[0].slug}`, kicker: t.player.nextUp, title: suggestions[0].title, synopsis: suggestions[0].synopsis } : null;

  // Réglage changé pendant la lecture : le nouveau budget s'applique tout de suite.
  useEffect(() => {
    const onChange = () => { if (hls.current?.levels.length && !overBudget()) applyCap(); };
    window.addEventListener('yp-data', onChange);
    return () => window.removeEventListener('yp-data', onChange);
  }, [applyCap, overBudget]);
  const ignoreBudget = () => {
    budgetIgnored.current = true;
    setBudget({ reached: null, quality: null });
    applyCap();
    hls.current?.startLoad(position.current);
    begin();
  };

  const overlay = !!(ad || end || failure || denied || budget.reached);
  const showControls = !overlay && (active || !playing || !!menu);
  const iconBtn = 'flex size-11 shrink-0 items-center justify-center rounded-full text-ivory transition hover:bg-white/12';

  return (
    <div className={cn('absolute inset-0 overflow-hidden bg-black', !showControls && !overlay && 'cursor-none')} onPointerMove={(e) => { if (e.pointerType === 'mouse') wake(); }} data-testid="lecteur">
      <video
        ref={video} playsInline crossOrigin="anonymous" className="size-full object-contain" aria-label={`${media.source === 'film_libre' ? t.player.freeFilm : t.player.demoVideo} : ${media.title}`}
        onClick={() => { if (menu) setMenu(null); else if (matchMedia('(pointer: coarse)').matches) { if (active) setActive(false); else wake(); } else toggle(); }}
        onPlay={() => { setPlaying(true); wake(); }}
        onPause={() => { setPlaying(false); void save(); }}
        onPlaying={() => {
          setWaiting(false); setSlow(false);
          if (started.current) return;
          started.current = true;
          if (startAtSec > 0) resumedAt.current = startAtSec * ratio;
          void post({ type: 'start', workId: work.id }).then((s) => { if (s === 403) { video.current?.pause(); setDenied(true); } });
        }}
        onWaiting={() => setWaiting(true)}
        onCanPlay={() => setWaiting(false)}
        onDurationChange={(e) => { if (Number.isFinite(e.currentTarget.duration)) setDuration(e.currentTarget.duration); }}
        onProgress={(e) => { const b = e.currentTarget.buffered; if (b.length) setBuffered(b.end(b.length - 1)); }}
        onTimeUpdate={onTime}
        onSeeking={(e) => { position.current = e.currentTarget.currentTime; }}
        onSeeked={onTime}
        onEnded={() => { void save(); setEnd('ended'); }}
      >
        {media.subtitles.map((s) => <track key={s.lang} kind="subtitles" src={s.src} srcLang={s.lang} label={s.label} />)}
      </video>

      {cue && !overlay && (
        <p aria-live="off" className={cn('pointer-events-none absolute inset-x-4 z-10 whitespace-pre-line text-center transition-[bottom]', showControls ? 'bottom-[136px]' : 'bottom-[7%]', menu && 'sm:right-[600px]')}>
          <span className={cn('box-decoration-clone rounded-badge bg-black/65 px-3 py-1 font-semibold leading-[1.6]', prefs.large ? 'text-[22px] sm:text-[32px]' : 'text-[16px] sm:text-[22px]')}>{cue}</span>
        </p>
      )}

      {waiting && !overlay && !blocked && (
        <div role="status" className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"><LoaderCircle className="size-11 animate-spin text-amber" aria-hidden="true" /><span className="sr-only">{t.player.loading}</span></div>
      )}

      {blocked && !overlay && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-black/50">
          <button type="button" autoFocus onClick={begin} aria-label={t.player.tapToPlay} className="flex size-20 items-center justify-center rounded-full bg-ember text-ink shadow-cta"><PlayIcon className="size-8" /></button>
          {time > 0 && <span className="text-sm font-semibold">{t.player.resumeAt(formatClock(time))}</span>}
        </div>
      )}

      {/* ------------------------------------------------ en-tête et commandes */}
      <div inert={!showControls} className={cn('pointer-events-none absolute inset-0 z-20 transition-opacity duration-200', showControls ? 'opacity-100' : 'opacity-0')}>
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,.85),rgba(0,0,0,0)_35%,rgba(0,0,0,0)_70%,rgba(0,0,0,.65))]" />
        <div className="pointer-events-auto absolute inset-x-3 top-3 flex items-start gap-3 sm:inset-x-8 sm:top-7 sm:items-center sm:gap-4">
          <a href={backHref} onClick={(e) => { e.preventDefault(); void go(backHref); }} aria-label={t.player.back} className="flex size-12 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/40 hover:bg-white/15"><ArrowLeft className="size-5" /></a>
          <div className="min-w-0">
            <p className="text-xs text-sand">{t.player.watching}{episode && ` · ${episode.label}`}</p>
            <h1 className="truncate text-[15px] font-bold sm:text-[17px]">{work.title}{episode && <span className="font-medium text-sand"> — {episode.title}</span>}</h1>
            <Credit media={media} className="mt-1 sm:hidden" />
          </div>
          <Credit media={media} className="ml-auto hidden sm:block" />
        </div>

        <div className="pointer-events-auto absolute inset-x-3 bottom-3 sm:inset-x-8 sm:bottom-6">
          <div className="flex items-center gap-3.5 text-[13px] font-semibold tabular-nums">
            <span data-testid="position">{formatClock(time)}</span>
            <div className="relative flex h-6 flex-1 items-center">
              <div className="absolute inset-x-0 h-1 overflow-hidden rounded-full bg-white/25">
                <div className="absolute inset-y-0 left-0 bg-white/35" style={{ width: `${(buffered / duration) * 100}%` }} />
                <div className="absolute inset-y-0 left-0 bg-ember" style={{ width: `${(time / duration) * 100}%` }} />
              </div>
              {breaks?.filter((b) => b.atSec > 0).map((b) => <span key={b.atSec} aria-hidden="true" data-testid="repere-pub" className="absolute h-1 w-1.5 bg-amber" style={{ left: `${(b.atSec / workDurationSec) * 100}%` }} />)}
              <span aria-hidden="true" className="pointer-events-none absolute size-3.5 -translate-x-1/2 rounded-full bg-ember" style={{ left: `${(time / duration) * 100}%` }} />
              <input type="range" min={0} max={Math.floor(duration)} step={1} value={Math.floor(time)} onChange={(e) => seek(Number(e.target.value))} aria-label={t.player.seek} aria-valuetext={`${formatClock(time)} / ${formatClock(duration)}`} className="absolute inset-0 w-full cursor-pointer opacity-0" />
            </div>
            <span>{formatClock(duration)}</span>
          </div>
          <div className="mt-1.5 flex items-center gap-1 sm:gap-2.5">
            <button type="button" className={iconBtn} onClick={toggle} aria-label={playing ? t.player.pause : t.player.play}>{playing ? <Pause className="size-7" fill="currentColor" /> : <PlayIcon className="size-7" />}</button>
            <button type="button" className={iconBtn} onClick={() => seek(position.current - 10)} aria-label={t.player.rewind}><RotateCcw className="size-6" /></button>
            <button type="button" className={iconBtn} onClick={() => seek(position.current + 10)} aria-label={t.player.forward}><RotateCw className="size-6" /></button>
            <button type="button" className={iconBtn} onClick={toggleMute} aria-label={prefs.muted ? t.player.unmute : t.player.mute}>{prefs.muted ? <VolumeX className="size-6" /> : <Volume2 className="size-6" />}</button>
            <input type="range" min={0} max={1} step={0.05} value={prefs.muted ? 0 : prefs.volume} onChange={(e) => updatePrefs({ volume: Number(e.target.value), muted: Number(e.target.value) === 0 })} aria-label={t.player.volume} className="hidden w-[90px] accent-ivory sm:block" />
            <div className="ml-auto flex items-center gap-1 sm:gap-2.5">
              <button type="button" className={cn(iconBtn, menu === 'settings' && 'bg-white/15')} aria-expanded={menu === 'settings'} onClick={() => setMenu(menu === 'settings' ? null : 'settings')} aria-label={t.player.settings}><Subtitles className="size-6" /></button>
              {episodes.length > 0 && <button type="button" className={cn(iconBtn, menu === 'episodes' && 'bg-white/15')} aria-expanded={menu === 'episodes'} onClick={() => setMenu(menu === 'episodes' ? null : 'episodes')} aria-label={t.player.episodes}><ListVideo className="size-6" /></button>}
              {canPip && <button type="button" className={cn(iconBtn, 'hidden sm:flex')} onClick={() => { if (document.pictureInPictureElement) void document.exitPictureInPicture(); else video.current?.requestPictureInPicture().catch(() => {}); }} aria-label={t.player.pip}><PictureInPicture2 className="size-6" /></button>}
              <button type="button" className={iconBtn} onClick={toggleFullscreen} aria-label={fullscreen ? t.player.exitFullscreen : t.player.fullscreen}>{fullscreen ? <Minimize className="size-6" /> : <Maximize className="size-6" />}</button>
            </div>
          </div>
        </div>

        {menu && (
          <div className="pointer-events-auto absolute inset-x-3 bottom-[104px] max-h-[calc(100dvh-190px)] overflow-y-auto rounded-panel border border-line-2 bg-modal/97 p-4 shadow-modal sm:left-auto sm:right-8 sm:w-[560px]">
            {menu === 'episodes' ? (
              <ol aria-label={t.player.episodes}>
                {episodes.map((e) => (
                  <li key={e.id}>
                    <button type="button" aria-current={e.id === episodeId ? 'true' : undefined} onClick={() => { if (e.id === episodeId) setMenu(null); else void go(`/lecture/${work.slug}?episode=${e.id}`); }} className={cn('flex w-full items-center gap-3 rounded-field px-3 py-2.5 text-left text-sm hover:bg-white/8', e.id === episodeId && 'bg-white/8 text-amber')}>
                      <span className="w-14 shrink-0 font-extrabold text-taupe">S{e.season} É{e.number}</span>
                      <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{e.title}</span>{e.pct > 0 && <span className="mt-1.5 block h-[3px] overflow-hidden rounded-full bg-white/15"><span className="block h-full bg-green" style={{ width: `${e.pct}%` }} /></span>}</span>
                      <span className="text-xs text-taupe">{e.durationMin} min</span>
                    </button>
                  </li>
                ))}
              </ol>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
                  <Choice icon={<Volume2 />} title={t.player.audio} value="en" options={[['en', 'Anglais']]} onPick={() => {}} />
                  <div>
                    <Choice icon={<Subtitles />} title={t.player.subtitles} value={prefs.subs} options={[['off', t.player.off], ...media.subtitles.map((s) => [s.lang, s.label] as [string, string])]} onPick={(subs) => { setCue(''); updatePrefs({ subs }); }} />
                    <Choice className="mt-3" title={t.player.size} value={prefs.large ? 'L' : 'M'} options={[['M', t.player.sizeM], ['L', t.player.sizeL]]} onPick={(s) => updatePrefs({ large: s === 'L' })} />
                  </div>
                  {levels.length ? (
                    <Choice icon={<Gauge />} title={t.player.quality} value={quality} onPick={setLevel}
                      options={[['auto', quality === 'auto' && currentLevel ? `${t.player.auto} (${currentLevel})` : t.player.auto], ...[...levels].sort((a, b) => parseInt(b) - parseInt(a)).map((l) => [l, l] as [string, string]), ['saver', t.player.saver]]} />
                  ) : <div><MenuTitle icon={<Gauge />}>{t.player.quality}</MenuTitle><p className="px-2 text-[13px] text-sand">{t.player.nativeQuality}</p></div>}
                </div>
                <div className="mt-4 border-t border-line pt-3">
                  <MenuTitle icon={<Gauge />}>{t.data.title}</MenuTitle>
                  {levels.length ? (
                    <div className="px-2">
                      <p className="mb-2.5 text-[12.5px] text-sand">{t.data.usedNow} : <b className="text-ivory" data-testid="data-seance">{formatBytes(used)}</b>{budget.quality && <span className="block text-amber">{t.data.capped(budget.quality)}</span>}</p>
                      <BudgetPicker compact />
                    </div>
                  ) : <p className="px-2 text-[12.5px] text-sand">{t.data.native}</p>}
                </div>
                <p className="mt-4 flex gap-2 border-t border-line pt-3 text-[12px] leading-relaxed text-sand"><Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />{media.source === 'film_libre' ? t.player.freeFilmWhy : t.player.demoVideoWhy(work.audio.join(', '), work.subtitles.join(', '))}</p>
              </>
            )}
          </div>
        )}
      </div>

      {/* ------------------------------------------------ états */}
      {slow && !overlay && (
        <div role="status" className="absolute left-1/2 top-24 z-30 w-[min(440px,calc(100%-24px))] -translate-x-1/2 rounded-panel border border-line-2 bg-modal/97 p-4 text-center shadow-modal">
          <p className="font-bold">{t.player.slowTitle}</p>
          <p className="mt-1 text-[13px] text-sand">{t.player.slowText(SLOW_LABEL)}</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <Button size="xs" variant="secondary" onClick={() => setSlow(false)}>{t.player.slowKeep(SLOW_LABEL)}</Button>
            <Button size="xs" variant="secondary" onClick={() => setLevel('saver')}>{t.player.slowSaver}</Button>
            <Button size="xs" variant="ghost" onClick={() => setLevel('auto')}>{t.player.slowIgnore}</Button>
          </div>
        </div>
      )}

      {ad && <AdBreakView spots={ad.spots} skipAfterSec={skipAfterSec} volume={prefs.volume} muted={prefs.muted} onMute={toggleMute} onEvent={adEvent} onDone={adDone} />}

      {end && !ad && !failure && !denied && (
        <EndScreen next={nextUp} posters={suggestions} workId={work.id} reaction={reaction} ended={end === 'ended'} onGo={go} backHref={backHref}
          onCredits={() => setEnd(null)} onReplay={() => { setEnd(null); seek(0); void playContent(); }} />
      )}

      {failure && !denied && (
        <State icon={<WifiOff className="text-danger-text" />} title={t.player.errorTitle} text={`${failure.kind === 'network' ? t.player.errorNetwork(formatClock(failure.at)) : t.player.errorMedia} ${t.player.errorCode} : ${failure.kind === 'network' ? 'RES-01' : 'MED-01'}`}>
          <Button size="sm" autoFocus onClick={retry}><RefreshCw className="size-4" aria-hidden="true" /> {t.player.retry}</Button>
          <Button size="sm" variant="secondary" onClick={() => void go(backHref)}>{t.player.backToWork}</Button>
        </State>
      )}

      {budget.reached && !denied && !failure && (
        <State icon={<Gauge className="text-amber" />} title={t.data.reachedTitle} text={t.data.reached(budget.reached)}>
          <Button size="sm" autoFocus onClick={() => void go(backHref)}>{t.data.stop}</Button>
          <Button size="sm" variant="secondary" onClick={ignoreBudget}>{t.data.goOn}</Button>
        </State>
      )}

      {denied && (
        <State icon={<Lock className="text-amber" />} title={t.player.deniedTitle} text={t.player.deniedOther}>
          <Button size="sm" autoFocus onClick={() => router.push(backHref)}>{t.player.backToWork}</Button>
        </State>
      )}
    </div>
  );
}

/** Crédit obligatoire de la vidéo libre (CC BY), toujours présent avec les commandes. */
function Credit({ media, className }: { media: MediaSource; className?: string }) {
  return (
    <p className={cn('text-[11px] leading-snug text-sand sm:max-w-[420px] sm:text-right', className)}>
      <b className="text-amber">{media.source === 'film_libre' ? t.player.freeFilm : t.player.demoVideo}</b> · {media.title}, {media.credit}, <a href={media.licenceUrl} target="_blank" rel="noreferrer license" className="underline">{media.licence}</a>
    </p>
  );
}

function MenuTitle({ icon, children }: { icon?: React.ReactNode; children: React.ReactNode }) {
  return <h2 className="mb-1.5 flex items-center gap-1.5 px-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-taupe [&>svg]:size-3.5">{icon}{children}</h2>;
}

function Choice({ icon, title, value, options, onPick, className }: { icon?: React.ReactNode; title: string; value: string; options: [string, string][]; onPick: (v: string) => void; className?: string }) {
  return (
    <div className={className} role="group" aria-label={title}>
      <MenuTitle icon={icon}>{title}</MenuTitle>
      {options.map(([v, label]) => (
        <button key={v} type="button" aria-pressed={v === value} onClick={() => onPick(v)} className={cn('flex w-full items-center gap-2 rounded-field px-2 py-1.5 text-left text-[13.5px] hover:bg-white/8', v === value ? 'font-bold text-ivory' : 'text-sand')}>
          <Check className={cn('size-4 shrink-0 text-ember', v !== value && 'invisible')} aria-hidden="true" />{label}
        </button>
      ))}
    </div>
  );
}

function State({ icon, title, text, children }: { icon: React.ReactNode; title: string; text: string; children: React.ReactNode }) {
  return (
    <div role="alert" className="absolute inset-0 z-40 flex items-center justify-center bg-[rgba(5,4,8,.85)] px-6 text-center">
      <div className="max-w-[460px]">
        <div className="flex justify-center [&>svg]:size-10">{icon}</div>
        <p className="mt-3 text-lg font-bold">{title}</p>
        <p className="mt-1.5 text-[13.5px] text-sand">{text}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">{children}</div>
      </div>
    </div>
  );
}

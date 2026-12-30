import Link from 'next/link';
import { twMerge } from 'tailwind-merge';
import type { ComponentProps, ReactNode } from 'react';
import type { AccessMode, Work, WorkLabel } from '@/domain/types';
import { t } from '@/i18n/fr';

/** Assemble des classes Tailwind en résolvant les conflits (la dernière l'emporte). */
export function cn(...c: (string | false | null | undefined)[]) {
  return twMerge(c.filter(Boolean).join(' '));
}

// ------------------------------------------------------------------ boutons
type Variant = 'primary' | 'secondary' | 'ghost' | 'rental' | 'premium' | 'danger' | 'white' | 'disabled';
type Size = 'lg' | 'md' | 'sm' | 'xs';

const VARIANT: Record<Variant, string> = {
  primary: 'bg-ember text-ink shadow-cta hover:bg-amber active:bg-terracotta active:text-white',
  secondary: 'border border-line-2 bg-white/7 text-ivory hover:bg-white/12',
  ghost: 'text-ivory hover:bg-white/6',
  rental: 'bg-terracotta text-white hover:brightness-110',
  premium: 'bg-green text-ink hover:brightness-110',
  danger: 'border border-danger/50 bg-danger/8 text-danger-text hover:bg-danger/15',
  white: 'bg-ivory text-ink hover:bg-white',
  disabled: 'bg-white/8 text-taupe cursor-not-allowed',
};
const SIZE: Record<Size, string> = {
  lg: 'h-14 px-7 text-base gap-2.5',
  md: 'h-12 px-6 text-[15px] gap-2.5',
  sm: 'h-[38px] px-4 text-[13px] gap-2',
  xs: 'h-8 px-3 text-xs gap-1.5',
};

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', extra?: string) {
  return cn('inline-flex items-center justify-center whitespace-nowrap rounded-full font-bold transition-colors duration-150 ease-cine select-none', VARIANT[variant], SIZE[size], extra);
}

export function Button({ variant = 'primary', size = 'md', className, ...p }: ComponentProps<'button'> & { variant?: Variant; size?: Size }) {
  return <button className={buttonClass(variant, size, className)} {...p} />;
}

export function ButtonLink({ variant = 'primary', size = 'md', className, ...p }: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClass(variant, size, className)} {...p} />;
}

export function PlayIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" fill="currentColor" />
    </svg>
  );
}

// ------------------------------------------------------------------ badges
const BADGE = 'inline-flex items-center gap-1 whitespace-nowrap rounded-badge px-2 py-1 text-[10px] font-extrabold uppercase leading-none tracking-[0.1em]';

export function AccessBadge({ access, className }: { access: AccessMode; className?: string }) {
  const map: Record<AccessMode, [string, string]> = {
    free: [t.access.free, 'border border-line-2 bg-night-2/55 text-ivory'],
    premium: [t.access.premium, 'bg-green text-ink'],
    premium_or_rental: [t.access.premium, 'bg-green text-ink'],
    rental: [t.access.rental, 'bg-terracotta text-white'],
  };
  const [label, cls] = map[access];
  return <span className={cn(BADGE, cls, className)}>{label}</span>;
}

export function LabelBadge({ label, short }: { label: WorkLabel; short?: boolean }) {
  if (label === 'original') return <span className={cn(BADGE, 'bg-ivory text-ink')}>{short ? t.labels.originalShort : t.labels.original}</span>;
  if (label === 'exclusivite') return <span className={cn(BADGE, 'border border-ivory text-ivory')}>{t.labels.exclusivite}</span>;
  return <span className={cn(BADGE, 'border border-amber/40 bg-amber/15 text-amber')}>{short ? t.labels.nouveauteShort : t.labels.nouveaute}</span>;
}

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn(BADGE, className)}>{children}</span>;
}

export function DemoNote({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-badge border border-dashed border-amber/50 bg-amber/10 px-2 py-1 text-[10.5px] font-bold uppercase tracking-[0.08em] text-amber">
      {children}
    </span>
  );
}

// ------------------------------------------------------------------ affiche provisoire (compositions abstraites, cf. PDF §6)
export function PosterArt({ work, landscape = false, hero = false }: { work: Pick<Work, 'palette' | 'artStyle' | 'title' | 'poster'>; landscape?: boolean; hero?: boolean }) {
  const [c1, c2, c3] = work.palette;
  const L = 'absolute inset-0';
  if (work.poster) {
    // Affiche déjà compressée, servie telle quelle. En tête de fiche : version téléphone, bord gauche fondu sur ordinateur.
    return (
      <picture>
        {hero && <source media="(max-width: 1023px)" srcSet={work.poster.phone} />}
        <img src={landscape ? work.poster.landscape : work.poster.portrait} alt="" loading={hero ? 'eager' : 'lazy'} decoding="async"
          className={cn('absolute inset-0 size-full object-cover', hero && 'max-lg:object-top lg:[mask-image:linear-gradient(90deg,transparent,#000_30%)]')} />
      </picture>
    );
  }
  switch (work.artStyle) {
    case 'sun':
      return (
        <>
          <div className={L} style={{ background: `radial-gradient(70% 55% at 62% 34%, ${c1} 0%, ${c2} 38%, ${c3} 78%)` }} />
          <div className={L} style={{ background: 'radial-gradient(circle at 62% 34%, rgba(255,255,255,.55) 0, rgba(255,255,255,.12) 13%, transparent 22%)' }} />
          <div className="absolute inset-x-0 bottom-0 top-[58%] opacity-90" style={{ background: c3, clipPath: 'polygon(0 30%,10% 12%,18% 26%,28% 4%,38% 22%,47% 10%,58% 28%,68% 8%,78% 24%,88% 6%,100% 20%,100% 100%,0 100%)' }} />
        </>
      );
    case 'silh':
      return (
        <>
          <div className={L} style={{ background: `radial-gradient(65% 50% at 50% 30%, ${c1} 0%, ${c2} 45%, ${c3} 85%)` }} />
          <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMax meet" className="absolute inset-x-0 bottom-0 h-[80%] w-full" aria-hidden="true">
            <path d="M100 40c17 0 30 14 30 32s-13 34-30 34-30-16-30-34 13-32 30-32zM28 200c4-46 34-78 72-78s68 32 72 78z" fill={c3} stroke={c1} strokeWidth="1.6" strokeOpacity=".85" />
          </svg>
        </>
      );
    case 'beam':
      return (
        <>
          <div className={L} style={{ background: `linear-gradient(180deg, ${c3}, ${c2} 70%, ${c3})` }} />
          <div className={L} style={{ background: `repeating-linear-gradient(100deg, transparent 0 18%, ${c1}55 22%, transparent 30%)`, mixBlendMode: 'screen' }} />
          <div className={L} style={{ background: `radial-gradient(40% 30% at 50% 0%, ${c1}, transparent 70%)` }} />
        </>
      );
    case 'ring':
      return <div className={L} style={{ background: `radial-gradient(circle at 50% 42%, ${c1} 0 9%, ${c2} 9.5% 10.5%, transparent 11% 19%, ${c2}aa 19.5% 20.5%, transparent 21% 30%, ${c2}66 30.5% 31.5%, transparent 32%), linear-gradient(170deg, ${c2}, ${c3} 75%)` }} />;
    case 'bands':
      return (
        <>
          <div className={L} style={{ background: `linear-gradient(135deg, ${c3} 0 30%, ${c2} 30% 52%, ${c1} 52% 60%, ${c3} 60%)` }} />
          <div className={L} style={{ background: `radial-gradient(60% 40% at 70% 30%, ${c1}66, transparent 70%)` }} />
        </>
      );
    case 'letter':
      return (
        <>
          <div className={L} style={{ background: `linear-gradient(160deg, ${c1}, ${c2} 45%, ${c3} 90%)` }} />
          <div className={cn(L, 'flex items-center justify-center font-black leading-none text-white/15')} style={{ fontSize: landscape ? '9rem' : '12rem' }} aria-hidden="true">
            {work.title[0]}
          </div>
        </>
      );
    case 'wave':
      return (
        <>
          <div className={L} style={{ background: `linear-gradient(180deg, ${c1} 0%, ${c2} 45%, ${c3} 100%)` }} />
          <div className={L} style={{ background: 'repeating-radial-gradient(ellipse at 50% 120%, transparent 0 14px, rgba(255,255,255,.10) 15px 16px)' }} />
        </>
      );
  }
}

/** Titre en deux temps : la seconde moitié en accent vert italique (« Les Bobines / de Lomé »). */
export function SplitTitle({ title }: { title: string }) {
  const w = title.split(' ');
  if (w.length < 3) return <>{title}</>;
  const cut = Math.ceil(w.length / 2);
  return (
    <>
      {w.slice(0, cut).join(' ')} <br />
      <span className="accent">{w.slice(cut).join(' ')}</span>
    </>
  );
}

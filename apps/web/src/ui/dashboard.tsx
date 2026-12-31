/**
 * Cadre des espaces producteur et administration (PDF : « Tableau de bord producteur », « Administration »).
 * Barre latérale de 248 px sur ordinateur ; en-tête compact et navigation horizontale sur mobile.
 */
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ExternalLink, LogOut } from 'lucide-react';
import type { ProductionStatus } from '@/domain/types';
import { STATUS_LABEL } from '@/domain/production';
import { logout } from '@/app/actions';
import { t } from '@/i18n/fr';
import { DemoBanner } from './chrome';
import { cn, PosterArt } from './primitives';
import type { DashKind } from './dashboard-client';

export function DashboardShell({ kind, nav, user, children }: { kind: DashKind; nav: ReactNode; user: ReactNode; children: ReactNode }) {
  const tint = kind === 'pro' ? 'rgba(255,122,26,.13)' : 'rgba(58,170,53,.10)';
  return (
    <div className="relative min-h-dvh lg:pl-[248px]">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10" style={{ background: `radial-gradient(50% 40% at 85% 0%, ${tint}, transparent 70%)` }} />
      <aside className="z-30 flex flex-col gap-3 border-b border-line bg-night/85 px-4 pb-2 pt-3 backdrop-blur-md lg:fixed lg:inset-y-0 lg:left-0 lg:w-[248px] lg:gap-1 lg:border-b-0 lg:border-r lg:px-4 lg:py-[22px]">
        <div className="flex items-center gap-2.5 lg:px-2 lg:pb-[18px]">
          <Link href={kind === 'pro' ? '/pro' : '/admin'} className="flex items-center gap-2.5">
            <Image src="/brand/logo-negatif.png" alt="Yiroplay" width={1200} height={570} sizes="63px" className="h-[30px] w-auto" priority />
            <span className="text-[10px] font-semibold leading-[1.35] tracking-[0.3em] text-sand">MOVIE<br />{kind === 'pro' ? 'ESPACE PRO' : 'ADMINISTRATION'}</span>
            <span className="sr-only">, accueil</span>
          </Link>
          <div className="ml-auto lg:hidden">{user}</div>
        </div>
        {nav}
        <div className="mt-auto hidden lg:block">{user}</div>
      </aside>
      <div className="min-w-0">
        <DemoBanner />
        <main id="contenu" className="mx-auto max-w-[1400px] px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pt-[26px]">{children}</main>
      </div>
    </div>
  );
}

/** Carte du compte connecté (bas de la barre latérale) ; version compacte sur mobile. */
export function UserCard({ name, subtitle, initials, kind }: { name: string; subtitle: string; initials: string; kind: DashKind }) {
  return (
    <div className="flex items-center gap-2.5 lg:rounded-xl lg:border lg:border-line lg:bg-white/4 lg:p-3">
      <span className={cn('flex size-8 shrink-0 max-xs:hidden items-center justify-center rounded-full text-xs font-extrabold text-white', kind === 'admin' ? 'bg-[linear-gradient(135deg,#7FD36B,#1F6B1C)]' : 'bg-[linear-gradient(135deg,#FF9A3D,#6B1F3A)]')}>{initials}</span>
      <div className="hidden min-w-0 lg:block">
        <b className="block truncate text-[12.5px]">{name}</b>
        <span className="block truncate text-[11px] text-taupe">{subtitle}</span>
      </div>
      <Link href="/" title="Voir la plateforme" aria-label="Voir la plateforme" className="flex size-8 items-center justify-center rounded-full text-taupe hover:text-ivory lg:ml-auto"><ExternalLink className="size-4" /></Link>
      <form action={logout}>
        <button type="submit" title="Se déconnecter" aria-label="Se déconnecter" className="flex size-8 items-center justify-center rounded-full text-taupe hover:text-ivory"><LogOut className="size-4" /></button>
      </form>
    </div>
  );
}

export function PageHead({ title, sub, actions, back }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-[22px] flex flex-wrap items-center gap-4">
      <div className="min-w-0">
        {back && <Link href={back.href} className="mb-1 inline-block text-[13px] text-taupe hover:text-ivory">{back.label} ›</Link>}
        <h1 className="text-[24px] font-extrabold tracking-[-0.015em] sm:text-[26px]">{title}</h1>
        {sub && <div className="mt-[3px] text-[13px] text-taupe">{sub}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 sm:ml-auto">{actions}</div>}
    </div>
  );
}

export function Panel({ children, className, title, aside }: { children: ReactNode; className?: string; title?: ReactNode; aside?: ReactNode }) {
  return (
    <section className={cn('rounded-[16px] border border-line bg-white/[.045] p-[18px] sm:px-5', className)}>
      {(title || aside) && <div className="mb-3 flex flex-wrap items-center gap-3"><h2 className="text-[15px] font-bold">{title}</h2>{aside && <div className="ml-auto">{aside}</div>}</div>}
      {children}
    </section>
  );
}

export function Kpi({ icon, label, value, unit, delta, tone = 'up' }: { icon: ReactNode; label: string; value: ReactNode; unit?: string; delta?: ReactNode; tone?: 'up' | 'down' | 'neutral' }) {
  return (
    <div className="rounded-[14px] border border-line bg-white/[.045] px-[18px] py-4">
      <div className="flex items-center gap-[7px] text-xs font-semibold text-taupe [&>svg]:size-3.5">{icon}{label}</div>
      <div className="mt-2 text-[26px] font-extrabold tracking-[-0.02em] sm:text-[28px]">{value}{unit && <small className="ml-1 text-[13px] font-semibold text-taupe">{unit}</small>}</div>
      {delta && <div className={cn('mt-1 text-[11.5px]', tone === 'up' ? 'font-bold text-green-text' : tone === 'down' ? 'font-bold text-danger-text' : 'font-medium text-taupe')}>{delta}</div>}
    </div>
  );
}

const STATUS_CLASS: Record<ProductionStatus, string> = {
  draft: 'bg-white/7 text-sand',
  submitted: 'bg-[rgba(120,140,255,.14)] text-[#A9B6FF]',
  in_review: 'bg-amber/14 text-amber',
  approved: 'bg-green/16 text-green-text',
  published: 'bg-green text-ink',
  rejected: 'bg-danger/14 text-danger-text',
};

export function StatusPill({ status, label }: { status: ProductionStatus; label?: string }) {
  return (
    <span className={cn('inline-flex h-[26px] items-center gap-1.5 whitespace-nowrap rounded-full px-[11px] text-[11.5px] font-bold before:size-1.5 before:rounded-full before:bg-current', STATUS_CLASS[status])}>
      {label ?? STATUS_LABEL[status]}
    </span>
  );
}

const PRODUCER_STATUS = {
  pending: ['En attente de validation', 'in_review'],
  approved: ['Validé', 'approved'],
  rejected: ['Refusé', 'rejected'],
  suspended: ['Suspendu', 'draft'],
} as const;

export function ProducerStatusPill({ status }: { status: keyof typeof PRODUCER_STATUS }) {
  const [label, s] = PRODUCER_STATUS[status];
  return <StatusPill status={s} label={label} />;
}

/** Tableau des espaces de gestion (classe « tb » de la maquette). */
export function Table({ head, children, className }: { head: ReactNode[]; children: ReactNode; className?: string }) {
  return (
    <div role="region" aria-label={t.a11y.table} tabIndex={0} className={cn('relative overflow-x-auto', className)}>
      <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
        <thead>
          <tr className="text-[11px] font-bold uppercase tracking-[0.12em] text-taupe">{head.map((h, i) => <th key={i} className="border-b border-line px-3 py-3 font-bold">{h}</th>)}</tr>
        </thead>
        <tbody className="[&>tr]:border-b [&>tr]:border-line [&>tr:last-child]:border-0 [&_td]:px-3 [&_td]:py-3 [&_td.nowrap]:whitespace-nowrap">{children}</tbody>
      </table>
    </div>
  );
}

export function EmptyState({ icon, title, hint, action }: { icon: ReactNode; title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-[16px] border border-line px-6 py-14 text-center">
      <div className="motif absolute inset-0 opacity-[.05]" aria-hidden="true" />
      <div className="relative mx-auto flex justify-center text-amber [&>svg]:size-10">{icon}</div>
      <p className="relative mt-3 text-lg font-extrabold">{title}</p>
      {hint && <p className="relative mt-1 text-sm text-sand">{hint}</p>}
      {action && <div className="relative mt-5">{action}</div>}
    </div>
  );
}

const DATE_FMT = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Lome' });
const DATETIME_FMT = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Lome' });
export const fmtDate = (iso: string) => DATE_FMT.format(new Date(iso));
export const fmtDateTime = (iso: string) => DATETIME_FMT.format(new Date(iso));
export const fmtNumber = (n: number) => new Intl.NumberFormat('fr-FR').format(n).replace(/\u202f/g, '\u00a0');
export const initialsOf = (name: string) => name.split(/\s+/).map((x) => x[0]).join('').slice(0, 2).toUpperCase();

/** Vignette d'affiche (2:3) pour les tableaux. */
export function Thumb({ palette, artStyle, title, className }: { palette: [string, string, string]; artStyle: Parameters<typeof PosterArt>[0]['work']['artStyle']; title: string; className?: string }) {
  return <div className={cn('relative aspect-[2/3] w-9 shrink-0 overflow-hidden rounded-md', className)} aria-hidden="true"><PosterArt work={{ palette, artStyle, title }} /></div>;
}

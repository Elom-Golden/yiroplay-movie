/** Cadre commun des écrans d'achat (PDF : « Accès et paiements simulés »). */
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowLeft, Info } from 'lucide-react';
import type { Work } from '@/domain/types';
import { COUNTRIES } from '@/data/reference';
import { cn, DemoNote, PosterArt } from './primitives';

export function PageTitle({ title, back, note }: { title: string; back: { href: string; label: string }; note?: boolean }) {
  return (
    <div className="mb-6 flex items-center gap-3.5">
      <Link href={back.href} aria-label={back.label} className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line-2 bg-white/4 hover:bg-white/10"><ArrowLeft className="size-[18px]" aria-hidden="true" /></Link>
      <h1 className="text-[22px] font-extrabold tracking-tight sm:text-[28px]">{title}</h1>
      {note && <span className="ml-auto"><DemoNote>Démo</DemoNote></span>}
    </div>
  );
}

export function DemoPayment({ children = 'Paiement de démonstration' }: { children?: ReactNode }) {
  return <DemoNote><Info className="size-3" aria-hidden="true" /> {children}</DemoNote>;
}

export function MiniPoster({ work, className }: { work: Work; className?: string }) {
  return (
    <div className={cn('relative aspect-[2/3] w-[104px] shrink-0 overflow-hidden rounded-card', className)} aria-hidden="true">
      <PosterArt work={work} />
      <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(10,8,16,.85),transparent_55%)]" />
      <span className="absolute inset-x-2 bottom-2 text-[8px] font-light uppercase tracking-[0.24em] text-white/70">{COUNTRIES[work.country].name}</span>
    </div>
  );
}

/** Lignes « libellé … valeur » d'un reçu. */
export function Receipt({ rows, total }: { rows: [ReactNode, ReactNode][]; total?: [string, string] }) {
  return (
    <dl className="rounded-panel border border-line bg-white/4 px-4 py-3 text-[13.5px]">
      {rows.map(([k, v], i) => <div key={i} className="flex items-center justify-between gap-4 py-1"><dt className="text-sand">{k}</dt><dd className="text-right font-bold">{v}</dd></div>)}
      {total && <div className="mt-2 flex items-center justify-between border-t border-line pt-3 pb-1 text-[15px]"><dt className="font-bold">{total[0]}</dt><dd className="font-extrabold">{total[1]}</dd></div>}
    </dl>
  );
}

export function Alert({ children }: { children: ReactNode }) {
  return <p role="alert" className="rounded-xl border border-danger/40 bg-danger/8 px-4 py-3 text-[13.5px] text-danger-text">{children}</p>;
}

export const Loading = ({ className = 'h-80' }: { className?: string }) => <div className={cn('animate-pulse rounded-panel bg-white/5', className)} />;

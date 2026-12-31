import Link from 'next/link';
import { Suspense } from 'react';
import { Film, Plus } from 'lucide-react';
import type { ProductionStatus } from '@/domain/types';
import { STATUS_LABEL } from '@/domain/production';
import { ACCESS_LABEL, TYPE_LABEL } from '@/data/reference';
import { requireProducer } from '@/services/guards';
import { latestRejection, type PortfolioItem } from '@/services/productions';
import { EmptyState, PageHead, StatusPill, Thumb, fmtDate } from '@/ui/dashboard';
import { ButtonLink, cn } from '@/ui/primitives';
import { producerInsights } from '../insights';

export const metadata = { title: 'Mes productions' };

const FILTERS: { key: string; label: string; match: (s: ProductionStatus) => boolean }[] = [
  { key: 'toutes', label: 'Toutes', match: () => true },
  { key: 'publiees', label: 'Publiées', match: (s) => s === 'published' },
  { key: 'en-attente', label: 'En attente', match: (s) => s === 'submitted' || s === 'in_review' || s === 'approved' },
  { key: 'refusees', label: 'Refusées', match: (s) => s === 'rejected' },
  { key: 'brouillons', label: 'Brouillons', match: (s) => s === 'draft' },
];

export default function ProductionsPage(props: PageProps<'/pro/oeuvres'>) {
  return <Suspense fallback={<div className="h-96 animate-pulse rounded-[16px] bg-white/5" />}><Productions searchParams={props.searchParams} /></Suspense>;
}

async function Productions({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { producer } = await requireProducer('/pro/oeuvres');
  const sp = await searchParams;
  const filter = FILTERS.find((f) => f.key === sp.statut) ?? FILTERS[0];
  const ins = await producerInsights(producer.id);
  const rejections = await latestRejection(ins.items.filter((i) => i.status === 'rejected' && i.production).map((i) => i.key));
  const items = ins.items.filter((i) => filter.match(i.status));
  return (
    <>
      <PageHead title="Mes productions" sub={`${ins.items.length} œuvres · triées par dernière mise à jour`} actions={<ButtonLink href="/pro/oeuvres/nouvelle" size="sm"><Plus className="size-4" aria-hidden="true" /> Soumettre une œuvre</ButtonLink>} />
      <nav aria-label="Filtrer par statut" className="no-scrollbar mb-5 flex gap-2 overflow-x-auto">
        {FILTERS.map((f) => {
          const n = ins.items.filter((i) => f.match(i.status)).length;
          const on = f.key === filter.key;
          return (
            <Link key={f.key} href={f.key === 'toutes' ? '/pro/oeuvres' : `/pro/oeuvres?statut=${f.key}`} aria-current={on ? 'page' : undefined}
              className={cn('flex h-9 shrink-0 items-center gap-2 rounded-full border px-4 text-[13px] font-semibold', on ? 'border-ember bg-ember/12 text-ivory' : 'border-line-2 text-sand hover:text-ivory')}>
              {f.label}<span className="text-taupe">{n}</span>
            </Link>
          );
        })}
      </nav>
      {items.length === 0 ? (
        <EmptyState icon={<Film />} title="Aucune production dans cette catégorie" action={<ButtonLink href="/pro/oeuvres/nouvelle" size="sm">Soumettre une œuvre</ButtonLink>} />
      ) : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {items.map((i) => <Card key={i.key} item={i} reason={rejections.get(i.key)?.reason ?? null} />)}
        </ul>
      )}
    </>
  );
}

function Card({ item: i, reason }: { item: PortfolioItem; reason: string | null }) {
  const cta = i.status === 'rejected' ? { label: 'Corriger et resoumettre', href: `/pro/oeuvres/${i.key}/modifier`, variant: 'primary' as const }
    : i.status === 'draft' ? { label: 'Continuer', href: `/pro/oeuvres/${i.key}/modifier`, variant: 'secondary' as const }
    : { label: i.production ? 'Suivi' : 'Voir la fiche', href: i.href, variant: 'secondary' as const };
  return (
    <li className="flex gap-3.5 rounded-[16px] border border-line bg-white/[.045] p-3">
      <Thumb palette={i.palette} artStyle={i.artStyle} title={i.title} className="w-[92px] rounded-[10px]" />
      <div className="flex min-w-0 flex-1 flex-col">
        <div><StatusPill status={i.status} /></div>
        <Link href={i.href} className="mb-1 mt-2.5 block text-[15px] font-bold hover:text-amber">{i.title}</Link>
        <div className="text-xs text-taupe">{TYPE_LABEL[i.type].one} · {i.year} · {ACCESS_LABEL[i.access]}</div>
        <div className="mt-1 text-xs text-taupe">{i.status === 'published' ? 'Publiée' : STATUS_LABEL[i.status]} · mise à jour le {fmtDate(i.updatedAt)}</div>
        {reason && <p className="mt-2 line-clamp-2 rounded-lg border border-danger/30 bg-danger/8 px-2.5 py-1.5 text-[11.5px] text-danger-text">Motif : {reason}</p>}
        <div className="mt-auto pt-3"><ButtonLink href={cta.href} variant={cta.variant} size="xs">{cta.label}</ButtonLink></div>
      </div>
    </li>
  );
}

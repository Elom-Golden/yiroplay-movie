import { Suspense } from 'react';
import { COUNTRIES } from '@/data/reference';
import type { CountryCode } from '@/domain/types';
import { db } from '@/services/db';
import { requireAdmin, type ProducerRow } from '@/services/guards';
import { PageHead, Panel, ProducerStatusPill, Table, fmtDate } from '@/ui/dashboard';
import { ProducerActions } from './producer-actions';

export const metadata = { title: 'Producteurs' };

const ORDER = { pending: 0, approved: 1, suspended: 2, rejected: 3 } as const;

export default function ProducersPage() {
  return (
    <>
      <PageHead title="Producteurs" sub="Chaque producteur est validé par l’administration avant de pouvoir soumettre des œuvres." />
      <Suspense fallback={<div className="h-96 animate-pulse rounded-[16px] bg-white/5" />}><Producers /></Suspense>
    </>
  );
}

async function Producers() {
  await requireAdmin('/admin/producteurs');
  const [producers, counts] = await Promise.all([
    db.select<ProducerRow>('producers', { order: 'created_at.desc' }),
    db.select<{ producer_id: string }>('productions', { select: 'producer_id' }),
  ]);
  const n = (id: string) => counts.filter((c) => c.producer_id === id).length;
  const list = [...producers].sort((a, b) => ORDER[a.status] - ORDER[b.status]);
  return (
    <Panel className="px-3 py-2 sm:px-3">
      <Table head={['Producteur', 'Ville', 'Statut', 'Soumissions', 'Depuis', '']}>
        {list.map((p) => (
          <tr key={p.id} className={p.status === 'pending' ? 'bg-amber/5' : undefined}>
            <td className="max-w-[360px]"><b className="block">{p.name}</b><small className="line-clamp-2 text-taupe">{p.bio}</small>{p.status === 'rejected' && p.reason && <small className="mt-1 block text-danger-text">Motif : {p.reason}</small>}</td>
            <td className="text-sand">{p.city} · {COUNTRIES[p.country as CountryCode]?.name ?? p.country}</td>
            <td><ProducerStatusPill status={p.status} /></td>
            <td className="tabular-nums">{n(p.id)}</td>
            <td className="nowrap text-taupe">{fmtDate(p.created_at)}</td>
            <td className="text-right"><ProducerActions id={p.id} name={p.name} status={p.status} /></td>
          </tr>
        ))}
      </Table>
    </Panel>
  );
}

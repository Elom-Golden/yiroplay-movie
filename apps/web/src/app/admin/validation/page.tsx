import Link from 'next/link';
import { Suspense } from 'react';
import { FolderOpen } from 'lucide-react';
import { TYPE_LABEL, ACCESS_LABEL } from '@/data/reference';
import { db } from '@/services/db';
import { requireAdmin } from '@/services/guards';
import { reviewQueue, type ProductionRow } from '@/services/productions';
import { EmptyState, PageHead, Panel, StatusPill, Table, Thumb, fmtDateTime } from '@/ui/dashboard';
import { ButtonLink } from '@/ui/primitives';

export const metadata = { title: 'Validation' };

export default function QueuePage() {
  return (
    <>
      <PageHead title="File de validation" sub="Toute production soumise est examinée avant publication." />
      <Suspense fallback={<div className="h-96 animate-pulse rounded-[16px] bg-white/5" />}><Queue /></Suspense>
    </>
  );
}

async function Queue() {
  await requireAdmin('/admin/validation');
  const [queue, recent, producers] = await Promise.all([
    reviewQueue(),
    db.select<ProductionRow>('productions', { status: 'in.(published,rejected)', order: 'updated_at.desc', limit: '8' }),
    db.select<{ id: string; name: string }>('producers', { select: 'id,name' }),
  ]);
  const name = new Map(producers.map((p) => [p.id, p.name]));
  const rows = (list: ProductionRow[], action: boolean) => list.map((p) => (
    <tr key={p.id}>
      <td><Link href={`/admin/validation/${p.id}`} className="flex items-center gap-3 hover:text-amber"><Thumb palette={p.data.poster.palette} artStyle={p.data.poster.artStyle} title={p.title} /><span><b className="block">{p.title}</b><small className="text-taupe">{TYPE_LABEL[p.type].one} · {ACCESS_LABEL[p.data.access]}</small></span></Link></td>
      <td className="text-sand">{name.get(p.producer_id) ?? p.producer_id}</td>
      <td><StatusPill status={p.status} /></td>
      <td className="nowrap text-taupe">{fmtDateTime(action ? p.submitted_at ?? p.updated_at : p.updated_at)}</td>
      <td className="text-right"><ButtonLink href={`/admin/validation/${p.id}`} size="xs" variant={p.status === 'submitted' ? 'primary' : 'secondary'}>{p.status === 'submitted' ? 'Examiner' : p.status === 'in_review' ? 'Reprendre' : p.status === 'approved' ? 'Publier' : 'Voir'}</ButtonLink></td>
    </tr>
  ));
  return (
    <>
      {queue.length === 0 ? <EmptyState icon={<FolderOpen />} title="Aucune production en attente" hint="Les nouvelles soumissions des producteurs apparaîtront ici." /> : (
        <Panel className="px-3 py-2 sm:px-3"><Table head={['Production', 'Producteur', 'Statut', 'Soumise le', '']}>{rows(queue, true)}</Table></Panel>
      )}
      {recent.length > 0 && (
        <Panel className="mt-5 px-3 py-2 sm:px-3" title={<span className="px-2">Dernières décisions</span>}>
          <Table head={['Production', 'Producteur', 'Statut', 'Décision le', '']}>{rows(recent, false)}</Table>
        </Panel>
      )}
    </>
  );
}

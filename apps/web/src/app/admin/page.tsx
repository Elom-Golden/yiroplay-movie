import Link from 'next/link';
import { Suspense } from 'react';
import { ChevronRight, Clapperboard, Crown, Film, FolderOpen, Info, Users } from 'lucide-react';
import { TYPE_LABEL } from '@/data/reference';
import { db, eq } from '@/services/db';
import { requireAdmin, type ProducerRow } from '@/services/guards';
import { listWorks } from '@/services/catalog';
import { recentEvents, reviewQueue } from '@/services/productions';
import { adStats } from '@/services/playback';
import { AD_SPOTS } from '@/data/media';
import { Kpi, PageHead, Panel, ProducerStatusPill, StatusPill, Table, Thumb, fmtDateTime } from '@/ui/dashboard';
import { ButtonLink, DemoNote } from '@/ui/primitives';

export const metadata = { title: 'Tableau de bord' };

export default function AdminDashboardPage() {
  return <Suspense fallback={<div className="h-[600px] animate-pulse rounded-[16px] bg-white/5" />}><Dashboard /></Suspense>;
}

async function Dashboard() {
  await requireAdmin('/admin');
  const [queue, pendingProducers, works, users, premium, producers, events, ads] = await Promise.all([
    reviewQueue(),
    db.select<ProducerRow>('producers', { status: eq('pending'), order: 'created_at.asc' }),
    listWorks(),
    db.count('profiles', { role: eq('viewer') }),
    db.count('profiles', { plan: 'not.is.null' }),
    db.count('producers', { status: eq('approved') }),
    recentEvents(6),
    adStats(),
  ]);
  const producerNames = new Map((await db.select<{ id: string; name: string }>('producers', { select: 'id,name' })).map((p) => [p.id, p.name]));
  const waiting = queue.filter((q) => q.status !== 'approved').length;
  return (
    <>
      <PageHead title="Tableau de bord" sub="Vue d’ensemble de la plateforme" actions={<DemoNote><Info className="size-3" aria-hidden="true" /> Données de démonstration</DemoNote>} />
      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={<FolderOpen />} label="À valider" value={waiting} delta={`${queue.length - waiting} approuvée(s) à publier`} tone="neutral" />
        <Kpi icon={<Clapperboard />} label="Producteurs" value={producers} delta={`${pendingProducers.length} demande(s) en attente`} tone="neutral" />
        <Kpi icon={<Film />} label="Œuvres au catalogue" value={works.length} delta={`${works.filter((w) => w.type === 'serie').length} séries`} tone="neutral" />
        <Kpi icon={<Users />} label="Comptes spectateurs" value={users} delta={<span className="inline-flex items-center gap-1"><Crown className="size-3" /> {premium} Premium</span>} tone="neutral" />
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Panel className="px-3 py-2 sm:px-3" title={<span className="px-2">File de validation</span>} aside={<Link href="/admin/validation" className="px-2 text-[13px] font-semibold text-amber hover:underline">Tout voir</Link>}>
          {queue.length === 0 ? <p className="px-2 pb-3 text-sm text-taupe">Aucune production en attente.</p> : (
            <Table head={['Production', 'Producteur', 'Statut', 'Soumise', '']}>
              {queue.slice(0, 6).map((p) => (
                <tr key={p.id}>
                  <td><Link href={`/admin/validation/${p.id}`} className="flex items-center gap-3 hover:text-amber"><Thumb palette={p.data.poster.palette} artStyle={p.data.poster.artStyle} title={p.title} /><span><b className="block">{p.title}</b><small className="text-taupe">{TYPE_LABEL[p.type].one}</small></span></Link></td>
                  <td className="text-sand">{producerNames.get(p.producer_id) ?? p.producer_id}</td>
                  <td><StatusPill status={p.status} /></td>
                  <td className="nowrap text-taupe">{p.submitted_at ? fmtDateTime(p.submitted_at) : '—'}</td>
                  <td className="text-right"><ButtonLink href={`/admin/validation/${p.id}`} size="xs" variant={p.status === 'submitted' ? 'primary' : 'secondary'}>{p.status === 'approved' ? 'Publier' : 'Examiner'}</ButtonLink></td>
                </tr>
              ))}
            </Table>
          )}
        </Panel>
        <div className="flex flex-col gap-4">
          <Panel title="Producteurs en attente" aside={<Link href="/admin/producteurs" className="text-[13px] font-semibold text-amber hover:underline">Gérer</Link>}>
            {pendingProducers.length === 0 ? <p className="text-sm text-taupe">Aucune demande.</p> : (
              <ul>
                {pendingProducers.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 border-b border-line py-2.5 last:border-0">
                    <div className="min-w-0 flex-1"><b className="block text-[13px]">{p.name}</b><span className="text-[11.5px] text-taupe">{p.city} · {fmtDateTime(p.created_at)}</span></div>
                    <ProducerStatusPill status={p.status} />
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="Publicité" aside={<span className="text-[11.5px] text-taupe">Spots fictifs</span>}>
            <table className="w-full text-[12.5px] tabular-nums">
              <thead><tr className="text-right text-[11px] text-taupe"><th className="pb-1.5 text-left font-semibold">Campagne</th><th className="font-semibold">Affichages</th><th className="font-semibold">Passés</th></tr></thead>
              <tbody>
                {AD_SPOTS.map((s) => {
                  const a = ads.find((x) => x.spot_id === s.id);
                  return <tr key={s.id} className="border-t border-line text-right"><td className="py-2 text-left"><b className="block">{s.title}</b><span className="text-[11px] text-taupe">{s.advertiser}</span></td><td>{a?.impressions ?? 0}</td><td>{a?.skips ?? 0}</td></tr>;
                })}
              </tbody>
            </table>
          </Panel>
          <Panel title="Activité récente">
            <ul>
              {events.map((e) => (
                <li key={e.id} className="flex items-center gap-2 border-b border-line py-2 text-[12.5px] last:border-0">
                  <StatusPill status={e.to_status} /><span className="min-w-0 flex-1 truncate">{e.title}</span><span className="shrink-0 text-[11px] text-taupe">{fmtDateTime(e.at)}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
      <p className="mt-6 flex items-center gap-1.5 text-[12px] text-taupe">Gestion commerciale, réglage des campagnes et territoires : lot 6 bis de la phase 3. <ChevronRight className="size-3" /></p>
    </>
  );
}

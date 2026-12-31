import Link from 'next/link';
import { Suspense } from 'react';
import { io } from 'next/cache';
import { ChevronRight, CircleCheck, CircleX, Coins, Eye, Film, FolderOpen, Info, Plus, Send, Ticket } from 'lucide-react';
import { ACCESS_LABEL, TYPE_LABEL } from '@/data/reference';
import { requireProducer } from '@/services/guards';
import { recentEvents } from '@/services/productions';
import { LineChart, Legend } from '@/ui/charts';
import { Kpi, PageHead, Panel, StatusPill, Table, Thumb, fmtDateTime, fmtNumber } from '@/ui/dashboard';
import { ButtonLink, DemoNote } from '@/ui/primitives';
import { dayLabels, producerInsights } from './insights';

export const metadata = { title: 'Tableau de bord' };

export default function ProDashboardPage() {
  return <Suspense fallback={<Skeleton />}><Dashboard /></Suspense>;
}

function Skeleton() {
  return <div className="grid gap-4"><div className="h-14 w-72 animate-pulse rounded-xl bg-white/6" /><div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="h-[112px] animate-pulse rounded-[14px] bg-white/5" />)}</div><div className="h-72 animate-pulse rounded-[16px] bg-white/5" /></div>;
}

async function Dashboard() {
  const { producer } = await requireProducer('/pro');
  const [ins, events] = await Promise.all([producerInsights(producer.id), recentEvents(4, producer.id)]);
  await io();
  const now = new Date();
  const month = new Intl.DateTimeFormat('fr-FR', { month: 'long', timeZone: 'Africa/Lome' }).format(now);
  const c = ins.counts;
  return (
    <>
      <PageHead
        title={`Bonjour, ${producer.name}`}
        sub="Voici l’activité de vos productions sur Yiroplay Movie."
        actions={<><DemoNote><Info className="size-3" aria-hidden="true" /> Données fictives</DemoNote><ButtonLink href="/pro/oeuvres/nouvelle" size="sm"><Plus className="size-4" aria-hidden="true" /> Soumettre une œuvre</ButtonLink></>}
      />
      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={<Film />} label="Productions" value={c.total} tone="neutral" delta={`${c.published} publiées · ${c.pending} en attente · ${c.rejected} refusée${c.rejected > 1 ? 's' : ''}`} />
        <Kpi icon={<Eye />} label="Vues · 30 jours" value={fmtNumber(ins.totals.views)} delta="Simulation de démonstration" tone="neutral" />
        <Kpi icon={<Ticket />} label="Locations · 30 jours" value={fmtNumber(ins.totals.rentals)} delta="Paiements simulés" tone="neutral" />
        <Kpi icon={<Coins />} label={`Revenus estimés · ${month}`} value={fmtNumber(ins.totals.revenue)} unit="FCFA" delta="Estimation de démonstration" tone="neutral" />
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Panel title="Vues des 30 derniers jours" aside={<Legend items={[{ label: 'Vues', color: '#FF7A1A' }, { label: 'Locations ×10', color: '#3AAA35' }]} />}>
          <LineChart height={300} series={[ins.daily.views, ins.daily.rentals.map((r) => r * 10)]} labels={dayLabels(now)}
            label={`Vues quotidiennes simulées sur 30 jours : ${fmtNumber(ins.totals.views)} au total, ${fmtNumber(ins.totals.rentals)} locations.`} />
        </Panel>
        <Panel title="Dernières activités">
          {events.length === 0 ? <p className="text-sm text-taupe">Aucune activité pour l’instant.</p> : (
            <ul>
              {events.map((e) => {
                const [Icon, color] = e.to_status === 'rejected' ? [CircleX, 'text-danger-text'] : e.to_status === 'published' || e.to_status === 'approved' ? [CircleCheck, 'text-green-text'] : e.to_status === 'in_review' ? [FolderOpen, 'text-amber'] : [Send, 'text-sand'];
                const verb = { draft: 'créée en brouillon', submitted: 'soumise', in_review: 'en cours d’examen', approved: 'approuvée', published: 'publiée', rejected: 'refusée' }[e.to_status];
                return (
                  <li key={e.id} className="flex gap-3 border-b border-line py-[11px] last:border-0">
                    <Icon className={`mt-0.5 size-[18px] shrink-0 ${color}`} aria-hidden="true" />
                    <div className="min-w-0">
                      <Link href={`/pro/oeuvres/${e.production_id}`} className="text-[13px] font-bold hover:text-amber">« {e.title} » {verb}</Link>
                      <div className="mt-0.5 line-clamp-2 text-[11.5px] text-taupe">{e.reason ? `Motif : ${e.reason}` : `Par ${e.by_name}`} · {fmtDateTime(e.at)}</div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </div>
      <Panel className="mt-4 px-3 py-2 sm:px-3" >
        <Table head={['Production', 'Statut', 'Accès', 'Vues 30 j', '']}>
          {ins.items.slice(0, 6).map((i) => (
            <tr key={i.key} className={i.status === 'rejected' ? 'bg-danger/5' : undefined}>
              <td>
                <Link href={i.href} className="flex items-center gap-3 hover:text-amber">
                  <Thumb palette={i.palette} artStyle={i.artStyle} title={i.title} />
                  <span><b className="block">{i.title}</b><small className="text-taupe">{TYPE_LABEL[i.type].one} · {i.year}</small></span>
                </Link>
              </td>
              <td><StatusPill status={i.status} /></td>
              <td className="text-sand">{ACCESS_LABEL[i.access]}</td>
              <td><b>{i.work ? fmtNumber(ins.stats.get(i.work.id)?.views30 ?? 0) : '—'}</b></td>
              <td className="text-right"><Link href={i.href} aria-label={`Ouvrir ${i.title}`} className="inline-flex text-taupe hover:text-ivory"><ChevronRight className="size-4" /></Link></td>
            </tr>
          ))}
        </Table>
        <div className="px-3 pb-2 pt-1 text-right"><Link href="/pro/oeuvres" className="text-[13px] font-semibold text-amber hover:underline">Toutes mes productions ({ins.items.length})</Link></div>
      </Panel>
    </>
  );
}

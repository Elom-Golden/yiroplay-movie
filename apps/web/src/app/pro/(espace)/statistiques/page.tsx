import Link from 'next/link';
import { Suspense } from 'react';
import { io } from 'next/cache';
import { Clock, Coins, Eye, Info, Ticket } from 'lucide-react';
import { DEMO_AGREEMENT } from '@/domain/stats';
import { COUNTRIES } from '@/data/reference';
import type { CountryCode } from '@/domain/types';
import { requireProducer } from '@/services/guards';
import { Bars, LineChart, Legend } from '@/ui/charts';
import { EmptyState, Kpi, PageHead, Panel, Table, Thumb, fmtNumber } from '@/ui/dashboard';
import { DemoNote } from '@/ui/primitives';
import { dayLabels, producerInsights } from '../insights';

export const metadata = { title: 'Statistiques et revenus' };

export default function StatsPage() {
  return <Suspense fallback={<div className="h-[640px] animate-pulse rounded-[16px] bg-white/5" />}><Stats /></Suspense>;
}

async function Stats() {
  const { producer } = await requireProducer('/pro/statistiques');
  const ins = await producerInsights(producer.id);
  await io();
  const now = new Date();
  const period = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric', timeZone: 'Africa/Lome' }).format(now);
  const pct = (k: 'rental_share' | 'subscription_pool' | 'ad_share') => (DEMO_AGREEMENT.models.find((m) => m.kind === k) as { producerPct: number }).producerPct;
  const rows = ins.published.map((i) => ({ i, s: ins.stats.get(i.work!.id)!, r: ins.revenue.find((x) => x.workId === i.work!.id)! })).sort((a, b) => b.r.total - a.r.total);
  const best = rows[0];
  return (
    <>
      <PageHead title="Statistiques et revenus" sub={`${period[0].toUpperCase()}${period.slice(1)} · ${ins.published.length} œuvre(s) publiée(s)`} actions={<DemoNote><Info className="size-3" aria-hidden="true" /> Estimation de démonstration</DemoNote>} />
      {rows.length === 0 ? <EmptyState icon={<Eye />} title="Aucune œuvre publiée pour l’instant" hint="Les statistiques apparaissent dès qu’une œuvre est publiée." /> : (
        <>
          <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            <Kpi icon={<Eye />} label="Vues · 30 jours" value={fmtNumber(ins.totals.views)} delta="Simulation" tone="neutral" />
            <Kpi icon={<Clock />} label="Heures regardées" value={fmtNumber(Math.round(ins.totals.minutes / 60))} delta="Simulation" tone="neutral" />
            <Kpi icon={<Ticket />} label="Locations · 30 jours" value={fmtNumber(ins.totals.rentals)} delta="Paiements simulés" tone="neutral" />
            <Kpi icon={<Coins />} label="Revenus estimés du mois" value={fmtNumber(ins.totals.revenue)} unit="FCFA" delta="Aucun versement réel" tone="neutral" />
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
            <Panel title="Audience des 30 derniers jours" aside={<Legend items={[{ label: 'Vues', color: '#FF7A1A' }, { label: 'Locations ×10', color: '#3AAA35' }]} />}>
              <LineChart series={[ins.daily.views, ins.daily.rentals.map((r) => r * 10)]} labels={dayLabels(now)} label={`Audience simulée : ${fmtNumber(ins.totals.views)} vues sur 30 jours.`} />
            </Panel>
            <Panel title="Répartition des revenus estimés">
              <Bars unit=" FCFA" items={[
                { label: `Locations (${pct('rental_share')} %)`, value: ins.totals.rentalRevenue },
                { label: 'Fonds Premium', value: ins.totals.subscriptionRevenue, highlight: true },
                { label: `Publicité (${pct('ad_share')} %)`, value: ins.totals.adsRevenue },
              ]} />
              <p className="mt-4 text-[11.5px] leading-relaxed text-taupe">Règles fictives : {pct('rental_share')} % des locations, part du fonds Premium au prorata des minutes regardées, {pct('ad_share')} % des recettes publicitaires des vues gratuites. Aucun contrat ni versement n’est simulé.</p>
            </Panel>
          </div>
          <Panel className="mt-4 px-3 py-2 sm:px-3">
            <Table head={['Œuvre', 'Vues 30 j', 'Achèvement', 'Locations', 'Revenus estimés']}>
              {rows.map(({ i, s, r }) => (
                <tr key={i.key}>
                  <td><Link href={i.href} className="flex items-center gap-3 hover:text-amber"><Thumb palette={i.palette} artStyle={i.artStyle} title={i.title} /><b>{i.title}</b></Link></td>
                  <td className="tabular-nums">{fmtNumber(s.views30)}</td>
                  <td className="tabular-nums">{s.completionPct} %</td>
                  <td className="tabular-nums">{s.rentals30 ? fmtNumber(s.rentals30) : '—'}</td>
                  <td className="tabular-nums"><b>{fmtNumber(r.total)} FCFA</b></td>
                </tr>
              ))}
            </Table>
          </Panel>
          {best && (
            <Panel className="mt-4" title={`Pays des spectateurs · ${best.i.title}`}>
              <Bars unit=" %" items={best.s.topCountries.map((c) => ({ label: c.code === 'autres' ? 'Autres pays' : COUNTRIES[c.code as CountryCode]?.name ?? c.code, value: c.pct }))} />
            </Panel>
          )}
        </>
      )}
    </>
  );
}

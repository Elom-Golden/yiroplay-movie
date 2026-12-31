import Link from 'next/link';
import { Info, Languages, MapPin, Vote } from 'lucide-react';
import { demandFor, type DemandLine } from '@/domain/demand';
import type { CountryCode, Work } from '@/domain/types';
import { COUNTRIES } from '@/data/reference';
import { taxonomy } from '@/services/settings';
import { voteTotals } from '@/services/taste';
import { Bars } from './charts';
import { EmptyState, Kpi, PageHead, Panel, Table, fmtNumber, Thumb } from './dashboard';
import { DemoNote } from './primitives';

const sum = (lines: DemandLine[], key: (l: DemandLine) => string, n = (l: DemandLine) => l.simulated) => {
  const m = new Map<string, number>();
  for (const l of lines) m.set(key(l), (m.get(key(l)) ?? 0) + n(l));
  return [...m].sort((a, b) => b[1] - a[1]);
};
const highlightFirst = (items: { label: string; value: number }[]) => items.map((x, i) => ({ ...x, highlight: i === 0 }));

/** Carte de la demande : langues et pays réclamés, pour un producteur ou pour tout le catalogue. */
export async function DemandReport({ works, scope }: { works: Work[]; scope: 'pro' | 'admin' }) {
  const [{ languages }, totals] = await Promise.all([taxonomy(), voteTotals()]);
  const lines = works.flatMap((w) => demandFor(w, languages, totals)).filter((l) => l.simulated || l.votes);
  const byId = new Map(works.map((w) => [w.id, w]));
  const votes = totals.filter((v) => byId.has(v.work_id));
  const cast = votes.reduce((n, v) => n + v.votes, 0);
  const byLanguage = sum(lines, (l) => l.language);
  const countries = new Map<CountryCode, number>();
  for (const l of lines) for (const c of l.countries) countries.set(c.code, (countries.get(c.code) ?? 0) + c.simulated);
  const byCountry = [...countries].sort((a, b) => b[1] - a[1]);
  const voteCountries = new Map<CountryCode, number>();
  for (const v of votes) voteCountries.set(v.country, (voteCountries.get(v.country) ?? 0) + v.votes);
  const top = [...lines].sort((a, b) => b.votes - a.votes || b.simulated - a.simulated).slice(0, 25);
  return (
    <>
      <PageHead title="Carte de la demande" sub={scope === 'pro' ? 'Langues et pays réclamés par le public pour vos œuvres' : 'Langues et pays réclamés par le public pour tout le catalogue'}
        actions={<DemoNote><Info className="size-3" aria-hidden="true" /> Demandes simulées</DemoNote>} />
      {!lines.length ? <EmptyState icon={<Languages />} title="Aucune demande pour l’instant" hint="Les demandes apparaissent dès qu’une œuvre est publiée." /> : (
        <>
          <div className="grid gap-3.5 sm:grid-cols-3">
            <Kpi icon={<Languages />} label="Langue la plus demandée" value={byLanguage[0][0]} delta={`${fmtNumber(byLanguage[0][1])} demandes simulées`} tone="neutral" />
            <Kpi icon={<MapPin />} label="Premier pays" value={byCountry[0] ? COUNTRIES[byCountry[0][0]].name : '—'} delta="Simulation" tone="neutral" />
            <Kpi icon={<Vote />} label="Votes sur cette démonstration" value={fmtNumber(cast)} delta={voteCountries.size ? [...voteCountries].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c, n]) => `${COUNTRIES[c]?.name ?? c} ${n}`).join(' · ') : 'Aucun vote pour l’instant'} tone="neutral" />
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Panel title="Par langue"><Bars items={highlightFirst(byLanguage.slice(0, 8).map(([label, value]) => ({ label, value })))} /></Panel>
            <Panel title="Par pays"><Bars items={highlightFirst(byCountry.slice(0, 8).map(([c, value]) => ({ label: COUNTRIES[c].name, value })))} /></Panel>
          </div>
          <Panel className="mt-4 px-3 py-2 sm:px-3">
            <Table head={['Œuvre', 'Langue demandée', 'Votes de la démo', 'Demandes simulées', 'Préfèrent un doublage']}>
              {top.map((l) => {
                const w = byId.get(l.workId)!;
                return (
                  <tr key={`${l.workId}-${l.language}`}>
                    <td><Link href={`/oeuvre/${w.slug}`} className="flex items-center gap-3 hover:text-amber"><Thumb palette={w.palette} artStyle={w.artStyle} title={w.title} /><b>{w.title}</b></Link></td>
                    <td>{l.language}</td>
                    <td className="tabular-nums">{l.votes || '—'}</td>
                    <td className="tabular-nums">{fmtNumber(l.simulated)}</td>
                    <td className="tabular-nums">{l.audioPct} %</td>
                  </tr>
                );
              })}
            </Table>
          </Panel>
          <p className="mt-4 text-[12px] leading-relaxed text-taupe">Les votes viennent des personnes qui testent cette démonstration. Les demandes, les pays et la part de doublage sont simulés, comme les statistiques. Les deux ne sont jamais additionnés.</p>
        </>
      )}
    </>
  );
}

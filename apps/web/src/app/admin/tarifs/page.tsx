import { Suspense } from 'react';
import { Info, RotateCcw } from 'lucide-react';
import { MARKET_CODES, MARKETS } from '@/domain/markets';
import { CURRENCIES, CURRENCY_IDS, PLAN_IDS, planNote, PLANS, type PriceGrid } from '@/domain/pricing';
import { COUNTRIES } from '@/data/reference';
import { requireAdmin } from '@/services/guards';
import { getSettings } from '@/services/settings';
import { PageHead, Panel } from '@/ui/dashboard';
import { Button, DemoNote } from '@/ui/primitives';
import { saveTariff } from '../offres';
import { SaveForm } from '../save-form';

export const metadata = { title: 'Tarifs' };

export default function TariffsPage() {
  return (
    <>
      <PageHead title="Tarifs" sub="Une grille par monnaie. Les achats déjà ouverts gardent leur prix." actions={<DemoNote><Info className="size-3" aria-hidden="true" /> Prix fictifs</DemoNote>} />
      <Suspense fallback={<div className="h-[600px] animate-pulse rounded-[16px] bg-white/5" />}><Tariffs /></Suspense>
    </>
  );
}

const TIERS = ['Catalogue', 'Récent', 'Nouveauté'];
const show = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ','));

async function Tariffs() {
  await requireAdmin('/admin/tarifs');
  const { grids, customized } = await getSettings();
  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      {CURRENCY_IDS.map((c) => (
        <Panel key={c} title={CURRENCIES[c].name} aside={<span className="text-[11.5px] text-taupe">{customized.includes(c) ? 'Tarifs modifiés' : 'Tarifs de départ'}</span>}>
          <p className="mb-4 text-[12.5px] text-taupe">{MARKET_CODES.filter((m) => MARKETS[m].currency === c).map((m) => COUNTRIES[m].name).join(', ')}</p>
          <GridForm grid={grids[c]} customized={customized.includes(c)} />
        </Panel>
      ))}
    </div>
  );
}

function GridForm({ grid, customized }: { grid: PriceGrid; customized: boolean }) {
  const { symbol, name: currency } = CURRENCIES[grid.currency];
  const field = (name: string, label: string, value: number) => (
    <div key={name}>
      <label htmlFor={`${grid.currency}-${name}`} className="text-[12px] font-semibold text-sand">{label}</label>
      <div className="mt-1 flex h-10 items-center rounded-xl border border-line-2 bg-white/4 px-3 focus-within:border-ember">
        <input id={`${grid.currency}-${name}`} name={name} defaultValue={show(value)} inputMode="decimal" autoComplete="off" className="min-w-0 flex-1 bg-transparent text-[14px] tabular-nums outline-none" />
        <span className="pl-1.5 text-[11px] text-taupe">{symbol}</span>
      </div>
    </div>
  );
  return (
    <SaveForm action={saveTariff}>
      <input type="hidden" name="currency" value={grid.currency} />
      <fieldset>
        <legend className="kicker mb-2">Formules Premium</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{PLAN_IDS.map((id) => field(id, PLANS[id].label, grid.plans[id]))}</div>
        <p className="mt-2 text-[11.5px] text-taupe">Mentions affichées : «&nbsp;{planNote(grid, 'month')}&nbsp;», «&nbsp;{planNote(grid, 'year')}&nbsp;».</p>
      </fieldset>
      <fieldset className="mt-4">
        <legend className="kicker mb-2">Location</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{TIERS.map((t, i) => field(`r${i}`, t, grid.rental[i]))}</div>
      </fieldset>
      <div className="relative mt-4 flex flex-wrap items-center gap-2">
        <Button type="submit" size="sm" variant="secondary">Enregistrer<span className="sr-only"> les tarifs en {currency}</span></Button>
        {customized && <Button type="submit" name="op" value="restore" size="sm" variant="ghost"><RotateCcw className="size-3.5" aria-hidden="true" />Rétablir les tarifs de départ</Button>}
      </div>
    </SaveForm>
  );
}

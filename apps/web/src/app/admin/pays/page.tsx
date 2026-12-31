import Link from 'next/link';
import { Suspense } from 'react';
import { Info } from 'lucide-react';
import { HOME_MARKET, MARKET_REGIONS, MARKETS, METHODS, openMethods } from '@/domain/markets';
import { CURRENCIES } from '@/domain/pricing';
import type { Work } from '@/domain/types';
import { COUNTRIES } from '@/data/reference';
import { adminCatalog } from '@/services/catalog';
import { requireAdmin } from '@/services/guards';
import { getSettings } from '@/services/settings';
import { PageHead, Panel, Table } from '@/ui/dashboard';
import { Button, DemoNote } from '@/ui/primitives';
import { saveMarket, saveTerritories } from '../offres';
import { CHIP, CountryPicker } from '../country-picker';
import { SaveForm } from '../save-form';

export const metadata = { title: 'Pays et diffusion' };

export default function CountriesPage(props: PageProps<'/admin/pays'>) {
  return (
    <>
      <PageHead title="Pays et diffusion" sub="Pays ouverts, moyens de paiement proposés et pays où chaque œuvre peut être regardée" actions={<DemoNote><Info className="size-3" aria-hidden="true" /> Paiements simulés</DemoNote>} />
      <Suspense fallback={<div className="h-[600px] animate-pulse rounded-[16px] bg-white/5" />}><Countries {...props} /></Suspense>
    </>
  );
}

const where = (w: Work) => (w.territories.includes('WORLD') ? 'Tous les pays' : w.territories.map((c) => COUNTRIES[c].name).join(', '));

async function Countries({ searchParams }: PageProps<'/admin/pays'>) {
  await requireAdmin('/admin/pays');
  const [sp, { markets }, catalog] = await Promise.all([searchParams, getSettings(), adminCatalog()]);
  const works = catalog.map((e) => e.work).sort((a, b) => a.title.localeCompare(b.title, 'fr'));
  const limited = works.filter((w) => !w.territories.includes('WORLD'));
  const picked = works.find((w) => w.id === sp.oeuvre) ?? null;
  return (
    <>
      <Panel title="Diffusion d’une œuvre" className="mb-4" aside={<span className="text-[11.5px] text-taupe">{limited.length} œuvre(s) limitée(s) à certains pays</span>}>
        <form className="flex flex-wrap items-end gap-2.5">
          <div className="min-w-0 flex-1 sm:max-w-[420px]">
            <label htmlFor="t-work" className="text-[12.5px] font-semibold text-sand">Œuvre</label>
            <select id="t-work" name="oeuvre" key={picked?.id} defaultValue={picked?.id ?? ''} className="mt-1 h-10 w-full rounded-xl border border-line-2 bg-white/4 px-3 text-[13.5px] outline-none focus:border-ember [&>option]:bg-night">
              <option value="">Choisir une œuvre…</option>
              {works.map((w) => <option key={w.id} value={w.id}>{w.title}</option>)}
            </select>
          </div>
          <Button type="submit" size="sm" variant="secondary">Afficher</Button>
        </form>
        {picked && (
          <SaveForm key={picked.id} action={saveTerritories} className="mt-5 border-t border-line pt-4">
            <input type="hidden" name="workId" value={picked.id} />
            <p className="mb-3 text-[13px] text-sand">« <Link href={`/oeuvre/${picked.slug}`} className="font-bold text-ivory hover:text-amber">{picked.title}</Link> » est diffusé ainsi : {where(picked)}.</p>
            <fieldset className="group">
              <legend className="sr-only">Pays de diffusion</legend>
              <label className={CHIP}><input type="checkbox" name="world" value="1" defaultChecked={picked.territories.includes('WORLD')} className="accent-ember" />Tous les pays</label>
              <div className="mt-3 group-has-[input[name=world]:checked]:pointer-events-none group-has-[input[name=world]:checked]:opacity-40"><CountryPicker selected={picked.territories} /></div>
            </fieldset>
            <Button type="submit" size="sm" className="mt-4">Enregistrer la diffusion</Button>
          </SaveForm>
        )}
        {!picked && limited.length > 0 && (
          <ul className="mt-4 divide-y divide-line border-t border-line text-[13px]">
            {limited.map((w) => <li key={w.id} className="flex flex-wrap gap-x-3 py-2"><Link href={`/admin/pays?oeuvre=${w.id}`} className="font-bold hover:text-amber">{w.title}</Link><span className="text-taupe">{where(w)}</span></li>)}
          </ul>
        )}
      </Panel>
      {MARKET_REGIONS.map((r) => (
        <Panel key={r.label} title={r.label} className="mb-4 px-3 sm:px-3">
          <Table head={['Pays', 'Moyens de paiement et ouverture']}>
            {r.countries.map((c) => {
              const on = openMethods(markets, c);
              const open = !markets.closed.includes(c);
              return (
                <tr key={c} className={open ? undefined : 'opacity-60'}>
                  <td className="w-[230px] align-top"><b className="block">{COUNTRIES[c].name}</b><small className="text-taupe">{CURRENCIES[MARKETS[c].currency].name}</small></td>
                  <td>
                    <SaveForm action={saveMarket} compact className="flex flex-wrap items-center gap-1.5">
                      <input type="hidden" name="country" value={c} />
                      {MARKETS[c].methods.map((m) => <label key={m} className={CHIP}><input type="checkbox" name="methods" value={m} defaultChecked={on.includes(m)} className="accent-ember" />{METHODS[m].label}</label>)}
                      <label className="sr-only" htmlFor={`open-${c}`}>Ouverture : {COUNTRIES[c].name}</label>
                      <select id={`open-${c}`} name="open" defaultValue={open ? '1' : '0'} className="ml-2 h-9 rounded-full border border-line-2 bg-white/4 px-3 text-[12.5px] outline-none focus:border-ember [&>option]:bg-night"><option value="1">Ouvert</option>{c !== HOME_MARKET && <option value="0">Fermé</option>}</select>
                      <Button type="submit" size="xs" variant="secondary">Enregistrer<span className="sr-only"> {COUNTRIES[c].name}</span></Button>
                    </SaveForm>
                  </td>
                </tr>
              );
            })}
          </Table>
        </Panel>
      ))}
      <p className="text-[12px] text-taupe">Un pays fermé n’est plus proposé dans le sélecteur ; ses visiteurs voient la plateforme depuis le {COUNTRIES[HOME_MARKET].name}, pays de lancement.</p>
    </>
  );
}

import Link from 'next/link';
import { Suspense } from 'react';
import { Check, Info, Megaphone, Pause, Pencil, Play, Plus, Trash2 } from 'lucide-react';
import { io } from 'next/cache';
import { campaignState, type Campaign, type CampaignState } from '@/domain/campaigns';
import type { CountryCode, ProductionStatus } from '@/domain/types';
import { AD_SPOTS } from '@/data/media';
import { COUNTRIES } from '@/data/reference';
import { campaignStats, listCampaigns } from '@/services/campaigns';
import { requireAdmin } from '@/services/guards';
import { EmptyState, fmtDate, fmtNumber, PageHead, Panel, StatusPill, Table } from '@/ui/dashboard';
import { Button, ButtonLink, DemoNote } from '@/ui/primitives';
import { saveCampaign, setCampaign } from '../offres';
import { CountryPicker } from '../country-picker';
import { SaveForm } from '../save-form';

export const metadata = { title: 'Publicité' };

const STATE: Record<CampaignState, [string, ProductionStatus]> = {
  live: ['En cours', 'published'], paused: ['En pause', 'draft'], scheduled: ['Programmée', 'submitted'], ended: ['Terminée', 'draft'], capped: ['Plafond atteint', 'in_review'],
};
const WEIGHT = { 1: 'Normale', 2: 'Renforcée', 3: 'Prioritaire' } as const;
const SAVED: Record<string, string> = { creee: 'Campagne créée.', modifiee: 'Campagne modifiée.', supprimee: 'Campagne supprimée.' };

export default function AdsPage(props: PageProps<'/admin/publicite'>) {
  return <Suspense fallback={<div className="h-[600px] animate-pulse rounded-[16px] bg-white/5" />}><Ads {...props} /></Suspense>;
}

async function Ads({ searchParams }: PageProps<'/admin/publicite'>) {
  await requireAdmin('/admin/publicite');
  const [sp, campaigns, stats] = await Promise.all([searchParams, listCampaigns(), campaignStats()]);
  await io();
  const now = new Date();
  const edited = campaigns?.find((c) => c.id === sp.modifier) ?? null;
  const open = !!edited || sp.nouvelle === '1';
  const saved = typeof sp.enregistre === 'string' ? SAVED[sp.enregistre] : undefined;
  return (
    <>
      <PageHead title="Publicité" sub="Diffusée uniquement aux comptes gratuits, sur les œuvres gratuites. Jamais aux abonnés Premium."
        actions={<><DemoNote><Info className="size-3" aria-hidden="true" /> Spots fictifs</DemoNote>{campaigns && !open && <ButtonLink href="/admin/publicite?nouvelle=1" size="sm"><Plus className="size-4" aria-hidden="true" /> Nouvelle campagne</ButtonLink>}</>} />
      {saved && !open && <p role="status" className="mb-4 flex items-center gap-2 rounded-xl border border-green/40 bg-green/8 p-3 text-[13px] text-green-text"><Check className="size-4" aria-hidden="true" />{saved}</p>}
      {open && <Panel title={edited ? `Modifier « ${edited.name} »` : 'Nouvelle campagne'} className="mb-4"><CampaignForm key={edited?.id ?? 'new'} c={edited} /></Panel>}
      {!campaigns ? <EmptyState icon={<Megaphone />} title="La base n’est pas à jour" hint="Exécutez le script 0005 dans Supabase pour gérer les campagnes. En attendant, les trois spots de départ tournent partout." />
        : !campaigns.length ? <EmptyState icon={<Megaphone />} title="Aucune campagne" hint="Les œuvres gratuites sont lues sans coupure." />
        : (
          <Panel className="px-3 py-2 sm:px-3">
            <Table head={['Campagne', 'Pays', 'Période', 'Priorité', 'Affichages', 'Statut', '']} className="[&_table]:min-w-[900px]">
              {campaigns.map((c) => {
                const s = stats.find((x) => x.campaign_id === c.id);
                const seen = s?.impressions ?? 0;
                const state = campaignState(c, seen, now);
                return (
                  <tr key={c.id}>
                    <td><b className="block">{c.name}</b><small className="text-taupe">{AD_SPOTS.find((x) => x.id === c.spotId)?.advertiser ?? 'Vidéo retirée'}</small></td>
                    <td className="max-w-[220px] text-sand">{c.countries.length ? c.countries.map((x) => COUNTRIES[x as CountryCode]?.name ?? x).join(', ') : 'Tous les pays'}</td>
                    <td className="nowrap text-sand">{period(c)}</td>
                    <td className="text-sand">{WEIGHT[c.weight]}</td>
                    <td className="nowrap tabular-nums">{fmtNumber(seen)}{c.maxImpressions !== null && <span className="text-taupe"> / {fmtNumber(c.maxImpressions)}</span>}<small className="block text-taupe">{s?.skips ?? 0} passé(s)</small></td>
                    <td><StatusPill status={STATE[state][1]} label={STATE[state][0]} /></td>
                    <td>
                      <div className="flex items-center justify-end gap-1.5">
                        <form action={setCampaign}><input type="hidden" name="id" value={c.id} /><Button type="submit" name="op" value={c.active ? 'pause' : 'resume'} size="xs" variant="secondary">{c.active ? <Pause className="size-3.5" aria-hidden="true" /> : <Play className="size-3.5" aria-hidden="true" />}{c.active ? 'Mettre en pause' : 'Reprendre'}<span className="sr-only"> {c.name}</span></Button></form>
                        <ButtonLink href={`/admin/publicite?modifier=${c.id}`} size="xs" variant="ghost" aria-label={`Modifier ${c.name}`}><Pencil className="size-3.5" aria-hidden="true" /></ButtonLink>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </Table>
          </Panel>
        )}
      <p className="mt-3 text-[12px] text-taupe">Règles fixes : passable après 5 s, 30 s au plus par coupure, 3 coupures au plus par film et aucune dans les 5 dernières minutes.</p>
    </>
  );
}

function period(c: Campaign): string {
  if (c.startsOn && c.endsOn) return `${fmtDate(c.startsOn)} au ${fmtDate(c.endsOn)}`;
  if (c.startsOn) return `À partir du ${fmtDate(c.startsOn)}`;
  return c.endsOn ? `Jusqu’au ${fmtDate(c.endsOn)}` : 'Sans limite';
}

const LABEL = 'text-[12.5px] font-semibold text-sand';
const INPUT = 'mt-1 h-10 w-full rounded-xl border border-line-2 bg-white/4 px-3 text-[13.5px] outline-none focus:border-ember [&>option]:bg-night [color-scheme:dark]';

function CampaignForm({ c }: { c: Campaign | null }) {
  return (
    <>
      <SaveForm action={saveCampaign}>
        <input type="hidden" name="id" value={c?.id ?? ''} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div><label htmlFor="c-name" className={LABEL}>Nom de la campagne</label><input id="c-name" name="name" defaultValue={c?.name} maxLength={60} className={INPUT} /></div>
          <div><label htmlFor="c-spot" className={LABEL}>Vidéo diffusée</label><select id="c-spot" name="spotId" defaultValue={c?.spotId ?? AD_SPOTS[0].id} className={INPUT}>{AD_SPOTS.map((s) => <option key={s.id} value={s.id}>{s.advertiser} · {s.durationSec} s</option>)}</select></div>
          <div><label htmlFor="c-weight" className={LABEL}>Priorité</label><select id="c-weight" name="weight" defaultValue={String(c?.weight ?? 1)} className={INPUT}>{([1, 2, 3] as const).map((w) => <option key={w} value={w}>{WEIGHT[w]}{w > 1 && ` (${w} passages par tour)`}</option>)}</select></div>
          <div><label htmlFor="c-start" className={LABEL}>Premier jour (facultatif)</label><input id="c-start" name="startsOn" type="date" defaultValue={c?.startsOn ?? ''} className={INPUT} /></div>
          <div><label htmlFor="c-end" className={LABEL}>Dernier jour (facultatif)</label><input id="c-end" name="endsOn" type="date" defaultValue={c?.endsOn ?? ''} className={INPUT} /></div>
          <div><label htmlFor="c-max" className={LABEL}>Plafond d’affichages (facultatif)</label><input id="c-max" name="maxImpressions" inputMode="numeric" defaultValue={c?.maxImpressions ?? ''} className={INPUT} /></div>
        </div>
        <fieldset className="mt-5">
          <legend className={LABEL}>Pays <span className="font-normal text-taupe">(aucun pays coché : diffusion partout)</span></legend>
          <div className="mt-2"><CountryPicker selected={c?.countries ?? []} /></div>
        </fieldset>
        <div className="mt-5 flex flex-wrap items-center gap-2.5"><Button type="submit" size="sm">{c ? 'Enregistrer' : 'Créer la campagne'}</Button><Link href="/admin/publicite" className="px-3 text-[13px] font-semibold text-sand hover:text-ivory">Annuler</Link></div>
      </SaveForm>
      {c && (
        <details className="mt-5 border-t border-line pt-4 text-[13px]">
          <summary className="cursor-pointer text-taupe hover:text-ivory">Supprimer cette campagne</summary>
          <form action={setCampaign} className="mt-3 flex flex-wrap items-center gap-3"><input type="hidden" name="id" value={c.id} /><span className="text-sand">Ses statistiques ne seront plus affichées ici.</span><Button type="submit" name="op" value="remove" size="xs" variant="danger"><Trash2 className="size-3.5" aria-hidden="true" /> Supprimer définitivement</Button></form>
        </details>
      )}
    </>
  );
}

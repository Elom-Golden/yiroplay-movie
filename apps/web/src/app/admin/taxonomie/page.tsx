import { Suspense } from 'react';
import { Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { adminCatalog } from '@/services/catalog';
import { requireAdmin } from '@/services/guards';
import { getSettings, taxonomyEntries, type TaxonomyKind } from '@/services/settings';
import { PageHead, Panel } from '@/ui/dashboard';
import { Button, cn } from '@/ui/primitives';
import { editTaxonomy } from '../offres';
import { SaveForm } from '../save-form';

export const metadata = { title: 'Genres et langues' };

const KINDS: [TaxonomyKind, string, string][] = [['genres', 'Genres', 'Nouveau genre'], ['languages', 'Langues', 'Nouvelle langue']];

export default function TaxonomyPage() {
  return (
    <>
      <PageHead title="Genres et langues" sub="Proposés dans les filtres du catalogue et dans le formulaire des producteurs" />
      <Suspense fallback={<div className="h-[600px] animate-pulse rounded-[16px] bg-white/5" />}><Lists /></Suspense>
    </>
  );
}

async function Lists() {
  await requireAdmin('/admin/taxonomie');
  const [{ taxonomy }, catalog] = await Promise.all([getSettings(), adminCatalog()]);
  const count = (kind: TaxonomyKind, name: string) => catalog.filter(({ work: w }) => (kind === 'genres' ? w.genres : w.audioLanguages).includes(name)).length;
  return (
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
      {KINDS.map(([kind, title, add]) => (
        <Panel key={kind} title={title}>
          <SaveForm action={editTaxonomy} className="mb-4">
            <input type="hidden" name="kind" value={kind} />
            <label htmlFor={`add-${kind}`} className="text-[12.5px] font-semibold text-sand">{add}</label>
            <div className="mt-1 flex gap-2">
              <input id={`add-${kind}`} name="name" maxLength={40} autoComplete="off" className="h-10 min-w-0 flex-1 rounded-xl border border-line-2 bg-white/4 px-3 text-[13.5px] outline-none focus:border-ember" />
              <Button type="submit" name="op" value="add" size="sm" variant="secondary"><Plus className="size-4" aria-hidden="true" /> Ajouter</Button>
            </div>
          </SaveForm>
          <ul className="divide-y divide-line border-t border-line">
            {taxonomyEntries(taxonomy, kind).map((e) => (
              <li key={e.name}>
                <SaveForm action={editTaxonomy} compact className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
                  <input type="hidden" name="kind" value={kind} /><input type="hidden" name="name" value={e.name} />
                  <span className={cn('min-w-0 flex-1 text-[13.5px] font-semibold', e.hidden && 'text-taupe')}>{e.name}{e.hidden && <span className="ml-2 text-[11.5px] font-normal">masqué</span>}</span>
                  <span className="text-[12px] tabular-nums text-taupe">{count(kind, e.name)} œuvre(s)</span>
                  <Button type="submit" name="op" value={e.hidden ? 'show' : 'hide'} size="xs" variant="ghost">{e.hidden ? <Eye className="size-3.5" aria-hidden="true" /> : <EyeOff className="size-3.5" aria-hidden="true" />}{e.hidden ? 'Afficher' : 'Masquer'}<span className="sr-only"> {e.name}</span></Button>
                  {e.added && <Button type="submit" name="op" value="remove" size="xs" variant="ghost" aria-label={`Supprimer ${e.name}`}><Trash2 className="size-3.5" aria-hidden="true" /></Button>}
                </SaveForm>
              </li>
            ))}
          </ul>
        </Panel>
      ))}
    </div>
  );
}

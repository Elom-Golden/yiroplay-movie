import Link from 'next/link';
import { Suspense } from 'react';
import { Search } from 'lucide-react';
import { COUNTRIES, TYPE_LABEL } from '@/data/reference';
import { requireAdmin } from '@/services/guards';
import { adminCatalog } from '@/services/catalog';
import { PageHead, Panel, Table } from '@/ui/dashboard';
import { cn } from '@/ui/primitives';
import { CatalogRow } from './catalog-row';

export const metadata = { title: 'Catalogue' };

const norm = (s: string) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function CatalogPage(props: PageProps<'/admin/catalogue'>) {
  return <Suspense fallback={<div className="h-[600px] animate-pulse rounded-[16px] bg-white/5" />}><Catalog {...props} /></Suspense>;
}

async function Catalog({ searchParams }: PageProps<'/admin/catalogue'>) {
  await requireAdmin('/admin/catalogue');
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q.slice(0, 60) : '';
  const view = sp.vue === 'masquees' ? 'masquees' : 'toutes';
  const all = await adminCatalog();
  const list = all
    .filter((e) => (view === 'masquees' ? e.hidden : true))
    .filter((e) => !q || norm(e.work.title).includes(norm(q)))
    .sort((a, b) => a.work.title.localeCompare(b.work.title, 'fr'));
  const series = all.filter((e) => e.work.type === 'serie').length;
  return (
    <>
      <PageHead title="Catalogue" sub={`${all.length} œuvres · ${all.length - series} films et documentaires · ${series} séries · ${all.filter((e) => e.hidden).length} masquée(s)`}
        actions={
          <form role="search" className="flex h-[38px] w-[260px] items-center gap-2 rounded-full border border-line-2 bg-white/4 px-4 focus-within:border-ember">
            <Search className="size-4 text-taupe" aria-hidden="true" />
            <input name="q" defaultValue={q} placeholder="Rechercher un titre" aria-label="Rechercher un titre" className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-taupe" />
            {view !== 'toutes' && <input type="hidden" name="vue" value={view} />}
          </form>
        } />
      <nav className="mb-4 flex gap-2" aria-label="Filtrer">
        {[['toutes', 'Toutes'], ['masquees', 'Masquées']].map(([k, l]) => (
          <Link key={k} href={k === 'toutes' ? '/admin/catalogue' : '/admin/catalogue?vue=masquees'} aria-current={view === k ? 'page' : undefined}
            className={cn('flex h-9 items-center rounded-full border px-4 text-[13px] font-semibold', view === k ? 'border-ember bg-ember/12' : 'border-line-2 text-sand')}>{l}</Link>
        ))}
      </nav>
      <Panel className="px-3 py-2 sm:px-3">
        <Table head={['Œuvre', 'Accès', 'Prix de location', 'Visibilité', '']}>
          {list.map(({ work: w, hidden }) => (
            <CatalogRow key={w.id} hidden={hidden} meta={`${TYPE_LABEL[w.type].one} · ${COUNTRIES[w.country].name} · ${w.year}`}
              work={{ id: w.id, slug: w.slug, title: w.title, access: w.access, rentalPrice: w.rental?.price.amount ?? 1000, palette: w.palette, artStyle: w.artStyle, poster: w.poster }} />
          ))}
        </Table>
      </Panel>
      <p className="mt-3 text-[12px] text-taupe">Les modifications s’appliquent immédiatement aux fiches, au catalogue et aux règles d’accès (prix de démonstration).</p>
    </>
  );
}

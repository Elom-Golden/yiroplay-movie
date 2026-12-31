import { Suspense } from 'react';
import type { Metadata } from 'next';
import { TYPE_LABEL } from '@/data/reference';
import { getWorksByIds } from '@/services/catalog';
import { requireUser } from '@/services/guards';
import { ResumeCard } from '@/ui/cards';
import { Loading, PageTitle } from '@/ui/checkout';
import { ButtonLink } from '@/ui/primitives';

export const metadata: Metadata = { title: 'Historique' };

export default function HistoryPage() {
  return <div className="mx-auto max-w-[1060px] px-5 pt-8 sm:px-10"><PageTitle title="Historique" back={{ href: '/compte', label: 'Retour au compte' }} /><Suspense fallback={<Loading />}><History /></Suspense></div>;
}

async function History() {
  const s = await requireUser('/compte/historique');
  const works = await getWorksByIds(Object.keys(s.progress));
  if (!works.length) return <div className="rounded-panel border border-line px-6 py-14 text-center"><p className="text-lg font-extrabold">Vous n’avez encore rien regardé</p><ButtonLink href="/catalogue" className="mt-6">Explorer le catalogue</ButtonLink></div>;
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {works.map((w) => <li key={w.id} className="[&>a]:w-full"><ResumeCard work={w} progress={s.progress[w.id]} subtitle={`${TYPE_LABEL[w.type].one} · ${s.progress[w.id] >= 100 ? 'terminé, à revoir' : `${100 - s.progress[w.id]} % restants`}`} /></li>)}
    </ul>
  );
}

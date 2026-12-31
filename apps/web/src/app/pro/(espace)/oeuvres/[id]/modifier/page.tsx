import { Suspense } from 'react';
import { notFound, redirect } from 'next/navigation';
import { requireProducer } from '@/services/guards';
import { getProduction, latestRejection } from '@/services/productions';
import { taxonomy } from '@/services/settings';
import { PageHead, StatusPill } from '@/ui/dashboard';
import { SubmissionForm } from '../../submission-form';

export const metadata = { title: 'Modifier une œuvre' };

export default function EditSubmissionPage(props: PageProps<'/pro/oeuvres/[id]/modifier'>) {
  return <Suspense fallback={<div className="h-[600px] animate-pulse rounded-[16px] bg-white/5" />}><Edit {...props} /></Suspense>;
}

async function Edit({ params, searchParams }: PageProps<'/pro/oeuvres/[id]/modifier'>) {
  const { id } = await params;
  const { producer } = await requireProducer(`/pro/oeuvres/${id}/modifier`);
  const row = await getProduction(id);
  if (!row || row.producer_id !== producer.id) notFound();
  if (row.status !== 'draft' && row.status !== 'rejected') redirect(`/pro/oeuvres/${id}`);
  const rejection = row.status === 'rejected' ? (await latestRejection([row.id])).get(row.id)?.reason ?? null : null;
  const saved = (await searchParams).enregistre === '1';
  return (
    <>
      <PageHead back={{ href: `/pro/oeuvres/${id}`, label: 'Suivi de la production' }} title={row.title} sub={<span className="mt-1.5 inline-flex items-center gap-2"><StatusPill status={row.status} />{saved && <span className="text-green-text">Brouillon enregistré.</span>}</span>} />
      <SubmissionForm options={await taxonomy()} id={row.id} initial={row.data} status={row.status} rejection={rejection} />
    </>
  );
}

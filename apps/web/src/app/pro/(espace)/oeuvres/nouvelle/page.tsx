import { Suspense } from 'react';
import { requireProducer } from '@/services/guards';
import { taxonomy } from '@/services/settings';
import { PageHead } from '@/ui/dashboard';
import { SubmissionForm } from '../submission-form';

export const metadata = { title: 'Soumettre une œuvre' };

export default function NewSubmissionPage() {
  return (
    <>
      <PageHead title="Soumettre une œuvre" sub="Six étapes. Enregistrez le brouillon à tout moment ; l’administration examine chaque œuvre avant publication." />
      <Suspense fallback={<div className="h-[520px] animate-pulse rounded-[16px] bg-white/5" />}><Guarded /></Suspense>
    </>
  );
}

async function Guarded() {
  await requireProducer('/pro/oeuvres/nouvelle');
  return <SubmissionForm options={await taxonomy()} />;
}

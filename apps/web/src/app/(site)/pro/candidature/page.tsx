import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { Clock3, CircleAlert, Clapperboard } from 'lucide-react';
import { db, eq } from '@/services/db';
import { readState } from '@/services/session';
import type { ProducerRow } from '@/services/guards';
import { ButtonLink } from '@/ui/primitives';
import { fmtDateTime } from '@/ui/dashboard';
import { ApplicationForm } from './application-form';

export const metadata = { title: 'Devenir producteur' };

export default function ApplicationPage() {
  return (
    <div className="mx-auto max-w-[720px] px-5 py-10 sm:px-8">
      <p className="kicker text-amber">Espace producteur</p>
      <h1 className="mt-2 text-[30px] font-extrabold sm:text-[36px]">Publiez vos œuvres sur Yiroplay Movie</h1>
      <p className="mt-2 text-sand">Présentez votre société de production. L’administration valide chaque producteur avant l’ouverture de l’espace de soumission.</p>
      <Suspense fallback={<div className="mt-8 h-96 animate-pulse rounded-panel bg-white/5" />}><Content /></Suspense>
    </div>
  );
}

async function Content() {
  const s = await readState();
  if (!s) {
    return (
      <div className="mt-8 rounded-panel border border-line bg-white/4 p-6">
        <Clapperboard className="size-8 text-amber" aria-hidden="true" />
        <p className="mt-3 font-bold">Étape 1 : créez votre compte</p>
        <p className="mt-1 text-sm text-sand">Vous présenterez ensuite votre société (étape 2).</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <ButtonLink href="/inscription?producteur=1">Créer un compte producteur</ButtonLink>
          <ButtonLink href="/connexion?suite=/pro/candidature" variant="secondary">J’ai déjà un compte</ButtonLink>
        </div>
      </div>
    );
  }
  if (s.role === 'admin') redirect('/admin');
  const p = s.producerId ? await db.one<ProducerRow>('producers', { id: eq(s.producerId) }) : null;
  if (s.role === 'producer' && p?.status === 'approved') redirect('/pro');
  if (p?.status === 'pending') {
    return (
      <div className="mt-8 rounded-panel border border-amber/35 bg-amber/8 p-6" role="status">
        <Clock3 className="size-8 text-amber" aria-hidden="true" />
        <p className="mt-3 text-lg font-extrabold">Demande en cours d’examen</p>
        <p className="mt-1 text-sm text-sand">« {p.name} » · envoyée le {fmtDateTime(p.created_at)}. L’administration vérifie chaque producteur ; vous accéderez à l’espace de soumission dès la validation.</p>
        <ButtonLink href="/" variant="secondary" className="mt-5">Découvrir le catalogue</ButtonLink>
      </div>
    );
  }
  if (p?.status === 'suspended') {
    return <p className="mt-8 rounded-panel border border-line p-6 text-sand">Le compte producteur « {p.name} » est suspendu. Contactez l’administration (démonstration : aucun contact réel).</p>;
  }
  return (
    <>
      {p?.status === 'rejected' && (
        <div role="note" className="mt-8 flex gap-3 rounded-[14px] border border-danger/35 bg-danger/8 p-4 text-[13px]">
          <CircleAlert className="size-5 shrink-0 text-danger-text" aria-hidden="true" />
          <div><b className="text-danger-text">Demande refusée — motif</b><p className="mt-1 text-sand">{p.reason}</p><p className="mt-1 text-taupe">Corrigez votre présentation ci-dessous, puis renvoyez la demande.</p></div>
        </div>
      )}
      <ApplicationForm initial={p ? { name: p.name, city: p.city, country: p.country, bio: p.bio } : undefined} resubmit={p?.status === 'rejected'} />
    </>
  );
}

import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthVisual } from '../auth-visual';
import { SignupForm } from './signup-form';

export const metadata: Metadata = { title: 'Créer un compte' };

export default function SignupPage(props: PageProps<'/inscription'>) {
  return (
    <div className="grid min-h-[calc(100dvh-28px)] lg:grid-cols-[1fr_1fr]">
      <AuthVisual />
      <div className="mx-auto flex w-full max-w-[480px] flex-col justify-center px-5 py-10 sm:px-8">
        {/* inactif jusqu’à l’arrivée du vrai formulaire : sinon une saisie rapide serait perdue, avec la page de retour */}
        <Suspense fallback={<fieldset disabled aria-busy="true" className="min-w-0"><SignupForm next="" /></fieldset>}><WithNext searchParams={props.searchParams} /></Suspense>
      </div>
    </div>
  );
}

async function WithNext({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  return <SignupForm next={typeof sp.suite === 'string' ? sp.suite : ''} producer={sp.producteur === '1'} />;
}

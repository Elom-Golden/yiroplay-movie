import Link from 'next/link';
import { Suspense } from 'react';
import { ArrowRight, Clapperboard, Crown, ShieldCheck, Sparkles, User } from 'lucide-react';
import type { Metadata } from 'next';
import { loginDemo } from '@/app/actions';
import { DEMO_ACCOUNTS } from '@/services/session';
import { t } from '@/i18n/fr';
import { AuthVisual } from '../auth-visual';
import { PasswordForm } from './password-form';

export const metadata: Metadata = { title: 'Connexion' };

const ICONS = { free: User, premium: Crown, producer: Clapperboard, admin: ShieldCheck } as const;

export default function LoginPage(props: PageProps<'/connexion'>) {
  return (
    <div className="grid grid-cols-1 min-h-[calc(100dvh-28px)] lg:grid-cols-[1fr_1fr]">
      <AuthVisual />
      <div className="mx-auto flex w-full max-w-[520px] flex-col justify-center px-5 py-10 sm:px-8">
        <h1 className="text-3xl font-extrabold">{t.auth.loginTitle}</h1>
        <p className="mt-1.5 text-sand">{t.auth.loginSub}</p>
        <p className="mt-6 rounded-xl border border-amber/30 bg-amber/8 px-4 py-3 text-[13px] text-sand">{t.auth.simulatedLogin}</p>
        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-line" />
          <span className="inline-flex items-center gap-1.5 rounded-badge border border-dashed border-amber/50 bg-amber/10 px-2 py-1 text-[10.5px] font-bold uppercase tracking-[0.08em] text-amber"><Sparkles className="size-3" />{t.auth.demoAccounts}</span>
          <span className="h-px flex-1 bg-line" />
        </div>
        {/* inactif jusqu’à l’arrivée du vrai formulaire : sinon une saisie rapide serait perdue, avec la page de retour */}
        <Suspense fallback={<fieldset disabled aria-busy="true" className="min-w-0"><Accounts next="" /></fieldset>}><AccountsWithNext searchParams={props.searchParams} /></Suspense>
        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-line" />
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-taupe">{t.auth.ownAccount}</span>
          <span className="h-px flex-1 bg-line" />
        </div>
        <Suspense fallback={<fieldset disabled aria-busy="true" className="min-w-0"><PasswordForm next="" /></fieldset>}><PasswordWithNext searchParams={props.searchParams} /></Suspense>
        <p className="mt-7 text-center text-[13px] text-sand">
          Pas encore de compte ? <Link href="/inscription" className="font-semibold text-amber underline underline-offset-4">Créer un compte</Link>
          <span className="mx-2 text-taupe">·</span>
          <Link href="/inscription?producteur=1" className="font-semibold text-ivory underline underline-offset-4">Espace producteur</Link>
        </p>
      </div>
    </div>
  );
}

async function AccountsWithNext({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const n = (await searchParams).suite;
  return <Accounts next={typeof n === 'string' ? n : ''} />;
}

async function PasswordWithNext({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const n = (await searchParams).suite;
  return <PasswordForm next={typeof n === 'string' ? n : ''} />;
}

function Accounts({ next }: { next: string }) {
  return (
    <ul className="flex flex-col gap-2.5">
      {(Object.keys(DEMO_ACCOUNTS) as (keyof typeof DEMO_ACCOUNTS)[]).map((k) => {
        const a = DEMO_ACCOUNTS[k];
        const Icon = ICONS[k];
        return (
          <li key={k}>
            <form action={loginDemo}>
              <input type="hidden" name="account" value={k} />
              {next && a.role === 'viewer' && <input type="hidden" name="next" value={next} />}
              <button className="group flex w-full items-center gap-3.5 rounded-panel border border-line bg-white/4 p-3.5 text-left transition hover:border-ember">
                <span className={`flex size-10 shrink-0 items-center justify-center rounded-full border ${k === 'premium' ? 'border-green/50 text-green-light' : 'border-line-2 text-ivory'}`}><Icon className="size-[18px]" /></span>
                <span className="min-w-0 flex-1"><b className="block text-[15px]">{a.label}</b><span className="text-xs text-taupe">{a.description}</span></span>
                <span className="flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-line-2 px-3 text-xs font-bold group-hover:border-ember max-sm:px-2 group-hover:bg-ember group-hover:text-ink"><span className="max-sm:sr-only">{t.auth.enter}</span> <ArrowRight className="size-3.5" /></span>
              </button>
            </form>
          </li>
        );
      })}
    </ul>
  );
}

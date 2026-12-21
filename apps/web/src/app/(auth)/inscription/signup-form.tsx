'use client';
import Link from 'next/link';
import { useActionState } from 'react';
import { CircleAlert, Info } from 'lucide-react';
import { signupDemo } from '@/app/actions';
import { t } from '@/i18n/fr';
import { Button, cn } from '@/ui/primitives';

export function SignupForm({ next, producer = false }: { next: string; producer?: boolean }) {
  const [state, action, pending] = useActionState(signupDemo, null);
  const field = (name: 'name' | 'email' | 'password', label: string, type: string, auto: string) => {
    const err = state?.errors[name];
    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={name} className="text-[12.5px] font-semibold text-sand">{label}</label>
        <input id={name} name={name} type={type} autoComplete={auto} required defaultValue={name !== 'password' ? state?.values[name] : undefined}
          aria-invalid={!!err} aria-describedby={err ? `${name}-err` : undefined}
          className={cn('h-[50px] rounded-field border bg-white/4 px-4 text-[15px] outline-none transition focus:border-ember focus:shadow-[0_0_0_4px_rgba(255,122,26,.16)]', err ? 'border-danger' : 'border-line-2')} />
        {err && <p id={`${name}-err`} className="flex items-center gap-1.5 text-[11.5px] text-danger-text"><CircleAlert className="size-3.5" />{err}</p>}
      </div>
    );
  };
  return (
    <form action={action} noValidate>
      <h1 className="text-3xl font-extrabold">{producer ? t.auth.producerSignupTitle : t.auth.signupTitle}</h1>
      <p className="mt-1.5 text-sand">{producer ? t.auth.producerSignupSub : t.auth.signupSub}</p>
      <input type="hidden" name="next" value={next} />
      {producer && <input type="hidden" name="producteur" value="1" />}
      {state?.errors.form && <p role="alert" className="mt-4 flex items-center gap-1.5 rounded-xl border border-danger/40 bg-danger/8 p-3 text-[13px] text-danger-text"><CircleAlert className="size-4" />{state.errors.form}</p>}
      <div className="mt-7 flex flex-col gap-4">
        {field('name', t.auth.name, 'text', 'given-name')}
        {field('email', t.auth.email, 'email', 'email')}
        {field('password', t.auth.password, 'password', 'new-password')}
        <p className="flex gap-2.5 rounded-xl border border-line bg-white/4 p-3 text-xs leading-relaxed text-sand"><Info className="size-4 shrink-0 text-amber" />{t.auth.noRealData}</p>
        <Button type="submit" size="lg" disabled={pending}>{pending ? 'Création…' : t.auth.signupCta}</Button>
        <p className="text-center text-[13px] text-sand">Déjà inscrit ? <Link href="/connexion" className="font-semibold text-amber underline underline-offset-4">Se connecter</Link> · ou utiliser un compte de démonstration</p>
      </div>
    </form>
  );
}

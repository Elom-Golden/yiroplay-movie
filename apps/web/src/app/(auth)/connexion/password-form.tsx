'use client';
import { useActionState } from 'react';
import { CircleAlert } from 'lucide-react';
import { loginWithPassword } from '@/app/actions';
import { t } from '@/i18n/fr';
import { Button, cn } from '@/ui/primitives';

/** Connexion d'un compte créé sur la démonstration : retrouve Ma liste et la progression sur un autre appareil. */
export function PasswordForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(loginWithPassword, null);
  const input = 'h-[50px] rounded-field border bg-white/4 px-4 text-[15px] outline-none transition focus:border-ember focus:shadow-[0_0_0_4px_rgba(255,122,26,.16)]';
  return (
    <form action={action} className="flex flex-col gap-3" aria-label={t.auth.ownAccount}>
      {next && <input type="hidden" name="next" value={next} />}
      <label htmlFor="login-email" className="text-[12.5px] font-semibold text-sand">{t.auth.email}</label>
      <input id="login-email" name="email" type="email" autoComplete="email" required defaultValue={state?.email} className={cn(input, state?.error ? 'border-danger' : 'border-line-2')} />
      <label htmlFor="login-password" className="text-[12.5px] font-semibold text-sand">{t.auth.password}</label>
      <input id="login-password" name="password" type="password" autoComplete="current-password" required className={cn(input, state?.error ? 'border-danger' : 'border-line-2')} />
      {state?.error && <p role="alert" className="flex items-center gap-1.5 text-[12px] text-danger-text"><CircleAlert className="size-3.5" />{state.error}</p>}
      <Button type="submit" variant="secondary" disabled={pending}>{pending ? 'Connexion…' : t.auth.loginCta}</Button>
    </form>
  );
}

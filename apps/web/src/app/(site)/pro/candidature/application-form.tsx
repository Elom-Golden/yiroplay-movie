'use client';
import { useActionState } from 'react';
import { CircleAlert } from 'lucide-react';
import { applyAsProducer } from '@/app/pro/actions';
import { COUNTRIES } from '@/data/reference';
import { Button, cn } from '@/ui/primitives';

const ORIGINS = ['TG', 'NG', 'GH', 'CI', 'SN', 'CM', 'ZA', 'BJ'] as const;

export function ApplicationForm({ initial, resubmit }: { initial?: { name: string; city: string; country: string; bio: string }; resubmit?: boolean }) {
  const [state, action, pending] = useActionState(applyAsProducer, null);
  const v = state?.values ?? initial ?? { name: '', city: '', country: 'TG', bio: '' };
  const cls = (e?: string) => cn('w-full rounded-field border bg-white/4 px-4 text-[15px] outline-none transition focus:border-ember focus:shadow-[0_0_0_4px_rgba(255,122,26,.16)] [&>option]:bg-night', e ? 'border-danger' : 'border-line-2');
  const err = (k: 'name' | 'city' | 'country' | 'bio') => state?.errors[k] ? <p id={`${k}-err`} className="flex items-center gap-1.5 text-[11.5px] text-danger-text"><CircleAlert className="size-3.5" />{state.errors[k]}</p> : null;
  return (
    <form action={action} noValidate className="mt-8 grid gap-4 rounded-panel border border-line bg-white/4 p-5 sm:grid-cols-2 sm:p-6">
      <p className="text-sm font-bold sm:col-span-2">Étape 2 : votre société de production</p>
      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <label htmlFor="ap-name" className="text-[12.5px] font-semibold text-sand">Nom de la société *</label>
        <input id="ap-name" name="name" defaultValue={v.name} maxLength={60} aria-invalid={!!state?.errors.name} className={cn(cls(state?.errors.name), 'h-[50px]')} />
        {err('name')}
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="ap-city" className="text-[12.5px] font-semibold text-sand">Ville *</label>
        <input id="ap-city" name="city" defaultValue={v.city} maxLength={40} className={cn(cls(state?.errors.city), 'h-[50px]')} />
        {err('city')}
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="ap-country" className="text-[12.5px] font-semibold text-sand">Pays *</label>
        <select id="ap-country" name="country" defaultValue={v.country} className={cn(cls(state?.errors.country), 'h-[50px]')}>
          {ORIGINS.map((c) => <option key={c} value={c}>{COUNTRIES[c].name}</option>)}
        </select>
        {err('country')}
      </div>
      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <label htmlFor="ap-bio" className="text-[12.5px] font-semibold text-sand">Présentation (genres, catalogue, langues) *</label>
        <textarea id="ap-bio" name="bio" defaultValue={v.bio} rows={5} maxLength={600} className={cn(cls(state?.errors.bio), 'py-3 leading-relaxed')} />
        {err('bio')}
      </div>
      {state?.errors.form && <p role="alert" className="text-[13px] text-danger-text sm:col-span-2">{state.errors.form}</p>}
      <p className="text-xs text-taupe sm:col-span-2">Démonstration : informations fictives uniquement. Aucune pièce justificative n’est demandée.</p>
      <div className="sm:col-span-2"><Button type="submit" disabled={pending}>{pending ? 'Envoi…' : resubmit ? 'Renvoyer ma demande' : 'Envoyer ma demande'}</Button></div>
    </form>
  );
}

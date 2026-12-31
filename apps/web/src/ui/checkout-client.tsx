'use client';
import { useActionState, useEffect, useRef, useState, useTransition } from 'react';
import { useFormStatus } from 'react-dom';
import { Check, Copy, CreditCard, ExternalLink, Info, LoaderCircle, MessageCircle, Smartphone } from 'lucide-react';
import { answer, cancel, changeMethod, claim, offer, pay } from '@/app/achats';
import { isMobileNumber, MARKETS, METHODS, type MethodFlow, type PaymentMethod } from '@/domain/markets';
import type { MarketCode } from '@/domain/types';
import { COUNTRIES } from '@/data/reference';
import { t } from '@/i18n/fr';
import { Button, cn } from './primitives';

/** Bouton d'envoi : désactivé pendant l'envoi pour éviter les doubles demandes. */
export function Submit({ children, ...p }: React.ComponentProps<typeof Button>) {
  const { pending } = useFormStatus();
  return <Button type="submit" disabled={pending} aria-busy={pending} {...p}>{pending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}{children}</Button>;
}

const FLOW_ICON: Record<MethodFlow, typeof Smartphone> = { phone: Smartphone, card: CreditCard, redirect: ExternalLink };
const demoNumber = (country: MarketCode) => MARKETS[country].phone?.example ?? '';

/** Choix du moyen. Le numéro saisi est vérifié ici et ne quitte pas le navigateur. */
export function MethodChooser({ reference, amount, country, methods }: { reference: string; amount: string; country: MarketCode; methods: PaymentMethod[] }) {
  const [method, setMethod] = useState<PaymentMethod>(methods[0]);
  const [phone, setPhone] = useState(demoNumber(country));
  const [error, setError] = useState('');
  const [pending, start] = useTransition();
  const m = METHODS[method];
  const mobile = MARKETS[country].phone;
  const askPhone = m.flow === 'phone' && mobile;
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (askPhone && !isMobileNumber(country, phone)) { setError(t.pay.phoneError(COUNTRIES[country].name, mobile.example)); return; }
        try { if (askPhone) sessionStorage.setItem(`yp_pay_phone_${country}`, phone); } catch { /* stockage refusé : le numéro n'est pas rappelé */ }
        start(() => pay(reference, method));
      }}
    >
      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 text-[11px] font-extrabold uppercase tracking-[0.2em] text-taupe">{t.pay.method}</legend>
        {methods.map((id) => {
          const on = id === method;
          const Icon = FLOW_ICON[METHODS[id].flow];
          return (
            <label key={id} className={cn('flex cursor-pointer items-center gap-3.5 rounded-panel border px-4 py-4 has-focus-visible:outline-3 has-focus-visible:outline-amber', on ? 'border-ember bg-ember/10' : 'border-line bg-white/4 hover:border-line-2')}>
              <span className="flex size-10 items-center justify-center rounded-[10px] border border-line-2 bg-white/5"><Icon className="size-[18px]" aria-hidden="true" /></span>
              <span className="flex-1"><b className="block text-[15px]">{METHODS[id].label}</b><span className="text-xs text-taupe">{METHODS[id].operator}</span></span>
              <input type="radio" name="method" value={id} checked={on} onChange={() => { setMethod(id); setError(''); }} className="size-5 accent-ember" />
            </label>
          );
        })}
      </fieldset>
      {askPhone ? (
        <div className="mt-5">
          <label htmlFor="pay-phone" className="text-[13px] font-semibold">Numéro {m.label}</label>
          <div className={cn('mt-1.5 flex h-13 items-center rounded-xl border bg-white/4 px-4 focus-within:border-ember', error ? 'border-danger' : 'border-line-2')}>
            <span className="border-r border-line-2 pr-3 text-sm font-semibold text-sand">{country} +{mobile.dial}</span>
            <input id="pay-phone" inputMode="tel" autoComplete="off" value={phone} onChange={(e) => { setPhone(e.target.value); setError(''); }} aria-invalid={!!error} aria-describedby="pay-phone-note" className="h-12 min-w-0 flex-1 bg-transparent pl-3 text-[15px] outline-none" />
          </div>
          <p id="pay-phone-note" role={error ? 'alert' : undefined} className={cn('mt-2 flex gap-1.5 text-[12px]', error ? 'text-danger-text' : 'text-taupe')}><Info className="mt-px size-3.5 shrink-0" aria-hidden="true" />{error || t.pay.phoneNote}</p>
        </div>
      ) : <p className="mt-5 flex gap-1.5 text-[12.5px] text-taupe"><Info className="mt-px size-3.5 shrink-0" aria-hidden="true" />{m.flow === 'card' ? t.pay.cardNote : t.pay.redirectNote(m.label)}</p>}
      <Button type="submit" size="lg" disabled={pending} className="mt-7 w-full">{pending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}{t.pay.payAmount(amount)}</Button>
    </form>
  );
}

const ANSWER_AFTER_MS = 4000;

/** Attente de la validation sur le téléphone ; la réponse de l'opérateur est simulée. */
export function WaitingForApproval({ reference, method, country }: { reference: string; method: PaymentMethod; country: MarketCode }) {
  const example = demoNumber(country);
  const [phone, setPhone] = useState(example);
  const [pending, start] = useTransition();
  const done = useRef(false);
  useEffect(() => {
    const show = setTimeout(() => { try { setPhone(sessionStorage.getItem(`yp_pay_phone_${country}`) || example); } catch { /* stockage refusé */ } }, 0);
    const id = setTimeout(() => { if (!done.current) { done.current = true; start(() => answer(reference, true)); } }, ANSWER_AFTER_MS);
    return () => { clearTimeout(show); clearTimeout(id); };
  }, [reference, country, example]);
  const act = (fn: () => Promise<void>) => { if (done.current) return; done.current = true; start(fn); };
  const m = METHODS[method];
  const Icon = FLOW_ICON[m.flow];
  return (
    <div className="pt-10 text-center">
      <div className="relative mx-auto flex size-[104px] items-center justify-center">
        <span className="absolute inset-0 animate-spin rounded-full border-[3px] border-ember/25 border-t-ember [animation-duration:1.4s]" aria-hidden="true" />
        <Icon className="size-9 text-amber" aria-hidden="true" />
      </div>
      <h2 className="mt-6 text-xl font-extrabold">{t.pay.waitTitle[m.flow]}</h2>
      <p role="status" className="mx-auto mt-2.5 max-w-[340px] text-sm leading-relaxed text-sand">{m.flow === 'phone' ? <>Une demande de paiement {m.label} serait envoyée au <b className="text-ivory">{phone}</b>. Vous saisiriez alors votre code secret sur votre téléphone, jamais ici.</> : m.flow === 'card' ? t.pay.waitCard : t.pay.waitRedirect(m.label)}</p>
      <div className="mt-10 flex flex-col gap-2.5">
        <Button type="button" variant="secondary" size="md" disabled={pending} onClick={() => act(() => cancel(reference))}>{t.pay.cancel}</Button>
        <Button type="button" variant="ghost" size="sm" disabled={pending} onClick={() => act(() => answer(reference, false))}>{t.pay.simulateRefusal}</Button>
      </div>
      <p className="mt-3 text-xs text-taupe">{t.pay.waitNote}</p>
    </div>
  );
}

export function RetryActions({ reference, method }: { reference: string; method: PaymentMethod }) {
  const [pending, start] = useTransition();
  return (
    <div className="mt-10 flex flex-col gap-2.5">
      <Button type="button" size="lg" disabled={pending} onClick={() => start(() => pay(reference, method))}>{t.pay.retry}</Button>
      <Button type="button" variant="secondary" disabled={pending} onClick={() => start(() => changeMethod(reference))}>{t.pay.change}</Button>
    </div>
  );
}

// ------------------------------------------------------------------ cadeaux
export interface GiftOption { value: string; label: string; detail: string; price: string }

export function GiftForm({ passes, films, initial }: { passes: GiftOption[]; films: GiftOption[]; initial: string }) {
  const [state, action] = useActionState(offer, null);
  const [choice, setChoice] = useState(initial);
  const film = films.find((f) => f.value === choice);
  const card = 'flex cursor-pointer items-center gap-3 rounded-panel border px-4 py-3.5 has-focus-visible:outline-3 has-focus-visible:outline-amber';
  return (
    <form action={action}>
      <input type="hidden" name="choix" value={choice} />
      <fieldset>
        <legend className="mb-2.5 text-[11px] font-extrabold uppercase tracking-[0.2em] text-taupe">{t.gift.what}</legend>
        <div className="flex flex-col gap-2.5">
          {passes.map((p) => (
            <label key={p.value} className={cn(card, choice === p.value ? 'border-ember bg-ember/10' : 'border-line bg-white/4 hover:border-line-2')}>
              <input type="radio" name="quoi" checked={choice === p.value} onChange={() => setChoice(p.value)} className="size-5 accent-ember" />
              <span className="flex-1"><b className="block text-[15px]">{p.label}</b><span className="text-xs text-taupe">{p.detail}</span></span>
              <span className="font-extrabold">{p.price}</span>
            </label>
          ))}
          <div className={cn('rounded-panel border px-4 py-3.5', film ? 'border-ember bg-ember/10' : 'border-line bg-white/4')}>
            <label htmlFor="gift-film" className="block text-[15px] font-bold">{t.gift.film}</label>
            <span className="text-xs text-taupe">{t.gift.filmDetail}</span>
            <select id="gift-film" value={film?.value ?? ''} onChange={(e) => setChoice(e.target.value || passes[0].value)} className="mt-2.5 h-11 w-full rounded-xl border border-line-2 bg-surface px-3 text-sm">
              <option value="">{t.gift.filmNone}</option>
              {films.map((f) => <option key={f.value} value={f.value}>{f.label} · {f.price}</option>)}
            </select>
          </div>
        </div>
      </fieldset>
      <div className="mt-6">
        <label htmlFor="gift-to" className="text-[13px] font-semibold">{t.gift.recipient}</label>
        <input id="gift-to" name="recipient" maxLength={40} autoComplete="off" className="mt-1.5 h-12 w-full rounded-xl border border-line-2 bg-white/4 px-4 text-[15px] outline-none focus:border-ember" />
      </div>
      <div className="mt-4">
        <label htmlFor="gift-note" className="text-[13px] font-semibold">{t.gift.message}</label>
        <textarea id="gift-note" name="message" maxLength={200} rows={3} className="mt-1.5 w-full rounded-xl border border-line-2 bg-white/4 px-4 py-3 text-[15px] outline-none focus:border-ember" />
      </div>
      {state?.error && <p role="alert" className="mt-4 text-[13.5px] text-danger-text">{state.error}</p>}
      <Submit size="lg" className="mt-6 w-full">{t.gift.next}</Submit>
    </form>
  );
}

/** Lien du cadeau : à envoyer soi-même, Yiroplay n'envoie aucun message. */
export function ShareGift({ path, text }: { path: string; text: string }) {
  const [copied, setCopied] = useState(false);
  const url = () => `${window.location.origin}${path}`;
  return (
    <div className="mt-6 flex flex-col gap-2.5">
      <Button type="button" size="lg" onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(text.replace(path, url()))}`, '_blank', 'noopener')}><MessageCircle className="size-[18px]" aria-hidden="true" />{t.gift.whatsapp}</Button>
      <Button type="button" variant="secondary" onClick={() => void navigator.clipboard.writeText(url()).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2500); }, () => window.prompt(t.gift.copy, url()))}>
        {copied ? <Check className="size-[18px]" aria-hidden="true" /> : <Copy className="size-[18px]" aria-hidden="true" />}<span aria-live="polite">{copied ? t.gift.copied : t.gift.copy}</span>
      </Button>
    </div>
  );
}

export function ClaimForm({ code }: { code: string }) {
  const [state, action] = useActionState(claim, null);
  return (
    <form action={action} className="mt-7">
      <input type="hidden" name="code" value={code} />
      {state && state.result !== 'ok' && <p role="alert" className="mb-4 rounded-xl border border-amber/40 bg-amber/8 px-4 py-3 text-[13.5px] text-amber">{t.gift.claimError[state.result]}</p>}
      <Submit size="lg" className="w-full">{t.gift.claim}</Submit>
    </form>
  );
}

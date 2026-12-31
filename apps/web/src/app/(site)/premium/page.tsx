import Link from 'next/link';
import { Suspense } from 'react';
import { Check, Gift, RefreshCw } from 'lucide-react';
import type { Metadata } from 'next';
import { io } from 'next/cache';
import { subscribe } from '@/app/achats';
import { isPremium } from '@/domain/access';
import { methodLabel } from '@/domain/markets';
import { CURRENCIES, formatMoney, planName, planNote, planPrice, PLANS } from '@/domain/pricing';
import type { PlanId } from '@/domain/types';
import { COUNTRIES } from '@/data/reference';
import { t } from '@/i18n/fr';
import { lastMethod } from '@/services/payments';
import { currentViewer } from '@/services/session';
import { Alert, DemoPayment, Loading } from '@/ui/checkout';
import { Submit } from '@/ui/checkout-client';
import { formatDay, formatDayTime } from '@/ui/format';
import { Badge, cn } from '@/ui/primitives';

export const metadata: Metadata = { title: 'Premium' };

export default function PremiumPage(props: PageProps<'/premium'>) {
  return (
    <div className="relative overflow-hidden px-5 pb-6 pt-8 sm:px-10">
      <div className="motif absolute inset-0 opacity-[.04]" aria-hidden="true" />
      <div className="absolute inset-x-0 top-0 h-72 bg-[radial-gradient(50%_100%_at_50%_0%,rgba(58,170,53,.2),transparent)]" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1240px]">
        <div className="text-center">
          <Badge className="bg-green text-ink">Premium</Badge>
          <h1 className="mt-3 text-[32px] font-black leading-tight tracking-tight sm:text-[46px]">{t.premium.title} <span className="accent">{t.premium.accent}</span></h1>
          <p className="mx-auto mb-3 mt-2 max-w-[620px] text-[14.5px] text-sand">{t.premium.sub}</p>
          <DemoPayment>{t.premium.demo}</DemoPayment>
        </div>
        <Suspense fallback={<Loading className="mt-10 h-96" />}><Plans searchParams={props.searchParams} /></Suspense>
        <p className="mx-auto mt-8 max-w-[640px] text-center text-[13px] text-taupe">{t.premium.noAuto}</p>
        <p className="mt-4 text-center"><Link href="/offrir" className="inline-flex items-center gap-2 text-sm font-semibold text-amber underline underline-offset-4"><Gift className="size-4" aria-hidden="true" />{t.premium.gift}</Link></p>
      </div>
    </div>
  );
}

const ORDER: PlanId[] = ['day', 'week', 'month', 'year'];

async function Plans({ searchParams }: Pick<PageProps<'/premium'>, 'searchParams'>) {
  const [q, { viewer, state, market }] = await Promise.all([searchParams, currentViewer()]);
  await io();
  const now = new Date();
  const from = typeof q.oeuvre === 'string' && /^[a-z0-9-]{1,80}$/.test(q.oeuvre) ? q.oeuvre : '';
  const error = typeof q.erreur === 'string' ? t.refused[q.erreur as keyof typeof t.refused] : undefined;
  const sub = viewer.subscription;
  const active = isPremium(sub, now);
  const last = sub && state ? await lastMethod(state.userId) : null;
  const method = last && market.methods.includes(last) ? last : null; // un moyen d'un autre pays n'est pas reproposé
  return (
    <>
      {error && <div className="mx-auto mt-6 max-w-[640px]"><Alert>{error}</Alert></div>}
      {active && (
        <p className="mx-auto mt-6 max-w-[640px] rounded-panel border border-green/35 bg-green/10 px-4 py-3 text-center text-[13.5px] text-sand">{t.premium.active(sub!.plan === 'day' ? formatDayTime(sub!.endsAt) : formatDay(sub!.endsAt))}</p>
      )}
      {sub && method && (
        <form action={subscribe} className="mt-4 text-center">
          <input type="hidden" name="plan" value={sub.plan} /><input type="hidden" name="method" value={method} />
          <Submit variant="secondary" className="max-w-full whitespace-normal py-2 leading-tight"><RefreshCw className="size-4 shrink-0" aria-hidden="true" />{t.premium.renew(`${planName(sub.plan)} (${formatMoney(planPrice(market.grid, sub.plan))})`, methodLabel(method))}</Submit>
        </form>
      )}
      <p className="mt-7 text-center text-[13px] text-taupe">{t.premium.pricesFor(COUNTRIES[market.country].name, CURRENCIES[market.currency].name)}</p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {ORDER.map((id) => {
          const p = PLANS[id];
          const best = id === 'month';
          const included = id === 'day' && active && sub!.plan !== 'day';
          return (
            <li key={id} className={cn('relative flex flex-col rounded-panel border px-6 pb-6 pt-7', best ? 'border-ember bg-[linear-gradient(160deg,rgba(255,122,26,.22),rgba(255,122,26,.05))] shadow-cta max-sm:order-first' : 'border-line bg-surface/80')}>
              {best && <Badge className="absolute -top-3 left-6 bg-ember text-ink">{t.premium.best}</Badge>}
              <h2 className="text-[15px] font-bold">{p.label}</h2>
              <p className="mt-3 flex flex-wrap items-baseline gap-x-2"><span className="text-[34px] font-black tracking-tight">{formatMoney(planPrice(market.grid, id))}</span><span className="text-[13px] font-semibold text-sand">{p.per}</span></p>
              <p className={cn('mt-1 text-[12.5px] font-semibold', id === 'day' || id === 'week' ? 'text-taupe' : 'text-green-text')}>{planNote(market.grid, id)}</p>
              <ul className="mb-6 mt-5 flex flex-col gap-2 border-t border-line pt-5 text-[13.5px] text-sand">
                {(id === 'day' ? t.premium.dayPerks : t.premium.perks).map((x) => <li key={x} className="flex gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-green-text" aria-hidden="true" />{x}</li>)}
              </ul>
              {included ? <p className="mt-auto flex h-12 items-center justify-center rounded-full bg-white/6 px-4 text-center text-[13px] font-semibold text-taupe">{t.premium.dayIncluded}</p> : (
                <form action={subscribe} className="mt-auto">
                  <input type="hidden" name="plan" value={id} /><input type="hidden" name="oeuvre" value={from} />
                  <Submit variant={best ? 'primary' : 'secondary'} className="w-full">{(active ? t.premium.extend : t.premium.choose)(id === 'day' ? 'le pass 24 h' : p.label.toLowerCase())}</Submit>
                </form>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

import { Suspense } from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { io } from 'next/cache';
import { isRentable, quote } from '@/domain/payment';
import { formatMoney, PLANS, planPrice } from '@/domain/pricing';
import type { PlanId } from '@/domain/types';
import { t } from '@/i18n/fr';
import { listWorks } from '@/services/catalog';
import { currentViewer } from '@/services/session';
import { Loading, PageTitle } from '@/ui/checkout';
import { GiftForm, type GiftOption } from '@/ui/checkout-client';

export const metadata: Metadata = { title: 'Offrir' };

export default function GiftPage(props: PageProps<'/offrir'>) {
  return (
    <div className="mx-auto max-w-[560px] px-5 pt-8">
      <PageTitle title={t.gift.title} back={{ href: '/', label: 'Retour à l’accueil' }} note />
      <p className="mb-6 text-[14.5px] leading-relaxed text-sand">{t.gift.intro}</p>
      <Suspense fallback={<Loading />}><Form searchParams={props.searchParams} /></Suspense>
    </div>
  );
}

const DETAIL: Partial<Record<PlanId, string>> = { day: 'Tout le Premium pendant une soirée', week: '7 jours, sans publicité', month: '30 jours, sans publicité' };

async function Form({ searchParams }: Pick<PageProps<'/offrir'>, 'searchParams'>) {
  const [q, { viewer, state, market }, works] = await Promise.all([searchParams, currentViewer(), listWorks({ sort: 'title' })]);
  const asked = typeof q.oeuvre === 'string' ? q.oeuvre : '';
  if (!state) redirect(`/connexion?suite=${encodeURIComponent(`/offrir${/^[a-z0-9-]{1,80}$/.test(asked) ? `?oeuvre=${asked}` : ''}`)}`);
  await io();
  const now = new Date();
  const passes: GiftOption[] = (Object.keys(DETAIL) as PlanId[]).map((id) => ({ value: id, label: id === 'day' ? PLANS.day.label : `Premium ${PLANS[id].durationDays} jours`, detail: DETAIL[id]!, price: formatMoney(planPrice(market.grid, id)) }));
  const films: GiftOption[] = works.filter(isRentable).flatMap((work) => { const p = quote({ kind: 'gift_rental', work }, viewer, now, market.grid); return p.ok ? [{ value: work.slug, label: work.title, detail: '', price: formatMoney(p.amount) }] : []; });
  return <GiftForm passes={passes} films={films} initial={films.some((f) => f.value === asked) ? asked : 'day'} />;
}

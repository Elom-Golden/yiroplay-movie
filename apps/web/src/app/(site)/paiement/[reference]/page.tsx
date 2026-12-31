import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { Suspense } from 'react';
import { CircleCheck, CircleX, Gift } from 'lucide-react';
import type { Metadata } from 'next';
import { io } from 'next/cache';
import { giftShareText } from '@/domain/payment';
import { methodLabel } from '@/domain/markets';
import { formatMoney } from '@/domain/pricing';
import { COUNTRIES } from '@/data/reference';
import { t } from '@/i18n/fr';
import { getWorksByIds } from '@/services/catalog';
import { getPayment, giftOf, giftWhat, paymentLabel } from '@/services/payments';
import { readState, subscriptionOf } from '@/services/session';
import { marketOf } from '@/services/settings';
import { Loading, PageTitle, Receipt } from '@/ui/checkout';
import { MethodChooser, RetryActions, ShareGift, WaitingForApproval } from '@/ui/checkout-client';
import { formatDay, formatDayTime } from '@/ui/format';
import { Badge, ButtonLink } from '@/ui/primitives';

export const metadata: Metadata = { title: 'Paiement de démonstration' };

export default function PaymentPage(props: PageProps<'/paiement/[reference]'>) {
  return <div className="mx-auto min-h-[70vh] max-w-[480px] px-5 pt-8"><Suspense fallback={<Loading />}><Payment params={props.params} /></Suspense></div>;
}

async function Payment({ params }: Pick<PageProps<'/paiement/[reference]'>, 'params'>) {
  const { reference } = await params;
  if (!/^DEMO-[A-Z0-9]{4,20}$/.test(reference)) notFound();
  const s = await readState();
  if (!s) redirect(`/connexion?suite=/paiement/${reference}`);
  const p = await getPayment(reference, s.userId);
  if (!p) notFound();
  await io();
  const work = p.work_id ? (await getWorksByIds([p.work_id]))[0] ?? null : null;
  const amount = formatMoney(p);
  const gift = p.kind === 'gift_pass' || p.kind === 'gift_rental';
  const label = paymentLabel(p, work?.title ?? null);
  const back = p.kind === 'subscription' ? '/premium' : p.kind === 'rental' && work ? `/oeuvre/${work.slug}` : '/offrir';
  const summary = (
    <div className="mb-6 flex items-center gap-3 rounded-panel border border-line bg-white/4 px-4 py-4">
      {gift ? <Gift className="size-5 shrink-0 text-amber" aria-hidden="true" /> : <Badge className={p.kind === 'rental' ? 'bg-terracotta text-white' : 'bg-green text-ink'}>{p.kind === 'rental' ? 'Location' : 'Premium'}</Badge>}
      <span className="min-w-0 flex-1 text-[13.5px] text-sand">{label}{p.discount_pct > 0 && ` · −${p.discount_pct} % Premium`}</span>
      <b className="whitespace-nowrap text-[15px]">{amount}</b>
    </div>
  );
  const head = <PageTitle title={t.pay.title} back={{ href: back, label: 'Retour' }} note />;

  if (p.status === 'pending') return <>{head}{summary}{p.method && p.requested_at ? <WaitingForApproval key={p.requested_at} reference={p.reference} method={p.method} country={p.country} /> : <MethodChooser reference={p.reference} amount={amount} country={p.country} methods={(await marketOf(p.country)).methods} />}</>;

  if (p.status !== 'succeeded') {
    const cancelled = p.status === 'cancelled';
    return (
      <>
        {head}{summary}
        <div className="pt-8 text-center" role="status">
          <CircleX className="mx-auto size-16 text-danger-text" strokeWidth={1.6} aria-hidden="true" />
          <h2 className="mt-5 text-[22px] font-extrabold">{cancelled ? t.pay.cancelled : t.pay.failTitle}</h2>
          <p className="mt-2 text-sm leading-relaxed text-sand">{!cancelled && t.pay.fail[p.reason ?? 'refused']} <b className="text-ivory">{t.pay.notCharged}</b></p>
        </div>
        {cancelled || p.reason === 'already_rented' ? <ButtonLink href={back} className="mt-10 w-full">Retour</ButtonLink> : <RetryActions reference={p.reference} method={p.method ?? 'card'} />}
      </>
    );
  }

  const rows: [React.ReactNode, React.ReactNode][] = [['Achat', label], ['Montant', amount], ['Moyen', methodLabel(p.method)], ['Pays (simulé)', COUNTRIES[p.country].name], ['Référence', p.reference]];
  const sub = subscriptionOf(s);
  const g = gift ? await giftOf(p.id) : null;
  const title = gift ? t.pay.okGift : p.kind === 'rental' ? t.pay.okRental : t.pay.okPremium;
  const path = g ? `/cadeau/${g.code}` : '';
  return (
    <>
      {head}
      <div className="pb-7 pt-6 text-center" role="status">
        <span className="mx-auto flex size-24 items-center justify-center rounded-full bg-[radial-gradient(circle,rgba(58,170,53,.4),transparent_70%)]"><CircleCheck className="size-16 text-green-light" strokeWidth={1.6} aria-hidden="true" /></span>
        <h2 className="mt-4 text-2xl font-extrabold">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-sand">
          {t.pay.confirmed}{' '}
          {p.kind === 'subscription' && sub && <>Votre abonnement est actif jusqu’au <b className="text-ivory">{sub.plan === 'day' ? formatDayTime(sub.endsAt) : formatDay(sub.endsAt)}</b>.</>}
          {p.kind === 'rental' && <>Vous avez <b className="text-ivory">30 jours</b> pour commencer, puis 48 h pour regarder.</>}
          {gift && t.gift.share}
        </p>
      </div>
      <Receipt rows={rows} />
      {g && <ShareGift path={path} text={giftShareText({ giver: s.name, what: giftWhat(g, work), message: g.message, url: path })} />}
      {p.kind === 'subscription' && <ButtonLink href={p.back_to ? `/oeuvre/${p.back_to}` : '/catalogue?acces=premium'} size="lg" className="mt-7 w-full">{p.back_to ? t.pay.watch : t.pay.explore}</ButtonLink>}
      {p.kind === 'rental' && work && <><ButtonLink href={`/lecture/${work.slug}`} size="lg" className="mt-7 w-full">{t.pay.watch}</ButtonLink><p className="mt-3 text-center text-xs text-taupe">Les 48 h démarrent au lancement. Vous pouvez aussi <Link href="/compte/locations" className="underline">garder ce film pour plus tard</Link>.</p></>}
    </>
  );
}

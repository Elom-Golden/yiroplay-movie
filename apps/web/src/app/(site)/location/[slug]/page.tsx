import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { CalendarDays, Crown, Gift, MonitorSmartphone, Ticket, Timer } from 'lucide-react';
import type { Metadata } from 'next';
import { io } from 'next/cache';
import { rent } from '@/app/achats';
import { isRentable, quote } from '@/domain/payment';
import { formatMoney, localRental } from '@/domain/pricing';
import { t } from '@/i18n/fr';
import { getWork } from '@/services/catalog';
import { currentViewer } from '@/services/session';
import { Alert, DemoPayment, Loading, MiniPoster, Receipt } from '@/ui/checkout';
import { Submit } from '@/ui/checkout-client';
import { ButtonLink } from '@/ui/primitives';

export const metadata: Metadata = { title: 'Location' };

export default function RentPage(props: PageProps<'/location/[slug]'>) {
  return <div className="mx-auto max-w-[600px] px-4 pt-8 sm:pt-14"><Suspense fallback={<Loading />}><Rent {...props} /></Suspense></div>;
}

async function Rent({ params, searchParams }: PageProps<'/location/[slug]'>) {
  const [{ slug }, q, { viewer, market }] = await Promise.all([params, searchParams, currentViewer()]);
  const work = await getWork(slug);
  if (!work) notFound();
  await io();
  const price = quote({ kind: 'rental', work }, viewer, new Date(), market.grid);
  const error = !price.ok ? t.refused[price.reason] : typeof q.erreur === 'string' ? t.refused[q.erreur as keyof typeof t.refused] : undefined;
  const back = `/oeuvre/${work.slug}`;
  const base = work.rental && localRental(work.rental, market.grid).price;
  return (
    <section className="rounded-[22px] border border-line-2 bg-modal p-5 shadow-modal sm:p-8" aria-label={`${t.rental.kicker} : ${work.title}`}>
      <div className="flex gap-5">
        <MiniPoster work={work} className="w-[96px] sm:w-[124px]" />
        <div className="min-w-0">
          <p className="kicker">{t.rental.kicker}</p>
          <h1 className="mt-1.5 text-[22px] font-extrabold leading-tight sm:text-[26px]">{work.title}</h1>
          <ul className="mt-3 flex flex-col gap-1.5 text-[13.5px] text-sand [&_svg]:size-4 [&_svg]:shrink-0 [&>li]:flex [&>li]:items-center [&>li]:gap-2">
            <li><CalendarDays aria-hidden="true" />{t.rental.start}</li><li><Timer aria-hidden="true" />{t.rental.access}</li><li><MonitorSmartphone aria-hidden="true" />{t.rental.screens}</li>
          </ul>
        </div>
      </div>
      {error && <div className="mt-5"><Alert>{error}</Alert></div>}
      {price.ok && base ? (
        <>
          <div className="mt-6">
            <Receipt total={[t.rental.total, formatMoney(price.amount)]} rows={[
              [t.rental.price, price.discountPct ? <s key="p" className="font-semibold text-taupe">{formatMoney(base)}</s> : formatMoney(base)],
              ...(price.discountPct ? [[<span key="d" className="flex items-center gap-1.5"><Crown className="size-4 text-green-text" aria-hidden="true" />{t.rental.discount(price.discountPct)}</span>, <span key="v" className="text-green-text">−{formatMoney({ ...base, amount: Math.round((base.amount - price.amount.amount) * 100) / 100 })}</span>] as [React.ReactNode, React.ReactNode]] : []),
            ]} />
          </div>
          <form action={rent} className="mt-5 flex flex-col-reverse gap-3 sm:flex-row">
            <input type="hidden" name="oeuvre" value={work.slug} />
            <ButtonLink href={back} variant="secondary">{t.rental.cancel}</ButtonLink>
            <Submit variant="rental" className="flex-1"><Ticket className="size-[18px]" aria-hidden="true" />{t.rental.rentFor(formatMoney(price.amount))}</Submit>
          </form>
          <p className="mt-4 text-center"><DemoPayment /></p>
        </>
      ) : <ButtonLink href={back} variant="secondary" className="mt-5 w-full">{t.player.backToWork}</ButtonLink>}
      {isRentable(work) && <p className="mt-5 border-t border-line pt-4 text-center"><Link href={`/offrir?oeuvre=${work.slug}`} className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-amber underline underline-offset-4"><Gift className="size-4" aria-hidden="true" />{t.rental.gift}</Link></p>}
    </section>
  );
}

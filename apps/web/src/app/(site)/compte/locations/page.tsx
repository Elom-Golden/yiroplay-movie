import Link from 'next/link';
import { Suspense } from 'react';
import { CalendarDays, Crown, Ticket, Timer } from 'lucide-react';
import type { Metadata } from 'next';
import { io } from 'next/cache';
import { isPremium } from '@/domain/access';
import { formatRemaining, rentalState } from '@/domain/rental';
import { t } from '@/i18n/fr';
import { getWorksByIds } from '@/services/catalog';
import { requireUser } from '@/services/guards';
import { rentalsOf, subscriptionOf } from '@/services/session';
import { Loading, MiniPoster, PageTitle } from '@/ui/checkout';
import { formatDay } from '@/ui/format';
import { ButtonLink, cn } from '@/ui/primitives';

export const metadata: Metadata = { title: 'Mes locations' };

export default function RentalsPage() {
  return <div className="mx-auto max-w-[760px] px-5 pt-8 sm:px-10"><PageTitle title="Mes locations" back={{ href: '/compte', label: 'Retour au compte' }} /><Suspense fallback={<Loading />}><Rentals /></Suspense></div>;
}

const RANK = { watching: 0, not_started: 1, expired: 2 } as const;
const PILL = { watching: ['En cours', 'bg-ember/16 text-amber'], not_started: ['Non commencée', 'bg-[rgba(120,140,255,.16)] text-info-text'], expired: ['Expirée', 'bg-white/8 text-sand'] } as const;

async function Rentals() {
  const s = await requireUser('/compte/locations');
  await io();
  const now = new Date();
  const rentals = rentalsOf(s).map((r) => ({ r, st: rentalState(r, now) })).sort((a, b) => RANK[a.st.phase] - RANK[b.st.phase]);
  if (!rentals.length) return <div className="rounded-panel border border-line px-6 py-14 text-center"><Ticket className="mx-auto size-10 text-amber" aria-hidden="true" /><p className="mt-4 text-lg font-extrabold">{t.rental.none}</p><p className="mt-1.5 text-sm text-sand">{t.rental.noneHint}</p><ButtonLink href="/catalogue?acces=rental" className="mt-6">Voir les films à louer</ButtonLink></div>;
  const works = await getWorksByIds(rentals.map((x) => x.r.workId));
  return (
    <>
      <ul className="flex flex-col gap-3">
        {rentals.map(({ r, st }) => {
          const w = works.find((x) => x.id === r.workId);
          if (!w) return null;
          return (
            <li key={r.id} className="flex gap-4 rounded-panel border border-line bg-white/4 p-3.5">
              <Link href={`/oeuvre/${w.slug}`}><MiniPoster work={w} className="w-[76px]" /><span className="sr-only">{w.title}</span></Link>
              <div className="min-w-0 flex-1">
                <b className="block text-[15px]">{w.title}</b>
                <span className={cn('mt-1.5 inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[11.5px] font-bold before:size-1.5 before:rounded-full before:bg-current', PILL[st.phase][1])}>{PILL[st.phase][0]}</span>
                {r.pricePaid.amount === 0 && <span className="ml-2 text-[11.5px] font-bold text-green-text">{t.rental.offered}</span>}
                <div className="mt-2 text-[13px] text-sand">
                  {st.phase === 'watching' && <><p className="flex items-center gap-1.5"><Timer className="size-3.5" aria-hidden="true" /><b className="text-ivory">{formatRemaining(st.msLeft)}</b> restantes</p><span className="mt-2 block h-1 overflow-hidden rounded-full bg-white/15"><span className="block h-full bg-ember" style={{ width: `${(st.msLeft / (r.terms.accessHours * 3_600_000)) * 100}%` }} /></span></>}
                  {st.phase === 'not_started' && <p className="flex items-start gap-1.5"><CalendarDays className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" /><span>À commencer avant le <b className="text-ivory">{formatDay(st.deadline)}</b> · 48 h dès le premier lancement</span></p>}
                  {st.phase === 'expired' && <p>Expirée le {formatDay(st.deadline)} · <Link href={`/location/${w.slug}`} className="font-semibold text-amber underline underline-offset-4">{t.rental.again}</Link></p>}
                </div>
              </div>
              {st.canWatch && <ButtonLink href={`/lecture/${w.slug}`} prefetch={false} size="sm" className="self-center max-sm:hidden">{st.phase === 'watching' ? t.actions.resume : t.actions.watch}</ButtonLink>}
            </li>
          );
        })}
      </ul>
      {!isPremium(subscriptionOf(s), now) && <Link href="/premium" className="mt-4 flex items-center gap-3 rounded-panel border border-green/35 bg-green/8 px-4 py-4 text-[13.5px] text-sand"><Crown className="size-5 text-green-text" aria-hidden="true" />{t.rental.premiumHint}</Link>}
    </>
  );
}

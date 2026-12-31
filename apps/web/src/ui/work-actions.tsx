import { io } from 'next/cache';
import { Clapperboard, Crown, Globe, Ticket, Timer } from 'lucide-react';
import type { Work } from '@/domain/types';
import { activeRental, decideAccess, isPremium } from '@/domain/access';
import { formatRemaining, rentalPrice, rentalState } from '@/domain/rental';
import { formatMoney, localRental } from '@/domain/pricing';
import { COUNTRIES } from '@/data/reference';
import { currentViewer } from '@/services/session';
import { t } from '@/i18n/fr';
import { ButtonLink, PlayIcon, buttonClass } from './primitives';
import { ListToggle, Reactions } from './work-actions-client';

/**
 * Actions d'une fiche, calculées par les règles d'accès du domaine (« Les actions selon les droits », PDF §9).
 * Lit la session : à placer dans un <Suspense>.
 */
export async function WorkActions({ work, compact = false, withReactions = false }: { work: Work; compact?: boolean; withReactions?: boolean }) {
  const { viewer, state, market } = await currentViewer();
  await io(); // l'heure courante est lue à chaque requête, jamais figée dans la coque statique
  const now = new Date();
  const decision = decideAccess(work, viewer, now);
  const premium = isPremium(viewer.subscription, now);
  const rental = activeRental(work, viewer.rentals, now);
  const inList = !!state?.list.includes(work.id);
  const price = work.rental ? formatMoney(rentalPrice(localRental(work.rental, market.grid), premium)) : '';
  const trailer = (
    <ButtonLink href={`/lecture/${work.slug}?bande-annonce=1`} variant="secondary">
      <Clapperboard className="size-[18px]" aria-hidden="true" /> {t.actions.trailer}
    </ButtonLink>
  );
  const progress = state?.progress[work.id];
  const watchLabel = progress && progress < 100 ? t.actions.resume : t.actions.watch;

  let primary: React.ReactNode;
  switch (decision.kind) {
    case 'watch':
      primary = <ButtonLink href={`/lecture/${work.slug}`}><PlayIcon /> {watchLabel}</ButtonLink>;
      break;
    case 'sign_up':
      primary = <ButtonLink href={`/inscription?suite=/oeuvre/${work.slug}`}><PlayIcon /> {t.actions.signUpToWatch}</ButtonLink>;
      break;
    case 'subscribe':
      primary = <ButtonLink href={`/premium?oeuvre=${work.slug}`}><Crown className="size-[18px]" aria-hidden="true" /> {t.actions.subscribe}</ButtonLink>;
      break;
    case 'rent':
      primary = <ButtonLink href={`/location/${work.slug}`} variant="rental"><Ticket className="size-[18px]" aria-hidden="true" /> {t.actions.rent} · {price}</ButtonLink>;
      break;
    case 'subscribe_or_rent':
      primary = (
        <>
          <ButtonLink href={`/premium?oeuvre=${work.slug}`}><Crown className="size-[18px]" aria-hidden="true" /> {t.actions.subscribe}</ButtonLink>
          <ButtonLink href={`/location/${work.slug}`} variant="rental"><Ticket className="size-[18px]" aria-hidden="true" /> {t.actions.rent} · {price}</ButtonLink>
        </>
      );
      break;
    case 'unavailable_in_country':
      primary = <span className={buttonClass('disabled')} aria-disabled="true"><Globe className="size-[18px]" aria-hidden="true" /> {t.actions.unavailable}</span>;
      break;
  }

  const rentalInfo = rental ? (() => {
    const st = rentalState(rental, now);
    return (
      <span className={buttonClass('secondary', 'md', 'pointer-events-none')}>
        <Timer className="size-[18px]" aria-hidden="true" /> {st.phase === 'watching' ? `${formatRemaining(st.msLeft)} restantes` : 'À commencer'}
      </span>
    );
  })() : null;

  return (
    <div className="flex flex-col gap-4">
      {!compact && <AccessLine work={work} decision={decision.kind} premium={premium} countryName={COUNTRIES[viewer.country].name} />}
      <div className="flex flex-wrap items-center gap-3">
        {primary}
        {rentalInfo}
        {decision.kind !== 'unavailable_in_country' && !work.freeLicence && trailer}
        {viewer.userId && decision.kind !== 'unavailable_in_country' && !compact && <ListToggle workId={work.id} inList={inList} />}
        {viewer.userId && withReactions && <Reactions workId={work.id} current={state?.reactions[work.id] ?? null} />}
      </div>
    </div>
  );
}

function AccessLine({ work, decision, premium, countryName }: { work: Work; decision: string; premium: boolean; countryName: string }) {
  if (decision === 'unavailable_in_country') return <p className="text-sm font-semibold text-amber">{t.access.notInCountry(countryName)}</p>;
  if (decision === 'watch' && premium && work.access !== 'free') return <p className="text-sm font-bold text-green-text">{t.access.included}</p>;
  if (work.access === 'free' && !premium) return <p className="text-sm text-sand">{t.access.withAds}</p>;
  if (work.access === 'rental' || work.access === 'premium_or_rental') return <p className="text-sm text-sand">{t.access.rentalRule}{premium ? ' · −20 % abonné Premium' : ''}</p>;
  return null;
}

import { Suspense } from 'react';
import { Gift } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { io } from 'next/cache';
import { t } from '@/i18n/fr';
import { getWorksByIds } from '@/services/catalog';
import { db, eq } from '@/services/db';
import { giftByCode, giftWhat } from '@/services/payments';
import { readState } from '@/services/session';
import { DemoPayment, Loading, MiniPoster } from '@/ui/checkout';
import { ClaimForm } from '@/ui/checkout-client';
import { formatDay } from '@/ui/format';
import { ButtonLink } from '@/ui/primitives';

// Le lien est un secret : l'adresse complète n'est jamais transmise à un autre site.
export const metadata: Metadata = { title: 'Un cadeau pour vous', referrer: 'same-origin' };

export default function ReceivedGiftPage(props: PageProps<'/cadeau/[code]'>) {
  return <div className="mx-auto max-w-[500px] px-5 pt-10"><Suspense fallback={<Loading />}><ReceivedGift params={props.params} /></Suspense></div>;
}

async function ReceivedGift({ params }: Pick<PageProps<'/cadeau/[code]'>, 'params'>) {
  const { code } = await params;
  const g = await giftByCode(code);
  if (!g) notFound();
  await io();
  const now = new Date();
  const [s, giver, works] = await Promise.all([
    readState(),
    db.one<{ display_name: string }>('profiles', { id: eq(g.giver_id), select: 'display_name' }),
    g.work_id ? getWorksByIds([g.work_id]) : [],
  ]);
  const work = works[0] ?? null;
  const mine = !!g.claimed_at && g.claimed_by === s?.userId;
  const closed = !mine && (g.claimed_at ? t.gift.claimError.taken : new Date(g.expires_at) <= now ? t.gift.claimError.expired : null);
  const suite = encodeURIComponent(`/cadeau/${g.code}`);
  return (
    <section className="relative overflow-hidden rounded-[22px] border border-line-2 bg-modal px-6 py-8 text-center shadow-modal">
      <div className="motif absolute inset-0 opacity-[.05]" aria-hidden="true" />
      <div className="relative">
        {work ? <MiniPoster work={work} className="mx-auto w-[132px] shadow-xl" /> : <span className="mx-auto flex size-24 items-center justify-center rounded-full bg-ember/15"><Gift className="size-11 text-amber" aria-hidden="true" /></span>}
        <p className="mt-6 text-sm text-sand">{g.recipient ? `${g.recipient}, ` : ''}{g.recipient ? t.gift.from(giver?.display_name ?? 'un proche') : t.gift.from(giver?.display_name ?? 'Un proche')}</p>
        <h1 className="mt-1 text-[26px] font-extrabold leading-tight">{giftWhat(g, work)}</h1>
        {g.message && <blockquote className="mt-4 whitespace-pre-line break-words text-[15px] italic leading-relaxed text-sand">« {g.message} »</blockquote>}
        {mine ? (
          <div role="status">
            <p className="mt-6 font-bold text-green-text">Cadeau reçu, bonne séance !</p>
            <ButtonLink href={work ? `/oeuvre/${work.slug}` : '/catalogue?acces=premium'} size="lg" className="mt-4 w-full">{work ? 'Voir mon film' : t.pay.explore}</ButtonLink>
          </div>
        ) : closed ? <p role="alert" className="mt-6 font-semibold text-amber">{closed}</p>
          : s ? <ClaimForm code={g.code} /> : (
            <div className="mt-7 flex flex-col gap-2.5">
              <ButtonLink href={`/inscription?suite=${suite}`} size="lg">{t.gift.signup}</ButtonLink>
              <ButtonLink href={`/connexion?suite=${suite}`} variant="secondary">{t.gift.login}</ButtonLink>
              <p className="mt-1 text-[12.5px] text-taupe">{t.gift.signupNote}</p>
            </div>
          )}
        {!mine && !closed && <p className="mt-5 text-[12px] text-taupe">{g.kind === 'pass' ? 'Le pass commence quand vous le recevez.' : '30 jours pour commencer, puis 48 h pour regarder.'} À recevoir avant le {formatDay(g.expires_at)}.</p>}
        <p className="mt-5"><DemoPayment>Cadeau de démonstration</DemoPayment></p>
      </div>
    </section>
  );
}

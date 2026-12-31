import { Suspense } from 'react';
import { Gift } from 'lucide-react';
import type { Metadata } from 'next';
import { io } from 'next/cache';
import { giftShareText } from '@/domain/payment';
import { getWorksByIds } from '@/services/catalog';
import { requireUser } from '@/services/guards';
import { giftsGiven, giftWhat } from '@/services/payments';
import { Loading, PageTitle } from '@/ui/checkout';
import { ShareGift } from '@/ui/checkout-client';
import { formatDay } from '@/ui/format';
import { ButtonLink } from '@/ui/primitives';

export const metadata: Metadata = { title: 'Mes cadeaux' };

export default function GiftsPage() {
  return <div className="mx-auto max-w-[680px] px-5 pt-8 sm:px-10"><PageTitle title="Mes cadeaux" back={{ href: '/compte', label: 'Retour au compte' }} /><Suspense fallback={<Loading />}><Gifts /></Suspense></div>;
}

async function Gifts() {
  const s = await requireUser('/compte/cadeaux');
  const gifts = await giftsGiven(s.userId);
  const cta = <ButtonLink href="/offrir" className="mt-6"><Gift className="size-[18px]" aria-hidden="true" />Offrir un film</ButtonLink>;
  if (!gifts.length) return <div className="rounded-panel border border-line px-6 py-14 text-center"><p className="text-lg font-extrabold">Vous n’avez pas encore fait de cadeau</p>{cta}</div>;
  await io();
  const now = new Date();
  const works = await getWorksByIds(gifts.flatMap((g) => g.work_id ?? []));
  return (
    <>
      <ul className="flex flex-col gap-3">
        {gifts.map((g) => {
          const what = giftWhat(g, works.find((w) => w.id === g.work_id) ?? null);
          const waiting = !g.claimed_at && new Date(g.expires_at) > now;
          const path = `/cadeau/${g.code}`;
          return (
            <li key={g.id} className="rounded-panel border border-line bg-white/4 p-4">
              <b className="block text-[15px] first-letter:uppercase">{what}{g.recipient && ` pour ${g.recipient}`}</b>
              <p className="mt-1 text-[13px] text-sand">Offert le {formatDay(g.created_at)} · {g.claimed_at ? <span className="font-bold text-green-text">ouvert le {formatDay(g.claimed_at)}</span> : waiting ? `pas encore ouvert, valable jusqu’au ${formatDay(g.expires_at)}` : 'expiré'}</p>
              {waiting && <details className="mt-2"><summary className="cursor-pointer text-[13px] font-semibold text-amber">Renvoyer le lien</summary><ShareGift path={path} text={giftShareText({ giver: s.name, what, message: g.message, url: path })} /></details>}
            </li>
          );
        })}
      </ul>
      {cta}
    </>
  );
}

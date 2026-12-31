import Link from 'next/link';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { methodLabel } from '@/domain/markets';
import { formatMoney } from '@/domain/pricing';
import { getWorksByIds } from '@/services/catalog';
import { requireUser } from '@/services/guards';
import { listPayments, paymentLabel } from '@/services/payments';
import { DemoPayment, Loading, PageTitle } from '@/ui/checkout';
import { formatDay } from '@/ui/format';
import { ButtonLink } from '@/ui/primitives';

export const metadata: Metadata = { title: 'Mes paiements' };

export default function PaymentsPage() {
  return <div className="mx-auto max-w-[760px] px-5 pt-8 sm:px-10"><PageTitle title="Mes paiements" back={{ href: '/compte', label: 'Retour au compte' }} /><p className="mb-4"><DemoPayment>Paiements simulés, rien n’a été débité</DemoPayment></p><Suspense fallback={<Loading />}><Payments /></Suspense></div>;
}

async function Payments() {
  const s = await requireUser('/compte/paiements');
  const rows = await listPayments(s.userId);
  if (!rows.length) return <div className="rounded-panel border border-line px-6 py-14 text-center"><p className="text-lg font-extrabold">Aucun paiement</p><ButtonLink href="/premium" className="mt-6">Voir les formules</ButtonLink></div>;
  const works = await getWorksByIds(rows.flatMap((p) => p.work_id ?? []));
  return (
    <ul className="divide-y divide-line">
      {rows.map((p) => (
        <li key={p.id}>
          <Link href={`/paiement/${p.reference}`} className="flex items-center gap-4 py-4">
            <span className="min-w-0 flex-1"><b className="block text-[14.5px]">{paymentLabel(p, works.find((w) => w.id === p.work_id)?.title ?? null)}</b><span className="text-xs text-taupe">{formatDay(p.settled_at ?? p.created_at)}{p.method && ` · ${methodLabel(p.method)}`} · {p.reference}</span></span>
            <span className="text-right"><b className="block whitespace-nowrap">{formatMoney(p)}</b><span className={`text-xs font-bold ${p.status === 'succeeded' ? 'text-green-text' : 'text-danger-text'}`}>{p.status === 'succeeded' ? 'Confirmé' : 'Refusé'}</span></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

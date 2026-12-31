import { Suspense } from 'react';
import { Gift, Info, ReceiptText, Ticket, Wallet } from 'lucide-react';
import { methodLabel } from '@/domain/markets';
import { CURRENCIES, CURRENCY_IDS, formatMoney } from '@/domain/pricing';
import { COUNTRIES } from '@/data/reference';
import { getWorksByIds } from '@/services/catalog';
import { db, inList } from '@/services/db';
import { requireAdmin } from '@/services/guards';
import { latestPayments, paymentLabel, type PaymentRow } from '@/services/payments';
import { Kpi, PageHead, Panel, StatusPill, Table, fmtDateTime } from '@/ui/dashboard';
import { DemoNote } from '@/ui/primitives';

export const metadata = { title: 'Transactions' };
const LIMIT = 200;
const PILL = { pending: ['En attente', 'in_review'], succeeded: ['Confirmé', 'approved'], failed: ['Refusé', 'rejected'], cancelled: ['Annulé', 'draft'] } as const;

export default function TransactionsPage() {
  return <Suspense fallback={<div className="h-96 animate-pulse rounded-[16px] bg-white/5" />}><Transactions /></Suspense>;
}

async function Transactions() {
  await requireAdmin('/admin/transactions');
  const rows = await latestPayments(LIMIT);
  const [works, people] = await Promise.all([
    getWorksByIds(rows.flatMap((p) => p.work_id ?? [])),
    rows.length ? db.select<{ id: string; display_name: string }>('profiles', { id: inList([...new Set(rows.map((p) => p.user_id))]), select: 'id,display_name' }) : [],
  ]);
  const paid = rows.filter((p) => p.status === 'succeeded');
  const count = (...kinds: PaymentRow['kind'][]) => paid.filter((p) => kinds.includes(p.kind)).length;
  // Une ligne par monnaie : des montants de monnaies différentes ne s'additionnent pas.
  const byCurrency = CURRENCY_IDS.flatMap((currency) => {
    const mine = paid.filter((p) => p.currency === currency);
    const sum = (...kinds: PaymentRow['kind'][]) => formatMoney({ amount: Math.round(mine.filter((p) => kinds.includes(p.kind)).reduce((n, p) => n + p.amount, 0) * 100) / 100, currency });
    return mine.length ? [{ currency, subs: sum('subscription'), rentals: sum('rental'), gifts: sum('gift_pass', 'gift_rental'), total: sum('subscription', 'rental', 'gift_pass', 'gift_rental') }] : [];
  });
  return (
    <>
      <PageHead title="Transactions" sub={`${rows.length === LIMIT ? `${LIMIT} dernières` : rows.length} transaction(s) simulée(s)`} actions={<DemoNote><Info className="size-3" aria-hidden="true" /> Aucun paiement réel</DemoNote>} />
      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={<Wallet />} label="Paiements confirmés" value={paid.length} delta={`${new Set(paid.map((p) => p.country)).size} pays`} tone="neutral" />
        <Kpi icon={<ReceiptText />} label="Abonnements et pass" value={count('subscription')} tone="neutral" />
        <Kpi icon={<Ticket />} label="Locations" value={count('rental')} tone="neutral" />
        <Kpi icon={<Gift />} label="Cadeaux" value={count('gift_pass', 'gift_rental')} tone="neutral" />
      </div>
      {byCurrency.length > 0 && (
        <Panel className="mt-4 px-3 sm:px-3" title={<span className="px-2">Montants simulés par monnaie</span>}>
          <Table head={['Monnaie', 'Abonnements', 'Locations', 'Cadeaux', 'Total']}>
            {byCurrency.map((c) => <tr key={c.currency} className="tabular-nums"><td>{CURRENCIES[c.currency].name}</td><td className="nowrap text-sand">{c.subs}</td><td className="nowrap text-sand">{c.rentals}</td><td className="nowrap text-sand">{c.gifts}</td><td className="nowrap font-bold">{c.total}</td></tr>)}
          </Table>
        </Panel>
      )}
      <Panel className="mt-4 px-3 py-2 sm:px-3">
        {rows.length === 0 ? <p className="p-3 text-sm text-taupe">Aucune transaction.</p> : (
          <Table head={['Achat', 'Compte', 'Pays', 'Moyen', 'Montant', 'Statut', 'Date']}>
            {rows.map((p) => (
              <tr key={p.id}>
                <td><b className="block">{paymentLabel(p, works.find((w) => w.id === p.work_id)?.title ?? null)}</b><small className="text-taupe">{p.reference}</small></td>
                <td className="text-sand">{people.find((u) => u.id === p.user_id)?.display_name ?? '—'}</td>
                <td className="text-sand">{COUNTRIES[p.country].name}</td>
                <td className="text-sand">{methodLabel(p.method)}</td>
                <td className="nowrap font-bold">{formatMoney(p)}</td>
                <td><StatusPill status={PILL[p.status][1]} label={PILL[p.status][0]} /></td>
                <td className="nowrap text-taupe">{fmtDateTime(p.created_at)}</td>
              </tr>
            ))}
          </Table>
        )}
      </Panel>
    </>
  );
}

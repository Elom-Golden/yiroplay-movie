import { Suspense } from 'react';
import { Gift, Info, ReceiptText, Ticket, Wallet } from 'lucide-react';
import { METHODS } from '@/domain/payment';
import { formatMoney } from '@/domain/pricing';
import { getWorksByIds } from '@/services/catalog';
import { db, inList, optional } from '@/services/db';
import { requireAdmin } from '@/services/guards';
import { paymentLabel, type PaymentRow } from '@/services/payments';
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
  const rows = await optional(db.select<PaymentRow>('payments', { order: 'created_at.desc', limit: String(LIMIT) }), [], '0004_paiements.sql');
  const [works, people] = await Promise.all([
    getWorksByIds(rows.flatMap((p) => p.work_id ?? [])),
    rows.length ? db.select<{ id: string; display_name: string }>('profiles', { id: inList([...new Set(rows.map((p) => p.user_id))]), select: 'id,display_name' }) : [],
  ]);
  const paid = rows.filter((p) => p.status === 'succeeded');
  const total = (kinds: PaymentRow['kind'][]) => formatMoney({ amount: paid.filter((p) => kinds.includes(p.kind)).reduce((n, p) => n + p.amount, 0), currency: 'XOF' });
  return (
    <>
      <PageHead title="Transactions" sub={`${rows.length === LIMIT ? `${LIMIT} dernières` : rows.length} transaction(s) simulée(s)`} actions={<DemoNote><Info className="size-3" aria-hidden="true" /> Aucun paiement réel</DemoNote>} />
      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={<Wallet />} label="Total simulé" value={total(['subscription', 'rental', 'gift_pass', 'gift_rental'])} delta={`${paid.length} paiement(s) confirmé(s)`} tone="neutral" />
        <Kpi icon={<ReceiptText />} label="Abonnements et pass" value={total(['subscription'])} tone="neutral" />
        <Kpi icon={<Ticket />} label="Locations" value={total(['rental'])} tone="neutral" />
        <Kpi icon={<Gift />} label="Cadeaux" value={total(['gift_pass', 'gift_rental'])} tone="neutral" />
      </div>
      <Panel className="mt-4 px-3 py-2 sm:px-3">
        {rows.length === 0 ? <p className="p-3 text-sm text-taupe">Aucune transaction.</p> : (
          <Table head={['Achat', 'Compte', 'Moyen', 'Montant', 'Statut', 'Date']}>
            {rows.map((p) => (
              <tr key={p.id}>
                <td><b className="block">{paymentLabel(p, works.find((w) => w.id === p.work_id)?.title ?? null)}</b><small className="text-taupe">{p.reference}</small></td>
                <td className="text-sand">{people.find((u) => u.id === p.user_id)?.display_name ?? '—'}</td>
                <td className="text-sand">{p.method ? METHODS[p.method].label : '—'}</td>
                <td className="nowrap font-bold">{formatMoney({ amount: p.amount, currency: 'XOF' })}</td>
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

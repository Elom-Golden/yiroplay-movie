import type { Metadata } from 'next';
import { t } from '@/i18n/fr';
import { estimateBytes, formatBytes, QUALITIES } from '@/domain/data-budget';
import { PageTitle } from '@/ui/checkout';
import { BudgetPicker, MonthUsage } from '@/ui/data-budget-client';

export const metadata: Metadata = { title: 'Budget data' };

export default function DataPage() {
  return (
    <div className="mx-auto max-w-[680px] px-5 pt-8 sm:px-10">
      <PageTitle title={t.data.title} back={{ href: '/compte', label: 'Retour au compte' }} />
      <p className="mb-6 text-[14.5px] text-sand">{t.data.intro}</p>
      <MonthUsage />
      <div className="mt-6"><h2 className="mb-3 text-[15px] font-bold">{t.data.limit}</h2><BudgetPicker /></div>
      <div className="mt-8">
        <h2 className="mb-3 text-[15px] font-bold">Pour un film de 90 minutes</h2>
        <dl className="divide-y divide-line rounded-panel border border-line bg-white/4 px-4 text-[13.5px]">
          {QUALITIES.map((q) => <div key={q} className="flex justify-between py-2.5"><dt className="text-sand">{q}</dt><dd className="font-bold">environ {formatBytes(estimateBytes(5400, q))}</dd></div>)}
        </dl>
      </div>
      <p className="mt-5 text-[12px] leading-relaxed text-taupe">{t.data.estimateNote} {t.data.deviceNote}</p>
    </div>
  );
}

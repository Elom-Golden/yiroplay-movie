import Link from 'next/link';
import { Suspense } from 'react';
import { Bell, CircleCheck, Gift, Timer } from 'lucide-react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { io } from 'next/cache';
import { readAllNotices } from '@/app/achats';
import { t } from '@/i18n/fr';
import { listNotices } from '@/services/notifications';
import { readState } from '@/services/session';
import { Loading, PageTitle } from '@/ui/checkout';
import { Submit } from '@/ui/checkout-client';
import { formatAgo } from '@/ui/format';
import { cn } from '@/ui/primitives';

export const metadata: Metadata = { title: 'Notifications' };
const ICON = { payment: CircleCheck, gift: Gift, reminder: Timer } as const;

export default function NoticesPage() {
  return (
    <div className="mx-auto max-w-[680px] px-5 pt-8 sm:px-10">
      <PageTitle title={t.notices.title} back={{ href: '/compte', label: 'Retour au compte' }} />
      <Suspense fallback={<Loading />}><List /></Suspense>
      <p className="mt-6 text-[12px] text-taupe">{t.notices.note}</p>
    </div>
  );
}

async function List() {
  if (!(await readState())) redirect('/connexion?suite=/notifications');
  const items = await listNotices();
  await io();
  const now = new Date();
  if (!items.length) return <div className="rounded-panel border border-line px-6 py-14 text-center"><Bell className="mx-auto size-10 text-amber" aria-hidden="true" /><p className="mt-4 text-lg font-extrabold">{t.notices.none}</p><p className="mt-1.5 text-sm text-sand">{t.notices.noneHint}</p></div>;
  return (
    <>
      {items.some((n) => !n.read) && <form action={readAllNotices} className="mb-1 text-right"><Submit variant="ghost" size="sm" className="text-amber">{t.notices.readAll}</Submit></form>}
      <ul className="divide-y divide-line">
        {items.map((n) => {
          const Icon = ICON[n.kind];
          return (
            <li key={n.key}>
              <Link href={n.href} className="flex gap-4 rounded-field py-4 hover:bg-white/4 sm:px-2">
                <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-full border', n.read ? 'border-line-2 text-sand' : 'border-amber/50 text-amber')}><Icon className="size-[18px]" aria-hidden="true" /></span>
                <span className="min-w-0 flex-1"><b className="block text-[14.5px]">{n.title}</b><span className="block break-words text-[13px] text-sand">{n.body}</span><span className="text-[11.5px] text-taupe">{formatAgo(n.at, now)}</span></span>
                {!n.read && <span className="mt-2 size-2.5 shrink-0 rounded-full bg-ember"><span className="sr-only">Non lue</span></span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}

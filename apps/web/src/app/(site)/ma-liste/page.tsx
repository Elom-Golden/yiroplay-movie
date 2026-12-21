import { Suspense } from 'react';
import { Bookmark } from 'lucide-react';
import type { Metadata } from 'next';
import { getWorksByIds } from '@/services/catalog';
import { readState } from '@/services/session';
import { PosterCard } from '@/ui/cards';
import { ButtonLink } from '@/ui/primitives';
import { t } from '@/i18n/fr';

export const metadata: Metadata = { title: 'Ma liste' };

export default function MyListPage() {
  return (
    <div className="px-5 pt-8 sm:px-10 lg:px-16">
      <h1 className="text-[30px] font-extrabold sm:text-[38px]">{t.myList.title}</h1>
      <Suspense fallback={<div className="mt-6 h-64 animate-pulse rounded-panel bg-white/5" />}>
        <MyList />
      </Suspense>
    </div>
  );
}

async function MyList() {
  const s = await readState();
  if (!s) {
    return <Empty title="Connectez-vous pour retrouver votre liste" cta={{ href: '/connexion?suite=/ma-liste', label: 'Se connecter' }} />;
  }
  const works = await getWorksByIds(s.list);
  if (!works.length) return <Empty title={t.myList.empty} hint={t.myList.emptyHint} cta={{ href: '/catalogue', label: t.myList.explore }} />;
  return (
    <>
      <p className="mt-1 text-[13px] text-taupe">{works.length} œuvre{works.length > 1 ? 's' : ''} à regarder plus tard</p>
      <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-3 sm:grid-cols-[repeat(auto-fill,minmax(176px,1fr))] sm:gap-4">
        {works.map((w) => <div key={w.id} className="[&>a]:w-full"><PosterCard work={w} /></div>)}
      </div>
    </>
  );
}

function Empty({ title, hint, cta }: { title: string; hint?: string; cta: { href: string; label: string } }) {
  return (
    <div className="relative mt-6 overflow-hidden rounded-panel border border-line px-6 py-16 text-center">
      <div className="motif absolute inset-0 opacity-[.05]" aria-hidden="true" />
      <Bookmark className="relative mx-auto size-11 text-amber" aria-hidden="true" />
      <p className="relative mt-4 text-xl font-extrabold">{title}</p>
      {hint && <p className="relative mt-1.5 text-sand">{hint}</p>}
      <ButtonLink href={cta.href} className="relative mt-6">{cta.label}</ButtonLink>
    </div>
  );
}

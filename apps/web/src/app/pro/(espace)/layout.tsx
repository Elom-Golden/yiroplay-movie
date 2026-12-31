import { Suspense } from 'react';
import type { Metadata } from 'next';
import { readState } from '@/services/session';
import { db, eq } from '@/services/db';
import { DashboardShell, UserCard, initialsOf } from '@/ui/dashboard';
import { DashNav, DashNavView, type NavItem } from '@/ui/dashboard-client';

export const metadata: Metadata = { title: { template: '%s · Espace producteur', default: 'Espace producteur' } };

const NAV: NavItem[] = [
  { href: '/pro', label: 'Tableau de bord', icon: 'LayoutDashboard', exact: true },
  { href: '/pro/oeuvres', label: 'Mes productions', icon: 'Film' },
  { href: '/pro/oeuvres/nouvelle', label: 'Soumettre une œuvre', icon: 'CloudUpload' },
  { href: '/pro/statistiques', label: 'Statistiques et revenus', icon: 'ChartColumn' },
  { href: '/pro/demande', label: 'Carte de la demande', icon: 'MapPinned' },
];

/** Le contrôle d'accès est fait dans chaque page (requireProducer) ; le cadre n'affiche que la navigation. */
export default function ProLayout({ children }: LayoutProps<'/pro'>) {
  return (
    <DashboardShell kind="pro" nav={<Suspense fallback={<DashNavView items={NAV} path={null} />}><DashNav items={NAV} /></Suspense>} user={<Suspense fallback={<span className="size-8 rounded-full bg-white/8" />}><ProUser /></Suspense>}>
      {children}
    </DashboardShell>
  );
}

async function ProUser() {
  const s = await readState();
  if (!s) return null;
  const producer = s.producerId ? await db.one<{ name: string; city: string }>('producers', { id: eq(s.producerId), select: 'name,city' }) : null;
  const name = producer?.name ?? s.name;
  return <UserCard kind="pro" name={name} subtitle={`Producteur${producer?.city ? ` · ${producer.city}` : ''}`} initials={initialsOf(name)} />;
}

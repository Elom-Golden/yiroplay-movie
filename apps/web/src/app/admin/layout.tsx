import { Suspense } from 'react';
import type { Metadata } from 'next';
import { db, inList, eq } from '@/services/db';
import { readState } from '@/services/session';
import { DashboardShell, UserCard, initialsOf } from '@/ui/dashboard';
import { DashNav, DashNavView, type NavItem } from '@/ui/dashboard-client';

export const metadata: Metadata = { title: { template: '%s · Administration', default: 'Administration' } };

const NAV: NavItem[] = [
  { href: '/admin', label: 'Tableau de bord', icon: 'LayoutDashboard', exact: true },
  { href: '/admin/validation', label: 'Validation', icon: 'FolderOpen' },
  { href: '/admin/catalogue', label: 'Catalogue', icon: 'Film' },
  { href: '/admin/producteurs', label: 'Producteurs', icon: 'Clapperboard' },
  { href: '/admin/tarifs', label: 'Tarifs', icon: 'Tags' },
  { href: '/admin/publicite', label: 'Publicité', icon: 'Megaphone' },
  { href: '/admin/pays', label: 'Pays et diffusion', icon: 'Globe' },
  { href: '/admin/taxonomie', label: 'Genres et langues', icon: 'Languages' },
  { href: '/admin/demande', label: 'Carte de la demande', icon: 'MapPinned' },
  { href: '/admin/transactions', label: 'Transactions', icon: 'ReceiptText' },
  { href: '/admin/utilisateurs', label: 'Utilisateurs', icon: 'Users' },
  { href: '/admin/parametres', label: 'Paramètres et démo', icon: 'SlidersHorizontal' },
];

/** Le contrôle d'accès est fait dans chaque page (requireAdmin). */
export default function AdminLayout({ children }: LayoutProps<'/admin'>) {
  return (
    <DashboardShell kind="admin" nav={<Suspense fallback={<DashNavView items={NAV} path={null} />}><Nav /></Suspense>} user={<Suspense fallback={<span className="size-8 rounded-full bg-white/8" />}><AdminUser /></Suspense>}>
      {children}
    </DashboardShell>
  );
}

async function Nav() {
  const s = await readState();
  if (s?.role !== 'admin') return <DashNav items={NAV} />;
  const [queue, producers] = await Promise.all([
    db.count('productions', { status: inList(['submitted', 'in_review']) }),
    db.count('producers', { status: eq('pending') }),
  ]);
  return <DashNav items={NAV.map((i) => (i.href === '/admin/validation' ? { ...i, count: queue } : i.href === '/admin/producteurs' ? { ...i, count: producers } : i))} />;
}

async function AdminUser() {
  const s = await readState();
  if (!s) return null;
  return <UserCard kind="admin" name={s.name} subtitle="Administrateur" initials={initialsOf(s.name)} />;
}

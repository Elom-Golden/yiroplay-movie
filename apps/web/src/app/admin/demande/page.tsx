import { Suspense } from 'react';
import { listWorks } from '@/services/catalog';
import { requireAdmin } from '@/services/guards';
import { DemandReport } from '@/ui/demand';

export const metadata = { title: 'Carte de la demande' };

export default function AdminDemandPage() {
  return <Suspense fallback={<div className="h-[640px] animate-pulse rounded-[16px] bg-white/5" />}><Demand /></Suspense>;
}

async function Demand() {
  await requireAdmin('/admin/demande');
  return <DemandReport works={await listWorks()} scope="admin" />;
}

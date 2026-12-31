import { Suspense } from 'react';
import { listWorks } from '@/services/catalog';
import { requireProducer } from '@/services/guards';
import { DemandReport } from '@/ui/demand';

export const metadata = { title: 'Carte de la demande' };

export default function ProducerDemandPage() {
  return <Suspense fallback={<div className="h-[640px] animate-pulse rounded-[16px] bg-white/5" />}><Demand /></Suspense>;
}

async function Demand() {
  const { producer } = await requireProducer('/pro/demande');
  return <DemandReport works={(await listWorks()).filter((w) => w.producerId === producer.id)} scope="pro" />;
}

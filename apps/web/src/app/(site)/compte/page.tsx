import Link from 'next/link';
import { Suspense } from 'react';
import { ChevronRight, Clapperboard, Cloud, Crown, History, Languages, LogOut, Settings, ShieldCheck, Ticket } from 'lucide-react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { io } from 'next/cache';
import { readState, subscriptionOf } from '@/services/session';
import { PLANS } from '@/domain/pricing';
import { logout } from '@/app/actions';
import { Badge } from '@/ui/primitives';

export const metadata: Metadata = { title: 'Mon compte' };

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-[760px] px-5 pt-8 sm:px-10">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-panel bg-white/5" />}>
        <Account />
      </Suspense>
    </div>
  );
}

async function Account() {
  const s = await readState();
  if (!s) redirect('/connexion?suite=/compte');
  await io();
  const sub = subscriptionOf(s);
  const initials = s.name.split(/\s+/).map((x) => x[0]).join('').slice(0, 2).toUpperCase();
  const rows: [typeof Crown, string, string, string][] = [
    [Crown, 'Mon abonnement', sub ? `Premium ${PLANS[sub.plan].label.toLowerCase()} · jusqu’au ${new Date(sub.endsAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}` : 'Compte gratuit · passer à Premium', '/premium'],
    [Ticket, 'Mes locations', `${s.rentals.length} location${s.rentals.length > 1 ? 's' : ''}`, '/compte/locations'],
    [History, 'Historique', 'Reprendre et revoir', '/compte/historique'],
    [Languages, 'Langues', 'Interface : français · audio préféré : VO', '/compte'],
    [Settings, 'Lecture et données', 'Qualité automatique', '/compte'],
    [ShieldCheck, 'Confidentialité', 'Démonstration : aucune donnée réelle', '/compte'],
    s.role === 'admin' ? [ShieldCheck, 'Administration', 'Validation, catalogue, producteurs', '/admin']
      : s.role === 'producer' ? [Clapperboard, 'Espace producteur', 'Mes productions, statistiques et revenus', '/pro']
      : [Clapperboard, 'Devenir producteur', s.producerId ? 'Suivre ma demande' : 'Publier vos œuvres sur Yiroplay Movie', '/pro/candidature'],
  ];
  return (
    <>
      <div className="flex items-center gap-4">
        <span className="flex size-16 items-center justify-center rounded-full bg-[linear-gradient(135deg,#FF9A3D,#6B1F3A)] text-xl font-extrabold">{initials}</span>
        <div><h1 className="text-2xl font-extrabold">{s.name}</h1><p className="text-[13px] text-taupe">{s.email}</p></div>
      </div>
      <p className="mt-4 flex items-center gap-2 text-[12.5px] text-sand"><Cloud className="size-4 text-green-text" aria-hidden="true" />{s.isDemo ? 'Compte de démonstration partagé : Ma liste et la progression sont les mêmes sur tous les appareils.' : 'Ma liste, la progression et les réactions vous suivent sur tous vos appareils.'}</p>
      {sub && <div className="mt-5 flex items-center gap-3 rounded-panel border border-green/35 bg-[linear-gradient(90deg,rgba(58,170,53,.16),rgba(58,170,53,.04))] px-4 py-3.5"><Badge className="bg-green text-ink">Premium</Badge><span className="text-[13px] text-sand">Sans publicité · HD · Exclusivités · −20 % sur les locations</span></div>}
      <ul className="mt-4 divide-y divide-line">
        {rows.map(([Icon, label, sub2, href]) => (
          <li key={label}><Link href={href} className="flex items-center gap-4 py-4"><Icon className="size-5 text-sand" aria-hidden="true" /><span className="flex-1"><b className="block text-[15px] font-semibold">{label}</b><span className="text-xs text-taupe">{sub2}</span></span><ChevronRight className="size-4 text-taupe" /></Link></li>
        ))}
      </ul>
      <form action={logout} className="mt-2"><button className="flex items-center gap-3 py-4 text-[15px] font-semibold text-danger-text"><LogOut className="size-5" /> Se déconnecter</button></form>
    </>
  );
}

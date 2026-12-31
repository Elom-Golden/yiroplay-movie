import { Suspense } from 'react';
import { Crown } from 'lucide-react';
import { planName } from '@/domain/pricing';
import { db } from '@/services/db';
import { requireAdmin } from '@/services/guards';
import { isPremium } from '@/domain/access';
import { subscriptionOf, type ProfileRow } from '@/services/session';
import { PageHead, Panel, StatusPill, Table, fmtDate, initialsOf } from '@/ui/dashboard';

export const metadata = { title: 'Utilisateurs' };

const ROLE = { viewer: 'Spectateur', producer: 'Producteur', admin: 'Administrateur' } as const;

export default function UsersPage() {
  return <Suspense fallback={<div className="h-96 animate-pulse rounded-[16px] bg-white/5" />}><Users /></Suspense>;
}

async function Users() {
  await requireAdmin('/admin/utilisateurs');
  const users = await db.select<ProfileRow>('profiles', { order: 'is_demo.desc,created_at.desc' });
  const now = new Date();
  const active = (u: ProfileRow) => isPremium(subscriptionOf({ userId: u.id, plan: u.plan, planStartedAt: u.plan_started_at, planEndsAt: u.plan_ends_at ?? null }, now), now);
  const created = users.filter((u) => !u.is_demo).length;
  return (
    <>
      <PageHead title="Utilisateurs" sub={`${users.length} comptes · ${created} créé(s) pendant la démonstration`} />
      <Panel className="px-3 py-2 sm:px-3">
        <Table head={['Compte', 'Rôle', 'Formule', 'Origine', 'Créé le']}>
          {users.map((u) => (
            <tr key={u.id}>
              <td><div className="flex items-center gap-3"><span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#FF9A3D,#6B1F3A)] text-[11px] font-extrabold">{initialsOf(u.display_name)}</span><span><b className="block">{u.display_name}</b><small className="text-taupe">{u.email}</small></span></div></td>
              <td>{ROLE[u.role]}</td>
              <td>{u.plan && active(u) ? <span className="inline-flex items-center gap-1 font-semibold text-green-text"><Crown className="size-3.5" />{planName(u.plan)}</span> : <span className="text-taupe">Gratuit</span>}</td>
              <td>{u.is_demo ? <StatusPill status="draft" label={u.demo_key ? 'Compte de démo' : 'Données de démo'} /> : <StatusPill status="submitted" label="Créé sur la démo" />}</td>
              <td className="nowrap text-taupe">{fmtDate(u.created_at)}</td>
            </tr>
          ))}
        </Table>
      </Panel>
      <p className="mt-3 text-[12px] text-taupe">Les adresses sont fictives. Les comptes créés pendant la démonstration sont supprimés à la réinitialisation.</p>
    </>
  );
}

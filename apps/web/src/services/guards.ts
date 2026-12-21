/**
 * Contrôles d'accès par rôle — appliqués CÔTÉ SERVEUR dans chaque page protégée
 * ET dans chaque action (une Server Action est joignable par requête POST directe).
 */
import 'server-only';
import { redirect } from 'next/navigation';
import { db, eq } from './db';
import { readState, type DemoState } from './session';

export interface ProducerRow {
  id: string;
  name: string;
  city: string;
  country: string;
  bio: string;
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  reason: string | null;
  applicant_id: string | null;
  created_at: string;
  reviewed_at: string | null;
}

export async function requireUser(next = '/'): Promise<DemoState> {
  const s = await readState();
  if (!s) redirect(`/connexion?suite=${encodeURIComponent(next)}`);
  return s;
}

export async function requireAdmin(next = '/admin'): Promise<DemoState> {
  const s = await requireUser(next);
  if (s.role !== 'admin') redirect('/');
  return s;
}

/** Producteur validé par l'administration (Q23). Sinon : vers la candidature. */
export async function requireProducer(next = '/pro'): Promise<{ state: DemoState; producer: ProducerRow }> {
  const s = await requireUser(next);
  if (s.role === 'admin') redirect('/admin');
  if (s.role !== 'producer' || !s.producerId) redirect('/pro/candidature');
  const producer = await db.one<ProducerRow>('producers', { id: eq(s.producerId) });
  if (!producer || producer.status !== 'approved') redirect('/pro/candidature');
  return { state: s, producer };
}

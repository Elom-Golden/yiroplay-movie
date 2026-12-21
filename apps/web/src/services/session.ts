/**
 * Session de DÉMONSTRATION et état personnel du spectateur.
 *
 * Implémentation provisoire : un cookie par navigateur (aucune donnée sensible, aucun mot de passe réel).
 * Elle sera remplacée par Supabase (authentification + base partagée multi-appareils, Q34)
 * en conservant les mêmes fonctions exportées.
 */
import 'server-only';
import { cookies } from 'next/headers';
import { io } from 'next/cache';
import { z } from 'zod';
import type { CountryCode, PlanId, Rental, Role, Subscription } from '@/domain/types';
import { addDays } from '@/domain/pricing';
import type { Viewer } from '@/domain/access';
import { SIMULATED_COUNTRIES } from '@/data/reference';

export const SESSION_COOKIE = 'yp_demo';
export const COUNTRY_COOKIE = 'yp_country';

const StateSchema = z.object({
  userId: z.string(),
  role: z.enum(['viewer', 'producer', 'admin']),
  name: z.string().max(40),
  email: z.string().max(80),
  plan: z.enum(['week', 'month', 'year']).nullable().default(null),
  planStartedAt: z.string().nullable().default(null),
  list: z.array(z.string()).max(60).default([]),
  rentals: z.array(z.object({ id: z.string(), workId: z.string(), rentedAt: z.string(), firstPlayedAt: z.string().optional(), paid: z.number(), discountPct: z.number() })).max(30).default([]),
  progress: z.record(z.string(), z.number()).default({}),
  reactions: z.record(z.string(), z.enum(['like', 'love'])).default({}),
});
export type DemoState = z.infer<typeof StateSchema>;

/** Les quatre comptes de démonstration (Q35). */
export const DEMO_ACCOUNTS: Record<'free' | 'premium' | 'producer' | 'admin', Omit<DemoState, 'list' | 'rentals' | 'progress' | 'reactions'> & { label: string; description: string }> = {
  free: { userId: 'demo-free', role: 'viewer', name: 'Kofi B.', email: 'spectateur@demo.yiroplay', plan: null, planStartedAt: null, label: 'Spectateur gratuit', description: 'Contenus gratuits avec publicité, Ma liste, location' },
  premium: { userId: 'demo-premium', role: 'viewer', name: 'Akossiwa D.', email: 'premium@demo.yiroplay', plan: 'month', planStartedAt: null, label: 'Spectateur Premium', description: 'Sans publicité, catalogue Premium, −20 % sur les locations' },
  producer: { userId: 'demo-producer', role: 'producer', name: 'Lagune Films', email: 'producteur@demo.yiroplay', plan: null, planStartedAt: null, label: 'Producteur', description: 'Espace producteur : soumissions, statistiques, revenus estimés' },
  admin: { userId: 'demo-admin', role: 'admin', name: 'Admin démo', email: 'admin@demo.yiroplay', plan: null, planStartedAt: null, label: 'Administrateur', description: 'Validation, catalogue, offre commerciale, publicité' },
};

export async function readState(): Promise<DemoState | null> {
  const raw = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  try {
    const parsed = StateSchema.safeParse(JSON.parse(Buffer.from(raw, 'base64url').toString('utf8')));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function writeState(state: DemoState | null): Promise<void> {
  const jar = await cookies();
  if (!state) {
    jar.delete(SESSION_COOKIE);
    return;
  }
  jar.set(SESSION_COOKIE, Buffer.from(JSON.stringify(state)).toString('base64url'), {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 30,
  });
}

export async function readCountry(): Promise<CountryCode> {
  const c = (await cookies()).get(COUNTRY_COOKIE)?.value as CountryCode | undefined;
  return c && SIMULATED_COUNTRIES.includes(c) ? c : 'TG';
}

export function subscriptionOf(s: DemoState, now = new Date()): Subscription | null {
  if (!s.plan) return null;
  const startedAt = s.planStartedAt ?? addDays(now, -3).toISOString();
  const days = s.plan === 'week' ? 7 : s.plan === 'month' ? 30 : 365;
  return { userId: s.userId, plan: s.plan as PlanId, startedAt, endsAt: addDays(startedAt, days).toISOString() };
}

export function rentalsOf(s: DemoState): Rental[] {
  return s.rentals.map((r) => ({
    id: r.id, userId: s.userId, workId: r.workId, rentedAt: r.rentedAt, firstPlayedAt: r.firstPlayedAt,
    terms: { price: { amount: r.paid, currency: 'XOF' }, startWindowDays: 30, accessHours: 48, premiumDiscountPct: r.discountPct },
    pricePaid: { amount: r.paid, currency: 'XOF' },
  }));
}

/** Vue « domaine » du spectateur courant, utilisée par les règles d'accès. */
export async function currentViewer(): Promise<{ viewer: Viewer; state: DemoState | null; role: Role | null }> {
  const [state, country] = await Promise.all([readState(), readCountry()]);
  await io();
  return {
    state,
    role: state?.role ?? null,
    viewer: { userId: state?.userId ?? null, subscription: state ? subscriptionOf(state) : null, rentals: state ? rentalsOf(state) : [], country },
  };
}

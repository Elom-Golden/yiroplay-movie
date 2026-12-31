/**
 * Session de DÉMONSTRATION et état personnel du spectateur (lot 2 : base partagée Supabase, Q34).
 *
 * - Le navigateur ne conserve qu'un cookie SIGNÉ (HMAC-SHA256) contenant l'identifiant du compte.
 *   Le rôle, la formule et l'état personnel sont relus en base à chaque requête : on ne peut pas
 *   se fabriquer un rôle en modifiant le cookie.
 * - L'état (Ma liste, progression, réactions, locations) est stocké en base : il suit le compte
 *   d'un appareil à l'autre.
 */
import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { io } from 'next/cache';
import type { Currency, MarketCode, PlanId, Rental, Role, Subscription } from '@/domain/types';
import { addDays, PLANS } from '@/domain/pricing';
import type { Viewer } from '@/domain/access';
import { HOME_MARKET, isOpen, MARKETS } from '@/domain/markets';
import { db, eq } from './db';
import { getSettings, marketOf, type Market } from './settings';
import { decodeSession, encodeSession, SESSION_MAX_AGE } from './session-token';

export const SESSION_COOKIE = 'yp_session';
export const LEGACY_COOKIE = 'yp_demo';
export const COUNTRY_COOKIE = 'yp_country';

export type DemoKey = 'free' | 'premium' | 'producer' | 'admin';

/** Les quatre comptes de démonstration (Q35) — identifiants fixes, créés par reset_demo(). */
export const DEMO_ACCOUNTS: Record<DemoKey, { userId: string; role: Role; name: string; label: string; description: string }> = {
  free: { userId: '00000000-0000-4000-8000-000000000001', role: 'viewer', name: 'Kofi B.', label: 'Spectateur gratuit', description: 'Contenus gratuits avec publicité, Ma liste, location' },
  premium: { userId: '00000000-0000-4000-8000-000000000002', role: 'viewer', name: 'Akossiwa D.', label: 'Spectateur Premium', description: 'Sans publicité, catalogue Premium, −20 % sur les locations' },
  producer: { userId: '00000000-0000-4000-8000-000000000003', role: 'producer', name: 'Lagune Films', label: 'Producteur', description: 'Espace producteur : soumissions, suivi, statistiques et revenus estimés' },
  admin: { userId: '00000000-0000-4000-8000-000000000004', role: 'admin', name: 'Admin démo', label: 'Administrateur', description: 'Validation des œuvres et des producteurs, catalogue, réinitialisation' },
};

export interface ProfileRow {
  id: string;
  role: Role;
  display_name: string;
  email: string;
  demo_key: DemoKey | null;
  is_demo: boolean;
  plan: PlanId | null;
  plan_started_at: string | null;
  /** Absent tant que la migration 0004 n'est pas appliquée. */
  plan_ends_at?: string | null;
  producer_id: string | null;
  created_at: string;
}

interface RentalRow { id: string; work_id: string; rented_at: string; first_played_at: string | null; price_paid: number; discount_pct: number; /** Absente avant la migration 0005 (tout était en FCFA). */ currency?: Currency }

export interface DemoState {
  userId: string;
  role: Role;
  name: string;
  email: string;
  isDemo: boolean;
  producerId: string | null;
  plan: PlanId | null;
  planStartedAt: string | null;
  planEndsAt: string | null;
  list: string[];
  rentals: RentalRow[];
  progress: Record<string, number>;
  reactions: Record<string, 'like' | 'love'>;
}

// ------------------------------------------------------------------ cookie signé (src/services/session-token.ts)
export async function startSession(userId: string): Promise<void> {
  const jar = await cookies();
  jar.delete(LEGACY_COOKIE);
  jar.set(SESSION_COOKIE, encodeSession(userId), { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: SESSION_MAX_AGE });
}

export async function endSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  jar.delete(LEGACY_COOKIE);
}

export async function sessionUserId(): Promise<string | null> {
  const raw = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  await io(); // l'expiration est vérifiée avec l'heure de la requête
  return decodeSession(raw);
}

// ------------------------------------------------------------------ lecture de l'état (une seule fois par requête)
async function loadState(userId: string): Promise<DemoState | null> {
  const [profile, list, progress, reactions, rentals] = await Promise.all([
    db.one<ProfileRow>('profiles', { id: eq(userId) }),
    db.select<{ work_id: string }>('my_list', { user_id: eq(userId), select: 'work_id', order: 'added_at.desc' }),
    db.select<{ work_id: string; pct: number }>('progress', { user_id: eq(userId), select: 'work_id,pct', order: 'updated_at.desc' }),
    db.select<{ work_id: string; reaction: 'like' | 'love' }>('reactions', { user_id: eq(userId), select: 'work_id,reaction' }),
    db.select<RentalRow>('rentals', { user_id: eq(userId), order: 'rented_at.desc' }),
  ]);
  if (!profile) return null; // compte supprimé (réinitialisation de la démo)
  return {
    userId, role: profile.role, name: profile.display_name, email: profile.email, isDemo: profile.is_demo,
    producerId: profile.producer_id, plan: profile.plan, planStartedAt: profile.plan_started_at, planEndsAt: profile.plan_ends_at ?? null,
    list: list.map((r) => r.work_id),
    progress: Object.fromEntries(progress.map((r) => [r.work_id, r.pct])),
    reactions: Object.fromEntries(reactions.map((r) => [r.work_id, r.reaction])),
    rentals,
  };
}

/** État du compte connecté, ou null. Mémorisé pour la durée de la requête (plusieurs composants l'utilisent). */
export const readState = cache(async (): Promise<DemoState | null> => {
  const userId = await sessionUserId();
  return userId ? loadState(userId) : null;
});

/** Pays simulé ; un pays fermé par l'administration ramène au pays de lancement. */
export async function readCountry(): Promise<MarketCode> {
  const c = (await cookies()).get(COUNTRY_COOKIE)?.value as MarketCode | undefined;
  return c && Object.hasOwn(MARKETS, c) && isOpen((await getSettings()).markets, c) ? c : HOME_MARKET;
}

export function subscriptionOf(s: Pick<DemoState, 'userId' | 'plan' | 'planStartedAt' | 'planEndsAt'>, now = new Date()): Subscription | null {
  if (!s.plan) return null;
  const startedAt = s.planStartedAt ?? now.toISOString();
  return { userId: s.userId, plan: s.plan, startedAt, endsAt: s.planEndsAt ?? addDays(startedAt, PLANS[s.plan].durationDays).toISOString() };
}

export function rentalsOf(s: DemoState): Rental[] {
  return s.rentals.map((r) => ({
    id: r.id, userId: s.userId, workId: r.work_id, rentedAt: r.rented_at, firstPlayedAt: r.first_played_at ?? undefined,
    terms: { price: { amount: r.price_paid, currency: r.currency ?? 'XOF' }, startWindowDays: 30, accessHours: 48, premiumDiscountPct: r.discount_pct },
    pricePaid: { amount: r.price_paid, currency: r.currency ?? 'XOF' },
  }));
}

/** Vue « domaine » du spectateur courant, utilisée par les règles d'accès. */
export async function currentViewer(): Promise<{ viewer: Viewer; state: DemoState | null; role: Role | null; market: Market }> {
  const [state, country] = await Promise.all([readState(), readCountry()]);
  const market = await marketOf(country);
  await io();
  return {
    state,
    market,
    role: state?.role ?? null,
    viewer: { userId: state?.userId ?? null, subscription: state ? subscriptionOf(state) : null, rentals: state ? rentalsOf(state) : [], country },
  };
}

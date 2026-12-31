/**
 * Limitation des tentatives (connexion, inscription, cadeaux). SERVEUR UNIQUEMENT.
 * La base ne reçoit qu'une empreinte (HMAC) de l'adresse IP ou de l'e-mail.
 */
import 'server-only';
import { createHmac } from 'node:crypto';
import { headers } from 'next/headers';
import { db, eq, optional } from './db';

const digest = (v: string) => createHmac('sha256', process.env.SESSION_SECRET ?? process.env.SUPABASE_JWT_SECRET ?? 'dev').update(`limite:${v}`).digest('base64url');

/** Adresse du visiteur : « x-real-ip » est écrit par Vercel, le visiteur ne peut pas le choisir. */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',')[0].trim() ?? 'inconnue';
}

/** true : autorisé. Compte la tentative. Sans la migration 0004, tout est autorisé. */
export function allow(scope: string, who: string, max: number, windowSec: number): Promise<boolean> {
  return optional(db.rpc<boolean>('hit_rate_limit', { p_key: `${scope}:${digest(who)}`, p_max: max, p_window_sec: windowSec }), true, '0004_paiements.sql');
}

export async function forget(scope: string, who: string): Promise<void> {
  await optional(db.remove('rate_limits', { key: eq(`${scope}:${digest(who)}`) }), null, '0004_paiements.sql');
}

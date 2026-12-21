/**
 * Jeton de session signé (HMAC-SHA256) : « <id du compte>.<émission base 36>.<signature> ».
 * Module pur (sans Next.js) pour être testé ; utilisé uniquement côté serveur.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';

export const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 jours, en secondes

function secret(): string {
  const s = process.env.SESSION_SECRET ?? process.env.SUPABASE_JWT_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV === 'production') throw new Error('SESSION_SECRET manquant (32 caractères minimum).');
  return 'dev-only-secret-not-for-production-use-0000';
}

const sign = (payload: string) => createHmac('sha256', secret()).update(payload).digest('base64url');

export function encodeSession(userId: string, issuedAt = Date.now()): string {
  const payload = `${userId}.${issuedAt.toString(36)}`;
  return `${payload}.${sign(payload)}`;
}

/** Renvoie l'identifiant si la signature est valide et la session non expirée, sinon null. */
export function decodeSession(raw: string | undefined, now = Date.now()): string | null {
  if (!raw) return null;
  const parts = raw.split('.');
  if (parts.length !== 3) return null;
  const [userId, iat, sig] = parts;
  const expected = Buffer.from(sign(`${userId}.${iat}`));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  const issued = parseInt(iat, 36);
  if (!Number.isFinite(issued) || issued > now + 60_000 || now - issued > SESSION_MAX_AGE * 1000) return null;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(userId) ? userId : null;
}

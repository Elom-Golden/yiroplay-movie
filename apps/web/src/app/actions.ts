'use server';
/**
 * Actions serveur de l'espace spectateur. Chaque action valide ses entrées (Zod)
 * et vérifie la session, car une Server Action est accessible par requête POST directe.
 */
import { redirect } from 'next/navigation';
import { refresh } from 'next/cache';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { COUNTRY_COOKIE, DEMO_ACCOUNTS, endSession, readState, startSession, type DemoState, type ProfileRow } from '@/services/session';
import { auth, db, DbError, eq } from '@/services/db';
import { allow, clientIp, forget } from '@/services/rate-limit';
import { SIMULATED_COUNTRIES } from '@/data/reference';
import type { CountryCode } from '@/domain/types';

const HOME_BY_ROLE = { viewer: '/', producer: '/pro', admin: '/admin' } as const;

function safeNext(next: unknown, fallback: string): string {
  // « \ » compris : les navigateurs lisent « /\site » comme « //site », une adresse extérieure.
  return typeof next === 'string' && /^\/(?![/\\])[^\\\u0000-\u001f]*$/.test(next) ? next : fallback;
}

// ------------------------------------------------------------------ connexion
export async function loginDemo(formData: FormData) {
  const key = z.enum(['free', 'premium', 'producer', 'admin']).parse(formData.get('account'));
  const a = DEMO_ACCOUNTS[key];
  await startSession(a.userId);
  redirect(safeNext(formData.get('next'), HOME_BY_ROLE[a.role]));
}

export interface LoginResult { error: string; email: string }

/** Connexion d'un compte créé pendant la démonstration : le même compte depuis n'importe quel appareil (Q34). */
export async function loginWithPassword(_prev: LoginResult | null, formData: FormData): Promise<LoginResult> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase().slice(0, 80);
  const password = String(formData.get('password') ?? '').slice(0, 72);
  if (!email || !password) return { error: 'Saisissez votre adresse e-mail et votre mot de passe.', email };
  // Par compte ET adresse IP (un tiers ne peut pas bloquer le compte), puis par adresse seule. Cette limite est large :
  // sur les réseaux mobiles, beaucoup d'abonnés partagent la même adresse chez l'opérateur.
  const ip = await clientIp();
  const [byAccount, byIp] = await Promise.all([allow('connexion', `${ip}|${email}`, 5, 900), allow('connexion-ip', ip, 100, 900)]);
  if (!byAccount || !byIp) return { error: 'Trop de tentatives. Réessayez dans 15 minutes.', email };
  const userId = await auth.verifyPassword(email, password);
  const profile = userId ? await db.one<ProfileRow>('profiles', { id: eq(userId) }) : null;
  if (!profile) return { error: 'Adresse e-mail ou mot de passe incorrect.', email };
  await forget('connexion', `${ip}|${email}`);
  await startSession(profile.id);
  redirect(safeNext(formData.get('next'), HOME_BY_ROLE[profile.role]));
}

// ------------------------------------------------------------------ inscription
const SignupSchema = z.object({
  name: z.string().trim().min(2, 'Indiquez au moins 2 caractères.').max(40),
  email: z.string().trim().toLowerCase().email('Adresse e-mail invalide : ajoutez le domaine, par ex. « @gmail.com ».').max(80),
  password: z.string().min(8, '8 caractères minimum.').max(72),
});

export interface SignupResult { ok: false; errors: Partial<Record<'name' | 'email' | 'password' | 'form', string>>; values: { name: string; email: string } }

/**
 * Inscription de DÉMONSTRATION : le compte est créé dans Supabase Auth (mot de passe haché par Supabase),
 * confirmé d'office, sans envoi d'e-mail. Il est supprimé à la réinitialisation de la démo.
 */
export async function signupDemo(_prev: SignupResult | null, formData: FormData): Promise<SignupResult> {
  const raw = { name: String(formData.get('name') ?? ''), email: String(formData.get('email') ?? ''), password: String(formData.get('password') ?? '') };
  const values = { name: raw.name, email: raw.email };
  const parsed = SignupSchema.safeParse(raw);
  if (!parsed.success) {
    const errors: SignupResult['errors'] = {};
    for (const i of parsed.error.issues) errors[i.path[0] as 'name' | 'email' | 'password'] ??= i.message;
    return { ok: false, errors, values };
  }
  const { name, email, password } = parsed.data;
  if (email.endsWith('@demo.yiroplay') || (await db.one<ProfileRow>('profiles', { email: eq(email), select: 'id' }))) {
    return { ok: false, errors: { email: 'Un compte existe déjà avec cette adresse. Connectez-vous.' }, values };
  }
  if (!(await allow('inscription', await clientIp(), 30, 3600))) return { ok: false, errors: { form: 'Trop d’inscriptions depuis cette connexion. Réessayez dans une heure.' }, values };
  let userId: string;
  try {
    userId = (await auth.createUser(email, password)).id;
  } catch (e) {
    if (e instanceof DbError && (e.status === 422 || e.code === 'email_exists')) {
      return { ok: false, errors: { email: 'Un compte existe déjà avec cette adresse. Connectez-vous.' }, values };
    }
    if (e instanceof DbError && e.code === 'weak_password') return { ok: false, errors: { password: 'Mot de passe trop faible.' }, values };
    console.error('[inscription]', e);
    return { ok: false, errors: { form: 'La création du compte a échoué. Réessayez dans un instant.' }, values };
  }
  await db.insert('profiles', { id: userId, role: 'viewer', display_name: name, email, is_demo: false });
  await startSession(userId);
  const fallback = formData.get('producteur') ? '/pro/candidature' : '/';
  redirect(safeNext(formData.get('next'), fallback));
}

export async function logout() {
  await endSession();
  redirect('/');
}

export async function setCountry(formData: FormData) {
  const c = String(formData.get('country')) as CountryCode;
  if (!SIMULATED_COUNTRIES.includes(c)) return;
  (await cookies()).set(COUNTRY_COOKIE, c, { path: '/', sameSite: 'lax', maxAge: 60 * 60 * 24 * 30 });
  refresh();
}

// ------------------------------------------------------------------ état personnel (base partagée)
async function requireViewer(): Promise<DemoState> {
  const s = await readState();
  if (!s) redirect('/connexion');
  return s;
}

const WorkId = z.string().min(1).max(80).regex(/^[a-z0-9-]+$/);

export async function toggleMyList(workId: string) {
  const id = WorkId.parse(workId);
  const s = await requireViewer();
  const inList = s.list.includes(id);
  if (inList) await db.remove('my_list', { user_id: eq(s.userId), work_id: eq(id) });
  else await db.insert('my_list', { user_id: s.userId, work_id: id }, { upsert: true, onConflict: 'user_id,work_id' });
  refresh();
  return !inList;
}

export async function react(workId: string, reaction: 'like' | 'love') {
  const id = WorkId.parse(workId);
  const r = z.enum(['like', 'love']).parse(reaction);
  const s = await requireViewer();
  if (s.reactions[id] === r) await db.remove('reactions', { user_id: eq(s.userId), work_id: eq(id) });
  else await db.insert('reactions', { user_id: s.userId, work_id: id, reaction: r }, { upsert: true, onConflict: 'user_id,work_id' });
  refresh();
}

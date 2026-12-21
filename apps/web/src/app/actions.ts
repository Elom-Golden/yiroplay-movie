'use server';
/**
 * Actions serveur de la démonstration. Chaque action valide ses entrées (Zod)
 * et vérifie la session, car une Server Action est accessible par requête POST directe.
 */
import { redirect } from 'next/navigation';
import { refresh } from 'next/cache';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { COUNTRY_COOKIE, DEMO_ACCOUNTS, readState, writeState, type DemoState } from '@/services/session';
import { SIMULATED_COUNTRIES } from '@/data/reference';
import type { CountryCode } from '@/domain/types';

const HOME_BY_ROLE = { viewer: '/', producer: '/pro', admin: '/admin' } as const;

function safeNext(next: unknown, fallback: string): string {
  return typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') ? next : fallback;
}

export async function loginDemo(formData: FormData) {
  const key = z.enum(['free', 'premium', 'producer', 'admin']).parse(formData.get('account'));
  const a = DEMO_ACCOUNTS[key];
  const premiumStart = key === 'premium' ? new Date(Date.now() - 3 * 86_400_000).toISOString() : null;
  await writeState({
    userId: a.userId, role: a.role, name: a.name, email: a.email, plan: a.plan, planStartedAt: premiumStart,
    list: key === 'premium' ? ['kara', 'zinder', 'accra'] : key === 'free' ? ['kumasi', 'teranga'] : [],
    rentals: [], reactions: {},
    progress: key === 'premium' ? { omooba: 62, abidjan: 35, mono: 80 } : key === 'free' ? { kumasi: 40 } : {},
  });
  redirect(safeNext(formData.get('next'), HOME_BY_ROLE[a.role]));
}

const SignupSchema = z.object({
  name: z.string().trim().min(2, 'Indiquez au moins 2 caractères.').max(40),
  email: z.string().trim().email('Adresse e-mail invalide : ajoutez le domaine, par ex. « @gmail.com ».').max(80),
  password: z.string().min(8, '8 caractères minimum.'),
});

export interface SignupResult { ok: false; errors: Partial<Record<'name' | 'email' | 'password', string>>; values: { name: string; email: string } }

/** Inscription SIMULÉE : aucun mot de passe n'est conservé, aucun e-mail n'est envoyé. */
export async function signupDemo(_prev: SignupResult | null, formData: FormData): Promise<SignupResult> {
  const raw = { name: String(formData.get('name') ?? ''), email: String(formData.get('email') ?? ''), password: String(formData.get('password') ?? '') };
  const parsed = SignupSchema.safeParse(raw);
  if (!parsed.success) {
    const errors: SignupResult['errors'] = {};
    for (const i of parsed.error.issues) errors[i.path[0] as 'name' | 'email' | 'password'] ??= i.message;
    return { ok: false, errors, values: { name: raw.name, email: raw.email } };
  }
  await writeState({
    userId: `demo-${crypto.randomUUID().slice(0, 8)}`, role: 'viewer', name: parsed.data.name, email: parsed.data.email,
    plan: null, planStartedAt: null, list: [], rentals: [], progress: {}, reactions: {},
  });
  redirect(safeNext(formData.get('next'), '/'));
}

export async function logout() {
  await writeState(null);
  redirect('/');
}

export async function setCountry(formData: FormData) {
  const c = String(formData.get('country')) as CountryCode;
  if (!SIMULATED_COUNTRIES.includes(c)) return;
  (await cookies()).set(COUNTRY_COOKIE, c, { path: '/', sameSite: 'lax', maxAge: 60 * 60 * 24 * 30 });
  refresh();
}

async function requireViewer(): Promise<DemoState> {
  const s = await readState();
  if (!s) redirect('/connexion');
  return s;
}

export async function toggleMyList(workId: string) {
  const id = z.string().max(80).parse(workId);
  const s = await requireViewer();
  const list = s.list.includes(id) ? s.list.filter((x) => x !== id) : [id, ...s.list].slice(0, 60);
  await writeState({ ...s, list });
  refresh();
  return list.includes(id);
}

export async function react(workId: string, reaction: 'like' | 'love') {
  const id = z.string().max(80).parse(workId);
  const r = z.enum(['like', 'love']).parse(reaction);
  const s = await requireViewer();
  const reactions = { ...s.reactions };
  if (reactions[id] === r) delete reactions[id];
  else reactions[id] = r;
  await writeState({ ...s, reactions });
  refresh();
}

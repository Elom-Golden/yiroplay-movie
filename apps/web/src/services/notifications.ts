/**
 * Notifications affichées dans l'application : événements enregistrés + rappels d'échéance calculés.
 * Rien n'est envoyé par SMS, e-mail ou WhatsApp. SERVEUR UNIQUEMENT.
 */
import 'server-only';
import { cache } from 'react';
import { io } from 'next/cache';
import { rentalReminder, subscriptionReminder } from '@/domain/reminders';
import { getWorksByIds } from './catalog';
import { db, eq, optional } from './db';
import type { NotificationRow } from './payments';
import { readState, rentalsOf, subscriptionOf } from './session';

const MIGRATION = '0004_paiements.sql';
export interface Notice { key: string; kind: NotificationRow['kind']; title: string; body: string; href: string; at: string; read: boolean }

/** Une seule lecture par requête : l'en-tête et la page utilisent la même liste. */
export const listNotices = cache(async (): Promise<Notice[]> => {
  const s = await readState();
  if (!s) return [];
  await io();
  const now = new Date();
  const rentals = rentalsOf(s);
  const [rows, works] = await Promise.all([
    optional(db.select<NotificationRow>('notifications', { user_id: eq(s.userId), order: 'created_at.desc', limit: '40' }), [], MIGRATION),
    rentals.length ? getWorksByIds(rentals.map((r) => r.workId)) : [],
  ]);
  const title = (id: string) => works.find((w) => w.id === id)?.title ?? 'votre film';
  const reminders = [subscriptionReminder(subscriptionOf(s), now), ...rentals.map((r) => rentalReminder(r, title(r.workId), now))].filter((r) => !!r);
  const read = new Map(rows.map((r) => [r.key, !!r.read_at]));
  return [
    // un rappel déjà lu garde une ligne en base ; son texte (temps restant) est toujours recalculé
    ...reminders.map((r) => ({ key: r.key, kind: r.kind, title: r.title, body: r.body, href: r.href, at: r.at.toISOString(), read: read.get(r.key) ?? false })),
    ...rows.filter((r) => r.kind !== 'reminder').map((r) => ({ key: r.key, kind: r.kind, title: r.title, body: r.body, href: r.href, at: r.created_at, read: !!r.read_at })),
  ].sort((a, b) => b.at.localeCompare(a.at));
});

export async function markNoticesRead(): Promise<void> {
  const s = await readState();
  if (!s) return;
  const unread = (await listNotices()).filter((n) => !n.read);
  if (!unread.length) return;
  const read_at = new Date().toISOString();
  await optional(db.insert('notifications', unread.map((n) => ({ user_id: s.userId, key: n.key, kind: n.kind, title: n.title, body: n.body, href: n.href, created_at: n.at, read_at })), { upsert: true, onConflict: 'user_id,key' }), [], MIGRATION);
}

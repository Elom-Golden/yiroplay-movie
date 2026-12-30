/**
 * Rappels d'échéance (lot 4). Mobile Money ne permet pas le prélèvement automatique en général :
 * c'est le rappel, puis le renouvellement en un geste, qui le remplacent.
 * Calculés à l'affichage, à partir de l'état du compte : aucune tâche planifiée, aucun envoi.
 */
import type { Rental, Subscription } from './types';
import { formatRemaining, rentalState } from './rental';

const H = 3_600_000;
const DAY = 24 * H;

export interface Reminder { key: string; kind: 'reminder'; title: string; body: string; href: string; at: Date }

/** Début du rappel avant la fin de l'abonnement : 3 jours, ou 6 h pour un pass 24 h. */
export const subscriptionLead = (s: Subscription) => (s.plan === 'day' ? 6 * H : 3 * DAY);
/** Les fins récentes restent signalées une semaine. */
const ENDED_VISIBLE = 7 * DAY;

export function subscriptionReminder(sub: Subscription | null, now: Date): (Reminder & { ended: boolean }) | null {
  if (!sub) return null;
  const end = new Date(sub.endsAt).getTime();
  const left = end - now.getTime();
  if (left > subscriptionLead(sub) || left < -ENDED_VISIBLE) return null;
  const ended = left <= 0;
  const what = sub.plan === 'day' ? 'Votre pass 24 h' : 'Votre abonnement';
  return {
    key: `sub:${ended ? 'fin' : 'bientot'}:${sub.endsAt}`, kind: 'reminder', ended, href: '/premium',
    at: new Date(ended ? end : end - subscriptionLead(sub)),
    title: ended ? `${what} est terminé` : `${what} se termine bientôt`,
    body: ended ? 'Renouvelez en un geste pour retrouver le catalogue Premium.' : `Il reste ${formatRemaining(left)}. Rien ne sera débité sans votre accord.`,
  };
}

export function rentalReminder(r: Rental, title: string, now: Date): Reminder | null {
  const st = rentalState(r, now);
  if (st.phase === 'expired') return null;
  const lead = st.phase === 'watching' ? 12 * H : 3 * DAY;
  if (st.msLeft > lead) return null;
  return {
    key: `loc:${st.phase}:${r.id}`, kind: 'reminder', href: '/compte/locations', at: new Date(st.deadline.getTime() - lead),
    title: st.phase === 'watching' ? 'Location bientôt expirée' : 'Location à commencer',
    body: st.phase === 'watching' ? `Il vous reste ${formatRemaining(st.msLeft)} pour finir ${title}.` : `Il vous reste ${formatRemaining(st.msLeft)} pour commencer ${title}.`,
  };
}

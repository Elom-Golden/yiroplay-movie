/**
 * Cycle de vie d'une production soumise par un producteur (CdC 6.2, Q27).
 * Brouillon → Soumise → En cours d'examen → Approuvée → Publiée
 *                                         ↘ Refusée → (corrigée) → Soumise
 */
import type { ProductionStatus, Role, StatusChange } from './types';

const TRANSITIONS: Record<ProductionStatus, { to: ProductionStatus; by: Role[] }[]> = {
  draft: [{ to: 'submitted', by: ['producer'] }],
  submitted: [{ to: 'in_review', by: ['admin'] }, { to: 'draft', by: ['producer'] }],
  in_review: [{ to: 'approved', by: ['admin'] }, { to: 'rejected', by: ['admin'] }],
  approved: [{ to: 'published', by: ['admin'] }, { to: 'rejected', by: ['admin'] }],
  published: [{ to: 'approved', by: ['admin'] }], // dépublier
  rejected: [{ to: 'submitted', by: ['producer'] }],
};

export const STATUS_LABEL: Record<ProductionStatus, string> = {
  draft: 'Brouillon',
  submitted: 'Soumise',
  in_review: 'En cours d’examen',
  approved: 'Approuvée',
  published: 'Publiée',
  rejected: 'Refusée',
};

export class TransitionError extends Error {}

export function canTransition(from: ProductionStatus, to: ProductionStatus, role: Role): boolean {
  return TRANSITIONS[from].some((t) => t.to === to && t.by.includes(role));
}

/** Calcule le changement de statut ; lève une erreur si la transition est interdite. */
export function transition(
  from: ProductionStatus,
  to: ProductionStatus,
  actor: { id: string; role: Role },
  now: Date,
  reason?: string,
): StatusChange {
  if (!canTransition(from, to, actor.role)) {
    throw new TransitionError(`Transition interdite : ${STATUS_LABEL[from]} → ${STATUS_LABEL[to]} (${actor.role})`);
  }
  if (to === 'rejected' && !reason?.trim()) {
    throw new TransitionError('Un motif est obligatoire pour refuser une production.');
  }
  return { from, to, at: now.toISOString(), byUserId: actor.id, reason: reason?.trim() || undefined };
}

/** Seules les productions publiées sont visibles des spectateurs. */
export function isVisibleToViewers(status: ProductionStatus): boolean {
  return status === 'published';
}

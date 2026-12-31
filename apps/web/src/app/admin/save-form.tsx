'use client';
import { useActionState, useEffect, useRef, useTransition, type ReactNode } from 'react';
import { Check, CircleAlert } from 'lucide-react';
import type { SaveState } from './offres';
import { cn } from '@/ui/primitives';

/**
 * Formulaire de réglage : la saisie est conservée si une valeur est refusée
 * (un formulaire « action » de React serait vidé après chaque envoi).
 */
export function SaveForm({ action, children, className, compact = false }: { action: (prev: SaveState | null, data: FormData) => Promise<SaveState>; children: ReactNode; className?: string; compact?: boolean }) {
  const [state, dispatch, busy] = useActionState(action, null);
  const [pending, start] = useTransition();
  const waiting = pending || busy;
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state?.reset) form.current?.reset(); }, [state]);
  return (
    <form ref={form} className={className} aria-busy={waiting} onSubmit={(e) => {
      e.preventDefault();
      if (waiting) return;
      const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
      start(() => dispatch(data));
    }}>
      {children}
      {state && !waiting && (
        <p role={state.ok ? 'status' : 'alert'} className={cn('flex items-center gap-1.5 text-[12.5px]', !compact && 'mt-3', state.ok ? 'text-green-text' : 'text-danger-text')}>
          {state.ok ? <Check className="size-3.5 shrink-0" aria-hidden="true" /> : <CircleAlert className="size-3.5 shrink-0" aria-hidden="true" />}{state.message}
        </p>
      )}
    </form>
  );
}

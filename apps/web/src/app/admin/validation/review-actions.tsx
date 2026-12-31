'use client';
import { useActionState, useEffect, useRef, useState } from 'react';
import { Check, CircleAlert, CircleCheck, CircleX, FolderOpen, Rocket, Undo2 } from 'lucide-react';
import type { ProductionStatus } from '@/domain/types';
import { reviewProduction } from '@/app/admin/actions';
import { Button } from '@/ui/primitives';

/** Décisions possibles selon le statut (mêmes règles que src/domain/production.ts, revérifiées côté serveur). */
export function ReviewActions({ id, status, title }: { id: string; status: ProductionStatus; title: string }) {
  const [state, action, pending] = useActionState(reviewProduction, null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (state?.ok) dialog.current?.close(); }, [state]);
  const [rejecting, setRejecting] = useState(false);
  const btn = (to: ProductionStatus, children: React.ReactNode, variant: 'primary' | 'secondary' | 'premium' = 'primary') => (
    <form key={to} action={action}><input type="hidden" name="id" value={id} /><input type="hidden" name="to" value={to} /><Button type="submit" size="sm" variant={variant} disabled={pending}>{children}</Button></form>
  );
  const canReject = status === 'in_review' || status === 'approved';
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2.5">
        {status === 'submitted' && btn('in_review', <><FolderOpen className="size-4" /> Prendre en charge</>)}
        {canReject && <Button type="button" size="sm" variant="danger" onClick={() => { setRejecting(true); dialog.current?.showModal(); }}><CircleX className="size-4" /> Refuser</Button>}
        {status === 'in_review' && btn('approved', <><CircleCheck className="size-4" /> Approuver</>, 'premium')}
        {status === 'approved' && btn('published', <><Rocket className="size-4" /> Publier dans le catalogue</>)}
        {status === 'published' && btn('approved', <><Undo2 className="size-4" /> Retirer du catalogue</>, 'secondary')}
      </div>
      {state && !rejecting && (
        <p role="status" className={`flex items-center gap-2 text-[13px] ${state.ok ? 'text-green-text' : 'text-danger-text'}`}>{state.ok ? <Check className="size-4" /> : <CircleAlert className="size-4" />}{state.ok ? state.message : state.error}</p>
      )}
      <dialog ref={dialog} onClose={() => setRejecting(false)} aria-labelledby="refuse-title" className="m-auto w-[min(520px,calc(100vw-32px))] rounded-modal border border-line-2 bg-modal p-0 text-ivory shadow-modal backdrop:bg-black/70 backdrop:backdrop-blur-sm">
        <form action={action} className="flex flex-col gap-4 p-6">
          <input type="hidden" name="id" value={id} /><input type="hidden" name="to" value="rejected" />
          <h2 id="refuse-title" className="text-xl font-extrabold">Refuser « {title} »</h2>
          <p className="text-[13px] text-sand">Le motif est transmis au producteur, qui pourra corriger sa fiche et la resoumettre.</p>
          <label htmlFor="reason" className="text-[12.5px] font-semibold text-sand">Motif du refus *</label>
          <textarea id="reason" name="reason" rows={5} maxLength={600} placeholder="Ex. : bande-annonce trop longue (3 minutes maximum) ; merci d’envoyer une version raccourcie."
            className="rounded-field border border-line-2 bg-white/4 px-4 py-3 text-[14px] leading-relaxed outline-none focus:border-ember" />
          {state && !state.ok && <p role="alert" className="flex items-center gap-1.5 text-[12px] text-danger-text"><CircleAlert className="size-3.5" />{state.error}</p>}
          <div className="flex justify-end gap-2.5">
            <Button type="button" variant="ghost" size="sm" onClick={() => dialog.current?.close()}>Annuler</Button>
            <Button type="submit" variant="danger" size="sm" disabled={pending}>Refuser et notifier</Button>
          </div>
        </form>
      </dialog>
    </div>
  );
}

'use client';
import { useActionState, useEffect, useRef } from 'react';
import { Check, CircleAlert, CircleCheck, CircleX, Pause, Play } from 'lucide-react';
import { reviewProducer } from '@/app/admin/actions';
import { Button } from '@/ui/primitives';

export function ProducerActions({ id, name, status }: { id: string; name: string; status: 'pending' | 'approved' | 'rejected' | 'suspended' }) {
  const [state, action, pending] = useActionState(reviewProducer, null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (state?.ok) dialog.current?.close(); }, [state]);
  const btn = (decision: string, children: React.ReactNode, variant: 'premium' | 'secondary' = 'secondary') => (
    <form key={decision} action={action}><input type="hidden" name="id" value={id} /><input type="hidden" name="decision" value={decision} /><Button type="submit" size="xs" variant={variant} disabled={pending}>{children}</Button></form>
  );
  return (
    <div className="flex flex-col items-end gap-1.5">
      <div className="flex flex-wrap justify-end gap-2">
        {status === 'pending' && <>{btn('approve', <><CircleCheck className="size-3.5" /> Valider</>, 'premium')}<Button type="button" size="xs" variant="danger" onClick={() => dialog.current?.showModal()}><CircleX className="size-3.5" /> Refuser</Button></>}
        {status === 'approved' && btn('suspend', <><Pause className="size-3.5" /> Suspendre</>)}
        {status === 'suspended' && btn('reactivate', <><Play className="size-3.5" /> Réactiver</>)}
      </div>
      {state && <p role="status" className={`flex items-center gap-1 text-[11.5px] ${state.ok ? 'text-green-text' : 'text-danger-text'}`}>{state.ok ? <Check className="size-3" /> : <CircleAlert className="size-3" />}{state.ok ? state.message : state.error}</p>}
      <dialog ref={dialog} aria-labelledby={`rp-${id}`} className="m-auto w-[min(500px,calc(100vw-32px))] rounded-modal border border-line-2 bg-modal p-0 text-left text-ivory shadow-modal backdrop:bg-black/70">
        <form action={action} className="flex flex-col gap-3.5 p-6">
          <input type="hidden" name="id" value={id} /><input type="hidden" name="decision" value="reject" />
          <h2 id={`rp-${id}`} className="text-xl font-extrabold">Refuser la demande de {name}</h2>
          <label htmlFor={`reason-${id}`} className="text-[12.5px] font-semibold text-sand">Motif (affiché au demandeur) *</label>
          <textarea id={`reason-${id}`} name="reason" rows={4} maxLength={600} className="rounded-field border border-line-2 bg-white/4 px-4 py-3 text-[14px] outline-none focus:border-ember" placeholder="Ex. : présentation insuffisante, merci de préciser votre catalogue et vos droits de diffusion." />
          {state && !state.ok && <p role="alert" className="text-[12px] text-danger-text">{state.error}</p>}
          <div className="flex justify-end gap-2.5"><Button type="button" variant="ghost" size="sm" onClick={() => dialog.current?.close()}>Annuler</Button><Button type="submit" variant="danger" size="sm" disabled={pending}>Refuser et notifier</Button></div>
        </form>
      </dialog>
    </div>
  );
}

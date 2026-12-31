'use client';
import Link from 'next/link';
import { useActionState } from 'react';
import { Check, CircleAlert, Eye, EyeOff } from 'lucide-react';
import type { AccessMode } from '@/domain/types';
import { updateCatalogEntry } from '@/app/admin/actions';
import { Button, PosterArt, cn } from '@/ui/primitives';

const ACCESS: [AccessMode, string][] = [['free', 'Gratuit'], ['premium', 'Premium'], ['rental', 'Location'], ['premium_or_rental', 'Premium ou location']];

export function CatalogRow({ work, hidden, meta }: { work: { id: string; slug: string; title: string; access: AccessMode; rentalPrice: number; palette: [string, string, string]; artStyle: 'sun' | 'silh' | 'beam' | 'ring' | 'bands' | 'letter' | 'wave'; poster?: { portrait: string; landscape: string; phone: string } }; hidden: boolean; meta: string }) {
  const [state, action, pending] = useActionState(updateCatalogEntry, null);
  const sel = 'h-9 rounded-full border border-line-2 bg-white/4 px-3 text-[12.5px] outline-none focus:border-ember [&>option]:bg-night';
  return (
    <tr className={cn(hidden && 'opacity-60')}>
      <td>
        <div className="flex items-center gap-3">
          <div className="relative aspect-[2/3] w-9 shrink-0 overflow-hidden rounded-md" aria-hidden="true"><PosterArt work={{ ...work }} /></div>
          <span className="min-w-0"><Link href={`/oeuvre/${work.slug}`} className="block font-bold hover:text-amber">{work.title}</Link><small className="text-taupe">{meta}</small></span>
        </div>
      </td>
      <td colSpan={4}>
        <form action={action} className="flex flex-wrap items-center gap-2">
          <input type="hidden" name="workId" value={work.id} />
          <label className="sr-only" htmlFor={`a-${work.id}`}>Accès de {work.title}</label>
          <select id={`a-${work.id}`} name="access" defaultValue={work.access} className={sel}>{ACCESS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          <label className="sr-only" htmlFor={`p-${work.id}`}>Prix de location de {work.title}</label>
          <select id={`p-${work.id}`} name="rentalPrice" defaultValue={String(work.rentalPrice)} className={sel}>{[500, 1000, 1500].map((p) => <option key={p} value={p}>{p.toLocaleString('fr-FR')} FCFA</option>)}</select>
          <label className="sr-only" htmlFor={`h-${work.id}`}>Visibilité de {work.title}</label>
          <select id={`h-${work.id}`} name="hidden" defaultValue={hidden ? '1' : '0'} className={sel}><option value="0">Visible</option><option value="1">Masquée</option></select>
          <Button type="submit" size="xs" variant="secondary" disabled={pending}>Enregistrer</Button>
          {state && <span role="status" className={cn('inline-flex items-center gap-1 text-[11.5px]', state.ok ? 'text-green-text' : 'text-danger-text')}>{state.ok ? <Check className="size-3" /> : <CircleAlert className="size-3" />}{state.ok ? 'Enregistré' : state.error}</span>}
          {hidden ? <EyeOff className="size-4 text-taupe" aria-label="Masquée" /> : <Eye className="size-4 text-taupe" aria-label="Visible" />}
        </form>
      </td>
    </tr>
  );
}

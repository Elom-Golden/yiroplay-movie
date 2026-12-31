import Link from 'next/link';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { Check, CircleAlert, ExternalLink, Pencil, Undo2 } from 'lucide-react';
import type { ProductionStatus } from '@/domain/types';
import { STATUS_LABEL } from '@/domain/production';
import { isComplete, submissionIssues } from '@/domain/submission';
import { ACCESS_LABEL, COUNTRIES, TYPE_LABEL } from '@/data/reference';
import { requireProducer } from '@/services/guards';
import { eventsOf, getProduction } from '@/services/productions';
import { withdrawSubmission } from '@/app/pro/actions';
import { PageHead, Panel, StatusPill, Thumb, fmtDateTime } from '@/ui/dashboard';
import { Button, ButtonLink, cn } from '@/ui/primitives';

export const metadata = { title: 'Suivi de la production' };

const NEXT_STEP: Record<ProductionStatus, string> = {
  draft: 'Complétez la fiche puis soumettez-la : elle sera examinée par l’administration.',
  submitted: 'En attente de prise en charge par l’équipe de validation. Vous pouvez encore la retirer pour la modifier.',
  in_review: 'L’équipe vérifie la fiche, les fichiers et les droits. Vous serez notifié de la décision.',
  approved: 'Approuvée : la publication dans le catalogue est programmée par l’administration.',
  published: 'Publiée : l’œuvre est visible dans le catalogue de la plateforme.',
  rejected: 'Corrigez les points indiqués dans le motif, puis resoumettez la fiche.',
};

export default function ProductionPage(props: PageProps<'/pro/oeuvres/[id]'>) {
  return <Suspense fallback={<div className="h-[560px] animate-pulse rounded-[16px] bg-white/5" />}><Production {...props} /></Suspense>;
}

async function Production({ params, searchParams }: PageProps<'/pro/oeuvres/[id]'>) {
  const { id } = await params;
  const { producer } = await requireProducer(`/pro/oeuvres/${id}`);
  const row = await getProduction(id);
  if (!row || row.producer_id !== producer.id) notFound();
  const events = await eventsOf(row.id);
  const justSubmitted = (await searchParams).soumise === '1';
  const lastRejection = [...events].reverse().find((e) => e.to_status === 'rejected');
  const d = row.data;
  const missing = Object.values(submissionIssues(d));
  return (
    <>
      <PageHead
        back={{ href: '/pro/oeuvres', label: 'Mes productions' }}
        title={<span className="flex items-center gap-4"><Thumb palette={d.poster.palette} artStyle={d.poster.artStyle} title={row.title} className="w-14 rounded-lg" /><span>{row.title}</span></span>}
        sub={<span className="mt-1.5 inline-block"><StatusPill status={row.status} /></span>}
        actions={<>
          {row.status === 'published' && <ButtonLink href={`/oeuvre/${row.slug}`} variant="secondary" size="sm"><ExternalLink className="size-4" /> Voir la fiche publique</ButtonLink>}
          {row.status === 'submitted' && <form action={withdrawSubmission}><input type="hidden" name="id" value={row.id} /><Button type="submit" variant="ghost" size="sm"><Undo2 className="size-4" /> Retirer pour modifier</Button></form>}
          {(row.status === 'draft' || row.status === 'rejected') && <ButtonLink href={`/pro/oeuvres/${row.id}/modifier`} size="sm"><Pencil className="size-4" /> {row.status === 'rejected' ? 'Corriger et resoumettre' : 'Continuer la fiche'}</ButtonLink>}
        </>}
      />
      {justSubmitted && <p role="status" className="mb-4 flex items-center gap-2 rounded-xl border border-green/40 bg-green/8 p-3 text-[13px] text-green-text"><Check className="size-4" />Soumission envoyée : l’administration a été notifiée.</p>}
      {row.status === 'rejected' && lastRejection?.reason && (
        <div role="note" className="mb-4 flex gap-3 rounded-[14px] border border-danger/35 bg-danger/8 p-4 text-[13px]">
          <CircleAlert className="size-5 shrink-0 text-danger-text" aria-hidden="true" />
          <div><b className="text-danger-text">Motif du refus · {fmtDateTime(lastRejection.at)}</b><p className="mt-1 text-sand">{lastRejection.reason}</p></div>
        </div>
      )}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Panel title="Fiche">
          <p className="mb-4 text-[13.5px] leading-relaxed text-sand">{d.synopsis || <span className="text-taupe">Synopsis à compléter.</span>}</p>
          <dl className="grid grid-cols-[minmax(0,9rem)_1fr] gap-x-4 gap-y-2 text-[13px]">
            {([
              ['Type', TYPE_LABEL[d.type].one + (d.type === 'serie' ? ` · ${d.seasons.flatMap((s) => s.episodes).length} épisode(s)` : d.durationMin ? ` · ${d.durationMin} min` : '')],
              ['Genres', d.genres.join(', ') || '—'],
              ['Pays · année', `${COUNTRIES[d.country].name} · ${d.year}`],
              ['Réalisation', d.director || '—'],
              ['Interprètes', d.cast.join(', ') || '—'],
              ['Langues audio', d.audioLanguages.join(', ') || '—'],
              ['Sous-titres', d.subtitleLanguages.join(', ') || '—'],
              ['Accès proposé', ACCESS_LABEL[d.access] + (d.rentalTier && d.access !== 'free' && d.access !== 'premium' ? ` · location ${d.rentalTier} FCFA` : '')],
              ['Territoires', d.territories.map((c) => (c === 'WORLD' ? 'Monde entier' : COUNTRIES[c].name)).join(', ')],
            ] as [string, string][]).map(([k, v]) => <div key={k} className="contents"><dt className="text-taupe">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
          </dl>
          {row.status === 'draft' && (
            <p className={cn('mt-4 rounded-xl border p-3 text-[12.5px]', isComplete(d) ? 'border-green/40 text-green-text' : 'border-line text-sand')}>
              {isComplete(d) ? 'Fiche complète : prête à être soumise.' : `${missing.length} point(s) à compléter avant de soumettre.`}
            </p>
          )}
        </Panel>
        <Panel title="Historique">
          <p className="mb-3 text-[12.5px] text-sand">{NEXT_STEP[row.status]}</p>
          <ol className="relative ml-2 border-l border-line-2">
            {events.map((e) => (
              <li key={e.id} className="relative mb-4 pl-5 last:mb-0">
                <span className={cn('absolute -left-[5px] top-1.5 size-2.5 rounded-full', e.to_status === 'rejected' ? 'bg-danger' : e.to_status === 'published' || e.to_status === 'approved' ? 'bg-green' : 'bg-amber')} aria-hidden="true" />
                <b className="text-[13px]">{STATUS_LABEL[e.to_status]}</b>
                <div className="text-[11.5px] text-taupe">{fmtDateTime(e.at)} · {e.by_name}</div>
                {e.reason && <p className="mt-1 text-[12px] text-sand">« {e.reason} »</p>}
              </li>
            ))}
          </ol>
          <p className="mt-4 text-[11.5px] text-taupe">Notifications de démonstration : aucun e-mail n’est envoyé. <Link href="/pro" className="underline">Tableau de bord</Link></p>
        </Panel>
      </div>
    </>
  );
}

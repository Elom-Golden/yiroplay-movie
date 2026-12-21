import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { Check, Minus, X } from 'lucide-react';
import { STATUS_LABEL } from '@/domain/production';
import { submissionIssues, TRAILER_MAX_SEC } from '@/domain/submission';
import { ACCESS_LABEL, COUNTRIES, TYPE_LABEL } from '@/data/reference';
import { db, eq } from '@/services/db';
import { requireAdmin, type ProducerRow } from '@/services/guards';
import { eventsOf, getProduction } from '@/services/productions';
import { PageHead, Panel, StatusPill, fmtDateTime } from '@/ui/dashboard';
import { PosterArt, cn } from '@/ui/primitives';
import { ReviewActions } from '../review-actions';

export const metadata = { title: 'Examen d’une production' };

export default function ReviewPage(props: PageProps<'/admin/validation/[id]'>) {
  return <Suspense fallback={<div className="h-[640px] animate-pulse rounded-[16px] bg-white/5" />}><Review {...props} /></Suspense>;
}

async function Review({ params }: PageProps<'/admin/validation/[id]'>) {
  const { id } = await params;
  await requireAdmin(`/admin/validation/${id}`);
  const row = await getProduction(id);
  if (!row) notFound();
  const [events, producer] = await Promise.all([eventsOf(row.id), db.one<ProducerRow>('producers', { id: eq(row.producer_id) })]);
  const d = row.data;
  const issues = submissionIssues(d);
  const eps = d.seasons.flatMap((s) => s.episodes);
  const checks: [string, boolean | null][] = [
    ['Informations complètes', !issues.synopsis && !issues.genres && !issues.durationMin && !issues.director && !issues.audioLanguages],
    ['Affiche provisoire composée', true],
    [`Bande-annonce ≤ ${TRAILER_MAX_SEC / 60} min (${Math.floor(d.trailerSec / 60)} min ${String(d.trailerSec % 60).padStart(2, '0')} s)`, d.trailerSec > 0 && d.trailerSec <= TRAILER_MAX_SEC],
    [d.type === 'serie' ? `Épisodes renseignés (${eps.length})` : 'Fichier vidéo reçu (simulation)', d.type === 'serie' ? !issues.episodes && d.videoReceived : d.videoReceived],
    ['Droits et territoires déclarés', d.rightsDeclared && d.territories.length > 0],
    ['Prix de location défini', d.access === 'rental' || d.access === 'premium_or_rental' ? !!d.rentalTier : null],
  ];
  const submitted = events.find((e) => e.to_status === 'submitted');
  return (
    <>
      <PageHead back={{ href: '/admin/validation', label: 'Validation' }} title={row.title}
        sub={<span className="mt-2 flex flex-wrap gap-2"><StatusPill status={row.status} /><StatusPill status="draft" label={`Soumise par ${producer?.name ?? row.producer_id}${submitted ? ` · ${fmtDateTime(submitted.at)}` : ''}`} /></span>}
        actions={<ReviewActions id={row.id} status={row.status} title={row.title} />} />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex flex-col gap-4">
          <Panel>
            <div className="flex flex-col gap-5 sm:flex-row">
              <div className="relative aspect-[2/3] w-[180px] shrink-0 overflow-hidden rounded-card">
                <PosterArt work={{ ...d.poster, title: row.title }} />
                <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(10,8,16,.88),rgba(10,8,16,0)_52%)]" />
                <div className="absolute inset-x-3 bottom-3"><div className="text-[8px] uppercase tracking-[0.3em] text-white/70">{COUNTRIES[d.country].name}</div><div className="text-[17px] font-extrabold leading-tight">{row.title}</div></div>
              </div>
              <div className="min-w-0">
                <p className="text-[13.5px] leading-relaxed text-sand">{d.synopsis}</p>
                <dl className="mt-4 grid grid-cols-[minmax(0,8.5rem)_1fr] gap-x-4 gap-y-1.5 text-[13px]">
                  {([
                    ['Type', `${TYPE_LABEL[d.type].one}${d.type === 'serie' ? ` · ${d.seasons.length} saison(s)` : ` · ${d.durationMin} min`}`],
                    ['Genres', d.genres.join(', ')], ['Pays · année', `${COUNTRIES[d.country].name} · ${d.year}`], ['Classification', d.ageRating === 'TP' ? 'Tous publics' : d.ageRating],
                    ['Réalisation', d.director || '—'], ['Interprètes', d.cast.join(', ') || '—'],
                    ['Audio', d.audioLanguages.join(', ')], ['Sous-titres', d.subtitleLanguages.join(', ') || '—'],
                    ['Accès proposé', ACCESS_LABEL[d.access] + (d.rentalTier && d.access !== 'free' && d.access !== 'premium' ? ` · ${d.rentalTier} FCFA` : '')],
                    ['Territoires', d.territories.map((c) => (c === 'WORLD' ? 'Monde entier' : COUNTRIES[c].name)).join(', ')],
                  ] as [string, string][]).map(([k, v]) => <div key={k} className="contents"><dt className="text-taupe">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
                </dl>
              </div>
            </div>
          </Panel>
          {d.type === 'serie' && (
            <Panel title="Saisons et épisodes">
              {d.seasons.map((s, i) => (
                <div key={i} className="mb-3 last:mb-0"><b className="text-[13px]">Saison {i + 1}</b>
                  <ol className="mt-1.5 grid gap-1 text-[12.5px] text-sand sm:grid-cols-2">{s.episodes.map((e, k) => <li key={k}>É{k + 1} · {e.title} <span className="text-taupe">({e.durationMin} min)</span></li>)}</ol>
                </div>
              ))}
            </Panel>
          )}
        </div>
        <div className="flex flex-col gap-4">
          <Panel title={<span className="text-[11px] uppercase tracking-[0.2em] text-taupe">Liste de contrôle</span>}>
            <ul>
              {checks.map(([label, ok]) => (
                <li key={label} className="flex items-center gap-3 border-b border-line py-2.5 text-[13px] last:border-0">
                  <span className={cn('flex size-5 shrink-0 items-center justify-center rounded-md', ok === null ? 'bg-white/8 text-taupe' : ok ? 'bg-ember text-ink' : 'bg-danger/20 text-danger-text')}>
                    {ok === null ? <Minus className="size-3.5" /> : ok ? <Check className="size-3.5" /> : <X className="size-3.5" />}
                  </span>
                  <span className={ok === false ? 'text-danger-text' : 'text-sand'}>{label}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[11.5px] text-taupe">Contrôles automatiques de démonstration ; la décision reste celle de l’administrateur.</p>
          </Panel>
          <Panel title="Historique">
            <ol className="relative ml-2 border-l border-line-2">
              {events.map((e) => (
                <li key={e.id} className="relative mb-3.5 pl-5 last:mb-0">
                  <span className={cn('absolute -left-[5px] top-1.5 size-2.5 rounded-full', e.to_status === 'rejected' ? 'bg-danger' : e.to_status === 'published' || e.to_status === 'approved' ? 'bg-green' : 'bg-amber')} aria-hidden="true" />
                  <b className="text-[13px]">{STATUS_LABEL[e.to_status]}</b><div className="text-[11.5px] text-taupe">{fmtDateTime(e.at)} · {e.by_name}</div>
                  {e.reason && <p className="mt-1 text-[12px] text-sand">« {e.reason} »</p>}
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
    </>
  );
}

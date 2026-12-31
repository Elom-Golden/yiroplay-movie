'use client';
/**
 * Soumission d'une œuvre par étapes (PDF « Soumettre une œuvre »).
 * La fiche est validée ici pour guider le producteur, puis REVALIDÉE côté serveur (src/domain/submission.ts).
 * L'envoi vidéo est SIMULÉ : le fichier choisi reste sur l'appareil, rien n'est transmis.
 */
import { useActionState, useEffect, useRef, useState } from 'react';
import { Check, CircleAlert, CloudUpload, FileVideo, Info, Plus, Trash2, X } from 'lucide-react';
import type { ProductionStatus } from '@/domain/types';
import {
  ART_STYLES, ORIGIN_COUNTRIES, POSTER_PALETTES, TERRITORIES, TRAILER_MAX_SEC,
  submissionIssues, type SubmissionData, type SubmissionIssues,
} from '@/domain/submission';
import { formatMoney, RENTAL_PRICES, rentalTermsForPrice } from '@/domain/pricing';
import { rentalPrice } from '@/domain/rental';
import { COUNTRIES, TYPE_LABEL } from '@/data/reference';
import { saveProduction } from '@/app/pro/actions';
import { Button, PosterArt, cn } from '@/ui/primitives';

const STEPS = ['Informations', 'Équipe et langues', 'Médias', 'Droits et territoires', 'Conditions', 'Récapitulatif'] as const;
const FIELD_STEP: Record<keyof SubmissionIssues, number> = {
  title: 0, type: 0, synopsis: 0, genres: 0, country: 0, year: 0, ageRating: 0, durationMin: 0,
  director: 1, cast: 1, audioLanguages: 1, subtitleLanguages: 1, seasons: 1, episodes: 1,
  poster: 2, videoReceived: 2, trailerSec: 2,
  territories: 3,
  access: 4, rentalTier: 4, rightsDeclared: 4,
};

export const EMPTY_SUBMISSION: SubmissionData = {
  title: '', type: 'film', synopsis: '', genres: [], country: 'TG', year: 2026, ageRating: 'TP', durationMin: 0,
  director: '', cast: [], audioLanguages: ['Français'], subtitleLanguages: [], seasons: [{ episodes: [{ title: '', durationMin: 0 }] }],
  poster: { artStyle: 'sun', palette: POSTER_PALETTES[0] }, videoReceived: false, trailerSec: 0,
  territories: ['WORLD'], access: 'premium', rentalTier: null, rightsDeclared: false,
};

const ACCESS_OPTIONS = [
  { v: 'free', label: 'Gratuit avec publicité', hint: 'Visible par tous les comptes ; revenus publicitaires partagés.' },
  { v: 'premium', label: 'Premium', hint: 'Inclus dans l’abonnement ; part du fonds Premium au prorata des minutes vues.' },
  { v: 'rental', label: 'Location', hint: 'Paiement à l’unité, 30 jours pour commencer puis 48 h.' },
  { v: 'premium_or_rental', label: 'Premium ou location', hint: 'Inclus pour les abonnés, louable par les autres.' },
] as const;

const RATINGS = [['TP', 'Tous publics'], ['10+', '10+'], ['13+', '13+'], ['16+', '16+'], ['18+', '18+']] as const;

/** Choix proposés, plus ceux déjà retenus sur la fiche même s'ils ont été masqués depuis. */
const withPicked = (names: string[], picked: string[]): [string, string][] => [...new Set([...names, ...picked])].map((n) => [n, n]);

export function SubmissionForm({ options, id, initial, status, rejection }: { options: { genres: string[]; languages: string[] }; id?: string; initial?: SubmissionData; status?: ProductionStatus; rejection?: string | null }) {
  const [data, setData] = useState<SubmissionData>(initial ?? EMPTY_SUBMISSION);
  const [step, setStep] = useState(0);
  const [shown, setShown] = useState<Set<number>>(new Set());
  const [state, action, pending] = useActionState(saveProduction, null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const local = submissionIssues(data);
  const titleIssue = data.title.trim() ? undefined : 'Indiquez au moins le titre.';
  const issues: SubmissionIssues = { ...local, ...(titleIssue ? { title: titleIssue } : {}), ...(state?.issues ?? {}) };
  // les erreurs serveur ne masquent pas une correction faite depuis
  for (const k of Object.keys(state?.issues ?? {}) as (keyof SubmissionIssues)[]) if (!local[k] && k !== 'title') delete issues[k];
  const issuesOf = (s: number) => (Object.keys(issues) as (keyof SubmissionIssues)[]).filter((k) => FIELD_STEP[k] === s);
  const showAll = !!state?.issues;
  const err = (k: keyof SubmissionIssues) => (shown.has(FIELD_STEP[k]) || showAll ? issues[k] : undefined);

  useEffect(() => { headingRef.current?.focus(); }, [step]);

  const set = <K extends keyof SubmissionData>(k: K, v: SubmissionData[K]) => setData((d) => ({ ...d, [k]: v }));
  const toggle = <T,>(arr: T[], v: T, max = 99) => (arr.includes(v) ? arr.filter((x) => x !== v) : arr.length < max ? [...arr, v] : arr);
  const go = (s: number) => setStep(Math.max(0, Math.min(STEPS.length - 1, s)));
  const next = () => {
    setShown((x) => new Set(x).add(step));
    if (issuesOf(step).length === 0) go(step + 1);
  };
  const editable = !status || status === 'draft' || status === 'rejected';

  return (
    <form action={action} noValidate>
      <input type="hidden" name="payload" value={JSON.stringify(data)} />
      {id && <input type="hidden" name="id" value={id} />}

      {rejection && (
        <div role="note" className="mb-5 flex gap-3 rounded-[14px] border border-danger/35 bg-danger/8 p-4 text-[13px]">
          <CircleAlert className="size-5 shrink-0 text-danger-text" aria-hidden="true" />
          <div><b className="text-danger-text">Refusée — motif de l’administration</b><p className="mt-1 text-sand">{rejection}</p></div>
        </div>
      )}

      <ol className="no-scrollbar mb-[22px] flex items-center gap-2 overflow-x-auto pb-1" aria-label="Étapes">
        {STEPS.map((name, i) => {
          const done = i < step;
          const has = (shown.has(i) || (showAll && i < 5)) && issuesOf(i).length > 0;
          return (
            <li key={name} className="flex shrink-0 items-center gap-2">
              <button type="button" onClick={() => go(i)} aria-current={i === step ? 'step' : undefined}
                className={cn('flex items-center gap-2 text-[12.5px] font-semibold', i === step ? 'text-ivory' : done ? 'text-sand' : 'text-taupe')}>
                <i className={cn('flex size-[26px] items-center justify-center rounded-full border-[1.5px] text-xs font-extrabold not-italic',
                  has ? 'border-danger text-danger-text' : i === step ? 'border-ember text-amber shadow-[0_0_0_4px_rgba(255,122,26,.15)]' : done ? 'border-green bg-green text-ink' : 'border-line-2')}>
                  {has ? '!' : done ? <Check className="size-3.5" /> : i + 1}
                </i>
                <span className={cn(i !== step && 'max-md:hidden')}>{name}</span>
              </button>
              {i < STEPS.length - 1 && <span className="h-[1.5px] w-5 bg-line-2 sm:w-7" aria-hidden="true" />}
            </li>
          );
        })}
      </ol>

      <section aria-labelledby="step-title" className="rounded-[16px] border border-line bg-white/[.045] p-5 sm:p-6">
        <h2 id="step-title" ref={headingRef} tabIndex={-1} className="mb-5 text-lg font-extrabold outline-none">{step + 1}. {STEPS[step]}</h2>

        {step === 0 && (
          <div className="grid gap-[18px] md:grid-cols-2">
            <Field label="Titre de l’œuvre *" error={err('title')} htmlFor="f-title">
              <input id="f-title" value={data.title} maxLength={80} onChange={(e) => set('title', e.target.value)} className={inputCls(err('title'))} />
            </Field>
            <Field label="Type de production *">
              <Chips options={(['film', 'serie', 'documentaire', 'court-metrage'] as const).map((v) => [v, TYPE_LABEL[v].one])} value={[data.type]} onPick={(v) => set('type', v)} />
            </Field>
            <Field label="Synopsis *" error={err('synopsis')} htmlFor="f-syn" className="md:col-span-2" hint={`${data.synopsis.length} / 600`}>
              <textarea id="f-syn" value={data.synopsis} maxLength={600} rows={4} onChange={(e) => set('synopsis', e.target.value)} className={cn(inputCls(err('synopsis')), 'h-auto py-3 leading-relaxed')} />
            </Field>
            <Field label="Genres (2 maximum) *" error={err('genres')} className="md:col-span-2">
              <Chips options={withPicked(options.genres, data.genres)} value={data.genres} onPick={(g) => set('genres', toggle(data.genres, g, 2))} multi />
            </Field>
            <Field label="Pays d’origine *" htmlFor="f-country">
              <select id="f-country" value={data.country} onChange={(e) => set('country', e.target.value as SubmissionData['country'])} className={inputCls()}>
                {ORIGIN_COUNTRIES.map((c) => <option key={c} value={c}>{COUNTRIES[c].name}</option>)}
              </select>
            </Field>
            <Field label="Année de sortie *" htmlFor="f-year">
              <input id="f-year" type="number" min={1960} max={2027} value={data.year} onChange={(e) => set('year', Number(e.target.value))} className={inputCls()} />
            </Field>
            <Field label="Classification *">
              <Chips options={RATINGS.map(([v, l]) => [v, l])} value={[data.ageRating]} onPick={(v) => set('ageRating', v as SubmissionData['ageRating'])} />
            </Field>
            {data.type !== 'serie' && (
              <Field label="Durée (minutes) *" error={err('durationMin')} htmlFor="f-dur">
                <input id="f-dur" type="number" min={1} max={300} value={data.durationMin || ''} onChange={(e) => set('durationMin', Number(e.target.value))} className={inputCls(err('durationMin'))} />
              </Field>
            )}
          </div>
        )}

        {step === 1 && (
          <div className="grid gap-[18px] md:grid-cols-2">
            <Field label="Réalisation *" error={err('director')} htmlFor="f-dir">
              <input id="f-dir" value={data.director} maxLength={60} onChange={(e) => set('director', e.target.value)} className={inputCls(err('director'))} />
            </Field>
            <Field label="Interprètes principaux (8 maximum)">
              <TagInput values={data.cast} max={8} onChange={(v) => set('cast', v)} placeholder="Nom, puis Entrée" />
            </Field>
            <Field label="Langues audio *" error={err('audioLanguages')} className="md:col-span-2">
              <Chips options={withPicked(options.languages, data.audioLanguages)} value={data.audioLanguages} onPick={(l) => set('audioLanguages', toggle(data.audioLanguages, l, 6))} multi />
            </Field>
            <Field label="Sous-titres" className="md:col-span-2">
              <Chips options={withPicked(options.languages, data.subtitleLanguages)} value={data.subtitleLanguages} onPick={(l) => set('subtitleLanguages', toggle(data.subtitleLanguages, l, 6))} multi />
            </Field>
            {data.type === 'serie' && <Seasons data={data} setData={setData} error={err('episodes')} />}
          </div>
        )}

        {step === 2 && (
          <div className="grid gap-6 md:grid-cols-[260px_minmax(0,1fr)]">
            <div>
              <div className="relative aspect-[2/3] w-full max-w-[260px] overflow-hidden rounded-card shadow-xl" style={{ boxShadow: `0 18px 40px -14px ${data.poster.palette[1]}88` }}>
                <PosterArt work={{ ...data.poster, title: data.title }} />
                <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(10,8,16,.88),rgba(10,8,16,0)_52%)]" />
                <div className="absolute inset-x-4 bottom-4">
                  <div className="mb-1 text-[9px] uppercase tracking-[0.3em] text-white/70">{COUNTRIES[data.country].name}</div>
                  <div className="text-xl font-extrabold leading-tight">{data.title || 'Titre de l’œuvre'}</div>
                </div>
              </div>
              <p className="mt-2 text-[11.5px] text-taupe">Aperçu de l’affiche provisoire, telle qu’elle apparaîtra dans le catalogue.</p>
            </div>
            <div className="flex flex-col gap-5">
              <Field label="Composition de l’affiche">
                <Chips options={ART_STYLES.map((s, i) => [s, `Motif ${i + 1}`])} value={[data.poster.artStyle]} onPick={(s) => set('poster', { ...data.poster, artStyle: s })} />
              </Field>
              <Field label="Palette">
                <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label="Palette">
                  {POSTER_PALETTES.map((p, i) => {
                    const on = p.join() === data.poster.palette.join();
                    return (
                      <button key={p.join()} type="button" role="radio" aria-checked={on} aria-label={`Palette ${i + 1}`} onClick={() => set('poster', { ...data.poster, palette: p })}
                        className={cn('flex h-9 overflow-hidden rounded-full border-2', on ? 'border-ember' : 'border-transparent')}>
                        {p.map((c) => <span key={c} className="w-5" style={{ background: c }} />)}
                      </button>
                    );
                  })}
                </div>
              </Field>
              <VideoUpload received={data.videoReceived} onReceived={(v) => set('videoReceived', v)} error={err('videoReceived')} />
              <Field label={`Durée de la bande-annonce (secondes, ${TRAILER_MAX_SEC} maximum) *`} error={err('trailerSec')} htmlFor="f-trailer">
                <input id="f-trailer" type="number" min={1} max={1200} value={data.trailerSec || ''} onChange={(e) => set('trailerSec', Number(e.target.value))} className={cn(inputCls(err('trailerSec')), 'max-w-[220px]')} />
              </Field>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-5">
            <Field label="Territoires de diffusion autorisés *" error={err('territories')}>
              <Chips options={TERRITORIES.map((c) => [c, c === 'WORLD' ? 'Monde entier' : COUNTRIES[c].name])} value={data.territories} multi
                onPick={(c) => set('territories', c === 'WORLD' ? ['WORLD'] : toggle(data.territories.filter((x) => x !== 'WORLD'), c))} />
            </Field>
            <p className="flex gap-2.5 rounded-xl border border-line bg-white/4 p-3 text-xs leading-relaxed text-sand"><Info className="size-4 shrink-0 text-amber" aria-hidden="true" />Hors de ces territoires, l’œuvre reste visible au catalogue mais indisponible au visionnage (règle déjà appliquée dans la démonstration avec le pays simulé).</p>
          </div>
        )}

        {step === 4 && (
          <div className="flex flex-col gap-5">
            <Field label="Mode d’accès proposé *">
              <div className="grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label="Mode d’accès">
                {ACCESS_OPTIONS.map((o) => {
                  const on = data.access === o.v;
                  return (
                    <button key={o.v} type="button" role="radio" aria-checked={on} onClick={() => set('access', o.v)}
                      className={cn('rounded-[14px] border p-3.5 text-left transition', on ? 'border-ember bg-ember/10' : 'border-line-2 hover:border-white/30')}>
                      <b className="block text-sm">{o.label}</b><span className="text-xs text-taupe">{o.hint}</span>
                    </button>
                  );
                })}
              </div>
            </Field>
            {(data.access === 'rental' || data.access === 'premium_or_rental') && (
              <Field label="Prix de location *" error={err('rentalTier')}>
                <Chips options={RENTAL_PRICES.map((p) => [String(p), `${formatMoney({ amount: p, currency: 'XOF' })} · Premium ${formatMoney(rentalPrice(rentalTermsForPrice(p), true))}`])} value={data.rentalTier ? [String(data.rentalTier)] : []}
                  onPick={(p) => set('rentalTier', Number(p) as SubmissionData['rentalTier'])} />
              </Field>
            )}
            <label className={cn('flex cursor-pointer gap-3 rounded-[14px] border p-4 text-[13px]', err('rightsDeclared') ? 'border-danger' : 'border-line-2')}>
              <input type="checkbox" checked={data.rightsDeclared} onChange={(e) => set('rightsDeclared', e.target.checked)} className="mt-0.5 size-4 accent-[#FF7A1A]" />
              <span>Je déclare détenir les droits de diffusion de cette œuvre pour les territoires indiqués. <span className="text-taupe">(Déclaration de démonstration, sans valeur contractuelle.)</span>
                {err('rightsDeclared') && <span className="mt-1 block text-[11.5px] text-danger-text">{err('rightsDeclared')}</span>}</span>
            </label>
            <p className="text-xs text-taupe">Le partage des revenus affiché dans « Statistiques et revenus » est une estimation de démonstration : aucun contrat n’est simulé.</p>
          </div>
        )}

        {step === 5 && <Recap data={data} issues={issues} onGo={(s) => { setShown(new Set([0, 1, 2, 3, 4])); go(s); }} />}
      </section>

      {state?.message && (
        <p role="status" className={cn('mt-4 flex items-center gap-2 rounded-xl border p-3 text-[13px]', state.ok ? 'border-green/40 bg-green/8 text-green-text' : 'border-danger/40 bg-danger/8 text-danger-text')}>
          {state.ok ? <Check className="size-4" /> : <CircleAlert className="size-4" />}{state.message}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        {step > 0 && <Button key="prev" type="button" variant="ghost" onClick={() => go(step - 1)}>Précédent</Button>}
        <div className="ml-auto flex flex-wrap gap-3">
          {editable && <Button key="draft" type="submit" name="intent" value="draft" variant="secondary" disabled={pending}>{pending ? 'Enregistrement…' : 'Enregistrer le brouillon'}</Button>}
          {step < STEPS.length - 1
            ? <Button key="next" type="button" onClick={next}>Continuer</Button>
            : editable && <Button key="submit" type="submit" name="intent" value="submit" disabled={pending}>{status === 'rejected' ? 'Resoumettre pour validation' : 'Soumettre pour validation'}</Button>}
        </div>
      </div>
    </form>
  );
}

// ------------------------------------------------------------------ éléments du formulaire
function inputCls(error?: string) {
  return cn('h-[50px] w-full rounded-field border bg-white/4 px-4 text-[15px] text-ivory outline-none transition focus:border-ember focus:shadow-[0_0_0_4px_rgba(255,122,26,.16)] [&>option]:bg-night', error ? 'border-danger' : 'border-line-2');
}

function Field({ label, error, hint, htmlFor, className, children }: { label: string; error?: string; hint?: string; htmlFor?: string; className?: string; children: React.ReactNode }) {
  const Tag = htmlFor ? 'label' : 'span';
  return (
    <div className={cn('flex flex-col gap-[7px]', className)} role={htmlFor ? undefined : 'group'} aria-label={htmlFor ? undefined : label}>
      <div className="flex items-center">
        <Tag {...(htmlFor ? { htmlFor } : {})} className="text-[12.5px] font-semibold text-sand">{label}</Tag>
        {hint && <span className="ml-auto text-[11px] text-taupe">{hint}</span>}
      </div>
      {children}
      {error && <p className="flex items-center gap-1.5 text-[11.5px] text-danger-text"><CircleAlert className="size-3.5" aria-hidden="true" />{error}</p>}
    </div>
  );
}

function Chips<T extends string>({ options, value, onPick, multi = false }: { options: (readonly [T, string])[] | [T, string][]; value: T[]; onPick: (v: T) => void; multi?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2" role={multi ? undefined : 'radiogroup'}>
      {options.map(([v, l]) => {
        const on = value.includes(v);
        return (
          <button key={v} type="button" onClick={() => onPick(v)} role={multi ? undefined : 'radio'} aria-checked={multi ? undefined : on} aria-pressed={multi ? on : undefined}
            className={cn('inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold transition', on ? 'border-ember bg-ember/15 text-ivory' : 'border-line-2 text-sand hover:border-white/30 hover:text-ivory')}>
            {on && multi && <Check className="size-3.5 text-amber" aria-hidden="true" />}{l}
          </button>
        );
      })}
    </div>
  );
}

function TagInput({ values, onChange, max, placeholder }: { values: string[]; onChange: (v: string[]) => void; max: number; placeholder: string }) {
  const [draft, setDraft] = useState('');
  const add = () => {
    const v = draft.trim().slice(0, 60);
    if (v && !values.includes(v) && values.length < max) onChange([...values, v]);
    setDraft('');
  };
  return (
    <div className="flex min-h-[50px] flex-wrap items-center gap-2 rounded-field border border-line-2 bg-white/4 px-3 py-2 focus-within:border-ember">
      {values.map((v) => (
        <span key={v} className="inline-flex h-7 items-center gap-1 rounded-full border border-ember/40 bg-ember/12 pl-3 pr-1.5 text-[12.5px] font-semibold">
          {v}<button type="button" onClick={() => onChange(values.filter((x) => x !== v))} aria-label={`Retirer ${v}`} className="rounded-full p-0.5 hover:bg-white/10"><X className="size-3.5" /></button>
        </span>
      ))}
      {values.length < max && (
        <input value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={add} placeholder={placeholder} aria-label="Ajouter un interprète"
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); } }}
          className="h-8 min-w-[140px] flex-1 bg-transparent text-[14px] outline-none placeholder:text-taupe" />
      )}
    </div>
  );
}

function Seasons({ data, setData, error }: { data: SubmissionData; setData: React.Dispatch<React.SetStateAction<SubmissionData>>; error?: string }) {
  const update = (fn: (s: SubmissionData['seasons']) => SubmissionData['seasons']) => setData((d) => ({ ...d, seasons: fn(structuredClone(d.seasons)) }));
  const seasons = data.seasons.length ? data.seasons : [{ episodes: [] }];
  return (
    <div className="md:col-span-2" role="group" aria-label="Saisons et épisodes">
      <div className="mb-3 flex items-center"><b className="text-[13px] text-sand">Saisons et épisodes *</b>
        <button type="button" onClick={() => update((s) => [...(s.length ? s : []), { episodes: [{ title: '', durationMin: 0 }] }])} disabled={seasons.length >= 10} className="ml-auto inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-amber"><Plus className="size-3.5" />Ajouter une saison</button>
      </div>
      <div className="flex flex-col gap-4">
        {seasons.map((s, si) => (
          <fieldset key={si} className="rounded-[14px] border border-line p-3.5">
            <legend className="px-1 text-[12.5px] font-bold">Saison {si + 1}</legend>
            <ol className="flex flex-col gap-2">
              {s.episodes.map((e, ei) => (
                <li key={ei} className="grid grid-cols-[2rem_minmax(0,1fr)_6.5rem_2rem] items-center gap-2">
                  <span className="text-xs font-bold text-taupe">É{ei + 1}</span>
                  <input aria-label={`Saison ${si + 1}, épisode ${ei + 1} : titre`} value={e.title} maxLength={80} placeholder="Titre de l’épisode"
                    onChange={(ev) => update((x) => { x[si].episodes[ei].title = ev.target.value; return x; })} className={cn(inputCls(), 'h-10 text-[14px]')} />
                  <input aria-label={`Saison ${si + 1}, épisode ${ei + 1} : durée en minutes`} type="number" min={1} max={240} value={e.durationMin || ''} placeholder="min"
                    onChange={(ev) => update((x) => { x[si].episodes[ei].durationMin = Number(ev.target.value); return x; })} className={cn(inputCls(), 'h-10 text-[14px]')} />
                  <button type="button" aria-label={`Supprimer l’épisode ${ei + 1}`} onClick={() => update((x) => { x[si].episodes.splice(ei, 1); return x; })} className="flex size-8 items-center justify-center rounded-full text-taupe hover:text-danger-text"><Trash2 className="size-4" /></button>
                </li>
              ))}
            </ol>
            <div className="mt-2.5 flex gap-4">
              <button type="button" onClick={() => update((x) => { x[si].episodes.push({ title: '', durationMin: 0 }); return x; })} disabled={s.episodes.length >= 30} className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-amber"><Plus className="size-3.5" />Ajouter un épisode</button>
              {seasons.length > 1 && <button type="button" onClick={() => update((x) => { x.splice(si, 1); return x; })} className="text-[12.5px] font-semibold text-taupe hover:text-danger-text">Supprimer la saison</button>}
            </div>
          </fieldset>
        ))}
      </div>
      {error && <p className="mt-2 flex items-center gap-1.5 text-[11.5px] text-danger-text"><CircleAlert className="size-3.5" />{error}</p>}
    </div>
  );
}

/** Envoi SIMULÉ : aucune lecture ni transmission du fichier ; seule une barre de progression est animée. */
function VideoUpload({ received, onReceived, error }: { received: boolean; onReceived: (v: boolean) => void; error?: string }) {
  const [file, setFile] = useState<{ name: string; size: number } | null>(null);
  const [pct, setPct] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);
  const simulate = (f: { name: string; size: number }) => {
    setFile(f);
    setPct(0);
    onReceived(false);
    if (timer.current) clearInterval(timer.current);
    let n = 0;
    timer.current = setInterval(() => {
      n = Math.min(100, n + 9);
      setPct(n);
      if (n >= 100) { clearInterval(timer.current!); onReceived(true); }
    }, 120);
  };
  const uploading = pct !== null && pct < 100;
  return (
    <div className={cn('rounded-[14px] border border-dashed p-4', error ? 'border-danger' : 'border-line-2')} role="group" aria-label="Fichier vidéo">
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-full bg-white/6 text-amber">{received ? <FileVideo className="size-5" /> : <CloudUpload className="size-5" />}</span>
        <div className="min-w-0 flex-1">
          <b className="block text-[13.5px]">{received ? (file?.name ?? 'Fichier vidéo reçu') : 'Fichier vidéo du film ou des épisodes *'}</b>
          <span className="text-[11.5px] text-taupe">Envoi simulé : le fichier reste sur votre appareil, rien n’est transmis.</span>
        </div>
        <label className="inline-flex h-[38px] cursor-pointer items-center rounded-full border border-line-2 bg-white/7 px-4 text-[13px] font-bold hover:bg-white/12">
          {received ? 'Remplacer' : 'Choisir un fichier'}
          {/* pas d'attribut name : le fichier n'est jamais inclus dans l'envoi du formulaire */}
          <input type="file" accept="video/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) simulate({ name: f.name, size: f.size }); e.target.value = ''; }} />
        </label>
        {!received && !uploading && <button type="button" onClick={() => simulate({ name: 'exemple-film-demo.mp4', size: 1_800_000_000 })} className="text-[12.5px] font-semibold text-amber underline underline-offset-4">Utiliser un fichier d’exemple</button>}
      </div>
      {pct !== null && (
        <div className="mt-3">
          <div className="h-1.5 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progression de l’envoi simulé">
            <div className="h-full rounded-full bg-ember transition-[width]" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-1.5 text-[11.5px] text-taupe">{uploading ? `Envoi simulé… ${pct} %` : `Reçu (simulation)${file ? ` · ${(file.size / 1e9).toFixed(1).replace('.', ',')} Go` : ''}`}</p>
        </div>
      )}
      {error && <p className="mt-2 flex items-center gap-1.5 text-[11.5px] text-danger-text"><CircleAlert className="size-3.5" />{error}</p>}
    </div>
  );
}

function Recap({ data, issues, onGo }: { data: SubmissionData; issues: SubmissionIssues; onGo: (step: number) => void }) {
  const list = Object.entries(issues) as [keyof SubmissionIssues, string][];
  const episodes = data.seasons.flatMap((s) => s.episodes).length;
  const rows: [string, string][] = [
    ['Titre', data.title || '—'],
    ['Type', `${TYPE_LABEL[data.type].one}${data.type === 'serie' ? ` · ${data.seasons.length} saison(s), ${episodes} épisode(s)` : data.durationMin ? ` · ${data.durationMin} min` : ''}`],
    ['Genres', data.genres.join(', ') || '—'],
    ['Pays · année', `${COUNTRIES[data.country].name} · ${data.year}`],
    ['Réalisation', data.director || '—'],
    ['Langues audio', data.audioLanguages.join(', ') || '—'],
    ['Sous-titres', data.subtitleLanguages.join(', ') || '—'],
    ['Vidéo', data.videoReceived ? 'Reçue (simulation)' : 'Non envoyée'],
    ['Bande-annonce', data.trailerSec ? `${Math.floor(data.trailerSec / 60)} min ${String(data.trailerSec % 60).padStart(2, '0')} s` : '—'],
    ['Territoires', data.territories.map((c) => (c === 'WORLD' ? 'Monde entier' : COUNTRIES[c].name)).join(', ')],
    ['Accès', ACCESS_OPTIONS.find((o) => o.v === data.access)!.label + (data.rentalTier && data.access !== 'free' && data.access !== 'premium' ? ` · ${formatMoney({ amount: data.rentalTier, currency: 'XOF' })}` : '')],
    ['Droits', data.rightsDeclared ? 'Déclarés' : 'Non déclarés'],
  ];
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <dl className="grid grid-cols-[minmax(0,9rem)_1fr] gap-x-4 gap-y-2.5 text-[13.5px]">
        {rows.map(([k, v]) => <div key={k} className="contents"><dt className="text-taupe">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
      </dl>
      <div>
        {list.length === 0 ? (
          <p className="flex gap-2.5 rounded-[14px] border border-green/40 bg-green/8 p-4 text-[13px] text-green-text"><Check className="size-5 shrink-0" />Fiche complète : vous pouvez la soumettre. L’administration l’examinera avant toute publication.</p>
        ) : (
          <div className="rounded-[14px] border border-danger/35 bg-danger/6 p-4">
            <b className="text-[13px] text-danger-text">À compléter avant de soumettre ({list.length})</b>
            <ul className="mt-2 flex flex-col gap-1.5 text-[12.5px]">
              {list.map(([k, m]) => (
                <li key={k}><button type="button" onClick={() => onGo(FIELD_STEP[k])} className="text-left text-sand underline decoration-white/20 underline-offset-4 hover:text-ivory">{STEPS[FIELD_STEP[k]]} : {m}</button></li>
              ))}
            </ul>
            <p className="mt-3 text-[11.5px] text-taupe">Vous pouvez enregistrer le brouillon et revenir plus tard.</p>
          </div>
        )}
      </div>
    </div>
  );
}

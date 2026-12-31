'use client';
import { useOptimistic, useState, useTransition } from 'react';
import { Check, Plus } from 'lucide-react';
import { voteLanguage } from '@/app/gouts';
import type { VoteKind } from '@/domain/demand';
import { t } from '@/i18n/fr';
import { cn } from './primitives';

export interface LanguageChoice { language: string; votes: number; mine: VoteKind | null }

function useVotes(workId: string, choices: LanguageChoice[]) {
  const [error, setError] = useState('');
  const [pending, start] = useTransition();
  const [shown, change] = useOptimistic(choices, (list, c: { language: string; kind: VoteKind | null }) =>
    list.map((x) => (x.language !== c.language ? x : { ...x, mine: c.kind, votes: x.votes + Number(!!c.kind) - Number(!!x.mine) })));
  const vote = (language: string, kind: VoteKind | null) => start(async () => {
    change({ language, kind });
    const r = await voteLanguage(workId, language, kind);
    setError(r.ok ? '' : r.message ?? '');
  });
  return { shown, vote, pending, error };
}

/** Choix des langues à demander pour une œuvre : sous-titres ou doublage, puis une ou plusieurs langues. */
export function LanguageVotes({ workId, choices }: { workId: string; choices: LanguageChoice[] }) {
  const { shown, vote, pending, error } = useVotes(workId, choices);
  const [kind, setKind] = useState<VoteKind>(choices.find((c) => c.mine)?.mine ?? 'subtitles');
  const pick = (k: VoteKind) => {
    setKind(k);
    for (const c of shown) if (c.mine && c.mine !== k) vote(c.language, k);
  };
  return (
    <div>
      <fieldset className="mb-3 flex flex-wrap items-center gap-2 text-[13px]">
        <legend className="float-left mr-1 py-1 text-sand">{t.voices.kind}</legend>
        {(['subtitles', 'audio'] as const).map((k) => (
          <label key={k} className={cn('flex h-8 cursor-pointer items-center rounded-full border px-3 text-xs font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-amber', kind === k ? 'border-ivory bg-ivory text-ink' : 'border-line-2 text-sand hover:text-ivory')}>
            <input type="radio" name={`kind-${workId}`} className="sr-only" checked={kind === k} onChange={() => pick(k)} />{t.voices[k]}
          </label>
        ))}
      </fieldset>
      <ul className="flex flex-wrap gap-2">
        {shown.map((c) => (
          <li key={c.language}>
            <button type="button" aria-pressed={!!c.mine} disabled={pending} onClick={() => vote(c.language, c.mine ? null : kind)}
              className={cn('flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition', c.mine ? 'border-green/60 bg-green/12 text-green-text' : 'border-line-2 bg-white/3 text-sand hover:border-ember hover:text-amber')}>
              {c.mine ? <Check className="size-4" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}{c.language}
              {c.votes > 0 && <span className="text-xs font-medium text-sand">{t.voices.votes(c.votes)}</span>}
            </button>
          </li>
        ))}
      </ul>
      {error && <p role="alert" className="mt-2.5 text-[12.5px] text-danger-text">{error}</p>}
    </div>
  );
}

/** Demande en un geste, pour une langue donnée (page Voix du pays). */
export function AskButton({ workId, title, choice }: { workId: string; title: string; choice: LanguageChoice }) {
  const { shown: [c], vote, pending, error } = useVotes(workId, [choice]);
  return (
    <>
      <button type="button" aria-pressed={!!c.mine} disabled={pending} onClick={() => vote(c.language, c.mine ? null : 'subtitles')}
        className={cn('mt-2.5 flex min-h-9 w-full items-center justify-center gap-1.5 rounded-full border px-3 text-xs font-bold', c.mine ? 'border-green/60 bg-green/12 text-green-text' : 'border-line-2 text-ivory hover:border-ember hover:text-amber')}>
        {c.mine ? <Check className="size-3.5" aria-hidden="true" /> : <Plus className="size-3.5" aria-hidden="true" />}{c.mine ? 'Demandé' : 'Demander'}<span className="sr-only"> « {title} » en {c.language.toLowerCase()}</span>
      </button>
      <p className="mt-1.5 text-center text-[11.5px] text-taupe">{t.voices.votes(c.votes)}</p>
      {error && <p role="alert" className="text-[11.5px] text-danger-text">{error}</p>}
    </>
  );
}

import { requestable } from '@/domain/demand';
import type { Work } from '@/domain/types';
import { readState } from '@/services/session';
import { taxonomy } from '@/services/settings';
import { myVotes, voteTotals } from '@/services/taste';
import { t } from '@/i18n/fr';
import { ButtonLink } from './primitives';
import { LanguageVotes } from './voices-client';

/** « Voix du pays » sur une fiche. Lit la session : à placer dans un <Suspense>. */
export async function VoicesCard({ work }: { work: Work }) {
  const [{ languages }, totals, mine, s] = await Promise.all([taxonomy(), voteTotals(), myVotes(), readState()]);
  const choices = requestable(work, languages).map((language) => ({
    language,
    votes: totals.filter((v) => v.work_id === work.id && v.language === language).reduce((n, v) => n + v.votes, 0),
    mine: mine.find((v) => v.work_id === work.id && v.language === language)?.kind ?? null,
  }));
  if (!choices.length) return null;
  return (
    <section className="mt-7 rounded-panel border border-line bg-white/4 p-5" aria-labelledby="voix">
      <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-amber">{t.voices.name}</p>
      <h2 id="voix" className="mt-1.5 text-lg font-bold">{t.voices.cardTitle}</h2>
      <p className="mb-4 mt-1 text-[13.5px] text-sand">{t.voices.cardText}</p>
      {s ? <LanguageVotes workId={work.id} choices={choices} /> : <ButtonLink href={`/connexion?suite=/oeuvre/${work.slug}`} variant="secondary" size="sm">{t.voices.login}</ButtonLink>}
      <p className="mt-3.5 text-[11.5px] text-taupe">{t.voices.note}</p>
    </section>
  );
}

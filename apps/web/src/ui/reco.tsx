import type { Reason } from '@/domain/recommend';
import type { Work } from '@/domain/types';
import { t } from '@/i18n/fr';
import { PosterCard } from './cards';
import { LessLike } from './reco-client';

export function reasonText(r: Reason): string {
  switch (r.kind) {
    case 'loved': case 'picked': case 'finished': case 'listed': return t.reco[r.kind](r.title);
    case 'language': return t.reco.language(r.language);
    default: return t.reco[r.kind];
  }
}

/** Affiche proposée, avec sa raison toujours visible et la possibilité de la refuser. */
export function RecoCard({ work, reason, canRefuse }: { work: Work; reason: Reason; canRefuse: boolean }) {
  return (
    <div className="w-[138px] shrink-0 sm:w-[176px]">
      <PosterCard work={work} />
      <p className="mt-2.5 text-[12px] leading-snug text-sand">{reasonText(reason)}</p>
      {canRefuse && <LessLike workId={work.id} title={work.title} genre={work.genres[0]} />}
    </div>
  );
}

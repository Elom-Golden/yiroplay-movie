/**
 * Planification des coupures publicitaires (Q17, règles validées en phase 2).
 * Uniquement pour les comptes gratuits sur les contenus gratuits ; jamais pour Premium (Q13).
 */

export const AD_RULES = {
  maxBreakSec: 30,
  skippableAfterSec: 5,
  midrollEveryMin: 20,
  maxBreaks: 3,
  noAdInLastMin: 5,
  noAdAfterResumeMin: 3,
} as const;

export interface AdBreak {
  /** Position dans la vidéo, en secondes (0 = pré-roll). */
  atSec: number;
  kind: 'preroll' | 'midroll';
}

/**
 * @param durationSec durée du contenu
 * @param cuePointsSec points de montage définis par l'administration (facultatif)
 */
export function planAdBreaks(durationSec: number, cuePointsSec: number[] = []): AdBreak[] {
  const breaks: AdBreak[] = [{ atSec: 0, kind: 'preroll' }];
  const min = durationSec / 60;
  if (min < 15) return breaks;

  const latest = durationSec - AD_RULES.noAdInLastMin * 60;
  let wanted: number[];
  if (min <= 45) wanted = [durationSec / 2];
  else {
    wanted = [];
    for (let t = AD_RULES.midrollEveryMin * 60; t < latest && wanted.length < AD_RULES.maxBreaks; t += AD_RULES.midrollEveryMin * 60) wanted.push(t);
  }
  // Recaler chaque coupure sur le point de montage le plus proche (± 3 min), s'il existe.
  for (const w of wanted) {
    const near = cuePointsSec.filter((c) => Math.abs(c - w) <= 180).sort((a, b) => Math.abs(a - w) - Math.abs(b - w))[0];
    const at = Math.round(near ?? w);
    if (at > 0 && at < latest) breaks.push({ atSec: at, kind: 'midroll' });
  }
  return breaks;
}

/**
 * Coupure à déclencher en atteignant `positionSec`, compte tenu des coupures déjà vues
 * et de la dernière reprise de lecture.
 */
export function dueBreak(
  breaks: AdBreak[],
  positionSec: number,
  seenAtSec: Set<number>,
  resumedAtSec: number | null,
): AdBreak | null {
  const candidates = breaks.filter((b) => b.atSec <= positionSec && !seenAtSec.has(b.atSec));
  if (!candidates.length) return null;
  const b = candidates[candidates.length - 1]; // après un saut : une seule coupure, la dernière franchie
  if (resumedAtSec !== null && b.kind === 'midroll' && positionSec - resumedAtSec < AD_RULES.noAdAfterResumeMin * 60) return null;
  return b;
}

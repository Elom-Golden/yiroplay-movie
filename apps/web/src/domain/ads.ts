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
  /** Enchaînement d'épisodes : une pré-roll au plus par tranche de 30 min. */
  prerollEveryMin: 30,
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
  durationSec?: number,
): AdBreak | null {
  // Jamais dans les 5 dernières minutes, même après un saut en avant ou une coupure retardée par une reprise.
  if (durationSec !== undefined && positionSec > 0 && positionSec >= durationSec - AD_RULES.noAdInLastMin * 60) return null;
  const candidates = breaks.filter((b) => b.atSec <= positionSec && !seenAtSec.has(b.atSec));
  if (!candidates.length) return null;
  const b = candidates[candidates.length - 1]; // après un saut : une seule coupure, la dernière franchie
  if (resumedAtSec !== null && b.kind === 'midroll' && positionSec - resumedAtSec < AD_RULES.noAdAfterResumeMin * 60) return null;
  return b;
}

/** Pré-roll au lancement : toujours pour une œuvre seule ; pour une série, une par tranche de 30 min. */
export function needsPreroll(o: { isEpisode: boolean; lastPrerollAt: number | null; now: number }): boolean {
  return !o.isEpisode || o.lastPrerollAt === null || o.now - o.lastPrerollAt >= AD_RULES.prerollEveryMin * 60_000;
}

/**
 * Spots d'une coupure : 2 en pré-roll d'un long-métrage, 1 sinon ; 30 s au total au maximum.
 * `turn` fait tourner les campagnes d'une coupure à l'autre.
 */
export function pickSpots<T extends { id: string; durationSec: number }>(spots: readonly T[], brk: AdBreak, workDurationSec: number, turn: number): T[] {
  const wanted = brk.kind === 'preroll' && workDurationSec > 45 * 60 ? 2 : 1;
  const out: T[] = [];
  let total = 0;
  for (let i = 0; i < spots.length && out.length < wanted; i++) {
    const s = spots[(turn + i) % spots.length];
    if (total + s.durationSec > AD_RULES.maxBreakSec || out.some((x) => x.id === s.id)) continue;
    out.push(s);
    total += s.durationSec;
  }
  return out;
}

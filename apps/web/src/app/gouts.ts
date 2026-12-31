'use server';
/** Goûts du spectateur et demandes de langues. Chaque action revérifie la session et les valeurs reçues. */
import { refresh, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requestable } from '@/domain/demand';
import { getWork, getWorksByIds } from '@/services/catalog';
import { db, eq, isMissing } from '@/services/db';
import { allow } from '@/services/rate-limit';
import { readCountry, readState } from '@/services/session';
import { taxonomy } from '@/services/settings';
import { castVote, DEMAND_TAG, readTastes } from '@/services/taste';
import type { SaveState } from './admin/offres';

const NOT_READY: SaveState = { ok: false, message: 'La base de démonstration n’est pas à jour : ce choix ne peut pas être enregistré.' };
const Id = z.string().min(1).max(80).regex(/^[a-z0-9-]+$/);

async function viewer() {
  const s = await readState();
  if (!s) redirect('/connexion?suite=/compte/gouts');
  return s;
}
async function guarded(run: () => Promise<SaveState>): Promise<SaveState> {
  try {
    return await run();
  } catch (e) {
    if (isMissing(e)) return NOT_READY;
    throw e;
  }
}
const save = (userId: string, patch: object) => db.insert('tastes', { user_id: userId, ...patch, updated_at: new Date().toISOString() }, { upsert: true, onConflict: 'user_id' });

export async function saveTastes(_prev: SaveState | null, data: FormData): Promise<SaveState> {
  const s = await viewer();
  const known = new Set((await taxonomy()).languages);
  const languages = [...new Set(data.getAll('language').map(String))].filter((l) => known.has(l)).slice(0, 20);
  const ids = z.array(Id).max(60).safeParse(data.getAll('pick').map(String));
  if (!ids.success) return { ok: false, message: 'Choix invalide.' };
  if (new Set(ids.data).size > 3) return { ok: false, message: 'Choisissez trois œuvres au plus.' };
  const picks = (await getWorksByIds([...new Set(ids.data)])).map((w) => w.id);
  return guarded(async () => {
    await save(s.userId, { languages, picks });
    refresh();
    return { ok: true, message: 'Vos goûts sont enregistrés. L’accueil en tient compte.' };
  });
}

/** « Moins de ce genre » : le genre principal de l'œuvre passe en fin de liste ; réversible dans Mes goûts. */
export async function lessLike(workId: string): Promise<SaveState> {
  const s = await viewer();
  const work = await getWork(Id.parse(workId));
  if (!work) return { ok: false, message: 'Œuvre introuvable.' };
  return guarded(async () => {
    const { input } = await readTastes();
    await save(s.userId, { less: [...new Set([...input.tastes.less, work.genres[0]])].slice(-20) });
    refresh();
    return { ok: true, message: `Vous verrez moins de ce genre : ${work.genres[0].toLowerCase()}.` };
  });
}

export async function allowGenre(_prev: SaveState | null, data: FormData): Promise<SaveState> {
  const s = await viewer();
  const genre = String(data.get('genre') ?? '');
  return guarded(async () => {
    const { input } = await readTastes();
    await save(s.userId, { less: input.tastes.less.filter((g) => g !== genre) });
    refresh();
    return { ok: true, message: `Le genre « ${genre.slice(0, 40)} » revient dans vos propositions.` };
  });
}

/** Repart de zéro sans effacer Ma liste, l'historique ni les réactions : ils ne comptent simplement plus. */
export async function resetTastes(): Promise<SaveState> {
  const s = await viewer();
  return guarded(async () => {
    await save(s.userId, { languages: [], picks: [], less: [], reset_at: new Date().toISOString() });
    refresh();
    return { ok: true, message: 'Vos goûts sont remis à zéro.' };
  });
}

export type VoteResult = { ok: boolean; message?: string };
const Vote = z.object({ workId: Id, language: z.string().min(2).max(40), kind: z.enum(['audio', 'subtitles']).nullable() });

/** Demande une langue pour une œuvre ; `kind: null` retire la demande. */
export async function voteLanguage(workId: string, language: string, kind: 'audio' | 'subtitles' | null): Promise<VoteResult> {
  const v = Vote.parse({ workId, language, kind });
  const [s, work, { languages }] = await Promise.all([readState(), getWork(v.workId), taxonomy()]);
  if (!s) redirect('/connexion');
  if (!work) return { ok: false, message: 'Œuvre introuvable.' };
  if (!(await allow('vote', s.userId, 60, 3600))) return { ok: false, message: 'Trop de demandes en peu de temps. Réessayez dans une heure.' };
  try {
    if (v.kind === null) await db.remove('language_votes', { user_id: eq(s.userId), work_id: eq(work.id), language: eq(v.language) });
    else {
      if (!requestable(work, languages).includes(v.language)) return { ok: false, message: 'Cette langue ne peut pas être demandée pour cette œuvre.' };
      if ((await castVote(s.userId, work.id, v.language, v.kind, await readCountry())) === 'full') return { ok: false, message: 'Trois langues au plus par œuvre. Retirez-en une pour en demander une autre.' };
    }
  } catch (e) {
    if (isMissing(e)) return { ok: false, message: NOT_READY.message };
    throw e;
  }
  updateTag(DEMAND_TAG);
  refresh();
  return { ok: true };
}

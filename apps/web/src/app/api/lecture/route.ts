/**
 * Suivi de lecture. Route HTTP plutôt qu'une Server Action : le navigateur doit pouvoir
 * l'appeler avec `sendBeacon` quand la page se ferme. Le cookie de session étant « SameSite=Lax »,
 * un autre site ne peut pas l'utiliser au nom du spectateur.
 */
import { z } from 'zod';
import { AD_SPOTS } from '@/data/media';
import { logAdEvent, saveProgress, startPlayback } from '@/services/playback';

const id = z.string().min(1).max(80).regex(/^[a-z0-9-]+$/);
const Body = z.discriminatedUnion('type', [
  z.object({ type: z.literal('start'), workId: id }),
  z.object({ type: z.literal('progress'), workId: id, episodeId: id.or(z.literal('')), positionSec: z.number().min(0).max(86_400) }),
  z.object({ type: z.literal('ad'), workId: id, spotId: z.enum(AD_SPOTS.map((s) => s.id) as [string, ...string[]]), campaignId: z.uuid().optional(), breakKind: z.enum(['preroll', 'midroll']), kind: z.enum(['impression', 'complete', 'skip']) }),
]);
export type PlaybackEvent = z.infer<typeof Body>;

export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: 'Requête invalide' }, { status: 400 });
  const b = parsed.data;
  const ok = b.type === 'start' ? await startPlayback(b.workId)
    : b.type === 'progress' ? await saveProgress(b.workId, b.episodeId, b.positionSec)
    : await logAdEvent(b.workId, b);
  return ok ? new Response(null, { status: 204 }) : Response.json({ error: 'Accès refusé' }, { status: 403 });
}

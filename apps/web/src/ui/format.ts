/** Mises en forme françaises partagées. */
export function formatDuration(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${String(m).padStart(2, '0')}` : `${h} h`;
}

const LOME = 'Africa/Lome'; // référence du projet : l'heure affichée ne dépend pas du serveur
/** « 21 janvier 2027 » */
export const formatDay = (d: string | Date) => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: LOME });
/** « 31 décembre à 13:40 » : pour un pass de 24 h, l'heure compte. */
export const formatDayTime = (d: string | Date) => `${new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', timeZone: LOME })} à ${new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: LOME })}`;
/** « il y a 2 h », « hier », « 18 déc. » */
export function formatAgo(d: string, now: Date): string {
  const min = Math.max(0, Math.floor((now.getTime() - new Date(d).getTime()) / 60_000));
  if (min < 1) return 'À l’instant';
  if (min < 60) return `Il y a ${min} min`;
  if (min < 1440) return `Il y a ${Math.floor(min / 60)} h`;
  return min < 2880 ? 'Hier' : new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', timeZone: LOME });
}

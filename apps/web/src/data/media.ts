/**
 * Vidéos de DÉMONSTRATION (Q31) : films libres de la Blender Foundation, toujours crédités,
 * jamais présentés comme l'œuvre africaine de la fiche. Remplacer une vidéo par un extrait
 * partenaire revient à changer sa source ici, sans toucher au lecteur.
 * Listes HLS : scripts/media/build-hls.py · Spots : scripts/media/build-spots.mjs
 */
import type { Work } from '@/domain/types';

export interface MediaSource {
  id: string;
  title: string;
  /** Flux HLS. */
  src: string;
  durationSec: number;
  /** Début du générique de fin. */
  creditsAtSec: number;
  subtitles: { lang: string; label: string; src: string }[];
  /** « original » : la vidéo est l'œuvre elle-même, et non un film libre qui la remplace. */
  source: 'demo_libre' | 'partenaire' | 'original';
  credit: string;
  licence?: string;
  licenceUrl?: string;
}

const CC_BY_3 = { source: 'demo_libre', licence: 'CC BY 3.0', licenceUrl: 'https://creativecommons.org/licenses/by/3.0/deed.fr' } as const;
const subs = (dir: string) => [
  { lang: 'fr', label: 'Français', src: `/demo/${dir}/fr.vtt` },
  { lang: 'en', label: 'Anglais', src: `/demo/${dir}/en.vtt` },
];

export const DEMO_FILMS = {
  sintel: { id: 'sintel', title: 'Sintel', src: '/demo/sintel/master.m3u8', durationSec: 888, creditsAtSec: 745, subtitles: subs('sintel'), credit: '© Blender Foundation | durian.blender.org', ...CC_BY_3 },
  tears: { id: 'tears-of-steel', title: 'Tears of Steel', src: '/demo/tears-of-steel/master.m3u8', durationSec: 734, creditsAtSec: 587, subtitles: subs('tears-of-steel'), credit: '© Blender Foundation | mango.blender.org', ...CC_BY_3 },
} satisfies Record<string, MediaSource>;

/** Œuvres dont la vraie vidéo est disponible. */
const OWN_FILMS: Record<string, MediaSource> = {
  'premier-regard': { id: 'premier-regard', title: 'Premier regard, premier danger scolaire', src: '/demo/premier-regard/master.m3u8', durationSec: 199, creditsAtSec: 192, subtitles: subs('premier-regard'), source: 'original', credit: 'd’après une histoire de Joël · voix de synthèse' },
};

/** Même vidéo à chaque visite ; Tears of Steel (langage plus cru) seulement à partir de 13+. */
export function mediaFor(work: Pick<Work, 'id' | 'ageRating'>): MediaSource {
  if (OWN_FILMS[work.id]) return OWN_FILMS[work.id];
  if (work.ageRating === 'TP' || work.ageRating === '10+') return DEMO_FILMS.sintel;
  const n = [...work.id].reduce((a, c) => a + c.charCodeAt(0), 0);
  return n % 2 ? DEMO_FILMS.tears : DEMO_FILMS.sintel;
}

export interface AdSpot { id: string; title: string; advertiser: string; src: string; durationSec: number }

/** Campagnes fictives : auto-promotion et marques inventées (Q17). */
export const AD_SPOTS: readonly AdSpot[] = [
  { id: 'yiroplay-partout', title: 'Le cinéma africain, partout', advertiser: 'Auto-promotion Yiroplay', src: '/demo/spots/yiroplay-partout.mp4', durationSec: 12 },
  { id: 'cafe-zolane', title: 'Le matin commence ici', advertiser: 'Café Zolané, marque fictive', src: '/demo/spots/cafe-zolane.mp4', durationSec: 15 },
  { id: 'zemiko', title: 'La ville, à votre rythme', advertiser: 'Zemiko, marque fictive', src: '/demo/spots/zemiko.mp4', durationSec: 10 },
];

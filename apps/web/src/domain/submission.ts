/**
 * Fiche d'une œuvre soumise par un producteur (CdC 6.2, PDF « Soumettre une œuvre »).
 * Deux niveaux de validation :
 *  - brouillon : seul le titre est exigé, le reste peut être incomplet ;
 *  - soumission : la fiche doit être complète et cohérente pour être examinée.
 * TypeScript pur + Zod : réutilisable tel quel par une API ou l'application mobile.
 */
import { z } from 'zod';
import type { AccessMode, CountryCode, Credit, Person, Season, Work, WorkType } from './types';
import { MARKET_CODES } from './markets';
import { rentalTermsForPrice } from './pricing';
import type { MarketCode } from './types';

/** Genre ou langue : la liste autorisée est tenue par l'administration et vérifiée à l'enregistrement. */
const TaxonomyName = z.string().trim().min(2).max(40);
/** Pays d'origine d'une œuvre ou d'un producteur : l'Afrique ; la diaspora est un territoire de diffusion. */
const DIASPORA: readonly string[] = ['FR', 'US', 'CA'];
export const ORIGIN_COUNTRIES = MARKET_CODES.filter((c) => !DIASPORA.includes(c)) as [MarketCode, ...MarketCode[]];
export const TERRITORIES = ['WORLD', ...MARKET_CODES] as ['WORLD', ...MarketCode[]];
export const ART_STYLES = ['sun', 'silh', 'beam', 'ring', 'bands', 'letter', 'wave'] as const;

/** Palettes d'affiche provisoire proposées au producteur (tirées de la direction artistique « Crépuscule »). */
export const POSTER_PALETTES: [string, string, string][] = [
  ['#FFB347', '#C2410C', '#2A1420'],
  ['#FF9A3D', '#6B1F3A', '#140E1C'],
  ['#5BD455', '#1F5A3A', '#0C1A14'],
  ['#F2C14E', '#7A4B12', '#1C130A'],
  ['#9AB6FF', '#2B3A7A', '#0E1024'],
  ['#FF8A8D', '#7A1F2E', '#1A0C12'],
];

export const TRAILER_MAX_SEC = 180;

const trim = (max: number) => z.string().trim().max(max);
const hex = z.string().regex(/^#[0-9A-Fa-f]{6}$/);

const EpisodeSchema = z.object({ title: trim(80).default(''), durationMin: z.coerce.number().int().min(0).max(240).default(0) });
const SeasonSchema = z.object({ episodes: z.array(EpisodeSchema).max(30).default([]) });

/** Forme stockée (brouillon toléré). */
export const SubmissionDraftSchema = z.object({
  title: trim(80).min(1, 'Indiquez au moins le titre pour enregistrer le brouillon.'),
  type: z.enum(['film', 'serie', 'documentaire', 'court-metrage']).default('film'),
  synopsis: trim(600).default(''),
  genres: z.array(TaxonomyName).max(2, '2 genres maximum.').default([]),
  country: z.enum(ORIGIN_COUNTRIES).default('TG'),
  year: z.coerce.number().int().min(1960).max(2027).default(2026),
  ageRating: z.enum(['TP', '10+', '13+', '16+', '18+']).default('TP'),
  durationMin: z.coerce.number().int().min(0).max(300).default(0),
  director: trim(60).default(''),
  cast: z.array(trim(60)).max(8).default([]),
  audioLanguages: z.array(TaxonomyName).max(6).default([]),
  subtitleLanguages: z.array(TaxonomyName).max(6).default([]),
  seasons: z.array(SeasonSchema).max(10).default([]),
  poster: z.object({ artStyle: z.enum(ART_STYLES).default('sun'), palette: z.tuple([hex, hex, hex]).default(POSTER_PALETTES[0]) }).default({ artStyle: 'sun', palette: POSTER_PALETTES[0] }),
  /** Envoi vidéo SIMULÉ : seul le fait « fichier reçu » est conservé, aucun fichier n'est transmis. */
  videoReceived: z.boolean().default(false),
  trailerSec: z.coerce.number().int().min(0).max(1200).default(0),
  territories: z.array(z.enum(TERRITORIES)).max(TERRITORIES.length).default(['WORLD']),
  access: z.enum(['free', 'premium', 'rental', 'premium_or_rental']).default('premium'),
  rentalTier: z.union([z.literal(500), z.literal(1000), z.literal(1500)]).nullable().default(null),
  rightsDeclared: z.boolean().default(false),
});
export type SubmissionData = z.infer<typeof SubmissionDraftSchema>;

export type SubmissionIssues = Partial<Record<keyof SubmissionData | 'episodes', string>>;

/** Vérifie qu'une fiche est complète pour être soumise ; renvoie les problèmes par champ (en français). */
export function submissionIssues(d: SubmissionData): SubmissionIssues {
  const e: SubmissionIssues = {};
  if (d.synopsis.length < 40) e.synopsis = 'Le synopsis doit compter au moins 40 caractères.';
  if (!d.genres.length) e.genres = 'Choisissez au moins un genre.';
  if (d.director.length < 2) e.director = 'Indiquez la réalisatrice ou le réalisateur.';
  if (!d.audioLanguages.length) e.audioLanguages = 'Indiquez au moins une langue audio.';
  if (d.type === 'serie') {
    const eps = d.seasons.flatMap((s) => s.episodes);
    if (!eps.length) e.episodes = 'Une série doit compter au moins un épisode.';
    else if (eps.some((x) => !x.title || x.durationMin < 1)) e.episodes = 'Chaque épisode doit avoir un titre et une durée.';
  } else if (d.durationMin < 1) {
    e.durationMin = 'Indiquez la durée.';
  } else if (d.type === 'court-metrage' && d.durationMin > 59) {
    e.durationMin = 'Un court-métrage dure moins de 60 minutes.';
  }
  if (!d.videoReceived) e.videoReceived = 'Ajoutez le fichier vidéo (envoi simulé).';
  if (d.trailerSec < 1) e.trailerSec = 'Indiquez la durée de la bande-annonce.';
  else if (d.trailerSec > TRAILER_MAX_SEC) e.trailerSec = 'La bande-annonce ne doit pas dépasser 3 minutes.';
  if (!d.territories.length) e.territories = 'Choisissez au moins un territoire.';
  if ((d.access === 'rental' || d.access === 'premium_or_rental') && !d.rentalTier) e.rentalTier = 'Choisissez un prix de location.';
  if (!d.rightsDeclared) e.rightsDeclared = 'Vous devez déclarer détenir les droits de diffusion.';
  return e;
}

export function isComplete(d: SubmissionData): boolean {
  return Object.keys(submissionIssues(d)).length === 0;
}

/** « Les Gardiens du Mono » → « les-gardiens-du-mono » */
export function slugify(title: string): string {
  return title.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[’']/g, '-').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'oeuvre';
}

/** Durée moyenne d'un épisode (séries) ou durée du film. */
export function effectiveDuration(d: SubmissionData): number {
  if (d.type !== 'serie') return d.durationMin;
  const eps = d.seasons.flatMap((s) => s.episodes).filter((x) => x.durationMin > 0);
  return eps.length ? Math.round(eps.reduce((a, x) => a + x.durationMin, 0) / eps.length) : 0;
}

/**
 * Transforme une production publiée en œuvre du catalogue.
 * Les personnes citées sont propres à la fiche (identifiants préfixés par l'identifiant de l'œuvre).
 */
export function submissionToWork(p: { id: string; slug: string; producerId: string; publishedAt: string; data: SubmissionData }): { work: Work; people: Person[] } {
  const d = p.data;
  const people: Person[] = [];
  const credits: Credit[] = [];
  const add = (name: string, role: Credit['role']) => {
    if (!name) return;
    const id = `${p.slug}~${people.length}`;
    people.push({ id, name });
    credits.push({ personId: id, role });
  };
  add(d.director, 'realisation');
  d.cast.filter(Boolean).forEach((n) => add(n, 'interpretation'));
  const seasons: Season[] | undefined = d.type === 'serie'
    ? d.seasons.map((s, i) => ({
        number: i + 1,
        episodes: s.episodes.map((e, k) => ({ id: `${p.slug}-s${i + 1}e${k + 1}`, number: k + 1, title: e.title, durationMin: e.durationMin, synopsis: '' })),
      }))
    : undefined;
  const duration = effectiveDuration(d);
  const work: Work = {
    id: p.slug,
    slug: p.slug,
    title: d.title,
    type: d.type as WorkType,
    format: d.type === 'court-metrage' || (d.type !== 'serie' && duration < 60) ? 'court' : 'long',
    labels: ['nouveaute'],
    genres: d.genres,
    country: d.country as CountryCode,
    year: d.year,
    durationMin: duration,
    synopsis: d.synopsis,
    audioLanguages: d.audioLanguages,
    subtitleLanguages: d.subtitleLanguages,
    ageRating: d.ageRating,
    access: d.access as AccessMode,
    rental: d.rentalTier && (d.access === 'rental' || d.access === 'premium_or_rental') ? rentalTermsForPrice(d.rentalTier) : undefined,
    territories: d.territories as CountryCode[],
    credits,
    creditNames: Object.fromEntries(people.map((x) => [x.id, x.name])),
    producerId: p.producerId,
    seasons,
    palette: d.poster.palette,
    artStyle: d.poster.artStyle,
    popularity: 60,
    publishedAt: p.publishedAt,
    status: 'published',
  };
  return { work, people };
}

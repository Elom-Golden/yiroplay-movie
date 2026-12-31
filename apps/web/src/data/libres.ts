/**
 * Rubrique « Films libres » : de VRAIS films, sous leur vrai titre, publiés par leurs auteurs sous licence
 * Creative Commons Attribution (usage commercial permis, auteurs à citer). À la différence du reste du
 * catalogue, rien n'est fictif ici : la vidéo lue est bien celle de la fiche.
 * Vidéos : public/demo/libres/ (réencodées par scripts/media/encode-libres.py).
 */
import type { CountryCode, Person, Work } from '@/domain/types';
import type { MediaSource } from './media';

/** Version non précisée par la source : on renvoie à sa page de licences. */
const CC_BY = { licence: 'CC BY', licenceUrl: 'https://horscine.org/licences/#ccby' };
const CC_BY_3 = { licence: 'CC BY 3.0', licenceUrl: 'https://creativecommons.org/licenses/by/3.0/deed.fr' };
/** Version lue au générique du film ou sur la page officielle. */
const CC_BY_4 = { licence: 'CC BY 4.0', licenceUrl: 'https://creativecommons.org/licenses/by/4.0/deed.fr' };
const BLENDER = '© Blender Foundation | studio.blender.org';

interface FreeFilm {
  id: string; title: string; type?: Work['type']; genres: string[]; country: CountryCode; year: number; age: Work['ageRating'];
  synopsis: string; audio?: string[]; producerId: string; directors: string[]; palette: Work['palette'];
  durationSec: number; creditsAtSec: number; credit: string; licence: { licence: string; licenceUrl: string }; sourceUrl: string;
}

const FILMS: FreeFilm[] = [
  {
    id: 'spring', title: 'Spring', genres: ['Animation', 'Fantastique et surnaturel'], country: 'NL', year: 2019, age: '10+',
    synopsis: 'Une bergère et son chien affrontent d’anciens esprits pour que le printemps revienne et que le cycle des saisons continue.',
    producerId: 'blender-studio', directors: ['Andy Goralczyk'], palette: ['#CFE3D2', '#5E8C6A', '#18261F'],
    durationSec: 464, creditsAtSec: 416, credit: '© Blender Foundation | cloud.blender.org/spring', licence: CC_BY_4, sourceUrl: 'https://studio.blender.org/films/spring/pages/about/',
  },
  {
    id: 'charge', title: 'Charge', genres: ['Animation', 'Action'], country: 'NL', year: 2022, age: '13+',
    synopsis: 'Dans un monde à court d’énergie, un vieil homme s’introduit dans une usine de batteries. Un redoutable robot de sécurité l’y attend.',
    producerId: 'blender-studio', directors: ['Hjalti Hjálmarsson'], palette: ['#F2A65A', '#9A3B1E', '#160E0C'],
    durationSec: 262, creditsAtSec: 190, credit: BLENDER, licence: CC_BY_4, sourceUrl: 'https://horscine.org/film/charge/',
  },
  {
    id: 'wing-it', title: 'Wing It!', genres: ['Animation', 'Comédie'], country: 'NL', year: 2023, age: 'TP',
    synopsis: 'Un ingénieur méticuleux reçoit la visite d’un aspirant pilote un peu trop enthousiaste. Les voilà partis dans une navette hors de contrôle.',
    producerId: 'blender-studio', directors: ['Rik Schutte'], palette: ['#F2B25C', '#3E5FA8', '#1A1530'],
    durationSec: 238, creditsAtSec: 182, credit: BLENDER, licence: CC_BY_4, sourceUrl: 'https://horscine.org/film/wing-it/',
  },
  {
    id: 'coffee-run', title: 'Coffee Run', genres: ['Animation', 'Romance'], country: 'NL', year: 2020, age: '10+',
    synopsis: 'Portée par la caféine, une jeune femme traverse en courant les souvenirs doux-amers de son histoire d’amour.',
    producerId: 'blender-studio', directors: ['Hjalti Hjálmarsson'], palette: ['#F08BB4', '#5B3A9A', '#15203A'],
    durationSec: 184, creditsAtSec: 163, credit: '(CC) Blender Foundation | studio.blender.org', licence: CC_BY_4, sourceUrl: 'https://studio.blender.org/films/coffee-run/pages/licensing',
  },
  {
    id: 'cupidon', title: 'Cupidon', genres: ['Animation', 'Comédie'], country: 'FR', year: 2012, age: '10+',
    synopsis: 'Cupidon tombe sur un Narcisse des temps modernes et vit la pire journée de sa vie.',
    producerId: 'equipe-cupidon', directors: ['Benoît Huguet', 'Clémentine Choplain', 'Julien Soulage', 'Marie Ecarlat', 'Simon Bau'], palette: ['#F6C7A8', '#C4514B', '#2A1624'],
    durationSec: 443, creditsAtSec: 414, credit: 'B. Huguet, C. Choplain, J. Soulage, M. Ecarlat, S. Bau · musique : Damien Deshayes', licence: CC_BY_3, sourceUrl: 'https://horscine.org/film/cupidon/',
  },
  {
    id: 'monkaa', title: 'Monkaa', genres: ['Animation', 'Aventure'], country: 'IN', year: 2014, age: 'TP',
    synopsis: 'Un petit singe bleu avale un morceau de météorite. Devenu invincible et brûlant, il s’envole vers l’espace.',
    producerId: 'weybec', directors: ['Pratik Solanki', 'Nita Ravalji', 'Niyal Parmar'], palette: ['#7FC4F0', '#2F6FB0', '#14203C'],
    durationSec: 362, creditsAtSec: 306, credit: 'Weybec Studio, P. Solanki, N. Ravalji, N. Parmar', licence: CC_BY_4, sourceUrl: 'https://horscine.org/film/monkaa/',
  },
  {
    id: 'la-vie-de-bergere', title: 'La vie de bergère', type: 'documentaire', genres: ['Société'], country: 'FR', year: 2018, age: 'TP',
    synopsis: 'Dans les collines de Provence, Marie garde ses brebis et raconte son métier, entre solitude, contemplation et tradition orale.',
    audio: ['Français'], producerId: 'stephane-drouot', directors: ['Stéphane Drouot'], palette: ['#C9D6C0', '#5C7A52', '#1A231C'],
    durationSec: 1570, creditsAtSec: 1553, credit: 'Stéphane Drouot, avec Marie Burki', licence: CC_BY, sourceUrl: 'https://horscine.org/film/la-vie-de-bergere/',
  },
];

const personId = (name: string) => `libre-${name.normalize('NFD').replace(/[^\w ]/g, '').toLowerCase().replace(/ /g, '-')}`;

export const FREE_WORKS: Work[] = FILMS.map((f, i) => ({
  id: `libre-${f.id}`, slug: f.id, title: f.title, type: f.type ?? 'court-metrage', format: 'court', labels: [], genres: f.genres, country: f.country, year: f.year,
  durationMin: Math.round(f.durationSec / 60), synopsis: f.synopsis, audioLanguages: f.audio ?? ['Sans dialogue'], subtitleLanguages: [], ageRating: f.age,
  access: 'free', territories: ['WORLD'], credits: f.directors.map((d) => ({ personId: personId(d), role: 'realisation' })), producerId: f.producerId,
  palette: f.palette, artStyle: 'sun', poster: { portrait: `/demo/libres/${f.id}/affiche.jpg`, landscape: `/demo/libres/${f.id}/paysage.jpg`, phone: `/demo/libres/${f.id}/affiche.jpg` },
  freeLicence: { ...f.licence, credit: f.credit, sourceUrl: f.sourceUrl, maxQuality: f.durationSec > 900 ? '480p' : '720p' }, // comme encode-libres.py
  // Après les œuvres africaines dans les classements : la rubrique leur est consacrée à part.
  popularity: 40 - i, publishedAt: '2026-01-01T00:00:00.000Z', status: 'published',
}));

export const FREE_MEDIA: Record<string, MediaSource> = Object.fromEntries(FILMS.map((f) => [`libre-${f.id}`, {
  id: f.id, title: f.title, src: `/demo/libres/${f.id}/master.m3u8`, durationSec: f.durationSec, creditsAtSec: f.creditsAtSec, subtitles: [], source: 'film_libre', credit: f.credit, ...f.licence,
}]));

export const FREE_PEOPLE: Person[] = [...new Set(FILMS.flatMap((f) => f.directors))].map((name) => ({ id: personId(name), name }));

export const FREE_PRODUCERS = [
  { id: 'blender-studio', name: 'Blender Studio', city: 'Amsterdam' },
  { id: 'equipe-cupidon', name: 'Équipe de Cupidon', city: 'France' },
  { id: 'weybec', name: 'Weybec Studio', city: 'Mumbai' },
  { id: 'stephane-drouot', name: 'Stéphane Drouot', city: 'France' },
];

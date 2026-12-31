/** Données de référence administrables (taxonomie, pays, langues) — Q19, Q29, Q33. */
import type { AccessMode, CountryCode, WorkType } from '@/domain/types';

export const COUNTRIES: Record<CountryCode, { name: string; demo: boolean }> = {
  TG: { name: 'Togo', demo: true },
  NG: { name: 'Nigeria', demo: true },
  GH: { name: 'Ghana', demo: true },
  CI: { name: 'Côte d’Ivoire', demo: true },
  SN: { name: 'Sénégal', demo: true },
  CM: { name: 'Cameroun', demo: true },
  ZA: { name: 'Afrique du Sud', demo: true },
  BJ: { name: 'Bénin', demo: false },
  ML: { name: 'Mali', demo: false },
  BF: { name: 'Burkina Faso', demo: false },
  NE: { name: 'Niger', demo: false },
  GN: { name: 'Guinée', demo: false },
  GA: { name: 'Gabon', demo: false },
  CG: { name: 'Congo-Brazzaville', demo: false },
  TD: { name: 'Tchad', demo: false },
  CF: { name: 'Centrafrique', demo: false },
  CD: { name: 'RD Congo', demo: false },
  MG: { name: 'Madagascar', demo: false },
  US: { name: 'États-Unis', demo: false },
  CA: { name: 'Canada', demo: false },
  FR: { name: 'France', demo: false },
  NL: { name: 'Pays-Bas', demo: false },
  IN: { name: 'Inde', demo: false },
  WORLD: { name: 'Monde', demo: false },
};

export const LANGUAGES = ['Français', 'Anglais', 'Éwé', 'Mina', 'Yoruba', 'Twi', 'Wolof', 'Bambara', 'Haoussa', 'Zoulou'] as const;

export const GENRES = [
  'Action', 'Comédie', 'Drame', 'Drame familial', 'Romance', 'Thriller', 'Policier', 'Historique', 'Animation',
  'Aventure', 'Fiction', 'Fantastique et surnaturel', 'Société', 'Musique',
] as const;

export const TYPE_LABEL: Record<WorkType, { one: string; many: string }> = {
  film: { one: 'Film', many: 'Films' },
  serie: { one: 'Série', many: 'Séries' },
  documentaire: { one: 'Documentaire', many: 'Documentaires' },
  'court-metrage': { one: 'Court-métrage', many: 'Courts-métrages' },
};

export const ACCESS_LABEL: Record<AccessMode, string> = {
  free: 'Gratuit',
  premium: 'Premium',
  rental: 'Location',
  premium_or_rental: 'Premium',
};

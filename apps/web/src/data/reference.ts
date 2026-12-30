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
  FR: { name: 'France', demo: false },
  NL: { name: 'Pays-Bas', demo: false },
  IN: { name: 'Inde', demo: false },
  WORLD: { name: 'Monde', demo: false },
};

/** Pays proposés dans le sélecteur « pays simulé » du bandeau de démonstration. */
export const SIMULATED_COUNTRIES: CountryCode[] = ['TG', 'NG', 'GH', 'CI', 'SN', 'CM', 'ZA', 'BJ', 'FR'];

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

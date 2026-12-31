'use server';
/**
 * Réglages commerciaux de l'administration : tarifs, campagnes, pays, diffusion, genres et langues.
 * Chaque action revérifie le rôle « admin » et toutes les valeurs reçues.
 */
import { refresh, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { CURRENCIES, CURRENCY_IDS, gridIssue, type PriceGrid } from '@/domain/pricing';
import { HOME_MARKET, MARKET_CODES, MARKETS, METHOD_IDS } from '@/domain/markets';
import { AD_SPOTS } from '@/data/media';
import { COUNTRIES } from '@/data/reference';
import { CATALOG_TAG, adminCatalog } from '@/services/catalog';
import { db, eq, isMissing } from '@/services/db';
import { requireAdmin } from '@/services/guards';
import { getSettings, SETTINGS_TAG, taxonomyEntries, type TaxonomySettings } from '@/services/settings';

export interface SaveState { ok: boolean; message: string; /** Remettre dans les champs les valeurs relues en base. */ reset?: boolean }
const no = (message: string): SaveState => ({ ok: false, message });
const NOT_READY = 'La base n’est pas à jour : exécutez le script 0005 dans Supabase, puis réessayez.';

/** Écrit en base ; une migration absente donne un message clair plutôt qu'une page d'erreur. */
async function write(run: () => Promise<unknown>, done: string): Promise<SaveState> {
  try {
    await run();
  } catch (e) {
    if (isMissing(e)) return no(NOT_READY);
    throw e;
  }
  return { ok: true, message: done };
}
async function saveSetting(key: string, value: unknown, by: string, done: string): Promise<SaveState> {
  const r = await write(() => db.insert('settings', { key, value, updated_at: new Date().toISOString(), updated_by: by }, { upsert: true, onConflict: 'key' }), done);
  updateTag(SETTINGS_TAG);
  return r;
}

// ------------------------------------------------------------------ tarifs
const Amount = z.string().transform((s) => Number(s.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.') || NaN));
const TariffForm = z.object({ currency: z.enum(CURRENCY_IDS), day: Amount, week: Amount, month: Amount, year: Amount, r0: Amount, r1: Amount, r2: Amount });

export async function saveTariff(_prev: SaveState | null, formData: FormData): Promise<SaveState> {
  const admin = await requireAdmin('/admin/tarifs');
  if (formData.get('op') === 'restore') {
    const currency = z.enum(CURRENCY_IDS).parse(formData.get('currency'));
    const r = await write(() => db.remove('settings', { key: eq(`tariff:${currency}`) }), 'Tarifs de départ rétablis.');
    updateTag(SETTINGS_TAG);
    return { ...r, reset: r.ok };
  }
  const f = TariffForm.safeParse(Object.fromEntries(formData));
  if (!f.success) return no('Valeurs invalides.');
  const { currency, day, week, month, year, r0, r1, r2 } = f.data;
  const grid: PriceGrid = { currency, plans: { day, week, month, year }, rental: [r0, r1, r2] };
  if ([...Object.values(grid.plans), ...grid.rental].some(Number.isNaN)) return no('Indiquez un nombre dans chaque case.');
  const issue = gridIssue(grid);
  if (issue) return no(issue);
  return saveSetting(`tariff:${currency}`, { plans: grid.plans, rental: grid.rental }, admin.name, `Tarifs enregistrés (${CURRENCIES[currency].name}).`);
}

// ------------------------------------------------------------------ pays et diffusion
export async function saveMarket(_prev: SaveState | null, formData: FormData): Promise<SaveState> {
  const admin = await requireAdmin('/admin/pays');
  const f = z.object({ country: z.enum(MARKET_CODES), open: z.boolean(), methods: z.array(z.enum(METHOD_IDS)) })
    .safeParse({ country: formData.get('country'), open: formData.get('open') === '1', methods: formData.getAll('methods') });
  if (!f.success) return no('Valeurs invalides.');
  const { country, open, methods } = f.data;
  if (!open && country === HOME_MARKET) return no(`${COUNTRIES[HOME_MARKET].name} est le pays de lancement : il reste ouvert.`);
  const off = MARKETS[country].methods.filter((m) => !methods.includes(m));
  if (off.length === MARKETS[country].methods.length) return no('Gardez au moins un moyen de paiement.');
  const { markets } = await getSettings();
  const next = { closed: markets.closed.filter((c) => c !== country), off: { ...markets.off } };
  if (!open) next.closed.push(country);
  if (off.length) next.off[country] = off; else delete next.off[country];
  return saveSetting('markets', next, admin.name, 'Enregistré');
}

/** Pays où une œuvre peut être regardée ; « tous les pays » remplace toute sélection. */
export async function saveTerritories(_prev: SaveState | null, formData: FormData): Promise<SaveState> {
  const admin = await requireAdmin('/admin/pays');
  const id = String(formData.get('workId') ?? '');
  const entry = (await adminCatalog()).find((e) => e.work.id === id);
  if (!entry) return no('Œuvre introuvable.');
  const world = formData.get('world') === '1';
  const countries = z.array(z.enum(MARKET_CODES)).safeParse(formData.getAll('countries'));
  if (!countries.success) return no('Valeurs invalides.');
  if (!world && !countries.data.length) return no('Choisissez au moins un pays. Pour retirer une œuvre partout, masquez-la dans le catalogue.');
  const territories = world ? ['WORLD'] : countries.data;
  const r = await write(() => db.insert('catalog_overrides', { work_id: id, territories, updated_at: new Date().toISOString(), updated_by: admin.name }, { upsert: true, onConflict: 'work_id' }), `Diffusion enregistrée pour « ${entry.work.title} ».`);
  updateTag(CATALOG_TAG);
  return r;
}

// ------------------------------------------------------------------ genres et langues
const norm = (s: string) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ');

export async function editTaxonomy(_prev: SaveState | null, formData: FormData): Promise<SaveState> {
  const admin = await requireAdmin('/admin/taxonomie');
  const f = z.object({ kind: z.enum(['genres', 'languages']), op: z.enum(['add', 'hide', 'show', 'remove']), name: z.string().trim().min(2).max(40) }).safeParse(Object.fromEntries(formData));
  if (!f.success) return no('Le nom doit compter entre 2 et 40 caractères.');
  const { kind, op, name } = f.data;
  const { taxonomy } = await getSettings();
  const entries = taxonomyEntries(taxonomy, kind);
  const entry = entries.find((e) => e.name === name);
  let list = taxonomy[kind];
  let done: string;
  if (op === 'add') {
    const same = entries.find((e) => norm(e.name) === norm(name));
    if (same) return no(`« ${same.name} » existe déjà${same.hidden ? ' : réaffichez-le.' : '.'}`);
    if (list.added.length >= 40) return no('40 ajouts au maximum.');
    list = { ...list, added: [...list.added, name] };
    done = `« ${name} » est ajouté.`;
  } else {
    if (!entry) return no('Entrée introuvable.');
    if (op === 'remove') {
      if (!entry.added) return no('Une entrée de départ peut être masquée, pas supprimée.');
      if ((await usage(kind)).has(name)) return no(`« ${name} » est utilisé par une œuvre : masquez-le plutôt.`);
      list = { added: list.added.filter((n) => n !== name), hidden: list.hidden.filter((n) => n !== name) };
      done = `« ${name} » est supprimé.`;
    } else {
      if (op === 'hide' && entries.filter((e) => !e.hidden).length <= 1) return no('Gardez au moins une entrée visible.');
      list = { ...list, hidden: op === 'hide' ? [...new Set([...list.hidden, name])] : list.hidden.filter((n) => n !== name) };
      done = op === 'hide' ? `« ${name} » est masqué des filtres et des nouvelles soumissions.` : `« ${name} » est de nouveau proposé.`;
    }
  }
  const r = await saveSetting('taxonomy', { ...taxonomy, [kind]: list } satisfies TaxonomySettings, admin.name, done);
  return { ...r, reset: r.ok && op === 'add' };
}

/** Noms utilisés au catalogue ou dans une fiche de producteur, quel que soit son statut. */
async function usage(kind: 'genres' | 'languages'): Promise<Set<string>> {
  const [works, productions] = await Promise.all([adminCatalog(), db.select<{ data: { genres?: string[]; audioLanguages?: string[]; subtitleLanguages?: string[] } }>('productions', { select: 'data' })]);
  const all = [...works.map((e) => e.work), ...productions.map((p) => p.data)];
  return new Set(all.flatMap((w) => (kind === 'genres' ? w.genres ?? [] : [...(w.audioLanguages ?? []), ...(w.subtitleLanguages ?? [])])));
}

// ------------------------------------------------------------------ campagnes publicitaires fictives
const Day = z.string().transform((s) => s || null).pipe(z.iso.date('Date invalide.').nullable());
const CampaignForm = z.object({
  id: z.uuid().or(z.literal('')),
  name: z.string().trim().min(2, 'Donnez un nom à la campagne.').max(60, 'Le nom est limité à 60 caractères.'),
  spotId: z.enum(AD_SPOTS.map((s) => s.id) as [string, ...string[]], 'Choisissez une vidéo.'),
  countries: z.array(z.enum(MARKET_CODES)),
  startsOn: Day, endsOn: Day,
  weight: z.coerce.number().int().min(1).max(3),
  maxImpressions: z.string().trim().transform((s) => (s ? Number(s) : null)).pipe(z.number('Le plafond doit être un nombre entier.').int('Le plafond doit être un nombre entier.').min(1, 'Le plafond doit être d’au moins 1 affichage.').max(10_000_000, 'Plafond trop élevé.').nullable()),
}).refine((c) => !c.startsOn || !c.endsOn || c.startsOn <= c.endsOn, 'La date de fin précède la date de début.');

export async function saveCampaign(_prev: SaveState | null, formData: FormData): Promise<SaveState> {
  const admin = await requireAdmin('/admin/publicite');
  const f = CampaignForm.safeParse({ ...Object.fromEntries(formData), countries: formData.getAll('countries') });
  if (!f.success) return no(f.error.issues[0].message);
  const { id, name, spotId, countries, startsOn, endsOn, weight, maxImpressions } = f.data;
  const row = { name, spot_id: spotId, countries, starts_on: startsOn, ends_on: endsOn, weight, max_impressions: maxImpressions, updated_by: admin.name };
  const r = await write(async () => {
    if (id) await db.update('ad_campaigns', { id: eq(id) }, row);
    else await db.insert('ad_campaigns', row);
  }, '');
  if (!r.ok) return r;
  redirect(`/admin/publicite?enregistre=${id ? 'modifiee' : 'creee'}`);
}

export async function setCampaign(formData: FormData) {
  await requireAdmin('/admin/publicite');
  const { id, op } = z.object({ id: z.uuid(), op: z.enum(['pause', 'resume', 'remove']) }).parse(Object.fromEntries(formData));
  if (op !== 'remove') await db.update('ad_campaigns', { id: eq(id) }, { active: op === 'resume' });
  else {
    await db.remove('ad_campaigns', { id: eq(id) });
    redirect('/admin/publicite?enregistre=supprimee');
  }
  refresh();
}

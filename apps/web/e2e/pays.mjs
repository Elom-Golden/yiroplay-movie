/**
 * Pays, monnaies et réglages commerciaux (lot 6 bis) : prix et paiements par pays, tarifs, pays ouverts,
 * diffusion d'une œuvre, campagnes publicitaires, genres.
 *
 * ATTENTION : écrit dans la base partagée de la démonstration, puis la RÉINITIALISE à la fin via l'administration.
 *
 * Utilisation : BASE=http://localhost:3100 node e2e/pays.mjs
 * Une seule vérification : ONLY="Tarifs" node e2e/pays.mjs
 * Prérequis : Playwright (Chromium), migration 0005 appliquée.
 */
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE ?? 'http://localhost:3100';
const SHOTS = process.env.SHOTS; // dossier de captures, facultatif
const results = [];
const consoleErrors = [];
let failed = 0;

const proxy = process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } } : {};
const browser = await chromium.launch({ ...proxy, args: ['--autoplay-policy=document-user-activation-required'] });

const assert = (cond, msg) => { if (!cond) throw new Error(msg); };
async function session(account, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 810 }, locale: 'fr-FR', ...opts });
  const page = await ctx.newPage();
  page.setDefaultTimeout(20_000);
  page.on('pageerror', (e) => consoleErrors.push(`${page.url()} · ${e.message}`));
  if (account) {
    await page.goto(`${BASE}/connexion`, { waitUntil: 'networkidle' });
    await page.locator(`form:has(input[name="account"][value="${account}"]) button`).first().click();
    await page.waitForURL((u) => !u.pathname.startsWith('/connexion'));
  }
  return { ctx, page, close: () => ctx.close() };
}
const shot = (page, name) => (SHOTS ? page.screenshot({ path: `${SHOTS}/${name}.png` }) : null);
const ONLY = process.env.ONLY; // ne lancer que les vérifications dont le nom contient ce texte
async function check(name, fn) {
  if (ONLY && !ONLY.split(',').some((x) => name.includes(x))) return;
  const t0 = Date.now();
  try {
    await fn();
    results.push(`✔ ${name} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  } catch (e) {
    failed++;
    results.push(`✘ ${name}\n    ${String(e.message ?? e).split('\n').slice(0, 5).join('\n    ')}`);
  }
}
async function reset() {
  const a = await session('admin');
  await a.page.goto(`${BASE}/admin/parametres`, { waitUntil: 'networkidle' });
  await a.page.fill('#confirm', 'REINITIALISER');
  await a.page.getByRole('button', { name: 'Réinitialiser' }).click();
  await a.page.waitForURL(/reinitialise=1/);
  await a.close();
}

const visible = (page) => page.locator('main:visible').first();
const txt = (page) => visible(page).innerText();
async function go(page, path) { await page.goto(BASE + path, { waitUntil: 'load' }); await page.waitForLoadState('networkidle', { timeout: 3_000 }).catch(() => {}); } // des préchargements repris du cache restent parfois ouverts
const country = async (page, code) => {
  if ((await page.locator('#sim-country').first().inputValue()) === code) return;
  const done = page.waitForResponse((r) => r.request().method() === 'POST');
  await page.locator('#sim-country').first().selectOption(code);
  await done;
  await page.waitForFunction((c) => document.cookie.includes(`yp_country=${c}`), code);
  await page.waitForTimeout(400); // la liste doit garder le pays choisi après la réponse du serveur
  assert((await page.locator('#sim-country').first().inputValue()) === code, 'le sélecteur n’affiche pas le pays choisi');
};
const has = (text, re, what) => assert(re.test(text.replaceAll('\u00a0', ' ').replaceAll('\u202f', ' ')), `${what ?? re} absent :\n${text.slice(0, 900)}`);
const save = async (scope, name = 'Enregistrer') => { await scope.getByRole('button', { name }).first().click(); };

await reset();
await Promise.all([
  (async () => {
    const s = await session('free');
    const p = s.page;
    await check('Sénégal · Wave, numéro contrôlé, location en FCFA', async () => {
      await go(p, '/premium');
      await country(p, 'SN');
      await p.getByText('Tarifs fictifs pour ce pays : Sénégal').waitFor();
      await go(p, '/location/douala-connexion');
      await p.getByRole('button', { name: /Louer pour/ }).click();
      await p.getByLabel('Numéro Wave').fill('90 12 34 56');
      await p.getByRole('button', { name: /^Payer / }).click();
      await p.getByText('Ce numéro ne correspond pas au format').waitFor();
      await p.getByLabel('Numéro Wave').fill('+221 77 123 45 67');
      await shot(p, 'senegal');
      await p.getByRole('button', { name: /^Payer / }).click();
      await p.getByText('Validez sur votre téléphone').waitFor();
      await p.getByText('+221 77 123 45 67').waitFor();
      await p.getByText('Bonne séance').waitFor();
      has(await txt(p), /Wave[\s\S]*Sénégal/, 'moyen et pays sur le reçu');
    });
    await check('France · prix en euros, PayPal, reçu et historique en euros', async () => {
      await go(p, '/premium');
      await country(p, 'FR');
      await p.getByText('Tarifs fictifs pour ce pays : France').waitFor();
      has(await txt(p), /0,99 €[\s\S]*2,49 €[\s\S]*6,99 €[\s\S]*69,90 €/);
      await shot(p, 'france');
      await p.getByRole('button', { name: 'Choisir le pass 24 h' }).click();
      await p.waitForURL(/paiement/);
      await p.getByRole('button', { name: /^Payer / }).waitFor();
      const t = await txt(p);
      has(t, /PayPal[\s\S]*Prélèvement SEPA/);
      assert(!/Mixx|Flooz/.test(t), 'opérateur togolais proposé en France');
      await p.getByText('PayPal', { exact: true }).click();
      await shot(p, 'france-moyens');
      await p.getByRole('button', { name: 'Payer 0,99 €' }).click();
      await p.getByText('Confirmation du paiement').waitFor();
      await p.getByText('Bienvenue dans Premium').waitFor();
      await go(p, '/compte/paiements');
      has(await txt(p), /PayPal[\s\S]*0,99 €[\s\S]*Wave[\s\S]*FCFA/);
    });
    await check('Renouvellement · un moyen d’un autre pays n’est pas réutilisé', async () => {
      await go(p, '/premium');
      assert(await p.getByRole('button', { name: /^Renouveler.*PayPal/ }).isVisible(), 'renouvellement absent en France');
      await country(p, 'CD');
      await p.getByText('Tarifs fictifs pour ce pays : RD Congo').waitFor();
      assert(!(await p.getByRole('button', { name: /^Renouveler/ }).count()), 'PayPal proposé en RD Congo');
      has(await txt(p), /6 000 FC/);
    });
    await s.close();
  })(),
  (async () => {
    const s = await session('admin');
    const p = s.page;
    await check('Tarifs · refus d’une grille incohérente, nouveau prix visible, retour au départ', async () => {
      await go(p, '/admin/tarifs');
      const card = p.locator('section', { hasText: 'Dollar canadien' });
      await card.getByLabel('Mensuelle').fill('2');
      await save(card);
      await card.getByText('Une formule plus longue doit coûter plus cher').waitFor();
      assert((await card.getByLabel('Mensuelle').inputValue()) === '2', 'saisie perdue après un refus');
      await card.getByLabel('Mensuelle').fill('8,49');
      await save(card);
      await card.getByText('Tarifs enregistrés').waitFor();
      await shot(p, 'tarifs');
      const v = await session(null);
      await go(v.page, '/premium');
      await country(v.page, 'CA');
      await v.page.getByText(/8,49/).waitFor();
      await v.close();
      await card.getByText('Rétablir les tarifs de départ').click();
      await card.getByText('Tarifs de départ rétablis').waitFor();
      assert((await card.getByLabel('Mensuelle').inputValue()) === '9,99', 'prix de départ non rétabli');
    });
    await check('Pays · moyen suspendu, pays fermé, Togo toujours ouvert', async () => {
      const row = (name) => p.locator('tr', { hasText: name });
      await go(p, '/admin/pays');
      assert((await row('Togo').locator('option').count()) === 1, 'le Togo peut être fermé');
      await row('Mali').getByLabel('Orange Money').uncheck();
      await save(row('Mali'));
      await row('Mali').getByText('Enregistré', { exact: true }).waitFor();
      await row('Tchad').getByRole('combobox').selectOption('0');
      await save(row('Tchad'));
      await p.locator('tr.opacity-60', { hasText: 'Tchad' }).waitFor();
      await shot(p, 'pays');
      const v = await session('producer');
      await go(v.page, '/offrir');
      assert(await v.page.locator('#sim-country option[value=TD]').first().isDisabled(), 'pays fermé encore proposé');
      await country(v.page, 'ML');
      await v.page.getByRole('button', { name: 'Continuer vers le paiement' }).click();
      await v.page.waitForURL(/paiement/);
      await v.page.getByRole('button', { name: /^Payer / }).waitFor();
      const t = await txt(v.page);
      assert(/Moov Money/.test(t) && !/Orange Money/.test(t), t);
      await v.close();
    });
    await check('Diffusion · une œuvre limitée à un pays est refusée ailleurs', async () => {
      await go(p, '/admin/pays?oeuvre=harmattan');
      await p.getByLabel('Tous les pays').uncheck({ force: true });
      const picker = p.locator('form', { hasText: 'est diffusé ainsi' });
      for (const b of await picker.locator('input[name=countries]:checked').all()) await b.uncheck();
      await save(picker, 'Enregistrer la diffusion');
      await p.getByText('Choisissez au moins un pays').waitFor();
      await picker.getByLabel('France').check();
      await save(picker, 'Enregistrer la diffusion');
      await p.getByText('est diffusé ainsi : France.').waitFor();
      const v = await session('premium');
      await go(v.page, '/lecture/harmattan');
      await v.page.getByRole('link', { name: /Retour/ }).first().waitFor();
      has(await v.page.locator('body').innerText(), /pays/, 'message de pays');
      await v.close();
    });
    await check('Genres · ajout, doublon refusé, masquage appliqué au catalogue', async () => {
      await go(p, '/admin/taxonomie');
      const panel = p.locator('section', { hasText: 'Nouveau genre' });
      await panel.getByLabel('Nouveau genre').fill('comedie');
      await panel.getByRole('button', { name: 'Ajouter' }).click();
      await panel.getByText('« Comédie » existe déjà').waitFor();
      await panel.getByLabel('Nouveau genre').fill('Conte');
      await panel.getByRole('button', { name: 'Ajouter' }).click();
      await panel.getByRole('button', { name: 'Masquer Conte' }).waitFor();
      await panel.getByRole('button', { name: 'Masquer Policier' }).click();
      await panel.getByRole('button', { name: 'Afficher Policier' }).waitFor();
      await shot(p, 'genres');
      const v = await session(null);
      await go(v.page, '/catalogue');
      const options = await v.page.locator('select[name=genre] option').allInnerTexts();
      assert(options.includes('Conte') && !options.includes('Policier'), options.join());
      await v.close();
      const pro = await session('producer');
      await go(pro.page, '/pro/oeuvres/nouvelle');
      await pro.page.getByRole('button', { name: 'Conte', exact: true }).waitFor();
      await pro.close();
    });
    await check('Campagnes · création ciblée, dates contrôlées, pause générale = aucune coupure', async () => {
      await go(p, '/admin/publicite?nouvelle=1');
      await p.getByLabel('Nom de la campagne').fill('Diaspora');
      await p.getByLabel('Premier jour').fill('2026-12-01');
      await p.getByLabel('Dernier jour').fill('2026-11-01');
      await p.getByRole('button', { name: 'Créer la campagne' }).click();
      await p.getByText('La date de fin précède').waitFor();
      await p.getByLabel('Dernier jour').fill('2099-12-31');
      await p.getByLabel('Canada').check();
      await p.getByRole('button', { name: 'Créer la campagne' }).click();
      await p.getByText('Campagne créée').waitFor();
      has(await p.locator('tr', { hasText: 'Diaspora' }).innerText(), /Canada[\s\S]*En cours/i);
      await shot(p, 'publicite');
      for (const name of ['Café Zolané, le matin', 'Le cinéma africain, partout', 'Zemiko en ville']) {
        await p.getByRole('button', { name: `Mettre en pause ${name}` }).click();
        await p.getByRole('button', { name: `Reprendre ${name}` }).waitFor();
      }
      const v = await session('producer'); // le compte gratuit devient Premium dans la vérification « France »
      const spots = async () => {
        await go(v.page, '/lecture/kumasi');
        await v.page.getByTestId('lecteur').waitFor();
        return (await v.page.content()).includes('/demo/spots/');
      };
      await country(v.page, 'TG').catch(() => {});
      assert(!(await spots()), 'publicité au Togo sans campagne');
      await go(v.page, '/');
      await country(v.page, 'CA');
      assert(await spots(), 'campagne du Canada non diffusée');
      await v.close();
    });
    await s.close();
  })(),
]);
await check('Transactions · une ligne par monnaie', async () => {
  const { page: p, close } = await session('admin');
  await go(p, '/admin/transactions');
  const t = await txt(p);
  has(t, /Euro[\s\S]*0,99 €/); has(t, /Franc CFA/); has(t, /Sénégal/);
  await shot(p, 'transactions');
  await close();
});
await check('Téléphone et écran étroit · aucun débordement', async () => {
  const s = await session('admin', { viewport: { width: 390, height: 844 } });
  for (const path of ['/admin/tarifs', '/admin/publicite?nouvelle=1', '/admin/pays?oeuvre=harmattan', '/admin/taxonomie', '/admin/transactions', '/premium', '/offrir']) {
    await go(s.page, path);
    const over = await s.page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert(over <= 0, `${path} déborde de ${over}px`);
    await shot(s.page, `mobile${path.split('?')[0].replaceAll('/', '-')}`);
  }
  await s.close();
});
await check('Accès · les réglages sont réservés à l’administration', async () => {
  const s = await session('producer');
  for (const path of ['/admin/tarifs', '/admin/publicite', '/admin/pays', '/admin/taxonomie']) {
    await go(s.page, path);
    const t = await s.page.locator('body').innerText();
    assert(!/Enregistrer|Mettre en pause|Masquer/.test(t), `${path} visible par un producteur`);
  }
  await s.close();
});
await check('Aucune erreur JavaScript dans le navigateur', async () => assert(consoleErrors.length === 0, consoleErrors.slice(0, 5).join('\n')));
await reset();
await browser.close();
console.log(results.join('\n'));
console.log(`\n${results.length - failed}/${results.length} vérifications réussies`);
process.exit(failed ? 1 : 0);

/**
 * Lot 8 : goûts, recommandations expliquées, « Ce soir », Voix du pays et carte de la demande.
 * ÉCRIT EN BASE (crée un compte de test et des votes) : base locale de préférence, jamais en même temps qu'une autre suite.
 *
 * BASE=http://localhost:3100 node e2e/langues.mjs        Une vérification : ONLY="Ce soir" node e2e/langues.mjs
 */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE ?? 'http://localhost:3100';
const { SHOTS, ONLY } = process.env;
const proxy = process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } } : {};
const browser = await chromium.launch(proxy);
const results = [];
const errors = [];
const assert = (ok, message) => { if (!ok) throw new Error(message); };

async function session(account, size = { width: 1360, height: 900 }) {
  const ctx = await browser.newContext({ viewport: size, locale: 'fr-FR' });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15_000);
  page.on('pageerror', (e) => errors.push(e.message));
  if (account === 'nouveau') {
    await page.goto(`${BASE}/inscription`, { waitUntil: 'networkidle' });
    await page.locator('input[name=name]').fill('Sena');
    await page.locator('input[name=email]').fill(`sena-${Date.now()}-${Math.floor(Math.random() * 1e4)}@exemple.tg`);
    await page.locator('input[name=password]').fill('motdepasse-demo');
    await page.getByRole('button', { name: 'Créer mon compte' }).click();
    await page.waitForURL(`${BASE}/`);
  } else if (account) {
    await page.goto(`${BASE}/connexion`, { waitUntil: 'networkidle' });
    await page.locator(`form:has(input[name="account"][value="${account}"]) button`).first().click();
    await page.waitForURL((u) => !u.pathname.startsWith('/connexion'));
  }
  return page;
}
async function go(p, path) {
  const r = await p.goto(BASE + path, { waitUntil: 'load' });
  await p.waitForLoadState('networkidle', { timeout: 2_000 }).catch(() => {}); // des préchargements repris du cache restent parfois ouverts
  return r;
}
const shot = (p, name) => SHOTS && p.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true });
async function check(name, run) {
  if (ONLY && !name.includes(ONLY)) return;
  const start = Date.now();
  let error;
  try { await run(); } catch (e) { error = e; }
  results.push(!error);
  console.log(`${error ? '✘' : '✔'} ${name} (${((Date.now() - start) / 1000).toFixed(1)} s)${error ? `\n    ${error.message.split('\n').slice(0, 4).join(' ')}` : ''}`);
}
const forYou = (p) => p.getByRole('region', { name: 'Pour vous' });

await Promise.all([
  check('Goûts · invitation, choix, recommandations expliquées, moins de ce genre, remise à zéro', async () => {
    const p = await session('nouveau');
    await p.getByRole('link', { name: 'Choisir mes goûts' }).click();
    await p.waitForURL('**/compte/gouts');
    await p.getByText('Éwé', { exact: true }).click();
    const picks = p.locator('label:has(input[name=pick])');
    for (const i of [0, 1, 2]) await picks.nth(i).click();
    assert(await p.locator('input[name=pick]').nth(3).isDisabled(), 'une quatrième œuvre peut être choisie');
    await p.getByRole('button', { name: 'Enregistrer mes goûts' }).click();
    await p.getByText('Vos goûts sont enregistrés').waitFor();
    await shot(p, 'gouts');
    await go(p, '/');
    const row = forYou(p);
    await row.waitFor();
    const reasons = await row.locator('p').allInnerTexts();
    assert(reasons.length >= 5 && reasons.some((r) => /éwé|choisi/.test(r)) && reasons.some((r) => /peu vu/.test(r)), `raisons : ${reasons.join(' | ')}`);
    await shot(p, 'accueil');
    const less = row.getByRole('button', { name: /Moins de ce genre/ }).first();
    const genre = (await less.getAttribute('title')).split(' : ')[1];
    await less.click();
    await p.waitForFunction((g) => !document.querySelector('section[aria-label="Pour vous"] button')?.title.endsWith(` ${g}`), genre);
    await go(p, '/compte/gouts');
    await p.getByRole('button', { name: new RegExp(`^${genre}`, 'i') }).click();
    await p.getByText('Genres que vous voulez moins voir').waitFor({ state: 'detached' });
    await p.getByRole('button', { name: 'Remettre mes goûts à zéro' }).click();
    await p.getByText('remis à zéro').waitFor();
    await go(p, '/');
    await p.getByRole('link', { name: 'Choisir mes goûts' }).waitFor();
  }),
  check('Voix du pays · demander une langue, trois au plus, totaux chez le producteur et l’administration', async () => {
    const p = await session('nouveau');
    await go(p, '/oeuvre/harmattan');
    const card = p.getByRole('region', { name: 'Dans quelle autre langue ?' });
    const ask = (l) => card.getByRole('button', { name: new RegExp(`^${l}`) });
    await card.getByText('Doublage', { exact: true }).click();
    for (const l of ['Éwé', 'Mina', 'Twi']) { await ask(l).click(); await card.locator('button[aria-pressed=true]:enabled', { hasText: l }).waitFor(); }
    await ask('Zoulou').click();
    await card.getByText('Trois langues au plus').waitFor();
    assert((await ask('Zoulou').getAttribute('aria-pressed')) === 'false', 'quatrième langue acceptée');
    await shot(p, 'fiche');
    await go(p, '/oeuvre/harmattan');
    assert((await card.locator('button[aria-pressed=true]').count()) === 3, 'votes non conservés');
    await ask('Twi').click();
    await card.locator('button[aria-pressed=false]:enabled', { hasText: 'Twi' }).waitFor();
    await go(p, '/voix-du-pays?langue=Twi');
    const one = p.getByRole('button', { name: /^Demander « Harmattan »/ });
    if (await one.count()) { await one.click(); await p.getByRole('button', { name: /^Demandé « Harmattan »/ }).waitFor(); }
    await shot(p, 'voix');
    for (const [account, path] of [['producer', '/pro/demande'], ['admin', '/admin/demande']]) {
      const d = await session(account);
      await go(d, path);
      const line = d.locator('tr', { hasText: 'Harmattan' }).filter({ hasText: 'Éwé' }).first();
      await line.waitFor();
      assert(Number(await line.locator('td').nth(2).innerText()) >= 1, 'vote absent du relevé');
      assert(!(await d.locator('main').innerText()).includes('Sena'), 'nom visible');
      await shot(d, `demande-${account}`);
    }
  }),
  check('Ce soir · temps respecté, trois autres, élargissement annoncé, visiteur', async () => {
    const p = await session(null);
    await go(p, '/ce-soir');
    await p.getByLabel('J’ai', { exact: true }).selectOption('90');
    await p.getByLabel('J’ai envie de').selectOption('rire');
    await p.getByRole('button', { name: 'Proposer' }).click();
    const titles = p.getByRole('region', { name: 'Propositions' }).locator('h2');
    await titles.first().waitFor();
    assert((await titles.count()) <= 3, 'plus de trois propositions');
    await go(p, '/ce-soir?temps=&humeur=emotion&langue=');
    const first = await titles.allInnerTexts();
    await shot(p, 'ce-soir');
    await p.getByRole('link', { name: 'Trois autres' }).click();
    await p.waitForFunction((t) => document.querySelector('section[aria-label=Propositions] h2')?.innerText !== t, first[0]);
    assert(!(await titles.allInnerTexts()).some((t) => first.includes(t)), 'mêmes propositions');
    await go(p, '/ce-soir?temps=30&humeur=frisson&langue=Zoulou');
    assert(await p.getByText(/Rien (ne correspond|dans cette langue)|assez courte/).count(), 'élargissement non annoncé');
  }),
  check('Valeurs inattendues · langue ou page inconnues, visiteur renvoyé vers la connexion', async () => {
    const p = await session(null);
    for (const path of ['/voix-du-pays?langue=<script>', '/ce-soir?temps=9999&humeur=x&suite=-4', '/voix-du-pays?langue=a&langue=b']) {
      const r = await go(p, path);
      assert(r.status() === 200 && (await p.locator('h1').count()) === 1, path);
    }
    await go(p, '/compte/gouts');
    assert(p.url().includes('/connexion'), 'page des goûts ouverte sans compte');
    await go(p, '/oeuvre/harmattan');
    await p.getByRole('link', { name: 'Se connecter pour demander' }).waitFor();
  }),
]);
await check('Aucune erreur JavaScript', async () => assert(!errors.length, errors.join(' | ')));
await browser.close();
console.log(`\n${results.filter(Boolean).length}/${results.length} vérifications réussies`);
process.exit(results.every(Boolean) ? 0 : 1);

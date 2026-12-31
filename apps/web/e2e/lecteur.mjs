/**
 * Parcours de bout en bout du lecteur et de la publicité (lot 3).
 *
 * ATTENTION : écrit dans la base partagée de la démonstration (progression, spots affichés),
 * puis la RÉINITIALISE à la fin via l'administration.
 *
 * Utilisation : BASE=http://localhost:3100 node e2e/lecteur.mjs
 * Prérequis : Playwright (Chromium), accès réseau à storage.googleapis.com (films libres).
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
const media = (page) => page.evaluate(() => { const v = document.querySelector('[data-testid=lecteur] > video'); return { t: v.currentTime, paused: v.paused, h: v.videoHeight }; });
const waitMedia = (page, fn, arg, timeout = 25_000) => page.waitForFunction(fn, arg, { timeout });
const isPlaying = (page, after = 0) => waitMedia(page, (a) => { const v = document.querySelector('[data-testid=lecteur] > video'); return v && !v.paused && v.currentTime > a && v.readyState >= 3; }, after);
/** Ouvre une lecture depuis la fiche, comme un spectateur (le clic autorise le son). */
async function watch(page, slug) {
  await page.goto(`${BASE}/oeuvre/${slug}`, { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: /^(Regarder|Reprendre)$/ }).first().click();
  await page.waitForURL(/\/lecture\//);
}
const seekTo = (page, sec) => page.evaluate((s) => { document.querySelector('[data-testid=lecteur] > video').currentTime = s; }, sec);
const ad = (page) => page.getByRole('region', { name: 'Publicité' });
async function skipAd(page) {
  await page.getByRole('button', { name: 'Passer la publicité' }).click({ timeout: 15_000 });
  await ad(page).waitFor({ state: 'detached' });
}
const wake = (page) => page.mouse.move(300 + Math.random() * 200, 300 + Math.random() * 100);

async function check(name, fn) {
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

await reset();

// Parcours indépendants : comptes ou œuvres différents, exécutés en parallèle.
await Promise.all([
  (async () => {
    const s = await session('free');
    await check('Compte gratuit · pré-roll avant le film, bouton « Passer » après 5 s', async () => {
      await watch(s.page, 'kumasi-gold');
      await ad(s.page).waitFor();
      await s.page.getByText('Publicité · 1 sur 2').waitFor();
      const wait = s.page.getByRole('button', { name: /Passer dans \d s/ });
      await wait.waitFor();
      assert(await wait.isDisabled(), 'publicité passable trop tôt');
      await s.page.waitForTimeout(1500);
      await shot(s.page, 'publicite');
      await skipAd(s.page);
    });
    await check('Compte gratuit · reprise à 40 % puis lecture', async () => {
      await isPlaying(s.page, 230);
      const m = await media(s.page);
      assert(m.t > 230 && m.t < 330, `position ${m.t}`);
    });
    await check('Compte gratuit · saut par-dessus plusieurs coupures : une seule jouée', async () => {
      await seekTo(s.page, 560);
      await ad(s.page).waitFor();
      await skipAd(s.page);
      await isPlaying(s.page, 560);
      await s.page.waitForTimeout(2000);
      assert((await ad(s.page).count()) === 0, 'seconde coupure jouée');
      await seekTo(s.page, 300);
      await isPlaying(s.page, 300);
      await s.page.waitForTimeout(1500);
      assert((await ad(s.page).count()) === 0, 'coupure rejouée après un retour en arrière');
    });
    await check('Administration · affichages et passages comptés', async () => {
      const a = await session('admin');
      await a.page.goto(`${BASE}/admin`, { waitUntil: 'networkidle' });
      const rows = await a.page.locator('section:has(h2:text-is("Publicité")) tbody tr').allInnerTexts();
      const sum = (i) => rows.reduce((n, r) => n + Number(r.trim().split(/\s+/).at(i)), 0);
      assert(sum(-2) >= 2 && sum(-1) >= 2, rows.join(' | '));
      await a.close();
    });
    await s.close();
  })(),
  (async () => {
    const s = await session('premium');
    const other = await session('premium');
    await check('Premium · aucune publicité, commandes, sous-titres et qualité', async () => {
      await watch(s.page, 'les-bobines-de-lome');
      await isPlaying(s.page, 0.5);
      assert((await ad(s.page).count()) === 0, 'publicité pour un abonné Premium');
      await wake(s.page);
      await s.page.getByText(/Blender Foundation/).locator('visible=true').first().waitFor();
      await s.page.getByRole('button', { name: 'Audio, sous-titres et qualité' }).click();
      await s.page.getByRole('group', { name: 'Qualité' }).getByRole('button', { name: '720p' }).click();
      await waitMedia(s.page, () => document.querySelector('[data-testid=lecteur] > video').videoHeight > 500);
      // une réplique des sous-titres français
      await seekTo(s.page, (await s.page.locator('track[srclang=fr]').getAttribute('src')).includes('sintel') ? 112 : 27.5);
      await s.page.locator('[data-testid=lecteur] > p').waitFor();
      await shot(s.page, 'reglages');
      await s.page.getByRole('button', { name: 'Désactivés' }).click();
      await s.page.locator('[data-testid=lecteur] > p').waitFor({ state: 'detached' });
      await s.page.keyboard.press('Escape');
      await s.page.keyboard.press('k');
      await waitMedia(s.page, () => document.querySelector('[data-testid=lecteur] > video').paused);
    });
    await check('Reprise sur un autre appareil, à la seconde près', async () => {
      await seekTo(s.page, 401);
      await s.page.keyboard.press('k');
      await isPlaying(s.page, 402);
      await s.page.keyboard.press('k');
      const { t } = await media(s.page);
      await s.page.getByRole('link', { name: 'Quitter la lecture' }).click();
      await s.page.waitForURL(/\/oeuvre\/les-bobines/);
      await s.page.getByRole('link', { name: 'Reprendre' }).first().waitFor();
      await watch(other.page, 'les-bobines-de-lome');
      await isPlaying(other.page, 1);
      const m = await media(other.page);
      assert(Math.abs(m.t - t) < 8, `quitté à ${t}, repris à ${m.t}`);
    });
    await check('Fin du film : suite proposée, générique accessible, compte à rebours', async () => {
      await seekTo(other.page, (await other.page.locator('track[srclang=fr]').getAttribute('src')).includes('sintel') ? 743 : 585);
      const end = other.page.getByRole('region', { name: 'Ensuite sur Yiroplay' });
      await end.waitFor();
      await shot(other.page, 'fin');
      await end.getByRole('button', { name: 'J’adore' }).click();
      await end.getByRole('button', { name: 'Revoir le générique' }).click();
      await end.waitFor({ state: 'detached' });
      await isPlaying(other.page, 585);
    });
    await check('Série : reprise du bon épisode, puis enchaînement automatique', async () => {
      const p = other.page;
      await watch(p, 'omo-oba'); // 62 % de 12 épisodes : S2 É2
      await isPlaying(p, 1);
      await wake(p);
      await p.getByText(/S2 É2/).first().waitFor();
      await seekTo(p, (await p.locator('track[srclang=fr]').getAttribute('src')).includes('sintel') ? 743 : 585);
      await p.getByText('Épisode suivant').waitFor();
      await p.waitForURL(/episode=omooba-s2e3/, { timeout: 15_000 });
      await waitMedia(p, () => { const v = [...document.querySelectorAll('[data-testid=lecteur] > video')].find((x) => x.offsetParent !== null || x.getClientRects().length); return v && !v.paused && v.currentTime > 0.5 && v.currentTime < 60; });
    });
    await s.close();
    await other.close();
  })(),
  (async () => {
    await check('Accès · visiteur renvoyé vers l’inscription, Premium et pays refusés proprement', async () => {
      const v = await session(null);
      await v.page.goto(`${BASE}/lecture/kumasi-gold`);
      await v.page.waitForURL(/\/inscription\?suite=/);
      const denied = await v.page.request.post(`${BASE}/api/lecture`, { data: { type: 'progress', workId: 'kumasi', episodeId: '', positionSec: 10 } });
      assert(denied.status() === 403, `visiteur : ${denied.status()}`);
      await v.close();
      const f = await session('premium');
      const cheat = await f.page.request.post(`${BASE}/api/lecture`, { data: { type: 'ad', workId: 'kumasi', spotId: 'zemiko', breakKind: 'preroll', kind: 'impression' } });
      assert(cheat.status() === 403, `impression Premium : ${cheat.status()}`);
      const bad = await f.page.request.post(`${BASE}/api/lecture`, { data: { type: 'progress', workId: 'omooba', episodeId: 'inconnu', positionSec: 10 } });
      assert(bad.status() === 403, `épisode inconnu : ${bad.status()}`);
      await f.ctx.addCookies([{ name: 'yp_country', value: 'SN', url: BASE }]);
      await f.page.goto(`${BASE}/lecture/soweto-blues`);
      await f.page.getByText('Lecture indisponible').waitFor();
      await f.close();
    });
    await check('Base · migration 0003 appliquée (position enregistrée par épisode)', async () => {
      const f = await session('free');
      const saved = await f.page.request.post(`${BASE}/api/lecture`, { data: { type: 'progress', workId: 'yovo', episodeId: 'yovo-s1e1', positionSec: 123 } });
      assert(saved.status() === 204, `enregistrement : ${saved.status()}`);
      await f.page.goto(`${BASE}/lecture/yovo-yovo?episode=yovo-s1e1`);
      const position = f.page.getByTestId('position');
      await position.waitFor({ state: 'attached' });
      assert((await position.textContent()) === '2:03', `reprise à ${await position.textContent()} : exécuter supabase/migrations/0003_lecture.sql`);
      await f.close();
    });
    await check('Bande-annonce animée, ouverte aux visiteurs', async () => {
      const v = await session(null);
      await v.page.goto(`${BASE}/oeuvre/les-bobines-de-lome`, { waitUntil: 'networkidle' });
      await v.page.getByRole('link', { name: 'Bande-annonce' }).first().click();
      await v.page.getByText('Bande-annonce de démonstration').waitFor();
      await v.page.waitForTimeout(6000);
      await shot(v.page, 'bande-annonce');
      await v.page.getByRole('button', { name: 'Revoir' }).first().waitFor({ timeout: 40_000 });
      await v.close();
    });
  })(),
  (async () => {
    await check('Coupure réseau : message, puis reprise au même endroit', async () => {
      const s = await session('premium');
      await watch(s.page, 'le-fleuve-mono');
      await isPlaying(s.page, 1);
      const before = (await media(s.page)).t;
      await s.ctx.route('https://storage.googleapis.com/**', (r) => r.abort('internetdisconnected'));
      await seekTo(s.page, 60);
      await s.page.getByText('La lecture s’est interrompue').waitFor({ timeout: 60_000 });
      await s.page.getByText(/RES-01/).waitFor();
      await shot(s.page, 'erreur');
      await s.ctx.unroute('https://storage.googleapis.com/**');
      await s.page.getByRole('button', { name: 'Réessayer' }).click();
      await isPlaying(s.page, 60);
      assert((await media(s.page)).t < 80, `reprise à ${(await media(s.page)).t} (avant : ${before})`);
      await s.close();
    });
  })(),
  (async () => {
    await check('Connexion lente : avertissement et qualité réduite', async () => {
      const s = await session('premium');
      await watch(s.page, 'abidjan-nuit');
      await isPlaying(s.page, 1);
      await s.ctx.route('https://storage.googleapis.com/**', async (r) => { await new Promise((ok) => setTimeout(ok, 7000)); await r.continue().catch(() => {}); });
      await seekTo(s.page, 500);
      await s.page.getByText('Connexion lente détectée').waitFor({ timeout: 15_000 });
      await shot(s.page, 'connexion-lente');
      await s.ctx.unroute('https://storage.googleapis.com/**');
      await s.page.getByRole('button', { name: 'Économie de données' }).click();
      await isPlaying(s.page, 500);
      await waitMedia(s.page, () => document.querySelector('[data-testid=lecteur] > video').videoHeight < 200, undefined, 40_000);
      await s.close();
    });
  })(),
  (async () => {
    await check('Téléphone (390 × 844) · lecture au doigt, commandes sans débordement', async () => {
      const s = await session('producer', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
      await watch(s.page, 'le-fleuve-mono');
      await ad(s.page).waitFor();
      await s.page.waitForTimeout(2500);
      await shot(s.page, 'mobile-publicite');
      await skipAd(s.page);
      await isPlaying(s.page, 1);
      await s.page.getByRole('button', { name: 'Pause' }).waitFor({ state: 'attached' });
      await s.page.waitForTimeout(3600);
      await s.page.touchscreen.tap(195, 300);
      await s.page.getByRole('button', { name: 'Audio, sous-titres et qualité' }).tap();
      await s.page.getByRole('group', { name: 'Sous-titres' }).waitFor();
      await shot(s.page, 'mobile-reglages');
      const over = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid=lecteur] button, [data-testid=lecteur] a')].filter((b) => { const r = b.getBoundingClientRect(); return r.width && (r.left < 0 || r.right > innerWidth); }).map((b) => b.getAttribute('aria-label') ?? b.textContent));
      assert(over.length === 0, `hors écran : ${over.join(', ')}`);
      await s.close();
    });
  })(),
]);

await check('Aucune erreur JavaScript dans le navigateur', async () => assert(consoleErrors.length === 0, consoleErrors.slice(0, 5).join('\n')));
await reset();
await browser.close();
console.log(results.join('\n'));
console.log(`\n${results.length - failed}/${results.length} vérifications réussies`);
process.exit(failed ? 1 : 0);

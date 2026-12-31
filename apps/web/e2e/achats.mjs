/**
 * Parcours de bout en bout des achats simulés (lot 4) : abonnement, location, cadeaux, rappels, budget data, limites.
 *
 * ATTENTION : écrit dans la base partagée de la démonstration, puis la RÉINITIALISE à la fin via l'administration.
 *
 * Utilisation : BASE=http://localhost:3100 node e2e/achats.mjs
 * Une seule vérification : ONLY="Budget" node e2e/achats.mjs
 * Prérequis : Playwright (Chromium), migrations 0004 et 0005 appliquées, accès réseau à storage.googleapis.com.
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
  await go(page, `/oeuvre/${slug}`);
  await page.getByRole('link', { name: /^(Regarder|Reprendre)$/ }).first().click();
  await page.waitForURL(/\/lecture\//);
}
const wake = (page) => page.mouse.move(300 + Math.random() * 200, 300 + Math.random() * 100);

const ONLY = process.env.ONLY; // ne lancer que les vérifications dont le nom contient ce texte
async function check(name, fn) {
  if (ONLY && !name.includes(ONLY)) return;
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
async function payNow(page) {
  await page.waitForURL(/\/paiement\/DEMO-/);
  await page.getByRole('button', { name: /^Payer / }).click();
  await page.getByText('Validez sur votre téléphone').waitFor();
}
const signup = async (page, name) => {
  await page.locator('#name, input[name=name]').first().fill(name);
  await page.locator('input[name=email]').fill(`${name.toLowerCase()}-${Date.now().toString(36)}@exemple.tg`);
  await page.locator('input[name=password]').fill('motdepasse-invente');
  await page.getByRole('button', { name: 'Créer mon compte' }).click();
};

await reset();
await Promise.all([
  (async () => {
    const s = await session('free');
    const p = s.page;
    await check('Pass 24 h · numéro contrôlé, refus simulé, nouvel essai, accès Premium', async () => {
      await go(p, '/premium?oeuvre=harmattan');
      await shot(p, 'formules');
      await p.getByRole('button', { name: 'Choisir le pass 24 h' }).click();
      await p.waitForURL(/\/paiement\/DEMO-/);
      await p.getByLabel('Numéro Mixx by Yas').fill('123');
      await p.getByRole('button', { name: 'Payer 200 FCFA' }).click();
      await p.getByText('Ce numéro ne correspond pas au format').waitFor();
      await p.getByLabel('Numéro Mixx by Yas').fill('90 12 34 56');
      await shot(p, 'moyen');
      await p.getByRole('button', { name: 'Payer 200 FCFA' }).click();
      await p.getByRole('button', { name: 'Simuler un refus' }).click();
      await p.getByText('Paiement non abouti').waitFor();
      await shot(p, 'refus');
      await p.getByRole('button', { name: 'Réessayer' }).click();
      await p.getByText('Bienvenue dans Premium').waitFor();
      await shot(p, 'confirme');
      await p.getByRole('link', { name: 'Commencer à regarder' }).click();
      await p.waitForURL(/\/oeuvre\/harmattan/);
      await visible(p).getByRole('link', { name: 'Regarder', exact: true }).first().waitFor();
      await go(p, '/compte');
      assert(/Pass 24 h · jusqu’au/.test(await txt(p)), await txt(p));
    });
    await check('Offrir un film · lien unique, inscription du proche, notification au donneur', async () => {
      await go(p, '/offrir?oeuvre=douala-connexion');
      await p.getByLabel(/Son prénom/).fill('Essi');
      await p.getByLabel(/Un mot pour/).fill('Bonne séance <b>!</b>');
      await shot(p, 'offrir');
      await p.getByRole('button', { name: 'Continuer vers le paiement' }).click();
      await payNow(p);
      await p.getByText('Votre cadeau est prêt').waitFor();
      await shot(p, 'cadeau-pret');
      await s.ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
      await p.getByRole('button', { name: 'Copier le lien' }).click();
      await p.getByText('Lien copié').waitFor();
      const link = new URL(await p.evaluate(() => navigator.clipboard.readText())).pathname;
      await go(p, link);
      await p.getByRole('button', { name: 'Recevoir mon cadeau' }).click();
      await p.getByText('C’est vous qui offrez ce cadeau').waitFor();
      const friend = await session(null, { viewport: { width: 390, height: 844 } });
      await go(friend.page, link);
      const t = await txt(friend.page);
      assert(t.includes('Essi, Kofi B. vous offre') && t.includes('<b>!</b>'), t);
      await shot(friend.page, 'cadeau-recu-mobile');
      await friend.page.getByRole('link', { name: 'Créer un compte gratuit' }).click();
      await friend.page.waitForURL(/inscription/);
      await signup(friend.page, 'Essi');
      await friend.page.waitForURL(/\/cadeau\//);
      await friend.page.getByRole('button', { name: 'Recevoir mon cadeau' }).click();
      await friend.page.getByText('Cadeau reçu').waitFor();
      await go(friend.page, '/compte/locations');
      assert(/Douala Connexion[\s\S]*Non commencée[\s\S]*Offert/.test(await txt(friend.page)), await txt(friend.page));
      const late = await session('producer');
      await go(late.page, link);
      await late.page.getByText('Ce cadeau a déjà été utilisé').waitFor();
      await go(p, '/notifications');
      await p.getByText('Votre cadeau a été ouvert').waitFor();
      await shot(p, 'notifications');
      await p.getByRole('button', { name: 'Tout marquer comme lu' }).click();
      await p.getByRole('button', { name: 'Tout marquer comme lu' }).waitFor({ state: 'detached' });
      await friend.close(); await late.close();
    });
    await s.close();
  })(),
  (async () => {
    const s = await session('premium');
    const p = s.page;
    await check('Location · −20 % Premium, une seule location active, reçu privé', async () => {
      await go(p, '/oeuvre/nko-deka').catch(() => {});
      await go(p, '/catalogue?acces=rental');
      await go(p, '/location/douala-connexion');
      const t = await txt(p);
      assert(/Réduction Premium −20 %/.test(t) && /Louer pour 800/.test(t), t);
      await shot(p, 'location');
      await p.getByRole('button', { name: /Louer pour/ }).click();
      await payNow(p);
      await p.getByText('Bonne séance').waitFor();
      const receipt = new URL(p.url()).pathname;
      await go(p, '/location/douala-connexion');
      await p.getByText('Vous avez déjà loué cette œuvre').waitFor();
      await go(p, '/compte/locations');
      await p.getByText('Non commencée').waitFor();
      await shot(p, 'mes-locations');
      const other = await session('producer');
      const res = await other.page.goto(BASE + receipt);
      await other.page.getByText('Page introuvable').waitFor();
      assert(!(await other.page.content()).includes('800'), `reçu visible par un autre compte (${res.status()})`);
      await other.close();
    });
    await check('Renouvellement en un geste · jours ajoutés à la suite', async () => {
      const end = async () => { await go(p, '/premium'); return (await txt(p)).match(/actif jusqu’au (.+?)\. Les/)[1]; };
      const before = await end();
      await p.getByRole('button', { name: /^Renouveler/ }).click();
      await p.getByText('Validez sur votre téléphone').waitFor();
      await p.getByText('Bienvenue dans Premium').waitFor();
      const after = await end();
      assert(before !== after, `${before} / ${after}`);
      assert(await p.getByText('Déjà inclus dans votre abonnement').isVisible(), 'pass 24 h proposé à un abonné');
    });
    await s.close();
  })(),
  (async () => {
    await check('Paiement · changement de moyen, double clic sans double achat, annulation', async () => {
      const s = await session('premium');
      const p = s.page;
      await go(p, '/offrir?oeuvre=douala-connexion');
      await p.getByRole('button', { name: 'Continuer vers le paiement' }).click();
      await p.waitForURL(/\/paiement\/DEMO-/);
      const url = p.url();
      await p.getByText('Carte bancaire').click();
      await p.getByRole('button', { name: /^Payer / }).click();
      await p.getByText('Vérification de la carte').waitFor();
      await p.getByRole('button', { name: 'Simuler un refus' }).click();
      await p.getByRole('button', { name: 'Changer de moyen de paiement' }).click();
      await p.getByLabel('Numéro Mixx by Yas').waitFor();
      await p.getByRole('button', { name: /^Payer / }).dblclick();
      await p.getByText('Votre cadeau est prêt').waitFor();
      await go(p, '/compte/cadeaux');
      const n = (await txt(p)).match(/Douala Connexion/g)?.length;
      assert(n === 1, `cadeaux créés : ${n}`);
      await p.goto(url);
      await p.getByText('Votre cadeau est prêt').waitFor();
      await go(p, '/offrir?oeuvre=douala-connexion');
      await p.getByRole('button', { name: 'Continuer vers le paiement' }).click();
      await p.waitForURL((u) => /\/paiement\/DEMO-/.test(u.pathname) && u.href !== url);
      await p.getByRole('button', { name: /^Payer / }).click();
      await p.getByRole('button', { name: 'Annuler' }).click();
      await p.waitForURL((u) => u.pathname === '/offrir');
      await go(p, '/compte/cadeaux');
      assert((await txt(p)).match(/Douala Connexion/g)?.length === 1, 'cadeau créé malgré l’annulation');
      await s.close();
    });
  })(),
  (async () => {
    await check('Budget data · qualité plafonnée, pause à la limite, reprise au choix', async () => {
      const s = await session('premium');
      const p = s.page;
      await go(p, '/oeuvre/les-bobines-de-lome');
      assert(/Données estimées/.test(await txt(p)), 'estimation absente de la fiche');
      await p.evaluate(() => localStorage.setItem('yp_data', JSON.stringify({ limitMo: 100, period: 'session', month: '', bytes: 0 })));
      await watch(p, 'les-bobines-de-lome');
      await isPlaying(p, 3);
      const m = await p.evaluate(() => document.querySelector('[data-testid=lecteur] > video').videoHeight);
      assert(m > 0 && m <= 364, `qualité ${m}`);
      const got = await p.evaluate(() => JSON.parse(localStorage.getItem('yp_data')).bytes);
      assert(got > 100_000, `octets comptés : ${got}`);
      await p.evaluate(() => { sessionStorage.setItem('yp_data_seance', JSON.stringify({ bytes: 100e6, at: Date.now() })); window.dispatchEvent(new Event('yp-data')); });
      await p.getByText('Votre budget data est atteint').waitFor();
      assert((await p.evaluate(() => document.querySelector('[data-testid=lecteur] > video').paused)), 'lecture non arrêtée');
      await shot(p, 'budget-atteint');
      await p.getByRole('button', { name: 'Continuer sans limite' }).click();
      const t0 = (await media(p)).t;
      await isPlaying(p, t0 + 1);
      await wake(p);
      await p.getByRole('button', { name: 'Audio, sous-titres et qualité' }).click();
      await p.getByTestId('data-seance').waitFor();
      await shot(p, 'budget-lecteur');
      await go(p, '/compte/donnees');
      await shot(p, 'budget-page');
      await s.close();
    });
  })(),
  (async () => {
    await check('Sécurité · tentatives limitées, redirection extérieure refusée, en-têtes présents', async () => {
      const s = await session(null);
      const p = s.page;
      await go(p, `/connexion?suite=${encodeURIComponent('/\\\\evil.example')}`);
      await p.locator('form:has(input[name="account"][value="free"]) button').first().click();
      await p.waitForURL((u) => !u.pathname.startsWith('/connexion'));
      assert(p.url().startsWith(BASE), p.url());
      await s.ctx.clearCookies();
      await go(p, '/connexion');
      const email = `intrus-${Date.now()}@exemple.tg`;
      for (let i = 0; i < 6; i++) {
        await p.locator('input[name=email]').fill(email);
        await p.locator('input[name=password]').fill(`mauvais-${i}`);
        const done = p.waitForResponse((r) => r.request().method() === 'POST' && r.url().includes('/connexion'));
        await p.getByRole('button', { name: 'Se connecter' }).last().click();
        await done;
        // React vide le mot de passe une fois la réponse affichée : saisir avant ferait perdre l'essai suivant
        await p.waitForFunction(() => document.querySelector('input[name=password]')?.value === '');
      }
      await p.getByText('Trop de tentatives').waitFor();
      const h = (await p.request.get(BASE)).headers();
      assert(/frame-ancestors 'none'/.test(h['content-security-policy']) && h['x-content-type-options'] === 'nosniff', JSON.stringify(h));
      await s.close();
    });
  })(),
  (async () => {
    await check('Téléphone (390 × 844) · aucun débordement sur les nouveaux écrans', async () => {
      const s = await session('premium', { viewport: { width: 390, height: 844 } });
      for (const path of ['/premium', '/location/soweto-blues', '/offrir', '/compte', '/compte/paiements', '/compte/historique', '/compte/cadeaux', '/compte/donnees', '/notifications', '/oeuvre/omo-oba']) {
        await go(s.page, path);
        const over = await s.page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert(over <= 0, `${path} déborde de ${over}px`);
        if (/premium|soweto|donnees|omo-oba/.test(path)) await shot(s.page, `mobile${path.replaceAll('/', '-')}`);
      }
      await s.close();
    });
  })(),
]);
await check('Administration · transactions simulées', async () => {
  const a = await session('admin');
  await go(a.page, '/admin/transactions');
  const t = await txt(a.page);
  assert(/Pass 24 h/.test(t) && /Location de Douala Connexion/.test(t) && /Cadeau : Douala Connexion/.test(t), t);
  await shot(a.page, 'transactions');
  await a.close();
});
await check('Aucune erreur JavaScript dans le navigateur', async () => assert(consoleErrors.length === 0, consoleErrors.slice(0, 5).join('\n')));
await reset();
await browser.close();
console.log(results.join('\n'));
console.log(`\n${results.length - failed}/${results.length} vérifications réussies`);
process.exit(failed ? 1 : 0);

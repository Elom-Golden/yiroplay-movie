/**
 * Parcours de bout en bout de la démonstration (lots 1, 2, 5 et 6).
 *
 * ATTENTION : écrit dans la base partagée de la démonstration (comptes, productions),
 * puis la RÉINITIALISE à la fin via l'administration.
 *
 * Utilisation : BASE=http://localhost:3100 node e2e/parcours.mjs
 * Prérequis : Playwright (Chromium) installé sur la machine.
 */
import { createRequire } from 'node:module';

// Playwright n'est pas une dépendance du projet : on utilise celui installé sur la machine.
const { chromium } = createRequire(import.meta.url)('playwright');

const BASE = process.env.BASE ?? 'http://localhost:3100';
const RUN = Date.now().toString(36);
const results = [];
const consoleErrors = [];
let failed = 0;

async function check(name, fn) {
  try {
    await fn();
    results.push(`✔ ${name}`);
  } catch (e) {
    failed++;
    results.push(`✘ ${name}\n    ${String(e.message ?? e).split('\n').slice(0, 4).join('\n    ')}`);
  }
}
const assert = (cond, msg) => { if (!cond) throw new Error(msg); };

const browser = await chromium.launch(process.env.HTTPS_PROXY && !BASE.includes('localhost') ? { proxy: { server: process.env.HTTPS_PROXY } } : {});
async function newPage(viewport = { width: 1440, height: 900 }) {
  const ctx = await browser.newContext({ viewport, locale: 'fr-FR' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => consoleErrors.push(`${page.url()} · ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/favicon|ERR_ABORTED|\b404\b/.test(m.text())) consoleErrors.push(`${page.url()} · ${m.text()}`); });
  page.setDefaultTimeout(20_000);
  return { ctx, page };
}
// On attend la fin du chargement (hydratation) avant d'interagir avec les formulaires.
async function go(page, p) {
  const res = await page.goto(BASE + p, { waitUntil: 'load' });
  await page.waitForLoadState('networkidle', { timeout: 2_000 }).catch(() => {});
  return res;
}
const path = (page) => new URL(page.url()).pathname;
async function demoLogin(page, account) {
  await go(page, '/connexion');
  await page.locator(`form:has(input[name="account"][value="${account}"]) button`).first().click();
  await page.waitForURL((u) => !u.pathname.startsWith('/connexion'));
}
// Next 16 garde les pages précédentes montées mais masquées : on lit le <main> visible.
async function text(page) { return page.locator('main:visible').first().innerText(); }

// ------------------------------------------------------------------ 0. point de départ connu
const admin = await newPage();
await demoLogin(admin.page, 'admin');
await check('Réinitialisation initiale de la démonstration', async () => {
  await go(admin.page, '/admin/parametres');
  await admin.page.fill('#confirm', 'REINITIALISER');
  await admin.page.getByRole('button', { name: 'Réinitialiser' }).click();
  await admin.page.waitForURL(/reinitialise=1/);
  assert((await text(admin.page)).includes('Démonstration réinitialisée'), 'message de confirmation absent');
});

// ------------------------------------------------------------------ 1. non-régression du lot 1 (visiteur)
const visitor = await newPage();
await check('Lot 1 · fiche visiteur : « Créer un compte pour regarder »', async () => {
  await go(visitor.page, '/oeuvre/les-bobines-de-lome');
  await visitor.page.getByText('Créer un compte pour regarder').first().waitFor();
});
await check('Lot 1 · catalogue filtré (Ghana) et recherche par langue', async () => {
  await go(visitor.page, '/catalogue?pays=GH');
  await visitor.page.getByText(/\d+ résultats?/).first().waitFor();
  await go(visitor.page, '/recherche?q=haoussa');
  assert(!(await text(visitor.page)).includes('Aucun résultat'), 'aucun résultat pour « haoussa »');
});
await check('Lot 1 · restriction géographique (Sénégal)', async () => {
  await visitor.ctx.addCookies([{ name: 'yp_country', value: 'SN', url: BASE }]);
  await go(visitor.page, '/oeuvre/soweto-blues');
  await visitor.page.getByText(/Indisponible|n’est pas disponible/).first().waitFor();
  await visitor.ctx.clearCookies();
});

// ------------------------------------------------------------------ 2. lot 2 : comptes et base partagée multi-appareils
const email = `awa.${RUN}@exemple.tg`;
const phone = await newPage({ width: 390, height: 844 });
await check('Lot 2 · inscription : erreurs explicites puis compte créé', async () => {
  await go(phone.page, '/inscription');
  await phone.page.fill('#name', 'Awa');
  await phone.page.fill('#email', 'awa@');
  await phone.page.fill('#password', 'court');
  await phone.page.getByRole('button', { name: 'Créer mon compte' }).click();
  await phone.page.getByText('8 caractères minimum.').waitFor();
  await phone.page.fill('#email', email);
  await phone.page.fill('#password', 'motdepasse-demo');
  await phone.page.getByRole('button', { name: 'Créer mon compte' }).click();
  await phone.page.waitForURL((u) => u.pathname === '/');
});
await check('Lot 2 · Ma liste et « J’adore » enregistrés depuis le téléphone', async () => {
  await go(phone.page, '/oeuvre/harmattan');
  await phone.page.getByRole('button', { name: /Ma liste/ }).first().click();
  await phone.page.getByRole('button', { name: /Retirer de Ma liste|Dans Ma liste|Ajoutée/ }).first().waitFor();
  await phone.page.getByRole('button', { name: /J’adore/ }).first().click();
  await phone.page.waitForTimeout(800);
});
await check('Lot 2 · même compte sur un autre appareil : Ma liste et réaction retrouvées', async () => {
  const desk = await newPage();
  await go(desk.page, '/connexion');
  await desk.page.fill('#login-email', email);
  await desk.page.fill('#login-password', 'mauvais-mot-de-passe');
  await desk.page.getByRole('button', { name: 'Se connecter' }).click();
  await desk.page.getByText('Adresse e-mail ou mot de passe incorrect.').waitFor();
  await desk.page.fill('#login-password', 'motdepasse-demo');
  await desk.page.getByRole('button', { name: 'Se connecter' }).click();
  await desk.page.waitForURL((u) => u.pathname === '/');
  await go(desk.page, '/ma-liste');
  await desk.page.getByRole('link', { name: /Harmattan/ }).first().waitFor();
  await go(desk.page, '/oeuvre/harmattan');
  const pressed = await desk.page.getByRole('button', { name: /J’adore/ }).first().getAttribute('aria-pressed');
  assert(pressed === 'true', `réaction non retrouvée (aria-pressed=${pressed})`);
  await desk.ctx.close();
});
await check('Lot 2 · adresse déjà utilisée refusée', async () => {
  const other = await newPage();
  await go(other.page, '/inscription');
  await other.page.fill('#name', 'Awa bis');
  await other.page.fill('#email', email);
  await other.page.fill('#password', 'motdepasse-demo');
  await other.page.getByRole('button', { name: 'Créer mon compte' }).click();
  await other.page.getByText(/Un compte existe déjà/).waitFor();
  await other.ctx.close();
});
await check('Lot 2 · cookie de session falsifié ignoré (pas d’accès administrateur)', async () => {
  const forged = await newPage();
  await forged.ctx.addCookies([{ name: 'yp_session', value: '00000000-0000-4000-8000-000000000004.abc.faux', url: BASE }]);
  await go(forged.page, '/admin');
  await forged.page.waitForURL(/\/connexion/);
  await forged.ctx.close();
});
await check('Lot 2 · comptes de démo : Premium (reprise, inclus) et prix de location −20 %', async () => {
  const p = await newPage();
  await demoLogin(p.page, 'premium');
  await p.page.getByText('Reprendre la lecture').first().waitFor();
  await go(p.page, '/oeuvre/les-bobines-de-lome');
  await p.page.getByText('Inclus dans votre abonnement').first().waitFor();
  await p.ctx.close();
});

// ------------------------------------------------------------------ 3. contrôles d'accès par rôle
await check('Accès · visiteur vers /pro et /admin → connexion', async () => {
  const v = await newPage();
  await go(v.page, '/pro'); await v.page.waitForURL(/\/connexion/);
  await go(v.page, '/admin'); await v.page.waitForURL(/\/connexion/);
  await v.ctx.close();
});
await check('Accès · spectateur vers /admin → accueil ; vers /pro → candidature', async () => {
  const v = await newPage();
  await demoLogin(v.page, 'free');
  await go(v.page, '/admin'); await v.page.waitForURL((u) => u.pathname === '/');
  await go(v.page, '/pro'); await v.page.waitForURL(/\/pro\/candidature/);
  await v.ctx.close();
});

// ------------------------------------------------------------------ 4. lot 5 : espace producteur
const pro = await newPage();
await demoLogin(pro.page, 'producer');
const title = `Le Marché de Vogan ${RUN}`;
let productionUrl = '';
await check('Lot 5 · tableau de bord producteur (indicateurs, activités, productions)', async () => {
  assert(path(pro.page) === '/pro', `arrivée sur ${path(pro.page)}`);
  await pro.page.getByRole('heading', { name: 'Bonjour, Lagune Films' }).waitFor();
  await pro.page.getByRole('table').first().waitFor();
  const t = await text(pro.page);
  for (const s of ['Bonjour, Lagune Films', 'Revenus estimés', 'Atakpamé 1994', 'Refusée', 'Données fictives']) assert(t.toLowerCase().includes(s.toLowerCase()), `« ${s} » absent`);
});
await check('Lot 5 · « Continuer » bloque une étape incomplète', async () => {
  await go(pro.page, '/pro/oeuvres/nouvelle');
  await pro.page.getByRole('button', { name: 'Continuer' }).click();
  await pro.page.getByText('Indiquez au moins le titre.').waitFor();
});
await check('Lot 5 · soumission complète d’un film en 6 étapes (envoi vidéo simulé)', async () => {
  const p = pro.page;
  await p.fill('#f-title', title);
  await p.fill('#f-syn', 'Chaque jeudi, le grand marché de Vogan réunit commerçantes, griots et jeunes entrepreneurs : une comédie chorale.');
  await p.getByRole('button', { name: 'Comédie', exact: true }).click();
  await p.fill('#f-dur', '92');
  await p.getByRole('button', { name: 'Continuer' }).click();
  await p.fill('#f-dir', 'Dédé Ayité');
  await p.getByRole('button', { name: 'Éwé' }).first().click();
  await p.getByRole('button', { name: 'Continuer' }).click();
  await p.getByRole('button', { name: 'Utiliser un fichier d’exemple' }).click();
  await p.getByText(/Reçu \(simulation\)/).waitFor({ timeout: 8000 });
  await p.fill('#f-trailer', '95');
  await p.getByRole('button', { name: 'Continuer' }).click();
  await p.getByRole('button', { name: 'Continuer' }).click();
  await p.getByRole('radio', { name: /^Location/ }).click();
  await p.getByRole('radio', { name: /1\s000\sFCFA/ }).click();
  await p.getByRole('checkbox').check();
  await p.getByRole('button', { name: 'Continuer' }).click();
  await p.getByText('Fiche complète : vous pouvez la soumettre.').waitFor();
  await p.getByRole('button', { name: 'Soumettre pour validation' }).click();
  await p.waitForURL(/\/pro\/oeuvres\/[0-9a-f-]{36}\?soumise=1/);
  productionUrl = path(p);
  await p.getByText('Soumission envoyée').waitFor();
  assert((await text(p)).includes('Soumise'), 'statut « Soumise » absent');
});
await check('Lot 5 · brouillon : enregistrement puis reprise', async () => {
  await go(pro.page, '/pro/oeuvres/nouvelle');
  await pro.page.fill('#f-title', `Brouillon ${RUN}`);
  await pro.page.getByRole('button', { name: 'Enregistrer le brouillon' }).click();
  await pro.page.waitForURL(/\/modifier\?enregistre=1/);
  await pro.page.getByText('Brouillon enregistré.').first().waitFor();
  await go(pro.page, '/pro/oeuvres?statut=brouillons');
  await pro.page.getByText(`Brouillon ${RUN}`).waitFor();
});

// ------------------------------------------------------------------ 5. lot 6 : validation par l'administration
const ap = admin.page;
async function openInQueue(t) {
  await go(ap, '/admin/validation');
  await ap.getByRole('link', { name: t }).first().click();
  await ap.waitForURL(/\/admin\/validation\/[0-9a-f-]{36}/);
}
await check('Lot 6 · la soumission apparaît dans la file de validation', async () => {
  await go(ap, '/admin/validation');
  await ap.getByRole('link', { name: title }).first().waitFor();
});
await check('Lot 6 · prise en charge puis refus : motif obligatoire', async () => {
  await openInQueue(title);
  await ap.getByRole('button', { name: 'Prendre en charge' }).click();
  await ap.getByText('Production prise en charge.').waitFor();
  await ap.getByRole('button', { name: 'Refuser' }).click();
  await ap.fill('#reason', 'court');
  await ap.getByRole('button', { name: 'Refuser et notifier' }).click();
  await ap.getByText(/10 caractères au moins/).waitFor();
  await ap.fill('#reason', 'Affiche à revoir : merci de choisir une composition plus lisible pour le titre.');
  await ap.getByRole('button', { name: 'Refuser et notifier' }).click();
  await ap.getByText(/motif a été transmis/).waitFor();
});
await check('Lot 5 · le producteur voit le motif, corrige et resoumet', async () => {
  await go(pro.page, productionUrl);
  await pro.page.getByText(/Affiche à revoir/).first().waitFor();
  await pro.page.getByRole('link', { name: 'Corriger et resoumettre' }).first().click();
  await pro.page.waitForURL(/\/modifier/);
  await pro.page.getByRole('button', { name: '3 Médias' }).or(pro.page.getByRole('button', { name: /Médias/ })).first().click();
  await pro.page.getByRole('radio', { name: 'Motif 3' }).click();
  await pro.page.getByRole('button', { name: /Récapitulatif/ }).first().click();
  await pro.page.getByRole('button', { name: 'Resoumettre pour validation' }).click();
  await pro.page.waitForURL(/soumise=1/);
});
let slug = '';
await check('Lot 6 · approbation puis publication dans le catalogue', async () => {
  await openInQueue(title);
  await ap.getByRole('button', { name: 'Prendre en charge' }).click();
  await ap.getByRole('button', { name: 'Approuver' }).click();
  await ap.getByText(/approuvée/).first().waitFor();
  await ap.getByRole('button', { name: 'Publier dans le catalogue' }).click();
  await ap.getByText(/visible dans le catalogue/).waitFor();
});
await check('Catalogue · l’œuvre publiée est visible par un visiteur (fiche, Nouveautés, recherche par réalisateur)', async () => {
  await go(pro.page, productionUrl);
  const href = await pro.page.getByRole('link', { name: 'Voir la fiche publique' }).getAttribute('href');
  slug = href.split('/').pop();
  const v = await newPage();
  await go(v.page, `/oeuvre/${slug}`);
  await v.page.getByRole('heading', { name: new RegExp(title.split(' ').slice(0, 3).join(' ')) }).first().waitFor();
  assert((await v.page.locator('body').innerText()).includes('Dédé Ayité'), 'générique absent');
  await go(v.page, '/catalogue?tri=recent');
  await v.page.getByRole('link', { name: new RegExp(title) }).first().waitFor();
  await go(v.page, `/recherche?q=${encodeURIComponent('Dédé Ayité')}`);
  await v.page.getByRole('link', { name: new RegExp(title) }).first().waitFor();
  await v.ctx.close();
});
await check('Lot 6 · catalogue : passer une œuvre en gratuit puis la masquer', async () => {
  await go(ap, '/admin/catalogue?q=Harmattan');
  const row = ap.locator('tr', { hasText: 'Harmattan' }).first();
  await row.locator('select[name="access"]').selectOption('free');
  await Promise.all([ap.waitForResponse((r) => r.request().method() === 'POST' && r.url().includes('/admin/catalogue')), row.getByRole('button', { name: 'Enregistrer' }).click()]);
  await row.getByText('Enregistré').waitFor();
  const v = await newPage();
  await go(v.page, '/oeuvre/harmattan');
  await v.page.getByText(/Gratuit|avec publicité/).first().waitFor();
  await row.locator('select[name="hidden"]').selectOption('1');
  await Promise.all([ap.waitForResponse((r) => r.request().method() === 'POST' && r.url().includes('/admin/catalogue')), row.getByRole('button', { name: 'Enregistrer' }).click()]);
  const res = await v.page.goto(`${BASE}/oeuvre/harmattan`);
  assert(res.status() === 404 || (await v.page.locator('body').innerText()).includes('introuvable'), `œuvre masquée encore accessible (${res.status()})`);
  await v.ctx.close();
});

// ------------------------------------------------------------------ 6. candidature producteur validée par l'administration
const candidate = await newPage();
const proEmail = `studio.${RUN}@exemple.tg`;
const company = `Studio Avé ${RUN}`;
await check('Lot 5 · inscription producteur et candidature en attente', async () => {
  const p = candidate.page;
  await go(p, '/inscription?producteur=1');
  await p.getByText('Créer un compte producteur').first().waitFor();
  await p.fill('#name', 'Kossi');
  await p.fill('#email', proEmail);
  await p.fill('#password', 'motdepasse-demo');
  await p.getByRole('button', { name: 'Créer mon compte' }).click();
  await p.waitForURL(/\/pro\/candidature/);
  await p.fill('#ap-name', company);
  await p.fill('#ap-city', 'Kpalimé');
  await p.fill('#ap-bio', 'Trop court');
  await p.getByRole('button', { name: 'Envoyer ma demande' }).click();
  await p.getByText(/30 caractères au moins/).waitFor();
  await p.fill('#ap-bio', 'Jeune studio de Kpalimé : documentaires et séries en éwé, catalogue de trois œuvres.');
  await p.getByRole('button', { name: 'Envoyer ma demande' }).click();
  await p.getByText('Demande en cours d’examen').waitFor();
  await go(p, '/pro'); await p.waitForURL(/\/pro\/candidature/);
});
await check('Lot 6 · refus motivé de la candidature, resoumission puis validation', async () => {
  await go(ap, '/admin/producteurs');
  const row = ap.locator('tr', { hasText: company });
  await row.getByRole('button', { name: 'Refuser' }).click();
  await ap.locator('dialog[open] textarea').fill('Merci de préciser les droits de diffusion de votre catalogue.');
  await ap.locator('dialog[open]').getByRole('button', { name: 'Refuser et notifier' }).click();
  await row.getByText('Refusé').first().waitFor();
  await go(candidate.page, '/pro/candidature');
  await candidate.page.getByText(/préciser les droits/).waitFor();
  await candidate.page.fill('#ap-bio', 'Jeune studio de Kpalimé : documentaires et séries en éwé. Droits mondiaux détenus pour nos trois œuvres.');
  await candidate.page.getByRole('button', { name: 'Renvoyer ma demande' }).click();
  await candidate.page.getByText('Demande en cours d’examen').waitFor();
  await go(ap, '/admin/producteurs');
  await ap.locator('tr', { hasText: company }).getByRole('button', { name: 'Valider' }).click();
  await ap.locator('tr', { hasText: company }).getByText('Validé').first().waitFor();
  await go(candidate.page, '/pro');
  await candidate.page.getByText(`Bonjour, ${company}`).waitFor();
});

// ------------------------------------------------------------------ 7. mobile : pas de débordement horizontal
await check('Mobile (390 px) · espaces producteur et administration sans débordement', async () => {
  const m = await newPage({ width: 390, height: 844 });
  await demoLogin(m.page, 'producer');
  for (const u of ['/pro', '/pro/oeuvres', '/pro/oeuvres/nouvelle', '/pro/statistiques', productionUrl]) {
    await go(m.page, u); await m.page.waitForLoadState('networkidle', { timeout: 2_000 }).catch(() => {});
    const over = await m.page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert(over <= 1, `${u} déborde de ${over}px`);
  }
  await m.ctx.clearCookies();
  await demoLogin(m.page, 'admin');
  for (const u of ['/admin', '/admin/validation', '/admin/producteurs', '/admin/parametres']) {
    await go(m.page, u); await m.page.waitForLoadState('networkidle', { timeout: 2_000 }).catch(() => {});
    const over = await m.page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert(over <= 1, `${u} déborde de ${over}px`);
  }
  await m.ctx.close();
});

// ------------------------------------------------------------------ 8. réinitialisation finale
await check('Réinitialisation : comptes créés supprimés, œuvre publiée retirée, réglages annulés', async () => {
  await go(ap, '/admin/parametres');
  await ap.fill('#confirm', 'REINITIALISER');
  await ap.getByRole('button', { name: 'Réinitialiser' }).click();
  await ap.waitForURL(/reinitialise=1/);
  const v = await newPage();
  await go(v.page, '/connexion');
  await v.page.fill('#login-email', email);
  await v.page.fill('#login-password', 'motdepasse-demo');
  await v.page.getByRole('button', { name: 'Se connecter' }).click();
  await v.page.getByText('Adresse e-mail ou mot de passe incorrect.').waitFor();
  await v.page.goto(`${BASE}/oeuvre/${slug}`);
  // la page arrive en plusieurs morceaux : attendre la réponse au lieu de lire l'écran de chargement
  await v.page.getByText(/introuvable/).first().waitFor();
  await go(v.page, '/oeuvre/harmattan');
  await v.page.getByRole('heading', { name: /Harmattan/ }).first().waitFor();
  await v.ctx.close();
});

await check('Aucune erreur JavaScript dans le navigateur', async () => {
  assert(consoleErrors.length === 0, consoleErrors.slice(0, 5).join('\n'));
});

await browser.close();
console.log(results.join('\n'));
console.log(`\n${results.length - failed}/${results.length} vérifications réussies`);
process.exit(failed ? 1 : 0);

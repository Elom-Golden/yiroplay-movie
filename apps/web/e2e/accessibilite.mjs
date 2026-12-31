/**
 * Accessibilité et petits écrans : règles WCAG 2.2 A et AA vérifiables automatiquement (axe-core), un seul titre
 * principal par page, aucun défilement horizontal à 320 px, aucune erreur JavaScript.
 * Une mesure automatique ne remplace pas un essai avec un lecteur d'écran.
 *
 * Lecture seule. Utilisation : BASE=http://localhost:3100 node e2e/accessibilite.mjs
 * Une partie des écrans : ONLY=/admin node e2e/accessibilite.mjs
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const AXE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const BASE = process.env.BASE ?? 'http://localhost:3100';
const ONLY = process.env.ONLY;

const PAGES = {
  visiteur: ['/', '/catalogue', '/catalogue?type=serie&genre=Drame', '/explorer', '/recherche?q=lome', '/oeuvre/harmattan', '/oeuvre/libre-spring', '/connexion', '/inscription', '/premium', '/voix-du-pays?langue=Wolof', '/ce-soir?temps=&humeur=rire&langue=', '/page-absente'],
  free: ['/', '/compte', '/ma-liste', '/notifications', '/location/douala-connexion', '/offrir', '/compte/locations', '/compte/historique', '/compte/donnees', '/compte/paiements', '/compte/cadeaux', '/compte/gouts', '/voix-du-pays', '/pro/candidature', '/paiement/DEMO-EXEMPLE2'],
  premium: ['/lecture/harmattan', '/lecture/harmattan?bande-annonce=1'],
  producer: ['/pro', '/pro/oeuvres', '/pro/oeuvres/nouvelle', '/pro/statistiques', '/pro/demande'],
  admin: ['/admin', '/admin/validation', '/admin/catalogue', '/admin/producteurs', '/admin/tarifs', '/admin/publicite', '/admin/publicite?nouvelle=1', '/admin/pays?oeuvre=harmattan', '/admin/taxonomie', '/admin/demande', '/admin/transactions', '/admin/utilisateurs', '/admin/parametres'],
};
const SIZES = [['ordinateur', 1440, 900], ['téléphone', 320, 640]];

const proxy = process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } } : {};
const browser = await chromium.launch(proxy);
const problems = new Map(); // problème → écrans concernés
let count = 0;
const add = (what, where) => problems.set(what, [...(problems.get(what) ?? []), where]);

await Promise.all(Object.entries(PAGES).map(async ([account, paths]) => {
  const list = paths.filter((p) => !ONLY || p.startsWith(ONLY));
  if (!list.length) return;
  const ctx = await browser.newContext({ locale: 'fr-FR', reducedMotion: 'reduce', bypassCSP: true });
  const page = await ctx.newPage();
  page.setDefaultTimeout(20_000);
  let at = '';
  page.on('pageerror', (e) => add(`erreur JavaScript : ${e.message.split('\n')[0]}`, at));
  if (account !== 'visiteur') {
    await page.goto(`${BASE}/connexion`, { waitUntil: 'networkidle' });
    await page.locator(`form:has(input[name="account"][value="${account}"]) button`).first().click();
    await page.waitForURL((u) => !u.pathname.startsWith('/connexion'));
  }
  for (const path of list) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(BASE + path, { waitUntil: 'load' });
    await page.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => {});
    await page.evaluate(AXE);
    for (const [size, width, height] of SIZES) {
      at = `${path} (${size})`;
      count++;
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(150);
      const { violations, over, h1 } = await page.evaluate(async () => {
        const r = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'], resultTypes: ['violations'] });
        return {
          violations: r.violations.map((v) => ({ id: v.id, help: v.help, nodes: v.nodes.slice(0, 4).map((n) => `${n.target.join(' ')} ${n.any[0]?.message ?? ''}`.slice(0, 230)), n: v.nodes.length })),
          over: document.documentElement.scrollWidth - innerWidth,
          h1: [...document.querySelectorAll('h1')].filter((h) => h.checkVisibility()).length,
        };
      });
      for (const v of violations) add(`${v.id} : ${v.help}\n      ${v.nodes.join('\n      ')}`, `${at} ×${v.n}`);
      if (over > 0) add(`débordement horizontal de ${over}px`, at);
      if (h1 !== 1) add(`${h1} titre(s) principal(aux)`, at);
    }
  }
  await ctx.close();
}));
await browser.close();
for (const [what, where] of problems) console.log(`✘ ${what}\n    → ${[...new Set(where)].join(', ')}`);
console.log(`\n${count} contrôles, ${problems.size} problème(s)`);
process.exit(problems.size ? 1 : 0);

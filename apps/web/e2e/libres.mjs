/**
 * Rubrique « Films libres » : chaque film se lit jusqu'au générique, avec ses auteurs et sa licence.
 * Écrit seulement l'avancement du compte Premium de démonstration (ne pas lancer en même temps que les autres parcours).
 *
 * Utilisation : BASE=http://localhost:3100 node e2e/libres.mjs   (ACCOUNT=… pour un autre compte, SHOTS=dossier)
 */
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE ?? 'http://localhost:3100';
const { SHOTS, ONLY } = process.env;
const proxy = process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } } : {};
const browser = await chromium.launch({ ...proxy, args: ['--autoplay-policy=no-user-gesture-required'] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 810 }, locale: 'fr-FR' });
// Sur le site public : LECTURE_SEULE=1 n'enregistre aucun avancement dans le compte de démonstration.
if (process.env.LECTURE_SEULE) await ctx.route('**/api/lecture', (r) => r.fulfill({ status: 204 }));
let failed = 0;
const errors = [];
const assert = (c, m) => { if (!c) throw new Error(m); };
const ok = (m) => console.log(`✔ ${m}`);
const ko = (m, e) => { failed++; console.log(`✘ ${m}\n    ${String(e.message ?? e).split('\n')[0]}`); };

const page = await ctx.newPage();
await page.goto(`${BASE}/connexion`, { waitUntil: 'networkidle' });
await page.locator(`form:has(input[name="account"][value="${process.env.ACCOUNT ?? 'premium'}"]) button`).first().click();
await page.waitForURL((u) => !u.pathname.startsWith('/connexion'));
await page.goto(BASE, { waitUntil: 'networkidle' });
const row = page.getByRole('region', { name: 'Films libres' });
let slugs = await row.getByRole('link').evaluateAll((l) => l.map((a) => a.getAttribute('href').split('/').pop()));
if (SHOTS) { await row.scrollIntoViewIfNeeded(); await page.waitForTimeout(800); await page.screenshot({ path: `${SHOTS}/accueil.png` }); }
assert(slugs.length, 'rubrique absente de l’accueil');
ok(`accueil : ${slugs.length} films libres`);
if (ONLY) slugs = slugs.filter((s) => ONLY.split(',').includes(s));

async function film(slug) {
  const p = await ctx.newPage();
  p.setDefaultTimeout(25_000);
  p.on('pageerror', (e) => errors.push(`${slug} · ${e.message}`));
  p.on('console', (m) => { if (m.type() === 'error') errors.push(`${slug} · ${m.text()}`); });
  try {
    await p.goto(`${BASE}/oeuvre/${slug}`, { waitUntil: 'networkidle' });
    const licence = p.locator('p', { hasText: 'Licence libre' });
    assert(await licence.getByRole('link').count() === 2, 'licence ou source absente de la fiche');
    assert(!(await p.getByRole('link', { name: 'Bande-annonce' }).count()), 'bande-annonce fictive proposée');
    const broken = await p.evaluate(() => [...document.images].filter((i) => i.complete && !i.naturalWidth).length);
    assert(!broken, `${broken} image(s) cassée(s)`);
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/${slug}-fiche.png` });
    await p.goto(`${BASE}/lecture/${slug}?debut=1`);
    const playing = (after) => p.waitForFunction((a) => { const v = document.querySelector('[data-testid=lecteur] > video'); return v && !v.paused && v.readyState >= 3 && v.currentTime > a; }, after);
    await playing(1);
    const credit = await p.locator('p', { hasText: 'Film libre ·' }).first().textContent();
    assert(/CC BY/.test(credit), `crédit : ${credit}`);
    const dur = await p.evaluate(() => document.querySelector('[data-testid=lecteur] > video').duration);
    const mid = Math.round(dur / 2);
    await p.evaluate((s) => { document.querySelector('[data-testid=lecteur] > video').currentTime = s; }, mid);
    await playing(mid + 1);
    const v = await p.evaluate(() => { const x = document.querySelector('[data-testid=lecteur] > video'); return { h: x.videoHeight, audio: x.webkitAudioDecodedByteCount }; });
    assert(v.audio > 0, 'aucun son décodé');
    if (SHOTS) { await p.mouse.move(400, 300); await p.screenshot({ path: `${SHOTS}/${slug}-lecture.png` }); }
    ok(`${slug} : ${Math.round(dur)} s, ${v.h} lignes · ${credit.trim()}`);
  } catch (e) { ko(slug, e); } finally { await p.close(); }
}
for (let i = 0; i < slugs.length; i += 3) await Promise.all(slugs.slice(i, i + 3).map(film));
if (errors.length) ko('erreurs de page', errors.slice(0, 5).join(' | '));
await browser.close();
process.exit(failed ? 1 : 0);

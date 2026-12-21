// Rendu de la présentation.
//   node render.js <index.html> <sortie.pdf|-> [dossier_png] [pages: 1,5,9]
// Chaque page est imprimée séparément (échelle 1:1 garantie), puis les pages sont fusionnées.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const [html, pdf, pngDir, only] = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.resolve(html), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const count = await page.$$eval('section.page', (s) => s.length);
  const want = only ? only.split(',').map(Number) : null;

  if (pngDir) {
    const secs = await page.$$('section.page');
    for (let i = 0; i < secs.length; i++) {
      if (want && !want.includes(i + 1)) continue;
      await secs[i].screenshot({ path: `${pngDir}/p${String(i + 1).padStart(2, '0')}.png` });
    }
  }

  if (pdf && pdf !== '-') {
    const { PDFDocument } = require('pdf-lib');
    const out = await PDFDocument.create();
    out.setTitle('Yiroplay Movie — Présentation de la plateforme');
    out.setAuthor('Yiroplay Movie');
    out.setSubject('Direction artistique, système de design et interfaces — document de conception');
    out.setLanguage('fr-FR');
    await page.addStyleTag({ content: 'section.page.hide{display:none!important}' });
    for (let i = 0; i < count; i++) {
      await page.evaluate((k) => {
        document.querySelectorAll('section.page').forEach((s, j) => s.classList.toggle('hide', j !== k));
      }, i);
      const buf = await page.pdf({ width: '1600px', height: '900px', printBackground: true, preferCSSPageSize: true });
      const one = await PDFDocument.load(buf);
      const [p] = await out.copyPages(one, [0]);
      out.addPage(p);
    }
    fs.writeFileSync(pdf, await out.save());
    console.log(`${count} pages → ${pdf}`);
  }
  await browser.close();
})();

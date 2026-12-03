import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const baseURL = process.env.TEST_BASE_URL || 'http://localhost:4173/';

test('reader buttons and arrow keys navigate the selected concert, without interrupting dialogs', async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  try {
    await page.goto(baseURL);
    await page.locator('.song-list').getByRole('button', { name: /Clearest Blue/ }).click();
    const previous = page.getByRole('button', { name: /^← Précédent/ });
    const next = page.getByRole('button', { name: /^Suivant/ });
    assert.equal(await previous.isDisabled(), true);
    await next.click();
    await page.getByRole('heading', { name: 'Hexagons' }).waitFor();
    await page.keyboard.press('ArrowRight');
    await page.getByRole('heading', { name: 'The Sickness in You & I' }).waitFor();
    await page.keyboard.press('ArrowLeft');
    await page.getByRole('heading', { name: 'Hexagons' }).waitFor();
    await page.getByRole('button', { name: 'Recherche', exact: true }).click();
    await page.keyboard.press('ArrowRight');
    await page.getByRole('heading', { name: 'Hexagons' }).waitFor();
    await page.getByRole('button', { name: 'Fermer' }).click();
    await previous.click();
    await page.getByRole('heading', { name: 'Clearest Blue' }).waitFor();
    assert.equal(await previous.isDisabled(), true);
  } finally { await browser.close(); }
});

test('insert a song into the concert and resume the same position offline', async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  try {
    await page.goto(baseURL);
    await page.getByRole('button', { name: /Télécharger le catalogue/ }).click();
    await page.getByRole('status').filter({ hasText: '1 enregistrements candidats' }).waitFor();
    await page.getByRole('button', { name: /Mode concert/ }).click();
    await page.locator('.song-list').getByRole('button', { name: /Hush/ }).click();
    await page.getByRole('button', { name: 'Ajouter après' }).click();
    await page.getByRole('textbox', { name: 'Rechercher dans le répertoire' }).fill('imaginary star');
    await page.getByRole('dialog').getByRole('button', { name: /Imaginary Star/ }).click();
    await page.getByRole('heading', { name: 'Imaginary Star' }).waitFor();
    await page.getByText('Imaginary catalog line').waitFor();
    const previous = page.getByRole('button', { name: /Précédent : Hush/ });
    const next = page.getByRole('button', { name: /Suivant : Interlude/ });
    await previous.click();
    await page.getByRole('heading', { name: 'Hush' }).waitFor();
    await page.getByRole('button', { name: /Suivant : Imaginary Star/ }).click();
    await next.waitFor();
    await page.getByRole('button', { name: /Répertoire/ }).click();
    const rows = await page.locator('.song-list .song-name').allTextContents();
    assert.ok(rows.findIndex(row => row.includes('Hush')) + 1 === rows.findIndex(row => row.includes('Imaginary Star')));
    await page.getByRole('button', { name: 'Version B' }).click();
    assert.equal(await page.locator('.song-list').getByRole('button', { name: /Imaginary Star/ }).count(), 0);
    await page.getByRole('button', { name: 'Version A' }).click();
    await page.locator('.song-list').getByRole('button', { name: /Imaginary Star/ }).waitFor();
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await context.setOffline(true);
    await page.reload();
    await page.getByRole('button', { name: /Reprendre : Imaginary Star/ }).click();
    await page.getByText('Imaginary catalog line').waitFor();
    await page.getByRole('button', { name: /Précédent : Hush/ }).waitFor();
    await page.getByRole('button', { name: /Suivant : Interlude/ }).waitFor();
  } finally { await browser.close(); }
});

test('download, offline reader, catalog search, concert session and deletion', async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await page.goto(baseURL);
    assert.equal(await page.title(), 'Muse Companion');
    await page.getByRole('status').filter({ hasText: '1 chansons téléchargées' }).waitFor();
    await page.getByRole('button', { name: /Télécharger le catalogue/ }).click();
    await page.getByRole('status').filter({ hasText: '1 enregistrements candidats' }).waitFor();
    await page.reload();
    await page.getByText('2 chansons téléchargées').waitFor();
    await page.getByText('1 enregistrements candidats sur cet appareil').waitFor();
    await page.getByRole('button', { name: /Mode concert/ }).click();
    const search = page.getByRole('textbox', { name: 'Rechercher un titre ou un album' });
    await search.fill('imaginary star');
    await page.locator('.song-list').getByRole('button', { name: /Imaginary Star/ }).click();
    await page.getByText('Imaginary catalog line').waitFor();
    await page.getByRole('button', { name: /Répertoire/ }).click();
    await search.fill('');
    await page.getByRole('button', { name: 'Version A' }).click();
    assert.equal(await page.getByRole('button', { name: 'Version A' }).getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('.song-list').getByRole('button', { name: /Unravelling/ }).count(), 0);
    await page.getByRole('button', { name: /Be With You/ }).first().click();
    await page.getByText('Imaginary first line').waitFor();
    assert.equal(await page.getByRole('button', { name: 'Version A' }).getAttribute('aria-pressed'), 'true');
    await page.getByRole('button', { name: 'Version B' }).click();
    await page.getByRole('button', { name: '+5 s' }).click();
    await page.getByRole('button', { name: 'Recherche', exact: true }).click();
    await page.getByRole('textbox', { name: 'Rechercher dans le répertoire' }).fill('imaginary star');
    await page.getByRole('button', { name: /Imaginary Star/ }).click();
    await page.getByText('Imaginary catalog line').waitFor();
    await page.getByRole('button', { name: /Revenir à Be With You/ }).click();
    await page.getByText('0:05', { exact: true }).waitFor();
    await page.getByRole('button', { name: /Répertoire/ }).click();
    assert.equal(await page.getByRole('button', { name: 'Version B' }).getAttribute('aria-pressed'), 'true');
    await page.getByRole('button', { name: /Réviser les chansons/ }).click();
    await page.getByRole('button', { name: /Imaginary Star/ }).waitFor();
    await page.getByRole('button', { name: /Reprendre : Be With You/ }).click();
    await page.getByText('0:05', { exact: true }).waitFor();
    await page.getByRole('button', { name: /Répertoire/ }).click();
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    assert.equal(await page.evaluate(async () => (await navigator.serviceWorker.ready).scope), baseURL);
    const manifest = await page.evaluate(async () => {
      const url = new URL(document.querySelector('link[rel="manifest"]').href);
      const manifest = await (await fetch(url)).json();
      return { startUrl: new URL(manifest.start_url, url).href, scope: new URL(manifest.scope, url).href };
    });
    assert.deepEqual(manifest, { startUrl: baseURL, scope: baseURL });
    await context.setOffline(true);
    await page.reload();
    await page.getByRole('button', { name: /Reprendre : Be With You/ }).click();
    await page.getByText('Imaginary first line').waitFor();
    await page.getByRole('button', { name: 'Recherche', exact: true }).click();
    await page.getByRole('textbox', { name: 'Rechercher dans le répertoire' }).fill('imaginary star');
    await page.getByRole('button', { name: /Imaginary Star/ }).click();
    await page.getByText('Imaginary catalog line').waitFor();
    await page.getByRole('button', { name: /Répertoire/ }).click();
    await page.getByRole('button', { name: /Supprimer le catalogue complémentaire/ }).click();
    await page.getByText('Catalogue complémentaire supprimé de cet appareil.').waitFor();
    await page.getByRole('button', { name: /Supprimer les paroles de cet appareil/ }).click();
    await page.getByText('Paroles supprimées de cet appareil.').waitFor();
    await page.reload();
    await page.getByText('0 chansons téléchargées').waitFor();
    await page.getByText('0 enregistrements candidats sur cet appareil').waitFor();
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});

test('missing published lyrics are reported without deleting previous downloads', async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ serviceWorkers: 'block' });
  const page = await context.newPage();
  try {
    await page.goto(baseURL);
    await page.getByRole('button', { name: /Télécharger les paroles/ }).click();
    await page.getByRole('status').filter({ hasText: '1 chansons téléchargées' }).waitFor();
    await page.route('**/data/lyrics-tour.json', route => route.fulfill({ status: 404, body: '' }));
    await page.getByRole('button', { name: /Télécharger les paroles/ }).click();
    await page.getByRole('status').filter({ hasText: 'Téléchargement indisponible pour le moment.' }).waitFor();
    await page.reload();
    await page.getByText('1 chansons téléchargées').waitFor();
  } finally { await browser.close(); }
});

test('TIFO page works under the deployment subpath', async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: 'fr-FR' });
  try {
    await page.goto(baseURL);
    await page.getByRole('link', { name: /TIFO Montpellier/ }).click();
    assert.equal(new URL(page.url()).pathname, '/muse/tifo/');
    await page.getByRole('heading', { name: /illuminons Montpellier/i }).waitFor();
    assert.equal(await page.locator('#qr').evaluate(canvas => canvas.width), 220);
    for (const width of [390, 1000]) {
      await page.setViewportSize({ width, height: 844 });
      const bounds = await page.locator('#qr').evaluate(canvas => {
        const code = canvas.getBoundingClientRect();
        const frame = canvas.parentElement.getBoundingClientRect();
        return { codeWidth: code.width, codeHeight: code.height, inside: code.left >= frame.left && code.right <= frame.right && code.top >= frame.top && code.bottom <= frame.bottom };
      });
      assert.equal(bounds.inside, true, `QR code exceeds its frame at ${width}px`);
      assert.ok(Math.abs(bounds.codeWidth - bounds.codeHeight) < 1, 'QR code must remain square');
    }
    assert.match(await page.getByRole('link', { name: /App Store/ }).getAttribute('href'), /apps\.apple\.com/);
    assert.match(await page.getByRole('link', { name: /Google Play/ }).getAttribute('href'), /play\.google\.com/);
    await page.getByRole('link', { name: /Retour à Muse Companion/ }).click();
    assert.equal(new URL(page.url()).pathname, '/muse/');
  } finally { await browser.close(); }
});

test('TIFO detects language, remembers a choice and shares the clean URL', async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ locale: 'es-ES', viewport: { width: 390, height: 844 } });
  await context.addInitScript(() => { navigator.share = async data => { window.sharedData = data; }; });
  const page = await context.newPage();
  const tifoURL = new URL('tifo/', baseURL).href;
  try {
    await page.goto(`${tifoURL}?lang=fr#participer`);
    await page.getByRole('heading', { name: /iluminemos Montpellier/i }).waitFor();
    assert.equal(await page.locator('html').getAttribute('lang'), 'es');
    const qrWithQuery = await page.locator('#qr').evaluate(canvas => canvas.toDataURL());
    await page.locator('#language').selectOption('de');
    await page.getByRole('heading', { name: /erleuchten wir Montpellier/i }).waitFor();
    await page.reload();
    assert.equal(await page.locator('html').getAttribute('lang'), 'de');
    await page.locator('#share').click();
    assert.equal(await page.evaluate(() => window.sharedData.url), tifoURL);
    await page.goto(tifoURL);
    assert.equal(await page.locator('#qr').evaluate(canvas => canvas.toDataURL()), qrWithQuery);
    for (const [code, heading] of [['fr', /illuminons Montpellier/i], ['en', /light up Montpellier/i], ['it', /illuminiamo Montpellier/i]]) {
      await page.locator('#language').selectOption(code);
      await page.getByRole('heading', { name: heading }).waitFor();
      assert.equal(await page.locator('html').getAttribute('lang'), code);
    }
    for (const [code, date, challenge] of [
      ['fr', '03 décembre 2026', /au moins une personne/i],
      ['pt', '03 de dezembro de 2026', /pelo menos uma pessoa/i],
      ['de-AT', '03. Dezember 2026', /mindestens einer Person/i],
      ['nl-BE', '03 december 2026', /minstens één persoon/i],
      ['es', '03 de diciembre de 2026', /al menos una persona/i],
      ['it', '03 dicembre 2026', /almeno una persona/i],
      ['en', '03 December 2026', /at least one person/i],
      ['de', '03. Dezember 2026', /mindestens einer Person/i]
    ]) {
      await page.locator('#language').selectOption(code);
      assert.equal(await page.locator('html').getAttribute('lang'), code);
      assert.equal(await page.locator('.event-date').textContent(), date);
      assert.match(await page.locator('.sharing p').first().textContent(), challenge);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, `Page overflows in ${code}`);
    }
    await page.locator('#language').selectOption('auto');
    await page.reload();
    assert.equal(await page.locator('html').getAttribute('lang'), 'es');
  } finally { await browser.close(); }
});

test('TIFO detects Austrian and Flemish browser locales', async () => {
  const browser = await chromium.launch();
  try {
    for (const locale of ['de-AT', 'nl-BE', 'pt-PT']) {
      const context = await browser.newContext({ locale });
      const page = await context.newPage();
      await page.goto(new URL('tifo/', baseURL).href);
      await page.waitForFunction(() => document.querySelector('#qr').width === 220);
      assert.equal(await page.locator('html').getAttribute('lang'), locale === 'pt-PT' ? 'pt' : locale);
      await context.close();
    }
  } finally { await browser.close(); }
});

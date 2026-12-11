import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { unzipSync } from 'fflate';

const modulePath = process.env.PLAYWRIGHT_MODULE;
const { chromium } = await import(modulePath ? pathToFileURL(modulePath).href : 'playwright');
const base = (process.env.BASE_URL || 'http://127.0.0.1:4173/').replace(/\/?$/, '/');
await fs.mkdir('test-results', { recursive: true });
const browser = await chromium.launch({ headless: true, ...(process.env.CHROME_CHANNEL ? { channel: process.env.CHROME_CHANNEL } : {}) });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, permissions: ['clipboard-read', 'clipboard-write'] });
const page = await context.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
const routes = ['briefing', 'demo', 'setup', 'draft', 'review', 'transfer'];
const checkOverflow = async () => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'Horizontal overflow');
try {
  for (const route of routes) {
    await page.goto(`${base}#${route}`);
    await page.locator('h1').waitFor();
    await checkOverflow();
    assert.equal(await page.locator('h1').count(), 1);
    await page.screenshot({ path: `test-results/desktop-${route}.png`, fullPage: true });
  }
  await page.goto(`${base}#demo`);
  await page.locator('video').evaluate(v => new Promise((resolve, reject) => {
    if (v.readyState >= 1) return resolve();
    v.addEventListener('loadedmetadata', resolve, { once: true });
    v.addEventListener('error', reject, { once: true });
  }));
  assert.ok(Math.abs(await page.locator('video').evaluate(v => v.duration) - 30) < 1);
  await page.locator('video').evaluate(async v => { v.muted = true; await v.play(); });
  await page.waitForTimeout(500);
  assert.ok(await page.locator('video').evaluate(v => v.currentTime > 0));
  await page.locator('video').evaluate(v => v.pause());

  await page.goto(`${base}#setup`);
  await page.locator('[data-prompt="instructions"]').click();
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /Keep it under 250 words/);
  const downloadEvent = page.waitForEvent('download');
  await page.locator('[data-action="download-pack"]').first().click();
  const download = await downloadEvent;
  const zip = unzipSync(await fs.readFile(await download.path()));
  assert.equal(Object.keys(zip).length, 5);
  assert.ok(Object.keys(zip).includes('05-session-question-bank.txt'));
  for (const bytes of Object.values(zip)) assert.doesNotMatch(new TextDecoder().decode(bytes), /docs\.google\.com|sarahfor@|password\s*:/i);

  await page.locator('.source-row[data-source="crm"]').click();
  assert.equal(await page.locator('#source-dialog').evaluate(d => d.open), true);
  assert.match(await page.locator('.source-content').textContent(), /Team: 8 staff/);
  await page.locator('#source-dialog [data-source="sop"]').first().click();
  assert.match(await page.locator('.source-content').textContent(), /end of the next business day/);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#source-dialog').evaluate(d => d.open), false);

  await page.goto(`${base}#briefing`);
  await page.locator('[data-mode="review"]').click();
  await page.locator('#complete-step').check();
  await page.reload();
  assert.equal(await page.locator('[data-mode="review"]').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('#complete-step').isChecked(), true);
  await page.goto(`${base}#draft`);
  await page.locator('[data-action="sample"]').click();
  await page.waitForURL('**/#review');
  assert.match(await page.locator('#draft-text').inputValue(), /deliberate errors/);
  await page.locator('#draft-text').fill('Verified practice content.');
  await page.locator('#review-notes').fill('Use 8 staff; label weekly volume as an estimate.');
  await page.locator('[data-prompt="revise"]').click();
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /Use 8 staff/);
  const values = ['supported', 'correction', 'correction', 'missing', 'supported'];
  for (const [i, value] of values.entries()) await page.locator(`input[name="claim-${i}"][value="${value}"]`).check();
  await page.locator('[data-action="check-answers"]').click();
  assert.match(await page.locator('#quiz-result').textContent(), /5 of 5/);
  await page.locator('input[name="claim-0"][value="missing"]').check();
  await page.locator('[data-action="check-answers"]').click();
  assert.match(await page.locator('#quiz-result').textContent(), /4 of 5/);
  await page.screenshot({ path: 'test-results/review-feedback.png', fullPage: true });
  const draftDownload = page.waitForEvent('download');
  await page.locator('[data-action="export-work"]').click();
  assert.match(await fs.readFile(await (await draftDownload).path(), 'utf8'), /Verified practice content/);
  const storage = await page.evaluate(() => JSON.stringify(localStorage));
  assert.doesNotMatch(storage, /Verified practice content|Use 8 staff/);
  await page.locator('#draft-text').fill('word '.repeat(250));
  assert.equal(await page.locator('#word-count').evaluate(e => e.classList.contains('over-limit')), true);

  await page.goto(`${base}#transfer`);
  await page.locator('#plan-task').fill('Prepare a client meeting');
  await page.locator('#plan-sources').fill('Current approved procedure');
  await page.locator('#plan-reviewer').fill('Manager checks factual accuracy');
  const planDownload = page.waitForEvent('download');
  await page.locator('[data-action="export-plan"]').click();
  assert.match(await fs.readFile(await (await planDownload).path(), 'utf8'), /Manager checks factual accuracy/);
  await page.locator('[data-action="reset"]').click();
  await page.locator('#cancel-reset').click();
  assert.equal(await page.locator('#plan-task').inputValue(), 'Prepare a client meeting');
  await page.locator('[data-action="reset"]').click();
  await page.locator('#confirm-reset').click();
  await page.waitForURL('**/#briefing');
  assert.equal(await page.locator('#complete-step').isChecked(), false);

  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of routes) {
    await page.goto(`${base}#${route}`);
    await page.locator('h1').waitFor(); await checkOverflow();
    await page.screenshot({ path: `test-results/mobile-${route}.png`, fullPage: true });
  }
  await page.locator('.header-actions [data-action="resources"]').click();
  await checkOverflow();
  await page.screenshot({ path: 'test-results/mobile-sources.png', fullPage: true });
  await page.keyboard.press('Escape');
  assert.deepEqual(errors, []);
  console.log('PASS: six routes, mobile layouts, clipboard, video playback, ZIP, source dialog, review exercise, exports, persistence, reset, and privacy checks.');
} finally {
  await browser.close();
}

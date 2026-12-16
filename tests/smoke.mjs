import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { unzipSync } from 'fflate';
import { sources } from '../src/sources.js';
import { projectName, briefPath, opener, projectFile, instructions } from '../src/lesson.js';

const modulePath = process.env.PLAYWRIGHT_MODULE;
const { chromium } = await import(modulePath ? pathToFileURL(modulePath).href : 'playwright');
const base = (process.env.BASE_URL || 'http://127.0.0.1:4173/').replace(/\/?$/, '/');
await fs.mkdir('test-results', { recursive: true });
const browser = await chromium.launch({ headless: true, ...(process.env.CHROME_CHANNEL ? { channel: process.env.CHROME_CHANNEL } : {}) });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, permissions: ['clipboard-read', 'clipboard-write'] });
const page = await context.newPage();
const modePicker = page.locator('#practice-path');
page.setDefaultTimeout(8000);
const errors = [];
page.on('pageerror', e => errors.push(e.message));
const routes = ['briefing', 'sources', 'setup', 'draft', 'review', 'transfer'];
const checkOverflow = async () => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'Horizontal overflow');
try {
  // Test the same entry point as double-clicking the file, including the old skip-link URL.
  const local = await browser.newPage({ offline: true });
  local.setDefaultTimeout(5000);
  local.on('pageerror', e => errors.push(e.message));
  for (const path of ['../index.html', '../index.html#main']) {
    await local.goto(new URL(path, import.meta.url).href, { waitUntil: 'commit' });
    await local.locator('.step-link[href="#briefing"][aria-current="step"]').waitFor();
    assert.equal(new URL(local.url()).protocol, 'file:');
    assert.equal(await local.locator('h1').innerText(), 'Build a reusable onboarding resource');
    assert.equal(await local.locator('#practice-path').inputValue(), 'chatgpt');
    const skip = local.locator('.skip-link');
    const box = await skip.boundingBox();
    assert.ok(box.y + box.height <= 0, 'Skip link should be offscreen until focused');
    await local.keyboard.press('Tab');
    assert.ok(await skip.evaluate(el => el === document.activeElement && el.getBoundingClientRect().top >= 0));
    await local.keyboard.press('Enter');
    assert.equal(await local.evaluate(() => document.activeElement.id), 'main');
  }
  await local.goto(new URL('../index.html?path=chatgpt#setup', import.meta.url).href, { waitUntil: 'commit' });
  await local.locator('.step-link[href="#setup"].active').waitFor();
  assert.equal(await local.locator('#practice-path').inputValue(), 'chatgpt');
  await local.close();

  await page.goto(`${base}?path=codex`);
  await page.evaluate(() => localStorage.setItem('common-ground-learning-v1', JSON.stringify({ completed: ['briefing', 'demo'], mode: 'codex' })));
  await page.goto(base);
  assert.equal(await modePicker.inputValue(), 'chatgpt');
  assert.equal(await page.locator('[data-project-download]').count(), 0);
  assert.match(await page.locator('#progress-label').innerText(), /1 of 6/);
  await page.locator('.start-band [href="#sources"]').click();
  await page.locator('.step-link[href="#sources"].active').waitFor();
  assert.equal(await page.locator('h1').innerText(), 'Review the sources');
  const orderedFiles = [
    '01-crm-snapshot.txt', '02-resource-index.txt', '03-session-question-bank.txt',
    '04-onboarding-sop.txt', '05-session-note-template.txt',
  ];
  assert.deepEqual(sources.map(s => s.file), orderedFiles);
  assert.deepEqual(await page.locator('.source-row').evaluateAll(rows =>
    rows.map(row => [row.querySelector('.source-number').innerText, row.dataset.source])
  ), [['01', 'crm'], ['02', 'index'], ['03', 'questions'], ['04', 'sop'], ['05', 'note']]);
  for (const source of sources) {
    await page.locator(`.source-row[data-source="${source.id}"]`).click();
    const record = page.locator('#source-dialog[open] .source-record');
    await record.waitFor();
    assert.deepEqual(await record.locator('h4').allTextContents(), source.sections.map(([heading]) => heading));
    const items = source.sections.flatMap(([, list]) => list);
    assert.deepEqual(await record.getByRole('listitem').allTextContents(),
      items.map(item => typeof item === 'string' ? item : `${item.name}: ${item.description}`));
    if (source.id === 'index') {
      const links = await record.getByRole('link').evaluateAll(nodes => nodes.map(a => a.href));
      assert.equal(new Set(links).size, 10);
      assert.deepEqual(links, items.filter(item => item.url).map(item => item.url));
      for (const url of links) {
        assert.match(url, /^https:\/\/(?:www\.(?:sba\.gov|irs\.gov|smartsheet\.com|census\.gov|bdc\.ca)|asq\.org)\//);
        assert.ok(source.content.includes(url));
      }
    }
    assert.ok(await record.evaluate(el => el.scrollWidth <= el.clientWidth));
    await page.locator('#source-dialog').screenshot({ path: `test-results/source-${source.id}.png` });
    await page.keyboard.press('Escape');
  }
  await page.getByText('Check your answer', { exact: true }).click();
  assert.match(await page.locator('.help[open]').innerText(), /Keep: Useful Resources.*02, 03, 04, 05[\s\S]+Replace: the CRM snapshot \(01\)/);
  for (const file of sources.slice(1)) {
    assert.doesNotMatch(file.content, /Beacon|BIR-026|IC-02|C-07|30 November|8 staff|40 work orders/i);
  }
  assert.match(instructions, /only the assigned client's CRM snapshot for client facts/);
  assert.match(instructions, /Useful Resources.*approved for client use.*up to two resources.*original URL.*explain.*If none fit/);
  await page.goBack();
  await page.getByRole('button', { name: 'Practice without an account' }).click();
  assert.equal(await modePicker.inputValue(), 'review');
  await page.getByRole('link', { name: 'Edit the practice draft' }).click();
  await page.getByRole('button', { name: 'Open CRM record' }).click();
  const crm = page.locator('.source-content .source-record');
  const bullets = await crm.getByRole('listitem').allTextContents();
  assert.deepEqual(bullets, sources[0].sections.flatMap(([, items]) => items));
  assert.match(bullets.join('\n'), /24 November:.*6 employees[\s\S]*30 November:.*corrected.*8 employees/);
  assert.doesNotMatch(await crm.innerText(), /40 work orders|turnaround|IC-02|C-07|Ask the client|\?/i);
  assert.match(await crm.innerText(), /standardized intake checklist[\s\S]*No meeting link was provided/i);
  await page.keyboard.press('Escape');

  for (const route of routes) {
    await page.goto(`${base}#${route}`);
    await page.locator('h1').waitFor();
    await checkOverflow();
    assert.equal(await page.locator('h1').count(), 1);
    assert.equal(await page.locator('video, [href="#demo"], [data-action="watch"], .demo-preview').count(), 0);
    assert.doesNotMatch(await page.locator('main').innerText(), /\bpairs?\b|partner [ab]\b|swap roles/i);
    assert.equal(await page.locator('[data-prompt-preview]:visible').count(), 0);
    await page.screenshot({ path: `test-results/desktop-${route}.png`, fullPage: true });
  }
  await page.goto(`${base}#demo`);
  await page.locator('.step-link[href="#briefing"].active').waitFor();
  assert.equal(await page.locator('video').count(), 0);

  await page.goto(`${base}#transfer`);
  await page.getByText('Optional: try Codex', {exact: true}).click();
  await page.getByRole('button', { name: 'Set up the Codex exercise' }).click();
  assert.equal(await modePicker.inputValue(), 'codex');
  assert.equal(new URL(page.url()).hash, '#setup');
  const projectDownload = page.waitForEvent('download');
  await page.locator('[data-project-download]').click();
  const project = await projectDownload;
  assert.equal(project.suggestedFilename(), projectFile);
  const bytes = await fs.readFile(await project.path());
  const files = unzipSync(bytes);
  const read = file => new TextDecoder().decode(files[`${projectName}/${file}`]);
  assert.equal(Object.keys(files).length, 8);
  assert.ok(read('AGENTS.md').includes(instructions));
  assert.ok(read('Start Here.txt').includes(opener));
  assert.match(read(briefPath), /Draft for manager review/);
  for (const source of sources) {
    const path = `${source.id === 'crm' ? 'Client Records' : 'Approved Resources'}/${source.file}`;
    assert.ok(read('AGENTS.md').includes(path));
    assert.equal(read(path).trim(), source.content.trim());
  }
  for (const data of Object.values(files)) assert.doesNotMatch(new TextDecoder().decode(data), /docs\.google\.com|sarahfor@|password\s*:/i);
  await modePicker.selectOption('chatgpt');
  await page.screenshot({ path: 'test-results/chatgpt-setup.png', fullPage: true });
  await page.locator('[data-prompt="instructions"]').click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), instructions);
  assert.doesNotMatch(instructions, /Beacon|December|ticket details|C-07|status updates/i);
  const rule = 'Name a contact for anything that needs confirmation.';
  await page.locator('#manager-rule').fill(rule);
  await page.locator('[data-prompt="instructions"]').click();
  const reusable = await page.evaluate(() => navigator.clipboard.readText());
  assert.ok(reusable.includes(rule));
  await page.getByText('View instructions', {exact: true}).click();
  assert.equal(await page.locator('[data-prompt-preview="instructions"]').innerText(), reusable);
  const downloadEvent = page.waitForEvent('download');
  await page.locator('[data-action="download-pack"]').first().click();
  const download = await downloadEvent;
  const zip = unzipSync(await fs.readFile(await download.path()));
  assert.deepEqual(Object.keys(zip).sort(), orderedFiles);
  const index = new TextDecoder().decode(zip['02-resource-index.txt']);
  assert.equal(index.match(/https:\/\//g).length, 10);
  assert.doesNotMatch(index, /\.txt|meeting access|Beacon/);
  for (const source of sources) assert.equal(new TextDecoder().decode(zip[source.file]).trim(), source.content.trim());
  for (const bytes of Object.values(zip)) assert.doesNotMatch(new TextDecoder().decode(bytes), /docs\.google\.com|sarahfor@|password\s*:/i);

  await page.locator('.help summary').first().click();
  await page.locator('.source-row[data-source="crm"]').click();
  assert.equal(await page.locator('#source-dialog').evaluate(d => d.open), true);
  assert.match(await crm.innerText(), /30 November:.*8 employees/);
  await page.locator('#source-dialog [data-source="sop"]').first().click();
  assert.match(await page.locator('.source-content').textContent(), /end of the next business day/);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#source-dialog').evaluate(d => d.open), false);

  await page.locator('a[href="#draft"].step-link').click();
  await page.locator('[data-prompt="opener"]').click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), opener);
  await page.locator('[data-prompt="draft"]').click();
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /project chat/);
  await page.locator('a.step-link[href="#setup"]').click();
  await page.locator('[data-mode="chat"]').click();
  await page.getByRole('link', { name: 'Go to the first prompt' }).click();
  await page.locator('[data-prompt="opener"]').click();
  const starter = await page.evaluate(() => navigator.clipboard.readText());
  assert.ok(starter.startsWith(reusable) && starter.endsWith(opener));
  for (const source of sources) assert.ok(starter.includes(source.content.trim()));
  await page.locator('[data-prompt="draft"]').click();
  const plainChat = await page.evaluate(() => navigator.clipboard.readText());
  assert.doesNotMatch(plainChat, /project chat|Working Documents/i);
  await modePicker.selectOption('codex');
  await page.locator('[data-focus="checklist"]').click();
  await page.locator('[data-prompt="draft"]').click();
  const draftPrompt = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(draftPrompt, /the intake checklist/);
  assert.match(draftPrompt, /up to two links from Useful Resources/);
  assert.ok(draftPrompt.includes(briefPath));
  assert.equal(await page.locator('[data-prompt-preview="draft"]').textContent(), draftPrompt);
  await page.locator('a.step-link[href="#review"]').click();
  const fileChooser = page.waitForEvent('filechooser');
  await page.locator('[data-action="load-file"]').click();
  const sample = { name: 'First-Session Brief.md', mimeType: 'text/markdown', buffer: Buffer.from('A verified claim. <b>practice</b>') };
  await (await fileChooser).setFiles(process.env.PRACTICE_BRIEF || sample);
  await page.waitForFunction(() => document.querySelector('#draft-text').value.length > 0);
  const loaded = await page.locator('#draft-text').inputValue();
  assert.equal(loaded, process.env.PRACTICE_BRIEF ? await fs.readFile(process.env.PRACTICE_BRIEF, 'utf8') : sample.buffer.toString());
  await page.locator('#brief-file').setInputFiles({ ...sample, name: 'wrong.zip' });
  assert.match(await page.locator('#toast').textContent(), /Markdown or text/);
  assert.equal(await page.locator('#draft-text').inputValue(), loaded);
  await page.locator('#review-notes').fill('Use 8 staff; flag the missing meeting link.');
  await page.locator('[data-prompt="revise"]').click();
  const revision = await page.evaluate(() => navigator.clipboard.readText());
  assert.ok(revision.includes(briefPath));
  assert.match(revision, /Use 8 staff/);
  assert.match(revision, /at most two relevant links/);
  assert.equal(await page.locator('[data-prompt-preview="revise"]').textContent(), revision);
  await modePicker.selectOption('review');
  assert.match(await page.locator('#draft-text').inputValue(), /deliberate errors/);
  assert.equal(await page.locator('[data-prompt]').count(), 0);
  await modePicker.selectOption('codex');
  assert.equal(await page.locator('#draft-text').inputValue(), loaded);
  assert.match(await page.locator('#review-notes').inputValue(), /Use 8 staff/);
  await page.locator('a.step-link[href="#transfer"]').click();
  assert.equal(await page.locator('#manager-rule').inputValue(), rule);
  const improved = 'For missing links, name the coordinator who can confirm access.';
  await page.locator('#manager-rule').fill(improved);
  const resourceDownload = page.waitForEvent('download');
  await page.locator('[data-action="export-instructions"]').click();
  const resource = await fs.readFile(await (await resourceDownload).path(), 'utf8');
  assert.ok(resource.includes(improved) && !resource.includes(rule));
  assert.doesNotMatch(resource, /Beacon|Use 8 staff|verified claim|C-07|December/i);
  await page.locator('[data-prompt="instructions"]').click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), resource);
  assert.ok(!await page.evaluate(t => JSON.stringify(localStorage).includes(t), improved));
  await page.locator('a.step-link[href="#setup"]').click();
  await modePicker.selectOption('chatgpt');
  assert.equal(await page.locator('[data-prompt-preview="instructions"]').textContent(), resource);

  await page.goto(`${base}#briefing`);
  await modePicker.selectOption('review');
  await page.locator('#complete-step').check();
  await page.reload();
  assert.equal(await modePicker.inputValue(), 'review');
  assert.equal(await page.locator('#complete-step').isChecked(), true);
  await page.locator('a.step-link[href="#draft"]').click();
  await page.getByRole('link', { name: 'Edit the practice draft' }).click();
  await page.waitForURL(url => url.hash === '#review');
  assert.match(await page.locator('#draft-text').inputValue(), /deliberate errors/);
  await page.locator('#draft-text').fill('Verified practice content.');
  await page.locator('#review-notes').fill('Use 8 staff; flag the missing meeting link.');
  await page.locator('details.quiz summary').click();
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
  assert.equal(await page.locator('#plan-task').isVisible(), false);
  await page.getByText('Optional: plan another test', {exact: true}).click();
  await page.locator('#plan-task').fill('Prepare a client meeting');
  await page.locator('#plan-sources').fill('Current approved procedure');
  await page.locator('#plan-reviewer').fill('Manager checks factual accuracy');
  const planDownload = page.waitForEvent('download');
  await page.locator('[data-action="export-plan"]').click();
  assert.match(await fs.readFile(await (await planDownload).path(), 'utf8'), /Manager checks factual accuracy/);
  await page.locator('.sidebar [data-action="reset"]').click();
  await page.locator('#cancel-reset').click();
  assert.equal(await page.locator('#plan-task').inputValue(), 'Prepare a client meeting');
  await page.locator('.sidebar [data-action="reset"]').click();
  await page.locator('#confirm-reset').click();
  await page.waitForURL(url => url.hash === '' || url.hash === '#briefing');
  assert.equal(await modePicker.inputValue(), 'chatgpt');
  assert.equal(await page.locator('#complete-step').isChecked(), false);

  await page.reload();
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of routes) {
    await page.goto(`${base}#${route}`);
    await page.locator('h1').waitFor(); await checkOverflow();
    await page.screenshot({ path: `test-results/mobile-${route}.png`, fullPage: true });
  }
  await page.locator('.header-actions [data-action="resources"]').click();
  await checkOverflow();
  await page.screenshot({ path: 'test-results/mobile-source-dialog.png', fullPage: true });
  await page.locator('#source-dialog nav [data-source="index"]').click();
  const directory = page.locator('#source-dialog .source-record');
  assert.equal(await directory.getByRole('link').count(), 10);
  assert.ok(await directory.evaluate(el => el.scrollWidth <= el.clientWidth));
  await page.screenshot({ path: 'test-results/mobile-directory.png' });
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 320, height: 700 });
  for (const mode of ['chatgpt', 'chat', 'review', 'codex']) {
    await page.goto(`${base}?path=${mode}#setup`);
    await page.locator('h1').waitFor();
    assert.equal(await modePicker.inputValue(), mode);
    for (const route of ['setup','draft','review']) {
      await page.locator(`.step-link[href="#${route}"]`).click();
      await page.locator(`.step-link[href="#${route}"].active`).waitFor();
      assert.doesNotMatch(await page.locator('main').innerText(), /\bpairs?\b|partner [ab]\b|swap roles/i);
      await checkOverflow();
    }
  }
  assert.deepEqual(errors, []);
  console.log('PASS: six steps, four paths, desktop/mobile, prompts, project ZIP, source pack, local brief import, source review, quiz, exports, progress, reset and privacy.');
} finally {
  await browser.close();
}

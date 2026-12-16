import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { unzipSync } from 'fflate';
import { sources, emailTemplate, session } from '../src/sources.js';
import { projectName, briefPath, draftPrompt as makeDraft, emailInstruction, emailPrompt, projectFile, instructions } from '../src/lesson.js';

const modulePath = process.env.PLAYWRIGHT_MODULE;
const { chromium } = await import(modulePath ? pathToFileURL(modulePath).href : 'playwright');
const base = (process.env.BASE_URL || 'http://127.0.0.1:4173/').replace(/\/?$/, '/');
await fs.mkdir('test-results', { recursive: true });
const browser = await chromium.launch({ headless: true, ...(process.env.CHROME_CHANNEL ? { channel: process.env.CHROME_CHANNEL } : {}) });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, permissions: ['clipboard-read', 'clipboard-write'] });
const page = await context.newPage();
const checkNoPicker = async tab => assert.equal(await tab.locator('#practice-path, .path-switch, select[aria-label="Practice path"]').count(), 0);
page.setDefaultTimeout(8000);
const errors = [];
page.on('pageerror', e => errors.push(e.message));
const statusFields = /manager review|human review outstanding|approved resources|review status|draft status|approved for client use|client access|meeting access|missing link|confirm(s)? access/i;
const finalItems = ['Employee count verified', 'Client overview provided', 'Relevant questions and resources provided'];
const endText = 'Checklist\n' + finalItems.map(item => '- ' + item + ': Resolved').join('\n');
const checkBrief = async () => {
  assert.deepEqual(await page.locator('.checklist dt').allTextContents(), finalItems);
  assert.deepEqual(await page.locator('.checklist dd').allTextContents(), Array(3).fill('Resolved'));
  assert.equal(await page.locator('#complete-step, #evidence-form, .quiz, #review-notes, #confirmation, [data-action="finish"], .step-footer').count(), 0);
  assert.doesNotMatch(await page.locator('main').innerText(), statusFields);
  assert.equal(await page.locator('.lesson-end [href="#email"]').count(), 1);
  assert.notEqual(await page.locator('#progress-label').textContent(), 'Activity complete');
};
const sections = ['Client Context', 'Suggested Questions', 'Useful Resources', 'First-Session Note'];
const checkReview = text => {
  assert.ok(text.includes('ask me in chat to review ' + sections.slice(0, 3).join(', ') + ' and ' + sections[3]));
  assert.match(text, /Wait for my confirmation/);
  assert.doesNotMatch(text, statusFields);
};
const routes = ['briefing', 'sources', 'setup', 'review', 'email'];
const checkCrmButton = async () => {
  const open = page.getByRole('button', { name: 'Open CRM record', exact: true });
  assert.equal(await open.count(), 1);
  assert.equal(await page.locator('main [data-source="crm"]').count(), 1);
  assert.equal(await page.locator('.crm-card').count(), 0);
  await open.click();
  const dialog = page.getByRole('dialog', { name: 'CRM snapshot' });
  const record = await dialog.locator('.source-record').innerText();
  assert.match(record, /Beacon IT Repair[\s\S]*24 November:.*6 employees[\s\S]*30 November:.*corrected.*8 employees/);
  for (const value of Object.values(session)) assert.ok(record.includes(value));
  await dialog.getByRole('button', { name: 'Close sources' }).click();
  await dialog.waitFor({ state: 'hidden' });
};
const checkConfirmation = async (mode) => {
  assert.equal(await page.locator('h1').innerText(), 'Check the first-session brief');
  assert.deepEqual(await page.locator('.review-row strong').allTextContents(), sections);
  await checkCrmButton();
  assert.deepEqual(await page.locator('.review-row [data-source]').evaluateAll(items => items.map(el => el.dataset.source)), ['questions','index','sop','note']);
  const copy = page.locator('[data-prompt="revise"]');
  assert.equal(await copy.count(), 0);
  await page.getByRole('radio', { name: '24 November: 6 employees' }).check();
  assert.match(await page.locator('#confirmation').innerText(), /first report/);
  assert.equal(await copy.count(), 0);
  await page.getByRole('radio', { name: '30 November: 8 employees' }).check();
  assert.ok(await page.locator('[data-action="finish"]').isDisabled());
  for (const box of await page.locator('[name="sectionChecks"]').all()) await box.check();
  assert.ok(await page.locator('[data-action="finish"]').isEnabled());
  if (mode === 'review') {
    assert.equal(await page.locator('[data-action="finish"]').innerText(), 'Update the brief');
    assert.equal(await copy.count(), 0);
    return;
  }
  await copy.click();
  const prompt = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(prompt, /30 November correction in 01-crm-snapshot.txt: Beacon IT Repair has 8 employees/);
  assert.match(prompt, /Remove the entire "Requires Review" section/);
  assert.doesNotMatch(prompt, statusFields);
  assert.match(prompt, /Keep the rest of the brief unchanged/);
  assert.match(prompt, /Wait for a separate message from me asking you to draft the client email/);
  assert.ok(!prompt.includes(emailPrompt));
  assert.ok(prompt.endsWith(endText));
  assert.equal(prompt.includes(briefPath), mode === 'codex');
  assert.equal(await page.locator('[data-prompt-preview="revise"]').textContent(), prompt);
  assert.equal(await page.locator('.checklist').count(), 0);
  await page.locator('[data-action="finish"]').click();
  await checkBrief();
  return prompt;
};
const checkTemplateCopy = async container => {
  const copy = container.getByRole('button', { name: 'Copy template', exact: true });
  assert.ok(await copy.evaluate(el => el.scrollWidth <= el.clientWidth && el.offsetHeight <= 44));
  await copy.click();
  await container.getByRole('button', { name: 'Copied', exact: true }).waitFor();
  const pasted = await page.evaluate(() => navigator.clipboard.readText());
  assert.equal(pasted.replaceAll('\r\n', '\n'), emailTemplate);
  assert.equal(pasted.match(/\[Consultant name\]/g).length, 2);
  assert.doesNotMatch(pasted, /Beacon IT Repair|Jordan Ellis|Alex Morgan/);
};
const checkEmail = async (mode) => {
  await page.locator('.lesson-end [href="#email"]').click();
  await page.locator('.step-link[href="#email"].active').waitFor();
  assert.ok((await page.locator('.lesson-heading .eyebrow').innerText()).includes('05'));
  assert.equal(await page.locator('[data-prompt-preview="email"]:visible').innerText(), emailPrompt);
  assert.equal(await page.locator('.email-copy:visible').count(), 0);
  assert.equal(await page.locator('[data-prompt]').count(), 2);
  await checkCrmButton();
  if (mode === 'chatgpt' || mode === 'review') {
    await page.screenshot({ path: `test-results/email-${mode}-${page.viewportSize().width}.png`, fullPage: true });
  }
  assert.equal(await page.locator('main .template-block, main [data-action="copy-template"]').count(), 0);
  await page.locator('[data-prompt="email"]').click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), emailPrompt);
  assert.equal(await page.locator('.email-copy:visible').count(), 0);
  assert.match(emailPrompt, /05-templates.txt[\s\S]*01-crm-snapshot.txt[\s\S]*updated brief[\s\S]*Do not send/);
  if (mode === 'review') {
    await page.locator('.email-sample summary').click();
    const body = await page.locator('.email-copy').innerText();
    for (const value of Object.values(session)) assert.ok(body.includes(value));
    assert.match(body, /repair ticket[\s\S]*intake checklist/);
    assert.doesNotMatch(body, /\[|\]|employee|internal|Requires Review|\.txt|undefined/);
  } else {
    assert.equal(await page.locator('.email-copy').count(), 0);
  }
  assert.equal(await page.locator('[href^="mailto:"], [href*="meet.example.com"]').count(), 0);
  assert.equal(await page.locator('.email-close').innerText(), 'Review the email');
  assert.equal(await page.locator('.email-close + h2').innerText(), 'Make it reusable');
  assert.equal(await page.locator('[data-prompt-preview="email-instruction"]:visible').innerText(), emailInstruction);
  await page.getByRole('button', { name: 'Copy instruction', exact: true }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), emailInstruction);
  assert.match(emailInstruction, /^For future consultations, automatically draft a client confirmation email.*05-templates\.txt.*CRM record.*Present the email for my review\. Never send it automatically\.$/);
  assert.ok(!instructions.includes(emailInstruction));
  assert.equal(await page.locator('main input[type="checkbox"], .email-checks, [data-action="finish-email"]').count(), 0);
  assert.doesNotMatch(await page.locator('main').innerText(), /Finish session|Session complete|Client and consultant names match the CRM/);
  assert.equal(await page.locator('#progress-label').textContent(), 'Step 5 of 5');
  await checkOverflow();
};
const checkOverflow = async () => {
  await checkNoPicker(page);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'Horizontal overflow');
};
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
    await checkNoPicker(local);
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
  await checkNoPicker(local);
  assert.equal(await local.locator('h1').innerText(), 'Set up a ChatGPT project');
  await local.close();

  await page.goto(`${base}?path=codex`);
  await page.evaluate(() => localStorage.setItem('common-ground-learning-v1', JSON.stringify({ completed: ['briefing', 'demo', 'transfer'], mode: 'codex' })));
  await page.goto(base);
  await checkNoPicker(page);
  assert.match(await page.locator('.start-band').innerText(), /ChatGPT project/);
  assert.equal(await page.locator('[data-project-download]').count(), 0);
  assert.match(await page.locator('#progress-label').innerText(), /1 of 5/);
  assert.equal(await page.locator('progress').getAttribute('max'), '5');
  assert.equal(await page.locator('.step-link').count(), 5);
  assert.equal(await page.locator('[href="#transfer"]').count(), 0);
  await page.locator('.start-band [href="#sources"]').click();
  await page.locator('.step-link[href="#sources"].active').waitFor();
  assert.equal(await page.locator('h1').innerText(), 'Review the sources');
  const orderedFiles = [
    '01-crm-snapshot.txt', '02-resource-index.txt', '03-session-question-bank.txt',
    '04-onboarding-sop.txt', '05-templates.txt',
  ];
  assert.deepEqual(sources.map(s => s.file), orderedFiles);
  assert.deepEqual(await page.locator('.source-row').evaluateAll(rows =>
    rows.map(row => [row.querySelector('.source-number').innerText, row.dataset.source])
  ), [['01', 'crm'], ['02', 'index'], ['03', 'questions'], ['04', 'sop'], ['05', 'note']]);
  for (const source of sources) {
    await page.locator(`.source-row[data-source="${source.id}"]`).click();
    const record = page.locator('#source-dialog[open] .source-record');
    await record.waitFor();
    const headings = source.sections.map(([heading]) => heading);
    if (source.id === 'note') {
      assert.equal(source.title, 'Templates');
      headings.push('Client email template');
      assert.equal(await record.locator('pre').innerText(), emailTemplate);
      assert.ok(source.content.includes(emailTemplate));
      await checkTemplateCopy(record);
    }
    assert.deepEqual(await record.locator('h4').allTextContents(), headings);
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
  assert.match(instructions, /Requires Review.*until I verify the correction/);
  assert.doesNotMatch(instructions, /November|8 employees|Beacon/);
  assert.match(instructions, /client email template in 05-templates.txt/);
  assert.match(instructions, /Do not draft or preview an email while preparing or updating the brief/);
  assert.ok(!instructions.includes(emailPrompt));
  checkReview(instructions);
  assert.match(instructions, /Useful Resources.*up to two resources.*original URL.*explain.*If none fit/);
  assert.ok(instructions.endsWith(endText));
  await page.goBack();
  await page.getByRole('button', { name: 'Practice without an account' }).click();
  assert.equal(new URL(page.url()).searchParams.get('path'), 'review');
  assert.equal(new URL(page.url()).hash, '#review');
  await page.getByRole('button', { name: 'Open CRM record' }).click();
  const crm = page.locator('.source-content .source-record');
  const bullets = await crm.getByRole('listitem').allTextContents();
  assert.deepEqual(bullets, sources[0].sections.flatMap(([, items]) => items));
  assert.match(bullets.join('\n'), /24 November:.*6 employees[\s\S]*30 November:.*corrected.*8 employees/);
  assert.doesNotMatch(await crm.innerText(), /40 work orders|turnaround|IC-02|C-07|Ask the client|\?/i);
  assert.match(await crm.innerText(), /standardized intake checklist/i);
  assert.doesNotMatch(await crm.innerText(), statusFields);
  await page.keyboard.press('Escape');

  for (const route of routes) {
    await page.goto(`${base}#${route}`);
    await page.locator('h1').waitFor();
    await checkOverflow();
    assert.equal(await page.locator('h1').count(), 1);
    assert.equal(await page.locator('video, [href="#demo"], [data-action="watch"], .demo-preview').count(), 0);
    assert.doesNotMatch(await page.locator('main').innerText(), /\bpairs?\b|partner [ab]\b|swap roles/i);
    assert.equal(await page.locator('[data-prompt-preview]:visible').count(), route === 'email' ? 2 : 0);
    if (route === 'email') assert.equal(await page.locator('[data-prompt-preview="email"]').innerText(), emailPrompt);
    await page.screenshot({ path: `test-results/desktop-${route}.png`, fullPage: true });
  }
  await page.goto(`${base}#demo`);
  await page.locator('.step-link[href="#briefing"].active').waitFor();
  assert.equal(await page.locator('video').count(), 0);

  await page.goto(`${base}#transfer`);
  await page.waitForURL(url => url.hash === '#review');
  await page.locator('.step-link[href="#review"].active').waitFor();
  assert.equal(await page.locator('.step-footer .primary').count(), 0);
  assert.equal(await page.locator('a[href="#draft"]').count(), 0);
  await page.goto(`${base}#draft`);
  await page.waitForURL(url => url.hash === '#setup');
  await page.locator('a.step-link[href="#briefing"]').click();
  await page.waitForURL(url => url.hash === '#briefing');
  await page.goto(`${base}?path=codex#setup`);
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
  assert.ok(read('Start Here.txt').includes(makeDraft('codex')));
  assert.ok(read('Start Here.txt').includes(emailPrompt));
  assert.match(read(briefPath), /## Requires Review/);
  assert.doesNotMatch(read('Start Here.txt'), /Step 6/i);
  for (const heading of sections) assert.ok(read(briefPath).includes('## ' + heading));
  for (const path in files) assert.doesNotMatch(path + new TextDecoder().decode(files[path]), statusFields);
  for (const source of sources) {
    const path = `${source.id === 'crm' ? 'Client Records' : 'Useful Resources'}/${source.file}`;
    assert.ok(read('AGENTS.md').includes(path));
    assert.equal(read(path).trim(), source.content.trim());
  }
  for (const data of Object.values(files)) assert.doesNotMatch(new TextDecoder().decode(data), /docs\.google\.com|sarahfor@|password\s*:/i);
  await page.locator('[data-mode="chatgpt"]').click();
  await page.screenshot({ path: 'test-results/chatgpt-setup.png', fullPage: true });
  assert.doesNotMatch(await page.locator('main').innerText(), /Add your guidance|Write one instruction for every new hire/);
  await page.locator('[data-prompt="instructions"]').click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), instructions);
  assert.doesNotMatch(instructions, /Beacon|December|ticket details|C-07|status updates/i);
  await page.getByText('View instructions', {exact: true}).click();
  assert.equal(await page.locator('[data-prompt-preview="instructions"]').innerText(), instructions);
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

  assert.equal(await page.locator('[data-prompt="opener"]').count(), 0);
  const choices = page.locator('[data-focus]');
  assert.deepEqual(await choices.allTextContents(), ['Intake Process', 'Missing Ticket Information']);
  assert.equal(await page.locator('[data-focus][aria-pressed="true"]').count(), 0);
  await page.locator('[data-prompt="draft"]').click();
  const askFirst = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(askFirst, /project chat/);
  for (const text of [instructions, askFirst]) {
    assert.match(text, /Intake Process or Missing Ticket Information\. Do not suggest other priorities\. Wait for my choice before drafting\./);
    assert.match(text, /Tailor the suggested questions and useful resources to my choice/);
  }
  for (const label of ['Intake Process', 'Missing Ticket Information']) {
    await page.getByRole('button', {name: label, exact: true}).click();
    await page.locator('[data-prompt="draft"]').click();
    const selected = await page.evaluate(() => navigator.clipboard.readText());
    assert.ok(selected.startsWith(`My priority is ${label}.`));
    assert.doesNotMatch(selected, /Ask me to choose/);
    assert.equal(await page.locator('[data-focus][aria-pressed="true"]').textContent(), label);
  }
  await page.locator('a.step-link[href="#review"]').click();
  await checkConfirmation('chatgpt');
  await page.screenshot({ path: 'test-results/confirmed.png', fullPage: true });
  await checkEmail('chatgpt');
  await page.locator('a.step-link[href="#setup"]').click();
  await page.locator('[data-mode="chat"]').click();
  await page.locator('[data-prompt="draft"]').click();
  const starter = await page.evaluate(() => navigator.clipboard.readText());
  assert.ok(starter.startsWith(instructions) && starter.endsWith(makeDraft('chat')));
  for (const source of sources) assert.ok(starter.includes(source.content.trim()));
  const plainChat = starter;
  assert.doesNotMatch(plainChat, /project chat|Working Documents/i);
  checkReview(plainChat);
  assert.match(plainChat, /Keep both dated employee counts only under "Requires Review"/);
  await page.locator('a.step-link[href="#review"]').click();
  await checkConfirmation('chat');
  await checkEmail('chat');
  await page.goto(`${base}?path=codex#draft`);
  await page.locator('[data-focus="missing"]').click();
  await page.locator('[data-prompt="draft"]').click();
  const draftPrompt = await page.evaluate(() => navigator.clipboard.readText());
  checkReview(draftPrompt);
  assert.match(draftPrompt, /^My priority is Missing Ticket Information\./);
  assert.match(draftPrompt, /up to two relevant links from Useful Resources/);
  assert.ok(draftPrompt.includes(briefPath));
  assert.equal(await page.locator('[data-prompt-preview="draft"]').textContent(), draftPrompt);
  await page.locator('a.step-link[href="#review"]').click();
  await page.getByText('Save a local copy (optional)').click();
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
  await page.locator('#draft-text').fill('word '.repeat(250));
  assert.equal(await page.locator('#word-count').evaluate(e => e.classList.contains('over-limit')), true);
  await page.locator('#draft-text').fill(loaded);
  const revision = await checkConfirmation('codex');
  assert.ok(read('Start Here.txt').includes(revision));
  assert.doesNotMatch(revision, /Use 8 staff/);
  await page.locator('a.step-link[href="#briefing"]').click();
  await page.locator('[data-mode="review"]').click();
  assert.match(await page.locator('.claim').innerText(), /Requires Review/);
  assert.equal(await page.locator('[data-prompt]').count(), 0);
  await page.goBack();
  await page.locator('.step-link[href="#briefing"].active').waitFor();
  await page.goBack();
  await page.locator('.step-link[href="#review"].active').waitFor();
  assert.equal(await page.locator('#draft-text').inputValue(), loaded);
  await checkBrief();
  await checkEmail('codex');
  await page.locator('a.step-link[href="#setup"]').click();
  await page.locator('[data-mode="chatgpt"]').click();
  await page.locator('[data-prompt="instructions"]').click();
  const resource = await page.evaluate(() => navigator.clipboard.readText());
  assert.equal(resource, instructions);
  assert.doesNotMatch(resource, /Beacon|Use 8 staff|verified claim|C-07|December/i);
  assert.equal(await page.locator('[data-prompt-preview="instructions"]').textContent(), resource);

  await page.goto(`${base}?path=review#briefing`);
  await page.locator('#complete-step').check();
  await page.reload();
  assert.equal(new URL(page.url()).searchParams.get('path'), 'review');
  assert.equal(await page.locator('#complete-step').isChecked(), true);
  await page.locator('a.step-link[href="#review"]').click();
  await page.waitForURL(url => url.hash === '#review');
  const practice = (await page.locator('.review-row').evaluateAll(rows => rows.map(row => row.querySelector('strong').innerText + '\n' + row.querySelector('pre').innerText))).join('\n\n');
  assert.doesNotMatch(practice, statusFields);
  for (const heading of sections) assert.ok(practice.split('\n').includes(heading));
  assert.doesNotMatch(practice, /six employees|eight employees|\d employees/);
  await checkConfirmation('review');
  await page.locator('[data-action="finish"]').click();
  await checkBrief();
  const updated = await page.locator('.prompt-block pre').innerText();
  assert.match(updated, /Client Context\nBeacon IT Repair has 8 employees .*30 November, 01-crm-snapshot.txt/);
  assert.doesNotMatch(updated, /Requires Review|6 employees/);
  assert.ok(updated.includes(practice.slice(practice.indexOf('Suggested Questions'))));
  await page.screenshot({ path: 'test-results/review-feedback.png', fullPage: true });
  const draftDownload = page.waitForEvent('download');
  await page.locator('[data-action="export-work"]').click();
  const exported = await fs.readFile(await (await draftDownload).path(), 'utf8');
  assert.equal(exported.trim(), updated + '\n\n' + endText);
  assert.ok(exported.trim().split(/\s+/).length < 250);
  assert.doesNotMatch(exported, statusFields);
  const storage = await page.evaluate(() => JSON.stringify(localStorage));
  assert.doesNotMatch(storage, /A verified claim|8 employees|01-crm-snapshot/);

  await page.locator('.sidebar [data-action="reset"]').click();
  await page.locator('#cancel-reset').click();
  await checkBrief();
  await checkEmail('review');
  await page.locator('.sidebar [data-action="reset"]').click();
  await page.locator('#confirm-reset').click();
  await page.waitForURL(url => url.hash === '' || url.hash === '#briefing');
  await checkNoPicker(page);
  assert.match(await page.locator('.start-band').innerText(), /ChatGPT project/);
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
    assert.equal(await page.locator('h1').innerText(), {
      chatgpt: 'Set up a ChatGPT project',
      chat: 'Try the instructions in one chat',
      review: 'Identify the guidance a new hire needs',
      codex: 'Open the project in Codex',
    }[mode]);
    assert.equal(await page.locator('#manager-rule, .manager-guidance, textarea[placeholder="Example: Flag missing links."]').count(), 0);
    for (const route of ['setup','email','review']) {
      await page.locator(`.step-link[href="#${route}"]`).click();
      await page.locator(`.step-link[href="#${route}"].active`).waitFor();
      assert.doesNotMatch(await page.locator('main').innerText(), /\bpairs?\b|partner [ab]\b|swap roles/i);
      await checkOverflow();
    }
    await checkConfirmation(mode);
    if (mode === 'review') await page.locator('[data-action="finish"]').click();
    await checkBrief();
    await checkEmail(mode);
    await checkOverflow();
    if (mode === 'chatgpt') await page.screenshot({ path: 'test-results/mobile-finished.png', fullPage: true });
  }
  assert.deepEqual(errors, []);
  console.log('PASS: five steps, four paths, desktop/mobile, prompts, ZIP, templates, import, section checks, CRM correction, brief, email review, exports, progress, reset and privacy.');
} finally {
  await browser.close();
}

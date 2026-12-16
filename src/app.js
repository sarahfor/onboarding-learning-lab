import { createIcons, ArrowRight, ArrowLeft, ArrowUpRight, Check, Copy, Download, FileText, FolderOpen, ExternalLink, X, RotateCcw, Printer, ClipboardCheck, BookOpen, Folder, FileUp } from 'lucide';
import { briefPath, draftPrompt, focuses, instructions, opener, projectFile, projectName, revisionPrompt } from './lesson.js';
import { zipSync, strToU8 } from 'fflate';
import { sources } from './sources.js';
import './style.css';

const icons = { ArrowRight, ArrowLeft, ArrowUpRight, Check, Copy, Download, FileText, FolderOpen, ExternalLink, X, RotateCcw, Printer, ClipboardCheck, BookOpen, Folder, FileUp };
const base = import.meta.env.BASE_URL;
const storageKey = 'common-ground-learning-v1';
const defaultMode = 'chatgpt';
const steps = [
  { id: 'briefing', label: 'Meet the team', time: '2 min', title: 'Build a reusable onboarding resource' },
  { id: 'sources', label: 'Review the sources', time: '1 min', title: 'Review the sources' },
  { id: 'setup', label: 'Build the resource', time: '2 min', title: 'Set up a ChatGPT project' },
  { id: 'draft', label: 'Test with a brief', time: '4 min', title: 'Test with Beacon IT Repair' },
  { id: 'review', label: 'Check and revise', time: '6 min', title: 'Check the first-session brief' },
];
const pathParam = new URLSearchParams(location.search).get('path');
const validPath = value => ['chatgpt', 'chat', 'review', 'codex'].includes(value);
let saved = {};
try { saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch { /* Private browsing may block storage. */ }
const state = {
  completed: Array.isArray(saved.completed) ? saved.completed.filter(id => steps.some(s => s.id === id)) : [],
  mode: validPath(pathParam) ? pathParam : defaultMode,
  focus: 'intake',
  draft: '', headcount: '', reviewNotes: '', checks: {}, answers: {}, submitted: false,
};
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const icon = name => `<i data-lucide="${name}" aria-hidden="true"></i>`;
const button = (action, label, symbol, style = 'secondary', extra = '') => `<button class="button ${style}" data-action="${action}" ${extra}>${symbol ? icon(symbol) : ''}${label}</button>`;
const sourceLink = (id, label) => `<button class="text-link" data-action="source" data-source="${id}">${escape(label || sources.find(s => s.id === id).title)}${icon('arrow-up-right')}</button>`;
const sourceList = () => `<div class="source-list">${sources.map((s, i) => `<button class="source-row" data-action="source" data-source="${s.id}"><span class="source-number">0${i + 1}</span><span>${escape(s.title)}<small>${escape(s.version)}</small></span>${icon('arrow-up-right')}</button>`).join('')}</div>`;
const caseFiles = sources.map(s => `--- ${s.file} ---\n${s.content}`).join('\n\n');
function promptText(key) {
  switch (key) {
    case 'instructions': return instructions;
    case 'opener':
      if (state.mode === 'chat') return [instructions, 'Practice sources (fictional case, real public resources):', caseFiles, opener].join('\n\n');
      return opener;
    case 'draft': return draftPrompt(state.mode, state.focus);
    case 'revise': return revisionPrompt(state.mode);
  }
}
const switchTo = (mode, label, route = '') => `<button type="button" class="text-link" data-action="mode" data-mode="${mode}" data-route="${route}">${label}</button>`;
const chatName = () => state.mode === 'codex' ? 'Codex' : 'ChatGPT';
const codexDownload = () => `<a data-project-download class="button primary" href="${base}downloads/${projectFile}" download="${projectFile}">${icon('download')}Download Codex project</a>`;
const chatGPTLink = `<a class="button secondary" href="https://chatgpt.com/" target="_blank" rel="noopener">Open ChatGPT ${icon('external-link')}</a>`;
function stepTitle(step) {
  if (state.mode === 'review') {
    return { setup: 'Identify the guidance a new hire needs', draft: 'Test the guidance with a sample brief' }[step.id] || step.title;
  }
  if (step.id === 'setup' && state.mode === 'codex') return 'Open the project in Codex';
  if (step.id === 'setup' && state.mode === 'chat') return 'Try the instructions in one chat';
  return step.title;
}
const sampleDraft = `Beacon IT Repair | Draft for manager review

Client context
Repair tickets often reach technicians without key details. The owner wants a standardized intake checklist.

Suggested questions
- Workflow: Can you walk me through a recent repair ticket?
- Handoffs: Which details does a technician need before starting a repair?
- Ownership: Who could test the checklist?
- Evidence: How would you know the checklist helped?

Client resource
ASQ Process Mapping: Trace a repair ticket from the front desk to a technician to see where information gets lost.
https://asq.org/quality-resources/flowchart

Preparation and next steps
Review the CRM snapshot and the onboarding procedure. Draft the first note by the end of the next business day. The onboarding manager reviews it.

Requires Review
- Employee count: 01-crm-snapshot.txt lists 6 employees on 24 November and 8 on 30 November. Which entry should I use?
- Meeting access: The link is missing. Ask the intake coordinator to confirm access.

Sources: 01-crm-snapshot.txt (1 Dec); 02-resource-index.txt (2 Dec); 03-session-question-bank.txt (v3.0); 04-onboarding-sop.txt (v2.0); 05-session-note-template.txt (v2.0).`;
const claims = [
  { text: 'Beacon has eight staff.', correct: 'supported', source: 'crm', explanation: 'The 30 November correction supersedes the earlier six-person count.' },
  { text: 'The CRM includes the first meeting link.', correct: 'correction', source: 'crm', explanation: 'The CRM says the link is missing. The onboarding procedure says the intake coordinator confirms access.' },
  { text: 'The first session note is due within five business days.', correct: 'correction', source: 'sop', explanation: 'Current SOP v2.0 requires the note by the end of the next business day, with manager review.' },
  { text: 'The owner requested financing for new equipment.', correct: 'missing', source: 'crm', explanation: 'The owner asked for an intake checklist. A loan link in Useful Resources is not evidence of a financing need.' },
  { text: 'The intake coordinator assigns the consultant.', correct: 'supported', source: 'sop', explanation: 'The current procedure assigns this responsibility to the intake coordinator.' },
];
const checklist = [
  ['independent', 'Next steps are clear.'],
  ['facts', 'Client context cites the verified count and dated correction.'],
  ['flags', 'Only the headcount flag was removed. The missing meeting link is still open.'],
  ['questions', 'Suggested questions come from the Session Question Bank.'],
  ['sources', 'Up to two links match Useful Resources. Each addresses a client need.'],
  ['procedure', 'Note deadline and reviewer match the procedure.'],
  ['gaps', 'Unanswered questions are flagged.'],
];
function promptBlock(key, title) {
  const bundled = key === 'opener' && state.mode === 'chat';
  const copyLabel = key === 'instructions' ? 'Copy instructions' : bundled ? 'Copy prompt + sources' : 'Copy prompt';
  const previewLabel = key === 'instructions' ? 'View instructions' : bundled ? 'View prompt and files' : 'View prompt';
  return `<section class="prompt-block" aria-label="${title}">
    <div class="prompt-heading"><span>${icon('clipboard-check')}${title}</span>${button('copy-prompt', copyLabel, 'copy', 'small', `data-prompt="${key}"`)}</div>
    <details><summary>${previewLabel}</summary><pre data-prompt-preview="${key}">${escape(promptText(key))}</pre></details>
  </section>`;
}
function save() {
  try { localStorage.setItem(storageKey, JSON.stringify({ completed: state.completed })); } catch { /* The lesson also works without persistence. */ }
}
function activeIndex() { return Math.max(0, steps.findIndex(s => `#${s.id}` === location.hash)); }
function toast(message) {
  const el = document.querySelector('#toast'); el.textContent = message; el.classList.add('visible');
  clearTimeout(toast.timeout); toast.timeout = setTimeout(() => el.classList.remove('visible'), 3500);
}
function paintIcons() { createIcons({ icons, attrs: { 'stroke-width': 1.7 } }); }
function download(name, content, type = 'text/plain;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a'); a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function copy(text, key) {
  try { await navigator.clipboard.writeText(text); toast(key === 'instructions' ? 'Instructions copied.' : `Copied. Paste into ${chatName()}.`); }
  catch {
    const area = document.createElement('textarea'); area.value = text; area.className = 'clipboard-fallback'; document.body.append(area); area.select();
    const ok = document.execCommand('copy'); area.remove(); toast(ok ? 'Copied to clipboard.' : 'Copy was blocked. Select the prompt text and copy it manually.');
  }
}
function briefing() {
  const intro = {
    chatgpt: 'Save your guidance in a ChatGPT project. Test it with a one-page brief for a new consultant’s first meeting.',
    chat: 'Write reusable instructions. Test them with a first-session brief in one chat.',
    review: 'Check a flagged headcount against the CRM and revise the sample brief by hand.',
    codex: 'Test the onboarding instructions in Codex. Improve one instruction for the next hire.',
  };
  const reviewing = state.mode === 'review';
  return `<p class="lead">You manage a 12-person consulting team. What do you explain to every new hire?</p>
    <section class="start-band">
      <div><h2>${state.mode === 'codex' ? 'Optional Codex exercise' : 'Your task'}</h2><p>${intro[state.mode]}</p></div>
      <div class="start-actions">${reviewing
        ? `<a class="button primary" href="#draft">${icon('file-text')}Read the sample brief</a>`
        : `<a class="button primary" href="#sources">Review the sources ${icon('arrow-right')}</a>${switchTo('review', 'Practice without an account', 'draft')}`}</div>
    </section>
    <section class="section"><div class="section-heading"><h2>Common Ground Consulting</h2><span class="muted">Fictional case</span></div>
      <p>New consultants get different advice depending on who trains them.</p>
      <ol class="workflow"><li><span>01</span>Assign the client</li><li class="current"><span>02 · YOUR FOCUS</span>Prepare for the meeting</li><li><span>03</span>Meet the client</li><li><span>04</span>Submit the first note</li></ol>
    </section>`;
}
function reviewSources() {
  return `<p class="lead">A new client is assigned. Which file changes?</p>
    ${sourceList()}
    <details class="help"><summary>Check your answer</summary>
      <p><strong>Keep:</strong> Useful Resources, question bank, procedure and note template (02, 03, 04, 05).</p>
      <p><strong>Replace:</strong> the CRM snapshot (01) for each new client.</p>
    </details>`;
}
function setup() {
  const codex = state.mode === 'codex';
  const reviewOnly = state.mode === 'review';
  const fileSection = `<details class="help"><summary>Preview the five files</summary>${sourceList()}</details>`;
  if (reviewOnly) return fileSection;
  if (state.mode === 'chat') return `<p class="lead">The first prompt includes the instructions and all five files.</p>
    <div class="actions">${chatGPTLink}<a class="button primary" href="#draft">Go to the first prompt ${icon('arrow-right')}</a></div>
    ${fileSection}`;
  if (!codex) return `<section>
      <div class="section-heading"><h2>1. Create “Consultant Onboarding Pilot”</h2>${chatGPTLink}</div>
      <p>${switchTo('chat', 'No project access? Use a single chat.')}</p>
    </section>
    <section class="section">
      <div class="section-heading"><h2>2. Add the practice files</h2>${button('download-pack', 'Download five sources', 'download', 'primary')}</div>
      <p>Unzip and upload the four team files (02, 03, 04, 05) and Beacon’s CRM snapshot (01).</p>
      ${fileSection}
    </section>
    ${promptBlock('instructions', 'Save in Project settings → Instructions')}`;
  return `<div class="setup-layout">
      <section><h2>1. Download and unzip</h2><p>Open <strong>${projectName}</strong>.</p>
        ${codexDownload()}
        <h2>2. Start a local chat</h2><p>In Codex, open the folder containing <strong>AGENTS.md</strong>.</p>
        <p>${switchTo('chatgpt', 'Use the ChatGPT project instead')}</p>
        <a class="text-link" href="https://learn.chatgpt.com/docs/app" target="_blank" rel="noopener">Desktop guide ${icon('external-link')}</a>
      </section>
      <section class="folder-view" aria-label="Project contents">
        <h2>${icon('folder-open')}${projectName}</h2>
        <ul>${[
          ['file-text','Start Here.txt','Practice steps and prompts'],
          ['file-text','AGENTS.md','Assistant instructions'],
          ['folder','Approved Resources','Useful Resources, question bank, procedure and note template'],
          ['folder','Client Records','Beacon IT Repair snapshot'],
          ['folder','Working Documents','First-Session Brief.md'],
        ].map(([symbol,name,hint])=>`<li>${icon(symbol)}<div>${name}<small>${hint}</small></div></li>`).join('')}</ul>
      </section>
    </div>
    <div class="callout"><h2>3. <a href="#draft">Send the first prompt</a></h2><p>Wait for one fact, one gap and a question.</p></div>
    <details class="help"><summary>Preview the assistant’s role</summary><pre>${escape(instructions)}</pre></details>
    ${fileSection}
    <div class="actions">${button('download-pack', 'Download sources only', 'download')}</div>`;
}
function draft() {
  if (state.mode === 'review') return `<p class="lead">Read “Requires Review.” Which item can you resolve from the CRM?</p>
    <section class="prompt-block"><div class="prompt-heading"><span>${icon('file-text')}Practice draft</span>${button('resources','Check sources','folder-open','small')}</div><pre>${escape(sampleDraft)}</pre></section>
    <div class="actions"><a class="button primary" href="#review">${icon('file-text')}Edit the practice draft</a></div>`;
  const chatContext = { codex: 'your local Codex chat', chatgpt: 'the same project chat', chat: 'one ChatGPT conversation' }[state.mode];
  return `<p class="lead">Send both prompts in ${chatContext}, one at a time.</p>
    ${promptBlock('opener', '1. Flag conflicting CRM entries')}
    <section><h2>2. Choose a meeting focus</h2>
      <p>Leave the employee count unconfirmed for now.</p>
      <div class="focus-options" role="group" aria-label="Meeting focus">${Object.entries(focuses).map(([key,label])=>`<button data-action="focus" data-focus="${key}" aria-pressed="${state.focus === key}">${label}</button>`).join('')}</div>
      ${promptBlock('draft', '3. Draft the one-page brief')}</section>
    <p>Look for both dated counts under “Requires Review.” Keep the draft open for Step 5.</p>`;
}
function reviewAction() {
  if (!state.headcount) return '';
  if (state.headcount === '6') return '<p class="claim-feedback">That was the first report. Check what the owner corrected on 30 November.</p>';
  const action = state.mode === 'review'
    ? '<p>Edit the sample below. Cite the correction in client context and remove only the headcount flag.</p>'
    : promptBlock('revise', `Send the confirmation in the same ${chatName()} chat`);
  return `<p class="claim-feedback correct">The owner explicitly corrected the count to 8 on 30 November.</p>${action}`;
}
function review() {
  const reviewing = state.mode === 'review';
  const codex = state.mode === 'codex';
  return `<p class="lead">Find the employee count under “Requires Review.”</p>
    <div class="section-heading"><h2>1. Verify the count</h2>${button('source', 'Open CRM record', 'file-text', 'secondary', 'data-source="crm"')}</div>
    <fieldset class="claim"><legend>Which entry corrects the other?</legend>
      <div class="choices">${[['6','24 November'], ['8','30 November']].map(([count,date]) =>
        `<label><input type="radio" name="headcount" value="${count}" ${state.headcount === count ? 'checked' : ''}>${date}: ${count} employees</label>`).join('')}</div>
      <div id="confirmation" aria-live="polite">${reviewAction()}</div>
    </fieldset>
    <div class="section-heading"><h2>2. Update the brief</h2>${button('resources', 'Open sources', 'folder-open')}</div>
    ${codex ? `<div class="import-row"><button class="button secondary" data-action="load-file">${icon('file-up')}Load brief from folder</button><input type="file" accept=".md,.txt" hidden id="brief-file"><span>Working Documents / First-Session Brief.md</span></div>` : ''}
    <label class="field-label" for="draft-text">${reviewing ? 'Edit the practice draft' : codex ? 'Reload the revised file or paste it here' : 'Paste the revised brief from ChatGPT'}</label>
    <textarea id="draft-text" rows="6" placeholder="Fictional case only.">${escape(state.draft)}</textarea>
    <div class="field-meta"><span id="word-count" aria-live="polite"></span>${reviewing ? button('sample', 'Restore practice draft', 'file-text', 'small') : '<span>Download before reloading.</span>'}</div>
    <section class="section"><h2>3. Check what changed</h2>
      <p>Check the count and its citation. Only the staffing flag should be gone. Is the missing link still open?</p>
      <details class="help"><summary>Full review checklist and notes</summary>
        <div class="checklist">${checklist.map(([id, label]) => `<label><input type="checkbox" data-check="${id}" ${state.checks[id] ? 'checked' : ''}><span>${label}</span></label>`).join('')}</div>
        <label class="field-label" for="review-notes">Your notes for the download (optional)</label>
        <textarea id="review-notes" rows="2" placeholder="Record what you checked.">${escape(state.reviewNotes)}</textarea>
      </details>
      ${button('export-work', 'Download brief and review notes', 'download', 'primary')}
      <p class="fine">Draft for manager review. Nothing is submitted.</p>
    </section>
    <details class="help quiz" ${state.submitted ? 'open' : ''}><summary>Extra practice: check five claims</summary><p>For each statement, decide whether it is supported, needs correction, or is missing from the sources.</p><form id="evidence-form"><div class="claims">${claims.map((claim, i) => `<fieldset class="claim"><legend><span>0${i + 1}</span>${escape(claim.text)}</legend><div class="choices">${[['supported','Supported'],['correction','Needs correction'],['missing','Not in sources']].map(([value,label]) => `<label><input type="radio" name="claim-${i}" value="${value}" ${state.answers[i] === value ? 'checked' : ''} required>${label}</label>`).join('')}</div>${state.submitted ? `<div class="claim-feedback ${state.answers[i] === claim.correct ? 'correct' : ''}"><strong>${state.answers[i] === claim.correct ? 'Correct.' : 'Recheck this claim.'}</strong> ${escape(claim.explanation)} ${sourceLink(claim.source)}</div>` : ''}</fieldset>`).join('')}</div><div class="actions">${button('check-answers', 'Check my reasoning', 'clipboard-check', 'secondary', 'type="submit"')}<span id="quiz-result" role="status">${state.submitted ? `${claims.filter((c,i) => c.correct === state.answers[i]).length} of 5 judgments correct. Review the source explanations above.` : ''}</span></div></form></details>`;
}
const views = [briefing, reviewSources, setup, draft, review];
// Keep each path's text in the tab only. Switching paths should never replace someone's draft.
const writing = new Map();
function selectMode(mode) {
  if (mode === state.mode) return;
  writing.set(state.mode, { draft: state.draft, headcount: state.headcount, reviewNotes: state.reviewNotes, checks: state.checks });
  Object.assign(state, writing.get(mode) || { draft: mode === 'review' ? sampleDraft : '', headcount: '', reviewNotes: '', checks: {} });
  state.mode = mode;
}
function changePath(mode, route) {
  if (!validPath(mode)) return;
  selectMode(mode);
  const url = new URL(location.href);
  url.searchParams.set('path', mode);
  if (route) url.hash = route;
  history.pushState(null, '', url);
  render(true);
}
if (state.mode === 'review') state.draft = sampleDraft;
function render(focus = false) {
  if (location.hash === '#transfer') history.replaceState(null, '', '#review');
  const index = activeIndex(), step = steps[index];
  const label = item => state.mode === 'review' && item.id === 'draft' ? 'Read the draft' : item.label;
  document.title = `${label(step)} | Common Ground learning lab`;
  document.querySelector('#app').innerHTML = `<header class="app-header"><a class="brand" href="#briefing"><span class="brand-mark">${icon('book-open')}</span><span>Common Ground<small>Onboarding learning lab</small></span></a><div class="header-actions"><span class="duration">15-minute lesson</span><button class="icon-button" title="Print this step" aria-label="Print this step" data-action="print">${icon('printer')}</button>${button('resources', 'Source pack', 'folder-open')}</div></header>
    <div class="app-layout"><aside class="sidebar"><p class="eyebrow">THE LEARNING PATH</p><nav aria-label="Lesson steps">${steps.map((s,i) => `<a href="#${s.id}" aria-label="Step ${i + 1}: ${label(s)}" title="${label(s)}" class="step-link ${i === index ? 'active' : ''}" ${i === index ? 'aria-current="step"' : ''}><span class="step-number">${state.completed.includes(s.id) ? icon('check') : String(i + 1).padStart(2,'0')}</span><span>${label(s)}<small>${s.time}</small></span></a>`).join('')}</nav><div class="sidebar-bottom"><span id="progress-label">${state.completed.length} of ${steps.length} steps reviewed</span><progress value="${state.completed.length}" max="${steps.length}" aria-labelledby="progress-label"></progress><p class="sidebar-case">Practice case<br><strong>Beacon IT Repair</strong><br>2 December 2026</p><button class="text-link muted" data-action="reset">${icon('rotate-ccw')} Reset practice</button></div></aside>
    <main id="main" tabindex="-1"><div class="lesson-heading"><p class="eyebrow">STEP ${String(index + 1).padStart(2,'0')} <span>/ ${step.time}</span></p><h1 tabindex="-1">${stepTitle(step)}</h1></div>${views[index]()}<div class="step-footer"><label class="completion-check"><input id="complete-step" type="checkbox" ${state.completed.includes(step.id) ? 'checked' : ''}><span>I've worked through this step</span></label><div class="actions">${index > 0 ? `<a class="button secondary" href="#${steps[index-1].id}">${icon('arrow-left')} Back</a>` : ''}${index < steps.length - 1 ? `<a class="button primary" href="#${steps[index+1].id}">Next: ${label(steps[index+1])} ${icon('arrow-right')}</a>` : `<a class="button secondary" href="#briefing">Back to the start ${icon('arrow-right')}</a>`}</div></div><footer class="page-footer"><button type="button" class="text-link mobile-reset" data-action="reset">${icon('rotate-ccw')} Reset practice</button></footer></main></div>`;
  paintIcons(); updateCount();
  if (focus) { window.scrollTo({ top: 0, behavior: 'instant' }); document.querySelector('h1').focus({ preventScroll: true }); }
}
function updateCount() {
  const el = document.querySelector('#word-count'); if (!el) return;
  const count = state.draft.trim() ? state.draft.trim().split(/\s+/u).length : 0;
  el.textContent = `${count} words · target: fewer than 250`;
  el.classList.toggle('over-limit', count >= 250);
}
function sourceItem(item) {
  if (typeof item === 'string') return escape(item);
  return `<a href="${escape(item.url)}" target="_blank" rel="noopener noreferrer">${escape(item.name)}</a>: ${escape(item.description)}`;
}
function sourceView(source) {
  return `<article class="source-record">
    <h3>${escape(source.heading)}</h3>
    <p class="source-version">${escape(source.record)} · ${escape(source.file)}</p>
    ${source.introduction ? `<p class="source-intro">${escape(source.introduction)}</p>` : ''}
    ${source.sections.map(([heading, items]) => `<h4>${escape(heading)}</h4>
      <ul>${items.map(item => `<li>${sourceItem(item)}</li>`).join('')}</ul>`).join('')}
  </article>`;
}

let modalSource = 'crm';
function openSources(id = modalSource) {
  const source = sources.find(s => s.id === id) || sources[0]; modalSource = source.id;
  const dialog = document.querySelector('#source-dialog');
  dialog.innerHTML = `<div class="dialog-header"><div><span class="eyebrow">APPROVED PRACTICE MATERIAL</span><h2 id="source-dialog-title">${escape(source.title)}</h2></div><button class="icon-button" data-action="close-sources" title="Close sources" aria-label="Close sources">${icon('x')}</button></div><div class="source-dialog-grid"><nav aria-label="Source files">${sources.map(s => `<button data-action="source" data-source="${s.id}" ${s.id === source.id ? 'aria-current="true"' : ''}>${icon('file-text')}${escape(s.title)}</button>`).join('')}</nav><div class="source-content">${sourceView(source)}</div></div><div class="dialog-footer">${state.mode === 'codex' ? codexDownload() : ''}${button('download-source', 'Download this file', 'download', 'secondary', `data-source="${source.id}"`)}${button('download-pack', 'Download five sources', 'folder-open')}</div>`;
  paintIcons();
  if (!dialog.open) dialog.showModal();
}
document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  document.querySelector('#main').focus();
});
document.addEventListener('click', event => {
  const el = event.target.closest('[data-action]'); if (!el) return;
  const action = el.dataset.action;
  if (action === 'source') openSources(el.dataset.source);
  if (action === 'resources') openSources();
  if (action === 'close-sources') document.querySelector('#source-dialog').close();
  if (action === 'mode') changePath(el.dataset.mode, el.dataset.route);
  if (action === 'focus') {
    state.focus = el.dataset.focus;
    document.querySelectorAll('[data-focus]').forEach(b => b.setAttribute('aria-pressed', String(b === el)));
    document.querySelector('[data-prompt-preview="draft"]').textContent = promptText('draft');
  }
  if (action === 'load-file') document.querySelector('#brief-file').click();
  if (action === 'copy-prompt') copy(promptText(el.dataset.prompt), el.dataset.prompt);
  if (action === 'download-source') { const s = sources.find(s => s.id === el.dataset.source); download(s.file, s.content); }
  if (action === 'download-pack') { download('common-ground-approved-sources.zip', zipSync(Object.fromEntries(sources.map(s => [s.file, strToU8(s.content)]))), 'application/zip'); toast('Source pack downloaded: five practice files.'); }
  if (action === 'sample') {
    if (state.draft.trim() && state.draft !== sampleDraft && !window.confirm('Replace the writing in this tab with the practice draft? Download your work first.')) return;
    state.draft = sampleDraft; state.checks = {}; state.headcount = '';
    render(); document.querySelector('#draft-text').focus(); toast('Practice draft restored.');
  }
  if (action === 'export-work') {
    if (!state.draft.trim()) { toast('Add a draft before downloading your work.'); document.querySelector('#draft-text').focus(); return; }
    download('first-session-brief-and-review.md', `# First-session brief\n\nStatus: Draft for manager review. Fictional training case.\n\n${state.draft}\n\n## Review notes\n${state.reviewNotes || 'No review notes recorded.'}\n\n## Self-review checklist\n${checklist.map(([id,label]) => `- [${state.checks[id] ? 'x' : ' '}] ${label}`).join('\n')}\n\nNo automated validation or manager approval has been performed by this site.\n`);
  }
  if (action === 'print') window.print();
  if (action === 'reset') document.querySelector('#reset-dialog').showModal();
});
document.addEventListener('input', event => {
  if (event.target.id === 'draft-text') { state.draft = event.target.value; updateCount(); }
  if (event.target.id === 'review-notes') state.reviewNotes = event.target.value;
});
document.addEventListener('change', async event => {
  if (event.target.name === 'headcount') {
    state.headcount = event.target.value;
    document.querySelector('#confirmation').innerHTML = reviewAction();
    paintIcons();
  }
  if (event.target.id === 'brief-file') {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = '';
    if (!/\.(md|txt)$/i.test(file.name) || file.size > 65536) {
      toast('Choose a Markdown or text brief smaller than 64 KB.');
      return;
    }
    try {
      const content = await file.text();
      if (!event.target.isConnected) return;
      if (!content.trim() || content.includes('\0')) { toast('Choose a non-empty text brief.'); return; }
      if (state.draft.trim() && state.draft !== content && !window.confirm('Replace the draft shown here? Your review notes will stay in this tab.')) return;
      state.draft = content;
      state.checks = {};
      render();
      document.querySelector('#draft-text').focus({ preventScroll: true });
      toast('Brief loaded. Check it against the sources.');
    } catch { toast('Could not read that file. Paste the draft instead.'); }
    return;
  }
  if (event.target.dataset.check) state.checks[event.target.dataset.check] = event.target.checked;
  if (event.target.name?.startsWith('claim-')) {
    state.answers[Number(event.target.name.split('-')[1])] = event.target.value;
    if (state.submitted) {
      state.submitted = false;
      document.querySelectorAll('.claim-feedback').forEach(el => el.remove());
      document.querySelector('#quiz-result').textContent = 'Answers changed. Check your reasoning again.';
    }
  }
  if (event.target.id === 'complete-step') {
    const step = steps[activeIndex()].id;
    state.completed = event.target.checked ? [...new Set([...state.completed, step])] : state.completed.filter(s => s !== step); save(); render();
    document.querySelector('#complete-step').focus({ preventScroll: true });
  }
});
document.addEventListener('submit', event => {
  if (event.target.id !== 'evidence-form') return;
  event.preventDefault(); state.submitted = true; const position = window.scrollY; render(); window.scrollTo(0, position); document.querySelector('#quiz-result').scrollIntoView({ block: 'nearest' });
});
document.querySelector('#cancel-reset').addEventListener('click', () => document.querySelector('#reset-dialog').close());
document.querySelector('#confirm-reset').addEventListener('click', () => {
  writing.clear();
  history.replaceState(null, '', location.pathname);
  Object.assign(state, { completed: [], mode: defaultMode, focus: 'intake', draft: '', headcount: '', reviewNotes: '', checks: {}, answers: {}, submitted: false }); save(); document.querySelector('#reset-dialog').close(); render(true); toast('Practice reset.');
});
// Back and Forward can change the practice path without changing the fragment.
window.addEventListener('popstate', () => {
  const path = new URLSearchParams(location.search).get('path');
  selectMode(validPath(path) ? path : defaultMode);
  render(true);
});
render();

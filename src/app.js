import { createIcons, ArrowRight, ArrowLeft, ArrowUpRight, Check, Copy, Download, FileText, FolderOpen, ExternalLink, X, RotateCcw, Printer, ClipboardCheck, BookOpen, Folder, FileUp } from 'lucide';
import { checklist, checklistText, draftPrompt, focuses, instructions, opener, projectFile, projectName, revisionPrompt } from './lesson.js';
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
  completed: Array.isArray(saved.completed) ? saved.completed.filter(id => id !== 'review' && steps.some(s => s.id === id)) : [],
  mode: validPath(pathParam) ? pathParam : defaultMode,
  focus: 'intake',
  draft: '', headcount: '', finished: false,
};
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const icon = name => `<i data-lucide="${name}" aria-hidden="true"></i>`;
const button = (action, label, symbol, style = 'secondary', extra = '') => `<button class="button ${style}" data-action="${action}" ${extra}>${symbol ? icon(symbol) : ''}${label}</button>`;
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
  if (step.id === 'review' && state.finished) return 'First-session brief';
  if (state.mode === 'review') {
    return { setup: 'Identify the guidance a new hire needs', draft: 'Test the guidance with a sample brief' }[step.id] || step.title;
  }
  if (step.id === 'setup' && state.mode === 'codex') return 'Open the project in Codex';
  if (step.id === 'setup' && state.mode === 'chat') return 'Try the instructions in one chat';
  return step.title;
}
function practiceBrief(updated = false) {
  const correction = updated ? "Beacon IT Repair has 8 employees (owner’s correction, 30 November, 01-crm-snapshot.txt). " : '';
  const flag = updated ? '' : `Requires Review
- Employee count: 01-crm-snapshot.txt lists 6 employees on 24 November and 8 on 30 November.

`;
  return `Beacon IT Repair | First-session brief

Client Context
${correction}Repair tickets often reach technicians without key details. The owner wants a standardized intake checklist.

Suggested Questions
- Workflow: Can you walk me through a recent repair ticket?
- Handoffs: Which details does a technician need before starting a repair?
- Ownership: Who could test the checklist?
- Evidence: How would you know the checklist helped?

Useful Resources
ASQ Process Mapping: Trace a repair ticket from the front desk to a technician to see where information gets lost.
https://asq.org/quality-resources/flowchart

First-Session Note
By the end of the next business day, record the goal, findings, open questions and next action with an owner and due date.

${flag}Sources: 01-crm-snapshot.txt (1 Dec); 02-resource-index.txt (2 Dec); 03-session-question-bank.txt (v3.0); 04-onboarding-sop.txt (v2.0); 05-session-note-template.txt (v2.0).`;
}
const sampleDraft = practiceBrief();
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
    review: 'Check the employee count against the CRM and update the sample brief.',
    codex: 'Test the onboarding instructions in Codex. Check the employee count and update the brief.',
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
          ['folder','Useful Resources','Client links, question bank, procedure and note template'],
          ['folder','Client Records','Beacon IT Repair snapshot'],
          ['folder','Working Documents','First-Session Brief.md'],
        ].map(([symbol,name,hint])=>`<li>${icon(symbol)}<div>${name}<small>${hint}</small></div></li>`).join('')}</ul>
      </section>
    </div>
    <div class="callout"><h2>3. <a href="#draft">Send the first prompt</a></h2><p>Check that both employee counts are flagged before drafting.</p></div>
    <details class="help"><summary>Preview the assistant’s role</summary><pre>${escape(instructions)}</pre></details>
    ${fileSection}
    <div class="actions">${button('download-pack', 'Download sources only', 'download')}</div>`;
}
function draft() {
  if (state.mode === 'review') return `<p class="lead">Review the four sections, then compare the employee counts with the CRM.</p>
    <section class="prompt-block"><div class="prompt-heading"><span>${icon('file-text')}Practice draft</span>${button('resources','Check sources','folder-open','small')}</div><pre>${escape(sampleDraft)}</pre></section>
    <div class="actions"><a class="button primary" href="#review">${icon('file-text')}Check the employee count</a></div>`;
  const chatContext = { codex: 'your local Codex chat', chatgpt: 'the same project chat', chat: 'one ChatGPT conversation' }[state.mode];
  return `<p class="lead">Send both prompts in ${chatContext}, one at a time.</p>
    ${promptBlock('opener', '1. Flag conflicting CRM entries')}
    <section><h2>2. Choose a meeting focus</h2>
      <p>Leave the employee count unconfirmed for now.</p>
      <div class="focus-options" role="group" aria-label="Meeting focus">${Object.entries(focuses).map(([key,label])=>`<button data-action="focus" data-focus="${key}" aria-pressed="${state.focus === key}">${label}</button>`).join('')}</div>
      ${promptBlock('draft', '3. Draft the one-page brief')}</section>
    <p>Review each section. What would you change? Leave both counts under “Requires Review” until Step 5.</p>`;
}
function localCopy() {
  return `<details class="help" ${state.draft ? 'open' : ''}><summary>Save a local copy (optional)</summary>
    ${state.mode === 'codex' ? `<div class="import-row">${button('load-file', 'Load brief from folder', 'file-up')}<input type="file" accept=".md,.txt" hidden id="brief-file"><span>Working Documents / First-Session Brief.md</span></div>` : ''}
    <label class="field-label" for="draft-text">Paste your updated brief here</label>
    <textarea id="draft-text" rows="6" placeholder="Fictional case only.">${escape(state.draft)}</textarea>
    <div class="field-meta"><span id="word-count" aria-live="polite"></span>${button('export-work', 'Download brief', 'download', 'small')}</div>
  </details>`;
}
function reviewAction() {
  if (!state.headcount) return '';
  if (state.headcount === '6') return '<p class="claim-feedback">That was the first report. Check what the owner corrected on 30 November.</p>';
  const practice = state.mode === 'review';
  return `<p class="claim-feedback correct">On 30 November, the owner corrected the earlier count to 8 employees.</p>
    <section class="section"><h2>2. Update the brief</h2>
      ${practice ? '<p>Add the confirmed count and CRM citation to Client Context and remove the review flag.</p>'
        : promptBlock('revise', `Send the confirmation in the same ${chatName()} chat`)}
      <div class="actions">${button('finish', practice ? 'Update the brief' : 'My brief now shows 8 employees', 'check', 'primary')}</div>
    </section>`;
}
function review() {
  if (state.finished) {
    const practice = state.mode === 'review';
    return `<div class="callout"><h2>Brief updated</h2><p>Beacon IT Repair has 8 employees. Source: the owner’s 30 November correction in 01-crm-snapshot.txt.</p></div>
      ${practice ? `<section class="prompt-block"><div class="prompt-heading"><span>${icon('file-text')}Updated brief</span>${button('export-work', 'Download brief', 'download', 'small')}</div><pre>${escape(practiceBrief(true))}</pre></section>` : state.draft ? localCopy() : ''}
      <section class="section"><h2>Checklist</h2>
        <dl class="checklist">${checklist.map(([label, status]) => `<div><dt>${label}</dt><dd>${icon('check')}${status}</dd></div>`).join('')}</dl>
      </section>`;
  }
  return `<p class="lead">Find the employee count under “Requires Review.”</p>
    <div class="section-heading"><h2>1. Verify the count</h2>${button('source', 'Open CRM record', 'file-text', 'secondary', 'data-source="crm"')}</div>
    <fieldset class="claim"><legend>Which entry corrects the other?</legend>
      <div class="choices">${[['6','24 November'], ['8','30 November']].map(([count,date]) =>
        `<label><input type="radio" name="headcount" value="${count}" ${state.headcount === count ? 'checked' : ''}>${date}: ${count} employees</label>`).join('')}</div>
    </fieldset>
    <div id="confirmation" aria-live="polite">${reviewAction()}</div>
    ${state.mode === 'review' ? '' : localCopy()}`;
}
const views = [briefing, reviewSources, setup, draft, review];
// Keep each path's text in the tab only. Switching paths should never replace someone's draft.
const writing = new Map();
function selectMode(mode) {
  if (mode === state.mode) return;
  writing.set(state.mode, { draft: state.draft, headcount: state.headcount, finished: state.finished });
  Object.assign(state, writing.get(mode) || { draft: '', headcount: '', finished: false });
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
function render(focus = false) {
  if (location.hash === '#transfer') history.replaceState(null, '', '#review');
  const index = activeIndex(), step = steps[index];
  const label = item => state.mode === 'review' && item.id === 'draft' ? 'Read the draft' : item.label;
  document.title = `${label(step)} | Common Ground learning lab`;
  const completed = state.finished ? [...state.completed, 'review'] : state.completed;
  document.querySelector('#app').innerHTML = `<header class="app-header"><a class="brand" href="#briefing"><span class="brand-mark">${icon('book-open')}</span><span>Common Ground<small>Onboarding learning lab</small></span></a><div class="header-actions"><span class="duration">15-minute lesson</span><button class="icon-button" title="Print this step" aria-label="Print this step" data-action="print">${icon('printer')}</button>${button('resources', 'Source pack', 'folder-open')}</div></header>
    <div class="app-layout"><aside class="sidebar"><p class="eyebrow">THE LEARNING PATH</p><nav aria-label="Lesson steps">${steps.map((s,i) => `<a href="#${s.id}" aria-label="Step ${i + 1}: ${label(s)}" title="${label(s)}" class="step-link ${i === index ? 'active' : ''}" ${i === index ? 'aria-current="step"' : ''}><span class="step-number">${completed.includes(s.id) ? icon('check') : String(i + 1).padStart(2,'0')}</span><span>${label(s)}<small>${s.time}</small></span></a>`).join('')}</nav><div class="sidebar-bottom"><span id="progress-label">${state.finished ? 'Activity complete' : `${completed.length} of ${steps.length} steps reviewed`}</span><progress value="${state.finished ? steps.length : completed.length}" max="${steps.length}" aria-labelledby="progress-label"></progress><p class="sidebar-case">Practice case<br><strong>Beacon IT Repair</strong><br>2 December 2026</p><button class="text-link muted" data-action="reset">${icon('rotate-ccw')} Reset practice</button></div></aside>
    <main id="main" tabindex="-1"><div class="lesson-heading"><p class="eyebrow">STEP ${String(index + 1).padStart(2,'0')} <span>/ ${step.time}</span></p><h1 tabindex="-1">${stepTitle(step)}</h1></div>${views[index]()}${step.id === 'review' ? '' : `<div class="step-footer"><label class="completion-check"><input id="complete-step" type="checkbox" ${state.completed.includes(step.id) ? 'checked' : ''}><span>I've worked through this step</span></label><div class="actions">${index > 0 ? `<a class="button secondary" href="#${steps[index-1].id}">${icon('arrow-left')} Back</a>` : ''}<a class="button primary" href="#${steps[index+1].id}">Next: ${label(steps[index+1])} ${icon('arrow-right')}</a></div></div>`}<footer class="page-footer"><button type="button" class="text-link mobile-reset" data-action="reset">${icon('rotate-ccw')} Reset practice</button></footer></main></div>`;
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
  dialog.innerHTML = `<div class="dialog-header"><div><span class="eyebrow">PRACTICE MATERIAL</span><h2 id="source-dialog-title">${escape(source.title)}</h2></div><button class="icon-button" data-action="close-sources" title="Close sources" aria-label="Close sources">${icon('x')}</button></div><div class="source-dialog-grid"><nav aria-label="Source files">${sources.map(s => `<button data-action="source" data-source="${s.id}" ${s.id === source.id ? 'aria-current="true"' : ''}>${icon('file-text')}${escape(s.title)}</button>`).join('')}</nav><div class="source-content">${sourceView(source)}</div></div><div class="dialog-footer">${state.mode === 'codex' ? codexDownload() : ''}${button('download-source', 'Download this file', 'download', 'secondary', `data-source="${source.id}"`)}${button('download-pack', 'Download five sources', 'folder-open')}</div>`;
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
  if (action === 'focus' && state.focus !== el.dataset.focus) {
    state.focus = el.dataset.focus;
    state.headcount = '';
    state.finished = false;
    render();
    document.querySelector('[data-focus][aria-pressed="true"]').focus({ preventScroll: true });
  }
  if (action === 'load-file') document.querySelector('#brief-file').click();
  if (action === 'copy-prompt') copy(promptText(el.dataset.prompt), el.dataset.prompt);
  if (action === 'download-source') { const s = sources.find(s => s.id === el.dataset.source); download(s.file, s.content); }
  if (action === 'download-pack') { download('common-ground-practice-sources.zip', zipSync(Object.fromEntries(sources.map(s => [s.file, strToU8(s.content)]))), 'application/zip'); toast('Source pack downloaded: five practice files.'); }
  if (action === 'finish' && state.headcount === '8') {
    state.finished = true;
    render(true);
  }
  if (action === 'export-work') {
    const content = state.mode === 'review' ? practiceBrief(true) + '\n\nChecklist\n' + checklistText : state.draft;
    if (!content.trim()) { toast('Add a brief before downloading.'); document.querySelector('#draft-text').focus(); return; }
    download('first-session-brief.md', content.trimEnd() + '\n');
  }
  if (action === 'print') window.print();
  if (action === 'reset') document.querySelector('#reset-dialog').showModal();
});
document.addEventListener('input', event => {
  if (event.target.id === 'draft-text') { state.draft = event.target.value; updateCount(); }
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
      if (state.draft.trim() && state.draft !== content && !window.confirm('Replace the draft shown here?')) return;
      state.draft = content;
      render();
      document.querySelector('#draft-text').focus({ preventScroll: true });
      toast('Brief loaded. Check it against the sources.');
    } catch { toast('Could not read that file. Paste the draft instead.'); }
    return;
  }
  if (event.target.id === 'complete-step') {
    const step = steps[activeIndex()].id;
    state.completed = event.target.checked ? [...new Set([...state.completed, step])] : state.completed.filter(s => s !== step); save(); render();
    document.querySelector('#complete-step').focus({ preventScroll: true });
  }
});
document.querySelector('#cancel-reset').addEventListener('click', () => document.querySelector('#reset-dialog').close());
document.querySelector('#confirm-reset').addEventListener('click', () => {
  writing.clear();
  history.replaceState(null, '', location.pathname);
  Object.assign(state, { completed: [], mode: defaultMode, focus: 'intake', draft: '', headcount: '', finished: false }); save(); document.querySelector('#reset-dialog').close(); render(true); toast('Practice reset.');
});
// Back and Forward can change the practice path without changing the fragment.
window.addEventListener('popstate', () => {
  const path = new URLSearchParams(location.search).get('path');
  selectMode(validPath(path) ? path : defaultMode);
  render(true);
});
render();

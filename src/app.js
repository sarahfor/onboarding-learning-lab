import { createIcons, ArrowRight, ArrowLeft, ArrowUpRight, Check, Copy, Download, FileText, FolderOpen, ExternalLink, X, RotateCcw, Printer, Search, ClipboardCheck, BookOpen, MessagesSquare, Folder, FileUp, ChevronDown } from 'lucide';
import { briefPath, draftPrompt, focuses, instructions, opener, projectFile, projectInstructions, projectName, revisionPrompt } from './lesson.js';
import { zipSync, strToU8 } from 'fflate';
import { sources } from './sources.js';
import './style.css';

const icons = { ArrowRight, ArrowLeft, ArrowUpRight, Check, Copy, Download, FileText, FolderOpen, ExternalLink, X, RotateCcw, Printer, Search, ClipboardCheck, BookOpen, MessagesSquare, Folder, FileUp, ChevronDown };
const base = import.meta.env.BASE_URL;
const storageKey = 'common-ground-learning-v1';
const paths = {
  chatgpt: { label: 'ChatGPT project', icon: 'folder-open' },
  chat: { label: 'Single ChatGPT chat', icon: 'messages-square' },
  review: { label: 'No account needed', icon: 'search' },
  codex: { label: 'Codex (optional)', icon: 'folder' },
};
const defaultMode = 'chatgpt';
const steps = [
  { id: 'briefing', label: 'Meet the team', time: '2 min', title: 'Build a reusable onboarding resource' },
  { id: 'sources', label: 'Review the sources', time: '1 min', title: 'Review the sources' },
  { id: 'setup', label: 'Build the resource', time: '2 min', title: 'Set up a ChatGPT project' },
  { id: 'draft', label: 'Test with a brief', time: '4 min', title: 'Test with Beacon IT Repair' },
  { id: 'review', label: 'Check and revise', time: '5 min', title: 'Check the first-session brief' },
  { id: 'transfer', label: 'Refine for reuse', time: '1 min', title: 'Refine the resource for the next hire' },
];
const pathParam = new URLSearchParams(location.search).get('path');
const validPath = value => typeof value === 'string' && Object.hasOwn(paths, value);
let saved = {};
try { saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch { /* Private browsing may block storage. */ }
const state = {
  completed: Array.isArray(saved.completed) ? saved.completed.filter(id => steps.some(s => s.id === id)) : [],
  mode: validPath(pathParam) ? pathParam : defaultMode,
  focus: 'intake', rule: '',
  draft: '', reviewNotes: '', checks: {}, answers: {}, submitted: false,
  plan: { task: '', sources: '', reviewer: '' },
};
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const icon = name => `<i data-lucide="${name}" aria-hidden="true"></i>`;
const button = (action, label, symbol, style = 'secondary', extra = '') => `<button class="button ${style}" data-action="${action}" ${extra}>${symbol ? icon(symbol) : ''}${label}</button>`;
const sourceLink = (id, label) => `<button class="text-link" data-action="source" data-source="${id}">${escape(label || sources.find(s => s.id === id).title)}${icon('arrow-up-right')}</button>`;
const sourceList = () => `<div class="source-list">${sources.map((s, i) => `<button class="source-row" data-action="source" data-source="${s.id}"><span class="source-number">0${i + 1}</span><span>${escape(s.title)}<small>${escape(s.version)}</small></span>${icon('arrow-up-right')}</button>`).join('')}</div>`;
const caseFiles = sources.map(s => `--- ${s.file} ---\n${s.content}`).join('\n\n');
function promptText(key) {
  switch (key) {
    case 'instructions': return projectInstructions(state.rule);
    case 'opener':
      if (state.mode === 'chat') return [projectInstructions(state.rule), 'Practice sources (fictional case, real public resources):', caseFiles, opener].join('\n\n');
      if (state.mode === 'codex' && state.rule.trim()) return `Additional manager guidance: ${state.rule.trim()}\n\n${opener}`;
      return opener;
    case 'draft': return draftPrompt(state.mode, state.focus);
    case 'revise': return revisionPrompt(state.mode, state.reviewNotes);
  }
}
function ruleField(label) {
  return `<div class="manager-guidance"><label class="field-label" for="manager-rule">${label}</label>
    <textarea id="manager-rule" rows="2" maxlength="240" placeholder="Example: Flag missing links.">${escape(state.rule)}</textarea></div>`;
}
function pathSwitch() {
  return `<label class="path-switch">${icon(paths[state.mode].icon)}
    <select id="practice-path" aria-label="Practice path">${Object.entries(paths).map(([key, path]) =>
      `<option value="${key}" ${state.mode === key ? 'selected' : ''}>${path.label}</option>`
    ).join('')}</select>${icon('chevron-down')}</label>`;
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
const sampleDraft = `DRAFT FOR REVIEW - contains deliberate errors

Beacon IT Repair has six employees. Repair tickets often reach technicians without key details. The owner wants a standardized intake checklist.

Suggested questions
- Workflow: Can you walk me through a recent repair ticket?
- Handoffs: Which details does a technician need before starting a repair?
- Ownership: Who could test the checklist?
- Evidence: How would you know the checklist helped?

Client resource
ASQ Process Mapping: Trace a repair ticket from the front desk to a technician to see where information gets lost.
https://asq.org/quality-resources/flowchart

Preparation and next steps
Review the CRM snapshot and the onboarding procedure. Submit the first note within five business days.

Confirm with the manager
The first meeting link is missing. Who can confirm access?

Sources: 01-crm-snapshot.txt; 02-resource-index.txt; 03-session-question-bank.txt; 04-onboarding-sop.txt; 05-session-note-template.txt.`;
const claims = [
  { text: 'Beacon has eight staff.', correct: 'supported', source: 'crm', explanation: 'The 30 November correction supersedes the earlier six-person count.' },
  { text: 'The CRM includes the first meeting link.', correct: 'correction', source: 'crm', explanation: 'The CRM says the link is missing. The onboarding procedure says the intake coordinator confirms access.' },
  { text: 'The first session note is due within five business days.', correct: 'correction', source: 'sop', explanation: 'Current SOP v2.0 requires the note by the end of the next business day, with manager review.' },
  { text: 'The owner requested financing for new equipment.', correct: 'missing', source: 'crm', explanation: 'The owner asked for an intake checklist. A loan link in Useful Resources is not evidence of a financing need.' },
  { text: 'The intake coordinator assigns the consultant.', correct: 'supported', source: 'sop', explanation: 'The current procedure assigns this responsibility to the intake coordinator.' },
];
const checklist = [
  ['independent', 'Next steps are clear.'],
  ['facts', 'Facts match the CRM.'],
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
    review: 'Check a sample brief. Write one instruction that would help the next hire.',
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
  const managerLine = ruleField('Write one instruction for every new hire. Leave out client details.');
  const fileSection = `<details class="help"><summary>Preview the five files</summary>${sourceList()}</details>`;
  if (reviewOnly) return `${managerLine}${fileSection}`;
  if (state.mode === 'chat') return `<p class="lead">The first prompt includes your instruction and all five files.</p>
    ${managerLine}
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
    <section class="section"><h2>3. Add your guidance</h2>
      ${managerLine}${promptBlock('instructions', 'Save in Project settings → Instructions')}
    </section>`;
  return `${managerLine}
    <div class="setup-layout">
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
  if (state.mode === 'review') return `<p class="lead">Find one error and one missing instruction.</p>
    <section class="prompt-block"><div class="prompt-heading"><span>${icon('file-text')}Practice draft</span>${button('resources','Check sources','folder-open','small')}</div><pre>${escape(sampleDraft)}</pre></section>
    <div class="actions"><a class="button primary" href="#review">${icon('file-text')}Edit the practice draft</a></div>`;
  const chatContext = { codex: 'your local Codex chat', chatgpt: 'the same project chat', chat: 'one ChatGPT conversation' }[state.mode];
  return `<p class="lead">Send both prompts in ${chatContext}, one at a time.</p>
    ${promptBlock('opener', '1. Ask for one fact and one gap')}
    <section><h2>2. Choose a meeting focus</h2>
      <p>Check one fact in the ${sourceLink('crm', 'CRM snapshot')}. Which links from ${sourceLink('index', 'Useful Resources')} fit?</p>
      <div class="focus-options" role="group" aria-label="Meeting focus">${Object.entries(focuses).map(([key,label])=>`<button data-action="focus" data-focus="${key}" aria-pressed="${state.focus === key}">${label}</button>`).join('')}</div>
      ${promptBlock('draft', '3. Request the one-page brief')}</section>
    <p>${state.mode === 'codex' ? `Load <strong>${briefPath}</strong> in Step 5.` : 'Copy the brief for Step 5.'}</p>`;
}
function review() {
  const reviewing = state.mode === 'review';
  const codex = state.mode === 'codex';
  const revise = reviewing ? `<p>Correct the sample above. Explain one change.</p>`
    : `${promptBlock('revise', `Send your notes in the same ${chatName()} chat`)}
      <p>${codex ? 'Reload the revised file or paste it above.' : 'Replace the draft above with the revised brief.'}</p>`;
  return `<p class="lead">Could a new hire prepare without asking you for help?</p>
    <div class="start-band">
      <div><h2>Six staff or eight?</h2><p>Which November entry supports your answer?</p></div>
      ${button('source', 'Open CRM record', 'file-text', 'secondary', 'data-source="crm"')}
    </div>
    <div class="section-heading"><h2>1. Check the brief</h2>${button('resources', 'Open sources', 'folder-open')}</div>
    ${codex ? `<div class="import-row"><button class="button secondary" data-action="load-file">${icon('file-up')}Load brief from folder</button><input type="file" accept=".md,.txt" hidden id="brief-file"><span>Working Documents / First-Session Brief.md</span></div>` : ''}
    <label class="field-label" for="draft-text">${reviewing ? 'Practice draft · edit the errors directly' : codex ? 'Your brief · or paste it here' : 'Paste the brief from ChatGPT'}</label>
    <textarea id="draft-text" rows="6" placeholder="Fictional case only.">${escape(state.draft)}</textarea>
    <div class="field-meta"><span id="word-count" aria-live="polite"></span>${reviewing ? button('sample', 'Restore practice draft', 'file-text', 'small') : '<span>Download before reloading.</span>'}</div>
    <label class="field-label" for="review-notes">What would you correct or confirm?</label>
    <textarea id="review-notes" rows="3" placeholder="Name one claim and the source you checked.">${escape(state.reviewNotes)}</textarea>
    <details class="help"><summary>Full review checklist</summary><div class="checklist">${checklist.map(([id, label]) => `<label><input type="checkbox" data-check="${id}" ${state.checks[id] ? 'checked' : ''}><span>${label}</span></label>`).join('')}</div></details>
    <section class="section"><h2>2. Revise the brief</h2>${revise}
      ${button('export-work', 'Download brief and review notes', 'download', 'primary')}
      <p class="fine">Draft for manager review. Nothing is submitted.</p>
    </section>
    <details class="help quiz" ${state.submitted ? 'open' : ''}><summary>Extra practice: check five claims</summary><p>For each statement, decide whether it is supported, needs correction, or is missing from the sources.</p><form id="evidence-form"><div class="claims">${claims.map((claim, i) => `<fieldset class="claim"><legend><span>0${i + 1}</span>${escape(claim.text)}</legend><div class="choices">${[['supported','Supported'],['correction','Needs correction'],['missing','Not in sources']].map(([value,label]) => `<label><input type="radio" name="claim-${i}" value="${value}" ${state.answers[i] === value ? 'checked' : ''} required>${label}</label>`).join('')}</div>${state.submitted ? `<div class="claim-feedback ${state.answers[i] === claim.correct ? 'correct' : ''}"><strong>${state.answers[i] === claim.correct ? 'Correct.' : 'Recheck this claim.'}</strong> ${escape(claim.explanation)} ${sourceLink(claim.source)}</div>` : ''}</fieldset>`).join('')}</div><div class="actions">${button('check-answers', 'Check my reasoning', 'clipboard-check', 'secondary', 'type="submit"')}<span id="quiz-result" role="status">${state.submitted ? `${claims.filter((c,i) => c.correct === state.answers[i]).length} of 5 judgments correct. Review the source explanations above.` : ''}</span></div></form></details>`;
}
function transfer() {
  return `<p class="lead">What would you change so the next hire needs less help?</p>
    <div class="callout"><h2>Update your guidance</h2>
      ${ruleField('Revise one instruction. Leave out client details.')}
      <div class="actions">${button('export-instructions', 'Download instructions', 'download', 'primary')}${button('copy-prompt', 'Copy instructions', 'copy', 'secondary', 'data-prompt="instructions"')}</div>
      <p class="fine">${state.mode === 'chatgpt' ? 'Save in Project settings. ' : ''}Reuse the instructions and files 02–05. For a new client, start with a clean copy and add only their CRM snapshot (01).</p>
    </div>
    <details class="help"><summary>Optional: plan another test</summary>
      <label class="field-label" for="plan-task">Task</label><input id="plan-task" data-plan="task" value="${escape(state.plan.task)}" placeholder="Choose another onboarding task.">
      <label class="field-label" for="plan-sources">Approved sources and permissions</label><textarea id="plan-sources" data-plan="sources" rows="3" placeholder="Which files can a new hire use?">${escape(state.plan.sources)}</textarea>
      <label class="field-label" for="plan-reviewer">Reviewer and success criteria</label><textarea id="plan-reviewer" data-plan="reviewer" rows="3" placeholder="Who will check the result? What should the new hire do independently?">${escape(state.plan.reviewer)}</textarea>
      <div class="actions">${button('export-plan', 'Download my test plan', 'download', 'primary')}</div>
      <p class="fine">Leave out sensitive details. Your notes stay in this tab.</p>
    </details>
    ${state.mode !== 'codex' ? `<details class="help"><summary>Optional: try Codex</summary>${switchTo('codex', 'Set up the Codex exercise', 'setup')}</details>` : ''}`;
}
const views = [briefing, reviewSources, setup, draft, review, transfer];
// Keep each path's text in the tab only. Switching paths should never replace someone's draft.
const writing = new Map();
function selectMode(mode) {
  if (mode === state.mode) return;
  writing.set(state.mode, { draft: state.draft, reviewNotes: state.reviewNotes, checks: state.checks });
  Object.assign(state, writing.get(mode) || { draft: mode === 'review' ? sampleDraft : '', reviewNotes: '', checks: {} });
  state.mode = mode;
}
function changePath(mode, route) {
  if (!validPath(mode)) return;
  selectMode(mode);
  const url = new URL(location.href);
  url.searchParams.set('path', mode);
  if (route) url.hash = route;
  history.replaceState(null, '', url);
  render(Boolean(route));
  if (!route) document.querySelector('#practice-path').focus({ preventScroll: true });
}
if (state.mode === 'review') state.draft = sampleDraft;
function render(focus = false) {
  const index = activeIndex(), step = steps[index];
  const label = item => state.mode === 'review' && item.id === 'draft' ? 'Read the draft' : item.label;
  document.title = `${label(step)} | Common Ground learning lab`;
  document.querySelector('#app').innerHTML = `<header class="app-header"><a class="brand" href="#briefing"><span class="brand-mark">${icon('book-open')}</span><span>Common Ground<small>Onboarding learning lab</small></span></a><div class="header-actions"><span class="duration">15-minute lesson</span><button class="icon-button" title="Print this step" aria-label="Print this step" data-action="print">${icon('printer')}</button>${button('resources', 'Source pack', 'folder-open')}</div></header>
    <div class="app-layout"><aside class="sidebar"><p class="eyebrow">THE LEARNING PATH</p><nav aria-label="Lesson steps">${steps.map((s,i) => `<a href="#${s.id}" aria-label="Step ${i + 1}: ${label(s)}" title="${label(s)}" class="step-link ${i === index ? 'active' : ''}" ${i === index ? 'aria-current="step"' : ''}><span class="step-number">${state.completed.includes(s.id) ? icon('check') : String(i + 1).padStart(2,'0')}</span><span>${label(s)}<small>${s.time}</small></span></a>`).join('')}</nav><div class="sidebar-bottom"><span id="progress-label">${state.completed.length} of 6 steps reviewed</span><progress value="${state.completed.length}" max="6" aria-labelledby="progress-label"></progress><p class="sidebar-case">Practice case<br><strong>Beacon IT Repair</strong><br>2 December 2026</p><button class="text-link muted" data-action="reset">${icon('rotate-ccw')} Reset practice</button></div></aside>
    <main id="main" tabindex="-1"><div class="lesson-heading"><div class="step-bar"><p class="eyebrow">STEP ${String(index + 1).padStart(2,'0')} <span>/ ${step.time}</span></p>${pathSwitch()}</div><h1 tabindex="-1">${stepTitle(step)}</h1></div>${views[index]()}<div class="step-footer"><label class="completion-check"><input id="complete-step" type="checkbox" ${state.completed.includes(step.id) ? 'checked' : ''}><span>I've worked through this step</span></label><div class="actions">${index > 0 ? `<a class="button secondary" href="#${steps[index-1].id}">${icon('arrow-left')} Back</a>` : ''}${index < 5 ? `<a class="button primary" href="#${steps[index+1].id}">Next: ${label(steps[index+1])} ${icon('arrow-right')}</a>` : `<a class="button secondary" href="#briefing">Back to the start ${icon('arrow-right')}</a>`}</div></div><footer class="page-footer"><button type="button" class="text-link mobile-reset" data-action="reset">${icon('rotate-ccw')} Reset practice</button><span>A learning activity by Sarah Forrest.</span><span>Fictional case. Independent teaching supplement.</span></footer></main></div>`;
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
  if (action === 'export-instructions') download('onboarding-instructions.txt', promptText('instructions'));
  if (action === 'download-source') { const s = sources.find(s => s.id === el.dataset.source); download(s.file, s.content); }
  if (action === 'download-pack') { download('common-ground-approved-sources.zip', zipSync(Object.fromEntries(sources.map(s => [s.file, strToU8(s.content)]))), 'application/zip'); toast('Source pack downloaded: five practice files.'); }
  if (action === 'sample') {
    if (state.draft.trim() && state.draft !== sampleDraft && !window.confirm('Replace the writing in this tab with the practice draft? Download your work first.')) return;
    state.draft = sampleDraft; state.checks = {};
    render(); document.querySelector('#draft-text').focus(); toast('Practice draft restored.');
  }
  if (action === 'export-work') {
    if (!state.draft.trim()) { toast('Add a draft before downloading your work.'); document.querySelector('#draft-text').focus(); return; }
    download('first-session-brief-and-review.md', `# First-session brief\n\nStatus: Draft for manager review. Fictional training case.\n\n${state.draft}\n\n## Review notes\n${state.reviewNotes || 'No review notes recorded.'}\n\n## Self-review checklist\n${checklist.map(([id,label]) => `- [${state.checks[id] ? 'x' : ' '}] ${label}`).join('\n')}\n\nNo automated validation or manager approval has been performed by this site.\n`);
  }
  if (action === 'export-plan') {
    if (!Object.values(state.plan).some(s => s.trim())) { toast('Add a task or review plan before downloading.'); document.querySelector('#plan-task').focus(); return; }
    download('small-workflow-test-plan.md', `# Small workflow test plan\n\nTask: ${state.plan.task || 'To define'}\n\nApproved sources and permissions:\n${state.plan.sources || 'To confirm'}\n\nReviewer and observable success:\n${state.plan.reviewer || 'To confirm'}\n\nTest with a second case before expanding. Keep human review and permission checks in place.\n`);
  }
  if (action === 'print') window.print();
  if (action === 'reset') document.querySelector('#reset-dialog').showModal();
});
document.addEventListener('input', event => {
  if (event.target.id === 'manager-rule') {
    state.rule = event.target.value;
    const preview = document.querySelector('[data-prompt-preview="instructions"]');
    if (preview) preview.textContent = promptText('instructions');
  }
  if (event.target.id === 'draft-text') { state.draft = event.target.value; updateCount(); }
  if (event.target.id === 'review-notes') {
    state.reviewNotes = event.target.value;
    const preview = document.querySelector('[data-prompt-preview="revise"]');
    if (preview) preview.textContent = promptText('revise');
  }
  if (event.target.dataset.plan) state.plan[event.target.dataset.plan] = event.target.value;
});
document.addEventListener('change', async event => {
  if (event.target.id === 'practice-path') changePath(event.target.value);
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
  Object.assign(state, { completed: [], mode: defaultMode, focus: 'intake', rule: '', draft: '', reviewNotes: '', checks: {}, answers: {}, submitted: false, plan: { task: '', sources: '', reviewer: '' } }); save(); document.querySelector('#reset-dialog').close(); render(true); toast('Practice reset.');
});
window.addEventListener('hashchange', () => {
  const path = new URLSearchParams(location.search).get('path');
  selectMode(validPath(path) ? path : defaultMode);
  render(true);
});
render();

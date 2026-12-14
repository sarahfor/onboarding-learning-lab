import { createIcons, ArrowRight, ArrowLeft, ArrowUpRight, Check, Copy, Download, FileText, FolderOpen, Play, ExternalLink, X, RotateCcw, Printer, Search, ClipboardCheck, BookOpen, MessagesSquare, Folder, FileUp } from 'lucide';
import { briefPath, draftPrompt, focuses, instructions, opener, projectFile, projectName, revisionPrompt } from './lesson.js';
import { zipSync, strToU8 } from 'fflate';
import { sources } from './sources.js';
import './style.css';

const icons = { ArrowRight, ArrowLeft, ArrowUpRight, Check, Copy, Download, FileText, FolderOpen, Play, ExternalLink, X, RotateCcw, Printer, Search, ClipboardCheck, BookOpen, MessagesSquare, Folder, FileUp };
const base = import.meta.env.BASE_URL;
const storageKey = 'common-ground-learning-v1';
const paths = {
  codex: { label: 'Codex', icon: 'folder-open' },
  chatgpt: { label: 'ChatGPT', icon: 'messages-square' },
  review: { label: 'Review only', icon: 'search' },
};
const steps = [
  { id: 'briefing', label: 'Meet the team', time: '2 min', title: 'Work with an onboarding assistant' },
  { id: 'demo', label: 'Watch the demo', time: '1 min', title: 'From scattered notes to one brief' },
  { id: 'setup', label: 'Get set up', time: '2 min', title: 'Open the project' },
  { id: 'draft', label: 'Build the brief', time: '4 min', title: 'Prepare for the first meeting' },
  { id: 'review', label: 'Check and revise', time: '5 min', title: 'What would you change?' },
  { id: 'transfer', label: 'Your next case', time: '1 min', title: 'What could your team reuse?' },
];
const pathParam = new URLSearchParams(location.search).get('path');
const validPath = value => typeof value === 'string' && Object.hasOwn(paths, value);
let saved = {};
try { saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch { /* Private browsing may block storage. */ }
const state = {
  completed: Array.isArray(saved.completed) ? saved.completed.filter(id => steps.some(s => s.id === id)) : [],
  mode: validPath(pathParam) ? pathParam : validPath(saved.mode) ? saved.mode : saved.mode === 'build' ? 'chatgpt' : 'codex',
  focus: 'intake',
  draft: '', reviewNotes: '', checks: {}, answers: {}, submitted: false,
  plan: { task: '', sources: '', reviewer: '' },
};
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const icon = name => `<i data-lucide="${name}" aria-hidden="true"></i>`;
const button = (action, label, symbol, style = 'secondary', extra = '') => `<button class="button ${style}" data-action="${action}" ${extra}>${symbol ? icon(symbol) : ''}${label}</button>`;
const sourceLink = (id, label) => `<button class="text-link" data-action="source" data-source="${id}">${escape(label || sources.find(s => s.id === id).title)}${icon('arrow-up-right')}</button>`;
const sourceList = () => `<div class="source-list">${sources.map((s, i) => `<button class="source-row" data-action="source" data-source="${s.id}"><span class="source-number">0${i + 1}</span><span>${escape(s.title)}<small>${escape(s.version)}</small></span>${icon('arrow-up-right')}</button>`).join('')}</div>`;
const promptText = key => ({
  instructions,
  opener,
  draft: draftPrompt(state.mode, state.focus),
  revise: revisionPrompt(state.mode, state.reviewNotes),
})[key];
function pathSwitch() {
  return `<div class="path-switch" role="group" aria-label="Practice path">${Object.entries(paths).map(([key, path]) =>
    `<button type="button" data-action="mode" data-mode="${key}" aria-pressed="${state.mode === key}">${icon(path.icon)}${path.label}</button>`
  ).join('')}</div>`;
}
const codexDownload = () => `<a data-project-download class="button primary" href="${base}downloads/${projectFile}" download="${projectFile}">${icon('download')}Download Codex project</a>`;
const chatGPTLink = `<a class="button secondary" href="https://chatgpt.com/" target="_blank" rel="noopener">Open ChatGPT ${icon('external-link')}</a>`;
function stepTitle(step) {
  if (state.mode === 'review') {
    return { briefing: 'Review an onboarding brief', setup: 'Get to know the sources', draft: 'Read a practice draft' }[step.id] || step.title;
  }
  if (step.id === 'setup') return state.mode === 'codex' ? 'Open the project in Codex' : 'Set up a ChatGPT Project';
  return step.title;
}
const sampleDraft = `DRAFT FOR REVIEW - contains deliberate errors\n\nBeacon IT Repair has six staff and handles a verified 40 work orders each week. Consultant C-07 is preparing for the first client meeting. The business wants more consistent front-desk-to-technician handoffs.\n\nSuggested questions\n- Where does information go missing between the front desk and technicians?\n- Which ticket details do technicians need before diagnostics?\n- How could the team measure a small improvement?\n\nPreparation and next steps\nReview the CRM snapshot, onboarding procedure, and Session Question Bank. Recommend implementing a new ticketing platform. Submit the first session note within five business days.\n\nConfirm with the manager\nThe meeting link and ticketing platform name are not supplied.\n\nSources: 01-crm-snapshot.txt; 02-onboarding-sop.txt; 05-session-question-bank.txt.`;
const claims = [
  { text: 'Beacon has eight staff.', correct: 'supported', source: 'crm', explanation: 'The 30 November correction supersedes the earlier six-person count.' },
  { text: 'Forty work orders per week is a verified baseline.', correct: 'correction', source: 'crm', explanation: 'This is the owner\'s estimate, not an independently verified baseline. Label it as an estimate.' },
  { text: 'The first session note is due within five business days.', correct: 'correction', source: 'sop', explanation: 'Current SOP v2.0 requires the note by the end of the next business day, with manager review.' },
  { text: 'The client uses ServiceNow to manage tickets.', correct: 'missing', source: 'crm', explanation: 'The ticketing platform is not named. Ask for confirmation; do not infer it.' },
  { text: 'The intake coordinator assigns the consultant.', correct: 'supported', source: 'sop', explanation: 'The current procedure assigns this responsibility to the intake coordinator.' },
];
const checklist = [
  ['facts', 'Client facts match the current CRM record.'],
  ['estimates', 'Estimates and suggested questions are clearly labeled.'],
  ['sources', 'References point to supplied files, not invented links.'],
  ['procedure', 'First-note timing and manager review match the current SOP.'],
  ['gaps', 'Missing information stays visible for a human to resolve.'],
];
function promptBlock(key, title) {
  return `<section class="prompt-block" aria-label="${title}"><div class="prompt-heading"><span>${icon('clipboard-check')}${title}</span>${button('copy-prompt', 'Copy prompt', 'copy', 'small', `data-prompt="${key}"`)}</div><pre data-prompt-preview="${key}">${escape(promptText(key))}</pre></section>`;
}
function save() {
  try { localStorage.setItem(storageKey, JSON.stringify({ completed: state.completed, mode: state.mode })); } catch { /* The lesson also works without persistence. */ }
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
async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast(`Copied. Paste into ${paths[state.mode].label}.`); }
  catch {
    const area = document.createElement('textarea'); area.value = text; area.className = 'clipboard-fallback'; document.body.append(area); area.select();
    const ok = document.execCommand('copy'); area.remove(); toast(ok ? 'Copied to clipboard.' : 'Copy was blocked. Select the prompt text and copy it manually.');
  }
}
function briefing() {
  const intro = {
    codex: 'Open the project folder in Codex on your computer. The assistant will ask you to choose a focus before drafting.',
    chatgpt: 'Set up a ChatGPT Project with the five practice files and the supplied instructions. You’ll guide the assistant in the project chat.',
    review: 'Check an existing draft against the same five files and correct it yourself. No AI account needed.',
  };
  const action = {
    codex: codexDownload(),
    chatgpt: button('download-pack', 'Download five sources', 'download', 'primary'),
    review: `<a class="button primary" href="#draft">${icon('file-text')}Read the practice draft</a>`,
  };
  return `<p class="lead">You're onboarding a new consultant at Common Ground Consulting. Help them prepare for their first meeting with Beacon IT Repair using a one-page “know before you go” brief.</p>
    <section class="start-band">
      <div><h2>${state.mode === 'review' ? 'Review without an account' : 'Practice in ' + paths[state.mode].label}</h2><p>${intro[state.mode]}</p></div>
      <div class="start-actions">${action[state.mode]}<a class="text-link" href="#setup">${state.mode === 'review' ? 'View sources' : 'View setup steps'}</a></div>
    </section>
    <div class="intro-grid">
      <section><h2>Meet Common Ground</h2>
        <p>This regional business and technology consulting team has two managers, nine consultants and one intake coordinator. The full firm has about 150 employees.</p>
        <p>New hires get different guidance depending on who trains them. Some details live in client records, others in shared files or a manager’s head.</p>
        <p class="case-note">Fictional case · Work in pairs or on your own</p>
      </section>
      <a class="demo-preview" href="#demo" aria-label="Watch the 30-second simulated ChatGPT demo"><img src="${base}assets/demo-poster.png" alt="Example first-session brief in a simulated ChatGPT project"><span>${icon('play')} Watch the demo <small>0:30</small></span></a>
    </div>
    <section class="section"><div class="section-heading"><h2>Where the brief fits</h2><span class="muted">From the manager discovery call</span></div>
      <ol class="workflow"><li><span>01</span>Coordinator assigns a client</li><li class="current"><span>02 · YOUR FOCUS</span>Consultant prepares the brief</li><li><span>03</span>Consultant meets the client</li><li><span>04</span>Consultant submits the first note</li></ol>
      <p class="outcome">In fewer than 250 words, show what to review, what to ask and which details still need confirmation. Be ready to trace one claim to its source.</p>
    </section>`;
}
function demo() {
  return `<p class="lead">Watch how a consultant brings a client record and onboarding guidance together. Which detail would you check first?</p>
    <figure class="video-figure"><video controls playsinline preload="metadata" poster="${base}assets/demo-poster.png" aria-label="Thirty-second simulated project setup demonstration"><source src="${base}assets/project-setup-demo.mp4" type="video/mp4"><track kind="descriptions" src="${base}assets/demo-descriptions.vtt" srclang="en" label="English descriptions">Your browser cannot play the video. Follow the written sequence below.</video><figcaption>Simulated ChatGPT example · Our practice files stand in for Drive and Salesforce. No live connections are needed.</figcaption></figure>
    <section class="section"><h2>Now it’s your turn</h2>
      <p>${state.mode === 'review' ? 'Use the files to check a sample brief. Look for a client fact that changed and a number that needs a qualifier.' : `In ${paths[state.mode].label}, start with a question instead of asking for the finished brief. The assistant should cite a fact, flag a gap and wait for you to choose a focus.`}</p>
      <p>Start with the ${sourceLink('crm', 'CRM snapshot')} for client facts and the ${sourceLink('sop', 'onboarding procedure')} for the rules. The ${sourceLink('questions')} gives you questions to adapt, not facts about Beacon.</p>
    </section>`;
}
function setup() {
  const codex = state.mode === 'codex';
  const reviewOnly = state.mode === 'review';
  const fileSection = `<div class="section-heading"><h2>Five approved sources</h2>${button('download-pack', 'Download sources only', 'download')}</div>
    <p>The Salesforce snapshot is specific to this client. The other four files describe how Common Ground works.</p>${sourceList()}`;
  if (reviewOnly) return `<p class="lead">Open the CRM snapshot and compare the two November entries. Then find the deadline for the first note in the current procedure.</p>
    ${fileSection}<div class="callout"><h2>Before reading the draft</h2><p>Agree on which file to use when the client record and a consultant’s recollection differ. What would you ask the manager to confirm?</p></div>`;
  if (!codex) return `<p class="lead">Use the same fictional case in ChatGPT. You’ll add the sources and instructions yourself.</p>
    <section><div class="section-heading"><h2>1. Unzip the source pack</h2>${button('download-pack', 'Download five sources', 'download', 'primary')}</div>
      <p>Open the ZIP and check that you have five text files, including the CRM snapshot.</p>
      <details class="help"><summary>Preview the five files</summary>${sourceList()}</details></section>
    <section class="section"><h2>2. Add the files to a new project</h2>
      <p>In ChatGPT, create a project named <strong>Consultant Onboarding Pilot</strong>. Upload all five text files, not the ZIP. Use only the fictional practice data.</p>
      <div class="actions">${chatGPTLink}<a class="text-link" href="https://help.openai.com/en/articles/10169521-projects-in-chatgpt" target="_blank" rel="noopener">Project guide ${icon('external-link')}</a></div></section>
    <section class="section"><h2>3. Give the assistant its instructions</h2><p>Open the project menu, choose <strong>Project settings</strong> and paste this into <strong>Instructions</strong>. Save your changes. Adjust the wording to fit your team, keeping the rules for sources and review.</p>
      ${promptBlock('instructions', 'Project instructions')}</section>
    <details class="help"><summary>Can’t use Projects?</summary><p>If approved, use a regular chat with the five files and paste the instructions before the opening prompt. Otherwise, choose Review only above and use the prepared draft.</p></details>`;
  return `<p class="lead">The download contains the instructions, five fictional sources and a blank brief. You’ll work in Codex and use this page as your guide.</p>
    <div class="setup-layout">
      <section><h2>1. Download and unzip</h2><p>Extract the ZIP. Open the folder named <strong>${projectName}</strong> and read <strong>Start Here.txt</strong>.</p>
        ${codexDownload()}
        <h2>2. Open the whole folder</h2><p>In the desktop app, open the folder that contains <strong>AGENTS.md</strong>. Choose Codex and start a new local chat in that folder.</p>
        <p>You need access to Codex. If you don’t have it, choose ChatGPT or Review only at the top of this page.</p>
        <a class="text-link" href="https://learn.chatgpt.com/docs/app" target="_blank" rel="noopener">Desktop guide ${icon('external-link')}</a>
      </section>
      <section class="folder-view" aria-label="Project contents">
        <h2>${icon('folder-open')}${projectName}</h2>
        <ul>${[
          ['file-text','Start Here.txt','Practice steps and prompts'],
          ['file-text','AGENTS.md','Assistant instructions'],
          ['folder','Approved Resources','Procedure, note template, index and question bank'],
          ['folder','Client Records','Beacon IT Repair snapshot'],
          ['folder','Working Documents','First-Session Brief.md'],
        ].map(([symbol,name,hint])=>`<li>${icon(symbol)}<div>${name}<small>${hint}</small></div></li>`).join('')}</ul>
      </section>
    </div>
    <div class="callout"><h2>3. Check before you start</h2><p>Make sure you opened the full folder, not just the blank brief. Codex reads <a href="https://learn.chatgpt.com/docs/agent-configuration/agents-md" target="_blank" rel="noopener">AGENTS.md</a> for guidance. On the next step, you’ll ask it to check the files before writing.</p></div>
    <details class="help"><summary>Preview the assistant’s role</summary><pre>${escape(instructions)}</pre></details>
    <details class="help"><summary>Browse the five sources in the ZIP</summary>${fileSection}</details>`;
}
function draft() {
  if (state.mode === 'review') return `<p class="lead">This practice brief contains deliberate errors. One partner reads it as a new consultant. The other checks the files. Which claim would you challenge first?</p>
    <section class="prompt-block"><div class="prompt-heading"><span>${icon('file-text')}Practice draft</span>${button('resources','Check sources','folder-open','small')}</div><pre>${escape(sampleDraft)}</pre></section>
    <div class="actions"><a class="button primary" href="#review">${icon('file-text')}Edit the practice draft</a></div>
    <p class="fine">You’ll correct the draft directly in step 5. No sign-in or file upload required.</p>`;
  return `<p class="lead">Work in the same ${paths[state.mode].label} chat for both prompts. If you’re working alone, pause between turns to check the files.</p>
    <div class="roles"><div><span class="eyebrow">PARTNER A · CONSULTANT</span><h2>Ask for guidance</h2><p>Choose what to explore with Beacon. Keep your questions specific to the first meeting.</p></div><div><span class="eyebrow">PARTNER B · MANAGER</span><h2>Check the evidence</h2><p>Compare the reply with the ${sourceLink('crm', 'CRM snapshot')}. What is documented, and what’s still missing?</p></div></div>
    ${promptBlock('opener','1. Start the conversation')}
    <section><h2>2. Choose what to explore</h2><p>Wait for the assistant’s question. Decide which part of the handoff to discuss first.</p>
      <div class="focus-options" role="group" aria-label="Meeting focus">${Object.entries(focuses).map(([key,label])=>`<button data-action="focus" data-focus="${key}" aria-pressed="${state.focus === key}">${label}</button>`).join('')}</div>
      ${promptBlock('draft', '3. Reply with your choice')}</section>
    <p>${state.mode === 'codex' ? `Open <strong>${briefPath}</strong> in the extracted folder. If Codex couldn’t save it, copy the text from chat instead.` : 'Copy the draft from the project chat. You’ll check it against the source files on the next step.'}</p>
    <div class="actions">${button('resources', 'View sources', 'folder-open')}${state.mode === 'chatgpt' ? chatGPTLink : ''}</div>`;
}
function review() {
  const reviewing = state.mode === 'review';
  const codex = state.mode === 'codex';
  const revise = reviewing ? `<p>Correct the practice draft above. Explain one correction to your partner and name one detail the manager still needs to confirm.</p>`
    : `<p>Add your notes above, then send this prompt in the same ${paths[state.mode].label} chat. Check one correction against its source.</p>
      ${promptBlock('revise', 'Revision prompt')}
      <p>${codex ? 'Reopen the saved file in Working Documents. Load the revised file here or paste its contents over the first draft.' : 'Paste the revised draft over the first version above.'} Review it once more before downloading.</p>`;
  return `<p class="lead">Swap roles. Spend three minutes checking the draft and two minutes revising it. Use the case date of 2 December 2026, before Beacon’s meeting.</p>
    <div class="section-heading"><h2>1. Check the draft</h2>${button('resources', 'Open sources', 'folder-open')}</div>
    ${codex ? `<div class="import-row"><button class="button secondary" data-action="load-file">${icon('file-up')}Load brief from folder</button><input type="file" accept=".md,.txt" hidden id="brief-file"><span>Choose First-Session Brief.md from Working Documents. The file stays on this device.</span></div>` : ''}
    <label class="field-label" for="draft-text">${reviewing ? 'Practice draft · edit the errors directly' : codex ? 'Your brief · or paste it here' : 'Paste the brief from your project chat'}</label>
    <textarea id="draft-text" rows="10" placeholder="Use only the fictional case data.">${escape(state.draft)}</textarea>
    <div class="field-meta"><span id="word-count" aria-live="polite"></span>${reviewing ? button('sample', 'Restore practice draft', 'file-text', 'small') : '<span>Download before reloading this page.</span>'}</div>
    <div class="review-grid"><div><h3>Check against the sources</h3><div class="checklist">${checklist.map(([id, label]) => `<label><input type="checkbox" data-check="${id}" ${state.checks[id] ? 'checked' : ''}><span>${label}</span></label>`).join('')}</div></div><div><label class="field-label" for="review-notes">What needs to change or be confirmed?</label><textarea id="review-notes" rows="8" placeholder="Name the claim, its source, and the correction or question.">${escape(state.reviewNotes)}</textarea><p class="fine">A checked box records your review. It is not automated validation or manager approval.</p></div></div>
    <section class="section"><h2>2. Revise the brief</h2>${revise}
      ${button('export-work', 'Download brief and review notes', 'download', 'primary')}
      <p class="fine">This downloads a copy of the text above for manager review. The site does not sync with your folder or submit to a CRM.</p>
    </section>
    <details class="help quiz" ${state.submitted ? 'open' : ''}><summary>Extra practice: check five claims</summary><p>For each statement, decide whether it is supported, needs correction, or is missing from the sources.</p><form id="evidence-form"><div class="claims">${claims.map((claim, i) => `<fieldset class="claim"><legend><span>0${i + 1}</span>${escape(claim.text)}</legend><div class="choices">${[['supported','Supported'],['correction','Needs correction'],['missing','Not in sources']].map(([value,label]) => `<label><input type="radio" name="claim-${i}" value="${value}" ${state.answers[i] === value ? 'checked' : ''} required>${label}</label>`).join('')}</div>${state.submitted ? `<div class="claim-feedback ${state.answers[i] === claim.correct ? 'correct' : ''}"><strong>${state.answers[i] === claim.correct ? 'Correct.' : 'Recheck this claim.'}</strong> ${escape(claim.explanation)} ${sourceLink(claim.source)}</div>` : ''}</fieldset>`).join('')}</div><div class="actions">${button('check-answers', 'Check my reasoning', 'clipboard-check', 'secondary', 'type="submit"')}<span id="quiz-result" role="status">${state.submitted ? `${claims.filter((c,i) => c.correct === state.answers[i]).length} of 5 judgments correct. Review the source explanations above.` : ''}</span></div></form></details>`;
}
function transfer() {
  return `<p class="lead">Could a new consultant use the brief without asking you to explain it? Point to one claim you checked, one detail you corrected or confirmed, and one question that still needs a manager.</p>
    <div class="callout"><h2>One change for the next hire</h2><p>If the same issue comes up again, what would you change: a source document, the assistant’s instructions, or the review process?</p></div>
    <section class="section"><h2>Plan your next test</h2><label class="field-label" for="plan-task">One repeatable task</label><input id="plan-task" data-plan="task" value="${escape(state.plan.task)}" placeholder="For example, preparing a first client meeting"><label class="field-label" for="plan-sources">Approved sources and permission needed</label><textarea id="plan-sources" data-plan="sources" rows="3" placeholder="Which documents are current, and who is allowed to use them?">${escape(state.plan.sources)}</textarea><label class="field-label" for="plan-reviewer">Reviewer and observable success</label><textarea id="plan-reviewer" data-plan="reviewer" rows="3" placeholder="Who checks the result? What would show the task is working?">${escape(state.plan.reviewer)}</textarea><div class="actions">${button('export-plan', 'Download my test plan', 'download', 'primary')}</div><p class="fine">Keep client names and sensitive details out of this practice plan. Your writing stays in this tab and is not sent to a server.</p></section>
    <details class="help"><summary>Before using the assistant with another team</summary><ol class="numbered-list"><li><strong>Test with a second case.</strong><p>Include a missing fact or conflicting document. Check whether the instructions still hold.</p></li><li><strong>Give someone review ownership.</strong><p>Agree who updates the sources, checks outputs, and handles exceptions.</p></li><li><strong>Automate only after the workflow is reliable.</strong><p>The practice folder does not connect to your CRM. Confirm permissions and test any new connection separately.</p></li></ol></details>`;
}
const views = [briefing, demo, setup, draft, review, transfer];
// Keep each path's text in the tab only. Switching paths should never replace someone's draft.
const writing = new Map();
function changePath(mode) {
  if (!validPath(mode) || mode === state.mode) return;
  writing.set(state.mode, { draft: state.draft, reviewNotes: state.reviewNotes, checks: state.checks });
  Object.assign(state, writing.get(mode) || { draft: mode === 'review' ? sampleDraft : '', reviewNotes: '', checks: {} });
  state.mode = mode;
  const url = new URL(location.href);
  url.searchParams.set('path', mode);
  history.replaceState(null, '', url);
  save();
  render();
  document.querySelector(`[data-mode="${mode}"]`).focus({ preventScroll: true });
}
if (state.mode === 'review') state.draft = sampleDraft;
if (validPath(pathParam)) save();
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
let modalSource = 'crm';
function openSources(id = modalSource) {
  const source = sources.find(s => s.id === id) || sources[0]; modalSource = source.id;
  const dialog = document.querySelector('#source-dialog');
  dialog.innerHTML = `<div class="dialog-header"><div><span class="eyebrow">APPROVED PRACTICE MATERIAL</span><h2 id="source-dialog-title">${escape(source.title)}</h2></div><button class="icon-button" data-action="close-sources" title="Close sources" aria-label="Close sources">${icon('x')}</button></div><div class="source-dialog-grid"><nav aria-label="Source files">${sources.map(s => `<button data-action="source" data-source="${s.id}" ${s.id === source.id ? 'aria-current="true"' : ''}>${icon('file-text')}${escape(s.title)}</button>`).join('')}</nav><div class="source-content"><p class="source-version">${escape(source.version)} · ${escape(source.file)}</p><pre>${escape(source.content)}</pre></div></div><div class="dialog-footer">${state.mode === 'codex' ? codexDownload() : ''}${button('download-source', 'Download this file', 'download', 'secondary', `data-source="${source.id}"`)}${button('download-pack', 'Download five sources', 'folder-open')}</div>`;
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
  if (action === 'mode') changePath(el.dataset.mode);
  if (action === 'focus') {
    state.focus = el.dataset.focus;
    document.querySelectorAll('[data-focus]').forEach(b => b.setAttribute('aria-pressed', String(b === el)));
    document.querySelector('[data-prompt-preview="draft"]').textContent = promptText('draft');
  }
  if (action === 'load-file') document.querySelector('#brief-file').click();
  if (action === 'copy-prompt') copy(promptText(el.dataset.prompt));
  if (action === 'download-source') { const s = sources.find(s => s.id === el.dataset.source); download(s.file, s.content); }
  if (action === 'download-pack') { download('common-ground-approved-sources.zip', zipSync(Object.fromEntries(sources.map(s => [s.file, strToU8(s.content)]))), 'application/zip'); toast('Source pack downloaded: five fictional practice files.'); }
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
  if (event.target.id === 'draft-text') { state.draft = event.target.value; updateCount(); }
  if (event.target.id === 'review-notes') {
    state.reviewNotes = event.target.value;
    const preview = document.querySelector('[data-prompt-preview="revise"]');
    if (preview) preview.textContent = promptText('revise');
  }
  if (event.target.dataset.plan) state.plan[event.target.dataset.plan] = event.target.value;
});
document.addEventListener('change', async event => {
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
  Object.assign(state, { completed: [], mode: 'codex', focus: 'intake', draft: '', reviewNotes: '', checks: {}, answers: {}, submitted: false, plan: { task: '', sources: '', reviewer: '' } }); save(); document.querySelector('#reset-dialog').close(); render(true); toast('Practice reset.');
});
window.addEventListener('hashchange', () => render(true));
render();

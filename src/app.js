import { createIcons, ArrowRight, ArrowLeft, ArrowUpRight, Check, Copy, Download, FileText, FolderOpen, Play, ExternalLink, X, RotateCcw, Printer, CircleCheck, Building2, Users, Search, ClipboardCheck, ChevronRight, BookOpen, Info } from 'lucide';
import { zipSync, strToU8 } from 'fflate';
import { sources } from './sources.js';
import './style.css';

const icons = { ArrowRight, ArrowLeft, ArrowUpRight, Check, Copy, Download, FileText, FolderOpen, Play, ExternalLink, X, RotateCcw, Printer, CircleCheck, Building2, Users, Search, ClipboardCheck, ChevronRight, BookOpen, Info };
const base = import.meta.env.BASE_URL;
const storageKey = 'common-ground-learning-v1';
const steps = [
  { id: 'briefing', label: 'Meet the business', time: '2 min', title: 'One meeting. A better starting point.' },
  { id: 'demo', label: 'Watch the workflow', time: '1 min', title: 'See the information come together.' },
  { id: 'setup', label: 'Set up your project', time: '2 min', title: 'Give the project a clear job.' },
  { id: 'draft', label: 'Build the brief', time: '4 min', title: 'Prepare your first-session brief.' },
  { id: 'review', label: 'Check and revise', time: '5 min', title: 'A useful draft is a checked draft.' },
  { id: 'transfer', label: 'Choose the next step', time: '1 min', title: 'Start small. Keep what works.' },
];
let saved = {};
try { saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch { /* Private browsing may block storage. */ }
const state = {
  completed: Array.isArray(saved.completed) ? saved.completed.filter(id => steps.some(s => s.id === id)) : [],
  mode: saved.mode === 'review' ? 'review' : 'build',
  draft: '', reviewNotes: '', checks: {}, answers: {}, submitted: false,
  plan: { task: '', sources: '', reviewer: '' },
};
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const icon = name => `<i data-lucide="${name}" aria-hidden="true"></i>`;
const button = (action, label, symbol, style = 'secondary', extra = '') => `<button class="button ${style}" data-action="${action}" ${extra}>${symbol ? icon(symbol) : ''}${label}</button>`;
const sourceLink = (id, label) => `<button class="text-link" data-action="source" data-source="${id}">${escape(label || sources.find(s => s.id === id).title)}${icon('arrow-up-right')}</button>`;
const sourceList = () => `<div class="source-list">${sources.map((s, i) => `<button class="source-row" data-action="source" data-source="${s.id}"><span class="source-number">0${i + 1}</span><span>${escape(s.title)}<small>${escape(s.version)}</small></span>${icon('arrow-up-right')}</button>`).join('')}</div>`;
const prompts = {
  instructions: `Prepare a first-session brief for a new consultant using only the supplied approved sources. Keep it under 250 words.\n\nInclude:\n- Client context and assigned consultant.\n- Suggested questions, clearly labeled.\n- Approved resources and first-note requirements.\n- Missing or conflicting information under "Confirm with the manager."\n\nCite source filenames and dates or versions. Use approval status and effective versions to determine currency. Distinguish client-reported estimates from verified facts. Do not invent facts, URLs, credentials, procedures, or meeting outcomes. Do not write to a live CRM. Keep the brief as a draft for manager review.`,
  draft: `Using only the five approved files provided, prepare a one-page "know before you go" brief for consultant C-07's first meeting with Beacon IT Repair.\n\nInclude client context, four relevant suggested questions, approved resources to review, and first-note requirements. Follow the documented workflow: the coordinator assigns the client; the consultant reviews sources, meets the client, then submits the first note.\n\nCite filenames and source dates or versions. Include resource links only if they are supplied. Flag missing information, conflicting versions, and unverified estimates. Keep the brief under 250 words, and do not invent meeting outcomes.`,
  revise: `Revise the brief using the review notes below. Correct unsupported claims against the supplied sources. Keep missing facts under "Confirm with the manager." Retain source references and keep the brief under 250 words.\n\nReview notes:\n[Add the claims you checked, corrections needed, and questions for the manager.]`,
};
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
  return `<section class="prompt-block" aria-label="${title}"><div class="prompt-heading"><span>${icon('clipboard-check')}${title}</span>${button('copy-prompt', 'Copy prompt', 'copy', 'small', `data-prompt="${key}"`)}</div><pre>${escape(prompts[key])}</pre></section>`;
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
  try { await navigator.clipboard.writeText(text); toast('Copied. Ready to paste into ChatGPT.'); }
  catch {
    const area = document.createElement('textarea'); area.value = text; area.className = 'clipboard-fallback'; document.body.append(area); area.select();
    const ok = document.execCommand('copy'); area.remove(); toast(ok ? 'Copied to clipboard.' : 'Copy was blocked. Select the prompt text and copy it manually.');
  }
}
function briefing() {
  return `<p class="lead">Common Ground Consulting wants new consultants to arrive at their first client meeting knowing what to review, what to ask, and where the information came from.</p>
    <div class="intro-grid"><section><h2>Meet the team</h2><p>A 12-person regional business and technology consulting team within a roughly 150-person organization.</p><div class="team-metrics"><div><strong>2</strong><span>managers</span></div><div><strong>9</strong><span>consultants</span></div><div><strong>1</strong><span>intake coordinator</span></div></div><p>Guidance is scattered across shared documents, client records, and managers' knowledge. New hires get a different starting point depending on who trains them.</p></section>
    <a class="demo-preview" href="#demo" aria-label="Watch the 30-second workflow demo"><img src="${base}assets/demo-poster.png" alt="Preview of the simulated ChatGPT first-session brief"><span>${icon('play')} Watch the workflow <small>0:30</small></span></a></div>
    <section class="section"><div class="section-heading"><h2>One task within the bigger process</h2><span class="muted">Discovery findings, already provided</span></div><ol class="workflow"><li><span>01</span>Coordinator assigns the client</li><li class="current"><span>02 · YOUR FOCUS</span>Consultant reviews sources</li><li><span>03</span>Consultant meets the client</li><li><span>04</span>Consultant submits the first note</li></ol></section>
    <div class="callout"><h2>What you'll make</h2><p>A one-page, under-250-word brief for Beacon IT Repair: client context, suggested questions, approved resources, first-note requirements, and anything that needs confirmation.</p></div>
    <section class="section"><h2>Choose your practice path</h2><div class="path-options" role="group" aria-label="Practice path"><button data-action="mode" data-mode="build" aria-pressed="${state.mode === 'build'}"><strong>${icon('folder-open')} Build and review</strong><span>Use an approved ChatGPT account and the fictional source pack.</span></button><button data-action="mode" data-mode="review" aria-pressed="${state.mode === 'review'}"><strong>${icon('search')} Review only</strong><span>Check a prepared draft against the sources. No AI account needed.</span></button></div><p class="fine">Work in pairs, or take both roles yourself. All company details and source data in this activity are fictional.</p></section>`;
}
function demo() {
  return `<p class="lead">Bring approved guidance and a client record into one project. Then use clear instructions to prepare a brief you can check.</p>
    <figure class="video-figure"><video controls playsinline preload="metadata" poster="${base}assets/demo-poster.png" aria-label="Thirty-second simulated project setup demonstration"><source src="${base}assets/project-setup-demo.mp4" type="video/mp4"><track kind="descriptions" src="${base}assets/demo-descriptions.vtt" srclang="en" label="English descriptions">Your browser cannot play the video. Follow the written sequence below.</video><figcaption>Simulated workflow using fictional data. This exercise uses supplied files; no live Drive or Salesforce connection is required.</figcaption></figure>
    <section class="section"><h2>The sequence to notice</h2><ol class="numbered-list"><li><strong>Bring together the sources.</strong><p>Reusable onboarding guidance, a case-specific CRM extract, and manager expectations.</p></li><li><strong>Define the project's job.</strong><p>Prepare one brief using only approved information. Keep gaps and source references visible.</p></li><li><strong>Review before using it.</strong><p>A consultant checks the client facts; a manager confirms the process requirements.</p></li></ol><p class="fine">The video illustrates the workflow, not a tested live integration. Use the written setup steps for this file-based exercise; product screens may differ.</p></section>`;
}
function setup() {
  return `<p class="lead">Start with approved material and a bounded task. An onboarding assistant can come later; this pilot prepares one consultant for one meeting.</p>
    ${state.mode === 'review' ? '<div class="notice">You chose review-only practice. Explore the setup, then use the prepared draft in step 5. This path practices source review, not independent tool setup.</div>' : ''}
    <section class="section first"><div class="section-heading"><h2>1. Get the five approved sources</h2>${button('download-pack', 'Download source pack', 'download', 'secondary')}</div><p>Keep this pack together. Dates belong to the fictional training case; they are not live appointments.</p>${sourceList()}<p class="fine">The public files replace private Drive links. They contain no account credentials or live client information.</p></section>
    <section class="section"><h2>2. Create a project and add the files</h2><p>In ChatGPT, create a project named <strong>Consultant Onboarding Pilot</strong>. Add the five downloaded text files. The CRM snapshot is case-specific; the other four are reusable guidance.</p><div class="actions"><a class="button secondary" href="https://chatgpt.com/" target="_blank" rel="noopener">Open ChatGPT ${icon('external-link')}</a><a class="text-link" href="https://help.openai.com/en/articles/10169521-projects-in-chatgpt" target="_blank" rel="noopener">Current project guidance ${icon('arrow-up-right')}</a></div></section>
    <section class="section"><h2>3. Add the project instructions</h2><p>Open the project menu and its settings, then paste these into Instructions. Read them together and adapt the wording without removing the source and review requirements.</p>${promptBlock('instructions', 'Project instructions')}</section>
    <details class="help"><summary>Different product access?</summary><p>If Projects is unavailable but file uploads are approved, use a regular chat with the same instructions and files. If uploads or AI access are unavailable, use the review-only path. Never move confidential material into an unapproved account.</p></details><p class="fine">File uploads are snapshots. A project does not establish that information is current; check source versions and permissions yourself. Google Drive content added within a project is not synced in advance. Product guidance checked 11 December 2026.</p>`;
}
function draft() {
  return `<p class="lead">Use the prepared discovery findings to build a brief the new consultant can actually take into the meeting.</p>
    <div class="roles"><div><span class="eyebrow">PARTNER A</span><h2>Draft in ChatGPT</h2><p>Check the project instructions, run the prompt, and keep the output under 250 words.</p></div><div><span class="eyebrow">PARTNER B</span><h2>Keep the sources open</h2><p>Check dates and versions. Watch for assumptions, invented links, and estimates presented as facts.</p></div></div>
    ${promptBlock('draft', 'First-session brief prompt')}
    <div class="actions"><a class="button primary" href="https://chatgpt.com/" target="_blank" rel="noopener">Return to ChatGPT ${icon('external-link')}</a>${button('resources', 'View sources', 'folder-open')}</div>
    <section class="section"><h2>Your brief should answer</h2><ul class="clean-list"><li>What do we know about this client, and what is still uncertain?</li><li>Which questions will help the consultant prepare?</li><li>Which resources and first-note requirements apply?</li><li>Where did each important detail come from?</li></ul></section>
    <div class="notice"><strong>No AI access today?</strong><p>Use the deliberately flawed practice draft for source-checking and revision. It is not a model answer.</p>${button('sample', 'Use the practice draft', 'file-text')}</div>`;
}
function review() {
  return `<p class="lead">Swap roles. Spend three minutes checking the brief, then two minutes revising it. Download your work before leaving; writing is not saved between page loads.</p>
    <div class="section-heading"><h2>1. Check your draft</h2>${button('resources', 'Open sources', 'folder-open')}</div>
    <label class="field-label" for="draft-text">Paste your ChatGPT brief, or review the practice draft</label><textarea id="draft-text" rows="10" placeholder="Paste the draft here. Use only the fictional case data.">${escape(state.draft)}</textarea><div class="field-meta"><span id="word-count" aria-live="polite"></span>${button('sample', 'Load practice draft', 'file-text', 'small')}</div>
    <div class="review-grid"><div><h3>Check against the sources</h3><div class="checklist">${checklist.map(([id, label]) => `<label><input type="checkbox" data-check="${id}" ${state.checks[id] ? 'checked' : ''}><span>${label}</span></label>`).join('')}</div></div><div><label class="field-label" for="review-notes">What needs to change or be confirmed?</label><textarea id="review-notes" rows="8" placeholder="Name the claim, its source, and the correction or question.">${escape(state.reviewNotes)}</textarea><p class="fine">A checked box records your review. It is not automated validation or manager approval.</p></div></div>
    <section class="section"><h2>Optional: test your source judgment</h2><p>For extra practice after the timed activity, decide whether each statement is supported, needs correction, or is not in the sources.</p><form id="evidence-form"><div class="claims">${claims.map((claim, i) => `<fieldset class="claim"><legend><span>0${i + 1}</span>${escape(claim.text)}</legend><div class="choices">${[['supported','Supported'],['correction','Needs correction'],['missing','Not in sources']].map(([value,label]) => `<label><input type="radio" name="claim-${i}" value="${value}" ${state.answers[i] === value ? 'checked' : ''} required>${label}</label>`).join('')}</div>${state.submitted ? `<div class="claim-feedback ${state.answers[i] === claim.correct ? 'correct' : ''}"><strong>${state.answers[i] === claim.correct ? 'Correct.' : 'Recheck this claim.'}</strong> ${escape(claim.explanation)} ${sourceLink(claim.source)}</div>` : ''}</fieldset>`).join('')}</div><div class="actions">${button('check-answers', 'Check my reasoning', 'clipboard-check', 'secondary', 'type="submit"')}<span id="quiz-result" role="status">${state.submitted ? `${claims.filter((c,i) => c.correct === state.answers[i]).length} of 5 judgments correct. Review the source explanations above.` : ''}</span></div></form></section>
    <section class="section"><h2>2. Revise and keep your evidence</h2><p>Copy this prompt with your review notes, revise in ChatGPT, then replace the draft above with your checked version.</p>${promptBlock('revise', 'Revision prompt')}<p class="fine">Your notes are included when you copy this prompt. Check the revised output yourself; AI can introduce new errors during revision.</p>${button('export-work', 'Download brief and review notes', 'download', 'primary')}<p class="fine">The download remains marked draft for manager review. It does not submit anything to a CRM.</p></section>`;
}
function transfer() {
  return `<p class="lead">You have tested one preparation task. Before expanding it into a shared workflow or an agent, decide what is ready and what still needs a person's judgment.</p>
    <div class="callout"><h2>The takeaway</h2><p>Make the task specific, keep the sources visible, and check the result before anyone relies on it.</p></div>
    <section class="section"><h2>Make one small test plan</h2><label class="field-label" for="plan-task">One repeatable task</label><input id="plan-task" data-plan="task" value="${escape(state.plan.task)}" placeholder="For example, preparing a first client meeting"><label class="field-label" for="plan-sources">Approved sources and permission needed</label><textarea id="plan-sources" data-plan="sources" rows="3" placeholder="Which documents are current, and who is allowed to use them?">${escape(state.plan.sources)}</textarea><label class="field-label" for="plan-reviewer">Reviewer and observable success</label><textarea id="plan-reviewer" data-plan="reviewer" rows="3" placeholder="Who checks the result? What would show the task is working?">${escape(state.plan.reviewer)}</textarea><div class="actions">${button('export-plan', 'Download my test plan', 'download', 'primary')}</div><p class="fine">Keep client names and sensitive details out of this practice plan. Your writing stays in this tab and is not sent to a server.</p></section>
    <section class="section"><h2>Before you scale</h2><ol class="numbered-list"><li><strong>Test with a second case.</strong><p>Include a missing fact or conflicting document. Check whether the instructions still hold.</p></li><li><strong>Give someone review ownership.</strong><p>Agree who updates the sources, checks outputs, and handles exceptions.</p></li><li><strong>Automate only after the workflow is reliable.</strong><p>A shared project is not an autonomous agent. Any later retrieval or CRM action needs its own permissions and testing.</p></li></ol></section>`;
}
const views = [briefing, demo, setup, draft, review, transfer];
function render(focus = false) {
  const index = activeIndex(), step = steps[index];
  document.title = `${step.label} | Common Ground learning lab`;
  document.querySelector('#app').innerHTML = `<header class="app-header"><a class="brand" href="#briefing"><span class="brand-mark">${icon('book-open')}</span><span>Common Ground<small>Onboarding learning lab</small></span></a><div class="header-actions"><span class="duration">15-minute practice</span><button class="icon-button" title="Print this step" aria-label="Print this step" data-action="print">${icon('printer')}</button>${button('resources', 'Source pack', 'folder-open')}</div></header>
    <div class="app-layout"><aside class="sidebar"><p class="eyebrow">THE LEARNING PATH</p><nav aria-label="Lesson steps">${steps.map((s,i) => `<a href="#${s.id}" aria-label="Step ${i + 1}: ${s.label}" title="${s.label}" class="step-link ${i === index ? 'active' : ''}" ${i === index ? 'aria-current="step"' : ''}><span class="step-number">${state.completed.includes(s.id) ? icon('check') : String(i + 1).padStart(2,'0')}</span><span>${s.label}<small>${s.time}</small></span></a>`).join('')}</nav><div class="sidebar-bottom"><span id="progress-label">${state.completed.length} of 6 steps reviewed</span><progress value="${state.completed.length}" max="6" aria-labelledby="progress-label"></progress><p>One brief.<br>Approved sources.<br>Human judgment.</p><button class="text-link muted" data-action="reset">${icon('rotate-ccw')} Reset practice</button></div></aside>
    <main id="main"><div class="lesson-heading"><p class="eyebrow">STEP ${String(index + 1).padStart(2,'0')} <span>/ ${step.time}</span></p><h1 tabindex="-1">${step.title}</h1></div>${views[index]()}<div class="step-footer"><label class="completion-check"><input id="complete-step" type="checkbox" ${state.completed.includes(step.id) ? 'checked' : ''}><span>I've worked through this step</span></label><div class="actions">${index > 0 ? `<a class="button secondary" href="#${steps[index-1].id}">${icon('arrow-left')} Back</a>` : ''}${index < 5 ? `<a class="button primary" href="#${steps[index+1].id}">Next: ${steps[index+1].label} ${icon('arrow-right')}</a>` : `<a class="button secondary" href="#briefing">Back to the start ${icon('arrow-right')}</a>`}</div></div><footer class="page-footer"><span>A learning activity by Sarah Forrest.</span><span>Fictional case. Independent teaching supplement.</span></footer></main></div>`;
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
  dialog.innerHTML = `<div class="dialog-header"><div><span class="eyebrow">APPROVED PRACTICE MATERIAL</span><h2 id="source-dialog-title">${escape(source.title)}</h2></div><button class="icon-button" data-action="close-sources" title="Close sources" aria-label="Close sources">${icon('x')}</button></div><div class="source-dialog-grid"><nav aria-label="Source files">${sources.map(s => `<button data-action="source" data-source="${s.id}" ${s.id === source.id ? 'aria-current="true"' : ''}>${icon('file-text')}${escape(s.title)}</button>`).join('')}</nav><div class="source-content"><p class="source-version">${escape(source.version)} · ${escape(source.file)}</p><pre>${escape(source.content)}</pre></div></div><div class="dialog-footer">${button('download-source', 'Download this file', 'download', 'secondary', `data-source="${source.id}"`)}${button('download-pack', 'Download all five files', 'folder-open')}</div>`;
  paintIcons();
  if (!dialog.open) dialog.showModal();
}
function setRoute(id) { if (location.hash === `#${id}`) render(); else location.hash = id; }
document.addEventListener('click', event => {
  const el = event.target.closest('[data-action]'); if (!el) return;
  const action = el.dataset.action;
  if (action === 'source') openSources(el.dataset.source);
  if (action === 'resources') openSources();
  if (action === 'close-sources') document.querySelector('#source-dialog').close();
  if (action === 'mode') { state.mode = el.dataset.mode; save(); render(); }
  if (action === 'copy-prompt') {
    let text = prompts[el.dataset.prompt];
    if (el.dataset.prompt === 'revise' && state.reviewNotes.trim()) text = text.replace('[Add the claims you checked, corrections needed, and questions for the manager.]', state.reviewNotes.trim());
    copy(text);
  }
  if (action === 'download-source') { const s = sources.find(s => s.id === el.dataset.source); download(s.file, s.content); }
  if (action === 'download-pack') { download('common-ground-approved-sources.zip', zipSync(Object.fromEntries(sources.map(s => [s.file, strToU8(s.content)]))), 'application/zip'); toast('Source pack downloaded: five fictional practice files.'); }
  if (action === 'sample') {
    if (state.draft.trim() && state.draft !== sampleDraft && !window.confirm('Replace the writing in this tab with the practice draft? Download your work first.')) return;
    state.draft = sampleDraft; state.checks = {}; setRoute('review'); toast('Practice draft loaded. Find and correct the deliberate errors.');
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
  if (event.target.id === 'review-notes') state.reviewNotes = event.target.value;
  if (event.target.dataset.plan) state.plan[event.target.dataset.plan] = event.target.value;
});
document.addEventListener('change', event => {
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
  Object.assign(state, { completed: [], mode: 'build', draft: '', reviewNotes: '', checks: {}, answers: {}, submitted: false, plan: { task: '', sources: '', reviewer: '' } }); save(); document.querySelector('#reset-dialog').close(); setRoute('briefing'); toast('Practice reset.');
});
window.addEventListener('hashchange', () => render(true));
render();

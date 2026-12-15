import { createIcons, ArrowRight, ArrowLeft, ArrowUpRight, Check, Copy, Download, FileText, FolderOpen, Play, ExternalLink, X, RotateCcw, Printer, Search, ClipboardCheck, BookOpen, MessagesSquare, Folder, FileUp, ChevronDown } from 'lucide';
import { briefPath, draftPrompt, focuses, instructions, opener, projectFile, projectInstructions, projectName, revisionPrompt } from './lesson.js';
import { zipSync, strToU8 } from 'fflate';
import { sources } from './sources.js';
import './style.css';

const icons = { ArrowRight, ArrowLeft, ArrowUpRight, Check, Copy, Download, FileText, FolderOpen, Play, ExternalLink, X, RotateCcw, Printer, Search, ClipboardCheck, BookOpen, MessagesSquare, Folder, FileUp, ChevronDown };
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
  { id: 'demo', label: 'Watch the demo', time: '1 min', title: 'What stays the same for every hire?' },
  { id: 'setup', label: 'Build the resource', time: '2 min', title: 'Set up a ChatGPT project' },
  { id: 'draft', label: 'Test with a brief', time: '4 min', title: 'Test the resource with Beacon IT Repair' },
  { id: 'review', label: 'Check and revise', time: '5 min', title: 'What can a new hire do on their own?' },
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
      if (state.mode === 'chat') return [projectInstructions(state.rule), 'Approved fictional sources (reference only):', caseFiles, opener].join('\n\n');
      if (state.mode === 'codex' && state.rule.trim()) return `Additional manager guidance: ${state.rule.trim()}\n\n${opener}`;
      return opener;
    case 'draft': return draftPrompt(state.mode, state.focus);
    case 'revise': return revisionPrompt(state.mode, state.reviewNotes);
  }
}
function ruleField(label) {
  return `<div class="manager-guidance"><label class="field-label" for="manager-rule">${label}</label>
    <input id="manager-rule" maxlength="240" value="${escape(state.rule)}" placeholder="Example: If a link is missing, say who can provide it."></div>`;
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
const sampleDraft = `DRAFT FOR REVIEW - contains deliberate errors\n\nBeacon IT Repair has six staff and handles a verified 40 work orders each week. Consultant C-07 is preparing for the first client meeting. The business wants more consistent front-desk-to-technician handoffs.\n\nSuggested questions\n- Where does information go missing between the front desk and technicians?\n- Which ticket details do technicians need before diagnostics?\n- How could the team measure a small improvement?\n\nPreparation and next steps\nReview the CRM snapshot, onboarding procedure, and Session Question Bank. Recommend implementing a new ticketing platform. Submit the first session note within five business days.\n\nConfirm with the manager\nThe meeting link and ticketing platform name are not supplied.\n\nSources: 01-crm-snapshot.txt; 02-onboarding-sop.txt; 05-session-question-bank.txt.`;
const claims = [
  { text: 'Beacon has eight staff.', correct: 'supported', source: 'crm', explanation: 'The 30 November correction supersedes the earlier six-person count.' },
  { text: 'Forty work orders per week is a verified baseline.', correct: 'correction', source: 'crm', explanation: 'This is the owner\'s estimate, not an independently verified baseline. Label it as an estimate.' },
  { text: 'The first session note is due within five business days.', correct: 'correction', source: 'sop', explanation: 'Current SOP v2.0 requires the note by the end of the next business day, with manager review.' },
  { text: 'The client uses ServiceNow to manage tickets.', correct: 'missing', source: 'crm', explanation: 'The ticketing platform is not named. Ask for confirmation; do not infer it.' },
  { text: 'The intake coordinator assigns the consultant.', correct: 'supported', source: 'sop', explanation: 'The current procedure assigns this responsibility to the intake coordinator.' },
];
const checklist = [
  ['independent', 'I can explain what to review, what to ask and who to contact without another walkthrough.'],
  ['facts', 'Client facts match the current CRM record.'],
  ['estimates', 'Estimates and suggested questions are clearly labeled.'],
  ['sources', 'References point to supplied files, not invented links.'],
  ['procedure', 'First-note timing and manager review match the current SOP.'],
  ['gaps', 'Missing information stays visible for a human to resolve.'],
];
function promptBlock(key, title) {
  const bundled = key === 'opener' && state.mode === 'chat';
  const preview = `<pre data-prompt-preview="${key}">${escape(promptText(key))}</pre>`;
  return `<section class="prompt-block" aria-label="${title}"><div class="prompt-heading"><span>${icon('clipboard-check')}${title}</span>${button('copy-prompt', bundled ? 'Copy prompt + sources' : 'Copy prompt', 'copy', 'small', `data-prompt="${key}"`)}</div>
    ${bundled ? `<p>${escape(opener)}</p><details><summary>Preview the instructions and five sources</summary>${preview}</details>` : preview}</section>`;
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
    chatgpt: 'Build a ChatGPT project with your team’s guidance. Test it by preparing a one-page brief for a new consultant’s first meeting with Beacon IT Repair.',
    chat: 'Write instructions a new consultant can reuse. Test them in one ChatGPT conversation with the Beacon IT Repair case. No files to upload.',
    review: 'Use a sample first-session brief to find gaps in the guidance. Write one instruction that would help the next hire avoid the same problem.',
    codex: 'Test the onboarding instructions in a local Codex folder. Check the resulting brief and improve one instruction for the next hire.',
  };
  const reviewing = state.mode === 'review';
  return `<p class="lead">You manage a consulting team at Common Ground. What’s one thing you find yourself explaining to every new hire?</p>
    <section class="start-band">
      <div><h2>${state.mode === 'codex' ? 'Optional Codex exercise' : 'Your task'}</h2><p>${intro[state.mode]}</p></div>
      <div class="start-actions">${reviewing
        ? `<a class="button primary" href="#draft">${icon('file-text')}Read the sample brief</a>`
        : `<a class="button primary" href="#demo" data-action="watch">${icon('play')}Watch the demo</a>${switchTo('review', 'Practice without an account', 'draft')}`}</div>
    </section>
    <div class="intro-grid">
      <section><h2>Meet Common Ground</h2>
        <p>Two managers, nine consultants and an intake coordinator make up this regional team at a 150-person consulting firm.</p>
        <p>New hires get different advice depending on who trains them. Some guidance lives in shared files. The rest comes up in conversations that managers repeat with every hire.</p>
        <p class="case-note">Fictional case · Work in pairs or on your own</p>
      </section>
      <a class="demo-preview" href="#demo" data-action="watch" aria-label="Watch the 30-second simulated ChatGPT demo"><img src="${base}assets/demo-poster.png" alt="Example first-session brief in a simulated ChatGPT project"><span>${icon('play')} From sources to brief <small>0:30</small></span></a>
    </div>
    <section class="section"><div class="section-heading"><h2>Where new hires need guidance</h2><span class="muted">From the manager discovery call</span></div>
      <ol class="workflow"><li><span>01</span>Coordinator assigns a client</li><li class="current"><span>02 · YOUR FOCUS</span>New consultant prepares for the meeting</li><li><span>03</span>Consultant meets the client</li><li><span>04</span>Consultant submits the first note</li></ol>
      <p class="outcome">The test: can a new consultant use the brief to decide what to review, what to ask and when to get help without another walkthrough?</p>
    </section>`;
}
function demo() {
  return `<p class="lead">Watch for one instruction you’d keep for every new consultant and one detail you’d change for a different client.</p>
    <figure class="video-figure"><video controls playsinline preload="metadata" poster="${base}assets/demo-poster.png" aria-label="Thirty-second simulated project setup demonstration"><source src="${base}assets/project-setup-demo.mp4" type="video/mp4"><track kind="descriptions" src="${base}assets/demo-descriptions.vtt" srclang="en" label="English descriptions">Your browser cannot play the video. Follow the written sequence below.</video><figcaption>Simulated ChatGPT example · Our practice files stand in for Drive and Salesforce. No live connections are needed.</figcaption></figure>
    <section class="section"><h2>What belongs in the resource?</h2>
      <p><strong>Keep:</strong> the ${sourceLink('sop', 'onboarding procedure')}, note template, ${sourceLink('questions')} and written guidance from the manager.</p>
      <p><strong>For this test only:</strong> Beacon’s ${sourceLink('crm', 'client record')}, resource index and first-session brief.</p>
    </section>`;
}
function setup() {
  const codex = state.mode === 'codex';
  const reviewOnly = state.mode === 'review';
  const managerLine = ruleField('What should every new consultant do? Write one instruction without client details.');
  const fileSection = `<div class="section-heading"><h2>Five approved sources</h2>${button('download-pack', 'Download sources only', 'download')}</div>
    <p>Files 02, 03 and 05 guide every consultant. Files 01 and 04 are specific to Beacon.</p>${sourceList()}`;
  if (reviewOnly) return `<p class="lead">Think of one step new hires often miss. Write it down, then check whether the sample brief helps them follow it.</p>
    ${managerLine}<section class="section">${fileSection}</section>`;
  if (state.mode === 'chat') return `<p class="lead">Use one chat to try the instructions before setting up a project. Step 4 combines your guidance and five fictional sources in one prompt.</p>
    ${managerLine}
    <div class="actions">${chatGPTLink}<a class="button primary" href="#draft">Go to the first prompt ${icon('arrow-right')}</a></div>
    <details class="help"><summary>Preview the five sources</summary>${sourceList()}</details>
    <p>${switchTo('review', 'No account? Review a sample brief instead.', 'draft')}</p>`;
  if (!codex) return `<p class="lead">Your project brings the team’s files and your guidance together. The brief will test whether a new hire can use them. ${switchTo('chat', 'No project access? Use a single chat.')}</p>
    <section><div class="section-heading"><h2>1. Separate team guidance from client details</h2>${button('download-pack', 'Download five sources', 'download', 'primary')}</div>
      <p>Unzip the pack. Keep the procedure, note template and question bank (02, 03, 05) for future hires. The client record and index (01, 04) belong to this test only.</p>
      <details class="help"><summary>Preview the five files</summary>${sourceList()}</details></section>
    <section class="section"><h2>2. Create a project in ChatGPT</h2>
      <p>Choose <strong>New project</strong> and name it <strong>Consultant Onboarding Pilot</strong>. Add the three team files, then the two fictional Beacon files for this test.</p>
      <div class="actions">${chatGPTLink}<a class="text-link" href="https://help.openai.com/en/articles/10169521-projects-in-chatgpt" target="_blank" rel="noopener">Project guide ${icon('external-link')}</a></div></section>
    <section class="section"><h2>3. Write down what you usually explain</h2><p>Add a line below, then copy the updated instructions into <strong>Project settings</strong> under <strong>Instructions</strong> and save.</p>
      ${managerLine}${promptBlock('instructions', 'Reusable project instructions')}</section>`;
  return `<p class="lead">The folder includes instructions, five practice files and a blank brief. Add a tip below to include in the first test prompt.</p>
    ${managerLine}
    <div class="setup-layout">
      <section><h2>1. Download and unzip</h2><p>Extract the ZIP. Open the folder named <strong>${projectName}</strong> and read <strong>Start Here.txt</strong>.</p>
        ${codexDownload()}
        <h2>2. Open the whole folder</h2><p>In the desktop app, open the folder that contains <strong>AGENTS.md</strong>. Choose Codex and start a new local chat in that folder.</p>
        <p>${switchTo('chatgpt', 'Use the ChatGPT project instead')}</p>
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
    <div class="callout"><h2>3. Start the conversation</h2><p>Codex reads <a href="https://learn.chatgpt.com/docs/agent-configuration/agents-md" target="_blank" rel="noopener">AGENTS.md</a> for guidance. <a href="#draft">Copy the first prompt</a> into that chat and wait for a fact, a gap and a question.</p></div>
    <details class="help"><summary>Preview the assistant’s role</summary><pre>${escape(instructions)}</pre></details>
    <details class="help"><summary>Browse the five sources in the ZIP</summary>${fileSection}</details>`;
}
function draft() {
  if (state.mode === 'review') return `<p class="lead">Read this sample as a new hire. Could you prepare without calling your manager? Look for a mistake and a missing instruction.</p>
    <section class="prompt-block"><div class="prompt-heading"><span>${icon('file-text')}Practice draft</span>${button('resources','Check sources','folder-open','small')}</div><pre>${escape(sampleDraft)}</pre></section>
    <div class="actions"><a class="button primary" href="#review">${icon('file-text')}Edit the practice draft</a></div>
    <p class="fine">You’ll correct the draft directly in step 5. No sign-in or file upload required.</p>`;
  const chatContext = { codex: 'the Codex project folder', chatgpt: 'your ChatGPT project', chat: 'a new ChatGPT chat' }[state.mode];
  return `<p class="lead">Test your instructions with a one-page first-session brief. Start in ${chatContext} and keep both prompts in the same conversation. ${state.mode === 'chat' ? 'The first includes all five sources.' : ''}</p>
    <div class="roles"><div><span class="eyebrow">PARTNER A · CONSULTANT</span><h2>Try the resource</h2><p>Ask for a starting point. What can you confirm before you meet the client?</p></div><div><span class="eyebrow">PARTNER B · MANAGER</span><h2>Check the guidance</h2><p>Choose a meeting focus. Check the reply against the ${sourceLink('crm', 'CRM snapshot')} and the instruction you added.</p></div></div>
    ${promptBlock('opener','1. Start the Beacon case')}
    <section><h2>2. Choose what to explore</h2><p>Wait for the assistant’s question. Decide which part of the handoff to discuss first.</p>
      <div class="focus-options" role="group" aria-label="Meeting focus">${Object.entries(focuses).map(([key,label])=>`<button data-action="focus" data-focus="${key}" aria-pressed="${state.focus === key}">${label}</button>`).join('')}</div>
      ${promptBlock('draft', '3. Request the first-session brief')}</section>
    <p>${state.mode === 'codex' ? `Open <strong>${briefPath}</strong> in the extracted folder. If Codex couldn’t save it, copy the text from chat instead.` : 'Copy the draft from ChatGPT. You’ll check it against the sources in the next step.'}</p>
    <div class="actions">${button('resources', 'View sources', 'folder-open')}${state.mode !== 'codex' ? chatGPTLink : ''}</div>`;
}
function review() {
  const reviewing = state.mode === 'review';
  const codex = state.mode === 'codex';
  const revise = reviewing ? `<p>Correct the sample above. Explain one change, then name an instruction that could prevent the same mistake for another hire.</p>`
    : `<p>Send your notes with this prompt in the same ${chatName()} chat. Check the correction. Keep the suggested change to the instructions separate from the brief.</p>
      ${promptBlock('revise', 'Revision prompt')}
      <p>${codex ? 'Reopen the saved file in Working Documents. Load the revised file here or paste its contents over the first draft.' : 'Paste the revised draft over the first version above.'} Review it once more before downloading.</p>`;
  return `<p class="lead">Swap roles. Using only the brief, what would you ask first? Where would you still need help? Take three minutes to check and two to revise.</p>
    <div class="start-band">
      <div><h2>Six staff or eight?</h2><p>Compare the two November entries. Which headcount belongs in the brief, and why?</p></div>
      ${button('source', 'Open CRM record', 'file-text', 'secondary', 'data-source="crm"')}
    </div>
    <div class="section-heading"><h2>1. Check the brief</h2>${button('resources', 'Open sources', 'folder-open')}</div>
    ${codex ? `<div class="import-row"><button class="button secondary" data-action="load-file">${icon('file-up')}Load brief from folder</button><input type="file" accept=".md,.txt" hidden id="brief-file"><span>Choose First-Session Brief.md from Working Documents. The file stays on this device.</span></div>` : ''}
    <label class="field-label" for="draft-text">${reviewing ? 'Practice draft · edit the errors directly' : codex ? 'Your brief · or paste it here' : 'Paste the brief from ChatGPT'}</label>
    <textarea id="draft-text" rows="10" placeholder="Use only the fictional case data.">${escape(state.draft)}</textarea>
    <div class="field-meta"><span id="word-count" aria-live="polite"></span>${reviewing ? button('sample', 'Restore practice draft', 'file-text', 'small') : '<span>Download before reloading this page.</span>'}</div>
    <div class="review-grid"><div><h3>Check against the sources</h3><div class="checklist">${checklist.map(([id, label]) => `<label><input type="checkbox" data-check="${id}" ${state.checks[id] ? 'checked' : ''}><span>${label}</span></label>`).join('')}</div></div><div><label class="field-label" for="review-notes">What needs correcting or explaining?</label><textarea id="review-notes" rows="8" placeholder="Name the claim, its source, and the correction or question.">${escape(state.reviewNotes)}</textarea><p class="fine">A checked box records your review. It is not automated validation or manager approval.</p></div></div>
    <section class="section"><h2>2. Revise the brief</h2>${revise}
      ${button('export-work', 'Download brief and review notes', 'download', 'primary')}
      <p class="fine">This downloads a copy of the text above for manager review. The site does not sync with your folder or submit to a CRM.</p>
    </section>
    <details class="help quiz" ${state.submitted ? 'open' : ''}><summary>Extra practice: check five claims</summary><p>For each statement, decide whether it is supported, needs correction, or is missing from the sources.</p><form id="evidence-form"><div class="claims">${claims.map((claim, i) => `<fieldset class="claim"><legend><span>0${i + 1}</span>${escape(claim.text)}</legend><div class="choices">${[['supported','Supported'],['correction','Needs correction'],['missing','Not in sources']].map(([value,label]) => `<label><input type="radio" name="claim-${i}" value="${value}" ${state.answers[i] === value ? 'checked' : ''} required>${label}</label>`).join('')}</div>${state.submitted ? `<div class="claim-feedback ${state.answers[i] === claim.correct ? 'correct' : ''}"><strong>${state.answers[i] === claim.correct ? 'Correct.' : 'Recheck this claim.'}</strong> ${escape(claim.explanation)} ${sourceLink(claim.source)}</div>` : ''}</fieldset>`).join('')}</div><div class="actions">${button('check-answers', 'Check my reasoning', 'clipboard-check', 'secondary', 'type="submit"')}<span id="quiz-result" role="status">${state.submitted ? `${claims.filter((c,i) => c.correct === state.answers[i]).length} of 5 judgments correct. Review the source explanations above.` : ''}</span></div></form></details>`;
}
function transfer() {
  return `<p class="lead">The Beacon brief tested your onboarding resource. Where did the new consultant still need help? Turn that moment into one instruction any new hire can follow.</p>
    <div class="callout"><h2>Keep the guidance, not the client details</h2>
      <p>For the next case, start with the team files and your revised instructions. Leave out Beacon’s record, index, chat and brief.</p>
      ${ruleField('Revise your instruction without naming a client.')}
      <div class="actions">${button('export-instructions', 'Download instructions', 'download', 'primary')}${button('copy-prompt', 'Copy instructions', 'copy', 'secondary', 'data-prompt="instructions"')}</div>
      <p class="fine">${state.mode === 'chatgpt' ? 'Save the revised instructions in Project settings. ' : ''}Who should review them before another hire uses them?</p>
    </div>
    <section class="section"><h2>Plan your next test</h2><label class="field-label" for="plan-task">One repeatable task</label><input id="plan-task" data-plan="task" value="${escape(state.plan.task)}" placeholder="For example, preparing a first client meeting"><label class="field-label" for="plan-sources">Approved sources and permission needed</label><textarea id="plan-sources" data-plan="sources" rows="3" placeholder="Which documents are current, and who is allowed to use them?">${escape(state.plan.sources)}</textarea><label class="field-label" for="plan-reviewer">Reviewer and observable success</label><textarea id="plan-reviewer" data-plan="reviewer" rows="3" placeholder="Who will check the result? Did the new hire need fewer explanations?">${escape(state.plan.reviewer)}</textarea><div class="actions">${button('export-plan', 'Download my test plan', 'download', 'primary')}</div><p class="fine">Keep client names and sensitive details out of this practice plan. Your writing stays in this tab and is not sent to a server.</p></section>
    <details class="help"><summary>Before using the assistant with another team</summary><ol class="numbered-list"><li><strong>Test with a second case.</strong><p>Include a missing fact or conflicting document. Check whether the instructions still hold.</p></li><li><strong>Give someone review ownership.</strong><p>Agree who updates the sources, checks outputs, and handles exceptions.</p></li><li><strong>Automate only after the workflow is reliable.</strong><p>The practice folder does not connect to your CRM. Confirm permissions and test any new connection separately.</p></li></ol></details>
    ${state.mode !== 'codex' ? `<section class="section"><h2>Optional: try the same case in Codex</h2><p>Use the same five sources in a local folder and have Codex save the brief for review.</p>${switchTo('codex', 'Set up the Codex exercise', 'setup')}</section>` : ''}`;
}
const views = [briefing, demo, setup, draft, review, transfer];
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
  if (action === 'watch' && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    history.pushState(null, '', '#demo');
    render(true);
    const video = document.querySelector('video');
    video.play().catch(() => video.focus());
  }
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

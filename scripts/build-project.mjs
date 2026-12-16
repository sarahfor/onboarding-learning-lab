import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { strToU8, zipSync } from 'fflate';
import { sources } from '../src/sources.js';
import { briefPath, draftPrompt, instructions, opener, projectFile, projectName, revisionPrompt } from '../src/lesson.js';

const files = {};
function add(relativePath, content) {
  files[`${projectName}/${relativePath}`] = strToU8(content.trimEnd() + '\n');
}

const locations = [];
for (const source of sources) {
  const content = await readFile(new URL(`../public/resources/${source.file}`, import.meta.url), 'utf8');
  if (content.trim() !== source.content.trim()) throw new Error(`Site and download differ: ${source.file}`);
  const path = `${source.id === 'crm' ? 'Client Records' : 'Approved Resources'}/${source.file}`;
  add(path, content);
  locations.push(`- ${path}`);
}

add('AGENTS.md', `# Consultant onboarding practice

${instructions}

## Approved evidence

Read these exact five files before answering the first question. Use only local files in this folder. If a source is unavailable, say which one is missing, pause and ask the learner to restore it. Do not treat the template, chat, learner notes or this file as client evidence.

${locations.join('\n')}

## Working agreement

- Keep the first reply brief. Do not write any file on that turn. Do not offer to install software or request access to other systems.
- The learner chooses the focus. Use that choice to adapt the questions, not to invent a diagnosis or a decision the client made.
- For policy, use approval status and effective version. For client facts, check dated corrections in the CRM snapshot. Flag any unresolved conflict. Never infer a meeting outcome or complete the post-session note.
- Only write to "${briefPath}", after the learner explicitly requests a draft or revision. Keep the headings, remove the placeholders and show the brief in chat. If the file already contains work, ask before replacing it unless the learner has requested a revision of that work.
- If you cannot save the file, say so and give the learner the draft in chat. Do not claim a successful write without checking it.
- After a draft, ask the learner to check a claim against its source. On revision, explain what changed separately from the brief. Never edit the sources, this file or the start guide.`);

add(briefPath, `# First-session brief

Draft for manager review | Fictional practice case

## Client context
[Meeting objective, current headcount and the client’s challenge.]

## Suggested questions
[Four open questions with their question-bank categories.]

## Resources and first note
[Up to two relevant links from Useful Resources, each with its original URL and why it helps. Omit unrelated links. Include the note deadline and reviewer.]

## Confirm with the manager
[Open questions, missing access and unresolved conflicts.]

## Sources
[Filenames and dates or versions. Only use links if supplied.]`);

add('Start Here.txt', `COMMON GROUND CONSULTING | ONBOARDING PRACTICE

Your goal: test whether reusable onboarding instructions help a new consultant prepare independently. The Beacon IT Repair brief is the test. The case is fictional. Useful Resources contains real public links. Do not add real client information.

1. Open the extracted "${projectName}" folder in Codex. Select the folder that contains AGENTS.md, not a subfolder. Start a new local chat there. Codex access is required; the ZIP contains instructions and practice files, not an app. No scripts, live connections or credentials are needed.

2. Send this message and wait for a question:

${opener}

3. Choose your focus. Adapt the first sentence below if you prefer the intake checklist. Send it in the same chat:

${draftPrompt('codex', 'intake')}

4. Open the draft and compare it with the original files. Check the headcount, missing access, note deadline and reviewer. For each client link, check the original URL and explain why it fits. What still needs a person to confirm?

5. Replace the bracketed line with your own feedback. Send this in the same chat:

${revisionPrompt('codex', '')}

6. Reopen the draft. Could the new hire prepare without another walkthrough? In Step 6 on the site, improve one instruction and download the instructions separately. Reuse the team files (02–05), including Useful Resources. For a different practice case, start with a clean folder and add only that client's CRM snapshot (01). The browser and local folder do not sync.

Learning site: https://sarahfor.github.io/onboarding-learning-lab/?path=codex#draft`);

const output = new URL('../public/downloads/', import.meta.url);
await mkdir(output, { recursive: true });
// Stable timestamps keep a rebuild of unchanged content byte-for-byte identical.
await writeFile(new URL(projectFile, output), zipSync(files, { level: 9, mtime: new Date(2026, 11, 2) }));

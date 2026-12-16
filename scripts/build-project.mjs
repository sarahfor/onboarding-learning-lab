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
  const path = `${source.id === 'crm' ? 'Client Records' : 'Useful Resources'}/${source.file}`;
  add(path, content);
  locations.push(`- ${path}`);
}

add('AGENTS.md', `# Consultant onboarding practice

${instructions}

## Practice files

Read these exact five files before answering the first question. Use only local files in this folder. If a source is unavailable, say which one is missing, pause and ask the learner to restore it. Do not treat the template, chat, learner notes or this file as client evidence.

${locations.join('\n')}

## Working agreement

- Keep the first reply brief. Do not write any file on that turn. Do not offer to install software or request access to other systems.
- The learner chooses the focus. Use that choice to adapt the questions, not to invent a diagnosis or a decision the client made.
- For policy, use the current procedure and its effective date. For client facts, check dated corrections in the CRM snapshot. Flag any unresolved conflict. Never infer a meeting outcome or complete the post-session note.
- Only write to "${briefPath}", after the learner explicitly requests a draft or revision. Use the template headings where applicable. Remove placeholders. Show the brief in chat. A request for a draft is not confirmation of the headcount. If the file already contains work, ask before replacing it unless the learner has requested a revision of that work.
- If you cannot save the file, say so and give the learner the draft in chat. Do not claim a successful write without checking it.
- Keep feedback questions in chat, outside the saved brief. Ask the learner to verify the headcount against its source. On revision, explain what changed separately from the brief. Never edit the sources, this file or the start guide.`);

add(briefPath, `# First-session brief

Fictional practice case

## Client Context
[Meeting objective and client challenge. Add a headcount only after confirmation.]

## Suggested Questions
[Four open questions with their question-bank categories.]

## Useful Resources
[Up to two relevant links from Useful Resources, each with its original URL and why it helps. Omit unrelated links.]

## First-Session Note
[What to record after the meeting and when it is due.]

## Requires Review
[Cite the differing values and dates. List missing meeting access separately.]

## Sources
[Filenames and dates or versions. Only use links if supplied.]`);

add('Start Here.txt', `COMMON GROUND CONSULTING | ONBOARDING PRACTICE

Your goal: test whether reusable onboarding instructions help a new consultant prepare independently. The Beacon IT Repair brief is the test. The case is fictional. Useful Resources contains real public links. Do not add real client information.

1. Open the extracted "${projectName}" folder in Codex. Select the folder that contains AGENTS.md, not a subfolder. Start a new local chat there. Codex access is required; the ZIP contains instructions and practice files, not an app. No scripts, live connections or credentials are needed.

2. Send this message and wait for a question:

${opener}

3. Choose your focus. Adapt the first sentence below if you prefer the intake checklist. Send it in the same chat:

${draftPrompt('codex', 'intake')}

4. Open the brief and the CRM snapshot. Review each section. What would you change? Compare both staffing entries under "Requires Review". Which entry explicitly corrects the other? Check that no count appears as fact yet.

5. Only after checking the source, send this confirmation in the same chat if it matches your finding:

${revisionPrompt('codex')}

Reopen the brief. Check the count and dated citation, confirm the headcount flag is gone and the missing link is still open. Everything else should be unchanged. Reuse team files 02–05 with the next client in a clean folder. The browser and local folder do not sync.

Learning site: https://sarahfor.github.io/onboarding-learning-lab/?path=codex#draft`);

const output = new URL('../public/downloads/', import.meta.url);
await mkdir(output, { recursive: true });
// Stable timestamps keep a rebuild of unchanged content byte-for-byte identical.
await writeFile(new URL(projectFile, output), zipSync(files, { level: 9, mtime: new Date(2026, 11, 2) }));

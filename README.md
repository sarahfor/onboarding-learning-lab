# Common Ground Onboarding Learning Lab

A learner-facing companion to Sarah Forrest's 15-minute consultant-onboarding activity. Build reusable guidance, then test it with a fictional first-session brief. This is an independent teaching supplement, not an official OpenAI product or course.

## Use

For local practice, open `index.html` directly. It opens the built lesson in `docs/` without a server. Run `pnpm build` after editing the source to refresh that copy.

Choose a path on the [learning site](https://sarahfor.github.io/onboarding-learning-lab/):

- [ChatGPT project](https://sarahfor.github.io/onboarding-learning-lab/?path=chatgpt#setup) (default): unzip the source pack, add the five text files to a project and adapt the instructions.
- [Single ChatGPT chat](https://sarahfor.github.io/onboarding-learning-lab/?path=chat#setup): copy the first prompt with all five practice sources into a fresh chat. No project or upload needed.
- [No account](https://sarahfor.github.io/onboarding-learning-lab/?path=review#review): check a prepared brief, verify the employee count and review a sample email.
- [Optional Codex extension](https://sarahfor.github.io/onboarding-learning-lab/?path=codex#setup): extract the [prepared project](https://sarahfor.github.io/onboarding-learning-lab/downloads/common-ground-codex.zip), read Start Here.txt, and open the folder containing AGENTS.md in Codex.

Keep the client record (01) separate from the four team files (02–05). In Step 3, save the reusable instructions, choose a meeting focus and draft the brief. In Step 4, check the client context, suggested questions, useful links and note requirements. Verify the owner's correction to 8 employees, update the dated citation and remove “Requires Review.” The site uses the learner's confirmation for external edits and updates the practice sample directly in no-account mode.

Step 5 uses the client email in 05-templates.txt, alongside the first-session note template. Use the CRM for the fictional names and appointment, and the updated brief for the session overview. Finish by checking the draft. There is no send action.

## Run and publish

Requires Node 20.19+ or 22.12+ and pnpm.

```sh
pnpm install
pnpm dev --port 4173
pnpm build
```

GitHub Pages serves the committed `docs/` directory from `main`. Both dev and build regenerate the static ZIP from `src/lesson.js` and the five practice files via `scripts/build-project.mjs`. The build checks that the bundled files match the site. Restart dev after changing the pack, and rebuild and commit `docs/` after changes.

## Privacy and safety

- No analytics, backend, AI API calls, credentials, or real client records.
- Only steps 1–3 persist in localStorage. The path is in the URL. The main link and reset always start with a ChatGPT project.
- Review and email progress and any pasted or imported text stay in the tab until reset or reload. Downloads are separate copies. No file or chat sync is performed.
- Learners check the brief against the source files themselves.
- Source files retain the fixed fictional case dates. Useful Resources lists ten public links contributed by consultants across the organization. The brief should use at most two relevant links with the original URLs and a reason for each. The public pack replaces private Drive links with filenames and calls the question document `Session Question Bank` throughout.
- The source pack excludes facilitator-only answer notes and the archived procedure. The separate self-check explains its own answers after submission.

The Google Fonts stylesheet requests DM Sans; system Arial is the fallback. ChatGPT and product-documentation links open only when selected.

## Testing

`tests/smoke.mjs` uses Playwright. Set `PLAYWRIGHT_MODULE` to its installed module path and `BASE_URL` to the local or deployed URL. Set `CHROME_CHANNEL=chrome` to use installed Chrome. Optionally set `PRACTICE_BRIEF` to the path of a synthetic Markdown draft for the local import test. Run `pnpm test`. Test results and screenshots are ignored by Git.

## Content provenance

Adapted from Sarah's teaching activity and fictional Beacon IT Repair source pack. Original Drive files and decks are not changed by this site.

Product setup references: [Projects in ChatGPT](https://help.openai.com/en/articles/10169521-projects-in-chatgpt), [desktop app](https://learn.chatgpt.com/docs/app), and [AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md). Product interfaces and workspace access may vary.

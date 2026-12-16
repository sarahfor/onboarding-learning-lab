# Common Ground Onboarding Learning Lab

A learner-facing companion to Sarah Forrest's 15-minute consultant-onboarding activity. Build reusable guidance, then test it with a fictional first-session brief. This is an independent teaching supplement, not an official OpenAI product or course.

## Use

For local practice, open `index.html` directly. It opens the built lesson in `docs/` without a server. Run `pnpm build` after editing the source to refresh that copy.

Choose a path on the [learning site](https://sarahfor.github.io/onboarding-learning-lab/):

- [ChatGPT project](https://sarahfor.github.io/onboarding-learning-lab/?path=chatgpt#setup) (default): unzip the source pack, add the five text files to a project and adapt the instructions.
- [Single ChatGPT chat](https://sarahfor.github.io/onboarding-learning-lab/?path=chat#draft): copy the first prompt with all five fictional sources into a fresh chat. No project or upload needed.
- [No account](https://sarahfor.github.io/onboarding-learning-lab/?path=review#draft): verify a flagged headcount and edit a prepared sample by hand.
- [Optional Codex extension](https://sarahfor.github.io/onboarding-learning-lab/?path=codex#setup): extract the [prepared project](https://sarahfor.github.io/onboarding-learning-lab/downloads/common-ground-codex.zip), read Start Here.txt, and open the folder containing AGENTS.md in Codex.

Separate the client record (01) from the four team files (02–05). Save the reusable instructions in Step 3. In Step 4, generate a brief with the conflicting staffing entries under “Requires Review.” Review the client context, four suggested questions, useful links and note requirements in chat. In Step 5, check the original CRM, identify the owner's correction and request a targeted revision. Check the new citation and remaining access gap. Download the revised draft with your review notes. For another case, use a clean project with the same guidance and team files. Add only the new client’s CRM snapshot.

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
- Only step completion is saved to localStorage. The path is in the URL. The main link and reset always start with a ChatGPT project.
- Drafts, locally imported text and review notes stay in browser memory until reset or reload. Downloads are separate copies. No file or chat sync is performed. Copying a prompt and sending it in another app is a separate user action.
- Learners check the brief against the source files themselves.
- Source files retain the fixed fictional case dates. Useful Resources lists ten public links contributed by consultants across the organization. The brief should use at most two relevant links with the original URLs and a reason for each. The public pack replaces private Drive links with filenames and calls the question document `Session Question Bank` throughout.
- The source pack excludes facilitator-only answer notes and the archived procedure. The separate self-check explains its own answers after submission.

The Google Fonts stylesheet requests DM Sans; system Arial is the fallback. ChatGPT and product-documentation links open only when selected.

## Testing

`tests/smoke.mjs` uses Playwright. Set `PLAYWRIGHT_MODULE` to its installed module path and `BASE_URL` to the local or deployed URL. Set `CHROME_CHANNEL=chrome` to use installed Chrome. Optionally set `PRACTICE_BRIEF` to the path of a synthetic Markdown draft for the local import test. Run `pnpm test`. Test results and screenshots are ignored by Git.

## Content provenance

Adapted from Sarah's teaching activity and fictional Beacon IT Repair source pack. Original Drive files and decks are not changed by this site.

Product setup references: [Projects in ChatGPT](https://help.openai.com/en/articles/10169521-projects-in-chatgpt), [desktop app](https://learn.chatgpt.com/docs/app), and [AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md). Product interfaces and workspace access may vary.

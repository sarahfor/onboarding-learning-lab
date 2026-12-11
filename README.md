# Common Ground Onboarding Learning Lab

A learner-facing companion to Sarah Forrest's 15-minute consultant-onboarding activity. Fictional business, synthetic client data, copyable prompts, and a source-review exercise. This is an independent teaching supplement, not an official OpenAI product or course.

## Use

Follow the six steps, download the five-file source pack, and use an approved ChatGPT account to prepare a first-session brief. A review-only path is available without an AI account. The embedded 30-second video is a simulated interface, not proof of a working Drive or Salesforce integration.

## Run and publish

Requires Node 20.19+ or 22.12+ and pnpm.

```sh
pnpm install
pnpm dev --port 4173
pnpm build
```

GitHub Pages serves the committed `docs/` directory from `main`. Relative asset paths support project Pages URLs. Rebuild and commit `docs/` after changes.

## Privacy and safety

- No analytics, backend, AI API calls, credentials, or real client records.
- Only step completion and practice-path preference are stored in localStorage.
- Drafts, review notes, and test plans remain in memory until downloaded or the page is reloaded.
- Self-checks are not automated fact verification or manager approval.
- Source files retain the fixed fictional case dates. The public pack replaces private Drive links with filenames and calls the question document `Session Question Bank` throughout.
- The source pack excludes facilitator-only answer notes and the archived procedure. The separate self-check explains its own answers after submission.

The Google Fonts stylesheet requests DM Sans; system Arial is the fallback. ChatGPT and product-documentation links open only when selected.

## Testing

`tests/smoke.mjs` uses Playwright. Set `PLAYWRIGHT_MODULE` to its installed module path and `BASE_URL` to the local or deployed URL. Test results and screenshots are ignored by Git.

## Content provenance

Adapted from Sarah's approved teaching activity, fictional Beacon IT Repair source pack, and simulated setup video. Original Drive files and decks are not changed by this site.

Product setup reference: [Projects in ChatGPT](https://help.openai.com/en/articles/10169521-projects-in-chatgpt), checked 11 December 2026. Product interfaces and workspace access may vary.

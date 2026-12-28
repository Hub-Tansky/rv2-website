# Robo Violence 2: website

The static site at https://roboviolence.com, deployed to GitHub Pages from `main`. The game itself lives in [Hub-Tansky/RoboViolence2](https://github.com/Hub-Tansky/RoboViolence2); this repository was split out of it with its history ([ADR 0001](docs/decisions/0001-website-in-its-own-repository.md)).

## Work on it

- Edit the pages in `website/`. No build step for them: Tailwind comes from its CDN with `website/theme.js` ([ADR 0035](docs/decisions/0035-website-tailwind-install-page-agent-files.md)).
- Docs pages come from the vault (Hub-Tansky/rv2-docs, `10-public/`) at deploy time ([ADR 0004](docs/decisions/0004-docs-pages-built-from-the-vault.md)). Preview: `npm ci`, `cp -r website _site && node tools/build-docs.mjs <path to 10-public> _site`, then `python3 -m http.server -d _site`.
- After any page change: `node tools/website-markdown.mjs` (rewrites the `<page>.md` copies; the tests fail on a stale copy).
- Test: `npm ci`, then `node --test tests/website/site.test.mjs worker/test/worker.test.mjs` (Node 22). It downloads the game's `build.yml`; offline, point `RV2_BUILD_YML` at a local copy.
- Preview with `python3 -m http.server -d website`. Language detection, the picker and other modules need HTTP.
- [Translation instructions and model prompt](docs/translations.md). English is the source. The [review inventory](docs/translation-review.json) records 52 complete production choices, including English, and 53 deferred languages. Run `node tools/website-languages.mjs <code> <path-to-10-public>` after English changes.
- `pages.yml` tests every PR and push, deploys `main`, and runs daily so a release file rename in the game repository shows up here.

## Files

| path | purpose |
|---|---|
| `website/index.html` | Landing page: hero with the OS-detected download button, gameplay video, features, start steps, community links, status hook, VideoGame JSON-LD (ADR 0029, 0035) |
| `website/install.html` | Install guide: release file list, requirements and per-OS steps (ADR 0035) |
| `website/about.html` | What the game is; credits to BaboViolent 2 |
| `website/privacy.html` | Privacy policy (GDPR): data processed by the game, servers and website, legal basis, hosting, retention, rights (RoboViolence2 ADR 0034) |
| `website/submit-map.html` | Map submission form: Discord sign-in, `.bvm` upload, third-party asset disclosures, agreement acceptance, receipt (ADR 0003) |
| `website/submit-map.js` | Drives the form against the submission service at submit.roboviolence.com; loads Turnstile only after sign-in |
| `website/site.js` | Download button and list from the GitHub releases API, Discord invite constant, mobile menu, on-demand YouTube player, icons, `/#install` redirect, contact address assembled from `data-mail` attributes |
| `website/language.js`, `website/languages/*.json` | Browser language matching, picker, local preference and pretranslated text (ADR 0008) |
| `website/theme.js` | Tailwind Play CDN theme for every page: palette, layout steps, page chrome and shared component classes (ADR 0035) |
| `website/*.md` | Markdown copies of each page for AI agents, from `tools/website-markdown.mjs` |
| `website/robots.txt` | Crawl rules: AI search and training crawlers named and allowed, Content Signals in every group, sitemap address (ADR 0035) |
| `website/sitemap.xml` | Every page's canonical address (the tests check it) |
| `website/llms.txt` | Summary and Markdown page links for AI agents (llmstxt.org) |
| `website/img/` | `art/` contains the gameplay video thumbnail, the Wasteland preview and the Linux store screenshots (`store/`, linked from the game's MetaInfo file) under its own licence (ADR 0005). Also holds the macOS Open Anyway screenshot, `og.png` link preview, `rv2-icon.png` app and menu icon, and `favicon.svg`. |
| `website/fonts/` | Teko SemiBold and Bold plus Barlow Semi Condensed Medium and SemiBold, self-hosted under their OFL licences (ADR 0005, 0006) |
| `worker/` | The map submission service, a Cloudflare Worker with R2 and D1 (ADR 0003): `src/` code, `migrations/` D1 schema, `test/` tests, `scripts/` one-time setup and agreement publishing |
| `docs/ops/map-submissions.md` | Setting up, reviewing and operating map submissions |
| `.github/workflows/worker.yml` | Tests the Worker on PRs; applies migrations and deploys it from `main` (ADR 0003) |
| `docs/translations.md` | Translation file format, model instructions, review and optional game workflow |
| `docs/translation-review.json` | Requested languages, catalog completeness and outstanding translation review |
| `tools/website-languages.mjs` | Extract English, prepare a translation kit and check catalogs |
| `tools/website-language-fit.mjs` | Chrome screenshots, language switching and layout tests with stretched text |
| `tools/game-translation.py` | Optional adapter for the game’s ROBO-321 gettext pipeline |
| `tools/website-markdown.mjs` | Writes `website/<page>.md` from each page's `<main>` |
| `tools/build-docs.mjs` | Builds `docs.html`, `docs/<slug>.html` and `.md` copies from the vault's `10-public/` into the deployed copy (ADR 0004); also a redirect from the old `server.html` address |
| `tests/website/docs-fixture/` | Sample vault notes for the docs build test |
| `package.json`, `package-lock.json` | Pinned development dependencies for docs (`marked`), extraction (`linkedom`) and layout tests (`playwright-core`) |
| `tests/website/site.test.mjs` | Installer per OS against the asset names in the game's `build.yml`, OS detection, newest release incl. pre-releases, button offer and fallback, shared chrome, gameplay video, privacy contact, CDN and canonical tags, sitemap, robots.txt, Markdown copies, JSON-LD |
| `.github/workflows/pages.yml` | Tests on PRs, pushes and daily; deploys `website/` plus the docs built from rv2-docs to GitHub Pages from `main`, also on "Run workflow" and `repository_dispatch` `docs` (ADR 0029, 0001, 0004) |
| `docs/decisions/` | Website ADRs ([index](docs/decisions/README.md)) |
| [ADR 0008](docs/decisions/0008-localize-from-english-in-the-browser.md) | Browser localization and English fallback |
| [ADR 0009](docs/decisions/0009-enable-complete-catalogs-and-preserve-explicit-scripts.md) | Complete catalogs in the picker, explicit script matching and bundled font fallback |
| [ADR 0010](docs/decisions/0010-load-youtube-on-play.md) | Load the YouTube player only on request |
| [ADR 0011](docs/decisions/0011-homepage-gameplay-thumbnail.md) | Use a gameplay screenshot for the video and keep the caption during playback |
| `AGENTS.md` | Rules for coding agents |
| `PRODUCT.md` | Product context for design work: users, purpose, constraints, evidence on hand |
| `DESIGN.md` | Visual system from the owner's style guide (rv2-docs vault) |
| `.impeccable/design.json` | Machine-readable palette, typography and approved homepage media tokens |
| `LICENSE.txt` | GPL-3.0, as the game; `website/img/art/` and `website/fonts/` have their own licences |

## Hosting

Map submissions run on Cloudflare (Worker at `submit.roboviolence.com`, R2 and D1 in the EU jurisdiction): setup and review in [docs/ops/map-submissions.md](docs/ops/map-submissions.md).

Pages source "GitHub Actions", custom domain `roboviolence.com` with Enforce HTTPS. DNS is at Cloudflare (DNS only): apex A/AAAA records to GitHub Pages and `www` CNAME `hub-tansky.github.io`; the Pages domain is verified on the account, so no `CNAME` file is needed.

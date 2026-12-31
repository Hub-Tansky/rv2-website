# AGENTS.md: Robo Violence 2 website

Static site for roboviolence.com. Layout, commands and file list: [README.md](README.md). Decisions: [docs/decisions/](docs/decisions/README.md). The game, its release job and the Discord release post live in [Hub-Tansky/RoboViolence2](https://github.com/Hub-Tansky/RoboViolence2).

## Rules

- After any change to a page, run `node tools/website-markdown.mjs` and `node --test tests/website/site.test.mjs`; commit the regenerated `.md` copies with the page.
- After any change in `worker/`, run `node --test worker/test/worker.test.mjs`. The map submission agreement text never goes into this repository: it lives only in the R2 bucket (ADR 0003). Changes to stored data go through new migrations in `worker/migrations/`; the tables stay append-only.
- Every page shares the same header and footer (the tests compare them). Use the component classes in `theme.js` rather than long class lists.
- A new third party the browser contacts (CDN, font, badge, analytics) goes into the privacy policy in the same PR.
- Release file names come from the game's `build.yml`. When they change there, update `PLATFORMS` in `site.js` and the names in `install.html`.
- Keep the `README.md` file table and the ADR index current. Record non-obvious decisions as ADRs (`docs/decisions/README.md`).
- Backlog: OpenBoard on the owner's Mac, project key `ROBO`, one `ROBO-NNN` item per piece of work, label `Website` (RoboViolence2 ADR ROBO-480). The rules are in the [rv2-docs AGENTS.md](https://github.com/Hub-Tansky/rv2-docs/blob/main/AGENTS.md), section "Work (OpenBoard)": claim an item before you start, and move it to Testing or Done after your PR merges. Never create `step*.md`, `NEXT_STEPS.md`, roadmap or task-list files here.
- Docs pages are written in rv2-docs `10-public/`, not here; `tools/build-docs.mjs` builds them at deploy (ADR 0004). Run `npm ci` before the tests.
- Commit messages carry no `Co-Authored-By` or `Claude-Session` trailers. Never commit secrets, real hosts or IPs beyond the public domain.
- Don't mix mechanical rewrites (renames, formatting) with content changes in one commit.

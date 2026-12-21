# Product

<!-- impeccable:product-schema 1 -->

Develop, maintain and promote the Robo Violence 2 website (roboviolence.com). Robo Violence 2 is a free 3D top-down multiplayer arena shooter. The goal is a complete, production-ready, beautiful site for possible players of the game and its current playerbase.

Site facts below follow `origin/main` at `24896f0` (checked 2026-11-25).

## Platform

web

## Stack

Multi-page static site in `website/`, hosted on GitHub Pages from `main`. Tailwind via its Play CDN with the shared theme and component classes in `website/theme.js`; shared behaviour in `website/site.js` (ADR 0029, 0035). The hand-written pages have no build step. Docs pages are built at deploy time from `10-public/` of the private rv2-docs vault by `tools/build-docs.mjs`, with `marked` as the only build dependency (ADR 0004). Every page shares the same header and footer, and has a generated Markdown copy for AI agents. The map submission backend is a separate Cloudflare Worker in `worker/` (ADR 0003).

## Users

**Primary: new players** who have never heard of Robo Violence 2 or BaboViolent 2. They arrive from a link, search or Discord share and need to understand what the game is, decide it's worth trying, and get it running on Windows, macOS or Linux. When needs conflict, this visitor wins.

Secondary:
- **Current players** of the alpha: fast download of the newest release, install help, docs, release news on Discord, running their own server, submitting maps.
- **BaboViolent 2 veterans** who recognise the lineage; served by the About page and credits rather than by leading with nostalgia.

## Product Purpose

Get people playing. The site explains the game, detects the visitor's OS and offers the right installer from the GitHub releases API, walks through installation, points to Discord for players and news, and supports the community (docs, own servers, map submissions). Success is a visitor going from first look to a joined match.

## Positioning

A free, open-source (GPLv3 code) continuation of BaboViolent 2 on a modern base: one codebase for Windows, macOS and Linux on shared servers, with no in-app purchases, ads, analytics or tracking. Players drive armed robot balls through small arenas. Setting of the new look: a ruined megacity where robot clans fight in small arenas.

## Operating Context

- Downloads come from GitHub Releases (pre-releases included); release file names come from the game's `build.yml` and the tests check them daily.
- Community lives on Discord (players, bug reports, release news); bugs and ideas also go to GitHub issues.
- Anyone can host a game server; that guide is a docs page now, not `server.html`.
- Map submissions: Discord sign-in, `.bvm` upload, third-party asset disclosure, agreement acceptance (text lives only in R2).
- Backlog: `ROBO-NNN` items in the rv2-docs vault.

## Capabilities and Constraints

- Status is **alpha**. The game has its own art, sounds, maps and interface. It downloads its art pack on first start.
- The homepage highlights capture the flag, team deathmatch and free for all.
- New-look facts: four map looks (Wasteland, Foundry, Winter Coming, Scrap Deck); 17 robot faces, default 08 Ivory Serenity; red and blue teams; hits spray black oil and green coolant, never red blood. Balls have no arms, legs or antennas. The new HUD and menu layout is defined by ROBO-305, ROBO-262 and ROBO-263 (style guide updated 2026-12-03).
- Weapon and item names: Sub Machine Gun, Shotgun, Sniper Rifle, Dual Machine Gun, Chain Gun, Bazooka, Photon Rifle, Flame Thrower; Popup Knives, Instant Shield.
- **Two licences.** Code: GPL-3. New art (`LicenseRef-RV2-Art`): proprietary, Piotr Pełzowski. The style guide keeps the game's art pack out of the public game repo. On the website, approved art may be used under a separate licence (owner, 2026-11-25). This repository is public and GPL-3, so the change that adds the first art file also adds a notice naming those files as proprietary and outside the GPL, plus an ADR. `LICENSE-ART.txt` covers only files listed in the pack's `pack.tsv`, so the notice must name the website's files itself. App icon, splash, Teko and tinted sprites are in the free GPL base pack (Teko itself is under the OFL).
- Original BaboViolent 2 assets and the name "BaboViolent 2" are not part of the project and must not be redistributed or used as site imagery.
- Any new third party the browser contacts goes into the privacy policy in the same change.
- Pages: home, install guide, about, docs, submit a map, privacy policy.

## Brand Commitments

- Name: "Robo Violence 2". App icon `website/img/rv2-icon.png` (blue ball and red ball shooting each other; keep it and its URL), `favicon.svg`.
- **The style guide is binding:** `Robo2-docs/20-product/new UI UX/style-guide/` in the private vault, approved 2026-11-22 to 2026-11-24 and updated 2026-12-03. Start with its README. Approved images win for look; the guide wins for rules and numbers. `DESIGN.md` carries what the website needs from it.
- Website action colour: amber `#FFA637` for main buttons; red and blue stay team-only.
- Website type: self-host Teko for headings and buttons, and Barlow Semi Condensed for body copy, following the style guide current on 2026-12-03.
- Feel: gritty, crude, worn, readable. "A little brighter and visible, crude but not dark, not comic, not shiny." The noir and mystic direction was dropped (R29).
- Voice: plain, direct, short sentences; honest about alpha status; credits BaboViolent 2 and its authors.
- Promise "Absolutely free": no in-app purchases, ads, analytics or tracking. The site itself must keep that promise.

## Evidence on Hand

- Real: release data from the GitHub API (newest v0.0.6, pre-release, 2026-11-15), three platforms, open source repository, Discord community.
- Approved art masters in the style guide's `images/`: four map views and tile sheets, 17 faces, skin masters, weapon sheets, flag and pod, HUD look, team and weapon select, palette, Teko sample, tiled texture previews. Paths and decisions: its `11-approved-masters.md`.
- **Those masters are concept art made with an image model, not captures of the running game.** Never label or present them as gameplay screenshots.
- On the site: web-sized gameplay preview captures in `website/img/art/` (ADR 0007). The social preview still shows the older look.
- Two real 1920 × 1080 captures from the Map C wall-spray review are available for the site. They show live matches with proposed sprays composited onto map surfaces; label them as gameplay previews, not released in-game art. Source details are recorded in `website/img/art/LICENSE.txt`.
- The homepage plays the [public gameplay video](https://youtu.be/cCfZieazjRM) on demand.
- Absent: clean gameplay screenshots without preview sprays, testimonials, player counts, press. Do not fabricate any of them.

## Product Principles

1. **First look to first match.** Every page shortens the path from curiosity to a joined game; the right download is never more than one click away.
2. **Explain for strangers.** Assume the visitor knows neither this game nor BaboViolent 2.
3. **Honest alpha.** State what works, what's placeholder and what's coming; concept art is never called gameplay, and gameplay captures with proposed art overlays are labeled as previews.
4. **Practise the promise.** No tracking, accounts or needless third parties on the site either.
5. **One world.** The site and the game follow the same style guide, so what a visitor sees is what they will play.

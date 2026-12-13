# 0005: Follow the game's style guide and carry its art under a separate licence

- Status: Accepted, amended by 0006
- Date: 2026-11-25
- Affects: `website/theme.js`, `website/index.html`, `website/img/art/`, `website/fonts/`

## Context
- The owner approved the game's new look (style guide in the rv2-docs vault, 2026-11-24). It reserves red and blue for team things; the site used blue for actions.
- The new art is proprietary (Piotr Pełzowski). The vault's `LICENSING.md` keeps the game's art pack out of the public game repository. This repository is public and GPL-3.
- The guide's font, Teko, is under the OFL. The guide sets it for the game UI only.

## Decision
The site uses the guide's palette with amber as the action colour, Teko (self-hosted) for headings and buttons, and the system font for long text. Approved art may be committed under `website/img/art/` only, as web-sized copies with a licence notice that takes them out of the GPL.

## Consequences
- The art on the site is public and stays in the git history; masters are never committed.
- `LICENSE-ART.txt` covers only files in the game's `pack.tsv`, so `website/img/art/LICENSE.txt` names the folder itself.
- No new third party: the font comes from the site.
- All pages change colour and type through `theme.js`; only the landing page has a new layout.
- Rejected: a font CDN (a new third party in the privacy policy); blue buttons (blue is a team colour).

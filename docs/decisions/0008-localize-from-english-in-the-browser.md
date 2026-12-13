# 0008: Localize the site from English in the browser

- Status: Accepted
- Date: 2026-12-13
- Affects: [language.js](../../website/language.js), [translation workflow](../translations.md), generated docs and the shared language picker

## Context

- GitHub Pages serves static English pages. The docs vault publishes independently.
- Players want browser detection and a remembered override. Changing languages must preserve form input and the agreement record.
- The game's ROBO-321 translator processes gettext catalogs with game-specific layout and font checks.

## Decision

Keep English as the source and key each translation by its English message. Load one same-origin JSON catalog for the first supported browser preference or the saved choice, with English fallback. Reuse the game's terminology and optional translator offline and measure text in Chrome.

## Consequences

- Existing URLs, anchors, English Markdown and no-script access remain stable. New vault text can appear in English until the catalog catches up.
- Visitors may briefly see English during loading. Only an explicit choice goes into local storage. Automatic clears it.
- A translation can edit text around existing elements. Links, file names, application data and service-supplied agreement text stay intact.
- The site has no runtime dependency on model credentials, a translation provider or a game checkout.

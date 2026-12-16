# 0009: Enable complete catalogs and preserve explicit scripts

- Status: Accepted
- Date: 2026-12-13
- Affects: [catalogs](../../website/languages/), [language matching](../../website/language.js), [translation review](../translation-review.json), [theme](../../website/theme.js)

## Context

- The requested font-compatible language list contains 104 entries, including English and Polish; Slovak is also requested.
- Alphabet coverage does not establish translation quality. Some languages have uncertain values that must stay empty.
- Hindi and Serbian are requested only in Latin script. Teko lacks Slovak uppercase Ľ; the bundled Barlow font covers it.

## Decision

Store complete catalogs with a separate review inventory. Offer only catalogs with complete, structurally valid translations in the picker; record that machine drafts still need native review. On 2026-12-16 the owner narrowed production to the 52 completed choices, including Māori and English, and deferred the other 53 languages. Keep those drafts outside the deployed website and retain their counts in the inventory. Match an explicit script before dropping a region, without assuming Latin script for bare Hindi or Serbian. Use the existing Barlow font before system fonts when Teko lacks a glyph.

## Consequences

- Uncertain text stays empty and unoffered until translated and checked. Existing Polish translations remain intact.
- No translation provider or additional font host is contacted by visitors.
- Short picker summaries show the base code; the menu and accessible label identify the full language choice.

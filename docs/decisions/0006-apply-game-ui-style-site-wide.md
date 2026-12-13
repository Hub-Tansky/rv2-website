# 0006: Apply the current game UI style across the whole website

- Status: Accepted
- Date: 2026-12-11
- Affects: `website/theme.js`, website pages, `website/fonts/`, `DESIGN.md`

## Context
- The current style guide uses Teko for headings and controls, Barlow Semi Condensed for body copy, matte steel panels and amber selection.
- The website had applied only part of that system and still used the older system font for long text.

## Decision
Use self-hosted Teko and Barlow Semi Condensed across the site. Carry the game's amber tab underline, steel surfaces and restrained bevels into the shared page chrome while keeping page content and behavior intact.

## Consequences
- Both font families ship with their SIL Open Font License texts; the browser contacts no font host.
- Shared styles apply to all site pages, including pages generated from the docs vault.
- Concept art remains clearly distinct from real gameplay capture.

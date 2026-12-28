# 0010: Load the YouTube player only on request

- Status: Accepted, amended by 0011
- Date: 2026-12-21
- Affects: [Homepage](../../website/index.html), [site script](../../website/site.js), [privacy policy](../../website/privacy.html)

## Context

- The homepage now offers a public gameplay video over the Scrap Deck capture from ADR 0007.
- Visitors should be able to view the screenshot without contacting YouTube.

## Decision

Keep the full local screenshot still. When the visitor presses play, replace it with a [privacy-enhanced YouTube player](https://support.google.com/youtube/answer/171780). Read the video ID from the caption’s short YouTube link.

## Consequences

- The short link remains usable when JavaScript or embedded playback is blocked. Change the video by replacing that link and updating the homepage test.
- The player replaces the screenshot, so the caption about the proposed wall sprays disappears during playback.
- The privacy policy explains when YouTube receives the visitor’s IP address.

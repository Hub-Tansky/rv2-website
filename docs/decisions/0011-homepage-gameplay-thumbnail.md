# 0011: Keep the gameplay caption during playback

- Status: Accepted
- Date: 2026-12-28
- Affects: [Homepage](../../website/index.html), [player](../../website/site.js), [art](../../website/img/art/LICENSE.txt)

## Context

- The new video thumbnail replaces the Scrap Deck wall-spray preview from ADR 0007.
- ADR 0010 removed the preview description on play because it described only the still image.

## Decision

Use the owner’s full-frame gameplay screenshot. Keep the localized “Gameplay” label and direct YouTube link below both the screenshot and the player.

## Consequences

The caption describes both states, so starting playback only replaces the image and play button. The Wasteland backdrop and on-demand loading of YouTube stay unchanged.

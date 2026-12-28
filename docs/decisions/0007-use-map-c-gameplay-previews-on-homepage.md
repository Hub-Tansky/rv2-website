# 0007: Use labeled Map C gameplay previews on the homepage

- Status: Accepted, amended by 0011
- Date: 2026-12-11
- Affects: `website/index.html`, `website/img/art/`, `PRODUCT.md`, `DESIGN.md`

## Context
- The owner accepted the arena-strip direction and asked for real game pictures from the Map C wall-spray review instead of the generated page mockups.
- Available captures show live matches with proposed wall sprays composited onto map surfaces; they also retain the current alpha HUD and combat effects.
- The style guide excludes blood from new artwork, while these existing game captures visibly contain combat effects.

## Decision
Use the Scrap Deck capture in the homepage arena strip and the Wasteland capture behind the three-step path to play. Label the arena strip as a gameplay preview with proposed wall sprays, preserving its source context.

## Consequences
- These previews show the current game's HUD and combat effects; they are not described as finished art or released map updates.
- The screenshots are converted to WebP for the website and documented separately from the GPL code in `website/img/art/LICENSE.txt`.

---
name: Robo Violence 2
description: Gritty, crude, worn, readable; a ruined megacity arena seen from straight above.
colors:
  team-red: "#E8343A"
  team-blue: "#2F7BFF"
  coolant: "#39FF8E"
  amber: "#FFA637"
  oil: "#0B0B0C"
  sheet-grey: "#3A3A3A"
  ui-ink: "#E1E1E1"
  ui-ink-dim: "#9A9A9A"
  muted-web: "#A3A3A3"
  amber-hover: "#FFBD69"
  ui-outline: "#0A0A0A"
  ui-panel: "#15191B"
  ui-panel-2: "#1E2425"
  ui-steel-line: "#5A574E"
  steel-light: "#B1A79C"
  steel-mid: "#797672"
  steel: "#585655"
  steel-dark: "#4A4948"
  steel-deep: "#322F2D"
  gunmetal: "#2D2F32"
typography:
  display:
    fontFamily: "Teko"
    fontWeight: 700
  title:
    fontFamily: "Teko"
    fontWeight: 600
  body:
    fontFamily: "Barlow Semi Condensed, system-ui, -apple-system, sans-serif"
---

# Design System: Robo Violence 2

## Overview

**Creative North Star: "Gritty, crude, worn, readable"**

A ruined megacity where robot clans fight in small arenas. Things are welded, bolted, patched and scratched, but every shape reads instantly from a camera straight above. The owner's words: "a little brighter and visible, crude but not dark, not comic, not shiny".

**Source of truth:** `Robo2-docs/20-product/new UI UX/style-guide/` (private vault, README first). Approved images win for look; the guide wins for rules and numbers. This file carries the parts a website needs. The guide is written for the game; where it is silent about web pages, this file says so rather than inventing a rule.

**Status:** adapted for the full website in `website/theme.js` (2026-12-11). The previous look is the anti-reference: slate-blue darks, red and blue radial glow, glowing blue button. The previous design is recorded in Git history.

**Key Characteristics:**
- Crude, not comic: hand-repaired, chunky, imperfect.
- Bright enough to see: clear mid-tones and good local contrast.
- Matte: dull small highlights, dust, chips.
- Real material, photoreal rendering, readable detail rather than fine noise.
- Seen from straight above.

## Colors

Cool grey steel and dark panels, with a few signal colours that each mean one thing.

### Primary
- **Team Red** (`team-red`) and **Team Blue** (`team-blue`): team things only, meaning a ball's band and panels, flags, pod inlay and team text.

### Secondary
- **Coolant** (`coolant`): coolant splatter, photon rifle beam, tiny tech accents.
- **Amber** (`amber`): fire, lava, muzzle flash, warm light, small rivet accents. On the website it is also the action colour: main buttons (owner, 2026-11-25), as it marks the selected item in the approved team and weapon select.

### Neutral
- **UI Panel** (`ui-panel`) and **Raised Panel** (`ui-panel-2`): dark steel panels.
- **UI Ink** (`ui-ink`) and **Dim Ink** (`ui-ink-dim`): primary and secondary text.
- **Steel Line** (`ui-steel-line`): thin lines and dividers; decorative only, not text.
- **UI Outline** (`ui-outline`) and **Oil** (`oil`): text and icon outline; deepest shadow and oil splatter.
- **Steel** (`steel-light` to `steel-deep`) and **Gunmetal** (`gunmetal`): balls, rails, weapons, pods. Cool grey, never brown or rusty.
- **Sheet Grey** (`sheet-grey`): background of design and contact sheets.

### Map palettes
Sampled ranges to stay within, not fixed tokens. Full rows are in the guide's `02-colors.md`. Base and splat floors share a colour range; walls are a step lighter or more saturated than floors.
- **Wasteland:** warm pink-brown earth and sandstone.
- **Foundry:** dark grey slag and steel, with amber lava cracks.
- **Winter Coming:** blue-grey frosted plates, pale blue-white snow.
- **Scrap Deck:** dark deck steel, rust-edged patchwork, faint purple stains, never green.

### Named Rules
**The Team Colour Is Sacred Rule.** Nothing but a team thing may be pure team red or blue.

**The Green Means Coolant Rule.** Coolant green is not a generic success or accent colour.

**The Amber Acts Rule.** Main buttons on the website are amber with dark text (`oil`). Amber is matte: no glow. Red and blue never mark an action.

## Typography

**Display Font:** Teko (SIL OFL 1.1; SemiBold 600 and Bold 700)
**Body Font:** Barlow Semi Condensed Medium 500 and SemiBold 600, self-hosted under SIL OFL 1.1. Teko remains the display and action face.

### Hierarchy
- **Display** (700, uppercase, 2-3px dark outline): titles, splash, big numbers.
- **HUD values** (600, UI Ink, outline): timer, rounds, ammo.
- **Title** (600, uppercase): menu items and buttons.
- **Game body** (600, sentence case, no outline in panels): chat, console and text inside panels.
- **Team text** (600): in the team's colour.

The landing title scales from 2.75rem to 4.25rem with a line height of 0.86. Section headings are 2.5rem to 3.75rem, subheadings 1.9rem, buttons 1.6rem and menu links 1.35rem. Body text is 17px at 1.625. Text pages have a 72ch measure, and About uses the full content column. Titles use solid light ink on dark panels.

### Named Rules
**The Two Typeface Rule.** Use Teko for headings and buttons and Barlow Semi Condensed for body copy. Never fake bold or italics; never stretch. Teko lacks U+013D (Ľ).

**The Real Text Rule.** Image models can't render Teko. Set text in HTML with the font file, never baked into an image. Self-host the font so the browser contacts no font CDN.

## Layout

Content sits in a 1200px column. The landing page opens with the game title, product description and download action on one steel plate. The gameplay screenshot stays still and shows the full frame, with its caption directly below. A centered amber play icon on a dark bevelled button opens the gameplay video in place. The caption keeps “Gameplay” and a direct YouTube link visible during playback. A shorter Wasteland section uses a second capture as a decorative backdrop for the three steps to play. Only the Wasteland backdrop includes proposed Map C wall sprays. The game camera looks straight down, the tiles are square and a ball is half a tile across. Floor seams fall on tile borders. Game menu and HUD layout follows ROBO-305, ROBO-262 and ROBO-263.

## Elevation & Depth

Flat, baked light. Depth comes from plates, seams, recesses and painted wear, with dull small highlights. No glossy surfaces, bloom halos, lens flares or fog. On weapons only the photon rifle (coolant) and flame thrower (amber) glow; the ball's team band is a thin glowing line.

## Shapes

Build from the guide's primitives and don't invent new decoration:
- **Plate:** flat rectangular slab, slightly bevelled edges.
- **Seam:** thin dark gap where plates meet (`steel-dark`).
- **Rivet:** small dome, four at plate corners or in rows.
- **Weld line:** crude raised zig-zag bead, for repairs.
- **Strap, grate, pipe:** tied to Wasteland walls (strap) and Foundry walls (grate, pipe).
- **Rail:** recessed steel track with a slider.
- **Inlay ring, segment ring:** pod and ball band.

Wear is always light and painted in: scratches along movement, chipped edges, dust in recesses, oil stains on floors. No rust on chrome armour. Plates and buttons have 10px bevelled corners (`corner-shape: bevel`; rounded where unsupported); plates carry a rivet in each corner.

Icons read at 16 to 64px: thick shapes, thin dark outline, crude chipped ends. Crosshair is four thick bars and a dot; the cursor is a steel arrow with one amber rivet.

## Do's and Don'ts

### Do:
- **Do** check every image at the game's straight-down view and size.
- **Do** keep floors, walls and balls distinguishable: a ball must stand out on every floor.
- **Do** recolour the red skin master for blue; never paint a separate blue skin.
- **Do** use `10-making-assets-with-ai.md` and its preamble for any new asset.
- **Do** label Map C wall-spray composites as previews; they are live gameplay captures with proposed sprays overlaid, not released in-game art (owner, 2026-12-11).

### Don't:
- **Don't** use red or blue for buttons, or light text on amber.
- **Don't** return to noir fog, darkness or neon overload.
- **Don't** use glossy plastic, cartoon outlines, gradients for their own sake, lens flares or bloom halos.
- **Don't** show red blood, skulls, bones or plants in new art, or balls with arms, legs or antennas. The owner explicitly chose the existing combat captures for the homepage on 2026-12-11; their existing combat effects remain visible.
- **Don't** put signs, letters, numbers or logos on surfaces in the world, or real brands anywhere in it.
- **Don't** add light fixtures unless a map lists them.
- **Don't** copy these from approved images, because later rules overrule them: the dark vine-covered scene in `hud-look-S3b.png` and `font-icons-S3a.png` (use those for type, panels and icons), the icicles in `map-winter-coming.png`, and the blue "RED TEAM" in `type-sample.png`.
- **Don't** add art to this public repository without the separate licence notice (see PRODUCT.md, Capabilities and Constraints).

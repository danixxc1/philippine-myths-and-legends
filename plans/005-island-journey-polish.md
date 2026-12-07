# 005 · Island journey polish and living story art

Status: in progress
Approval: the owner said yes to the whole plan on December 7, 2026. Answers: 1. Sulo's tip shows beside the header lantern. 2. New story art on island pages only. 3. All new art recolors for day and night.

## Goal

The island pages feel like a moving picture book walk, not a list of AI pictures. Small things that feel broken are fixed first. **Not included:** new stories, changes to the story reading pages, new packages or outside services.

## The owner's notes, grouped (December 7, 2026)

### A. Quick fixes

1. Day and night switch: drop the sunset/sunrise sweep. Use one soft cross-fade.
2. Tooltip doubles: hovering "Filipino" then "Aa" leaves the "Read this page in Filipino" tip on screen. Every tip must close as soon as the pointer leaves its button.
3. Sulo's tooltip covers the tooltip below it. Move it (see open question 1).
4. Footer: remove the extra underline.
5. Island pages: no chime when you reach each part.
6. Remove the "Start the Luzon journey" button.

### B. Back to map tab

7. No bounce. The tab must never show a gap on hover.
8. On click the tab pulls further out, and the island page fades into the home map (a cross-fade, not a page flip).

### C. Story scenes

9. Rows alternate: art left and text right, then text left and art right.
10. Each of the 15 stories gets its own paper cut-out art drawn in code, in the same style as the pop-up scenes (for example the sun and moon for "Sun and Moon"), instead of the pixel picture.
11. All art moves gently: the carabao walks by the hut, leaves sway, water ripples, the sun and moon circle. It pauses off screen and stands still with reduced motion.

### D. The walk down the island

12. Background: one tall illustrated map drawn in code that changes land as you scroll (for Luzon: mountains, rice terraces, forest, river, town, beach, sea). It fills the whole page, not a small picture that moves a few centimeters.
13. Sulo and the trail: redraw Sulo as a small walking lantern with a flickering flame. The trail becomes a footpath through the land, lit behind Sulo. Today the glowing line cuts straight through the pop-up scenes (for example Maria Makiling) and Sulo dangles under them; the path must go around the art.

### E. The end of the trail: a real map

14. Today the end feels empty: a hard line where the land stops, then two small island outlines on flat water with buttons. It doesn't feel like arriving anywhere.
15. Make the end a map seen from above, as if we are still inside the Luzon map: **land → shore (sand, foam, rocks) → open sea → the next islands on the left and right edges**. The two other islands are big shapes coming in from the sides, drawn from the map's real outlines, with their names written on them like a map label, and the travel buttons sitting on them. Sulo's path ends at the shore, at a small dock or bangka.
16. Fix the wave animation: the wave edge jumps instead of looping without a seam (`.end-waves` in `src/styles/journey.css`). Waves must roll continuously.
17. The end blends into the footer sea with no visible seam.

## Facts found

- Theme sweep: `src/scripts/lantern.js` (`shiftTheme`, View Transition plus a veil).
- Tooltip bug: `src/scripts/tooltips.js`. When "Aa" opens on hover, its tip text is empty, so `show()` returns early and never closes the old tip.
- Chime: `src/scripts/journey.js` calls `sfx.chime()` on each chapter change.
- Start button: `.journey-start` in `src/pages/[locale]/[island]/index.astro`, words in `src/lib/island-overviews.ts` (`discover`).
- Tab bounce: `.journey-tab` uses `cubic-bezier(.3, 1.4, .5, 1)`; the 1.4 overshoots and opens a gap at the left edge. Flip: `.page-flip` in `src/styles/journey.css`.
- Story rows: `.story-scene` uses `/media/stories/*.webp` pixel pictures.
- Pop-up scenes: `src/lib/land-scenes.ts` (12 scenes, three layers each, no idle motion yet).
- Background: one `journey-*.webp` picture that slides about 40% of a screen height.

## Open questions

1. **Sulo's tooltip.** Which one covers the other: Sulo's tip in the header covering the "Find a story" tip? Recommend: show Sulo's tip to the side of the lantern so it never sits on another button's tip.
2. **Where the new story art shows.** Recommend: island pages only for now. Story pages and the "Find a story" cards keep their pictures until you see the new art.
3. **Day and night art.** Recommend the new background and story art recolor for day and night, like the pop-up scenes do now.

## Risks

- Much new SVG art: page weight and phone speed. Check: island page under its current size plus 150 KB, 60 fps scroll on the laptop test from plan 004.
- Kids with reduced motion or screen readers: art is decoration (`aria-hidden`), all motion stops with reduced motion.
- The cross-fade to the map uses Astro view transitions, which the site already has. Browsers without them go straight to the map.

## Steps

All groups go on one branch, `feature/005-island-journey-polish`, with one pull request. Groups are built in this order, each checked before the next starts.

| # | Change (files) | Check |
|---|---|---|
| 1 | A: `lantern.js`, `theme.css`, `tooltips.js`, `Sulo.astro`, `site.css`, `journey.js`, island page, `island-overviews.ts` | `npm test`, `npm run check`, `npm run test:browser`; new test: tip closes when moving from "Filipino" to "Aa" |
| 2 | B: `journey.css`, `journey.js` | Eye check hover (no gap) and click (pull, fade to map); reduced motion goes straight to the map |
| 3 | C: new `src/lib/story-art.ts`, island page, `journey.css`, idle motion in `land-scenes.ts` | All 15 artworks at desktop and 375 px phone, day and night; 0 running animations with reduced motion |
| 4 | D: new background drawing, trail and Sulo in `journey.js` and `journey.css` | Scroll at four points per island; frame-rate check; phone check |
| 5 | E: end section in the island page, `journey.css`, outlines from `src/lib/island-outlines.json` | All 3 islands at desktop and 375 px phone; waves loop with no jump (watch 10 s); travel links work by keyboard; reduced motion: still sea |

D and E share the background drawing.

Then update [DESIGN](../docs/DESIGN.md) for the new art and motion rules.

## Result

All groups are on branch `feature/005-island-journey-polish` (one PR). Groups A and B first went out as separate PRs; the owner asked for one branch, so those PRs were closed.

### A. Quick fixes

- Day and night: one 0.7 s cross-fade of the whole page (`lantern.js`, `magic.css`). The sky veil, sunset and sunrise are gone. Reduced motion switches at once.
- Tooltips: moving from a button with a tip to one with none (like "Aa") now closes the old tip (`tooltips.js`). New browser test.
- Sulo's tip sits on his left, just under the header row, so it covers no button, no tip and not his "Tap me!" hint (`data-tip-side="start"`). New browser test.
- Footer: hover shows only the drawn line, not a second text underline (`site.css`).
- Island pages: no chime between parts (`journey.js`).
- "Start the journey" button and its words removed.
- Checks: `npm test` pass, `npm run check` 0 errors 0 warnings, `npm run release` builds. `npm run test:browser`: 58 passed, 3 skipped (mouse-only on phone); 7 timed out with 2 workers on this laptop and all passed when re-run with `--workers=1`.
- Eye check: desktop 1024 px and phone 375 px, day and night, keyboard tip on focus. Reduced motion takes the instant path (no view transition).

### B. Map tab

- The tab slides out with no overshoot (`cubic-bezier(.2, .8, .2, 1)`). A strip of paper reaches past the left edge, so the tab never shows a gap.
- On click the tab pulls 2.4 rem further out, then the island page cross-fades (0.6 s) into the home map with a view transition. The page-flip sheet and its CSS are gone. A plain page load takes over if the soft move stalls for 3 s.
- Reduced motion: the tab is a plain link straight to the map.
- Checks: `npm test` pass, `npm run check` 0 errors 0 warnings, `npm run release` builds. `npm run test:browser`: new tab tests pass 6 of 6 in repeat runs; the full run had 62 passed, 1 skipped and 4 time-outs under 2 workers. "Travels from the map into an island journey" also fails 3 of 4 times on `main` on this laptop, so it is an older local flake, not this change.
- Eye check: desktop 1024 px (hover, pull, fade to map) and phone 375 px (pulled tab, no gap).

### C. Story scenes (in progress)

- New `src/lib/story-art.ts`: 15 paper cut-out pictures drawn in code, one per story, in the pop-up scene style. `src/components/StoryArt.astro` draws each layer as its own `<svg>`, so moving pieces move as whole layers. Island pages only; story pages and "Find a story" keep their pictures.
- Motion: the sun and moon circle, the carabao walks past the hut, leaves and reeds sway, water ripples, boats bob, clouds and smoke drift, stars twinkle, rain falls. Pop-up scenes got the same idle motion (`land-scenes.ts` `parts`, `LandStage.astro`). Rows and scenes pause off screen (`data-pause-offscreen`); reduced motion stops all of it.
- Day and night recolor every picture, with its own sky.
- Story rows alternate sides across the whole island page (`.art-right`), not per chapter.
- Done so far: build passes, all 15 pictures checked by eye at desktop size in day and night.
- Checks on the one branch (A + B + C): `npm test` pass, `npm run check` 0 errors 0 warnings, `npm run release` builds, `npm run test:browser` 73 passed, 3 skipped (mouse-only on phone). New tests: every story row has its paper picture and rows alternate sides; reduced motion leaves 0 running art animations.
- Not done yet: phone and keyboard eye checks of the new art, page weight check.

### D and E

Not started.

# 005 · Island journey polish and living story art

Status: done (A to F), merged to main on December 7, 2026 (PR #17)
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

### C. Story scenes

- New `src/lib/story-art.ts`: 15 paper cut-out pictures drawn in code, one per story, in the pop-up scene style. `src/components/StoryArt.astro` draws each layer as its own `<svg>`, so moving pieces move as whole layers. Island pages only; story pages and "Find a story" keep their pictures.
- Motion: the sun and moon circle, the carabao walks past the hut, leaves and reeds sway, water ripples, boats bob, clouds and smoke drift, stars twinkle, rain falls. Pop-up scenes got the same idle motion (`land-scenes.ts` `parts`, `LandStage.astro`). Rows and scenes pause off screen (`data-pause-offscreen`); reduced motion stops all of it.
- Day and night recolor every picture, with its own sky.
- Story rows alternate sides across the whole island page (`.art-right`), not per chapter.
- Done so far: build passes, all 15 pictures checked by eye at desktop size in day and night.
- Checks on the one branch (A + B + C): `npm test` pass, `npm run check` 0 errors 0 warnings, `npm run release` builds, `npm run test:browser` 73 passed, 3 skipped (mouse-only on phone). New tests: every story row has its paper picture and rows alternate sides; reduced motion leaves 0 running art animations.
- Eye check: phone 375 px and desktop 1280 px, day and night. The art is decoration (`aria-hidden`, out of the tab order); the "Read the story" links take keyboard focus.

### D. The walk down the island

- New `src/lib/journey-land.ts` and `src/components/JourneyLand.astro`: one tall land drawn in code, six bands per island (Luzon: peaks with Mayon, rice terraces, forest, river, town, beach; Visayas: peaks with Kanlaon, Chocolate Hills, cane fields, forest, town, beach; Mindanao: peaks with Apo, forest, Lake Lanao, fields, town, beach). It scrolls with the page and fills it. Day and night recolor it.
- The `journey-*.webp` background pictures and the drawn hills are no longer used on island pages (the files stay; story pages still use them).
- Sulo is now a small walking lantern (inline SVG): the flame flickers, his legs step only while you scroll, and he faces the way he walks.
- The trail is a footpath. `journey.js` plans it row by row in the free gaps between words, story pictures and pop-up scenes, so it never crosses them, and ends it on the dock. The part behind Sulo is lit.

### E. The end of the trail

- The end is a map seen from above: beach sand, wet sand, rolling foam, rocks, a dock with a bangka where the path ends, then the open sea. The other two islands come in from the left and right edges, drawn from the map outlines, with their names written on them and the travel buttons on top. On phones they stack, one from each side.
- Waves: the foam drawing is twice the screen wide plus one wave and moves by exactly one wave (360), so it rolls with no jump.
- The sea fades to the footer's water color, so there is no seam.
- Fixed on the way: in day mode a focused or hovered travel button had dark text on dark water.

### Checks (A to E together)

- `npm test` pass, `npm run check` 0 errors 0 warnings, `npm run release` builds, `npm run test:browser --workers=1` 75 passed, 3 skipped (mouse-only on phone). New test: the footpath never crosses a story picture, its words or a pop-up scene, and ends on the dock (all 3 islands, desktop and phone). The first run found the path squeezed through pop-up scenes on a 360 px phone; the scenes now leave Sulo's lane free on phones.

- Page weight: Luzon page HTML is 132 KB (20 KB gzipped). The page no longer loads the 405 KB night picture or 142 KB day picture, so it is lighter than before.
- Eye check: desktop 1280 px and phone 375 px, day and night, all three islands; keyboard focus on the travel buttons; no sideways scroll on phone.


### F. Owner's second review (December 7, 2026, "PROMPT FOR IMPROVEMENTS")

- Carabao (Luzon hut pop-up and the Mariang Makiling picture): walks to and fro in front of the hut and turns round at each end (`pace` motion), so it never walks out of its picture.
- Footpath: planned over the whole page at once (a shortest-route search on a grid). It keeps at least 40 px from words and pictures on big screens (10 px on phones), prefers the middle of gaps, turns where the gap is widest, and pays extra to walk by the side stops on the left. All three islands.
- Sulo walks at a steady pace (at most 7 px a frame) toward his scroll spot, so he no longer dashes along sideways and diagonal paths. Big jumps (a stop link) still move him at once.
- Mountain on the hero: lower and a little smaller, so it sits on the far ridge below the island name.
- Living land: every second tree, palm, pine, bush, rice and cane prop sways; flocks of four birds fly across the mountains and the forest and glide down into the trees. Rice stalks in the terraces pop-up sway.
- "The Sun and the Moon": they now circle a point low in the sky, so each rises from the hills and the sun is never clipped. The sky runs a full day in step (sunrise glow, day sky with daylight on the land, sunset glow, night with stars).
- Spirit glow (Lumawig, Melu, Dayapan's spirit): soft fading rings with thin rays instead of a flat disc, and lights cast no paper shadow. Lumawig gets a soft beam down to the sisters.
- Story picture hover: the frame stays still (glow and border only) and the picture zooms inside, so the pointer no longer slips off the bottom-left corner.
- End of the trail: "Where to next?" on its own line (both languages); the next islands are bigger and drawn bulky and simple; the side stops fade away at the end; the radial ripples are replaced by small drifting wave strokes like an old sea map.

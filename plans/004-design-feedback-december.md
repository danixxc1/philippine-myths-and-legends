# 004 · Design feedback, December 2026

Status: proposed
Approval: not yet. The owner's notes came from "PROMPT FOR IMPROVEMENTS.pdf" (December 3, 2026). Build only after the owner picks the order below.

## Goal

Make the site feel more alive and continuous (moving water, wind, a downward journey with Sulo), make the header and reading options easier to use, and make the island zoom smooth. **Not included:** new stories, accounts, or new outside services.

## The owner's notes, grouped

### A. Header and reading options

1. Sticky header that stays put (no drop-down feel). Re-lay out the lantern, search, language and reading options so they don't crowd.
2. Reading options open on hover (and still on click, tap and keyboard). Make each option do more: larger text should also enlarge buttons and spacing; high contrast should also remove see-through panels; reduced motion should also stop the music player's movement and the scenery loops.
3. Music "no effects" button: show a line through the icon when effects are off.
4. More tooltips where things aren't obvious (icons, the lantern, map islands, book controls). Tooltips must also work with keyboard focus and long-press on phones.

### B. Sulo and sound

5. Sulo button reacts on hover. Tapping it makes the header lantern shake, like "I'm here!" (no shake with reduced motion).
6. Soft sound on hover for the three "Pick an island / Read and listen / Meet a story friend" cards (only after the visitor has interacted, and muted when effects are off).

### C. Living scenery

7. Animated waves in the pixel sea on the home map: waves hitting rocks and the shore, then pulling back.
8. Wind: trees, leaves and the hanging lantern on the left of the home hero sway now and then, with a matching soft wind sound.
9. Island path background scrolls with you instead of sitting still.
10. Footer continues the water from above (underwater feel) instead of a sand strip.

### D. Island journey (bigger work)

11. A continuously changing land as you scroll, with Philippine scenes: huts, Mount Mayon, rice terraces, and 3D-feeling characters (for example Mariang Makiling) instead of pictures in a frame. "A pop-up storybook, next level."
12. Remove the double Sulo at the end. Sulo is "us", travelling down the world.
13. "Back to map" becomes a pull tab on the left that flips back to the map like a page.
14. The end of the path is the sea, leading to the next islands, with two real islands to choose from.

### E. Speed and bugs

15. Island zoom-in looks glitchy and laggy. Profile it and fix.
16. Check all animations and images for speed (sizes, off-screen work, how many things animate at once).
17. Bigger hover area on the map so gaps between islands don't flicker.
18. Story page error ("This site can't be reached", `ERR_HTTP2_PROTOCOL_ERROR`). Not reproduced on December 3, 2026: all 32 story pages and their media loaded. See the result below.

## Efficient ways to do the heavy parts

| Idea | Cheap way | Why |
|---|---|---|
| Waves (7, 10) | A few layered sprite strips or SVG shapes moved with CSS `transform`, or one small `<canvas>` that only runs while visible | No video files; pauses off screen |
| Wind (8) | CSS `transform: rotate()` keyframes on separate layers, started at random times | Very cheap for the browser |
| Moving land (9, 11) | Parallax layers moved by scroll position (`transform` only), with phone versions | Avoids repainting big images |
| 3D characters (11) | Layered paper cut-outs with depth (CSS 3D), not a 3D engine | Keeps the site light and works without new packages |
| Zoom (15) | Zoom a pre-scaled image with `transform`, avoid filters and blur during the zoom | Filters on big images are a common cause of lag |

All of these need a reduced-motion version and must keep the CSP (no outside files).

## Suggested order

1. **E** (speed and bugs) and **A** (header and reading options): fixes things that feel broken.
2. **B** (Sulo and sound): small and fun.
3. **C** (living scenery).
4. **D** (island journey): biggest; needs new art.

## Open questions

- Footer: water (your idea) or sand? Recommendation: water, so the page ends in the sea that leads to the next islands (item 14).
- New art for item 11 (huts, Mayon, characters): who makes it, and may we use AI-made art? Recommendation: decide before starting D.

## Result

Not started.

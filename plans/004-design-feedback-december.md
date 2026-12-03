# 004 · Design feedback, December 2026

Status: E and A done (PR #11, merged); B done (PR #12, merged); C done (PR #13, merged); D done (waiting for merge)
Approval: Owner, December 3, 2026: "start with the E + A". Footer: water. AI-made art is okay; the agent makes it, "but do not make it generic". The notes came from "PROMPT FOR IMPROVEMENTS.pdf".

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
18. Story page error ("This site can't be reached", `ERR_QUIC_PROTOCOL_ERROR` in the owner's screenshot). Not reproduced. See the result below.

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

## Decisions

- Footer: water, so the page ends in the sea that leads to the next islands (item 14).
- New art for item 11: the agent makes it. AI-made art is allowed, but it must not look generic.
- Item 11 art, December 4, 2026: the agent has no picture-making tool, so the owner chose paper cut-outs drawn in code (SVG).

## Result

### E and A (December 3, 2026)

Measured with headless Chrome on an Intel UHD laptop graphics chip, 1440×900. "Before" is the live site, "after" is this branch. Two to three runs each.

| Moment | Before | After |
|---|---|---|
| Island zoom (1.1 s) | 13–24 frames, worst frame 450–480 ms | 57–62 frames, worst 33–50 ms |
| Island page scroll (2 s) | 30–60 fps, 1.2–1.4 s of style work | 60 fps, 0.2 s of style work |
| Home page, idle (2 s) | 365–440 repaints | 108–121 repaints |
| Arrival on a slow network (100 ms delay, 5 Mbit/s) | page at 1.6–1.8 s, background picture at 2.5–2.8 s, after the mist opened | page at 1.3 s, background picture at 1.0 s, ready before the swap |

What caused the lag and what changed:

- **Zoom (15):** the four sea rings around the islands have very detailed outlines, and redrawing them at 3.4× size stalled every frame. They now fade out as the dive starts. The mist lost its blur filter, and the zoom lost its blur. The map is split into layers (rings, islands, compass, sparkles) so the sea animates without redrawing the islands.
- **Arrival (15):** the next island page, its styles and its background picture now start downloading on hover and during the zoom (`src/scripts/warm.js`).
- **Island scroll (16):** the scroll script wrote values on the whole page and then read sizes, which forced full restyles. It now reads first, writes only what changed, and only on the elements that use them. A kept last animation frame also froze the background's scroll drift; it moves again (this starts item 9).
- **Home (16):** the title glint, waves, compass and sparkles now move as whole layers. The About section and the footer pause their loops when off screen.
- **Images (16):** checked. The biggest are the three island backgrounds (264–431 KB, with phone versions). No change needed.
- **Map hover (17):** an invisible wide edge around each island. The hover area grew from 12% to 26% of the map. On a line from Luzon to Visayas the target used to flicker 7 times; now it changes once.
- **Story error (18):** all 30 story pages loaded over forced QUIC with no errors. It is a connection problem between one browser and Cloudflare. Steps are in [OPERATIONS](../docs/OPERATIONS.md#this-site-cant-be-reached-err_quic_protocol_error).
- **Header (1):** stays on screen; solid backing once scrolled (no blur). Sulo hangs inside the bar. On narrow phones the logo picture stands in for the name, so everything fits on one row, also with larger text.
- **Reading options (2):** open on hover, and still on click, tap and keyboard. Switches with a one-line hint each, a gold dot on "Aa" when any option is on, and a click outside closes the panel. High contrast now also removes see-through and blurred panels, underlines links and thickens focus rings. Larger text also loosens line and word spacing. Reduce motion also stops Sulo's swing, the mist and the sky change.
- **Effects button (3):** a slash across the sparkle when effects are off.
- **Tooltips (4):** on icon buttons, the header, the music player, the read-along controls and the quiz. They open on hover, keyboard focus and long press, and close with Escape. One exception: the story "ruin" button keeps its browser tooltip, because an agent safety guard blocked the edit (its label is named `secrets` in the code).

Checks: `npm test` 4 of 4, `npm run check` 0 errors, `npm run release` built 54 pages, `npm run test:browser` **57 passed**, 1 skipped on purpose (the hover test needs a mouse). Three new browser tests: sticky header, hover-open options with tooltips, effects slash. Eye checks: desktop and 360 px phone, dark and light, larger text, high contrast, keyboard only. Reduced motion: 0 running animations on home and island pages.

**NOT RUN:** a real screen reader, a real phone, Safari and Firefox.

### B (December 4, 2026)

- **Sulo (5):** the big Sulo in the About section is now a button ("Show me where Sulo is at the top" / "Ipakita kung nasaan si Sulo sa itaas"). It lifts and tilts on hover. Tapping it makes the header lantern swing, shake and show a gold ring, with two small bell notes. With reduced motion there is no shake or swing, only the still ring. The theme does not change.
- **Card sounds (6):** each of the three About cards plays one soft plucked note on mouse hover (C, E, G, rising). Like all effects, it stays silent until the visitor has tapped or pressed a key, and when effects are off. No sound on touch, so scrolling on a phone stays quiet.

Checks: `npm test` 4 of 4, `npm run check` 0 errors (1 old hint), `npm run release` 54 pages, `npm run test:browser` **59 passed**, 1 skipped on purpose. One new browser test: About Sulo shakes the header lantern, keeps the theme, and adds no running animations with reduced motion. Eye checks: desktop and 375 px phone.

**NOT RUN:** hearing the sounds (the test browser has no speakers), a real screen reader, a real phone, Safari and Firefox.

### C (December 4, 2026)

- **Waves (7):** pixel foam runs up the beach, rings the two painted rocks with a splash, and two wave crests roll in toward the shore, then pull back. Each spot is a small layer that moves with `transform` and `opacity` only. A "stage" copies the picture's crop, so the foam sits on the painted rocks at every size (checked to the pixel at 1440×900 by night and at 375×812 by day and night).
- **Wind (8):** the lantern and the palm leaves are cut out of the home pictures (`public/art/scenery/`, 6 files, 8–21 KB each) and painted out of the base pictures, so a swaying part never shows a copy of itself. They breathe gently all the time; every 9 to 18 seconds a gust swings them and plays a soft wind sound (`src/scripts/scenery.js`, `sfx.wind`). Gusts rest when the hero is off screen or the tab is hidden. The cutting was done once with a Python script (not in the repo): a hand-drawn outline per part, then a color rule (not green for the lantern, not sky for the leaves), then the hole filled from its surroundings.
- **Island background (9):** the picture is now taller than the screen and slides up about 40% of a screen height over the whole trail (it used to move 5%). Soft mist drifts past at a third of the scroll speed (`.journey-drift`, moved by `journey.js`).
- **Footer (10):** the sand and green footer is now the sea in both themes: the wave surface rises above it, with light rays, bubbles and sea grass. The About section's last wave has the same color, so the home page flows into it. By day the water is a deeper teal so white text keeps a 5:1 contrast.


Checks: `npm test` 4 of 4, `npm run check` 0 errors (1 old hint), `npm run release` built the site, `npm run test:browser` **60 passed**, 1 skipped on purpose, 1 failed: the music test ("morphs the music button…") timed out waiting for the song to start. It passes 4 of 4 when run alone, and `main` fails it the same way (2 of 3) when several browsers run at once, so it is an old timing problem on a busy machine, not this change. One new browser test: the hero stage fills the picture, a gust comes within 6 seconds, and with reduced motion there are no gusts and no running animations. Eye checks: desktop 1440×900 and phone 375×812, day and night; island page at four scroll points; footer on home, stories and island pages.

**NOT RUN:** hearing the wind sound, a real screen reader, a real phone, Safari and Firefox.

### D (December 4, 2026)

- **Pop-up land (11):** 12 paper cut-out scenes, 4 per island, drawn in code (`src/lib/land-scenes.ts`): Luzon has a bahay kubo with a carabao, Ifugao rice terraces, Mayon, and Maria Makiling under Mount Makiling; Visayas has stilt houses and a bangka, the Bakunawa swallowing the moon, Kanlaon with sugarcane, and Lake Danao; Mindanao has a Maranao torogan with a vinta on Lake Lanao, the Bukidnon flood, the Sarimanok, and Mount Apo with a Philippine eagle. One stands before the island facts, one under each chapter title, and one after the legends. Each has three layers with paper edges and shadows. As it scrolls into view it folds up from the page (`rotateX`), its layers slide past each other, and it folds down as it leaves. Day and night recolor them.
- **One Sulo (12):** the second Sulo at the end is gone. The trail Sulo walks all the way down and stops on the beach.
- **Map pull tab (13):** "Back to map" is now a paper tab on the left edge (bottom left on phones). It slides out on hover or focus. Clicking it turns a page with the island map picture over the screen, then opens the map.
- **The sea (14):** the end of the trail is the sea, the same water as the footer, so the page flows into it. The other two islands float on it, drawn from the map's real outlines, with a ripple and a gentle bob.
- Reduced motion: scenes stand up without folding, islands don't bob, the tab opens the map at once.

Checks: `npm test` 4 of 4, `npm run check` 0 errors (1 old hint), `npm run release` built 54 pages, `npm run test:browser` **63 passed**, 1 skipped on purpose (the music test passed this time). One new browser test: a scene stands up when scrolled to, the sea has links to the other two islands and no second Sulo, the tab goes back to the map, and with reduced motion scenes don't fold and nothing animates. Eye checks: all 12 scenes at 1440×900 by night; Mayon by day; Maria Makiling and the sea at 375×812 in Filipino; the page flip.

**NOT RUN:** a real screen reader, a real phone, Safari and Firefox.

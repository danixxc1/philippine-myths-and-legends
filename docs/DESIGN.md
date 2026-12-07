# Design

How the site should look, move and sound. Read this before any UI change. The values live in code; this file says where and the rules for using them.

## Feel

A warm, hand-made storybook at night by the sea: pixel-art titles, painted scenery, a glowing lantern, soft sounds. Playful for a 6-year-old, still calm enough to read in.

## Where things live

| Thing | Where | Rule |
|---|---|---|
| Colors, fonts | `src/styles/site.css` (`:root`), dark/light in `src/styles/theme.css` | Use the `--` tokens. No new hard-coded colors in pages. |
| Fonts | Atkinson Hyperlegible Next (reading), Silkscreen (pixel titles) | Pixel font for short titles only, never for paragraphs. |
| Island colors | `--luzon`, `--visayas`, `--mindanao` | Same color for an island everywhere. |
| Components | `src/components/` (Sulo, IslandMap, StoryBook, Quiz, MusicPlayer…) | Fix a look in the component, not per page. |
| Motion and sound | `src/scripts/` (`interactions.js`, `journey.js`, `lantern.js`, `scenery.js`, `sound.js`) | See motion rules below. |
| Scenery | `public/art/` (`.webp`, with phone versions) | Keep files small; give phones their own crop. |
| Pop-up scenes on the island journey | `src/lib/land-scenes.ts` (drawings), `src/components/LandStage.astro` | Paper cut-outs drawn in code, three layers each. Colors come from classes in `journey.css`, so day and night recolor them. No image files. |
| Story pictures on island pages | `src/lib/story-art.ts`, `src/components/StoryArt.astro` | One paper cut-out per story, same style as the pop-up scenes, with its own sky. Island pages only; story pages and "Find a story" keep their pictures. |
| The land under the island journey | `src/lib/journey-land.ts`, `src/components/JourneyLand.astro` | One tall map drawn in code: bands from mountains to beach (for Luzon: peaks, rice terraces, forest, river, town, beach). Ground stretches to fill its band; props (trees, huts, rocks) keep their size and are `<use>` copies of one shared set of shapes. |
| Swaying parts of the home picture | `public/art/scenery/` (lantern and palm leaves, cut out of `lantern-coast*.webp`) | The home pictures have these parts painted out. If you replace a home picture, cut its parts again and update their places in `home.css`, or the lantern goes missing. |

## Accessibility rules

Every change must pass these. Browser tests check many of them with axe (an automatic accessibility checker).

- **Keyboard:** everything you can click, you can reach with Tab and use with Enter or Space. Focus is always visible.
- **Screen readers:** every button has a name that matches its visible label. Pictures have alt text in both languages.
- **Contrast:** text meets WCAG AA (the standard accessibility checklist), 4.5:1 for normal text. High-contrast mode goes further.
- **Reduced motion:** when the device or the site setting asks for it, nothing slides, zooms or swings. Art and links stay in place.
- **Sound:** nothing loud or sudden. The island journey plays no sound as you scroll from part to part. Music starts off and plays only after the visitor presses play. Music and effects can always be turned off. Hover sounds (map islands, the About cards) play only after the visitor has tapped or pressed a key, and only with a mouse.
- **Text size:** at least 14 px for labels, 16 px for anything to read.
- **Phones:** tap targets at least 44 px. Nothing covers buttons (the footer and music dock must leave room).
- **Reading:** short lines, generous spacing, a clear font. Never put a story paragraph in the pixel font.

## Motion rules

- Animate only `transform` and `opacity`. They are cheap for the browser.
- Animate whole layers, not parts inside a drawing. A moving part inside an SVG makes the browser redraw the whole drawing every frame. Give it its own `<svg>` or HTML element (see the island map in `IslandMap.astro`).
- No `filter: blur()` or `backdrop-filter` on things that move, zoom or sit on top of moving scenery.
- Scroll effects: read all sizes first, then write. Set scroll values (`--p`) only on the elements that use them, never on a big parent.
- Stop or pause animations that are off screen. Add `data-pause-offscreen` to a section and its loops rest while it is out of view.
- Every animation has a reduced-motion version.
- **Living scenery:** pieces placed on a painted picture go in a "stage" that copies the picture's crop (`.hero-stage` in `home.css`), so they stay on the right rock at every screen size. The home sea has foam that runs up the sand and around the rocks; a gust moves the lantern and palm leaves every 9 to 18 seconds with a soft wind sound. On an island page the land scrolls under you, from the mountains down to the beach, with mist drifting past; some trees, palms and rice stalks rock in the wind, and small flocks of birds fly across the mountains and the forest and glide down into the trees. Sulo, a small walking lantern with a flickering flame, walks a footpath that `journey.js` plans over the whole page at once, keeping well clear of every word and picture (at least 40 px on big screens) and turning where the gap is widest; the path behind him is lit. He walks at a steady pace toward the spot that matches your scroll, so he never dashes along the paths that run sideways. Story pictures and pop-up scenes move gently (leaves and rice sway, water ripples, the carabao walks to and fro in front of the hut and turns at each end, never leaving its picture) and pause off screen. In "The Sun and the Moon" the sky runs through a whole day in step with the sun and moon: sunrise glow, blue day sky, sunset glow, then night with stars. Lights (spirit glows, beams) cast no paper shadow. Hovering a story picture lights its frame and zooms the picture inside; the frame itself stays still, so the pointer never slips off its edge. Story rows alternate sides down the whole page. Between its chapters, paper cut-out scenes (Mayon, rice terraces, Maria Makiling, the Bakunawa, the Sarimanok and more) fold up like a pop-up book as you reach them, and fold down as you leave. The end of the trail is a map seen from above: sand, foam rolling onto the shore, rocks, then the open sea, marked with small drifting wave strokes like an old map, with the other two islands coming in from the left and right edges, drawn big and simple (thick outlines join the small bays and islets), their names written on them like map labels and their travel buttons on top. The side stops fade away at the end so they never sit on the islands. Sulo's path ends at a dock with a bangka. The foam loops with no seam: the drawing is wider than the screen by one wave, and moves by exactly one wave. The sea runs into the footer with no line between them. The map tab on the left slides out smoothly on hover (no bounce, no gap); pulled, it slides further out and the island page fades into the map. The footer is the sea: a wavy surface, light rays, bubbles and sea grass. With reduced motion all of this stands still: Sulo does not walk and his flame does not flicker, the story pictures, trees and shore foam stop, the birds and the day-cycle sky are hidden, the foam is hidden, the pop-up scenes stand up without folding, and the map tab goes straight to the map.

## Header, reading options and tooltips

- The header stays on screen (no hiding on scroll). Sulo hangs inside the header bar. Tapping Sulo switches day and night with one soft cross-fade of the whole page (no sky sweep).
- Reading options open on hover, click, tap or keyboard. Each switch has a one-line hint. A gold dot on "Aa" means an option is on.
- Tooltips: add `data-tip="text"` for an explanation, or an empty `data-tip` to show the `aria-label` on icon-only buttons. They open on hover, keyboard focus and long press, and close with Escape (`src/scripts/tooltips.js`). Only one tip shows at a time: moving to another button closes the old tip, even if the new button has none. `data-tip-side="start"` puts a tip beside its button instead of below it (Sulo uses it, so his tip covers no other button). Don't use `title`: it would show a second tooltip.

## Lessons from this project

Ideas that worked well here and are worth reusing:

- **One guide character** (Sulo) ties the header, the path, the quiz and the day/night switch together. Tapping the big Sulo in the About section makes the header Sulo shake and ring ("I'm here!"); with reduced motion it only shows the ring.
- **Scroll as a journey:** the island page is one continuous path instead of separate pages.
- **Read-along:** word timings next to the MP3 make narration teach reading, not just play audio.
- **One question at a time** with instant feedback keeps quizzes friendly for young kids.

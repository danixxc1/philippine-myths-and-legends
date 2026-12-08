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
- **Living scenery:** pieces placed on a painted picture go in a "stage" that copies the picture's crop (`.hero-stage` in `home.css`), so they stay on the right rock at every screen size. The home sea has foam that runs up the sand and around the rocks; a gust moves the lantern and palm leaves every 9 to 18 seconds with a soft wind sound. On an island page the land scrolls under you, from the mountains down to the beach, with mist drifting past; some trees, palms and rice stalks rock in the wind, and small flocks of birds fly across the mountains and the forest and glide down into the trees. Sulo, a small walking lantern with a flickering flame, walks a footpath that `journey.js` plans over the whole page at once, keeping well clear of every word and picture (at least 40 px on big screens) and turning where the gap is widest; the path behind him is lit. He keeps up with your scroll: each frame he closes most of the gap to his spot (at most 48 px a frame), so he moves with the page but never jumps along a long sideways path. Story pictures and pop-up scenes move gently (leaves and rice sway, water ripples, the carabao walks to and fro in front of the hut and turns at each end, never leaving its picture) and pause off screen. In "The Sun and the Moon" the sky runs through a whole day in step with the sun and moon: sunrise glow, blue day sky, sunset glow, then night with stars. Lights (spirit glows, beams) cast no paper shadow. Hovering a story picture lights its frame and zooms the picture inside; the frame itself stays still, so the pointer never slips off its edge. Story rows alternate sides down the whole page. Between its chapters, paper cut-out scenes (Mayon, rice terraces, Maria Makiling, the Bakunawa, the Sarimanok and more) fold up like a pop-up book as you reach them, and fold down as you leave. The end of the trail is a map seen from above: sand, foam rolling onto the shore, rocks, then the open sea, marked with small drifting wave strokes like an old map, and a corner of each of the other two islands in the bottom-left and bottom-right corners, right above the footer: green land with sand and foam, one landmark each (Mayon, the Chocolate Hills, Mount Apo), two swaying palms and small native animals as paper cut-outs (a carabao and a maya bird on Luzon, a tarsier on Visayas, a Philippine eagle and a kalaw hornbill over Mindanao), their names written on them like map labels and their travel buttons on top. Hovering an island lifts it and its palms sway faster. On big screens the side stops rise a little at the end, so they stay clear of the island below them; on phones (where the stops sit at the bottom) they fade away. Sulo's path ends at a dock with a bangka. The foam loops with no seam: the drawing is wider than the screen by one wave, and moves by exactly one wave. Between the islands the sea floor has corals and sea grass, and a few small fish and bubbles go by (transform and opacity only, paused off screen). The sea runs into the footer with no line between them. The map tab on the left is one box of paper (the shared `.pull-tab` in `site.css`, which starts past the screen edge, so there is no seam or gap); it slides out smoothly on hover (no bounce); pulled, it slides further out and the island page fades into the map. The footer is the sea: a wavy surface, light rays, bubbles and sea grass, and now and then a sea creature swims across (a pagong, a fish going right, a squid going left), each on its own long loop, decoration only. With reduced motion all of this stands still: Sulo does not walk and his flame does not flicker, the story pictures, trees, island animals, sea grass and shore foam stop, the birds, fish, footer swimmers and the day-cycle sky are hidden, the foam is hidden, the pop-up scenes stand up without folding, and the map tab goes straight to the map.

## Header, reading options and tooltips

- The header stays on screen (no hiding on scroll). Sulo hangs inside the header bar. Tapping Sulo switches day and night with one soft cross-fade of the whole page (no sky sweep).
- Reading options open on hover, click, tap or keyboard. Each switch has a one-line hint. A gold dot on "Aa" means an option is on.
- Tooltips: add `data-tip="text"` for an explanation, or an empty `data-tip` to show the `aria-label` on icon-only buttons. They open on hover, keyboard focus and long press, and close with Escape (`src/scripts/tooltips.js`). Only one tip shows at a time: moving to another button closes the old tip, even if the new button has none. `data-tip-side="start"` puts a tip beside its button instead of below it (Sulo uses it, so his tip covers no other button). Don't use `title`: it would show a second tooltip.

## Lessons from this project

Ideas that worked well here and are worth reusing:

- **One guide character** (Sulo) ties the header, the path, the quiz and the day/night switch together. Tapping the big Sulo in the About section makes the header Sulo shake and ring ("I'm here!"); with reduced motion it only shows the ring.
- **Scroll as a journey:** the island page is one continuous path instead of separate pages.
- **Read-along:** word timings next to the MP3 make narration teach reading, not just play audio. On bigger screens the play bar stays under the header while you read, so pause is always in reach (on phones it would cover the page). Turning a page by hand (button, tap, swipe or arrow key) stops the voice, so it never pulls the book back.
- **The storybook** (`StoryBook.astro`, `story.js`, `storybook.css`): closed, the book lies in the middle with its cloth cover up (a foil frame, the title in foil, the story's motif, the story picture in an arched window). Each story has its own cloth, gold or silver foil and motif in `src/lib/story-themes.ts` (the Sun and the Moon: night-blue cloth, silver, a sun and moon); a story without an entry gets its island's look. It opens like a real book: the cover swings left and shows its endpaper, the title page is on the right, and the page under a turning leaf only shows as the leaf lifts. Opening and closing are one 1.25 s timeline: the cover and the book's slide move together, and the left half of the back board goes or comes back while the cover hides it. The leaf is taken away when its animation ends (with a 2 s safety timer), so nothing flashes; it stays in front of the still page copies the whole turn (`translateZ` before `rotateY`) and has no skew, so it never hangs over the page stack. The left page stack shows only once the cover has landed. Only the glowing page corners turn a page ("Turn the page" / "Turn back a page"; the curl grows on hover); a click elsewhere on the page never does, so a missed word tap is safe. Swipe, arrow keys and the buttons under the book still turn pages. "Previous page" on the first pages closes it again; "Read the story" opens it again. Phones show one page at a time and no cover.
- **Tap a word:** the narration is loaded once as a local copy (a blob) the first time the reader plays or taps a word, because the host answers part requests with the whole file and the browser then cannot jump inside it. A silent start keeps the tap's permission to play while the copy loads.
- **Story page backdrop:** the hero shows the story's own sky (night, dusk or dawn from `story-art.ts`), stars by night, and the story's paper scene faded at the foot (styles shared in `paper-art.css`). The scene brings its own sun or moon; the sky adds none, so there is never a second one. The scene is not clipped at its top and runs a little past the sides and foot, so no paper edge or flat cut shows. It pauses off screen. The story secrets ruin shows at the bottom left from the top of the page.
- **Quiz pull tab:** after "Maybe later", the host waits in a pull tab at the bottom left, above the ruin, with the host's face and "Quiz" ("Pagsusulit"). It uses the same `.pull-tab` as "Back to map".
- **Breadcrumb:** two small pills ("Back to stories", the island), no underline.
- **Story pages:** the background is drawn, not a picture: a night sky with stars over the story's paper scene (day recolors it), and a calm lamplit color behind the book. Under the quiz, "Back to stories", "Previous story" and "Next story" are matching buttons on one line.
- **Scrollbar:** one glowing bar floats over the page on computers (`scrollbar.js`); the browser's own bar is hidden. Astro resets the `<html>` classes on each move between pages, so `mountScrollbar` adds the hiding class back every time.
- **One question at a time** with instant feedback keeps quizzes friendly for young kids.

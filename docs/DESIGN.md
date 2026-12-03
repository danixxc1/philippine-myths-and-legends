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
| Motion and sound | `src/scripts/` (`interactions.js`, `journey.js`, `lantern.js`, `sound.js`) | See motion rules below. |
| Scenery | `public/art/` (`.webp`, with phone versions) | Keep files small; give phones their own crop. |

## Accessibility rules

Every change must pass these. Browser tests check many of them with axe (an automatic accessibility checker).

- **Keyboard:** everything you can click, you can reach with Tab and use with Enter or Space. Focus is always visible.
- **Screen readers:** every button has a name that matches its visible label. Pictures have alt text in both languages.
- **Contrast:** text meets WCAG AA (the standard accessibility checklist), 4.5:1 for normal text. High-contrast mode goes further.
- **Reduced motion:** when the device or the site setting asks for it, nothing slides, zooms or swings. Art and links stay in place.
- **Sound:** nothing loud or sudden. Music starts off and plays only after the visitor presses play. Music and effects can always be turned off.
- **Text size:** at least 14 px for labels, 16 px for anything to read.
- **Phones:** tap targets at least 44 px. Nothing covers buttons (the footer and music dock must leave room).
- **Reading:** short lines, generous spacing, a clear font. Never put a story paragraph in the pixel font.

## Motion rules

- Animate only `transform` and `opacity`. They are cheap for the browser.
- Stop or pause animations that are off screen.
- Every animation has a reduced-motion version.

## Lessons from this project

Ideas that worked well here and are worth reusing:

- **One guide character** (Sulo) ties the header, the path, the quiz and the day/night switch together.
- **Scroll as a journey:** the island page is one continuous path instead of separate pages.
- **Read-along:** word timings next to the MP3 make narration teach reading, not just play audio.
- **One question at a time** with instant feedback keeps quizzes friendly for young kids.

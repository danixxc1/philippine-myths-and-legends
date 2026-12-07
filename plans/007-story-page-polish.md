# 007 · Story page polish: tap a word, smooth book, story themes

Status: done, merged to main on December 8, 2026 (PR #19)
Approval: the owner said yes to the plan as written in chat on December 8, 2026, and added notes 12-14 (trail end and footer life). Quiz tab: the pull-tab option (recommended) is agreed with the plan. Work is on one branch with one PR; the owner approves the merge.

## Goal

The story page feels as finished as the map and island pages. **Not included:** new stories, new packages, Blender or 3D renders, hosting changes. Notes 12-14 touch the island page's trail end and the shared footer too.

## The owner's notes (December 8, 2026)

1. Tapping a word reads from the start, not from that word, and pulls the book back to page 1.
2. "Back to map" pull tab shows a thin vertical line when pulled.
3. Clicking inside a page turns it. A missed word tap turns the page by mistake.
4. After a page flip, what was under the leaf flashes for a split second.
5. Closing the book: the pieces don't move together.
6. Each story's book needs its own cover, as personal as the quiz host (the Moon).
7. The small quiz tab on the right looks unfinished and sits where the scrollbar appears.
8. "Read the story" should open the book even after the reader closed it.
9. The "Back to stories / Luzon" underline looks ugly.
10. Night mode on the story page shows no moon; the backdrop does not follow the theme.
11. The backdrop should change per story (or at least per island).
12. Trail end (island page): the next-island corners should be green land, not blue-teal. Keep the hills and details. Add life: palms swaying, small Philippine animals and birds on the islands.
13. Trail end sea: looks bland. Add life, such as corals.
14. Footer: a sea creature now and then swims across, left to right or back, as a fun twist: a fish, a squid, or a pagong (sea turtle).

## Facts found

- **1, cause found:** the live host answers a "range" request (asking for part of a file) with the whole file, `200` and no `Accept-Ranges`. So the browser marks the narration as not seekable (`audio.seekable` is `0 to 0`). Setting `currentTime` to 41.3 s gives 0. Checked on the live site, `sun-and-moon-en.mp3`. The code that jumps to the word is fine.
- **2:** the tab is two boxes: the tab and a `::before` strip that fills the gap at the left edge (`journey.css` 596-629). The seam between them shows as a hairline.
- **3:** `story.js` turns the page on any click in the book's left or right half.
- **4:** `story.js` removes the flipping leaf on a 960 ms timer, while the CSS animation is 950 ms and starts a frame or more later. If the page is busy, the leaf is removed before it lands. Also, copied pages hold lazy images that may redraw. To confirm while building.
- **5:** closing uses three timings: cover 1.25 s, cover back 0.9 s, and the left page hidden at once.
- **6, 10, 11:** `story-guides.ts` already has a host per story. `story-art.ts` already has a drawn paper scene per story, with sky `night`, `dusk` or `dawn`, used only on island pages. The story page backdrop is one shared sky (`illustrated-reading.css` 91-130, 374-400).
- **7:** the quiz tab is a fixed button on the right edge (`storybook.css` 411-424).
- **8:** "Read the story" is a plain link to `#story-reader`; the book opens only once, on first view.
- **9:** `.breadcrumb` in `site.css` 567 uses the default link underline.

## Decisions

- **Quiz tab (note 7):** agreed: removing the floating tab and adding a second pull tab under "Back to map" style, bottom-left beside the ruin, with the host's face and "Quiz". The invite at the end of the story stays. - **Page-turn hint (note 3):** agreed: a soft glowing page corner that curls a little on hover, and turns the page only when clicked. On phones, swipe stays.

## Risks

- CSP (the list of what a page may load) gets `blob:` for media, needed for fix 1. Small, same-site only.
- Each narration file (about 0.3 MB) downloads in full when the reader first presses play or taps a word.
- 15 stories get a cover and backdrop setting each. Stories without a strong look fall back to their island's look.
- More moving art on the island page and footer: keep it light (pause off screen, `.webp` or inline SVG only).

## Steps (all on `feature/007-story-page-polish`)

| # | Change (files) | Check |
|---|---|---|
| 1 | Tap a word: load the narration once as a local copy (blob) so seeking always works; CSP `media-src 'self' blob:` (`story.js`, `public/_headers`) | New browser test: tap a word on the last text page, audio starts there, page stays |
| 2 | One-piece pull tab, no seam (`journey.css`) | Eye check pulled tab, day and night |
| 3 | Clicks inside pages no longer turn; glowing corner turns instead (`story.js`, `storybook.css`, `locale.ts` for its label) | Browser test: click text does not turn; corner does; keyboard and swipe still work |
| 4 | Leaf removed on `animationend`, with a longer safety timer; images in copies kept decoded (`story.js`) | Frame-by-frame recording of a flip; no flash |
| 5 | Close: cover, back board and pages on one timeline (`storybook.css`, `story.js`) | Recording of close and open |
| 6 | Story looks: one `story-themes.ts` with cloth color, gold or silver ink, motif and sky per story; cover uses it (`StoryBook.astro`, `storybook.css`) | Eye check 3 stories |
| 7 | Quiz pull tab per the answer above (`Quiz.astro`, `story.js`, `storybook.css`) | Phone and desktop; no scrollbar overlap |
| 8 | "Read the story" opens a closed book after scrolling (`story.js`) | Browser test: close, click link, book opens |
| 9 | Breadcrumb as two small pills, no underline (`site.css`, `[slug].astro`) | Eye check, focus ring visible |
| 10-11 | Story backdrop follows the theme (sun by day, moon and stars by night) and uses the story's own sky and paper scene from `story-art.ts`, faded behind the hero (`[slug].astro`, `illustrated-reading.css`) | Eye check day and night on 3 stories, reduced motion |
| 12 | Trail-end islands green, keep hills; palms sway (some already do, `journey.css` 411); small native animals and birds (e.g. maya bird, kalaw hornbill, tarsier on Visayas, carabao, Philippine eagle over Mindanao) as paper cut-outs (`[island]/index.astro`, `journey.css`) | Eye check day and night, phone 375 and desktop 1440, reduced motion |
| 13 | Trail-end sea: corals, sea grass, a few small fish, bubbles; transform and opacity only, paused off screen (`[island]/index.astro`, `journey.css`) | Same, plus no frame drops in a performance trace |
| 14 | Footer swimmer: a pagong (sea turtle), fish or squid crosses now and then, either way; decorative (`aria-hidden`), hidden with reduced motion (`Frame.astro` or footer component, `site.css`) | Eye check, reduced motion, no scrollbar or layout shift |
| 15 | Docs: DESIGN (book, tabs, trail end, footer swimmer), SECURITY (CSP) | Read through |

Then the [required checks](../docs/DEVELOPMENT.md#checks) and one PR.

## Release and rollback

A merge to `main` publishes. Roll back by reverting the PR. The owner approves the merge.

## Result

Built all 15 steps on `feature/007-story-page-polish`.

- **1 Tap a word:** the narration loads once as a blob (a local copy) on the first play or word tap; CSP `media-src 'self' blob:`. A silent start keeps the tap's permission to play while it loads. Checked: the voice starts at the tapped word and the page stays (browser test).
- **2 Pull tab:** "Back to map" is one box (shared `.pull-tab` in `site.css`), no `::before` strip. Checked pulled, day and night: no seam.
- **3 Corners:** clicks on a page no longer turn it; glowing corners do ("Turn the page" / "Ilipat ang pahina"). Swipe, arrows and buttons unchanged.
- **4 Flip:** the leaf goes on `animationend` (2 s safety timer); copied pictures load eagerly. The hidden Browser pane runs no animations, so the timing was checked by a Playwright test in headless Chrome, not by a frame-by-frame recording.
- **5 Close:** cover, slide and back board share one 1.25 s timeline; the back board no longer slides (that was a layout transition).
- **6 Looks:** `src/lib/story-themes.ts`, with a cloth, gold or silver foil and motif for each of the 15 stories, and island fallbacks. Sky comes from `story-art.ts`. Checked: Sun and Moon, Bakunawa, Sarimanok.
- **7 Quiz tab:** bottom-left pull tab above the ruin, host face and "Quiz" / "Pagsusulit". Checked at 375 and 1440.
- **8 Read the story** opens a closed book after the scroll (browser test).
- **9 Breadcrumb:** two pills, no underline, focus ring kept.
- **10-11 Backdrop:** the story's sky, the moon by night and the sun by day, and the faded paper scene; it pauses off screen. Paper-art styles moved to `paper-art.css`, shared by island and story pages.
- **12 Trail end:** green islands; carabao and maya (Luzon), tarsier (Visayas), eagle and kalaw (Mindanao).
- **13 Sea:** corals, sea grass, three fish and bubbles; they stop with reduced motion and pause off screen. A performance trace was NOT RUN (the hidden pane does not render frames).
- **14 Footer:** a pagong, a fish and a squid cross now and then; they are hidden with reduced motion.
- **15 Docs:** DESIGN and SECURITY updated.

Checks: `npm test` 4/4 pass; `npm run check` 0 errors, 0 warnings; `npm run release` built 54 pages; `npm run test:browser` 83 passed, 5 skipped (as before). New browser tests: tap a word past the first pages; only the corner turns; "Read the story" reopens the book.

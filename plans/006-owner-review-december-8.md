# 006 · Owner's review: trail end, scrollbar, storybook, story page

Status: done, merged to main on December 8, 2026 (PR #18)
Approval: the owner asked for these fixes in chat on December 8, 2026 ("do the prompt", PROMPT.pdf, plus the serpent, scrollbar and Sulo's speed). Work is on one branch with one PR; the owner approves the merge.

## Goal

Fix what the owner flagged. **Not included:** new stories, new packages, hosting changes.

## The owner's notes

1. Visayas: the Bakunawa's head is not joined to its neck (pop-up scene).
2. Two scrollbars side by side. Keep only the glowing one.
3. Sulo walks too slowly. Make him keep up with the scroll.
4. End of the trail: the next islands as simple corners in the bottom-left and bottom-right, just above the footer, with labels and hover. The side stops must not clip the islands.
5. Storybook: the voice can't be paused; turning a page while it talks doesn't stop it and it pulls the book back; the cover looks poor; you can't go back to the cover, and the closed cover should be in the middle; the next page shows before it should (the title page appeared before the cover lifted).
6. "Back to stories" and "Next story" don't line up.
7. The whole story page background needs fixing.

## Facts found

- Scrollbar: Astro's client router copies the new page's `<html>` attributes on each move, which removed `overlay-scroll`; `mountScrollbar` never added it back, so the native bar showed beside the overlay one.
- Bakunawa: the neck path ended at (230, 110), 40 units below the head at (220-268, 50-86) (`land-scenes.ts`); the story picture had the same gap. The tail also dipped below the board.
- Sulo: `walkSulo` moved at most 7 px a frame.
- Pause: works on the button, but the play bar scrolled out of view while reading, so it was out of reach.

## Steps (all on `feature/006-owner-review-fixes`)

| # | Change (files) | Check |
|---|---|---|
| 1 | Serpent neck and tail (`land-scenes.ts`, `story-art.ts`) | Eye check Visayas myths scene |
| 2 | Scrollbar class kept after page moves (`scrollbar.js`) | Soft navigation in the browser: `clientWidth === innerWidth` |
| 3 | Sulo stride: 35% of the gap, 2 to 48 px a frame (`journey.js`) | Eye check scroll |
| 4 | Island corners, labels, hover, stops (island page, `journey.css`) | Desktop 1440 and phone 375 |
| 5 | Book: endpaper and title page, close to cover, centered cover, new cover, pause on manual turn, sticky play bar (`StoryBook.astro`, `story.js`, `storybook.css`, `locale.ts`) | New browser tests; eye check opening, turning, closing |
| 6 | Story buttons in one row (`[slug].astro`, `storybook.css`) | Eye check desktop and phone |
| 7 | Drawn story backdrop (`[slug].astro`, `illustrated-reading.css`) | Eye check day and night |

## Result

All seven notes are fixed on one branch, merged with [PR #18](https://github.com/danixxc1/philippine-myths-and-legends/pull/18).

- Pause: the button worked; the bar scrolled out of reach while reading. It now sticks under the header on screens 47 rem and wider (on phones it would cover the page).
- Book tests: a new test closes the book to a centered cover and opens it again; another checks that a hand page turn stops the narrator. "Previous page" on page 1 is now enabled on a spread (it closes the book).

### Checks (agent, December 8, 2026, commit 8cf1021)

- `npm test`: 4 passed.
- `npm run check`: 0 errors, 0 warnings (2 hints, also on `main`).
- `npm run release`: build finished.
- `npm run test:browser --workers=1`: 78 passed, 4 skipped (mouse-only, and the cover test on phone). The first run found an inline `style` on the island palms (CSP test) and a test that saw the turning leaf's copy of "The End"; both fixed before the commit. "Travels from the map into an island journey" failed once and passed on rerun (the older local flake noted in plan 005).
- Hosted: GitHub `verify` passed on the PR.
- Eye check: desktop 1440 and phone 375, trail end, storybook open, turn and close, story page day and night.

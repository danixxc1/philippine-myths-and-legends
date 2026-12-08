# 008 · Story page fixes: one sun or moon, seamless backdrop, book stack, story secrets

Status: done, merged to main on December 8, 2026 (PR #20)
Approval: the owner asked in chat on December 8, 2026 to fix these notes and save progress (merge). Small fixes on one branch, one PR.

## Goal

The owner's notes (PDF and screen recording, December 8, 2026):

1. The story page shows two suns or moons. Keep the one in the story's paper scene; remove the top-right sun/moon that swaps with the lamp (day/night) button. Its glow was also off-center.
2. The paper scene behind the hero shows a flat cut and light edges where it ends, worse when the clip art is enlarged.
3. Book: the page stack at the bottom shows ahead of the turning page; the recording also shows the old page flashing after a turn.
4. "Story secrets" disappears at the very top of the story page. It should always show.

**Not included:** new art, new packages, hosting changes.

## Facts found

- **1:** `.story-orb` in `[slug].astro` plus a radial glow in `.story-scenery` drawn at a different spot (`illustrated-reading.css`). All 15 stories have a paper scene, so the orb is never the only sun or moon.
- **2:** `.story-art` has `overflow: clip`. On a wide screen the 16:9 scene is taller than its box, so the mountain tops are cut flat. The paper edge line (`--edge` stroke) and the 2 px shadow offset show at the left and right edges, and some far-hill shapes slope in from the corners (`story-art.ts`).
- **3a:** the left page stack (`.book-edges::before`) was hidden only while `closed` or `closing`, so it appeared the moment the cover started to open.
- **3b:** the leaf used `rotateY(…) translateZ(1px)`. After a half turn that puts it 1 px *behind* the still page copy, and inside a 3D scene depth wins over `z-index`, so the old page showed through at the end of the turn. The `skewY` also made the leaf hang below the page over the stack.
- **4:** `story.js` showed the ruin only once the hero was off screen.

## Steps (all on `feature/008-story-backdrop-fixes`)

| # | Change (files) | Check |
|---|---|---|
| 1 | Remove the orb and its glow (`[slug].astro`, `illustrated-reading.css`) | Screenshots, day and night, 1440 and 375 |
| 2 | Backdrop not clipped, runs 3% past the sides and foot (`illustrated-reading.css`); far hills reach the picture edges (`story-art.ts`) | Same screenshots |
| 3 | Left stack only when `open`; leaf `translateZ(2px)` before `rotateY`, no skew (`storybook.css`) | Leaf matrix at the end of a turn: z = +2 |
| 4 | Ruin always visible; glow button and phone music player make room (`story.js`, `illustrated-reading.css`, `storybook.css`); test updated (`tests/site.spec.ts`) | Browser test |
| 5 | DESIGN updated | Read through |

## Result

Built all 5 steps.

- Headless Chrome screenshots (Lumawig on Earth, the Sun and the Moon; 1440×900 and 375×812; day and night): no top sun or moon, no flat cut or edge line, ruin visible at the top, ruin above the open music player on a phone, glow button beside the ruin.
- Leaf at 99.9% of a backward turn: `matrix3d(… 0, 0, 2, 1)`, in front of the still copy.
- Left page stack: `display: block` when open, hidden while the cover moves.
- `npm test` 4/4 pass; `npm run check` 0 errors, 0 warnings; `npm run release` built 54 pages; `npm run test:browser` 82 passed, 5 skipped, 1 failed (mobile quiz test, a timing flake: it passed 3 of 3 when run alone with `npx playwright test -g "runs the quiz one question" --project=mobile --repeat-each=3`).
- A frame-by-frame recording of the flip was NOT RUN (headless screenshots are too slow to catch a 0.95 s turn); the depth fix was checked from the leaf's computed transform.

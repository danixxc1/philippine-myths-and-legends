# 003 · Accessibility check

Status: items 1 to 7 and 9 fixed; item 8 checked
Approval: Owner, December 3, 2026: "start the accessibility check." Fixes approved the same day: "add all accessibility item fixes."

## Goal

Find what stops kids, families and teachers from using the site: WCAG 2.2 AA (the standard accessibility checklist), keyboard and screen reader use, low vision and colour blindness, motion and sound sensitivity, and reading and attention differences (dyslexia, ADHD, autism).

## How it was checked (December 3, 2026)

| Check | Result |
|---|---|
| `npm run release`, then `npm run test:browser` | Build OK (54 pages). **46 of 46** browser tests passed. |
| Deeper audit (a one-off script, not in the repo) | 10 pages (home, island, story list, story, 404; both languages) × 5 setups (desktop, phone, phone with larger text + high contrast, reduced motion, light theme) = 50 page checks |
| axe with WCAG 2.0–2.2 A/AA and best-practice rules | **0 problems** on all 50 |
| Keyboard, focus, target size, text size, text spacing, sound, console errors | Problems listed below |
| Eye check in the browser | Confirmed the hidden-button focus problem |

**NOT RUN:** a real screen reader (NVDA or VoiceOver), colour-blindness simulation, testing with real kids. Automated tools catch only some problems.

## What we found

| # | Problem | Who it affects | Rule | Fix |
|---|---|---|---|---|
| 1 | **Music starts by itself** on every page where the browser allows it. | Screen-reader users (it talks over the reader), autistic kids and anyone sound-sensitive | WCAG 1.4.2 is met because there's a pause button, but it's a poor default for kids | Start with music off. Turn it on with one clear button, and remember the choice. |
| 2 | **The hidden "Where this story comes from" button** gets keyboard focus while invisible (opacity 0). | Keyboard users | 2.4.7 Focus visible, 2.4.11 Focus not obscured | Show it when focused, or keep it out of the Tab order until it appears. |
| 3 | **Inline styles are blocked by our own CSP.** Star positions, letter-by-letter title animation and reveal timing in `Home.astro`, `IslandMap.astro`, `Frame.astro` and `[island]/index.astro` use `style="…"`, which `style-src 'self'` blocks. The console shows the errors. | Everyone (visual), and it adds console errors | Not WCAG; a bug | Move these values into CSS classes or set them from JavaScript (allowed by the CSP). |
| 4 | **Narration progress slider is 22 px tall.** | Kids, people with shaky hands | 2.5.8 Target size (24 px minimum) | Make the tap area at least 24 px; 44 px is better for kids. |
| 5 | **Small text under 14 px**: footer, "Tap anywhere to start", "Chapter 1/2", "Travel to", book hint, wordmark. | Low vision, dyslexia, young readers | Best practice for kids | At least 14 px for labels, 16 px for anything to read. |
| 6 | **Music buttons are 40 × 40 px**; footer source links are 33 px tall. | Small fingers | Meets 2.5.8 AA; below the 44 px we want for kids | Raise to 44 px. |
| 7 | **"Now playing" text gets cut off** on phones with larger text. | Low vision | 1.4.4 Resize text, 1.4.12 Text spacing | Let the label wrap. |
| 8 | **Sulo and the reading-option checkboxes**: the audit didn't see a focus ring when they get keyboard focus. | Keyboard users | 2.4.7 Focus visible | Check by eye; add a clear ring if missing. |
| 9 | **Reading options are small native checkboxes (13 px)** inside the panel. The label makes the tap area bigger, but the box is hard to see. | Low vision, kids | Best practice | Bigger, clearer switches. Also part of [plan 004](004-design-feedback-december.md) item 2. |

## What already works well

- 0 axe problems in every setup; every page has one main heading and the right language (`en` or `fil`).
- No sideways scrolling on phones; nothing overflows.
- Reduced motion (device or site setting) and the no-JavaScript story and quiz are tested in CI.
- Read-along highlighting, a slower speed, and one quiz question at a time help with dyslexia and attention.
- Atkinson Hyperlegible, a font made for low vision, is used for reading text; the pixel font is used only for short titles.

## What was fixed (December 3, 2026)

| # | Fix |
|---|---|
| 1 | Music starts off. First-time visitors see the player for a few seconds with "Music is off. Press play to listen." (Filipino too). Pressing play is remembered. |
| 2 | The ruin shows itself as soon as it gets keyboard focus. |
| 3 | No more `style="…"` in the HTML. Values ride in `data-style` and `interactions.js` sets them with JavaScript, which the CSP allows. No CSP errors in the console. |
| 4 | The narration slider is 44 px tall with a 24 px thumb. |
| 5 | All text sizes under 14 px raised to 14 px (`.875rem`). The map's SVG labels are drawings and were left alone. |
| 6 | Music buttons are 44 × 44 px. Footer links were already 44 px tall. |
| 7 | The music status line wraps, and the open player grows to fit it. |
| 8 | Sulo already has a gold focus ring on its picture. The reading-option boxes now get a gold ring too. |
| 9 | Reading-option boxes are 22 px and gold. Fancier switches stay in plan 004. |
| Extra | The Filipino home title ran off the side on phones. It now wraps between words. |

New browser tests cover items 1 to 4. **52 of 52** pass.

## Suggested order

1. Items 1, 2, 3 and 4 (real barriers or bugs).
2. Items 5 to 9 (comfort for kids), together with plan 004 group A (header and reading options).
3. Then a screen-reader pass with NVDA and a session with a real kid.

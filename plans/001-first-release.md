# 001 · First release and interactive update

Status: done
Approval: Owner, November 2026 (launch) and December 3, 2026 (interactive update, merged in PR #9).

This plan records the checks behind the first release. The old `docs/verification.md` held them; see Git history for its full text.

## Goal

Launch the site with two myths and two legends per island group in English and Filipino, then add the island path, the 3D storybook, read-along and the one-question quiz.

## Result

| Check | Result |
|---|---|
| Build and type check (Nov 16, 2026) | Astro 7.4.12 built 42 pages in the Linux Docker build. 0 errors, warnings or hints. |
| Story-file tests | 4 tests passed: drafts left out, both languages present, quiz answers valid, unique names, safe links and file paths. |
| Browser tests (launch) | 20 passed at desktop and phone sizes: pages, both languages, search, quiz, reading options, audio, missing pages, and story and quiz without JavaScript. |
| Accessibility (launch) | axe found no WCAG problems on the home, island, story and search pages. A keyboard pass checked the skip link and the map. |
| Stories and media | 12 pictures and 24 MP3s. All MP3s played and loaded from the release preview. |
| Security | `npm audit` found 0 problems. The CSP was sent and `.pages.yml` was not served. |
| Live site (Nov 17, 2026) | Cloudflare built the release. 12 island pages, 24 story pages, 24 MP3s, the CSP and 404 pages checked. Map-to-story and the Filipino switch checked in Chrome. |
| Scroll update | 34 browser tests passed, including reverse motion, a short landscape screen and reduced motion. |
| Interactive update (Dec 3, 2026) | Build, type check, 4 story-file tests and 46 browser tests passed at phone and desktop sizes. CI caught and fixed: footer covering the quiz button on phones, Sulo's "Tap me!" label not matching its screen-reader name, and arrow keys after scrolling. |

## Still open

- A fluent speaker should check how names are said in the narration.
- Stories added in the CMS need someone to run the narration script.

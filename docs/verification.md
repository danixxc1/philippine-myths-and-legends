# Release verification

The local release was checked on November 16, 2026. The Cloudflare release was checked on November 17, 2026.

| Check | Observed result |
| --- | --- |
| Astro build and type check | Astro 7.4.12 built 42 static pages in the Linux Docker build. The type check reported zero errors, warnings, or hints. |
| Catalog tests | Four tests passed. They cover draft exclusion, language completeness, quiz answers, unique slugs, and safe source and asset paths. |
| Desktop and mobile browser tests | Twenty tests passed using desktop Chrome and a mobile Chromium configuration. They cover routing, bilingual navigation, search, quiz grading and keyboard reset, reading preferences, playback, missing pages, and the no-JavaScript story and quiz. |
| Accessibility | Automated axe scans found no WCAG-tagged violations on the home, category, story, and search pages in the tested desktop and mobile sizes. A separate keyboard pass checked skip navigation and map activation. |
| Launch catalog and assets | The first release check confirmed two myths and two legends per island group, 12 illustrations, and 24 narration files. All 24 MP3s decoded and were reachable from the release preview. |
| Security checks | The dependency audit reported zero vulnerabilities at verification time. The browser tests confirmed the local release sends the configured Content Security Policy and does not expose the Pages CMS configuration. |
| Hosted release | Cloudflare Pages built commit `dfd4fe4` from the private GitHub repository. Production checks confirmed 12 bilingual category routes, 24 story pages, 24 MP3 endpoints, the Content Security Policy, and the expected 404 responses. The live map-to-story path and Filipino language switch were checked in Chrome. |

## Narration and publication

Since December 3, 2026, narration comes from Microsoft Edge neural voices (`en-US-EmmaMultilingualNeural` and `fil-PH-BlessicaNeural`) through the unofficial `edge-tts` package, using `scripts/generate-narration.py`. The same run writes word timings to `content/timings/` for read-along. The MP3s are kept in Git because the service is not officially supported. The earlier Piper LJSpeech and Meta MMS Tagalog narration was replaced. A fluent listener still needs to verify the pronunciation of community, place, and character names.

The [production site](https://kuwentongpulo.pages.dev/) uses GitHub integration. Cloudflare publishes `main` with automatic preview deployments disabled. GitHub Actions passed on the [initial main commit](https://github.com/danixxc1/philippine-myths-and-legends/actions/runs/43900783854) and the [maintainer branch](https://github.com/danixxc1/philippine-myths-and-legends/actions/runs/43900786898). The Pages CMS test created, edited, and deleted an unpublished example on `content-edits`.

The scroll update passed 34 local browser checks, including reverse hero motion, distinct scene artwork, a short landscape viewport, and the site and device reduced-motion settings.

The interactive update on December 3, 2026 passed the build, the type check, four catalog tests and 46 local browser tests at phone and desktop sizes. It covers the island path, the 3D storybook, read-along, the lantern day and night switch, music start, and the one-question-at-a-time quiz.

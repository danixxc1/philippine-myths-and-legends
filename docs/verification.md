# Local release verification

Verified November 16, 2026, for the IPT2 Philippine Myths and Legends website. These results are for the local release build.

| Check | Observed result |
| --- | --- |
| Astro build and type check | Astro 7.4.12 built 42 static pages in the Linux Docker build. The type check reported zero errors, warnings, or hints. |
| Catalog tests | Four tests passed. They cover draft exclusion, language completeness, quiz answers, unique slugs, and safe source and asset paths. |
| Desktop and mobile browser tests | Twenty tests passed using desktop Chrome and a mobile Chromium configuration. They cover routing, bilingual navigation, search, quiz grading and keyboard reset, reading preferences, playback, missing pages, and the no-JavaScript story and quiz. |
| Accessibility | Automated axe scans found no WCAG-tagged violations on the home, category, story, and search pages in the tested desktop and mobile sizes. A separate keyboard pass checked skip navigation and map activation. |
| Launch catalog and assets | The first release check confirmed two myths and two legends per island group, 12 illustrations, and 24 narration files. All 24 MP3s decoded and were reachable from the release preview. |
| Security checks | The dependency audit reported zero vulnerabilities at verification time. The browser tests confirmed the local release sends the configured Content Security Policy and does not expose the Pages CMS configuration. |
| Hosting package | The Cloudflare upload ZIP was checked for 42 HTML pages, 24 MP3s, the root home page, and security headers. |

## Narration and publication

English narration was synthesized locally with [Piper LJSpeech](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/medium/MODEL_CARD). Filipino narration was synthesized locally with [Meta MMS Tagalog](https://huggingface.co/facebook/mms-tts-tgl), licensed under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). Automated transcript spot checks covered portions of the audio. A fluent listener still needs to verify the pronunciation of community, place, and character names.

The Pages CMS configuration and release workflow are in the repository. The hosted editor connection, maintainer permissions, and Cloudflare production deployment require account access and remain pending. Record the production URL and hosted smoke test in the submission worksheet when available.

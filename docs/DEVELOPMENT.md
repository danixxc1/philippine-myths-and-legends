# Development

How to run, test and build the site on your computer. Every command here comes from `package.json` or `scripts/`.

## First run

1. Install Node.js 24 and npm.
2. Run `npm ci` once. It installs the exact package versions in `package-lock.json`.
3. Run `npm run dev` and open http://localhost:4321.

There are no secrets or `.env` files. The site needs none.

## How it's built

| Piece | What it is |
|---|---|
| Astro 7 | Turns the pages in `src/pages/` into plain HTML files. No server runs on the live site. |
| `content/stories/*.json` | The stories. Pages CMS edits these. |
| `src/lib/catalog.mjs` | Reads and checks the stories. |
| `scripts/copy-story-media.mjs` | Copies only the pictures and MP3s that published stories use. |
| `public/_headers` | Security headers, including the CSP (a rule list that tells the browser which files a page may load). |

## Checks

Run these before every pull request. GitHub runs the same ones (`.github/workflows/verify.yml`).

| Command | What it checks | Passing looks like |
|---|---|---|
| `npm test` | Story files: both languages, quiz answers, unique names, safe links | All tests pass |
| `npm run check` | Astro and TypeScript errors | 0 errors, 0 warnings |
| `npm run release` | Every published story has its pictures and MP3s, then builds `dist/` | Build finishes |
| `npm run test:browser` | Opens the built site in Chrome at desktop (1440×900) and phone (360×800) sizes. Checks pages, keyboard use, quiz, reading options and accessibility with axe | All tests pass |

`npm run test:browser` tests what's in `dist/`, so run `npm run release` (or `npm run build`) first. On Windows it uses your installed Chrome.

`npm run build` is the relaxed build: missing media are warnings, not errors. `npm run preview` serves `dist/` at http://127.0.0.1:4321.

## If your computer blocks the build

Some Windows machines block packages that need building. Use Docker instead (Docker Desktop must be running):

```sh
docker build --output type=local,dest=dist-release .
npm ci
npm run preview -- --dir dist-release
```

Use a fresh `dist-release/` folder each time so old files don't sneak in.

## Make narration and read-along

The CMS can't make voices. After a story is added or its text changes:

1. Run `pip install edge-tts` once.
2. Run `python scripts/generate-narration.py <story-name>` (or no name for every story).

It writes `content/media/<story>-<lang>.mp3` and `content/timings/<story>-<lang>.json`. The voices are Microsoft Edge neural voices (`en-US-EmmaMultilingualNeural`, `fil-PH-BlessicaNeural`) through an unofficial service, so we keep the MP3s in Git instead of making them during the build. A story without timings still plays, just without word highlighting. A fluent speaker should still check how names are said.

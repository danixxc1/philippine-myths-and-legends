# Kuwentong Pulo · Philippine Myths & Legends

A bilingual Astro site with an interactive map, island overviews, illustrated story trails, narration, and story quizzes. Sulo the lantern is the site mascot. Editors work in Pages CMS on a content branch of the private GitHub repository. Cloudflare Pages builds the public site from reviewed changes in `main`. [Open the live website](https://kuwentongpulo.pages.dev/)

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

| Command | Purpose |
| --- | --- |
| `npm test` | Run the Node tests for catalog validation. |
| `npm run check` | Check Astro and TypeScript. |
| `npm run build` | Build a local preview in `dist/`. Missing media may be reported as warnings. |
| `npm run release` | Require release-ready content and media, then build `dist/`. |
| `npm run preview` | Serve the current `dist/` for verification. |
| `npm run test:browser` | Test the built site with Playwright and axe. Windows uses the installed Chrome browser. |

On Windows machines that block native build packages, use the included Linux Docker build. From a clean checkout with Docker Desktop running, build the release into a fresh output folder and start the local preview.

```sh
docker build --output type=local,dest=dist-release .
npm ci
npm run preview -- --dir dist-release
```

Export to a fresh `dist-release/` folder when checking a local release so media from older builds cannot remain in the preview.

## Set up the editor

1. Have the GitHub repository owner or organization administrator authorize the Pages CMS GitHub App for this private repository. Editors need access to write to the designated content branch. [Pages CMS setup](https://pagescms.org/docs/quick-start/)
2. Open the repository in Pages CMS, switch to the existing `content-edits` branch, and use **Stories** and **Media** there. Pages CMS saves those changes as Git commits on the selected branch. [Pages CMS configuration](https://pagescms.org/docs/configuration/)
3. Review a pull request from the content branch to the default branch. GitHub Actions runs the catalog tests, Astro check, strict release build, and desktop and phone browser checks on pushes and pull requests. Bring the content branch up to date with the default branch before the next round of edits.

## Edit and restore stories

- **Create** a story under **Stories**. Enter a unique slug such as `example-story` and leave **Published in the next release** off while drafting. The editor creates `content/stories/example-story.json`. Keep that slug when returning to edit, since it also identifies the story URL.
- **Edit** the island group, category, positive whole-number display order, source names and public HTTPS links, illustration credit, and both language sections. Add each paragraph as a separate item. Write three quiz questions per language with three distinct choices each. Use `0`, `1`, or `2` for the correct choice in order and include an explanation.
- **Upload media** in the root of the Pages CMS **Media** panel, which saves files directly under `content/media/`. Enter the exact basename in each illustration and audio field, such as `example-story.webp`, `example-story-en.mp3`, and `example-story-fil.mp3`. Use lowercase names with hyphens, and supply a separate MP3 for each language. The editor uses filename fields to match the content schema because the built-in pickers store public paths. [Pages CMS media settings](https://pagescms.org/docs/configuration/media/)
- **Make narration with read-along** by running `pip install edge-tts` once, then `python scripts/generate-narration.py example-story` (or no slug for every story). It writes `content/media/<slug>-<lang>.mp3` and the word timings in `content/timings/<slug>-<lang>.json`, which light up each word as it is spoken. Run it again whenever a story's text changes, or the highlight drifts. It uses free Microsoft Edge neural voices through an unofficial service, so keep the MP3s in Git rather than generating them during the build. A story without timings still plays its MP3, just without highlighting.
- **Publish** by turning on **Published in the next release** and saving. This makes the entry eligible for the next build. The strict release check requires complete bilingual content and media for each published story.
- **Unpublish** by turning the switch off and saving. The next approved build drops the story page and any media only that story used.
- **Delete** an entry through **Stories** on the content work branch and review the deletion in GitHub. Keep the media files that other stories reference.
- **Restore** an unpublished story by re-enabling it. For a deleted or overwritten story, recover its JSON from the last good Git commit on the content branch. For example, run `git restore --source GOOD_COMMIT -- content/stories/example-story.json` with the correct commit ID and path. Restore any missing referenced media from Git history as well, then commit those restored files and open a review. [Git restore documentation](https://git-scm.com/docs/git-restore)

## Release to Cloudflare Pages

The `kuwentongpulo` Pages project builds from this private GitHub repository. The production branch is `main`, the build command is `npm run release`, the output directory is `dist`, and `NODE_VERSION` is `24`. Automatic preview branch deployments are disabled. [Cloudflare Git integration](https://developers.cloudflare.com/pages/configuration/git-integration/) · [Branch controls](https://developers.cloudflare.com/pages/configuration/branch-build-controls/)

1. Open a pull request to `main`. Use `content-edits` for story and media revisions. Review the changes and wait for **Verify site and catalog** to pass before merging.
2. Check the project's **Deployments** page in Cloudflare. A successful build publishes to [kuwentongpulo.pages.dev](https://kuwentongpulo.pages.dev/). The release includes published stories and their referenced media.
3. Open the live URL and check the revised pages in English and Filipino. Verify navigation, illustrations, audio, and quiz answers as applicable. Record the deployment and source commit with the project evidence.
4. If a deployed release needs to be reverted, roll back in Cloudflare and correct or revert the Git change before the next release. [Cloudflare rollback](https://developers.cloudflare.com/pages/configuration/rollbacks/)

For the first submission, `node scripts/check-release.mjs --launch` checks the planned two myths and two legends per island group.

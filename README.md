# Philippine Myths & Legends

A bilingual Astro site with regional folklore, narration, and story quizzes. Editors work in Pages CMS on a content branch of the private GitHub repository. An operator reviews changes and manually uploads the approved static build to Cloudflare Pages.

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

For this build path, `dist-release/` is the folder to upload to Cloudflare Pages. Always export to a fresh folder for a release so media from earlier builds cannot remain in the output.

## Set up the editor

1. Have the GitHub repository owner or organization administrator authorize the Pages CMS GitHub App for this private repository. Editors need access to write to the designated content branch. [Pages CMS setup](https://pagescms.org/docs/quick-start/)
2. Create a content work branch from the repository’s default branch with `.pages.yml` present at its root. Open the repository in Pages CMS, switch to that branch, and use **Stories** and **Media** there. Pages CMS saves those changes as Git commits on the selected branch. [Pages CMS configuration](https://pagescms.org/docs/configuration/)
3. Review a pull request from the content branch to the default branch. GitHub Actions runs the catalog tests, Astro check, and strict release build on pushes and pull requests. Bring the content branch up to date with the default branch before the next round of edits.

## Edit and restore stories

- **Create** a story under **Stories**. Enter a unique slug such as `example-story` and leave **Published in the next release** off while drafting. The editor creates `content/stories/example-story.json`. Keep that slug when returning to edit, since it also identifies the story URL.
- **Edit** the island group, category, positive whole-number display order, source names and public HTTPS links, illustration credit, and both language sections. Add each paragraph as a separate item. Write three quiz questions per language with three distinct choices each. Use `0`, `1`, or `2` for the correct choice in order and include an explanation.
- **Upload media** in the root of the Pages CMS **Media** panel, which saves files directly under `content/media/`. Enter the exact basename in each illustration and audio field, such as `example-story.webp`, `example-story-en.mp3`, and `example-story-fil.mp3`. Use lowercase names with hyphens, and supply a separate MP3 for each language. The editor uses filename fields to match the content schema because the built-in pickers store public paths. [Pages CMS media settings](https://pagescms.org/docs/configuration/media/)
- **Publish** by turning on **Published in the next release** and saving. This makes the entry eligible for the next build. The strict release check requires complete bilingual content and media for each published story.
- **Unpublish** by turning the switch off and saving. The next approved build drops the story page and any media only that story used.
- **Delete** an entry through **Stories** on the content work branch and review the deletion in GitHub. Keep the media files that other stories reference.
- **Restore** an unpublished story by re-enabling it. For a deleted or overwritten story, recover its JSON from the last good Git commit on the content branch. For example, run `git restore --source GOOD_COMMIT -- content/stories/example-story.json` with the correct commit ID and path. Restore any missing referenced media from Git history as well, then commit those restored files and open a review. [Git restore documentation](https://git-scm.com/docs/git-restore)

## Release to Cloudflare Pages

1. Work from a clean checkout of the approved commit. Record its Git commit ID so the deployed files can be traced back to the source. Run the following commands in order and stop if any check fails.

   ```sh
   npm ci
   npm test
   npm run check
   npm run release
   ```

   For the first submission, run `node scripts/check-release.mjs --launch` to verify the planned two myths and two legends per island group.

2. Run `npm run preview`. Check the home page, navigation, and changed stories in English and Filipino. Confirm their illustrations load, audio plays, quizzes score correctly, and any unpublished story is absent. The build copies only published story media to `dist/media/stories/`. Use the `dist/` produced by this successful release run.
3. In the Cloudflare account that will own the site, create a **Pages** project on the Free plan with **Direct Upload**. Upload the `dist/` folder through the dashboard. For updates, select **Create a new deployment** in the same project and choose **Production**. The account needs permission to manage that Pages project. [Cloudflare Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)
4. Open the production `.pages.dev` URL and repeat the smoke check. Record the production URL, deployment, and source commit, then share the verified URL manually.

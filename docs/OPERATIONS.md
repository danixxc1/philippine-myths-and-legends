# Operations

How stories get edited and how the live site gets published. **The owner runs every hosted step** (Cloudflare, GitHub settings, Pages CMS). Agents only write the steps.

## Where it runs

| Place | Address | Updated from |
|---|---|---|
| Your computer | http://localhost:4321 | your working copy |
| Live site | https://kuwentongpulo.pages.dev/ | `main`, automatically |

Cloudflare Pages project `kuwentongpulo` builds `main` with `npm run release`, output `dist`, and `NODE_VERSION` `24`. Preview builds for other branches are off. [Cloudflare Git integration](https://developers.cloudflare.com/pages/configuration/git-integration/)

## Editors: set up Pages CMS

1. The GitHub repo owner authorizes the Pages CMS GitHub App for this private repo. [Pages CMS setup](https://pagescms.org/docs/quick-start/)
2. Open the repo in Pages CMS and switch to the `content-edits` branch. Each save becomes a Git commit on that branch.
3. Before a new round of edits, bring `content-edits` up to date with `main` (or delete it and make it again from `main`).

## Editors: work on stories

| To… | Do this |
|---|---|
| **Add** | Under **Stories**, make a new entry with a short lowercase name like `example-story`. Leave **Published in the next release** off while drafting. The name becomes the web address, so don't change it later. |
| **Fill in** | Island group, myth or legend, order number, sources (public `https` links), picture credit, and both languages. One paragraph per item. Three quiz questions per language, three different choices each. The right answer is `0`, `1` or `2`. |
| **Add media** | Upload in the root of **Media** (it saves to `content/media/`). Type the exact file name in each field, like `example-story.webp`, `example-story-en.mp3`, `example-story-fil.mp3`. Lowercase, with hyphens. |
| **Add voices** | Someone runs the narration script. See [DEVELOPMENT](DEVELOPMENT.md#make-narration-and-read-along). |
| **Publish** | Turn on **Published in the next release** and save. The release check needs both languages and all media. |
| **Unpublish** | Turn it off and save. The next build drops the page and media only that story used. |
| **Delete** | Delete under **Stories** on `content-edits`, then review it in GitHub. Keep media other stories use. |
| **Restore** | Turn **Published** back on. For a deleted story, get the file back from Git: `git restore --source GOOD_COMMIT -- content/stories/example-story.json`, plus its media, then commit and open a review. |

## Publish the site

1. Open a pull request to `main` (story changes come from `content-edits`).
2. Wait for **Verify site and catalog** to pass on GitHub, then review.
3. The owner merges. Cloudflare builds and publishes on its own.
4. Check the Cloudflare **Deployments** page, then open the live site. Look at the changed pages in English and Filipino: navigation, pictures, audio, quiz.

## Undo a bad release

1. In Cloudflare, roll back to the last good deployment. [Cloudflare rollback](https://developers.cloudflare.com/pages/configuration/rollbacks/)
2. Fix or revert the change in Git before the next merge, or the bad version comes back.

First launch only: `node scripts/check-release.mjs --launch` checks there are two myths and two legends per island group.

## "This site can't be reached" (ERR_QUIC_PROTOCOL_ERROR)

This is a connection problem between one browser and Cloudflare, not a broken page. QUIC (also called HTTP/3) is the fast connection type Cloudflare offers. On December 3, 2026 all 30 story pages loaded over forced QUIC with no errors.

1. Reload the page. It usually works the second time.
2. If it keeps happening in one browser, test with QUIC off: in Brave or Chrome open `brave://flags/#enable-quic` (or `chrome://flags/#enable-quic`), set it to **Disabled** and restart the browser. If the page then loads, the problem is the network (VPN, antivirus or router), not the site.
3. Note the page, browser, network and time, and add it to the plan for the site. On the free `pages.dev` address HTTP/3 can't be switched off. With a custom domain it can: Cloudflare dashboard → the domain → **Speed** → **Settings** → **Protocol Optimization** → **HTTP/3** toggle ([Cloudflare HTTP/3](https://developers.cloudflare.com/speed/optimization/protocol/http3/)).

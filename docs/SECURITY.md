# Security

How we keep visitors, editors and secrets safe. The site is plain files with no server and no logins for visitors, so the risks are small. Keep it that way.

## Visitors' data

The site collects nothing about visitors: no accounts, forms, cookies for tracking, or analytics. Reading settings (text size, contrast, motion, day/night) are saved only in the visitor's own browser. Don't add anything that collects a child's data without a plan and the owner's yes.

## What protects the site

| Protection | Where | What it does |
|---|---|---|
| CSP | `public/_headers` | The browser only loads files from this site. No outside scripts, fonts or trackers. |
| Hidden CMS config | browser tests | `.pages.yml` is never served to visitors. |
| Dependency audit | GitHub checks | `npm audit --audit-level=high` must pass. |
| Reviewed releases | GitHub + Cloudflare | Only reviewed changes in `main` go live. |

Adding an outside file (a font, script, image or audio host) means changing the CSP. That needs a plan.

`media-src` also allows `blob:`: the story page plays its narration from a local copy of this site's own MP3 (plan 007), so a tapped word can jump to the right spot. It adds no outside host.

The CSP blocks `style="…"` in the HTML. For a per-element value (a delay, a position), write `data-style="--i:3"` instead; `src/scripts/interactions.js` applies it.

## Secrets

The site has none. If one is ever needed, it goes in Cloudflare settings, never in the repo. `.gitignore` keeps `.env*` files and `secrets/` out of Git; `.env.example` (names only, no values) may be committed. Agents never read, print or edit `.env` files or `secrets/`.

## Outside tools

Agents may use research tools like Firecrawl (reads public web pages), yum (UI inspiration) and web search. Rules:

- Public pages and general questions only.
- Never send private or signed links (ones with `?token=`, `?sig=` and similar), `localhost` addresses, credentials, or anyone's personal data.
- Ask the owner before each Firecrawl call. Turn off caching on scrapes when the tool supports it.
- Pictures, text and sounds found online are inspiration only. Don't copy them into the site unless their license allows it, and credit them.

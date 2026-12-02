# 002 · Plain docs and shared agent rules

Status: done
Approval: Owner, December 3, 2026: "initialize our CLAUDE.md, basically redirect to AGENTS.md… align this project with our DevOS… plain, simple, understandable."

## Goal

Claude Code and Codex follow the same rules, and the docs are easy for anyone to read, including kids and students. No website code changes.

## Facts found

- The repo had no `AGENTS.md`, `CLAUDE.md` or `plans/`.
- `README.md` mixed setup, editing, narration and release steps in long sentences.
- `docs/website-concept.md` (what the site is) and `docs/verification.md` (dated test results) were the only guides.
- `.gitignore` covered `.env*` but not `secrets/`, and also hid `.env.example`.

## Steps

| # | Change | Check |
|---|---|---|
| 1 | Add `AGENTS.md` (stands alone; classmates' agents can use it) and `CLAUDE.md` (`@AGENTS.md`) | Under 100 lines |
| 2 | Split the old docs into `docs/PRODUCT`, `DESIGN`, `DEVELOPMENT`, `OPERATIONS`, `SECURITY`; shorten `README.md` | Every old fact has a new home; commands match `package.json` |
| 3 | Move dated results to [001](001-first-release.md); add [TEMPLATE](TEMPLATE.md) | Old files deleted, no links left to them |
| 4 | `.gitignore`: add `secrets/`, allow `.env.example` | `git check-ignore` |

## Result

All four steps done. The old README sections map to: setup and checks → DEVELOPMENT; Pages CMS, publishing, restore, rollback → OPERATIONS; site description → PRODUCT; test results → plan 001.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Project

**7Source institutional site** (`7source.org`): presents 7Source, a supporting ministry of the Seventh-day Adventist
Church that creates free tools for the church to serve and share the gospel. What the site
is, its voice and where its design system lives: [`docs/product/README.md`](docs/product/README.md).

A Next.js App Router site, without a database, accounts or API.

## Principles

1. **English repository, translated site**: code, comments, docs, tests and commits in English. Visitors read translated
   text (`messages/*.json`: `en`, `pt-BR`, `es-419`), in the design system's voice — never hardcoded strings.
2. **7Source design system**: semantic theme tokens only, with values, font, logo and voice taken from it.
3. **Static first**: Server Components by default; `"use client"` only for what needs the browser.
4. **Nothing invented**: no made-up numbers, testimonials, partners or people. Ask the user for missing facts.
5. **Rules are enforced, not suggested**: lint + tests. If one blocks you, fix the code — or, if the rule itself should
   change, change the rule (lint, test, `.claude/rules/`) together with the code.

Conventions per area live in `.claude/rules/`. Claude Code may load them by itself, but not for every file read through
the shell: before changing an area, read its file unless it is already in your context.

| Changing                             | Read               |
| ------------------------------------ | ------------------ |
| A page, a component or CSS           | `ui.md`, `i18n.md` |
| Text people read, languages or dates | `i18n.md`          |
| Any test                             | `testing.md`       |

## Stack — newer than your training data

Check the docs in `node_modules` before using an API "you already know".

| Library            | What changed / how it is used here                                                            |
| ------------------ | --------------------------------------------------------------------------------------------- |
| Next.js 16         | Version docs: `node_modules/next/dist/docs/`. `middleware.ts` is now `src/proxy.ts`.          |
| Tailwind CSS 4     | No config file: the theme is in `src/app/theme.css` (`@theme`).                               |
| shadcn `base-nova` | **Base UI**, not Radix: `render` prop instead of `asChild`.                                   |
| next-intl 4        | URL alone sets language (`/`, `/en`, `/es`): `Link` and `useRouter` from `@/i18n/navigation`. |
| Vitest 5 / Vite 8  | Explicit imports from `vitest`.                                                               |

## Hosting

Vercel, with its Next.js defaults: no Dockerfile, `vercel.json` or standalone output. Files written at runtime don't persist.

The Vercel project follows this repository: a push to `main` publishes `https://7source.org`, and every other branch gets a
preview with `noindex`. `www` redirects to the apex. DNS is on Cloudflare, with the site's records set to DNS only: Vercel issues
the certificate and serves the traffic.

## Commands

All scripts live in `package.json`. Non-obvious local conventions:

- `npm run check:fix` formats code/Markdown and runs lint, typecheck and unit tests (CI runs `npm run check`, with
  coverage).
- `npm run test:e2e:prod -- [--no-build] [<specs>]` runs Playwright against a production build; pass `--no-build` to
  reuse `.next` when only `tests/e2e/` changed.
- Use `test` from `tests/e2e/setup/test.ts` for CSP monitoring. For measurement or CSP changes also run
  `VERCEL=1 VERCEL_ENV=preview npm run test:e2e:prod -- measurement.spec.ts csp.spec.ts` to rebuild with both SDKs.
- Other projects on this machine share port 3000. The e2e tests use 3100 (`E2E_PORT` changes it); for
  `npm run dev`, check that the port is free or pass `-- --port <port>`. Stop what you started when done.

## Structure

```text
src/app/          fonts, globals.css, theme.css (design system tokens), favicons; pages and layout in [locale]/
src/components/   components; home/ has one file per section of the home page, pixels/ the drawings, magazine/ the
                  example magazine and its puzzles, motion/ what pauses and times the animations, ui/ holds what shadcn generates
src/i18n/         languages, their addresses and navigation
src/lib/          site facts (contact, registration) and utils
src/proxy.ts      language routing; skips every file type in public/
messages/         the texts of every page, one file per language, one namespace per page or section
next.config.ts    security headers and redirects of addresses that left the site
src/fonts/        Manrope, from the brand kit
public/           logos (brand/), photographs (team/), pages of the example magazine and web manifest icons
scripts/          e2e against a production build; magazine/ draws the pages of the example magazine again,
                  sharing.mjs the image of shared links
tests/e2e/        Playwright specs and setup
```

## Workflow

Follow the [linear history policy](CONTRIBUTING.md#linear-history). Rebase topic branches and preserve
independent commits. Integrate locally with fast-forward only. Never create a merge commit or force-push main.

Use [Conventional Commits](CONTRIBUTING.md) and preserve attribution.

Upstream skills in `.agents/skills/` stay byte-identical; this repo's adaptations live in
[`docs/agents/workflow.md`](docs/agents/workflow.md) and take precedence.

- When planning (`/grill-with-docs`, `/to-spec`, `/to-tickets`, `/wayfinder`), running `/implement` on a batch, running
  `/code-review`, or recording a session checkpoint, read [`docs/agents/workflow.md`](docs/agents/workflow.md) first.
- Before finishing any change, run the verification gates in [`.claude/rules/testing.md`](.claude/rules/testing.md)
  (matched by `.github/workflows/ci.yml`); the reviewer checks [`CODING_STANDARDS.md`](CODING_STANDARDS.md).

## Agent skills

Codex and Antigravity share `.agents/skills/`. Claude Code uses relative links in `.claude/skills/`.
For UI work, follow the [frontend skill selection](docs/agents/workflow.md#frontend-skills) during planning,
implementation and review. See the [installation guide](.agents/skills/README.md) for all three agents.

### Issue tracker

Local markdown under `.scratch/`. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the root, the latter created with the first decision. See
`docs/agents/domain.md`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

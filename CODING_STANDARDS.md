# Coding standards

Judgement calls the reviewer checks in every diff. Mechanical rules are not repeated here: ESLint and `npm run check`
already enforce them. The conventions behind each item are in `.claude/rules/`.

## A page or section is complete when

- It works on a phone and on a wide screen, in light and dark themes, by keyboard and with reduced motion.
- It has its own title and description (`metadata`), and one `h1`.
- It is in the list of `tests/e2e/specs/accessibility.spec.ts`, and what a visitor can do on it has an e2e test.
- Links go somewhere real: no `#` placeholders left behind.

## Content

- Translations are present **and good** in every locale (not English copies), in the design system's voice
  (`docs/product/README.md`).
- Every fact (numbers, people, projects, contacts) came from the user or a repository source, never from a design-system
  sample.

## Interface

- Screens follow the 7Source design system (tokens, typography, logos, voice).
- Client components are small and at the leaves: a page is not a client component because of one button.
- Images have dimensions and useful `alt` text (empty when decorative).

## Security

- No secrets in code or in `NEXT_PUBLIC_*` variables. Input from visitors is validated on the server.

## Docs

- A change to the setup updates `AGENTS.md`, `.claude/rules/` and lint with it.
- Domain terms match `GLOSSARY.md` once it exists.

## Commit messages

Follow [the contribution guide](CONTRIBUTING.md) for commits, pull requests and releases.

Review the [linear history policy](CONTRIBUTING.md#linear-history). Require one coherent change per commit
and check that the branch contains no merge commits.

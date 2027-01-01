# Contributing to 7Source

This repository is public but not open source, and it does not accept external contributions
(see the [license](LICENSE)). To report a problem on the site, write to <hello@7source.org>.
The conventions below are for the 7Source team.

Follow the [development setup](README.md#development) and [coding standards](CODING_STANDARDS.md).
The site builds and runs with this repository alone. Local planning is optional and ignored by Git.

Use a short branch name beginning with `feat/`, `fix/`, `refactor/` or `docs/`.
Write English Conventional Commits and use the same format for the pull request title.
Start with a lowercase imperative verb after the prefix. Keep the header within 72 characters without a final period.

- Use `feat`, `fix`, `refactor`, `perf`, `docs`, `test`, `style`, `build`, `ci`, `chore` or `revert`.
- Reserve `style` for formatting. Describe the first change accurately, for example `chore: initialize 7source`.
- Choose an optional lowercase scope such as `home` or `i18n`. Example — `fix(home): restore keyboard focus`.
- Use `!` for a breaking change and describe the migration in the body.
- Explain one coherent change and its tests. Keep internal planning references out of public messages.
  Preserve authorship credits and link public issues where relevant.

Run `npm run check` and the affected browser tests. Husky checks staged files and commit messages.
CI checks messages and pull request titles.
Use Semantic Versioning, v-prefixed tags and Keep a Changelog for releases.

## Linear history

Start each focused branch from the latest `main`. Fetch and rebase your own branch onto
`origin/main` (or local `main` when working offline). Coordinate before rebasing shared work.
Fold temporary fixes into their changes with interactive rebase. Keep independent commits and coauthor credits.

Run checks after rebasing. Use **Rebase and merge** for approved pull requests once all required checks pass.
For local integration, fast-forward `main` with `git merge --ff-only <branch>`. Never force-push `main`.
Delete the topic branch after integration. Merge commits and squash merges are prohibited.

Configure each clone to accept only fast-forward pulls and merges. If a pull rejects divergence, inspect
the changes and explicitly rebase your topic branch. Commit or stash work before resolving conflicts.

```sh
git config --local pull.rebase true
git config --local pull.ff only
git config --local merge.ff only
git config --local rebase.autoStash true
git config --local fetch.prune true
```

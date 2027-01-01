# Agent workflow

Spec-driven workflow built on [mattpocock/skills](https://github.com/mattpocock/skills), installed unchanged in
`.agents/skills/` by `npx skills` (linked into `.claude/skills/` for Claude Code; see
[`.agents/skills/README.md`](../../.agents/skills/README.md)). Skills stay byte-identical to upstream: the rules below
are this repo's adaptations and take precedence over a skill's own steps.

## Frontend skills

Use [Vercel’s skills](https://github.com/vercel-labs/agent-skills) alongside Matt’s workflow. Load only the
matching `.agents/skills/<name>/SKILL.md` files for the UI in scope. Skip them for backend-only work.

| Skill                           | When to use it                                                                                                                                                                                                                                |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `web-design-guidelines`         | For new or changed interactions, use the bundled checklist to turn keyboard, focus, validation and accessibility requirements into ticket examples. Check the implementation against them alongside Playwright and axe.                       |
| `vercel-react-best-practices`   | When implementing or reviewing React and Next.js changes, check independent reads, client bundle size, rendering and data sent to client components.                                                                                          |
| `vercel-composition-patterns`   | Pair with `codebase-design` when designing a reusable component or simplifying variants. Preserve Base UI’s `render` convention.                                                                                                              |
| `vercel-react-view-transitions` | When a ticket includes route, shared element, list or state transitions, specify what the motion communicates. Check support in the installed React and Next.js versions. Verify the flow with reduced motion and without transition support. |

During `/implement`, apply the relevant guidance within the ticket’s scope. Keep the [UI rules](../../.claude/rules/ui.md),
design system and installed framework documentation authoritative. Do not enable experimental features or add animations
solely because a skill lists them.

## Planning and tickets

- Plan: `/grill-with-docs` → `/to-spec` → `/to-tickets` in one context window; use `/wayfinder` when the effort is too
  big for one session. Build: `/implement` a **batch** of tickets per fresh session. After a session that went wrong:
  `/retro`.
- Turn relevant boundary cases into concrete acceptance examples in every ticket: phone and wide screens, both themes,
  keyboard use, missing content, a form that fails to send.
- `/to-tickets` ends by writing the batch plan, `.scratch/<plan>/batches.md` (consecutive tickets in dependency order),
  alongside the tickets, so `/implement` starts from it. Size batches to one context window, up to 3 tickets. The
  plan links to the spec's rules and quotes them word for word: a paraphrase becomes a second rule, and the code follows it.
- When the user settles a question, above all against a research finding, record it in the map the same turn: the answer
  under Decisions so far and what it rules out under Out of scope. Later tickets and sessions build on it without
  researching it again.
- When a research or prototype ticket is resolved, remove its worktree (`git worktree remove <path>`, which refuses one
  with uncommitted work) and keep its branch, which the ticket links. Record the branch in the ticket, not the path.
- Save planning deliverables in the local tracker. At the end of a planning stage or a completed or interrupted batch, record
  the checkpoint in the [local tracker](issue-tracker.md#session-checkpoints).

## Implementing a batch (`/implement`)

**Batching saves waiting, never quality.** Every ticket in a batch gets its tests, full acceptance
criteria, its own commit, and every review finding fixed. Only the slow whole-suite runs are shared. When context gets
tight or a ticket outgrows its estimate, stop the batch there and leave the rest for a fresh session.

1. Resolve the batch in the local tracker. Use the referenced batch plan or tickets. For a bare batch number, look up
   that number in `.scratch/*/batches.md` and check the matching ticket statuses. Proceed when exactly one matching
   batch has unfinished tickets. Otherwise, report what the tracker says and ask for the batch plan path or ticket
   references. Resolve the scope before loading TDD or review instructions or checking test infrastructure. Note the
   batch's starting commit (`git rev-parse HEAD`) as the review's fixed point.
2. Per ticket, in dependency order:
    - Build per `.claude/rules/`. Logic is written test-first (`tdd` skill) at its exported function or component, without
      pausing to confirm the seam; e2e tests come once the behaviour works, never first.
    - Before committing, pass `npm run check:fix` and the e2e specs touched or affected
      (`npm run test:e2e:prod -- <specs>`, adding `--no-build` when only tests changed).
    - While a ticket's suites run, read and plan the next ticket; edit its files after the current ticket's commit, so
      the working tree holds one ticket at a time.
    - Commit the ticket on its own (one ticket per commit). An acceptance criterion met another way than its wording
      says goes into the ticket's local `## Comments`, with the reason, so the spec review reads a decision.
3. At the end of the batch, run `/code-review` alongside the full e2e suite (`npm run test:e2e:prod`, with
   `run_in_background`) on the same committed batch tip. Run nothing else heavy while it runs: this machine is shared.
   Give reviewers the starting commit as base, the batch tip as end, and every batch ticket as the spec. Keep the working
   tree at that tip while the suite runs. Save each reviewer's report as it arrives to `.scratch/<plan>/reviews/batch-<N>.md` (Standards, then Spec), so
   a session cut short resumes from the findings instead of reviewing again.
4. Commit the review fixes and rerun `npm run check:fix` plus the affected e2e checks before closing tickets.
5. Close each ticket per [issue-tracker.md](issue-tracker.md#when-work-on-a-ticket-is-finished): tick criteria met,
   set `Status: done`, and append a `## Comments` entry naming the commits. Record the batch checkpoint.

## Code review (`/code-review`)

- Launch both reviewers (**Standards** and **Spec**) as read-only `research` subagents.
- **Standards** sources: always read `CODING_STANDARDS.md` and `GLOSSARY.md`; inspect `git diff --stat` first and load
  only the `.claude/rules/` files (matching the area table in `AGENTS.md`) and `docs/adr/` files relevant to the
  touched areas. For UI changes, apply the relevant [frontend skills](#frontend-skills) to the diff. Explain the
  concrete impact of each finding in the existing review format. Keep **Spec** focused on the acceptance examples
  and ticket requirements.
- End each sub-agent brief with: `"Perform this review directly: do not invoke code-review or spawn additional agents"`
  (guards against the sub-agent recursion bug, upstream issues #530 and #573).

---
paths:
    - "tests/**"
    - "src/**/*.test.{ts,tsx}"
---

# Testing

- Unit (Vitest) next to the code: `file.test.ts(x)`, explicit imports from `vitest`. For logic and components with
  behaviour; don't test that static text is present.
- E2E (Playwright) in `tests/e2e/specs/`, pt-BR browser (`i18n.spec.ts` covers the other languages), UTC:
    - Import `test` from `../setup/test` so CSP console violations fail the test. Only `csp.spec.ts` deliberately triggers them.
    - new pages go into the list of `accessibility.spec.ts` (axe, WCAG 2.2 AA); every scan goes through
      `expectAccessible(page, { label, colorSchemes })` (`tests/e2e/setup/axe.ts`), which waits for animations to settle
      and lists the failing elements;
    - **Locators**, in this order: (1) role, label or text; (2) the same, scoped to a region or list item; (3) when
      neither reaches it, add the semantics the screen is missing; (4) `data-testid` only for what has no useful
      semantics. Never CSS classes, `:nth-*` or XPath (lint).
- Before finishing: `npm run check:fix`, then the e2e specs touched or affected with
  `npm run test:e2e:prod -- [--no-build] [<specs>]`. It builds, starts `next start` on port 3100 (`E2E_PORT`), logs to
  `.next/e2e-server.log`, runs the specs and stops the server. `npm run test:e2e` runs them against the dev server: use
  it to chase a dev-only problem.
- A Playwright failure: read its `error-context.md` in `tests/e2e/test-results/<test>/` first; open the screenshot only
  when layout matters.
- The `agent-browser` CLI skill is for looking at pages and exploring; it never runs the suite.
- For CSP or measurement changes, also run
  `VERCEL=1 VERCEL_ENV=preview npm run test:e2e:prod -- measurement.spec.ts csp.spec.ts`.
  Rebuild when switching environments. The preview tests simulate the hosted endpoints and run the installed SDKs.
- For commit policy changes, run `npm run test:unit -- src/commitlint.test.ts`. Exercise both accepted and rejected
  messages through the CLI used by the Husky commit-msg hook and CI. Check public issue references as well as private IDs.

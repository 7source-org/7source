---
paths:
    - "src/app/**/*.tsx"
    - "src/app/**/*.css"
    - "src/components/**"
---

# UI conventions

- Visual identity is the 7Source design system (`docs/product/README.md`, "Visual identity"): its tokens, Manrope, logos
  and voice are the spec for `src/app/theme.css`, `src/app/fonts.ts`, `src/components/logo.tsx` and every screen.
- Only semantic theme tokens (`bg-background`, `text-ink-muted`, `bg-accent-soft`, `border`...) — fixed colors
  (`bg-blue-500`, `text-white`, `bg-[#fff]`) are a lint error. On `surface-deep`, text is `ink-on-deep`.
- Shared layout in `src/app/globals.css`: `wrap` (the page column), `section-space`, `lead`; `h1` to `h3` are already styled.
  A navy section uses `on-deep` (`docs/product/README.md`). A button-like link takes `actionLink()`
  and a link inside a text `textLink` (`src/components/link-styles.ts`).
- No hardcoded text in JSX (lint `react/jsx-no-literals`): `useTranslations` / `getTranslations` (`i18n.md`).
- shadcn on **Base UI**: compose with `render` (not `asChild`); a link that looks like a button is
  `<Link className={buttonVariants({ variant })}>` (lint forbids `<Button render={<Link />}>`). Missing a component:
  `npx shadcn@latest add <name>`. Don't edit `src/components/ui` except for commented fixes. `shadcn add` may append CSS
  variables to `globals.css`: keep theme values in `theme.css`, with the design system's values.
- Server Components by default. Client components receive plain data and stay at the leaves.
- A `<form>` submitted by JavaScript (`onSubmit`) declares `method="post"`: submitted before the page hydrates, a form
  with no method falls back to a native GET that puts every field in the URL.
- Accessibility (WCAG 2.2 AA): icon-only buttons have `aria-label`; one `h1` per page; new pages go into the list of
  `tests/e2e/specs/accessibility.spec.ts` (axe, light and dark). Theme changes keep 4.5:1 text contrast.
- Motion is subtle and off under `prefers-reduced-motion`, until the visitor turns it on with `PauseButton`. A scene takes its
  step from `useSteps` (`src/components/motion/motion.tsx`) and shows its finished state for `null`.
- Drawings are figures of `src/components/pixels/figures.ts` shown by `PixelDrawing`: give `label` to one that means something,
  otherwise it is hidden from screen readers.
